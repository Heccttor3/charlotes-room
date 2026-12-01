'use strict';
/* =========================================================
   PROFUNDIS · Escena de la mina (canvas 320x200 escalado)
   Fondo procedural por estrato, roca central, trabajadores
   animados y partículas.
   ========================================================= */
const Scene = (() => {
  const W = 320, H = 200, FLOOR = 160;
  const BS = 76, BX = (W - BS) / 2, BY = FLOOR - BS;

  let cvs, ctx;
  let bg = null, stratum = 0;
  let blockBase = null, blockMask = null, blockComp = null;
  let cracks = [], dmg = 0, rich = false;
  const walkers = [];
  const parts = [];
  let time = 0, hitT = 0, popT = 1, shake = 0, flashA = 0, flashCol = '#ffffff';
  let particlesOn = true;
  let buffs = { prod: false, click: false };

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  function mulberry(a) {
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }
  const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

  function init(canvas) {
    cvs = canvas;
    ctx = cvs.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    blockComp = mk(BS, BS);
  }

  /* ---------- Fondo ---------- */
  function buildBg(idx) {
    const st = STRATA[idx];
    const c = mk(W, H), g = c.getContext('2d');
    const R = mulberry(9001 + idx * 131);

    // pared con vetas horizontales
    for (let y = 0; y < FLOOR; y += 2) {
      for (let x = 0; x < W; x += 2) {
        const band = Math.sin(y * 0.11 + Math.sin(x * 0.025 + idx) * 1.8);
        const v = band * 0.55 + (R() - 0.5) * 0.9;
        g.fillStyle = v > 0.38 ? st.bg[2] : v < -0.38 ? st.bg[0] : st.bg[1];
        g.fillRect(x, y, 2, 2);
      }
    }
    // piedras incrustadas
    for (let i = 0; i < 28; i++) {
      const cx = R() * W, cy = R() * (FLOOR - 10), rx = 3 + R() * 8, ry = 2 + R() * 5;
      for (let y = -Math.ceil(ry); y <= ry; y++) {
        for (let x = -Math.ceil(rx); x <= rx; x++) {
          const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
          if (d > 1) continue;
          g.fillStyle = d > 0.65 ? st.bg[0] : (y < 0 ? st.bg[2] : st.bg[1]);
          g.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
        }
      }
    }
    // pepitas en las paredes
    for (let i = 0; i < 45; i++) {
      const x = (R() * W) | 0, y = 4 + ((R() * (FLOOR - 10)) | 0);
      g.fillStyle = st.ore;
      g.fillRect(x, y, 1, 1);
      if (R() < 0.5) g.fillRect(x + 1, y, 1, 1);
      if (R() < 0.4) { g.fillStyle = st.oreHi; g.fillRect(x, y - 1, 1, 1); }
    }
    // estalactitas
    for (let x = 0; x < W;) {
      const w = 3 + ((R() * 7) | 0), h = 4 + ((R() * 18) | 0);
      for (let j = 0; j < h; j++) {
        const ww = Math.max(1, Math.round(w * (1 - j / h)));
        g.fillStyle = j === h - 1 ? st.rock[1] : st.bg[0];
        g.fillRect(x + ((w - ww) >> 1), j, ww, 1);
      }
      x += w + ((R() * 12) | 0);
    }
    g.fillStyle = st.bg[0];
    g.fillRect(0, 0, W, 2);

    // suelo
    g.fillStyle = st.bg[0];
    g.fillRect(0, FLOOR, W, H - FLOOR);
    g.fillStyle = st.rock[1];
    g.fillRect(0, FLOOR, W, 1);
    for (let x = 0; x < W; x++) if (R() < 0.25) g.fillRect(x, FLOOR - 1, 1, 1);
    g.fillStyle = st.rock[2];
    g.fillRect(0, FLOOR + 1, W, 1);
    for (let i = 0; i < 260; i++) {
      const x = (R() * W) | 0, y = FLOOR + 3 + ((R() * (H - FLOOR - 3)) | 0);
      g.fillStyle = R() < 0.5 ? st.bg[1] : st.rock[2];
      g.fillRect(x, y, R() < 0.3 ? 2 : 1, 1);
    }

    // viñeta con tramado
    g.fillStyle = 'rgba(8,6,14,0.6)';
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
        const d = dx * dx * 0.75 + dy * dy * 0.9;
        if (d > 0.5 && R() < (d - 0.5) * 1.4) g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  }

  function setStratum(idx) {
    stratum = idx;
    bg = buildBg(idx);
  }

  /* ---------- Roca central ---------- */
  function buildBlock(idx, isRich, seed) {
    const st = STRATA[idx];
    const R = mulberry(seed);
    const c = mk(BS, BS), g = c.getContext('2d');
    const mask = new Uint8Array(BS * BS);
    const cx = BS / 2 - 0.5, cy = BS / 2 + 1, r = BS / 2 - 2;
    const bumps = Array.from({ length: 12 }, () => R() * 0.14);

    for (let y = 0; y < BS; y++) {
      for (let x = 0; x < BS; x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const ang = Math.atan2(dy, dx);
        const k = bumps[Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12) % 12];
        const d = Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.6);
        if (d <= 1 - k) mask[y * BS + x] = 1;
      }
    }
    const inside = (x, y) => x >= 0 && y >= 0 && x < BS && y < BS && mask[y * BS + x] === 1;

    for (let y = 0; y < BS; y++) {
      for (let x = 0; x < BS; x++) {
        if (!mask[y * BS + x]) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        let col;
        if (edge) col = '#1a1c2c';
        else {
          const dx = (x - cx) / r, dy = (y - cy) / r;
          const l = -(dx * 0.55 + dy * 0.85) + (R() - 0.5) * 0.45;
          col = l > 0.32 ? st.rock[0] : l < -0.28 ? st.rock[2] : st.rock[1];
        }
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
    // vetas de mineral
    const clusters = isRich ? 22 : 7;
    for (let i = 0; i < clusters; i++) {
      let x = 0, y = 0, tries = 0;
      do {
        x = 6 + ((R() * (BS - 12)) | 0);
        y = 6 + ((R() * (BS - 12)) | 0);
        tries++;
      } while (!inside(x, y) && tries < 20);
      const n = 3 + ((R() * 5) | 0);
      for (let j = 0; j < n; j++) {
        const px = x + ((R() * 4) | 0) - 1, py = y + ((R() * 3) | 0) - 1;
        if (!inside(px, py) || !inside(px, py + 1)) continue;
        g.fillStyle = st.rock[2];
        g.fillRect(px, py + 1, 1, 1);
        g.fillStyle = st.ore;
        g.fillRect(px, py, 1, 1);
      }
      if (inside(x, y)) { g.fillStyle = st.oreHi; g.fillRect(x, y, 1, 1); }
    }
    return { canvas: c, mask };
  }

  function buildCracks(seed, mask) {
    const R = mulberry(seed * 7 + 3);
    const paths = [];
    for (let p = 0; p < 6; p++) {
      let x = 20 + ((R() * (BS - 40)) | 0), y = 20 + ((R() * (BS - 40)) | 0);
      let dir = R() * Math.PI * 2;
      const pts = [];
      for (let i = 0; i < 16; i++) {
        if (x < 1 || y < 1 || x > BS - 2 || y > BS - 2) break;
        if (mask[y * BS + x]) pts.push([x, y]);
        dir += (R() - 0.5) * 1.3;
        x += Math.round(Math.cos(dir));
        y += Math.round(Math.sin(dir));
      }
      paths.push(pts);
    }
    const order = [];
    for (let i = 0, any = true; any; i++) {
      any = false;
      for (const pa of paths) if (i < pa.length) { order.push(pa[i]); any = true; }
    }
    return order;
  }

  function compose() {
    const g = blockComp.getContext('2d');
    g.clearRect(0, 0, BS, BS);
    g.drawImage(blockBase, 0, 0);
    const n = Math.floor(cracks.length * dmg);
    g.fillStyle = '#1a1c2c';
    for (let i = 0; i < n; i++) g.fillRect(cracks[i][0], cracks[i][1], 1, 1);
  }

  function newBlock(idx, isRich, seed) {
    const b = buildBlock(idx, isRich, seed);
    blockBase = b.canvas;
    blockMask = b.mask;
    cracks = buildCracks(seed, blockMask);
    rich = isRich;
    dmg = 0;
    popT = 0;
    compose();
  }

  function setDamage(ratio) {
    dmg = Math.max(0, Math.min(1, ratio));
    compose();
  }

  function blockPoint() {
    for (let i = 0; i < 30; i++) {
      const x = (Math.random() * BS) | 0, y = (Math.random() * BS) | 0;
      if (blockMask && blockMask[y * BS + x]) return { x: BX + x, y: BY + y };
    }
    return { x: BX + BS / 2, y: BY + BS / 2 };
  }

  /* ---------- Partículas ---------- */
  function spawn(x, y, vx, vy, life, col, s = 1, g = 300) {
    if (!particlesOn) return;
    if (parts.length > 500) parts.shift();
    parts.push({ x, y, vx, vy, life, max: life, col, s, g });
  }

  function hit(x, y, auto) {
    hitT = 1;
    const st = STRATA[stratum];
    const n = auto ? 3 : 7;
    for (let i = 0; i < n; i++) {
      spawn(x, y, (Math.random() - 0.5) * 130, -40 - Math.random() * 100, 0.4 + Math.random() * 0.5,
        pick([st.rock[0], st.rock[1], st.rock[2], st.ore, st.ore]), Math.random() < 0.3 ? 2 : 1);
    }
  }

  function breakFx() {
    const st = STRATA[stratum];
    for (let i = 0; i < 55; i++) {
      const p = blockPoint();
      const dx = p.x - (BX + BS / 2), dy = p.y - (BY + BS / 2);
      spawn(p.x, p.y, dx * 3 + (Math.random() - 0.5) * 60, dy * 2 - 60 - Math.random() * 80, 0.6 + Math.random() * 0.7,
        pick([st.rock[0], st.rock[1], st.rock[2], st.ore]), Math.random() < 0.5 ? 2 : 1);
    }
    for (let i = 0; i < 18; i++) {
      spawn(BX + Math.random() * BS, FLOOR - Math.random() * 8, (Math.random() - 0.5) * 60, -10 - Math.random() * 20, 0.8 + Math.random() * 0.6,
        'rgba(200,200,210,0.5)', 2, -10);
    }
    if (rich) sparkle(BX + BS / 2, BY + BS / 2, 30);
    shake = 4;
  }

  function sparkle(x, y, n = 24) {
    const st = STRATA[stratum];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 90;
      spawn(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.5 + Math.random() * 0.6, pick(['#ffffff', '#fff3c4', '#ffcd75', st.ore]), Math.random() < 0.3 ? 2 : 1, 60);
    }
  }

  function explode(x, y) {
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 90;
      spawn(x, y, Math.cos(a) * v, Math.sin(a) * v - 30, 0.3 + Math.random() * 0.5, pick(['#ffcd75', '#ef7d57', '#b13e53', '#f4f4f4']), Math.random() < 0.4 ? 2 : 1, 120);
    }
    for (let i = 0; i < 10; i++) {
      spawn(x + (Math.random() - 0.5) * 8, y, (Math.random() - 0.5) * 30, -15 - Math.random() * 25, 0.8 + Math.random() * 0.8, 'rgba(150,150,170,0.55)', 2, -15);
    }
    shake = Math.max(shake, 1.5);
  }

  function flash(col = '#ffffff', a = 0.8) { flashCol = col; flashA = a; }

  /* ---------- Trabajadores ---------- */
  function makeWalker(gi, slot) {
    const g = GENS[gi];
    const w = {
      gi, slot, spr: spriteCanvas(g.sprite), mv: g.move,
      x: 16 + Math.random() * 288, y: 0, baseY: 0,
      dir: Math.random() < 0.5 ? -1 : 1,
      sp: (g.speed || 0) * (0.75 + Math.random() * 0.5),
      t: Math.random() * 10, pause: 0, timer: 0, layer: 1,
    };
    switch (g.move) {
      case 'walk': w.y = 176 + Math.floor(Math.random() * 18); break;
      case 'rail': w.y = 190; break;
      case 'fly': w.baseY = 24 + Math.random() * 34; w.y = w.baseY; w.layer = 2; break;
      case 'static': w.layer = 0; w.x = slot === 0 ? 40 : 280; w.y = FLOOR; break;
      case 'float': w.layer = 0; w.x = 52; w.baseY = 42; w.y = w.baseY; break;
      case 'blast': w.timer = 1 + Math.random() * 4; placeBlast(w); break;
    }
    return w;
  }

  function placeBlast(w) {
    w.x = 14 + Math.random() * 292;
    if (Math.abs(w.x - W / 2) < 44) w.x += 90 * (w.x < W / 2 ? -1 : 1);
    w.y = 174 + ((Math.random() * 18) | 0);
  }

  function syncWalkers(gens, withFx) {
    for (let i = 0; i < GENS.length; i++) {
      const want = Math.min(GENS[i].cap, gens[i]);
      const mine = walkers.filter((w) => w.gi === i);
      while (mine.length < want) {
        const w = makeWalker(i, mine.length);
        walkers.push(w);
        mine.push(w);
        if (withFx) {
          const cy = w.mv === 'fly' || w.mv === 'float' ? w.y : w.y - w.spr.height / 2;
          for (let k = 0; k < 14; k++) {
            const a = Math.random() * Math.PI * 2;
            spawn(w.x, cy, Math.cos(a) * 50, Math.sin(a) * 40, 0.5, pick(['#f4f4f4', '#94b0c2', '#ffcd75']), 1, 0);
          }
        }
      }
      while (mine.length > want) {
        const w = mine.pop();
        walkers.splice(walkers.indexOf(w), 1);
      }
    }
  }

  function clearWalkers() { walkers.length = 0; parts.length = 0; }

  function updateWalker(w, dt) {
    w.t += dt;
    const st = STRATA[stratum];
    switch (w.mv) {
      case 'walk':
        if (w.pause > 0) {
          w.pause -= dt;
          if (Math.random() < dt * 3) {
            spawn(w.x + w.dir * 7, w.y - 3, w.dir * 20 + (Math.random() - 0.5) * 20, -30 - Math.random() * 30, 0.4, st.rock[1], 1, 200);
          }
          if (w.pause <= 0 && Math.random() < 0.5) w.dir *= -1;
        } else {
          w.x += w.dir * w.sp * dt;
          if (w.x < 10) { w.x = 10; w.dir = 1; }
          else if (w.x > W - 10) { w.x = W - 10; w.dir = -1; }
          if (Math.random() < dt * 0.25) w.pause = 0.8 + Math.random() * 2;
        }
        break;
      case 'rail':
        w.x += w.dir * w.sp * dt;
        if (w.x > W + 20) w.x = -20;
        if (w.x < -20) w.x = W + 20;
        break;
      case 'fly':
        w.x += w.dir * w.sp * dt;
        if (w.x < 16) { w.x = 16; w.dir = 1; }
        if (w.x > W - 16) { w.x = W - 16; w.dir = -1; }
        w.y = w.baseY + Math.sin(w.t * 2.2) * 6;
        if (Math.random() < dt * 0.8) {
          for (let i = 0; i < 8; i++) {
            spawn(w.x + w.dir * 9, w.y - 1, w.dir * (60 + Math.random() * 50), (Math.random() - 0.5) * 24, 0.35, pick(['#ef7d57', '#ffcd75', '#b13e53']), 1, -20);
          }
        }
        break;
      case 'float':
        w.y = w.baseY + Math.sin(w.t * 1.3) * 3;
        if (Math.random() < dt * 10) {
          const a = Math.random() * Math.PI * 2, r = 16 + Math.random() * 10;
          spawn(w.x + Math.cos(a) * r, w.y + Math.sin(a) * r * 0.6, -Math.cos(a) * r * 2, -Math.sin(a) * r * 1.2, 0.5, pick(['#ff77a8', '#5d275d', '#ffcd75']), 1, 0);
        }
        break;
      case 'blast':
        w.timer -= dt;
        if (w.timer <= 0) {
          explode(w.x, w.y - 5);
          placeBlast(w);
          w.timer = 2 + Math.random() * 5;
        }
        break;
    }
  }

  function drawWalker(w) {
    let spr = w.spr;
    const sw = spr.width, sh = spr.height;
    let x = Math.round(w.x - sw / 2);
    let y = Math.round(w.y - sh);
    if (w.mv === 'walk') y -= w.pause > 0 ? Math.floor(w.t * 14) % 2 : Math.floor(w.t * 8) % 2;
    if (w.mv === 'rail') y -= Math.floor(w.t * 10) % 2;
    if (w.mv === 'fly' || w.mv === 'float') y = Math.round(w.y - sh / 2);
    if (w.mv === 'static' && Math.floor(time * 4) % 2) {
      spr = spriteCanvas('portal', 1, { p: '#ff77a8', m: '#5d275d', a: '#f4f4f4', w: '#73eff7' });
    }
    if (w.mv === 'blast' && w.timer < 1 && Math.floor(time * 12) % 2) {
      spr = spriteCanvas(GENS[w.gi].sprite, 1, null, '#f4f4f4');
    }
    if (w.layer === 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x + 2, Math.round(w.y) - 1, sw - 4, 2);
    }
    const flip = w.dir < 0 && (w.mv === 'walk' || w.mv === 'rail' || w.mv === 'fly');
    if (flip) {
      ctx.save();
      ctx.translate(x + sw, y);
      ctx.scale(-1, 1);
      ctx.drawImage(spr, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(spr, x, y);
    }
  }

  /* ---------- Bucle ---------- */
  function update(dt, b) {
    buffs = b || buffs;
    time += dt;
    hitT = Math.max(0, hitT - dt * 9);
    popT = Math.min(1, popT + dt * 3.5);
    shake = Math.max(0, shake - dt * 14);
    flashA = Math.max(0, flashA - dt * 1.6);

    for (const w of walkers) updateWalker(w, dt);

    if (rich && Math.random() < dt * 8) {
      const p = blockPoint();
      spawn(p.x, p.y, (Math.random() - 0.5) * 10, -15 - Math.random() * 15, 0.6, pick(['#ffffff', STRATA[stratum].oreHi]), 1, 0);
    }
    if (buffs.prod && Math.random() < dt * 25) {
      spawn(Math.random() * W, -2, (Math.random() - 0.5) * 10, 25 + Math.random() * 35, 4, pick(['#ffcd75', '#fff3c4', '#e8a33c']), 1, 6);
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.g > 100 && p.y > 196) { p.y = 196; p.vy *= -0.3; p.vx *= 0.6; }
    }
  }

  function drawTorch(x, y) {
    const st = STRATA[stratum];
    const f = Math.sin(time * 13 + x) * 0.5 + Math.sin(time * 7.3 + x * 0.3) * 0.5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = 40 + f * 3;
    const grad = ctx.createRadialGradient(x, y - 4, 2, x, y - 4, r);
    grad.addColorStop(0, hexA(st.light, 0.26));
    grad.addColorStop(1, hexA(st.light, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - 4 - r, r * 2, r * 2);
    ctx.restore();
    ctx.fillStyle = '#4e3220';
    ctx.fillRect(x - 1, y, 2, 7);
    ctx.fillStyle = '#566c86';
    ctx.fillRect(x - 2, y + 5, 4, 1);
    const fh = 5 + Math.round(f * 1.3);
    ctx.fillStyle = '#b13e53';
    ctx.fillRect(x - 2, y - fh + 2, 4, fh - 2);
    ctx.fillStyle = '#ef7d57';
    ctx.fillRect(x - 1, y - fh, 2, fh);
    ctx.fillStyle = '#ffcd75';
    ctx.fillRect(x - 1, y - fh + 2, 2, fh - 3);
  }

  function drawRails() {
    const y = 189;
    ctx.fillStyle = '#4e3220';
    for (let x = 0; x < W; x += 7) ctx.fillRect(x, y - 1, 4, 4);
    ctx.fillStyle = '#94b0c2';
    ctx.fillRect(0, y, W, 1);
    ctx.fillStyle = '#566c86';
    ctx.fillRect(0, y + 1, W, 1);
  }

  function drawBlock() {
    const pop = easeOutBack(popT);
    const w = Math.max(1, Math.round(BS * pop * (1 + hitT * 0.06)));
    const h = Math.max(1, Math.round(BS * pop * (1 - hitT * 0.08)));
    const x = Math.round(BX + BS / 2 - w / 2), y = Math.round(FLOOR - h);
    if (rich) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r = 56 + Math.sin(time * 4) * 6;
      const grad = ctx.createRadialGradient(BX + BS / 2, BY + BS / 2, 8, BX + BS / 2, BY + BS / 2, r);
      grad.addColorStop(0, hexA(STRATA[stratum].ore, 0.35));
      grad.addColorStop(1, hexA(STRATA[stratum].ore, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(BX + BS / 2 - r, BY + BS / 2 - r, r * 2, r * 2);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 4, FLOOR - 1, w - 8, 3);
    ctx.drawImage(blockComp, x, y, w, h);
  }

  function draw(gens) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * shake * 2), Math.round((Math.random() - 0.5) * shake * 2));
    ctx.drawImage(bg, 0, 0);

    for (const w of walkers) if (w.layer === 0) drawWalker(w);
    if (gens[2] > 0) drawRails();
    drawTorch(100, 112);
    drawTorch(220, 112);
    drawBlock();

    const ground = walkers.filter((w) => w.layer === 1).sort((a, b) => a.y - b.y);
    for (const w of ground) drawWalker(w);
    for (const w of walkers) if (w.layer === 2) drawWalker(w);

    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.6);
      ctx.fillStyle = p.col;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;

    if (buffs.prod) {
      ctx.fillStyle = 'rgba(255,205,117,0.06)';
      ctx.fillRect(0, 0, W, H);
    }
    if (buffs.click) {
      ctx.strokeStyle = `rgba(255,107,127,${0.35 + 0.25 * Math.sin(time * 10)})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);
    }
    ctx.restore();

    if (flashA > 0) {
      ctx.globalAlpha = flashA;
      ctx.fillStyle = flashCol;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- Utilidades de entrada ---------- */
  function toCanvas(e) {
    const r = cvs.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }
  function blockContains(x, y) {
    return x >= BX - 3 && x <= BX + BS + 3 && y >= BY - 3 && y <= FLOOR + 3;
  }
  function randomBlockPoint() {
    return { x: BX + 14 + Math.random() * (BS - 28), y: BY + 14 + Math.random() * (BS - 28) };
  }

  return {
    W, H,
    init, setStratum, newBlock, setDamage,
    hit, breakFx, sparkle, flash,
    syncWalkers, clearWalkers,
    update, draw,
    toCanvas, blockContains, randomBlockPoint,
    setParticles(v) { particlesOn = !!v; if (!v) parts.length = 0; },
  };
})();
