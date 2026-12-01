'use strict';
/* =========================================================
   CHARLOTE'S ROOM · utilidades compartidas
   Pixel art, formato de números, guardado y sonido chiptune.
   ========================================================= */
const PX = (() => {
  // Paleta común: cada carácter de un sprite es uno de estos colores ('.' = transparente)
  const PAL = {
    k: '#1a1c2c', p: '#5d275d', r: '#b13e53', o: '#ef7d57', y: '#ffcd75', Y: '#e8a33c',
    l: '#a7f070', e: '#38b764', t: '#257179', n: '#29366f', b: '#3b5dc9', c: '#41a6f6',
    a: '#73eff7', w: '#f4f4f4', g: '#94b0c2', G: '#566c86', d: '#333c57',
    f: '#f2b48c', h: '#8a5a34', H: '#4e3220', m: '#ff77a8', s: '#c26a3d',
    R: '#e43b44', O: '#f77622', v: '#b58ae6', V: '#6a4bb0', i: '#ffb3d1',
    u: '#5b6ee1', U: '#2f3b8f', z: '#d9a066', E: '#1e6f50', q: '#fff3c4',
  };

  const key = (...p) => p.map((v) => (v && typeof v === 'object' ? JSON.stringify(v) : String(v))).join('|');

  // Crea un "atlas" a partir de un mapa { nombre: [filas de texto] }
  function atlas(map) {
    const cache = new Map();
    const urls = new Map();

    function canvas(name, scale = 1, over = null, tint = null) {
      const k = key(name, scale, over, tint);
      let c = cache.get(k);
      if (c) return c;
      const rows = map[name];
      if (!rows) throw new Error('Sprite desconocido: ' + name);
      const h = rows.length;
      const w = Math.max(...rows.map((r) => r.length));
      c = document.createElement('canvas');
      c.width = w * scale;
      c.height = h * scale;
      const g = c.getContext('2d');
      for (let y = 0; y < h; y++) {
        const row = rows[y];
        for (let x = 0; x < row.length; x++) {
          const ch = row[x];
          if (ch === '.' || ch === ' ') continue;
          const col = (over && over[ch]) || (tint ? tint : PAL[ch]);
          if (!col) continue;
          g.fillStyle = col;
          g.fillRect(x * scale, y * scale, scale, scale);
        }
      }
      cache.set(k, c);
      return c;
    }

    function url(name, scale = 1, over = null, tint = null) {
      const k = key('u', name, scale, over, tint);
      if (!urls.has(k)) urls.set(k, canvas(name, scale, over, tint).toDataURL());
      return urls.get(k);
    }

    // Icono cuadrado con marco (para tiendas, logros...)
    function icon(name, frame = '#566c86', over = null, size = 20, bg = '#1a1c2c') {
      const k = key('i', name, frame, over, size, bg);
      if (urls.has(k)) return urls.get(k);
      const spr = canvas(name, 1, over);
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      if (frame) {
        g.fillStyle = frame;
        g.fillRect(1, 0, size - 2, size);
        g.fillRect(0, 1, size, size - 2);
      }
      g.fillStyle = bg;
      g.fillRect(1, 1, size - 2, size - 2);
      const inner = size - 2;
      const s = Math.min(1, inner / spr.width, inner / spr.height);
      const dw = Math.round(spr.width * s);
      const dh = Math.round(spr.height * s);
      g.drawImage(spr, Math.floor((size - dw) / 2), Math.floor((size - dh) / 2), dw, dh);
      const u = c.toDataURL();
      urls.set(k, u);
      return u;
    }

    return { map, canvas, url, icon };
  }

  /* ---------- Números y tiempo ---------- */
  const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  function fmt(n) {
    if (n === Infinity) return '∞';
    if (typeof n !== 'number' || !isFinite(n)) return '0';
    if (n < 0) return '-' + fmt(-n);
    if (n < 10 && n % 1) return String(Math.floor(n * 10) / 10).replace('.', ',');
    if (n < 10000) return Math.floor(n).toLocaleString('ca-ES');
    let e = Math.floor(Math.log10(n) / 3);
    if (e >= SUFFIXES.length) return n.toExponential(2).replace('.', ',');
    let v = n / Math.pow(1000, e);
    if (v >= 1000) { e++; v /= 1000; }
    const d = v < 10 ? 2 : v < 100 ? 1 : 0;
    const p = Math.pow(10, d);
    return (Math.floor(v * p) / p).toFixed(d).replace('.', ',') + SUFFIXES[e];
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d) return `${d}d ${h}h`;
    if (h) return `${h}h ${m}m`;
    if (m) return `${m}m ${String(s).padStart(2, '0')}s`;
    return `${s}s`;
  }

  /* ---------- Guardado ---------- */
  const store = {
    get(k, def = null) {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : def;
      } catch (e) {
        return def;
      }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ }
    },
    del(k) {
      try { localStorage.removeItem(k); } catch (e) { /* nada */ }
    },
  };

  /* ---------- Aleatorio con semilla ---------- */
  function mulberry(a) {
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ---------- Sonido chiptune (Web Audio) ---------- */
  const sfx = (() => {
    let ac = null, master = null, noiseBuf = null;
    let enabled = store.get('cr_sound', true) !== false;

    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain();
        master.gain.value = 0.16;
        master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; }
    }
    document.addEventListener('pointerdown', init, { capture: true });
    document.addEventListener('keydown', init, { capture: true });

    function tone(freq, dur, type = 'square', vol = 0.3, when = 0, slide = 1) {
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
    function noise(dur, vol = 0.3, when = 0, cutoff = 1200, type = 'lowpass') {
      if (!ac || !enabled) return;
      const t = ac.currentTime + when;
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      const f = ac.createBiquadFilter();
      f.type = type;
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
    const seq = (freqs, step, type = 'square', vol = 0.15, dur) =>
      freqs.forEach((f, i) => tone(f, dur || step * 1.8, type, vol, i * step));

    return {
      init, tone, noise, seq,
      isEnabled: () => enabled,
      setEnabled(v) { enabled = !!v; store.set('cr_sound', enabled); },
    };
  })();

  return { PAL, atlas, fmt, fmtTime, store, mulberry, pick, hexA, sfx };
})();
