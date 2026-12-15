// HINT: a lantern beam sweeps the quadrant that holds one unfound
// difference for 2 seconds. Three hints per scene.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  function quadrantOf(diff) {
    return { qx: diff.x < 300 ? 0 : 300, qy: diff.y < 275 ? 0 : 275 };
  }

  // Draw inside one panel (local coords, already translated + clipped).
  // sweepT: 0..1 progress through the 2-second sweep.
  function drawHintSweep(ctx, quad, sweepT, t) {
    var qx = quad.qx, qy = quad.qy, qw = 300, qh = 275;
    ctx.save();
    ctx.fillStyle = 'rgba(255,205,80,0.20)';
    ctx.fillRect(qx, qy, qw, qh);
    // beam pivoting from the quadrant's top-inner corner
    var pivotX = qx === 0 ? qx + qw : qx;
    var pivotY = qy;
    var base = Math.atan2(qy + qh / 2 - pivotY, qx + qw / 2 - pivotX);
    var ang = base + Math.sin(sweepT * Math.PI * 2.4) * 0.55;
    var len = 430, spread = 0.30;
    var grad = ctx.createRadialGradient(pivotX, pivotY, 10, pivotX, pivotY, len);
    grad.addColorStop(0, 'rgba(255,224,120,0.85)');
    grad.addColorStop(1, 'rgba(255,224,120,0)');
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX + Math.cos(ang - spread) * len, pivotY + Math.sin(ang - spread) * len);
    ctx.lineTo(pivotX + Math.cos(ang + spread) * len, pivotY + Math.sin(ang + spread) * len);
    ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    // glowing quadrant frame
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255,183,3,' + (0.75 + Math.sin(t * 9) * 0.25) + ')';
    ctx.setLineDash([18, 12]);
    ctx.strokeRect(qx + 5, qy + 5, qw - 10, qh - 10);
    ctx.setLineDash([]);
    // little lantern at the pivot
    ctx.save(); ctx.translate(pivotX, pivotY + 6); ctx.scale(0.62, 0.62);
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 32, 0, 0, Math.PI * 2);
    ctx.fillStyle = TH.GOLD; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawHintButton(ctx, x, y, w, h, hintsLeft, hover) {
    TH.rr(ctx, x, y, w, h, 16);
    ctx.fillStyle = hintsLeft > 0 ? (hover ? '#ffc93c' : TH.GOLD) : 'rgba(18,53,91,0.25)';
    ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.save(); ctx.translate(x + 34, y + h / 2); ctx.scale(0.55, 0.55);
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 32, 0, 0, Math.PI * 2);
    ctx.fillStyle = TH.CORAL; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 32, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(18,53,91,0.6)'; ctx.stroke();
    ctx.restore();
    ctx.font = '900 34px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = TH.NAVY;
    ctx.fillText('HINT ×' + hintsLeft, x + 58, y + h / 2 + 1);
  }

  TH.quadrantOf = quadrantOf;
  TH.drawHintSweep = drawHintSweep;
  TH.drawHintButton = drawHintButton;
})();
