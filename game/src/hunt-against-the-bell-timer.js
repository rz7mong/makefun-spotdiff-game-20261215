// Countdown bar + mm:ss clock. Under 30 seconds the clock turns red and
// pulses; at zero the hunt is lost.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  function fmt(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  TH.fmtTime = fmt;

  function drawTimer(ctx, x, y, w, remaining, total, now) {
    var frac = Math.max(0, Math.min(1, remaining / total));
    var danger = remaining < 30;
    TH.rr(ctx, x, y, w, 16, 8);
    ctx.fillStyle = 'rgba(18,53,91,0.18)'; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    if (frac > 0.01) {
      TH.rr(ctx, x + 3, y + 3, Math.max(12, (w - 6) * frac), 10, 5);
      ctx.fillStyle = danger ? '#e63946' : TH.TURQ; ctx.fill();
    }
    var pulse = danger ? 1 + Math.sin(now * 7) * 0.09 : 1;
    ctx.save();
    ctx.translate(x + w + 14, y + 8);
    ctx.scale(pulse, pulse);
    ctx.font = '900 36px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff';
    var label = fmt(remaining);
    ctx.strokeText(label, 0, 1);
    ctx.fillStyle = danger ? '#e63946' : TH.NAVY;
    ctx.fillText(label, 0, 1);
    ctx.restore();
    return danger;
  }

  TH.drawTimer = drawTimer;
})();
