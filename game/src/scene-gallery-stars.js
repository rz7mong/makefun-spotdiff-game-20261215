// "CHOOSE A SCENE" gallery: eight coloured cards with live mini previews,
// 1-3 stars, best times and padlocks on scenes not yet unlocked.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  var CARD_W = 292, CARD_H = 262, GAP = 16, X0 = 32, Y0 = 122;
  TH.GALLERY = { w: CARD_W, h: CARD_H, gap: GAP, x0: X0, y0: Y0 };

  function cardRect(i) {
    return { x: X0 + (i % 4) * (CARD_W + GAP),
             y: Y0 + Math.floor(i / 4) * (CARD_H + GAP),
             w: CARD_W, h: CARD_H };
  }
  TH.cardRect = cardRect;

  function padlock(ctx, x, y, s) {
    ctx.beginPath(); ctx.arc(x, y - s * 0.32, s * 0.52, Math.PI, 0);
    ctx.lineWidth = s * 0.34; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    TH.rr(ctx, x - s * 0.78, y - s * 0.34, s * 1.56, s * 1.24, s * 0.24);
    ctx.fillStyle = TH.GOLD; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + s * 0.16, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = TH.NAVY; ctx.fill();
    TH.line(ctx, x, y + s * 0.2, x, y + s * 0.52, TH.NAVY, s * 0.22);
  }

  function drawGallery(ctx, progress, t, hoverCard) {
    // backdrop: cream with harbour bunting
    ctx.fillStyle = TH.CREAM; ctx.fillRect(0, 0, 1280, 720);
    var cols = [TH.CORAL, TH.TURQ, TH.GOLD, TH.PINK, TH.PURPLE];
    for (var row = 0; row < 1; row++) {
      var yBase = 2;
      ctx.beginPath(); ctx.moveTo(0, yBase);
      ctx.quadraticCurveTo(640, yBase + (row === 0 ? 54 : -54), 1280, yBase);
      ctx.lineWidth = 4; ctx.strokeStyle = TH.NAVY; ctx.stroke();
      for (var i = 0; i < 16; i++) {
        var fx = 40 + i * 80;
        var fy = yBase + (row === 0 ? 1 : -1) * (30 - Math.abs(i - 7.5) * 2.6);
        TH.poly(ctx, [[fx - 17, fy], [fx + 17, fy],
                      [fx, fy + (row === 0 ? 34 : -34)]]);
        TH.shape(ctx, cols[i % cols.length], 3.5);
      }
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 58px "Trebuchet MS", Verdana, sans-serif';
    ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff';
    ctx.strokeText('CHOOSE A SCENE', 640, 66);
    ctx.fillStyle = TH.NAVY;
    ctx.fillText('CHOOSE A SCENE', 640, 66);
    TH.drawStar(ctx, 268, 66, 24, t * 0.6, TH.GOLD);
    TH.drawStar(ctx, 1012, 66, 24, -t * 0.6, TH.GOLD);
    // banked-stars + total-differences pill, top right
    var banked = progress.reduce(function (a, p) { return a + (p.stars || 0); }, 0);
    TH.rr(ctx, 1036, 40, 228, 52, 26);
    ctx.fillStyle = TH.GOLD; ctx.fill();
    ctx.lineWidth = 4.5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
    ctx.font = '900 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = TH.NAVY;
    ctx.fillText('\u2605 ' + banked + '/24 · 79 DIFFS', 1150, 67);

    TH.SCENES.forEach(function (scene, i) {
      var r = cardRect(i);
      var prog = progress[i] || {};
      var locked = !prog.unlocked;
      var lift = hoverCard === i && !locked ? -6 : 0;
      ctx.save(); ctx.translate(0, lift);
      TH.rr(ctx, r.x + 5, r.y + 8, r.w, r.h, 20);
      ctx.fillStyle = 'rgba(18,53,91,0.22)'; ctx.fill();
      TH.rr(ctx, r.x, r.y, r.w, r.h, 20);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = TH.NAVY; ctx.stroke();
      // live mini preview of the real scene
      ctx.save();
      TH.rr(ctx, r.x + 10, r.y + 10, r.w - 20, 142, 14); ctx.clip();
      ctx.translate(r.x + 10, r.y + 10);
      ctx.scale((r.w - 20) / 600, (r.w - 20) / 600);
      TH.drawSceneLocal(ctx, scene, false, t + i * 0.7);
      ctx.restore();
      TH.rr(ctx, r.x + 10, r.y + 10, r.w - 20, 142, 14);
      ctx.lineWidth = 4; ctx.strokeStyle = TH.NAVY; ctx.stroke();
      // number badge
      ctx.beginPath(); ctx.arc(r.x + 34, r.y + 34, 22, 0, Math.PI * 2);
      ctx.fillStyle = scene.accent; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText(String(i + 1), r.x + 34, r.y + 35);
      // name + diff count
      ctx.fillStyle = TH.NAVY;
      var nameSize = 30;
      ctx.font = '900 ' + nameSize + 'px "Trebuchet MS", Verdana, sans-serif';
      while (ctx.measureText(scene.name).width > r.w - 24 && nameSize > 17) {
        nameSize -= 1;
        ctx.font = '900 ' + nameSize + 'px "Trebuchet MS", Verdana, sans-serif';
      }
      ctx.fillText(scene.name, r.x + r.w / 2, r.y + 176);
      ctx.font = '900 25px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = TH.CORAL;
      ctx.fillText(scene.diffs.length + ' DIFFERENCES · ' + TH.fmtTime(scene.seconds),
                   r.x + r.w / 2, r.y + 204);
      // stars
      for (var s = 0; s < 3; s++)
        TH.drawStar(ctx, r.x + 46 + s * 54, r.y + 234, 24, -Math.PI / 2,
                    s < (prog.stars || 0) ? TH.GOLD : 'rgba(18,53,91,0.16)');
      // best time
      ctx.font = '900 23px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = TH.NAVY;
      ctx.textAlign = 'right';
      ctx.fillText(prog.best ? 'BEST ' + TH.fmtTime(prog.best) : 'BEST --:--',
                   r.x + r.w - 16, r.y + 234);
      ctx.textAlign = 'center';
      if (locked) {
        TH.rr(ctx, r.x, r.y, r.w, r.h, 20);
        ctx.fillStyle = 'rgba(18,53,91,0.58)'; ctx.fill();
        padlock(ctx, r.x + r.w / 2, r.y + 92, 44);
        TH.rr(ctx, r.x + 16, r.y + r.h - 52, r.w - 32, 40, 20);
        ctx.fillStyle = TH.NAVY; ctx.fill();
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
        ctx.fillText('CLEAR SCENE ' + i + ' TO UNLOCK', r.x + r.w / 2, r.y + r.h - 31);
      }
      ctx.restore();
    });
  }

  TH.drawGallery = drawGallery;
})();
