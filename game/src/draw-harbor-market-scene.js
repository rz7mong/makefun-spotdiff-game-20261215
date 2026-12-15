// Dense flat-vector scene renderer. Draws one panel in local 600x550 coords;
// the caller translates/clips. Animation (bobbing boats, waving flags,
// drifting gulls, rising smoke) never moves a difference anchor.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});
  var NAVY = TH.NAVY;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }
  function shape(ctx, fill, lw) {
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = lw || 4; ctx.strokeStyle = NAVY;
    ctx.lineJoin = 'round'; ctx.stroke();
  }
  function line(ctx, x1, y1, x2, y2, color, lw) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.lineWidth = lw || 4; ctx.strokeStyle = color || NAVY;
    ctx.lineCap = 'round'; ctx.stroke();
  }
  // Deterministic pseudo-random stream for decor (stars, rain, bubbles).
  function rng(seed) {
    var s = seed * 2654435761 % 4294967296;
    return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }

  function patternFill(ctx, ob, drawPath) {
    // Base fill, then clip the same path and stamp stripes or dots.
    drawPath(); shape(ctx, ob.color, 4);
    ctx.save(); drawPath(); ctx.clip();
    ctx.fillStyle = ob.color2;
    if (ob.pattern === 'stripes') {
      for (var x = -70; x < 80; x += 18) ctx.fillRect(x, -80, 9, 160);
    } else if (ob.pattern === 'dots') {
      for (var dx = -60; dx < 75; dx += 22)
        for (var dy = -60; dy < 75; dy += 22) { circ(ctx, dx, dy, 5.5); ctx.fill(); }
    }
    ctx.restore();
    drawPath(); ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
  }

  var DRAW = {
    sun: function (ctx, ob, t) {
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4 + Math.sin(t * 0.7) * 0.05;
        line(ctx, Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a) * 47, Math.sin(a) * 47, ob.color, 7);
      }
      circ(ctx, 0, 0, 30); shape(ctx, ob.color, 4);
      circ(ctx, -10, -4, 3.4); ctx.fillStyle = NAVY; ctx.fill();
      circ(ctx, 10, -4, 3.4); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 4, 12, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
    },
    moon: function (ctx, ob) {
      circ(ctx, 0, 0, 30); shape(ctx, ob.color, 4);
      circ(ctx, 15, -9, 24); ctx.fillStyle = 'rgba(43,42,107,0.0)'; ctx.fill();
      ctx.save(); circ(ctx, 0, 0, 30); ctx.clip();
      circ(ctx, 17, -11, 23); ctx.fillStyle = '#3a3577'; ctx.fill(); ctx.restore();
      circ(ctx, 0, 0, 30); ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
      circ(ctx, -13, 12, 4); ctx.fillStyle = 'rgba(18,53,91,0.25)'; ctx.fill();
    },
    cloud: function (ctx, ob) {
      ctx.fillStyle = ob.color;
      circ(ctx, -26, 8, 20); ctx.fill(); circ(ctx, 0, -4, 27); ctx.fill();
      circ(ctx, 28, 8, 20); ctx.fill();
      rr(ctx, -44, 2, 88, 24, 12); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -4, 27, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
      line(ctx, -42, 25, 42, 25, NAVY, 4);
    },
    bubble: function (ctx, ob) {
      circ(ctx, 0, 0, 24);
      ctx.fillStyle = 'rgba(191,243,255,0.35)'; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
      circ(ctx, -8, -9, 6); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
      circ(ctx, 16, 14, 11);
      ctx.fillStyle = 'rgba(191,243,255,0.3)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
    },
    gull: function (ctx, ob, t) {
      var flap = Math.sin(t * 6 + ob.x) * 7;
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); shape(ctx, '#ffffff', 4);
      ctx.beginPath(); ctx.moveTo(-6, -6);
      ctx.quadraticCurveTo(-26, -26 - flap, -42, -14 - flap);
      ctx.quadraticCurveTo(-22, -2, -4, 2); ctx.closePath(); shape(ctx, ob.color, 3.5);
      circ(ctx, 22, -8, 10); shape(ctx, '#ffffff', 4);
      poly(ctx, [[30, -9], [44, -5], [30, -2]]); shape(ctx, TH.GOLD, 3);
      circ(ctx, 24, -10, 2.6); ctx.fillStyle = NAVY; ctx.fill();
      poly(ctx, [[-22, -2], [-38, -10], [-36, 4]]); shape(ctx, ob.color2, 3.5);
    },
    kite: function (ctx, ob, t) {
      var sway = Math.sin(t * 1.6 + ob.x * 0.05) * 4;
      ctx.save(); ctx.rotate(sway * 0.012);
      patternFill(ctx, ob, function () { poly(ctx, [[0, -42], [30, 0], [0, 46], [-30, 0]]); });
      line(ctx, 0, -42, 0, 46, NAVY, 3); line(ctx, -30, 0, 30, 0, NAVY, 3);
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(0, 46);
      ctx.quadraticCurveTo(14 + sway, 72, -4 + sway, 96);
      ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
      for (var i = 0; i < 3; i++) {
        var bx = (i % 2 ? 8 : -6) + sway, by = 62 + i * 16;
        poly(ctx, [[bx - 9, by - 6], [bx + 9, by - 6], [bx, by + 7]]);
        shape(ctx, i % 2 ? TH.CORAL : TH.GOLD, 3);
      }
    },
    fish: function (ctx, ob, t) {
      var wig = Math.sin(t * 3 + ob.x * 0.08) * 3;
      poly(ctx, [[-26, 0], [-46, -18 + wig], [-46, 18 + wig]]); shape(ctx, ob.color2, 4);
      patternFill(ctx, ob, function () {
        ctx.beginPath(); ctx.ellipse(2, 0, 34, 21, 0, 0, Math.PI * 2);
      });
      poly(ctx, [[-4, -18], [12, -32], [18, -14]]); shape(ctx, ob.color2, 3.5);
      circ(ctx, 20, -5, 4); ctx.fillStyle = '#ffffff'; ctx.fill();
      circ(ctx, 21, -5, 2.2); ctx.fillStyle = NAVY; ctx.fill();
      ctx.beginPath(); ctx.arc(28, 4, 6, 0.2, 2.4);
      ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
    },
    flag: function (ctx, ob, t) {
      line(ctx, -24, -34, -24, 38, NAVY, 5);
      circ(ctx, -24, -38, 6); shape(ctx, TH.GOLD, 3.5);
      var w = Math.sin(t * 5 + ob.x * 0.06) * 3;
      patternFill(ctx, ob, function () {
        poly(ctx, [[-24, -34], [34, -22 + w], [-24, -4]]);
      });
    },
    building: function (ctx, ob) {
      var h = 118, w = 84;
      rr(ctx, -w / 2, -h / 2 + 14, w, h - 14, 5); shape(ctx, ob.color, 4);
      patternFill(ctx, { color: ob.color2, color2: '#ffffff', pattern: ob.pattern },
        function () { poly(ctx, [[-w / 2 - 8, -h / 2 + 18], [0, -h / 2 - 22], [w / 2 + 8, -h / 2 + 18]]); });
      for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) {
        rr(ctx, -30 + c * 22, -h / 2 + 30 + r * 34, 15, 20, 3);
        shape(ctx, (r + c) % 2 ? '#fff6bf' : '#bfe9f7', 3);
      }
      rr(ctx, -11, h / 2 - 34, 22, 34, 8); shape(ctx, NAVY, 3.5);
      circ(ctx, 0, -h / 2 + 4, 9); shape(ctx, '#ffffff', 3.5);
    },
    clocktower: function (ctx, ob) {
      rr(ctx, -34, -52, 68, 128, 5); shape(ctx, ob.color, 4);
      patternFill(ctx, { color: ob.color2, color2: '#ffffff', pattern: ob.pattern },
        function () { poly(ctx, [[-44, -50], [0, -104], [44, -50]]); });
      circ(ctx, 0, -24, 27); shape(ctx, '#ffffff', 5);
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        line(ctx, Math.cos(a) * 20, -24 + Math.sin(a) * 20,
             Math.cos(a) * 24, -24 + Math.sin(a) * 24, NAVY, 3);
      }
      line(ctx, 0, -24, 0, -42, NAVY, 5);
      line(ctx, 0, -24, 14, -16, TH.CORAL, 5);
      circ(ctx, 0, -24, 4); ctx.fillStyle = NAVY; ctx.fill();
      rr(ctx, -12, 34, 24, 42, 10); shape(ctx, NAVY, 3.5);
      rr(ctx, -24, 2, 14, 20, 3); shape(ctx, '#fff6bf', 3);
      rr(ctx, 10, 2, 14, 20, 3); shape(ctx, '#fff6bf', 3);
    },
    lighthouse: function (ctx, ob, t) {
      var beam = 0.35 + Math.sin(t * 1.2) * 0.12;
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe9a8';
      poly(ctx, [[0, -86], [150, -86 - 44 * beam * 3], [150, -86 + 30]]);
      ctx.fill(); ctx.restore();
      patternFill(ctx, ob, function () {
        poly(ctx, [[-30, 76], [-20, -62], [20, -62], [30, 76]]);
      });
      rr(ctx, -24, -86, 48, 26, 5); shape(ctx, '#fff6bf', 4);
      circ(ctx, 0, -73, 9); shape(ctx, TH.GOLD, 3.5);
      poly(ctx, [[-30, -86], [0, -112], [30, -86]]); shape(ctx, TH.CORAL, 4);
      rr(ctx, -10, 40, 20, 36, 8); shape(ctx, NAVY, 3.5);
    },
    stall: function (ctx, ob) { drawStall(ctx, ob, 'goods'); },
    bakery: function (ctx, ob) { drawStall(ctx, ob, 'bread'); },
    tank: function (ctx, ob) {
      rr(ctx, -52, -48, 104, 92, 10);
      ctx.fillStyle = 'rgba(174,231,245,0.55)'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
      patternFill(ctx, ob, function () { rr(ctx, -56, -58, 112, 20, 9); });
      ctx.save(); ctx.translate(-18, -6); ctx.scale(0.75, 0.75);
      DRAW.fish(ctx, { color: ob.color, color2: TH.GOLD, pattern: ob.pattern, x: ob.x }, 0);
      ctx.restore();
      ctx.save(); ctx.translate(24, 18); ctx.scale(-0.6, 0.6);
      DRAW.fish(ctx, { color: TH.PINK, color2: TH.TURQ, pattern: 'dots', x: ob.x + 9 }, 1);
      ctx.restore();
      rr(ctx, -52, 44, 104, 14, 4); shape(ctx, NAVY, 3.5);
    },
    tree: function (ctx, ob) {
      rr(ctx, -6, 6, 12, 44, 4); shape(ctx, '#8a5a44', 3.5);
      circ(ctx, -24, -8, 24); shape(ctx, ob.color, 4);
      circ(ctx, 24, -8, 24); shape(ctx, ob.color, 4);
      circ(ctx, 0, -30, 30); shape(ctx, ob.color, 4);
      circ(ctx, -14, -24, 5); shape(ctx, TH.CORAL, 2.5);
      circ(ctx, 16, -40, 5); shape(ctx, TH.CORAL, 2.5);
      circ(ctx, 4, -8, 5); shape(ctx, TH.GOLD, 2.5);
    },
    lamp: function (ctx, ob) {
      line(ctx, 0, -44, 0, 50, NAVY, 6);
      circ(ctx, 0, -54, 17);
      ctx.fillStyle = 'rgba(255,214,90,0.4)'; ctx.fill();
      circ(ctx, 0, -54, 11); shape(ctx, ob.color, 4);
      poly(ctx, [[-15, -62], [0, -78], [15, -62]]); shape(ctx, NAVY, 3.5);
      rr(ctx, -13, 46, 26, 10, 4); shape(ctx, NAVY, 3);
    },
    signal: function (ctx, ob) {
      line(ctx, 0, -40, 0, 52, NAVY, 6);
      rr(ctx, -15, -72, 30, 62, 9); shape(ctx, NAVY, 4);
      circ(ctx, 0, -56, 9); shape(ctx, ob.color, 3);
      circ(ctx, 0, -34, 9); shape(ctx, TH.GOLD, 3);
      circ(ctx, 0, -12, 9); shape(ctx, '#37d67a', 3);
      rr(ctx, -14, 48, 28, 10, 4); shape(ctx, NAVY, 3);
    },
    coral: function (ctx, ob) {
      ctx.lineCap = 'round';
      var branches = [[0, 44, 0, -34], [0, 6, -30, -30], [0, -8, 30, -42],
                      [-16, -16, -38, -44], [16, -24, 40, -52]];
      for (var i = 0; i < branches.length; i++) {
        var b = branches[i];
        line(ctx, b[0], b[1], b[2], b[3], ob.color, 13);
        circ(ctx, b[2], b[3], 9); shape(ctx, ob.color, 3.5);
      }
      circ(ctx, 0, 44, 16); shape(ctx, ob.color, 4);
    },
    person: function (ctx, ob) { drawPerson(ctx, ob, false); },
    diver: function (ctx, ob) { drawPerson(ctx, ob, true); },
    boat: function (ctx, ob, t) {
      var bob = Math.sin(t * 1.8 + ob.x * 0.05) * 3;
      ctx.save(); ctx.translate(0, bob);
      line(ctx, 0, -58, 0, 8, NAVY, 5);
      patternFill(ctx, { color: '#ffffff', color2: ob.color, pattern: ob.pattern },
        function () { poly(ctx, [[4, -56], [4, 2], [44, 2]]); });
      poly(ctx, [[-4, -48], [-4, 2], [-34, 2]]); shape(ctx, ob.color2, 4);
      poly(ctx, [[0, -58], [26, -50], [0, -42]]); shape(ctx, TH.CORAL, 3.5);
      patternFill(ctx, ob, function () {
        poly(ctx, [[-52, 8], [52, 8], [36, 38], [-36, 38]]);
      });
      circ(ctx, -20, 22, 6); shape(ctx, '#ffffff', 3);
      circ(ctx, 4, 22, 6); shape(ctx, '#ffffff', 3);
      circ(ctx, 28, 22, 6); shape(ctx, '#ffffff', 3);
      ctx.restore();
    },
    train: function (ctx, ob, t) {
      rr(ctx, -54, -26, 108, 48, 10); shape(ctx, ob.color, 4);
      patternFill(ctx, { color: ob.color2, color2: '#ffffff', pattern: ob.pattern },
        function () { rr(ctx, -54, -40, 108, 18, 8); });
      for (var i = 0; i < 3; i++) {
        rr(ctx, -42 + i * 32, -16, 22, 24, 4); shape(ctx, '#dff6ff', 3.5);
      }
      rr(ctx, 34, -58, 16, 22, 4); shape(ctx, NAVY, 3.5);
      for (var p = 0; p < 3; p++) {
        var ph = (t * 0.35 + p / 3 + ob.x * 0.001) % 1;
        circ(ctx, 42 + ph * 26, -66 - ph * 34, 7 + ph * 9);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.85 - ph * 0.6) + ')'; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(18,53,91,0.35)'; ctx.stroke();
      }
      circ(ctx, -32, 30, 13); shape(ctx, NAVY, 3.5);
      circ(ctx, 0, 30, 13); shape(ctx, NAVY, 3.5);
      circ(ctx, 34, 30, 13); shape(ctx, NAVY, 3.5);
      circ(ctx, -32, 30, 5); shape(ctx, '#ffffff', 2.5);
      circ(ctx, 34, 30, 5); shape(ctx, '#ffffff', 2.5);
    },
    cart: function (ctx, ob) {
      patternFill(ctx, ob, function () { rr(ctx, -50, -22, 100, 40, 8); });
      for (var i = 0; i < 4; i++) {
        circ(ctx, -34 + i * 23, -30, 13); shape(ctx, i % 2 ? TH.GOLD : TH.CORAL, 3.5);
      }
      line(ctx, 50, -6, 72, -22, NAVY, 5);
      circ(ctx, -30, 30, 15); shape(ctx, NAVY, 3.5);
      circ(ctx, 32, 30, 15); shape(ctx, NAVY, 3.5);
      circ(ctx, -30, 30, 6); shape(ctx, '#ffffff', 2.5);
      circ(ctx, 32, 30, 6); shape(ctx, '#ffffff', 2.5);
    },
    crate: function (ctx, ob) {
      patternFill(ctx, { color: ob.color, color2: 'rgba(255,255,255,0.55)', pattern: ob.pattern },
        function () { rr(ctx, -27, -27, 54, 54, 5); });
      line(ctx, -27, -27, 27, 27, NAVY, 4);
      line(ctx, 27, -27, -27, 27, NAVY, 4);
      rr(ctx, -27, -27, 54, 54, 5);
      ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
    },
    barrel: function (ctx, ob) {
      patternFill(ctx, ob, function () { rr(ctx, -23, -30, 46, 60, 13); });
      line(ctx, -23, -12, 23, -12, NAVY, 4);
      line(ctx, -23, 12, 23, 12, NAVY, 4);
      ctx.beginPath(); ctx.ellipse(0, -30, 23, 8, 0, 0, Math.PI * 2);
      shape(ctx, ob.color2, 3.5);
    },
    lantern: function (ctx, ob, t) {
      var sway = Math.sin(t * 1.4 + ob.x * 0.07) * 2.5;
      line(ctx, 0, -52, sway, -30, NAVY, 3.5);
      ctx.save(); ctx.translate(sway, 0);
      circ(ctx, 0, 0, 40); ctx.fillStyle = 'rgba(255,205,80,0.28)'; ctx.fill();
      patternFill(ctx, ob, function () {
        ctx.beginPath(); ctx.ellipse(0, 0, 25, 32, 0, 0, Math.PI * 2);
      });
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 32, 0, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(18,53,91,0.55)'; ctx.stroke();
      rr(ctx, -13, -40, 26, 11, 4); shape(ctx, NAVY, 3);
      rr(ctx, -13, 29, 26, 11, 4); shape(ctx, NAVY, 3);
      line(ctx, 0, 40, 0, 54, TH.CORAL, 4);
      circ(ctx, 0, 58, 5); shape(ctx, TH.GOLD, 2.5);
      ctx.restore();
    },
    wave: function (ctx, ob, t) {
      var off = Math.sin(t * 2 + ob.x * 0.09) * 4;
      ctx.beginPath();
      ctx.arc(-22 + off, 0, 17, Math.PI, 0);
      ctx.arc(12 + off, 0, 17, Math.PI, 0);
      ctx.lineWidth = 6; ctx.strokeStyle = ob.color; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(-5 + off, 13, 15, Math.PI, 0);
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
    },
    flower: function (ctx, ob) {
      line(ctx, 0, 16, 0, -8, '#2e9e6b', 5);
      for (var i = 0; i < 5; i++) {
        var a = i * Math.PI * 2 / 5 - Math.PI / 2;
        circ(ctx, Math.cos(a) * 13, -16 + Math.sin(a) * 13, 10);
        shape(ctx, ob.color, 3);
      }
      circ(ctx, 0, -16, 9); shape(ctx, TH.GOLD, 3.5);
    },
    seaweed: function (ctx, ob, t) {
      for (var i = -1; i <= 1; i++) {
        var sway = Math.sin(t * 1.7 + ob.x * 0.08 + i) * 7;
        ctx.beginPath(); ctx.moveTo(i * 16, 26);
        ctx.quadraticCurveTo(i * 16 - 12 + sway, -6, i * 16 + sway, -40);
        ctx.lineWidth = 10; ctx.strokeStyle = ob.color; ctx.lineCap = 'round'; ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(18,53,91,0.4)'; ctx.stroke();
      }
    },
    cupcake: function (ctx, ob) {
      patternFill(ctx, { color: ob.color2, color2: '#ffffff', pattern: ob.pattern },
        function () { poly(ctx, [[-26, 2], [26, 2], [18, 42], [-18, 42]]); });
      circ(ctx, -16, -6, 16); shape(ctx, ob.color, 4);
      circ(ctx, 16, -6, 16); shape(ctx, ob.color, 4);
      circ(ctx, 0, -20, 18); shape(ctx, ob.color, 4);
      circ(ctx, 0, -42, 9); shape(ctx, TH.CORAL, 3.5);
      line(ctx, 0, -50, 7, -60, '#2e9e6b', 4);
    },
    starfish: function (ctx, ob) {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 17 : 38;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      patternFill(ctx, ob, function () { poly(ctx, pts); });
      circ(ctx, -6, -4, 3); ctx.fillStyle = NAVY; ctx.fill();
      circ(ctx, 7, -4, 3); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 3, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
    },
    bell: function (ctx, ob) { drawBell(ctx, 1, ob.color); },
    bolt: function (ctx, ob) {
      poly(ctx, [[8, -48], [-24, 8], [-2, 8], [-12, 50], [28, -12], [4, -12]]);
      shape(ctx, ob.color, 4);
    }
  };

  function drawStall(ctx, ob, goods) {
    line(ctx, -46, -18, -46, 48, NAVY, 6);
    line(ctx, 46, -18, 46, 48, NAVY, 6);
    rr(ctx, -50, 12, 100, 40, 6); shape(ctx, '#fff8ea', 4);
    line(ctx, -50, 32, 50, 32, NAVY, 3.5);
    for (var i = 0; i < 4; i++) {
      if (goods === 'bread') {
        ctx.beginPath(); ctx.ellipse(-34 + i * 23, 2, 12, 9, 0, 0, Math.PI * 2);
        shape(ctx, i % 2 ? '#e0a458' : '#c97e3f', 3.5);
        line(ctx, -38 + i * 23, -3, -32 + i * 23, 3, '#8a5a2e', 2.5);
      } else {
        circ(ctx, -34 + i * 23, 1, 11);
        shape(ctx, [TH.CORAL, TH.GOLD, TH.TURQ, TH.PINK][i], 3.5);
      }
    }
    patternFill(ctx, ob, function () {
      poly(ctx, [[-58, -16], [-44, -52], [44, -52], [58, -16]]);
    });
    for (var s = 0; s < 5; s++) {
      ctx.beginPath(); ctx.arc(-44 + s * 22, -16, 11, 0, Math.PI);
      ctx.fillStyle = s % 2 ? ob.color2 : ob.color; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = NAVY; ctx.stroke();
    }
    circ(ctx, 0, -62, 10); shape(ctx, TH.GOLD, 3.5);
  }

  function drawPerson(ctx, ob, diver) {
    line(ctx, -8, 26, -12, 48, NAVY, 6);
    line(ctx, 8, 26, 13, 48, NAVY, 6);
    patternFill(ctx, ob, function () {
      poly(ctx, [[-17, 28], [-13, -8], [13, -8], [17, 28]]);
    });
    line(ctx, -14, 2, -30, 18, ob.color2, 7);
    line(ctx, 14, 2, 30, -8, ob.color2, 7);
    circ(ctx, 0, -24, 16); shape(ctx, ob.color2, 4);
    if (diver) {
      circ(ctx, 0, -24, 21);
      ctx.fillStyle = 'rgba(191,243,255,0.4)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      rr(ctx, 16, -30, 10, 30, 5); shape(ctx, TH.GOLD, 3);
    } else {
      ctx.beginPath(); ctx.arc(0, -27, 17, Math.PI, 0);
      ctx.closePath(); shape(ctx, ob.color, 3.5);
      line(ctx, -21, -27, 21, -27, NAVY, 5);
    }
    circ(ctx, -5, -24, 2.4); ctx.fillStyle = NAVY; ctx.fill();
    circ(ctx, 6, -24, 2.4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -19, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 3; ctx.strokeStyle = NAVY; ctx.stroke();
  }

  function drawBell(ctx, scale, color) {
    ctx.save(); ctx.scale(scale, scale);
    circ(ctx, 0, -58, 11); shape(ctx, NAVY, 4);
    ctx.beginPath();
    ctx.moveTo(-14, -52);
    ctx.quadraticCurveTo(-38, -30, -40, 22);
    ctx.lineTo(-54, 44); ctx.lineTo(54, 44); ctx.lineTo(40, 22);
    ctx.quadraticCurveTo(38, -30, 14, -52);
    ctx.closePath(); shape(ctx, color || TH.GOLD, 5);
    ctx.beginPath(); ctx.ellipse(-18, -8, 9, 30, 0.18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    line(ctx, -54, 44, 54, 44, NAVY, 5);
    circ(ctx, 0, 58, 13); shape(ctx, TH.CORAL, 4);
    ctx.restore();
  }
  TH.drawBell = drawBell;
  TH.rr = rr; TH.circ = circ; TH.poly = poly; TH.shape = shape; TH.line = line;

  function background(ctx, scene, t) {
    var grad = ctx.createLinearGradient(0, 0, 0, 550);
    grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.72, scene.sky[1]);
    grad.addColorStop(0.721, scene.groundColor); grad.addColorStop(1, scene.groundColor);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 600, 550);
    // distant hill / roofline silhouette
    ctx.beginPath(); ctx.moveTo(0, 330);
    ctx.quadraticCurveTo(120, 268, 250, 318);
    ctx.quadraticCurveTo(390, 262, 600, 322);
    ctx.lineTo(600, 400); ctx.lineTo(0, 400); ctx.closePath();
    ctx.fillStyle = scene.hill; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    // ground texture
    var rand = rng(scene.index + 3);
    if (scene.ground.indexOf('water') >= 0 || scene.ground === 'stormsea') {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (var i = 0; i < 14; i++) {
        var x = rand() * 560 + 10, y = 428 + rand() * 105;
        ctx.beginPath(); ctx.arc(x, y, 15, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      }
    } else if (scene.ground === 'tracks') {
      ctx.fillStyle = '#6d5a4a'; ctx.fillRect(0, 520, 600, 30);
      line(ctx, 0, 528, 600, 528, '#d9d9d9', 5);
      line(ctx, 0, 542, 600, 542, '#d9d9d9', 5);
      for (var s = 0; s < 15; s++) ctx.fillRect(8 + s * 41, 520, 12, 30);
    } else {
      ctx.fillStyle = 'rgba(18,53,91,0.12)';
      for (var d = 0; d < 26; d++) {
        ctx.beginPath();
        ctx.ellipse(rand() * 590 + 5, 420 + rand() * 118, 17, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (scene.decor === 'stars') {
      var sr = rng(99);
      for (var st = 0; st < 70; st++) {
        var sx = sr() * 600, sy = sr() * 300, tw = 0.5 + 0.5 * Math.sin(t * 2 + st);
        circ(ctx, sx, sy, 1.6 + sr() * 2);
        ctx.fillStyle = 'rgba(255,246,191,' + (0.45 + tw * 0.55) + ')'; ctx.fill();
      }
    } else if (scene.decor === 'rain') {
      ctx.strokeStyle = 'rgba(220,240,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      var rrnd = rng(7);
      for (var rn = 0; rn < 60; rn++) {
        var rx = rrnd() * 620, ry = (rrnd() * 550 + t * 260) % 560;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 24); ctx.stroke();
      }
    } else if (scene.decor === 'bubbles') {
      var br = rng(21);
      for (var bb = 0; bb < 34; bb++) {
        var bx = br() * 600, by = 550 - ((br() * 550 + t * 26) % 560);
        circ(ctx, bx, by, 2.5 + br() * 5);
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
      }
    }
    // bunting string the flags hang from
    ctx.beginPath(); ctx.moveTo(8, 128);
    ctx.quadraticCurveTo(300, 176, 592, 128);
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(18,53,91,0.65)'; ctx.stroke();
  }

  // Resolve what the MIRROR panel shows for one object.
  function mirrorVersion(scene, ob) {
    for (var i = 0; i < scene.diffs.length; i++) {
      var d = scene.diffs[i];
      if (d.target !== ob.id) continue;
      if (d.type === 'missing') return null;
      var copy = {};
      for (var k in ob) copy[k] = ob[k];
      if (d.type === 'color') {
        if (d.swapRoof) copy.color2 = d.swapRoof; else copy.color = d.swap;
      } else if (d.type === 'pattern') {
        copy.pattern = ob.pattern === 'stripes' ? 'dots' : 'stripes';
      } else if (d.type === 'flip') {
        copy.flip = !ob.flip;
      }
      return copy;
    }
    return ob;
  }

  function drawSceneLocal(ctx, scene, mirror, t) {
    background(ctx, scene, t);
    var list = [];
    scene.objects.forEach(function (ob) {
      var shown = mirror ? mirrorVersion(scene, ob) : ob;
      if (shown) list.push(shown);
    });
    if (mirror) scene.diffs.forEach(function (d) {
      if (d.type === 'extra') list.push(d.extraObject);
    });
    list.sort(function (a, b) { return a.layer - b.layer || a.y - b.y; });
    list.forEach(function (ob) {
      ctx.save();
      ctx.translate(ob.x, ob.y);
      ctx.scale((ob.flip ? -1 : 1) * ob.s, ob.s);
      var fn = DRAW[ob.kind] || DRAW.crate;
      fn(ctx, ob, t);
      ctx.restore();
    });
  }

  TH.drawSceneLocal = drawSceneLocal;
  TH.mirrorVersion = mirrorVersion;
})();
