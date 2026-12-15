// Gold rings on BOTH panels for every found difference, with its order
// number and a star burst at the moment of discovery.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  function star(ctx, x, y, r, rot, color) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = rot + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      var px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
  }
  TH.drawStar = star;

  // panelX/panelY: top-left of one panel. found: [{diff, order, at}]
  function drawFoundRings(ctx, panelX, panelY, found, now) {
    found.forEach(function (f) {
      // clamp so the ring never spills past the panel frame
      var x = Math.max(panelX + 54, Math.min(panelX + TH.PANEL.w - 54, panelX + f.diff.x));
      var y = Math.max(panelY + 54, Math.min(panelY + TH.PANEL.h - 54, panelY + f.diff.y));
      var age = now - f.at;
      var pop = age < 0.35 ? 0.6 + (age / 0.35) * 0.55 : 1;
      var r = 47 * Math.min(pop, 1.12);
      ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.lineWidth = 9; ctx.strokeStyle = TH.GOLD; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = TH.NAVY;
      ctx.setLineDash([2, 14]); ctx.stroke(); ctx.setLineDash([]);
      // order badge
      var bx = x + r * 0.72, by = y - r * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fillStyle = TH.CORAL; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 21px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(f.order), bx, by + 1);
      // star burst (first 0.9s) + two resting sparkles afterwards
      if (age < 0.9) {
        for (var i = 0; i < 10; i++) {
          var a = i * Math.PI / 5 + age * 2.2;
          var dist = 34 + age * 95;
          star(ctx, x + Math.cos(a) * dist, y + Math.sin(a) * dist,
               13 * (1 - age * 0.55), a, i % 2 ? TH.GOLD : TH.CORAL);
        }
      } else {
        star(ctx, x - r - 4, y - r * 0.4, 10, 0.4, TH.GOLD);
        star(ctx, x + r + 4, y + r * 0.45, 8, 1.1, TH.GOLD);
      }
    });
  }

  // Red X flash where a wrong click landed.
  function drawWrongMark(ctx, mark, now) {
    if (!mark) return;
    var age = now - mark.at;
    if (age > 0.8) return;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.8;
    ctx.lineWidth = 11; ctx.strokeStyle = '#e63946'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 24, mark.y - 24); ctx.lineTo(mark.x + 24, mark.y + 24);
    ctx.moveTo(mark.x + 24, mark.y - 24); ctx.lineTo(mark.x - 24, mark.y + 24);
    ctx.stroke();
    ctx.restore();
  }

  // Floating "+1,800" score popup above the latest find, both panels.
  function drawScorePopup(ctx, panelX, panelY, popup, now) {
    if (!popup) return;
    var age = now - popup.at;
    if (age < 0 || age > 1.6) return;
    var x = Math.max(panelX + 70, Math.min(panelX + TH.PANEL.w - 70, panelX + popup.diff.x));
    var y = panelY + popup.diff.y - 74 - age * 34;
    ctx.save();
    ctx.globalAlpha = age > 1.1 ? 1 - (age - 1.1) / 0.5 : 1;
    ctx.font = '900 44px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var label = '+' + popup.gain.toLocaleString('en-US');
    ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff';
    ctx.strokeText(label, x, y);
    ctx.fillStyle = '#e4572e';
    ctx.fillText(label, x, y);
    star(ctx, x - 86, y - 6, 17, age * 2, TH.GOLD);
    star(ctx, x + 86, y - 6, 17, -age * 2, TH.GOLD);
    ctx.restore();
  }
  TH.drawScorePopup = drawScorePopup;
  TH.drawFoundRings = drawFoundRings;
  TH.drawWrongMark = drawWrongMark;
})();
