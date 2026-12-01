'use strict';
/* =========================================================
   EL JARDÍN DE CARLOTA · escena en canvas (256x176 escalado)
   ========================================================= */
const GardenScene = (() => {
  const W = 256, H = 176;
  const COLS = 6, ROWS = 4, TS = 26, GAP = 2;
  const GX = Math.round((W - (COLS * TS + (COLS - 1) * GAP)) / 2);
  const GY = 50;

  let cvs, ctx;
  const bgCache = {};
  const parts = [];
  let time = 0;
  let fireflies = [];
  let birds = [];
  let particlesOn = true;

  function init(canvas) {
    cvs = canvas;
    ctx = cvs.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    fireflies = Array.from({ length: 14 }, () => ({ x: Math.random() * W, y: 40 + Math.random() * 130, ph: Math.random() * 6, sp: 4 + Math.random() * 6 }));
  }

  const plotRect = (i) => {
    const c = i % COLS, r = (i / COLS) | 0;
    return { x: GX + c * (TS + GAP), y: GY + r * (TS + GAP), w: TS, h: TS };
  };
  function plotAt(x, y) {
    for (let i = 0; i < COLS * ROWS; i++) {
      const r = plotRect(i);
      if (x >= r.x - 1 && x < r.x + TS + 1 && y >= r.y - 1 && y < r.y + TS + 1) return i;
    }
    return -1;
  }

  function dayPhase() {
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    if (h >= 8 && h < 18.5) return 'day';
    if ((h >= 6.5 && h < 8) || (h >= 18.5 && h < 21)) return 'dusk';
    return 'night';
  }

  /* ---------- Fondo (se cachea por fase del día) ---------- */
  function rect(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); }

  function buildBg(phase) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const R = PX.mulberry(31);

    // cielo por bandas con tramado
    const sky = phase === 'day' ? ['#5fb4ff', '#82c6ff', '#b5e2ff'] : phase === 'dusk' ? ['#5a4a9a', '#ff8a6a', '#ffd08a'] : ['#0c1030', '#141a44', '#232a5e'];
    for (let y = 0; y < 34; y++) {
      const band = y < 12 ? 0 : y < 24 ? 1 : 2;
      for (let x = 0; x < W; x++) {
        let b = band;
        if ((y === 11 || y === 23) && (x + y) % 2) b = Math.min(2, band + 1);
        g.fillStyle = sky[b];
        g.fillRect(x, y, 1, 1);
      }
    }
    if (phase === 'night') for (let i = 0; i < 40; i++) rect(g, R() < 0.3 ? '#fff3c4' : '#94b0c2', (R() * W) | 0, (R() * 24) | 0, 1, 1);
    // colinas lejanas
    for (let x = 0; x < W; x++) {
      const h1 = 6 + Math.round(Math.sin(x * 0.03) * 3 + Math.sin(x * 0.011 + 1) * 4);
      rect(g, phase === 'night' ? '#1e3a3a' : '#4e9a5a', x, 34 - h1, 1, h1);
      const h2 = 3 + Math.round(Math.sin(x * 0.05 + 2) * 2);
      rect(g, phase === 'night' ? '#244a3e' : '#5fb466', x, 36 - h2, 1, h2);
    }
    // césped
    rect(g, '#5aae4e', 0, 34, W, H - 34);
    for (let i = 0; i < 900; i++) {
      const x = (R() * W) | 0, y = 36 + ((R() * (H - 36)) | 0);
      rect(g, R() < 0.55 ? '#4a9a40' : '#74c45e', x, y, 1, R() < 0.3 ? 2 : 1);
    }
    // valla
    rect(g, '#e8dccb', 0, 38, W, 2);
    rect(g, '#e8dccb', 0, 43, W, 2);
    for (let x = 2; x < W; x += 7) {
      rect(g, '#f4ecdf', x, 34, 4, 13);
      rect(g, '#cbbca8', x + 3, 35, 1, 12);
      rect(g, '#f4ecdf', x + 1, 33, 2, 1);
    }
    rect(g, 'rgba(0,0,0,0.12)', 0, 47, W, 2);

    // árbol a la derecha
    rect(g, '#6b4426', 230, 52, 8, 34);
    rect(g, '#4e3220', 236, 52, 2, 34);
    const canopy = [[234, 40, 22], [222, 48, 14], [244, 50, 13], [232, 56, 14]];
    for (const [cx, cy, r] of canopy) {
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r) continue;
        const shade = (x + y) < -r * 0.4 ? '#74c45e' : (x + y) > r * 0.5 ? '#2f7a3a' : '#3f9a48';
        rect(g, R() < 0.08 ? '#2f7a3a' : shade, cx + x, cy + y, 1, 1);
      }
    }
    for (let i = 0; i < 9; i++) rect(g, '#e43b44', 222 + ((R() * 30) | 0), 34 + ((R() * 30) | 0), 2, 2);

    // puesto del mercado a la izquierda
    rect(g, '#8a5a34', 6, 70, 30, 26);
    rect(g, '#6b4426', 6, 70, 30, 3);
    for (let i = 0; i < 6; i++) rect(g, i % 2 ? '#f4f4f4' : '#ff77a8', 3 + i * 6, 60, 6, 8);
    rect(g, '#d9578a', 3, 67, 36, 2);
    rect(g, '#6b4426', 6, 68, 2, 30); rect(g, '#6b4426', 34, 68, 2, 30);
    rect(g, '#c26a3d', 9, 75, 8, 5); rect(g, '#e43b44', 10, 74, 2, 2); rect(g, '#f77622', 13, 74, 2, 2);
    rect(g, '#c26a3d', 22, 75, 10, 5); rect(g, '#a7f070', 23, 74, 3, 2); rect(g, '#ffcd75', 27, 74, 3, 2);
    rect(g, '#4e3220', 8, 84, 26, 1);

    // farolillo
    rect(g, '#333c57', 40, 92, 2, 28);
    rect(g, '#333c57', 38, 90, 6, 2);
    rect(g, '#ffcd75', 39, 86, 4, 4);

    // flores y camino abajo
    for (let i = 0; i < 46; i++) {
      const x = (R() * W) | 0, y = 162 + ((R() * 14) | 0);
      if (x > 40 && x < 214 && y < 166) continue;
      rect(g, PX.pick(['#ff77a8', '#ffcd75', '#f4f4f4', '#b58ae6', '#e43b44']), x, y, 1, 1);
      rect(g, '#38b764', x, y + 1, 1, 1);
    }
    for (let i = 0; i < 30; i++) {
      const x = (R() * 40) | 0, y = 104 + ((R() * 56) | 0);
      rect(g, PX.pick(['#ff77a8', '#ffcd75', '#f4f4f4']), x, y, 1, 1);
    }
    for (let i = 0; i < 30; i++) {
      const x = 216 + ((R() * 40) | 0), y = 92 + ((R() * 70) | 0);
      rect(g, PX.pick(['#ff77a8', '#ffcd75', '#b58ae6']), x, y, 1, 1);
    }

    // marco de tierra alrededor del huerto
    const gw = COLS * TS + (COLS - 1) * GAP, gh = ROWS * TS + (ROWS - 1) * GAP;
    rect(g, '#6b4426', GX - 4, GY - 4, gw + 8, gh + 8);
    rect(g, '#8a5a34', GX - 4, GY - 4, gw + 8, 2);
    rect(g, '#4e3220', GX - 4, GY + gh + 2, gw + 8, 2);
    return c;
  }

  function bg(phase) {
    if (!bgCache[phase]) bgCache[phase] = buildBg(phase);
    return bgCache[phase];
  }

  /* ---------- Partículas ---------- */
  function spawn(x, y, vx, vy, life, col, s = 1, g = 0) {
    if (!particlesOn) return;
    if (parts.length > 600) parts.shift();
    parts.push({ x, y, vx, vy, life, max: life, col, s, g });
  }
  function splash(i) {
    const r = plotRect(i);
    for (let k = 0; k < 10; k++) {
      spawn(r.x + 3 + Math.random() * (TS - 6), r.y - 4 - Math.random() * 6, (Math.random() - 0.5) * 10, 40 + Math.random() * 40, 0.35 + Math.random() * 0.2, PX.pick(['#73eff7', '#41a6f6', '#f4f4f4']), 1, 120);
    }
  }
  function burst(i, cols, n = 16) {
    const r = plotRect(i);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 50;
      spawn(r.x + TS / 2, r.y + TS / 2, Math.cos(a) * v, Math.sin(a) * v - 30, 0.5 + Math.random() * 0.4, PX.pick(cols), Math.random() < 0.3 ? 2 : 1, 120);
    }
  }
  function dust(i) {
    const r = plotRect(i);
    for (let k = 0; k < 8; k++) spawn(r.x + TS / 2 + (Math.random() - 0.5) * 12, r.y + TS - 6, (Math.random() - 0.5) * 30, -10 - Math.random() * 20, 0.5, PX.pick(['#8a5a34', '#c9a27a']), 1, 40);
  }
  function sparkleAt(i) {
    const r = plotRect(i);
    spawn(r.x + 4 + Math.random() * (TS - 8), r.y + 4 + Math.random() * (TS - 10), 0, -8, 0.6, PX.pick(['#a7f070', '#f4f4f4']), 1, 0);
  }

  /* ---------- Dibujo de parcelas ---------- */
  function stageOf(p) { return p >= 1 ? 4 : p >= 0.7 ? 3 : p >= 0.4 ? 2 : p >= 0.12 ? 1 : 0; }

  function drawSoil(r, water) {
    const wet = water > 0;
    const base = wet ? (water > 50 ? '#4a2c18' : '#5e3a22') : '#8a5a34';
    const furrow = wet ? (water > 50 ? '#3a2010' : '#4a2c18') : '#6b4426';
    rect(ctx, '#3a2414', r.x - 1, r.y - 1, TS + 2, TS + 2);
    rect(ctx, base, r.x, r.y, TS, TS);
    for (let y = r.y + 4; y < r.y + TS; y += 5) rect(ctx, furrow, r.x + 1, y, TS - 2, 1);
    rect(ctx, wet ? 'rgba(115,239,247,0.10)' : 'rgba(255,220,170,0.18)', r.x, r.y, TS, 1);
  }

  function drawLocked(r) {
    rect(ctx, '#4a9a40', r.x, r.y, TS, TS);
    rect(ctx, '#3f8a38', r.x, r.y + TS - 2, TS, 2);
    for (let k = 0; k < 7; k++) {
      const x = r.x + 2 + ((k * 7) % (TS - 4)), y = r.y + 4 + ((k * 11) % (TS - 8));
      rect(ctx, '#74c45e', x, y, 1, 3);
      rect(ctx, '#74c45e', x + 1, y + 1, 1, 2);
    }
    ctx.drawImage(GSPR.canvas('sign'), r.x + 8, r.y + 8);
  }

  function drawPlot(i, plot, state, hovered) {
    const r = plotRect(i);
    if (!plot.unlocked) {
      drawLocked(r);
      if (hovered) { ctx.strokeStyle = '#ffcd75'; ctx.lineWidth = 1; ctx.strokeRect(r.x - 0.5, r.y - 0.5, TS + 1, TS + 1); }
      return;
    }
    const pl = plot.plant;
    drawSoil(r, pl ? pl.water : (state.raining ? 60 : 0));

    if (plot.obj) {
      const spr = GSPR.canvas(plot.obj.id);
      ctx.drawImage(spr, r.x + 5, r.y + TS - 17);
      if (plot.obj.id === 'compostera' && plot.obj.stock > 0) {
        ctx.drawImage(GSPR.canvas('bag'), r.x + TS - 11, r.y - 2 + Math.round(Math.sin(time * 4) * 1));
      }
    }

    if (pl) {
      const P = PLANT[pl.id];
      const st = stageOf(pl.p);
      const dry = pl.water <= 0 && st < 4;
      let spr;
      if (st === 4) spr = GSPR.canvas(P.id, 1, null);
      else if (st === 3) spr = GSPR.canvas('bud', 1, dry ? { x: P.accent, ...DRY } : { x: P.accent });
      else spr = GSPR.canvas(['seed', 'sprout', 'young'][st], 1, dry ? DRY : null);
      const sway = st >= 2 && !dry ? Math.round(Math.sin(time * 1.6 + i * 0.7) * 0.6) : 0;
      ctx.drawImage(spr, r.x + 5 + sway, r.y + TS - 17 + (dry && st >= 2 ? 1 : 0));

      if (st === 4) {
        const bob = Math.round(Math.sin(time * 4 + i) * 1.5);
        ctx.drawImage(GSPR.canvas('spark'), r.x + TS - 7, r.y - 3 + bob);
      } else {
        // barra de agua
        rect(ctx, 'rgba(10,10,30,0.55)', r.x + 2, r.y + TS - 3, TS - 4, 2);
        rect(ctx, pl.water > 25 ? '#41a6f6' : '#ff6b7f', r.x + 2, r.y + TS - 3, Math.round((TS - 4) * pl.water / 100), 2);
        if (pl.water < 25 && (pl.water > 0 || Math.floor(time * 3) % 2)) {
          ctx.drawImage(GSPR.canvas('drop', 1, pl.water <= 0 ? { c: '#b13e53', a: '#ff6b7f' } : null), r.x + TS - 8, r.y + 1);
        }
        if (pl.fert && Math.random() < 0.04) sparkleAt(i);
      }
    }

    if (plot.snail) {
      const sx = r.x + 2 + Math.round((Math.sin(time * 0.6 + i) + 1) * 6);
      ctx.drawImage(GSPR.canvas('snail'), sx, r.y + TS - 9);
    }

    if (hovered) {
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 1;
      ctx.strokeRect(r.x - 0.5, r.y - 0.5, TS + 1, TS + 1);
    }
  }

  /* ---------- Bucle ---------- */
  function update(dt, state) {
    time += dt;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    // aspersores
    state.plots.forEach((plot, i) => {
      if (plot.obj && plot.obj.id === 'aspersor' && Math.random() < dt * 6) {
        const r = plotRect(i);
        const a = time * 4 + Math.random() * 0.6;
        spawn(r.x + TS / 2, r.y + 8, Math.cos(a) * 40, Math.sin(a) * 20 - 25, 0.5, PX.pick(['#73eff7', '#f4f4f4']), 1, 90);
      }
    });
    // pájaros de día
    if (state.phase === 'day' && Math.random() < dt * 0.05 && birds.length < 2) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      birds.push({ x: dir > 0 ? -6 : W + 6, y: 6 + Math.random() * 16, dir, t: 0 });
    }
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      b.t += dt;
      b.x += b.dir * 30 * dt;
      if (b.x < -10 || b.x > W + 10) birds.splice(i, 1);
    }
    for (const f of fireflies) {
      f.x += Math.sin(time * 0.7 + f.ph) * f.sp * dt;
      f.y += Math.cos(time * 0.9 + f.ph * 2) * f.sp * dt;
    }
  }

  function draw(state, hover) {
    const phase = state.phase;
    ctx.drawImage(bg(phase), 0, 0);

    // sol / luna
    if (phase === 'night') { rect(ctx, '#fff3c4', 200, 6, 7, 7); rect(ctx, '#0c1030', 203, 5, 6, 6); }
    else if (state.weather !== 'lluvia') {
      ctx.drawImage(GSPR.canvas('sun', 1, phase === 'dusk' ? { y: '#ffb35c' } : null), 196, 3);
    }
    // nubes
    const nClouds = state.weather === 'sol' ? 2 : 6;
    for (let k = 0; k < nClouds; k++) {
      const x = ((time * (3 + k) + k * 53) % (W + 40)) - 20;
      const y = 3 + ((k * 7) % 18);
      ctx.drawImage(GSPR.canvas('cloud', 1, state.weather === 'lluvia' ? { w: '#94b0c2', g: '#566c86' } : null), Math.round(x), y);
    }
    // pájaros
    for (const b of birds) {
      const up = Math.floor(b.t * 8) % 2;
      const x = Math.round(b.x), y = Math.round(b.y);
      rect(ctx, '#333c57', x, y + (up ? 0 : 1), 2, 1);
      rect(ctx, '#333c57', x + 2, y + 1, 1, 1);
      rect(ctx, '#333c57', x + 3, y + (up ? 0 : 1), 2, 1);
    }

    for (let i = 0; i < state.plots.length; i++) drawPlot(i, state.plots[i], state, i === hover);

    // abejas
    state.plots.forEach((plot, i) => {
      if (!plot.obj || plot.obj.id !== 'colmena') return;
      const r = plotRect(i);
      for (let k = 0; k < 3; k++) {
        const a = time * (1.5 + k * 0.3) + k * 2;
        const bx = Math.round(r.x + TS / 2 + Math.cos(a) * (18 + k * 4));
        const by = Math.round(r.y + TS / 2 + Math.sin(a * 1.3) * (12 + k * 3));
        rect(ctx, '#ffcd75', bx, by, 2, 1);
        rect(ctx, '#1a1c2c', bx + 1, by, 1, 1);
        rect(ctx, '#f4f4f4', bx, by - 1, 1, 1);
      }
    });

    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.6);
      rect(ctx, p.col, Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;

    // lluvia
    if (state.weather === 'lluvia') {
      ctx.fillStyle = 'rgba(40,60,100,0.18)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(180,220,255,0.7)';
      for (let k = 0; k < 70; k++) {
        const x = ((k * 37 + time * 40) % (W + 20)) - 10;
        const y = ((k * 53 + time * 160) % (H + 10)) - 5;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 3);
      }
    }

    // noche
    if (phase !== 'day') {
      ctx.fillStyle = phase === 'night' ? 'rgba(14,16,52,0.48)' : 'rgba(90,40,70,0.16)';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lamp = ctx.createRadialGradient(41, 88, 1, 41, 88, 26);
      lamp.addColorStop(0, 'rgba(255,205,117,0.45)');
      lamp.addColorStop(1, 'rgba(255,205,117,0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(14, 62, 54, 54);
      if (phase === 'night') {
        for (const f of fireflies) {
          if (Math.sin(time * 2 + f.ph * 3) < 0.2) continue;
          ctx.fillStyle = 'rgba(214,255,120,0.9)';
          ctx.fillRect(Math.round(((f.x % W) + W) % W), Math.round(f.y), 1, 1);
          ctx.fillStyle = 'rgba(214,255,120,0.18)';
          ctx.fillRect(Math.round(((f.x % W) + W) % W) - 1, Math.round(f.y) - 1, 3, 3);
        }
      }
      ctx.restore();
    }
  }

  function toCanvas(e) {
    const r = cvs.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }
  function plotCenterPct(i) {
    const r = plotRect(i);
    return { left: ((r.x + TS / 2) / W) * 100, top: ((r.y + 4) / H) * 100 };
  }

  return {
    W, H, COLS, ROWS,
    init, update, draw, dayPhase, stageOf,
    plotAt, plotRect, plotCenterPct, toCanvas,
    splash, burst, dust,
    setParticles(v) { particlesOn = !!v; if (!v) parts.length = 0; },
  };
})();
