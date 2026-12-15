// The twin stage: HARBOR (left) and MIRROR (right) panels filling most of
// the frame, big labels above each, thick navy divider with a mirror medal.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  var PANEL_Y = 160, PANEL_W = 600, PANEL_H = 542;
  var LEFT_X = 16, RIGHT_X = 664;
  TH.PANEL = { y: PANEL_Y, w: PANEL_W, h: PANEL_H, leftX: LEFT_X, rightX: RIGHT_X };

  function panelLabel(ctx, cx, text, color) {
    ctx.font = '900 36px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var w = ctx.measureText(text).width + 44;
    TH.rr(ctx, cx - w / 2, 112, w, 44, 22);
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, cx, 135);
  }

  function drawPanel(ctx, scene, mirror, panelX, t, state, now) {
    ctx.save();
    TH.rr(ctx, panelX, PANEL_Y, PANEL_W, PANEL_H, 18);
    ctx.clip();
    ctx.translate(panelX, PANEL_Y);
    TH.drawSceneLocal(ctx, scene, mirror, t);
    if (state.hintQuad && now < state.hintUntil) {
      var sweepT = 1 - (state.hintUntil - now) / 2;
      TH.drawHintSweep(ctx, state.hintQuad, sweepT, t);
    }
    ctx.restore();
    TH.rr(ctx, panelX, PANEL_Y, PANEL_W, PANEL_H, 18);
    ctx.lineWidth = 7; ctx.strokeStyle = TH.NAVY; ctx.stroke();
  }

  function drawTwinPanels(ctx, state, t, now) {
    var scene = state.scene;
    panelLabel(ctx, LEFT_X + PANEL_W / 2, '⚓ HARBOR', TH.TURQ);
    panelLabel(ctx, RIGHT_X + PANEL_W / 2, 'MIRROR ✦', TH.CORAL);
    drawPanel(ctx, scene, false, LEFT_X, t, state, now);
    drawPanel(ctx, scene, true, RIGHT_X, t, state, now);
    // thick navy divider + mirror medal
    ctx.fillStyle = TH.NAVY;
    ctx.fillRect(622, PANEL_Y - 6, 36, PANEL_H + 12);
    var mx = 640, my = PANEL_Y + PANEL_H / 2;
    ctx.beginPath(); ctx.arc(mx, my, 42, 0, Math.PI * 2);
    ctx.fillStyle = TH.GOLD; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#dff6ff'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx - 16, my + 14); ctx.lineTo(mx + 6, my - 18);
    ctx.moveTo(mx - 4, my + 18); ctx.lineTo(mx + 18, my - 12);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineCap = 'round'; ctx.stroke();
    TH.drawStar(ctx, mx, my - 56, 13, t * 0.8, TH.GOLD);
    TH.drawStar(ctx, mx, my + 56, 13, -t * 0.8, TH.GOLD);
    // magnifier lenses (both panels, same spot), then rings on top
    if (state.lensOn && state.lens) {
      TH.drawLens(ctx, scene, false, LEFT_X, PANEL_Y, state.lens.x, state.lens.y, t);
      TH.drawLens(ctx, scene, true, RIGHT_X, PANEL_Y, state.lens.x, state.lens.y, t);
    }
    TH.drawFoundRings(ctx, LEFT_X, PANEL_Y, state.found, now);
    TH.drawFoundRings(ctx, RIGHT_X, PANEL_Y, state.found, now);
    TH.drawScorePopup(ctx, LEFT_X, PANEL_Y, state.popup, now);
    TH.drawScorePopup(ctx, RIGHT_X, PANEL_Y, state.popup, now);
    TH.drawWrongMark(ctx, state.wrongMark, now);
  }

  // Which panel + local coords for a canvas point, or null.
  function panelAt(x, y) {
    if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
    if (x >= LEFT_X && x <= LEFT_X + PANEL_W)
      return { mirror: false, lx: x - LEFT_X, ly: y - PANEL_Y };
    if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W)
      return { mirror: true, lx: x - RIGHT_X, ly: y - PANEL_Y };
    return null;
  }

  TH.drawTwinPanels = drawTwinPanels;
  TH.panelAt = panelAt;
})();
