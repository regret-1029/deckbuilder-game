// rng.js — seeded randomness for Cinderheart.
// Every shuffle, map and enemy roll in a run flows through one mulberry32
// stream, so a seed fully determines a climb and a run can be replayed.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};

  // mulberry32: tiny, fast, good enough distribution for card draws.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Wrap the raw stream with the helpers the game actually calls.
  function makeRng(seed) {
    var next = mulberry32(seed);
    var rng = {
      seed: seed >>> 0,
      next: next,
      // Inclusive integer in [lo, hi].
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      chance: function (p) { return next() < p; },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      // Fisher-Yates on a copy; the caller's array is never mutated.
      shuffle: function (arr) {
        var out = arr.slice();
        for (var i = out.length - 1; i > 0; i--) {
          var j = Math.floor(next() * (i + 1));
          var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        }
        return out;
      },
      // items: [{w: weight, ...}] — returns one item, weight-proportional.
      weighted: function (items) {
        var total = 0, i;
        for (i = 0; i < items.length; i++) total += items[i].w;
        var roll = next() * total;
        for (i = 0; i < items.length; i++) {
          roll -= items[i].w;
          if (roll <= 0) return items[i];
        }
        return items[items.length - 1];
      },
      // n distinct elements, order random.
      sample: function (arr, n) { return rng.shuffle(arr).slice(0, n); }
    };
    return rng;
  }

  // Human-friendly seed label shown on the title and map, e.g. CINDER-4F2A.
  function seedLabel(seed) {
    var hex = (seed >>> 0).toString(16).toUpperCase();
    while (hex.length < 4) hex = '0' + hex;
    return 'CINDER-' + hex.slice(-4);
  }

  CH.rng = { mulberry32: mulberry32, makeRng: makeRng, seedLabel: seedLabel };
})();
