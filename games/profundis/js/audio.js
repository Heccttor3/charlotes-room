'use strict';
/* =========================================================
   PROFUNDIS · Efectos de sonido chiptune (Web Audio, sin archivos)
   ========================================================= */
const Sfx = (() => {
  let ac = null;
  let master = null;
  let noiseBuf = null;
  let enabled = true;
  let lastTick = 0;

  function init() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = 0.16;
      master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) {
      ac = null;
    }
  }

  function tone(freq, dur, type = 'square', vol = 0.4, when = 0, slide = 1) {
    if (!ac || !enabled) return;
    const t = ac.currentTime + when;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(dur, vol = 0.3, when = 0, cutoff = 1200) {
    if (!ac || !enabled) return;
    const t = ac.currentTime + when;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  const seq = (freqs, step, type, vol, dur) =>
    freqs.forEach((f, i) => tone(f, dur || step * 1.8, type, vol, i * step));

  return {
    init,
    isEnabled: () => enabled,
    setEnabled(v) { enabled = !!v; },
    hit() {
      tone(150 + Math.random() * 90, 0.07, 'square', 0.22, 0, 0.45);
      noise(0.05, 0.16, 0, 2600);
    },
    tick() {
      const now = performance.now();
      if (now - lastTick < 140) return;
      lastTick = now;
      tone(300 + Math.random() * 60, 0.03, 'triangle', 0.06);
    },
    brk() {
      noise(0.35, 0.5, 0, 900);
      tone(110, 0.3, 'square', 0.22, 0, 0.4);
      tone(70, 0.35, 'triangle', 0.3, 0.02, 0.5);
    },
    buy() {
      tone(523, 0.06, 'square', 0.16);
      tone(784, 0.09, 'square', 0.16, 0.05);
    },
    upgrade() { seq([523, 659, 784, 1047], 0.05, 'square', 0.15); },
    fail() { tone(130, 0.12, 'sawtooth', 0.1, 0, 0.8); },
    vein() { seq([1318, 1568, 1976, 2637], 0.06, 'triangle', 0.14); },
    collect() { seq([784, 988, 1175, 1568, 1976], 0.05, 'square', 0.15); },
    ach() { seq([659, 784, 988, 1319], 0.09, 'square', 0.13, 0.2); },
    stratum() {
      seq([392, 523, 659, 784, 1047, 1319], 0.1, 'square', 0.14, 0.3);
      noise(0.6, 0.18, 0, 400);
    },
    prestige() { seq([262, 330, 392, 523, 659, 784, 1047], 0.09, 'triangle', 0.2, 0.4); },
  };
})();
