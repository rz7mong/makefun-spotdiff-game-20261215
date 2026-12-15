// Giant FOUND counter: "FOUND 4/7 · 3 LEFT" plus a row of magnifier icons
// that fill gold as differences are found.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  function magnifierIcon(ctx, x, y, r, filled) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = filled ? TH.GOLD : 'rgba(255,255,255,0.55)';
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    if (filled) {
      ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.36, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(x + r * 0.72, y + r * 0.72);
    ctx.lineTo(x + r * 1.35, y + r * 1.35);
    ctx.lineWidth = 7; ctx.strokeStyle = TH.NAVY; ctx.lineCap = 'round'; ctx.stroke();
  }
  TH.magnifierIcon = magnifierIcon;

  function drawCounter(ctx, cx, y, foundCount, total) {
    var left = total - foundCount;
    ctx.textBaseline = 'middle';
    ctx.font = '900 46px "Trebuchet MS", Verdana, sans-serif';
    var a = 'FOUND ' + foundCount + '/' + total + ' · ';
    var wa = ctx.measureText(a).width;
    ctx.font = '900 68px "Trebuchet MS", Verdana, sans-serif';
    var b = left + ' LEFT';
    var wb = ctx.measureText(b).width;
    var x = cx - (wa + wb) / 2;
    ctx.textAlign = 'left';
    ctx.font = '900 46px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = TH.NAVY;
    ctx.fillText(a, x, y + 4);
    ctx.font = '900 68px "Trebuchet MS", Verdana, sans-serif';
    ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff';
    ctx.strokeText(b, x + wa, y);
    ctx.fillStyle = TH.CORAL;
    ctx.fillText(b, x + wa, y);
    // magnifier icon row under the counter
    var n = total, gap = 28, rowW = (n - 1) * gap;
    for (var i = 0; i < n; i++)
      magnifierIcon(ctx, cx - rowW / 2 + i * gap, y + 42, 9, i < foundCount);
  }

  TH.drawCounter = drawCounter;
})();
