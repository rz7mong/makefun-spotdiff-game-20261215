// "SCENE CLEAR!" payoff: confetti rain, the giant harbour bell, three gold
// stars and the real run stats, with a NEXT button to the following scene.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  function confetti(ctx, t, count) {
    var cols = [TH.CORAL, TH.TURQ, TH.GOLD, TH.PINK, TH.PURPLE, '#37d67a'];
    for (var i = 0; i < (count || 150); i++) {
      var seed = i * 137.5;
      var x = (seed * 7.3) % 1280 + Math.sin(t * 1.7 + i) * 22;
      var y = ((seed * 3.1 + t * (90 + (i % 5) * 26)) % 780) - 30;
      var rot = t * (1.5 + (i % 4) * 0.7) + i;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = cols[i % cols.length];
      if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-9, -5, 18, 10);
      ctx.restore();
    }
  }
  TH.drawConfetti = confetti;

  function statBox(ctx, x, y, w, label, value, color) {
    TH.rr(ctx, x, y, w, 104, 18);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#5a6e85';
    ctx.fillText(label, x + w / 2, y + 28);
    ctx.font = '900 46px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(value, x + w / 2, y + 70);
  }

  // stats: {time, accuracy, bestCombo, score, stars, nextName}
  function drawClear(ctx, scene, stats, t) {
    ctx.fillStyle = TH.CREAM; ctx.fillRect(0, 0, 1280, 720);
    // sunburst behind the bell
    ctx.save(); ctx.translate(640, 300);
    for (var i = 0; i < 24; i++) {
      ctx.rotate(Math.PI / 12);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(560, -34); ctx.lineTo(560, 34); ctx.closePath();
      ctx.fillStyle = i % 2 ? 'rgba(255,183,3,0.13)' : 'rgba(23,182,167,0.10)';
      ctx.fill();
    }
    ctx.restore();
    confetti(ctx, t, 150);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 84px "Trebuchet MS", Verdana, sans-serif';
    ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff';
    ctx.strokeText('SCENE CLEAR!', 640, 82);
    ctx.fillStyle = TH.NAVY;
    ctx.fillText('SCENE CLEAR!', 640, 82);
    ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = TH.CORAL;
    ctx.fillText(scene.name + ' — ALL ' + scene.diffs.length + ' DIFFERENCES FOUND!',
                 640, 140);
    // giant bell, gently swinging
    ctx.save();
    ctx.translate(640, 196);
    ctx.rotate(Math.sin(t * 1.9) * 0.09);
    ctx.translate(0, 92);
    TH.drawBell(ctx, 1.55, TH.GOLD);
    ctx.restore();
    // three big stars
    for (var s = 0; s < 3; s++) {
      var pop = 1 + Math.sin(t * 3 + s * 1.1) * 0.06;
      TH.drawStar(ctx, 640 + (s - 1) * 118, 428, 46 * pop, -Math.PI / 2,
                  s < stats.stars ? TH.GOLD : 'rgba(18,53,91,0.16)');
    }
    var bw = 252, gap = 22, x0 = 640 - (bw * 4 + gap * 3) / 2;
    statBox(ctx, x0, 492, bw, 'TIME', TH.fmtTime(stats.time), TH.NAVY);
    statBox(ctx, x0 + (bw + gap), 492, bw, 'ACCURACY', stats.accuracy + '%', TH.TURQ);
    statBox(ctx, x0 + (bw + gap) * 2, 492, bw, 'BEST COMBO', '×' + stats.bestCombo, '#e4572e');
    statBox(ctx, x0 + (bw + gap) * 3, 492, bw, 'SCORE',
            stats.score.toLocaleString('en-US'), TH.CORAL);
    // NEXT + gallery buttons
    if (stats.nextName) {
      TH.rr(ctx, 640 - 300, 622, 400, 68, 34);
      ctx.fillStyle = TH.CORAL; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 34px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('NEXT: ' + stats.nextName + ' ▶', 640 - 100, 657);
    }
    TH.rr(ctx, 640 + 128, 622, 212, 68, 34);
    ctx.fillStyle = TH.TURQ; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('☰ SCENES', 640 + 234, 657);
  }

  TH.CLEAR_BUTTONS = {
    next: { x: 340, y: 622, w: 400, h: 68 },
    scenes: { x: 768, y: 622, w: 212, h: 68 }
  };
  TH.drawClear = drawClear;
})();
