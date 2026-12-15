// TWIN HARBOR — boot, screens, input and the hunt loop.
// Click a difference in either panel. H = hint, hold M / right mouse =
// magnifier, Esc = scene gallery. ?shot=cover|gallery|night|clear stages
// the exact states used for the store screenshots.
(function () {
  'use strict';
  var TH = window.TH;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 720;

  var HINT_BTN = { x: 1066, y: 84, w: 198, h: 48 };
  var RETRY_BTN = { x: 440, y: 452, w: 190, h: 62 };
  var SCENES_BTN = { x: 652, y: 452, w: 190, h: 62 };

  function defaultProgress() {
    return TH.SCENES.map(function (_, i) {
      return { unlocked: i < 6, stars: 0, best: null };
    });
  }
  function loadProgress() {
    try {
      var raw = window.localStorage.getItem('twin-harbor-progress');
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.length === 8) return parsed;
      }
    } catch (e) { /* private mode: play without saving */ }
    return defaultProgress();
  }
  function saveProgress() {
    try { window.localStorage.setItem('twin-harbor-progress', JSON.stringify(progress)); }
    catch (e) { /* ignore */ }
  }

  var progress = loadProgress();
  var screen = 'gallery'; // gallery | play | clear
  var hoverCard = -1, hoverHint = false;
  var mouse = { x: 640, y: 360 };
  var shotMode = null;
  var t = 0, now = 0, lastStamp = null;

  var state = null;
  function freshState(sceneIndex) {
    var scene = TH.SCENES[sceneIndex];
    return {
      scene: scene, sceneIndex: sceneIndex,
      found: [], foundSet: {}, hearts: 3, hints: 3,
      remaining: scene.seconds, elapsed: 0,
      combo: 0, bestCombo: 0, lastFindAt: null,
      score: 0, clicks: 0, correctClicks: 0,
      hintQuad: null, hintUntil: -1, popup: null,
      lensOn: false, lens: { x: 300, y: 271 },
      wrongMark: null, over: null, clearStats: null
    };
  }
  function startScene(i) {
    state = freshState(i);
    screen = 'play';
  }

  function tolerance() {
    return Math.max(44, 60 - state.sceneIndex * 2);
  }

  function useHint() {
    if (screen !== 'play' || !state || state.over || state.hints <= 0) return false;
    var remaining = state.scene.diffs.filter(function (d) { return !state.foundSet[d.index]; });
    if (!remaining.length) return false;
    state.hints -= 1;
    state.hintQuad = TH.quadrantOf(remaining[0]);
    state.hintUntil = now + 2;
    TH.soundHint();
    return true;
  }

  function finishClear() {
    var timeBonus = Math.round(state.remaining) * 10;
    state.score += timeBonus;
    var accuracy = state.clicks ? Math.round(state.correctClicks / state.clicks * 100) : 100;
    var stars = (state.hearts === 3 && accuracy >= 85) ? 3 : (accuracy >= 60 ? 2 : 1);
    var next = TH.SCENES[state.sceneIndex + 1];
    state.clearStats = {
      time: state.elapsed, accuracy: accuracy, bestCombo: Math.max(1, state.bestCombo),
      score: state.score, stars: stars, nextName: next ? next.name : null
    };
    var prog = progress[state.sceneIndex];
    prog.stars = Math.max(prog.stars || 0, stars);
    if (!prog.best || state.elapsed < prog.best) prog.best = Math.round(state.elapsed);
    if (next) progress[state.sceneIndex + 1].unlocked = true;
    saveProgress();
    screen = 'clear';
    TH.soundClear();
  }

  function lose(reason) {
    state.over = reason;
    TH.soundLose();
  }

  // One hunt click in canvas coords. Returns 'found' | 'wrong' | 'ignored'.
  function huntClick(x, y) {
    if (screen !== 'play' || !state || state.over) return 'ignored';
    if (x >= HINT_BTN.x && x <= HINT_BTN.x + HINT_BTN.w &&
        y >= HINT_BTN.y && y <= HINT_BTN.y + HINT_BTN.h) {
      useHint();
      return 'ignored';
    }
    var hit = TH.panelAt(x, y);
    if (!hit) return 'ignored';
    var tol = tolerance();
    var i, d, dist;
    for (i = 0; i < state.found.length; i++) {
      d = state.found[i].diff;
      dist = Math.hypot(hit.lx - d.x, hit.ly - d.y);
      if (dist <= tol) return 'ignored'; // already ringed: no penalty
    }
    state.clicks += 1;
    for (i = 0; i < state.scene.diffs.length; i++) {
      d = state.scene.diffs[i];
      if (state.foundSet[d.index]) continue;
      dist = Math.hypot(hit.lx - d.x, hit.ly - d.y);
      if (dist <= tol) {
        state.correctClicks += 1;
        state.foundSet[d.index] = true;
        state.found.push({ diff: d, order: state.found.length + 1, at: now });
        var combo = TH.registerFind(state, now);
        var gain = 800 + combo * 200;
        state.score += gain;
        state.popup = { diff: d, gain: gain, at: now };
        TH.soundFind(combo);
        if (state.found.length === state.scene.diffs.length) finishClear();
        return 'found';
      }
    }
    state.hearts -= 1;
    state.combo = 0;
    state.lastFindAt = null;
    state.wrongMark = { x: x, y: y, at: now };
    TH.soundWrong();
    if (state.hearts <= 0) lose('hearts');
    return 'wrong';
  }

  function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

  function clickAt(x, y) {
    if (screen === 'gallery') {
      for (var i = 0; i < 8; i++) {
        if (inRect(x, y, TH.cardRect(i)) && progress[i].unlocked) {
          TH.soundClick();
          startScene(i);
          return 'scene';
        }
      }
      return 'ignored';
    }
    if (screen === 'clear') {
      if (state.clearStats.nextName && inRect(x, y, TH.CLEAR_BUTTONS.next)) {
        TH.soundClick();
        startScene(state.sceneIndex + 1);
        return 'next';
      }
      if (inRect(x, y, TH.CLEAR_BUTTONS.scenes)) { screen = 'gallery'; return 'gallery'; }
      return 'ignored';
    }
    if (state && state.over) {
      if (inRect(x, y, RETRY_BTN)) { startScene(state.sceneIndex); return 'retry'; }
      if (inRect(x, y, SCENES_BTN)) { screen = 'gallery'; return 'gallery'; }
      return 'ignored';
    }
    return huntClick(x, y);
  }

  function drawPlay() {
    ctx.fillStyle = TH.CREAM;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(23,182,167,0.10)';
    for (var gx = 30; gx < W; gx += 56)
      for (var gy = 24; gy < 150; gy += 42) {
        ctx.beginPath(); ctx.arc(gx + (gy % 84 ? 14 : 0), gy, 5, 0, Math.PI * 2); ctx.fill();
      }
    // timer bar across the top + clock
    TH.drawTimer(ctx, 16, 18, 980, state.remaining, state.scene.seconds, now);
    // score
    ctx.font = '900 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillStyle = TH.NAVY;
    ctx.fillText('SCORE ' + state.score.toLocaleString('en-US'), 1264, 58);
    // level pill
    TH.rr(ctx, 16, 40, 292, 40, 20);
    ctx.fillStyle = state.scene.accent; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.font = '900 27px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    ctx.fillText((state.sceneIndex + 1) + ' · ' + state.scene.name, 162, 61);
    // systems strip: scene progress, stars banked, click accuracy
    var totalStars = progress.reduce(function (a, p) { return a + (p.stars || 0); }, 0);
    var acc = state.clicks ? Math.round(state.correctClicks / state.clicks * 100) : 100;
    TH.rr(ctx, 16, 86, 308, 36, 18);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.font = '900 22px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.fillStyle = TH.NAVY;
    ctx.fillText('SCENE ' + (state.sceneIndex + 1) + '/8 \u2605' + totalStars +
                 '/24 ACC ' + acc + '%', 170, 105);
    // hearts
    TH.drawHearts(ctx, 44, 140, state.hearts);
    // giant counter + magnifier row
    TH.drawCounter(ctx, 640, 66, state.found.length, state.scene.diffs.length);
    // combo badge in the gap between the panel labels
    var comboLeft = state.lastFindAt === null ? 0
      : Math.max(0, TH.COMBO_WINDOW - (now - state.lastFindAt));
    ctx.font = '900 38px "Trebuchet MS", Verdana, sans-serif';
    var comboW = ctx.measureText('COMBO ×' + Math.max(1, state.combo)).width;
    TH.drawCombo(ctx, 640 - comboW / 2, 140, state.combo, comboLeft, now);
    // hint button
    TH.drawHintButton(ctx, HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h,
                      state.hints, hoverHint);
    TH.drawTwinPanels(ctx, state, t, now);
    if (state.over) drawLose();
  }

  function drawLose() {
    ctx.fillStyle = 'rgba(18,53,91,0.55)';
    ctx.fillRect(0, 0, W, H);
    TH.rr(ctx, 340, 196, 600, 330, 28);
    ctx.fillStyle = '#fff8ea'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 62px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#e63946';
    ctx.fillText(state.over === 'time' ? "TIME'S UP!" : 'OUT OF HEARTS!', 640, 272);
    ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = TH.NAVY;
    ctx.fillText('You found ' + state.found.length + ' of ' +
                 state.scene.diffs.length + ' differences.', 640, 340);
    ctx.fillText('The harbour bell rings for a retry!', 640, 384);
    TH.rr(ctx, RETRY_BTN.x, RETRY_BTN.y, RETRY_BTN.w, RETRY_BTN.h, 31);
    ctx.fillStyle = TH.CORAL; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    TH.rr(ctx, SCENES_BTN.x, SCENES_BTN.y, SCENES_BTN.w, SCENES_BTN.h, 31);
    ctx.fillStyle = TH.TURQ; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('↻ RETRY', RETRY_BTN.x + RETRY_BTN.w / 2, RETRY_BTN.y + 32);
    ctx.fillText('☰ SCENES', SCENES_BTN.x + SCENES_BTN.w / 2, SCENES_BTN.y + 32);
  }

  function frame(stamp) {
    if (lastStamp === null) lastStamp = stamp;
    var dt = Math.min(0.05, (stamp - lastStamp) / 1000);
    lastStamp = stamp;
    if (!shotMode) {
      t += dt; now += dt;
      if (screen === 'play' && state && !state.over) {
        state.remaining -= dt;
        state.elapsed += dt;
        if (state.remaining <= 0) { state.remaining = 0; lose('time'); }
      }
    }
    if (screen === 'gallery') TH.drawGallery(ctx, progress, t, hoverCard);
    else if (screen === 'clear') TH.drawClear(ctx, state.scene, state.clearStats, t);
    else drawPlay();
    window.requestAnimationFrame(frame);
  }

  function toCanvas(evt) {
    var rect = canvas.getBoundingClientRect();
    return { x: (evt.clientX - rect.left) * W / rect.width,
             y: (evt.clientY - rect.top) * H / rect.height };
  }
  function updateLens(x, y) {
    var hit = TH.panelAt(x, y);
    if (hit) state.lens = { x: hit.lx, y: hit.ly };
    else if (state) {
      state.lens = {
        x: Math.max(30, Math.min(570, x < 640 ? x - TH.PANEL.leftX : x - TH.PANEL.rightX)),
        y: Math.max(30, Math.min(512, y - TH.PANEL.y))
      };
    }
  }

  canvas.addEventListener('mousedown', function (evt) {
    var p = toCanvas(evt); mouse = p;
    if (evt.button === 2) {
      if (screen === 'play' && state) { updateLens(p.x, p.y); state.lensOn = true; }
      return;
    }
    if (evt.button === 0) clickAt(p.x, p.y);
  });
  window.addEventListener('mouseup', function (evt) {
    if (evt.button === 2 && state) state.lensOn = false;
  });
  canvas.addEventListener('contextmenu', function (evt) { evt.preventDefault(); });
  canvas.addEventListener('mousemove', function (evt) {
    var p = toCanvas(evt); mouse = p;
    hoverHint = inRect(p.x, p.y, HINT_BTN);
    hoverCard = -1;
    if (screen === 'gallery')
      for (var i = 0; i < 8; i++) if (inRect(p.x, p.y, TH.cardRect(i))) hoverCard = i;
    if (screen === 'play' && state && state.lensOn) updateLens(p.x, p.y);
  });
  window.addEventListener('keydown', function (evt) {
    var key = evt.key.toLowerCase();
    if (key === 'h') useHint();
    else if (key === 'm' && screen === 'play' && state) {
      updateLens(mouse.x, mouse.y); state.lensOn = true;
    } else if (key === 'escape') screen = 'gallery';
  });
  window.addEventListener('keyup', function (evt) {
    if (evt.key.toLowerCase() === 'm' && state) state.lensOn = false;
  });

  // ---- staged screenshot states -------------------------------------------
  function stageFound(count) {
    for (var i = 0; i < count; i++) {
      var d = state.scene.diffs[i];
      state.foundSet[d.index] = true;
      state.found.push({ diff: d, order: i + 1, at: -10 });
    }
  }
  function applyShot(name) {
    shotMode = name;
    now = 100;
    if (name === 'cover') {
      t = 1.35;
      startScene(0);
      stageFound(4);
      state.hearts = 3; state.hints = 3;
      state.combo = 5; state.bestCombo = 5; state.lastFindAt = now;
      state.score = 12450; state.remaining = 107; state.elapsed = 73;
      state.clicks = 5; state.correctClicks = 4;
      progress = defaultProgress();
      progress[0].stars = 3; progress[1].stars = 3; progress[2].stars = 2;
      state.found[3].at = now - 0.45;
      state.popup = { diff: state.found[3].diff, gain: 1800, at: now - 0.45 };
    } else if (name === 'gallery') {
      t = 1.35;
      screen = 'gallery';
      progress = defaultProgress();
      var stars = [3, 3, 2], bests = [151, 168, 142, 171, 158, 149];
      for (var i = 0; i < 6; i++) {
        progress[i].stars = stars[i] || 0;
        progress[i].best = bests[i];
      }
    } else if (name === 'night') {
      t = 1.35;
      startScene(3);
      stageFound(8);
      state.hearts = 2; state.hints = 2;
      state.combo = 3; state.bestCombo = 4; state.lastFindAt = now;
      state.score = 14980; state.remaining = 24; state.elapsed = 141;
      state.clicks = 9; state.correctClicks = 8;
      progress = defaultProgress();
      progress[0].stars = 3; progress[1].stars = 3; progress[2].stars = 2;
      state.hintQuad = TH.quadrantOf(state.scene.diffs[8]);
      state.hintUntil = now + 1.1;
      state.lensOn = true;
      state.lens = { x: 448, y: 344 };
    } else if (name === 'clear') {
      t = 2.2;
      startScene(0);
      stageFound(7);
      state.clearStats = { time: 151, accuracy: 92, bestCombo: 6,
                           score: 18240, stars: 3, nextName: 'BAKERY ROW' };
      screen = 'clear';
    }
  }

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  if (shot) applyShot(shot);
  else if (params.get('scene')) startScene(Math.min(7, Math.max(0, +params.get('scene') || 0)));

  // Small API for automated playthrough checks.
  window.__TH_API = {
    clickAt: clickAt, useHint: useHint, startScene: startScene,
    setLens: function (on, x, y) {
      if (!state) return;
      state.lensOn = !!on;
      if (x !== undefined) state.lens = { x: x, y: y };
    },
    snapshot: function () {
      return {
        screen: screen,
        scene: state ? state.scene.name : null,
        found: state ? state.found.length : 0,
        total: state ? state.scene.diffs.length : 0,
        hearts: state ? state.hearts : 0,
        hints: state ? state.hints : 0,
        combo: state ? state.combo : 0,
        score: state ? state.score : 0,
        lensOn: state ? state.lensOn : false,
        hintActive: state ? now < state.hintUntil : false,
        over: state ? state.over : null,
        totalDiffs: TH.TOTAL_DIFFS
      };
    }
  };

  window.requestAnimationFrame(frame);
})();
