// audio.js — WebAudio synthesis for Cinderheart. No audio files: every
// sound is a few oscillators and a noise buffer shaped by envelopes.
// Starts on the first user gesture; M toggles mute.
(function () {
  'use strict';
  var CH = window.CH = window.CH || {};
  var ctx = null, master = null, muted = false, padNodes = null;

  function ensureAudio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.45;
    master.connect(ctx.destination);
    startAmbientPad();
    return true;
  }

  // A slow two-oscillator drone a fifth apart, breathing through an LFO.
  function startAmbientPad() {
    if (padNodes || !ctx) return;
    var gain = ctx.createGain(); gain.gain.value = 0.035;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    [110, 164.8, 220].forEach(function (freq) {
      var osc = ctx.createOscillator();
      osc.type = 'triangle'; osc.frequency.value = freq;
      osc.connect(filter); osc.start();
    });
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    var lfoGain = ctx.createGain(); lfoGain.gain.value = 160;
    lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
    filter.connect(gain); gain.connect(master);
    padNodes = { gain: gain };
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, filterFreq, delay) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.floor(ctx.sampleRate * dur);
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = filterFreq || 900;
    var gain = ctx.createGain(); gain.gain.value = vol || 0.25;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start(t0);
  }

  // One entry per game event; bell partials are inharmonic on purpose.
  var SOUNDS = {
    card: function () { noiseBurst(0.12, 0.16, 2400); tone(660, 0.1, 'triangle', 0.08, 880); },
    hit: function () { noiseBurst(0.16, 0.32, 500); tone(140, 0.18, 'sawtooth', 0.16, 70); },
    bigHit: function () {
      noiseBurst(0.3, 0.4, 320); tone(90, 0.35, 'sawtooth', 0.22, 45);
      tone(523, 0.5, 'sine', 0.1, null, 0.02);
    },
    block: function () { tone(320, 0.14, 'square', 0.07, 240); noiseBurst(0.08, 0.1, 1800); },
    shatter: function () { noiseBurst(0.25, 0.3, 3400); tone(1180, 0.2, 'triangle', 0.1, 700); },
    bell: function () {
      [392, 587, 784, 1046].forEach(function (f, i) {
        tone(f, 1.4 - i * 0.2, 'sine', 0.16 / (i + 1));
      });
    },
    coin: function () { tone(1320, 0.09, 'square', 0.06); tone(1760, 0.16, 'square', 0.06, null, 0.07); },
    heal: function () { tone(523, 0.3, 'sine', 0.12, 784); tone(784, 0.4, 'sine', 0.08, null, 0.12); },
    burn: function () { noiseBurst(0.35, 0.18, 700); tone(220, 0.3, 'sawtooth', 0.06, 330); },
    death: function () { tone(330, 0.7, 'triangle', 0.18, 55); noiseBurst(0.5, 0.14, 400); },
    turn: function () { tone(440, 0.12, 'triangle', 0.1, 554); },
    select: function () { tone(880, 0.06, 'sine', 0.05); },
    error: function () { tone(196, 0.16, 'square', 0.08, 147); },
    victory: function () {
      [392, 523, 659, 784].forEach(function (f, i) { tone(f, 0.6, 'triangle', 0.14, null, i * 0.13); });
      SOUNDS.bell();
    },
    defeat: function () {
      [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.7, 'triangle', 0.14, null, i * 0.2); });
    }
  };

  function playSound(name) {
    if (!ensureAudio()) return;
    if (SOUNDS[name]) SOUNDS[name]();
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.45;
    return muted;
  }

  CH.audio = {
    play: playSound, ensure: ensureAudio, toggleMute: toggleMute,
    isMuted: function () { return muted; }
  };
})();
