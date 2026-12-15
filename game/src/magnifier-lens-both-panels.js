// Magnifier: hold M or right mouse — a big round lens enlarges the same
// spot in BOTH panels at once so the twins can be compared up close.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});
  var LENS_R = 112, ZOOM = 1.85;

  // panelX/panelY top-left of panel; lx/ly lens centre in panel-local coords.
  function drawLens(ctx, scene, mirror, panelX, panelY, lx, ly, t) {
    var cx = panelX + lx, cy = panelY + ly;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, LENS_R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - LENS_R, cy - LENS_R, LENS_R * 2, LENS_R * 2);
    ctx.translate(cx, cy);
    ctx.scale(ZOOM, ZOOM);
    ctx.translate(-lx, -ly);
    TH.drawSceneLocal(ctx, scene, mirror, t);
    ctx.restore();
    // glass rim + handle
    ctx.beginPath(); ctx.arc(cx, cy, LENS_R, 0, Math.PI * 2);
    ctx.lineWidth = 13; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, LENS_R - 9, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = TH.GOLD; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + LENS_R * 0.7, cy + LENS_R * 0.7);
    ctx.lineTo(cx + LENS_R * 1.28, cy + LENS_R * 1.28);
    ctx.lineWidth = 26; ctx.strokeStyle = TH.NAVY; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + LENS_R * 0.7, cy + LENS_R * 0.7);
    ctx.lineTo(cx + LENS_R * 1.28, cy + LENS_R * 1.28);
    ctx.lineWidth = 15; ctx.strokeStyle = TH.CORAL; ctx.stroke();
    // glass shine
    ctx.beginPath();
    ctx.ellipse(cx - LENS_R * 0.42, cy - LENS_R * 0.5, 34, 16, -0.7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
    // crosshair dot at the exact compared point
    ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = TH.CORAL; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }

  TH.LENS_R = LENS_R;
  TH.drawLens = drawLens;
})();
