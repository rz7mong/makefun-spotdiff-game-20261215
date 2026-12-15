// TWIN HARBOR — eight data-driven twin scenes, 79 planted differences.
// Every scene is a dense flat-vector set (>=47 countable objects). The HARBOR
// panel draws the object list as-is; the MIRROR panel applies each difference
// transform (missing / color swap / extra object / pattern change / flipped).
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});

  var NAVY = '#12355b', CREAM = '#fff3d6', CORAL = '#ff6b5e', TURQ = '#17b6a7',
      GOLD = '#ffb703', PINK = '#ff8fab', PURPLE = '#7b5ea7', SKY = '#aee7f5';

  function o(id, kind, x, y, s, color, color2, pattern, flip, layer) {
    return { id: id, kind: kind, x: x, y: y, s: s || 1, color: color,
             color2: color2 || CREAM, pattern: pattern || 'stripes',
             flip: !!flip, layer: layer || 3 };
  }

  // Shared stage skeleton; each theme re-skins kinds + palette so the eight
  // sets read as different places while diff targets stay well spread.
  function buildSet(cfg) {
    var c = cfg.colors, objs = [];
    objs.push(o('sun', cfg.skyKind, 522, 68, 1.15, c.sun, GOLD, 'plain', false, 1));
    var cloudX = [92, 258, 398, 152], cloudY = [58, 42, 88, 122];
    for (var i = 0; i < 4; i++)
      objs.push(o('cloud' + (i + 1), cfg.cloudKind, cloudX[i], cloudY[i],
                  0.85 + i * 0.12, c.cloud, '#ffffff', 'plain', i % 2 === 1, 1));
    var flyX = [182, 338, 468, 70, 292], flyY = [96, 66, 122, 168, 132];
    for (var f = 0; f < 5; f++)
      objs.push(o('fly' + (f + 1), cfg.flyKind, flyX[f], flyY[f],
                  cfg.flyKind === 'kite' ? 1.05 : 0.9,
                  c.fly[f % c.fly.length], c.fly[(f + 2) % c.fly.length],
                  f % 2 ? 'dots' : 'stripes', f % 2 === 1, 2));
    var flagX = [82, 212, 342, 472];
    for (var g = 0; g < 4; g++)
      objs.push(o('flag' + (g + 1), 'flag', flagX[g], 152, 1.25,
                  c.flag[g % c.flag.length], CREAM,
                  g % 2 ? 'dots' : 'stripes', false, 2));
    var bX = [62, 172, 292, 412, 522], bH = [118, 148, 104, 138, 112];
    for (var b = 0; b < 5; b++) {
      var kind = (b === 2 && cfg.heroKind) ? cfg.heroKind : 'building';
      objs.push(o('building' + (b + 1), kind, bX[b], 322 - bH[b] / 2,
                  bH[b] / 118, c.building[b % c.building.length],
                  c.roof[b % c.roof.length], b % 2 ? 'dots' : 'stripes',
                  false, 2));
    }
    var sX = [96, 246, 396, 516];
    for (var s = 0; s < 4; s++)
      objs.push(o('stall' + (s + 1), cfg.stallKind, sX[s], 382, 1.06,
                  c.stall[s % c.stall.length],
                  c.stall[(s + 1) % c.stall.length],
                  s % 2 ? 'dots' : 'stripes', false, 4));
    var pX = [172, 322, 462];
    for (var p = 0; p < 3; p++)
      objs.push(o('post' + (p + 1), cfg.postKind, pX[p], 366, 1,
                  c.post, GOLD, 'plain', false, 4));
    var peX = [66, 182, 302, 424, 536], skin = ['#ffd9b3', '#c98a5e', '#ffe3c2', '#a96b43', '#ffd9b3'];
    for (var e = 0; e < 5; e++)
      objs.push(o('person' + (e + 1), cfg.personKind, peX[e], 452, 0.95,
                  c.person[e % c.person.length], skin[e],
                  e % 2 ? 'dots' : 'stripes', e % 2 === 1, 5));
    var vX = [132, 322, 498];
    for (var v = 0; v < 3; v++)
      objs.push(o('vehicle' + (v + 1), cfg.vehicleKind, vX[v], 492, 1.05,
                  c.vehicle[v % c.vehicle.length],
                  c.vehicle[(v + 1) % c.vehicle.length],
                  v % 2 ? 'dots' : 'stripes', v === 2, 6));
    var crX = [52, 232, 428];
    for (var r = 0; r < 3; r++)
      objs.push(o('crate' + (r + 1), cfg.crateKind, crX[r], 512, 0.95,
                  c.crate, CORAL, r % 2 ? 'dots' : 'stripes', false, 6));
    var baX = [196, 386, 560];
    for (var a = 0; a < 3; a++)
      objs.push(o('barrel' + (a + 1), cfg.barrelKind, baX[a], 514, 0.9,
                  c.barrel[a % c.barrel.length], GOLD, 'stripes', false, 6));
    for (var w = 0; w < 6; w++)
      objs.push(o('wave' + (w + 1), cfg.waveKind, 62 + w * 96, 538, 0.9,
                  c.wave, '#ffffff', 'plain', w % 2 === 1, 6));
    // hanging lanterns / lamps across the top of the market row
    var lX = [128, 278, 428];
    for (var l = 0; l < 3; l++)
      objs.push(o('lantern' + (l + 1), 'lantern', lX[l], 196, 0.95,
                  c.lantern[l % c.lantern.length], GOLD, 'stripes', false, 3));
    return objs;
  }

  function diff(target, type, extra) {
    var d = { target: target, type: type };
    if (extra) for (var k in extra) d[k] = extra[k];
    return d;
  }
  function extraObj(id, kind, x, y, s, color, color2, pattern) {
    return { extraObject: o(id, kind, x, y, s, color, color2, pattern, false, 7) };
  }

  var CONFIGS = [
    { name: 'HARBOR MARKET', seconds: 180, skyKind: 'sun', cloudKind: 'cloud',
      flyKind: 'gull', stallKind: 'stall', postKind: 'tree', personKind: 'person',
      vehicleKind: 'boat', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'wave', heroKind: null, ground: 'water', decor: 'none',
      sky: ['#8fdcf2', '#e8fbff'], hill: '#7fd1c0', groundColor: '#17a2b8',
      colors: { sun: GOLD, cloud: '#ffffff', fly: ['#ffffff', CORAL, TURQ],
        flag: [CORAL, TURQ, GOLD, PINK], building: ['#ffe3b3', '#ffc9c2', '#b8ecdf', '#fff0c9', '#ffd6e0'],
        roof: [CORAL, TURQ, '#e4572e', PURPLE, CORAL], stall: [CORAL, TURQ, GOLD, PINK],
        post: '#2e9e6b', person: [CORAL, TURQ, GOLD, PURPLE, PINK],
        vehicle: [CORAL, TURQ, GOLD], crate: '#d99a55', barrel: [TURQ, CORAL, GOLD],
        wave: '#bff3ff', lantern: [CORAL, GOLD, TURQ] },
      diffs: [
        diff('stall2', 'color', { swap: CORAL }),
        diff('vehicle3', 'missing'),
        diff('extra-lantern', 'extra', extraObj('extra-lantern', 'lantern', 540, 196, 1.25, CORAL, GOLD, 'stripes')),
        diff('flag2', 'pattern'),
        diff('fly1', 'flip'),
        diff('crate2', 'pattern'),
        diff('building4', 'color', { swapRoof: TURQ })
      ] },
    { name: 'BAKERY ROW', seconds: 175, skyKind: 'sun', cloudKind: 'cloud',
      flyKind: 'gull', stallKind: 'bakery', postKind: 'tree', personKind: 'person',
      vehicleKind: 'cart', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'flower', heroKind: null, ground: 'street', decor: 'none',
      sky: ['#ffd9a0', '#fff6e0'], hill: '#f2b880', groundColor: '#e8c39a',
      colors: { sun: '#ff9f1c', cloud: '#fffaf0', fly: ['#ffffff', PINK, GOLD],
        flag: [PINK, GOLD, CORAL, '#8ac926'], building: ['#ffe5ec', '#fff1d6', '#ffd6a5', '#ffe5ec', '#e2f0cb'],
        roof: ['#b5654d', CORAL, '#8a5a44', PINK, '#b5654d'], stall: [PINK, '#ff9f1c', CORAL, GOLD],
        post: '#5aa469', person: [PINK, GOLD, TURQ, CORAL, PURPLE],
        vehicle: ['#b5654d', PINK, GOLD], crate: '#c98a5e', barrel: [PINK, GOLD, CORAL],
        wave: CORAL, lantern: [GOLD, PINK, CORAL] },
      diffs: [
        diff('stall1', 'color', { swap: TURQ }),
        diff('vehicle2', 'missing'),
        diff('extra-cupcake', 'extra', extraObj('extra-cupcake', 'cupcake', 540, 300, 1.3, PINK, CORAL, 'dots')),
        diff('flag3', 'pattern'),
        diff('person4', 'flip'),
        diff('building2', 'color', { swapRoof: TURQ }),
        diff('crate3', 'missing'),
        diff('lantern1', 'color', { swap: TURQ })
      ] },
    { name: 'KITE FESTIVAL', seconds: 170, skyKind: 'sun', cloudKind: 'cloud',
      flyKind: 'kite', stallKind: 'stall', postKind: 'tree', personKind: 'person',
      vehicleKind: 'boat', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'flower', heroKind: null, ground: 'grass', decor: 'none',
      sky: ['#7fe0f7', '#e6fdff'], hill: '#8fe3a8', groundColor: '#57cc7a',
      colors: { sun: GOLD, cloud: '#ffffff', fly: [CORAL, GOLD, TURQ, PINK, PURPLE],
        flag: [GOLD, CORAL, TURQ, PINK], building: ['#fff3d6', '#d8f3dc', '#ffe5ec', '#caf0f8', '#fff3d6'],
        roof: [TURQ, CORAL, PURPLE, GOLD, CORAL], stall: [GOLD, CORAL, TURQ, PURPLE],
        post: '#2e9e6b', person: [GOLD, CORAL, PURPLE, TURQ, PINK],
        vehicle: [TURQ, GOLD, CORAL], crate: '#d99a55', barrel: [GOLD, TURQ, PINK],
        wave: '#ffffff', lantern: [CORAL, TURQ, GOLD] },
      diffs: [
        diff('fly2', 'color', { swap: PURPLE }),
        diff('stall3', 'missing'),
        diff('extra-kite', 'extra', extraObj('extra-kite', 'kite', 60, 210, 1.15, CORAL, GOLD, 'dots')),
        diff('flag1', 'pattern'),
        diff('person2', 'flip'),
        diff('vehicle1', 'color', { swap: PINK }),
        diff('crate1', 'pattern'),
        diff('building5', 'color', { swapRoof: GOLD }),
        diff('lantern3', 'missing')
      ] },
    { name: 'NIGHT LANTERNS', seconds: 165, skyKind: 'moon', cloudKind: 'cloud',
      flyKind: 'gull', stallKind: 'stall', postKind: 'lamp', personKind: 'person',
      vehicleKind: 'boat', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'wave', heroKind: null, ground: 'nightwater', decor: 'stars',
      sky: ['#2b2a6b', '#6a4c93'], hill: '#3d348b', groundColor: '#1d3557',
      colors: { sun: '#ffe9a8', cloud: '#574b90', fly: ['#cfc7ff', CORAL, GOLD],
        flag: [CORAL, GOLD, PINK, TURQ], building: ['#4a3f78', '#5c4a8a', '#43356e', '#5c4a8a', '#4a3f78'],
        roof: [CORAL, GOLD, PINK, CORAL, GOLD], stall: [CORAL, GOLD, PINK, TURQ],
        post: GOLD, person: [CORAL, GOLD, TURQ, PINK, '#cfc7ff'],
        vehicle: [CORAL, GOLD, TURQ], crate: '#8a5a44', barrel: [PURPLE, CORAL, GOLD],
        wave: '#8ecae6', lantern: [CORAL, GOLD, PINK] },
      diffs: [
        diff('stall2', 'color', { swap: TURQ }),
        diff('vehicle1', 'missing'),
        diff('extra-lantern', 'extra', extraObj('extra-lantern', 'lantern', 66, 196, 1.2, GOLD, CORAL, 'dots')),
        diff('flag4', 'pattern'),
        diff('person5', 'flip'),
        diff('building1', 'color', { swapRoof: TURQ }),
        diff('crate3', 'pattern'),
        diff('lantern2', 'color', { swap: TURQ }),
        diff('sun', 'color', { swap: CORAL }),
        diff('barrel1', 'missing')
      ] },
    { name: 'TRAIN DEPOT', seconds: 160, skyKind: 'sun', cloudKind: 'cloud',
      flyKind: 'gull', stallKind: 'stall', postKind: 'signal', personKind: 'person',
      vehicleKind: 'train', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'wave', heroKind: null, ground: 'tracks', decor: 'smoke',
      sky: ['#bde0fe', '#f4faff'], hill: '#a2d2a0', groundColor: '#9c8b7a',
      colors: { sun: GOLD, cloud: '#ffffff', fly: ['#ffffff', TURQ, CORAL],
        flag: [TURQ, GOLD, CORAL, PURPLE], building: ['#f4e1c1', '#ffcdb2', '#e2ece9', '#f4e1c1', '#dbe7e4'],
        roof: ['#6d597a', CORAL, TURQ, '#6d597a', CORAL], stall: [TURQ, GOLD, CORAL, PURPLE],
        post: CORAL, person: [TURQ, CORAL, GOLD, PURPLE, PINK],
        vehicle: [CORAL, TURQ, GOLD], crate: '#b08968', barrel: [TURQ, GOLD, CORAL],
        wave: '#e8dcc8', lantern: [GOLD, CORAL, TURQ] },
      diffs: [
        diff('vehicle2', 'color', { swap: PURPLE }),
        diff('stall4', 'missing'),
        diff('extra-signal', 'extra', extraObj('extra-signal', 'signal', 552, 330, 1.15, CORAL, GOLD, 'plain')),
        diff('flag2', 'pattern'),
        diff('person1', 'flip'),
        diff('building3', 'color', { swapRoof: GOLD }),
        diff('crate2', 'missing'),
        diff('post2', 'color', { swap: TURQ }),
        diff('fly3', 'flip'),
        diff('barrel3', 'pattern')
      ] },
    { name: 'CORAL AQUARIUM', seconds: 155, skyKind: 'bubble', cloudKind: 'bubble',
      flyKind: 'fish', stallKind: 'tank', postKind: 'coral', personKind: 'diver',
      vehicleKind: 'fish', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'seaweed', heroKind: null, ground: 'sand', decor: 'bubbles',
      sky: ['#0b6e8c', '#17b6a7'], hill: '#0a5a73', groundColor: '#f2d492',
      colors: { sun: '#bff3ff', cloud: '#bff3ff', fly: [GOLD, CORAL, PINK, TURQ, '#ff9f1c'],
        flag: [CORAL, GOLD, PINK, TURQ], building: ['#12809c', '#0f7490', '#12809c', '#0f7490', '#12809c'],
        roof: [CORAL, GOLD, PINK, CORAL, GOLD], stall: [TURQ, CORAL, GOLD, PINK],
        post: CORAL, person: [GOLD, CORAL, TURQ, PINK, GOLD],
        vehicle: [CORAL, GOLD, PINK], crate: '#a9744f', barrel: [TURQ, CORAL, GOLD],
        wave: '#2e9e6b', lantern: [GOLD, PINK, CORAL] },
      diffs: [
        diff('fly1', 'color', { swap: PURPLE }),
        diff('vehicle3', 'missing'),
        diff('extra-star', 'extra', extraObj('extra-star', 'starfish', 552, 452, 1.3, CORAL, GOLD, 'dots')),
        diff('stall2', 'pattern'),
        diff('person3', 'flip'),
        diff('post1', 'color', { swap: GOLD }),
        diff('crate1', 'pattern'),
        diff('building4', 'color', { swapRoof: TURQ }),
        diff('lantern1', 'missing'),
        diff('flag3', 'pattern'),
        diff('barrel2', 'color', { swap: PINK })
      ] },
    { name: 'CLOCKTOWER SQUARE', seconds: 150, skyKind: 'sun', cloudKind: 'cloud',
      flyKind: 'gull', stallKind: 'stall', postKind: 'lamp', personKind: 'person',
      vehicleKind: 'cart', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'flower', heroKind: 'clocktower', ground: 'plaza', decor: 'none',
      sky: ['#ffd6a5', '#fff8e7'], hill: '#e8b4a0', groundColor: '#d9c7a7',
      colors: { sun: '#ff9f1c', cloud: '#fffaf0', fly: ['#ffffff', GOLD, CORAL],
        flag: [PURPLE, GOLD, CORAL, TURQ], building: ['#f7e8c9', '#f2d5c4', '#e9d8a6', '#f7e8c9', '#f2d5c4'],
        roof: [PURPLE, CORAL, GOLD, TURQ, PURPLE], stall: [PURPLE, GOLD, CORAL, TURQ],
        post: GOLD, person: [PURPLE, CORAL, GOLD, TURQ, PINK],
        vehicle: [PURPLE, GOLD, CORAL], crate: '#b08968', barrel: [PURPLE, GOLD, TURQ],
        wave: CORAL, lantern: [GOLD, PURPLE, CORAL] },
      diffs: [
        diff('building3', 'color', { swapRoof: CORAL }),
        diff('stall1', 'missing'),
        diff('extra-bell', 'extra', extraObj('extra-bell', 'bell', 552, 210, 1.2, GOLD, CORAL, 'plain')),
        diff('flag1', 'pattern'),
        diff('person4', 'flip'),
        diff('vehicle2', 'color', { swap: TURQ }),
        diff('crate3', 'pattern'),
        diff('lantern2', 'missing'),
        diff('fly2', 'flip'),
        diff('building5', 'color', { swapRoof: TURQ }),
        diff('barrel1', 'pattern'),
        diff('post3', 'color', { swap: CORAL })
      ] },
    { name: 'STORM LIGHTHOUSE', seconds: 145, skyKind: 'moon', cloudKind: 'cloud',
      flyKind: 'gull', stallKind: 'stall', postKind: 'lamp', personKind: 'person',
      vehicleKind: 'boat', crateKind: 'crate', barrelKind: 'barrel',
      waveKind: 'wave', heroKind: 'lighthouse', ground: 'stormsea', decor: 'rain',
      sky: ['#355070', '#6d8ea0'], hill: '#2c4a63', groundColor: '#14506e',
      colors: { sun: '#e8f4ff', cloud: '#5a6e85', fly: ['#e8f4ff', GOLD, CORAL],
        flag: [CORAL, GOLD, TURQ, PINK], building: ['#4a6076', '#546b82', '#e8f4ff', '#4a6076', '#546b82'],
        roof: [CORAL, GOLD, CORAL, TURQ, GOLD], stall: [CORAL, TURQ, GOLD, PINK],
        post: GOLD, person: [GOLD, CORAL, TURQ, PINK, GOLD],
        vehicle: [CORAL, GOLD, TURQ], crate: '#7a5a3e', barrel: [CORAL, GOLD, TURQ],
        wave: '#bff3ff', lantern: [GOLD, CORAL, TURQ] },
      diffs: [
        diff('building3', 'pattern'),
        diff('vehicle1', 'missing'),
        diff('extra-bolt', 'extra', extraObj('extra-bolt', 'bolt', 70, 96, 1.3, GOLD, CORAL, 'plain')),
        diff('stall3', 'color', { swap: PURPLE }),
        diff('person2', 'flip'),
        diff('flag4', 'pattern'),
        diff('crate2', 'color', { swap: TURQ }),
        diff('lantern3', 'missing'),
        diff('fly4', 'flip'),
        diff('building1', 'color', { swapRoof: GOLD }),
        diff('barrel3', 'pattern'),
        diff('post1', 'color', { swap: CORAL })
      ] }
  ];

  var SCENES = CONFIGS.map(function (cfg, idx) {
    var objects = buildSet(cfg);
    var byId = {};
    objects.forEach(function (ob) { byId[ob.id] = ob; });
    var diffs = cfg.diffs.map(function (d, di) {
      var anchor = d.type === 'extra' ? d.extraObject : byId[d.target];
      return { index: di, target: d.target, type: d.type,
               swap: d.swap || null, swapRoof: d.swapRoof || null,
               extraObject: d.extraObject || null,
               x: anchor.x, y: anchor.y };
    });
    return { index: idx, name: cfg.name, seconds: cfg.seconds, sky: cfg.sky,
             hill: cfg.hill, ground: cfg.ground, groundColor: cfg.groundColor,
             decor: cfg.decor, objects: objects, byId: byId, diffs: diffs,
             accent: cfg.colors.stall[0] };
  });

  TH.NAVY = NAVY; TH.CREAM = CREAM; TH.CORAL = CORAL; TH.TURQ = TURQ;
  TH.GOLD = GOLD; TH.PINK = PINK; TH.PURPLE = PURPLE; TH.SKY = SKY;
  TH.SCENES = SCENES;
  TH.TOTAL_DIFFS = SCENES.reduce(function (n, s) { return n + s.diffs.length; }, 0);
})();
