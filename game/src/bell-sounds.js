// Synthesised WebAudio harbour bells: a rising chime per find (pitch climbs
// with the combo), a dull thud for wrong clicks, confetti arpeggio on clear.
// No audio files, no network.
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});
  var ctx = null;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function bell(freq, when, dur, gain) {
    var ac = ensure(); if (!ac) return;
    var t0 = ac.currentTime + (when || 0);
    [1, 2.76, 5.4].forEach(function (mult, i) {
      var osc = ac.createOscillator(), g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      var peak = (gain || 0.22) / (i + 1);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + (dur || 1.1));
      osc.connect(g); g.connect(ac.destination);
      osc.start(t0); osc.stop(t0 + (dur || 1.1) + 0.05);
    });
  }

  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5,
               1568, 1760, 2093, 2349.3];

  TH.soundFind = function (combo) {
    bell(SCALE[Math.min(combo - 1, SCALE.length - 1)], 0, 1.2, 0.26);
    bell(SCALE[Math.min(combo, SCALE.length - 1)] * 2, 0.07, 0.7, 0.1);
  };
  TH.soundWrong = function () {
    var ac = ensure(); if (!ac) return;
    var t0 = ac.currentTime;
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, t0);
    osc.frequency.exponentialRampToValueAtTime(62, t0 + 0.28);
    g.gain.setValueAtTime(0.3, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + 0.36);
  };
  TH.soundHint = function () { bell(1568, 0, 0.9, 0.16); bell(2093, 0.12, 0.9, 0.14); };
  TH.soundClick = function () { bell(880, 0, 0.35, 0.12); };
  TH.soundClear = function () {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) {
      bell(f, i * 0.13, 1.5, 0.24);
    });
    bell(261.63, 0, 2.2, 0.2);
  };
  TH.soundLose = function () {
    bell(392, 0, 1.2, 0.2); bell(329.63, 0.25, 1.2, 0.2); bell(261.63, 0.5, 1.8, 0.22);
  };
})();
