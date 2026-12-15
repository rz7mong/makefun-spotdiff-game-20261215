// Hearts (3 wrong clicks end the hunt) and the combo streak: finds chained
// within 6 seconds raise COMBO xN and multiply the score bonus.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});
  var COMBO_WINDOW = 6;

  function heart(ctx, x, y, s, filled) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.85);
    ctx.bezierCurveTo(x - s * 1.25, y + s * 0.1, x - s * 0.72, y - s * 0.95, x, y - s * 0.32);
    ctx.bezierCurveTo(x + s * 0.72, y - s * 0.95, x + s * 1.25, y + s * 0.1, x, y + s * 0.85);
    ctx.closePath();
    ctx.fillStyle = filled ? '#ff4757' : 'rgba(18,53,91,0.16)';
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    if (filled) {
      ctx.beginPath(); ctx.ellipse(x - s * 0.38, y - s * 0.34, s * 0.2, s * 0.13, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    }
  }
  TH.drawHeart = heart;

  function drawHearts(ctx, x, y, hearts) {
    for (var i = 0; i < 3; i++) heart(ctx, x + i * 52, y, 21, i < hearts);
  }

  function drawCombo(ctx, x, y, combo, comboLeft, now) {
    if (combo < 2) {
      ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(18,53,91,0.45)';
      ctx.fillText('COMBO ×1', x, y);
      return;
    }
    var pop = 1 + Math.max(0, Math.sin(now * 6)) * 0.05;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
    ctx.font = '900 38px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var label = 'COMBO ×' + combo;
    ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff';
    ctx.strokeText(label, 0, 0);
    ctx.fillStyle = '#e4572e';
    ctx.fillText(label, 0, 0);
    var w = ctx.measureText(label).width;
    TH.rr(ctx, 2, 23, w - 4, 9, 4);
    ctx.fillStyle = 'rgba(18,53,91,0.18)'; ctx.fill();
    TH.rr(ctx, 2, 23, Math.max(8, (w - 4) * Math.max(0, comboLeft / COMBO_WINDOW)), 9, 4);
    ctx.fillStyle = TH.GOLD; ctx.fill();
    ctx.restore();
  }

  // Register a find at time `now`; returns the new combo value.
  function registerFind(state, now) {
    if (state.lastFindAt !== null && now - state.lastFindAt <= COMBO_WINDOW)
      state.combo += 1;
    else
      state.combo = 1;
    state.lastFindAt = now;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    return state.combo;
  }

  TH.COMBO_WINDOW = COMBO_WINDOW;
  TH.drawHearts = drawHearts;
  TH.drawCombo = drawCombo;
  TH.registerFind = registerFind;
})();
