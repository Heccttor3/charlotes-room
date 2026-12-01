'use strict';
/* =========================================================
   CHARLOTE'S ROOM · portada con la habitación animada
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const SPR = PX.atlas({
    cat: [
      '..O.O.............',
      '.OOOOO............',
      '.OkOkO...OOOOOO...',
      '.OOOOOOOOOOOOOOOO.',
      'OOOiOOOOOoOOOOoOOO',
      'OOOOOOOOOOOOOOOOOO',
      '.OOOOOOOOOOOOOOOO.',
      '..ooooooooooooooO.',
      '............OOOO..',
    ],
    sunflower: [
      '...y.yy.y...',
      '..yYyyyyYy..',
      '.yyyHHHHyyy.',
      '.YyHhHhHHyY.',
      '.yyHHhHhHyy.',
      '.yyyHHHHyyy.',
      '..yYyyyyYy..',
      '...y.yy.y...',
      '.....ee.....',
      '..ll.ee.....',
      '.llleee.....',
      '..eee.e.ll..',
      '.....eellll.',
      '.....ee.ee..',
      '.....ee.....',
      '.....ee.....',
    ],
    tulip: [
      '.R.R.R.',
      '.RRRRR.',
      '.RwRRR.',
      '.RRRRR.',
      '..RRR..',
      '...e...',
      'l..e...',
      'll.e.l.',
      '.lle.l.',
      '..leel.',
      '...e...',
      '...e...',
    ],
    tomato: [
      '....e.e.....',
      '...elele....',
      '..eRRe.ee...',
      '.RRwRRelle..',
      '.RRRRR.e....',
      '..RRReeRRe..',
      '...e.eRwRR..',
      '..elleRRRR..',
      '...ee..RR...',
      '.....ee.....',
      '.....ee.....',
    ],
    can: [
      '....GGGG......',
      '...G....G.....',
      '..cccccccc..c.',
      '.ccaccccccccc.',
      '.cacccccccbc..',
      '.ccccccccbb...',
      '.cccccccbb....',
      '..bbbbbbb.....',
    ],
    pick: [
      '...ggggg...',
      '.ggGGGGGgg.',
      'gg...h...gg',
      'g....h....g',
      '.....h.....',
      '.....h.....',
      '.....h.....',
      '.....H.....',
    ],
    nugget: [
      '..kkkk..',
      '.kyyyyk.',
      'kywyyyYk',
      'kyyyyYYk',
      '.kYYYYk.',
      '..kkkk..',
    ],
    gem: [
      '...kkkk...',
      '..kwXXXk..',
      '.kwXXXXxk.',
      'kXXXXXXXxk',
      'kXXXXXXxxk',
      '.kXXXXxxk.',
      '..kXXxxk..',
      '...kxxk...',
      '....kk....',
    ],
    girl: [
      '...yyyyyy...',
      '..yYyyyyYy..',
      '.yyyyyyyyyy.',
      '...HHHHHH...',
      '..HHffffHH..',
      '..HfkffkfH..',
      '..HffffffH..',
      '..HHfmmfHH..',
      '...eeeeee...',
      '..feleelef..',
      '..feeeeeef..',
      '...eeeeee...',
      '...tt..tt...',
      '...tt..tt...',
      '...HH..HH...',
      '..HHH..HHH..',
    ],
    snail: [
      '....hhhh..',
      '...hzzzzh.',
      '...hzhhzh.',
      'g..hzzhzh.',
      'gg.hhzzh..',
      'ggggggggg.',
      '.gggggggg.',
    ],
    beetle: [
      '..k....k..',
      '...kddk...',
      '..dVVVVd..',
      '.dVvVVvVd.',
      '.dVVVVVVd.',
      '.dVvVVvVd.',
      '..dVVVVd..',
      '.k.k..k.k.',
    ],
    heart: [
      '.RR.RR.',
      'RwRRRRR',
      'RRRRRRR',
      '.RRRRR.',
      '..RRR..',
      '...R...',
    ],
    cactus: [
      '...m....',
      '..eee...',
      '.eleee.e',
      'eeleeeel',
      '.eleeee.',
      '..eee...',
      '.ssssss.',
      '.shhhhs.',
      '..hhhh..',
    ],
    envelope: [
      'kkkkkkkkkkkkkkkk',
      'kwwwwwwwwwwwwwwk',
      'kgwwwwwwwwwwwwgk',
      'kwgwwwwwwwwwwgwk',
      'kwwgwwwwwwwwgwwk',
      'kwwwgwwRRwwgwwwk',
      'kwwwwgRRRRgwwwwk',
      'kwwwwwgRRgwwwwwk',
      'kwwwwwwggwwwwwwk',
      'kwwwwwwwwwwwwwwk',
      'kwwwwwwwwwwwwwwk',
      'kkkkkkkkkkkkkkkk',
    ],
    // Gats: B cos, D ombra/cua, W pit i potes, Q ulls, N nas, C collar, T placa
    catSleep: [
      '..B.B.............',
      '.BBBBB............',
      '.BQBQB...BBBBBB...',
      '.BBNBBBBBBBBBBBBB.',
      'BWWWWCTBBBDBBBBDBB',
      'BWWWWBBBBBBBBBBBBB',
      '.BWWBBBBBBBBBBBBB.',
      '..DDDDDDDDDDDDDDB.',
      '..WW........BBBB..',
    ],
    catSit: [
      '.B........B..',
      '.BB......BB..',
      '.BBBBBBBBBB..',
      'BBQQBBBBQQBB.',
      'BBQkBBBBQkBB.',
      'BBBBBNNBBBBB.',
      '.BBWWWWWWBB..',
      '..BBCCTCBB...',
      '..BWWWWWWB...',
      '.BBWWWWWWBB.D',
      '.BBWWWWWWBBDD',
      '.BBBWWWWBBBD.',
      '.BWWB..BWWB..',
    ],
  });

  /* ---------- Jocs ---------- */
  const st = (k) => PX.store.get(k, null);
  const GAMES = [
    {
      id: 'jardin', href: 'games/jardin/index.html', name: 'El jardí de Charlote', color: '#2f8a55',
      genre: 'Gestió · Relaxant', ribbon: 'El preferit!',
      desc: 'Planta flors de veritat, rega-les i mira com creixen. Fes les comandes dels veïns i completa l\'herbari.',
      progress() {
        const s = st('jardin_save_v1');
        if (!s) return 'Encara no has plantat res';
        const found = s.herb ? Object.keys(s.herb).length : 0;
        return `Nivell ${s.level || 1} · ${PX.fmt(s.coins || 0)} monedes · ${found} plantes a l'herbari`;
      },
      thumb: thumbGarden,
    },
    {
      id: 'profundis', href: 'games/profundis/index.html', name: 'Profundis', color: '#b8741c',
      genre: 'Incremental · Idle',
      desc: 'Pica la roca, contracta miners, atrapa vetes daurades i excava fins al nucli del planeta.',
      progress() {
        const s = st('profundis_save_v1');
        if (!s) return 'Encara no has picat la primera roca';
        return `${PX.fmt(s.totalEarned || 0)} d'or extret · ${s.gemsTotal || 0} gemmes`;
      },
      thumb: thumbMine,
    },
    {
      id: 'gemas', href: 'games/gemas/index.html', name: 'Cofre de Gemmes', color: '#a33a78',
      genre: 'Trencaclosques',
      desc: 'Ajunta tres o més gemmes iguals, crea gemmes especials i encadena combos per superar cada nivell.',
      progress() {
        const s = st('gemas_save_v1');
        if (!s) return 'Encara no has obert el cofre';
        const stars = Object.values(s.stars || {}).reduce((a, b) => a + b, 0);
        return `Nivell ${s.unlocked || 1} desbloquejat · ${stars} estrelles`;
      },
      thumb: thumbGems,
    },
    {
      id: 'oleadas', href: 'games/oleadas/index.html', name: 'Nit de Plagues', color: '#3b5dc9',
      genre: 'Acció · Roguelite',
      desc: 'Defensa el jardí d\'onades de bitxos amb les teves eines. Tria millores i aguanta fins a l\'alba.',
      progress() {
        const s = st('oleadas_save_v1');
        if (!s || !s.runs) return 'Encara no has defensat el jardí';
        return `Rècord: ${PX.fmtTime(s.best || 0)} · ${PX.fmt(s.kills || 0)} bitxos derrotats`;
      },
      thumb: thumbBugs,
    },
  ];

  /* ---------- Miniaturas (100x75) ---------- */
  function thumbGarden(g, t) {
    g.fillStyle = '#7ec8ff'; g.fillRect(0, 0, 100, 30);
    g.fillStyle = '#ffe08a'; g.fillRect(80, 6, 8, 8);
    g.fillStyle = '#4ea84a'; g.fillRect(0, 26, 100, 49);
    g.fillStyle = '#3d8a3a';
    for (let x = 0; x < 100; x += 6) g.fillRect(x + ((x / 6) % 2) * 2, 30 + ((x * 7) % 40), 2, 1);
    g.fillStyle = '#f4f4f4';
    for (let x = 2; x < 100; x += 8) g.fillRect(x, 20, 3, 10);
    g.fillRect(0, 23, 100, 2);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#6b4426'; g.fillRect(8 + i * 30, 50, 24, 18);
      g.fillStyle = '#5a3820';
      for (let r = 0; r < 4; r++) g.fillRect(8 + i * 30, 53 + r * 4, 24, 1);
    }
    const bob = Math.round(Math.sin(t * 2) * 1);
    g.drawImage(SPR.canvas('sunflower'), 14, 36 + bob);
    g.drawImage(SPR.canvas('tulip', 1, { R: '#ff77a8' }), 47, 44 + bob);
    g.drawImage(SPR.canvas('tulip'), 77, 44 - bob);
    g.drawImage(SPR.canvas('can'), 60 + Math.round(Math.sin(t) * 3), 28);
    if (Math.floor(t * 4) % 2) { g.fillStyle = '#73eff7'; g.fillRect(58, 38, 1, 2); g.fillRect(56, 41, 1, 2); }
  }

  function thumbMine(g, t) {
    g.fillStyle = '#3e2718'; g.fillRect(0, 0, 100, 75);
    const R = PX.mulberry(4);
    for (let i = 0; i < 140; i++) { g.fillStyle = R() < 0.5 ? '#4e3220' : '#2e1d12'; g.fillRect((R() * 100) | 0, (R() * 60) | 0, 2, 2); }
    g.fillStyle = '#2e1d12'; g.fillRect(0, 60, 100, 15);
    g.fillStyle = '#8a5a34'; g.fillRect(0, 60, 100, 1);
    g.fillStyle = '#1a1c2c'; g.fillRect(34, 28, 32, 32);
    g.fillStyle = '#8a5a34'; g.fillRect(35, 29, 30, 30);
    g.fillStyle = '#b4824f'; g.fillRect(35, 29, 18, 12);
    g.fillStyle = '#ffcd75';
    [[40, 36], [52, 44], [58, 33], [44, 50]].forEach(([x, y]) => g.fillRect(x, y, 2, 1));
    const sw = Math.sin(t * 5) > 0.6 ? 2 : 0;
    g.drawImage(SPR.canvas('pick', 2), 62 - sw, 6 + sw);
    g.drawImage(SPR.canvas('nugget', 2), 12, 24 + Math.round(Math.sin(t * 3) * 2));
  }

  function thumbGems(g, t) {
    g.fillStyle = '#2b1a3a'; g.fillRect(0, 0, 100, 75);
    const cols = [['#e43b44', '#b13e53'], ['#41a6f6', '#3b5dc9'], ['#a7f070', '#38b764'], ['#ffcd75', '#e8a33c'], ['#b58ae6', '#6a4bb0'], ['#73eff7', '#41a6f6']];
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 ? '#3a2850' : '#33224a';
        g.fillRect(6 + x * 11, 3 + y * 11 + 2, 11, 11);
        const c = cols[(x * 3 + y * 5 + (x * y) % 4) % 6];
        const jump = Math.floor(t * 3 + x + y) % 9 === 0 ? -1 : 0;
        g.drawImage(SPR.canvas('gem', 1, { X: c[0], x: c[1] }), 7 + x * 11, 4 + y * 11 + 2 + jump);
      }
    }
  }

  function thumbBugs(g, t) {
    g.fillStyle = '#1e3a2e'; g.fillRect(0, 0, 100, 75);
    g.fillStyle = '#25483a';
    for (let i = 0; i < 40; i++) g.fillRect((i * 37) % 100, (i * 23) % 75, 2, 1);
    g.fillStyle = 'rgba(20,20,60,0.35)'; g.fillRect(0, 0, 100, 75);
    const cx = 50, cy = 38;
    for (let i = 0; i < 7; i++) {
      const a = t * 0.6 + (i / 7) * Math.PI * 2;
      const r = 30 + Math.sin(t * 2 + i) * 3;
      const spr = SPR.canvas(i % 2 ? 'snail' : 'beetle');
      g.drawImage(spr, Math.round(cx + Math.cos(a) * r - 5), Math.round(cy + Math.sin(a) * r * 0.7 - 4));
    }
    g.drawImage(SPR.canvas('girl'), cx - 6, cy - 9 + (Math.floor(t * 4) % 2));
    g.fillStyle = '#73eff7';
    const s = (t * 60) % 30;
    g.fillRect(cx + 6 + s, cy - 2, 2, 2);
    g.fillStyle = '#ffcd75';
    for (let i = 0; i < 6; i++) if ((Math.floor(t * 3) + i) % 3 === 0) g.fillRect((i * 31 + 7) % 100, (i * 13 + 5) % 30, 1, 1);
  }

  /* ---------- Tarjetas ---------- */
  const thumbs = [];
  function renderCards() {
    const box = $('#games');
    box.innerHTML = '';
    for (const game of GAMES) {
      const a = document.createElement('a');
      a.className = 'card px-box';
      a.href = game.href;
      a.style.setProperty('--line', game.color);
      a.innerHTML = `
        ${game.ribbon ? `<span class="ribbon">${game.ribbon}</span>` : ''}
        <canvas class="thumb" width="100" height="75"></canvas>
        <div class="card-body">
          <h3 style="color:${game.color === '#3b5dc9' ? '#8fb3ff' : game.color === '#a33a78' ? '#ff9ec4' : game.color === '#2f8a55' ? '#a7f070' : '#ffcd75'}">${game.name}</h3>
          <div class="genre">${game.genre}</div>
          <div class="desc">${game.desc}</div>
          <div class="progress">${game.progress()}</div>
          <span class="px-btn small play" style="background:${game.color}">JUGA &#9654;</span>
        </div>`;
      a.addEventListener('mouseenter', () => PX.sfx.tone(880, 0.05, 'square', 0.08));
      a.addEventListener('click', () => PX.sfx.seq([523, 784], 0.05, 'square', 0.12));
      box.appendChild(a);
      const c = a.querySelector('canvas');
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      thumbs.push({ g, draw: game.thumb });
    }
  }

  /* ---------- Habitación ---------- */
  const cvs = $('#room-scene');
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = 320, H = 120;
  const R0 = PX.mulberry(7);
  const STARS = Array.from({ length: 22 }, () => [24 + R0() * 60, 20 + R0() * 44, R0() * 6]);

  function dayPhase() {
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    if (h >= 8 && h < 18) return 'day';
    if ((h >= 6 && h < 8) || (h >= 18 && h < 20.5)) return 'dusk';
    return 'night';
  }

  function rect(c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  /* ---------- Estat interactiu de l'habitació ---------- */
  const room = Object.assign({ lamp: true, lights: 0 }, PX.store.get('cr_room', {}));
  const LIGHT_MODES = ['multi', 'rosa', 'daurat', 'apagat'];
  const pets = Object.assign({ magi: 0, oreo: 0 }, PX.store.get('cr_pets', {}));
  const SCREENS = ['sunflower', 'nugget', 'gems', 'bugs'];
  let nowT = 0, screenIdx = 0, screenManualUntil = 0;
  let shooting = null, bird = null, bloomUntil = 0, nextNap = 25;
  const sparks = [];

  const CATS = [
    {
      id: 'magi', name: 'Magí', x: 70, y: 97, awake: 0,
      over: { B: '#2e2840', D: '#4a4066', W: '#2e2840', N: '#ff77a8', C: '#e43b44', T: '#ffcd75' },
      eyeOpen: '#ffcd75', plate: ['#ffcd75', '#b8741c'], meow: 720, lines: ['Miau!', 'Mrrr…', 'Miaaau!', 'Prrr ♥'],
    },
    {
      id: 'oreo', name: 'Oreo', x: 112, y: 98, awake: 0,
      over: { B: '#2e2840', D: '#4a4066', W: '#f4f4f4', N: '#ff9ec4', C: '#41a6f6', T: '#ffcd75' },
      eyeOpen: '#a7f070', plate: ['#ffd1e6', '#d9578a'], meow: 900, lines: ['Miau!', 'Mreeu!', 'Prrr…', 'Miu ♥'],
    },
  ];

  // Lletres de 3x5 píxels per a les plaques (la M en fa 5)
  const GLYPHS = {
    M: ['10001', '11011', '10101', '10001', '10001'],
    A: ['010', '101', '111', '101', '101'],
    G: ['011', '100', '101', '101', '011'],
    I: ['111', '010', '010', '010', '111'],
    O: ['010', '101', '101', '101', '010'],
    R: ['110', '101', '110', '101', '101'],
    E: ['111', '100', '110', '100', '111'],
  };
  function drawPlate(text, cx, y, bg, edge) {
    const chars = [...text.toUpperCase()];
    const glyph = (ch) => GLYPHS[ch === 'Í' ? 'I' : ch] || GLYPHS.O;
    const tw = chars.reduce((a, ch) => a + glyph(ch)[0].length, 0) + chars.length - 1;
    const w = tw + 4, x = Math.round(cx - w / 2);
    rect(edge, x, y, w, 9);
    rect(bg, x + 1, y + 1, w - 2, 7);
    rect(edge, x + Math.floor(w / 2), y - 1, 1, 1);
    let px = x + 2;
    for (const ch of chars) {
      const g = glyph(ch);
      if (ch === 'Í') { rect('#4a2348', px + 2, y + 1, 1, 1); rect('#4a2348', px + 1, y + 2, 1, 1); }
      for (let r = 0; r < 5; r++) for (let c = 0; c < g[r].length; c++) if (g[r][c] === '1') rect('#4a2348', px + c, y + 3 + r, 1, 1);
      px += g[0].length + 1;
    }
  }

  function drawCats(t) {
    for (const [k, cat] of CATS.entries()) {
      const awake = cat.awake > t;
      const cx = cat.x + 9, bottom = cat.y + 9;
      if (awake) {
        const spr = SPR.canvas('catSit', 1, { ...cat.over, Q: cat.eyeOpen });
        const hop = cat.awake - t > 3.6 ? -1 : 0;
        ctx.drawImage(spr, cx - 6, bottom - 13 + hop);
      } else {
        const breath = Math.floor(t / 1.4 + k * 0.7) % 2;
        ctx.drawImage(SPR.canvas('catSleep', 1, { ...cat.over, Q: '#8f7fb0' }), cat.x, cat.y - breath);
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.45 + i / 3 + k * 0.5) % 1;
          const zx = cat.x + 5 + Math.round(p * 9), zy = cat.y - 4 - Math.round(p * 16);
          ctx.globalAlpha = 1 - p;
          rect('#f4f4f4', zx, zy, 3, 1); rect('#f4f4f4', zx + 1, zy + 1, 1, 1); rect('#f4f4f4', zx, zy + 2, 3, 1);
        }
        ctx.globalAlpha = 1;
      }
      drawPlate(cat.name, cx, bottom + 2, cat.plate[0], cat.plate[1]);
    }
  }

  function drawSparks(dt) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      ctx.globalAlpha = Math.min(1, s.life * 2);
      if (s.heart) {
        const x = Math.round(s.x), y = Math.round(s.y);
        rect(s.col, x, y, 1, 1); rect(s.col, x + 2, y, 1, 1); rect(s.col, x, y + 1, 3, 1); rect(s.col, x + 1, y + 2, 1, 1);
      } else rect(s.col, Math.round(s.x), Math.round(s.y), 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  function burst(x, y, n, cols, heart) {
    for (let i = 0; i < n; i++) {
      sparks.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: -12 - Math.random() * 22, life: 0.8 + Math.random() * 0.6, col: PX.pick(cols), heart });
    }
  }

  function drawWindow(t, phase) {
    const x0 = 24, y0 = 18, w = 64, h = 48;
    const sky = phase === 'day' ? ['#5fb4ff', '#b5e2ff'] : phase === 'dusk' ? ['#ff8a6a', '#ffd08a'] : ['#10163a', '#2a2f6a'];
    for (let y = 0; y < h; y++) {
      const k = y / h;
      ctx.fillStyle = k < 0.5 ? sky[0] : sky[1];
      if (Math.abs(k - 0.5) < 0.08 && (y + Math.floor(x0)) % 2) ctx.fillStyle = sky[0];
      ctx.fillRect(x0, y0 + y, w, 1);
    }
    if (phase === 'night') {
      for (const [sx, sy, ph] of STARS) if (Math.sin(t * 2 + ph) > -0.3) rect('#fff3c4', Math.round(sx), Math.round(sy), 1, 1);
      rect('#fff3c4', 70, 24, 7, 7); rect(sky[0], 73, 23, 6, 6);
    } else {
      rect(phase === 'day' ? '#ffe08a' : '#ffb35c', 68, 26, 8, 8);
      const cx = ((t * 3) % 90) - 20;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      [[0, 0, 14, 4], [3, -3, 8, 3], [30, 12, 12, 3], [33, 10, 6, 2]].forEach(([dx, dy, cw, ch]) => {
        const xx = x0 + ((cx + dx + 90) % 90) - 10;
        if (xx > x0 - 12 && xx < x0 + w) ctx.fillRect(Math.max(x0, Math.round(xx)), y0 + 14 + dy, Math.min(cw, x0 + w - Math.max(x0, Math.round(xx))), ch);
      });
      // colinas
      rect('#4ea84a', x0, y0 + 38, w, 10);
      rect('#3d8a3a', x0 + 10, y0 + 36, 22, 2);
    }
    // estel fugaç (de nit) o ocellet (de dia) quan es fa clic a la finestra
    if (shooting && t - shooting < 1.1) {
      const p = (t - shooting) / 1.1;
      const sx = Math.round(x0 + w - 4 - p * (w - 8)), sy = Math.round(y0 + 4 + p * 22);
      for (let k = 0; k < 6; k++) {
        ctx.globalAlpha = 1 - k / 6;
        rect(k ? '#fff3c4' : '#ffffff', sx + k, sy - Math.round(k * 0.45), 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    if (bird && t - bird < 2.4) {
      const p = (t - bird) / 2.4;
      const bx = Math.round(x0 + 2 + p * (w - 8)), by = Math.round(y0 + 12 + Math.sin(p * 9) * 3);
      const up = Math.floor(t * 8) % 2;
      rect('#333c57', bx, by + (up ? 0 : 1), 2, 1);
      rect('#333c57', bx + 2, by + 1, 1, 1);
      rect('#333c57', bx + 3, by + (up ? 0 : 1), 2, 1);
    }
    // marco y cruz
    rect('#e8d5c4', x0 - 3, y0 - 3, w + 6, 3);
    rect('#e8d5c4', x0 - 3, y0 + h, w + 6, 4);
    rect('#e8d5c4', x0 - 3, y0, 3, h);
    rect('#e8d5c4', x0 + w, y0, 3, h);
    rect('#e8d5c4', x0 + w / 2 - 1, y0, 2, h);
    rect('#e8d5c4', x0, y0 + h / 2 - 1, w, 2);
    rect('#c9b4a3', x0 - 5, y0 + h + 3, w + 10, 2);
    // macetita en el alféizar
    ctx.drawImage(SPR.canvas('cactus'), x0 + 6, y0 + h - 6);
    // cortinas
    rect('#7a5f9e', 14, 12, 84, 2);
    for (const cxx of [14, 84]) {
      rect('#ff77a8', cxx, 14, 14, 60);
      rect('#d9578a', cxx + 3, 14, 2, 60);
      rect('#d9578a', cxx + 9, 14, 2, 60);
      rect('#ffb3d1', cxx + 1, 14, 1, 60);
    }
  }

  function draw(t) {
    const phase = dayPhase();
    // pared
    rect('#4a2d5c', 0, 0, W, 80);
    for (let x = 0; x < W; x += 12) rect('#553468', x, 0, 3, 80);
    for (let y = 6; y < 78; y += 12) for (let x = 6 + (y % 24 ? 6 : 0); x < W; x += 12) rect('#6a4380', x, y, 1, 1);
    // zócalo y suelo
    rect('#9a6a4a', 0, 78, W, 2);
    rect('#7a4a3a', 0, 80, W, 12);
    for (let x = 0; x < W; x += 20) rect('#6a3e30', x, 80, 1, 12);
    rect('#5e3a24', 0, 92, W, 28);
    for (let y = 92; y < H; y += 7) rect('#4e3020', 0, y, W, 1);
    for (let y = 92, r = 0; y < H; y += 7, r++) for (let x = (r % 2) * 18; x < W; x += 36) rect('#4e3020', x, y, 1, 7);

    drawWindow(t, phase);

    // cuadro con corazón
    rect('#e8a33c', 110, 24, 30, 26);
    rect('#ffd1e6', 112, 26, 26, 22);
    ctx.drawImage(SPR.canvas('heart', 2), 118, 31 + (Math.floor(t * 1.5) % 2));

    // estantería
    rect('#8a5a34', 226, 48, 78, 3);
    rect('#4e3220', 226, 51, 78, 1);
    rect('#6b4426', 232, 51, 2, 6); rect('#6b4426', 296, 51, 2, 6);
    [['#e43b44', 10], ['#41a6f6', 12], ['#ffcd75', 9], ['#a7f070', 11], ['#b58ae6', 12]].forEach(([c, h], i) => {
      rect(c, 230 + i * 5, 48 - h, 4, h);
      rect('rgba(0,0,0,0.25)', 233 + i * 5, 48 - h, 1, h);
    });
    ctx.drawImage(SPR.canvas('cactus'), 262, 39);
    ctx.drawImage(SPR.canvas('gem', 1, { X: '#ff77a8', x: '#d9578a' }), 280, 39 + (Math.floor(t * 2) % 2));
    rect('#e8d5c4', 292, 36, 10, 12); rect('#5fb4ff', 293, 37, 8, 7); rect('#4ea84a', 293, 42, 8, 2);

    // escritorio con ordenador
    rect('#a0683e', 150, 70, 76, 4);
    rect('#7a4a2e', 150, 74, 76, 2);
    rect('#7a4a2e', 154, 76, 4, 22); rect('#7a4a2e', 218, 76, 4, 22);
    rect('#d8cfc4', 160, 44, 40, 26);
    rect('#b5aca0', 160, 66, 40, 4);
    rect('#10121c', 164, 48, 32, 17);
    if (t > screenManualUntil) screenIdx = Math.floor(t / 4) % SCREENS.length;
    const scr = SCREENS[screenIdx];
    if (scr === 'sunflower') {
      ctx.drawImage(SPR.canvas('sunflower'), 174, 49 + (Math.floor(t * 2) % 2));
    } else if (scr === 'gems') {
      for (let i = 0; i < 3; i++) ctx.drawImage(SPR.canvas('gem', 1, { X: ['#e43b44', '#41a6f6', '#a7f070'][i], x: '#1a1c2c' }), 166 + i * 10, 52 + (Math.floor(t * 4 + i) % 3 === 0 ? -1 : 0));
    } else if (scr === 'nugget') {
      ctx.drawImage(SPR.canvas('nugget'), 176, 53 + Math.round(Math.sin(t * 4) * 2));
    } else {
      ctx.drawImage(SPR.canvas('girl'), 174, 48 + (Math.floor(t * 4) % 2));
      ctx.drawImage(SPR.canvas('snail'), 185 - Math.round((t * 6) % 18), 57);
    }
    rect('rgba(115,239,247,0.08)', 164, 48 + (Math.floor(t * 20) % 17), 32, 1);
    rect('#b5aca0', 174, 70, 12, 2);
    // flexo (s'encén i s'apaga)
    rect('#566c86', 214, 66, 6, 4); rect('#566c86', 216, 54, 2, 12); rect('#ff77a8', 210, 50, 12, 5);
    rect(room.lamp ? '#ffcd75' : '#4a3a5a', 212, 55, 8, 1);
    if (room.lamp) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,205,117,0.10)';
      ctx.beginPath(); ctx.moveTo(211, 56); ctx.lineTo(221, 56); ctx.lineTo(232, 70); ctx.lineTo(200, 70); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // planta gran a terra (floreix quan hi fas clic)
    rect('#c26a3d', 296, 86, 16, 14); rect('#8a4a2a', 296, 86, 16, 2);
    ctx.fillStyle = '#38b764';
    [[300, 70, 4, 16], [306, 66, 4, 20], [292, 74, 6, 4], [308, 72, 7, 4], [298, 66, 5, 4], [304, 60, 5, 6]].forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
    rect('#a7f070', 305, 61, 2, 3); rect('#a7f070', 293, 75, 2, 1);
    if (bloomUntil > t) {
      [[304, 58], [298, 64], [309, 70], [292, 72]].forEach(([x, y], i) => {
        const c = ['#ff77a8', '#ffcd75', '#ff9ec4', '#f4f4f4'][i];
        rect(c, x, y, 3, 1); rect(c, x + 1, y - 1, 1, 3); rect('#ffcd75', x + 1, y, 1, 1);
      });
    }

    // catifa amb en Magí i l'Oreo
    ctx.fillStyle = '#c75b8a';
    for (let y = -8; y <= 8; y++) {
      const w = Math.round(46 * Math.sqrt(1 - (y * y) / 81));
      ctx.fillRect(110 - w, 106 + y, w * 2, 1);
    }
    ctx.fillStyle = '#ff9ec4';
    for (let y = -5; y <= 5; y += 5) { const w = Math.round(34 * Math.sqrt(1 - (y * y) / 49)); ctx.fillRect(110 - w, 106 + y, w * 2, 1); }
    drawCats(t);

    // nit: enfosquir i llums càlides
    if (phase !== 'day') {
      ctx.fillStyle = phase === 'night' ? 'rgba(12,10,40,0.45)' : 'rgba(80,30,60,0.18)';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (room.lamp) {
        const lamp = ctx.createRadialGradient(216, 60, 2, 216, 60, 46);
        lamp.addColorStop(0, 'rgba(255,205,117,0.35)'); lamp.addColorStop(1, 'rgba(255,205,117,0)');
        ctx.fillStyle = lamp; ctx.fillRect(170, 14, 92, 92);
      }
      const scrG = ctx.createRadialGradient(180, 56, 2, 180, 56, 30);
      scrG.addColorStop(0, 'rgba(115,239,247,0.18)'); scrG.addColorStop(1, 'rgba(115,239,247,0)');
      ctx.fillStyle = scrG; ctx.fillRect(150, 26, 60, 60);
      ctx.restore();
    }

    // garlanda de llums (4 modes)
    const mode = LIGHT_MODES[room.lights % LIGHT_MODES.length];
    for (let x = 0; x < W; x++) {
      const y = 5 + Math.round(Math.sin((x % 64) / 64 * Math.PI) * 4);
      rect('#2a1c30', x, y, 1, 1);
      if (x % 16 === 8) {
        const cols = mode === 'rosa' ? ['#ff77a8', '#ff9ec4', '#ffb3d1', '#ff77a8'] : mode === 'daurat' ? ['#ffcd75', '#fff3c4', '#e8a33c', '#ffcd75'] : ['#ff77a8', '#ffcd75', '#73eff7', '#a7f070'];
        const on = mode !== 'apagat' && (mode === 'multi' ? (Math.floor(t * 2) + x / 16) % 4 !== 0 : Math.sin(t * 2 + x / 16) > -0.6);
        const c = cols[(x / 16 | 0) % 4];
        rect(on ? c : '#3a2c52', x - 1, y + 1, 3, 3);
        if (on) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = PX.hexA(c, phase === 'day' ? 0.12 : 0.3);
          ctx.fillRect(x - 4, y - 2, 9, 9);
          ctx.restore();
        }
      }
    }
  }

  /* ---------- Habitació interactiva ---------- */
  const fx = $('#room-fx');
  let letterApi = null;

  function bubble(x, y, text) {
    if (!fx) return;
    const b = document.createElement('div');
    b.className = 'room-bubble';
    b.textContent = text;
    b.style.left = (x / W) * 100 + '%';
    b.style.top = (y / H) * 100 + '%';
    fx.appendChild(b);
    b.addEventListener('animationend', () => b.remove());
  }
  const saveRoom = () => PX.store.set('cr_room', room);

  function meow(cat) {
    const f = cat.meow;
    PX.sfx.tone(f, 0.12, 'triangle', 0.14, 0, 1.35);
    PX.sfx.tone(f * 1.3, 0.32, 'triangle', 0.11, 0.1, 0.62);
    for (let k = 0; k < 6; k++) PX.sfx.noise(0.07, 0.04, 0.45 + k * 0.1, 180);
  }

  function petCat(cat) {
    cat.awake = nowT + 4;
    pets[cat.id] = (pets[cat.id] || 0) + 1;
    PX.store.set('cr_pets', pets);
    meow(cat);
    bubble(cat.x + 9, cat.y - 6, PX.pick(cat.lines));
    burst(cat.x + 9, cat.y - 2, 7, ['#ff77a8', '#e43b44', '#ffb3d1'], true);
  }

  const REGIONS = [
    ...CATS.map((cat) => ({
      x: cat.x - 2, y: cat.y - 6, w: 22, h: 25,
      tip: () => `<div class="tt-title">${cat.name}</div><div class="tt-line">Fes-li moixaines!</div><div class="tt-sub">Moixaines: ${pets[cat.id] || 0}</div>`,
      act: () => petCat(cat),
    })),
    {
      x: 158, y: 42, w: 44, h: 30,
      tip: () => '<div class="tt-title">L\'ordinador</div><div class="tt-line">Canvia de joc a la pantalla</div>',
      act: () => {
        screenIdx = (screenIdx + 1) % SCREENS.length;
        screenManualUntil = nowT + 10;
        PX.sfx.seq([660, 990], 0.05, 'square', 0.1);
        const card = $$('#games .card')[screenIdx];
        if (card) {
          card.classList.remove('pulse');
          void card.offsetWidth;
          card.classList.add('pulse');
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      },
    },
    {
      x: 108, y: 22, w: 34, h: 30,
      tip: () => '<div class="tt-title">El quadre del cor</div><div class="tt-line">Torna a llegir la teva carta</div>',
      act: () => { if (letterApi) letterApi.open(); },
    },
    {
      x: 206, y: 48, w: 18, h: 24,
      tip: () => `<div class="tt-title">El flexo</div><div class="tt-line">${room.lamp ? 'Apaga\'l' : 'Encén-lo'}</div>`,
      act: () => { room.lamp = !room.lamp; saveRoom(); PX.sfx.tone(room.lamp ? 1200 : 500, 0.04, 'square', 0.1); },
    },
    {
      x: 21, y: 15, w: 70, h: 56,
      tip: () => `<div class="tt-title">La finestra</div><div class="tt-line">${dayPhase() === 'night' ? 'Demana un desig!' : 'Mira qui passa…'}</div>`,
      act: () => {
        if (dayPhase() === 'night') { shooting = nowT; PX.sfx.seq([1568, 2093, 2637], 0.06, 'triangle', 0.08); }
        else { bird = nowT; PX.sfx.tone(2400, 0.06, 'sine', 0.06, 0, 1.3); PX.sfx.tone(2700, 0.06, 'sine', 0.05, 0.1, 1.25); }
      },
    },
    {
      x: 0, y: 0, w: W, h: 13,
      tip: () => `<div class="tt-title">Les llumetes</div><div class="tt-line">Ara: ${LIGHT_MODES[room.lights % LIGHT_MODES.length]} · fes clic per canviar</div>`,
      act: () => { room.lights = (room.lights + 1) % LIGHT_MODES.length; saveRoom(); PX.sfx.tone(880 + room.lights * 110, 0.05, 'square', 0.1); },
    },
    {
      x: 288, y: 56, w: 28, h: 46,
      tip: () => '<div class="tt-title">La planta</div><div class="tt-line">Fes-la florir</div>',
      act: () => { bloomUntil = nowT + 6; burst(304, 66, 10, ['#ff77a8', '#ffcd75', '#a7f070'], false); PX.sfx.seq([784, 988, 1175], 0.05, 'triangle', 0.1); },
    },
    {
      x: 277, y: 36, w: 13, h: 13,
      tip: () => '<div class="tt-title">Una gemma</div><div class="tt-line">Brilla molt…</div>',
      act: () => { burst(283, 42, 12, ['#ffffff', '#ff77a8', '#ffd1e6'], false); PX.sfx.seq([1319, 1760], 0.05, 'triangle', 0.08); },
    },
  ];

  function regionAt(e) {
    const r = cvs.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    return REGIONS.find((g) => x >= g.x && x < g.x + g.w && y >= g.y && y < g.y + g.h) || null;
  }
  let hoverRegion = null;
  cvs.addEventListener('mousemove', (e) => {
    const g = regionAt(e);
    if (g === hoverRegion) return;
    hoverRegion = g;
    cvs.style.cursor = g ? 'pointer' : 'default';
    if (g) UI.showTip(g.tip); else UI.hideTip();
  });
  cvs.addEventListener('mouseleave', () => { hoverRegion = null; UI.hideTip(); });
  cvs.addEventListener('click', (e) => {
    const g = regionAt(e);
    if (!g) return;
    PX.sfx.init();
    g.act();
    UI.refreshTip();
  });

  /* ---------- Bucle ---------- */
  let lastMs = performance.now();
  function loop(ms) {
    const t = ms / 1000;
    const dt = Math.min(0.1, (ms - lastMs) / 1000);
    lastMs = ms;
    nowT = t;
    if (t > nextNap) {
      const cat = PX.pick(CATS);
      if (cat.awake < t) cat.awake = t + 2.5;
      nextNap = t + 25 + Math.random() * 25;
    }
    draw(t);
    drawSparks(dt);
    for (const th of thumbs) th.draw(th.g, t);
    requestAnimationFrame(loop);
  }

  function applySound() {
    $('#btn-sound').textContent = 'SO: ' + (PX.sfx.isEnabled() ? 'SÍ' : 'NO');
  }
  $('#btn-sound').addEventListener('click', () => { PX.sfx.setEnabled(!PX.sfx.isEnabled()); applySound(); });
  applySound();

  /* ---------- Carta de benvinguda ---------- */
  function setupLetter() {
    const back = $('#letter');
    const env = $('#envelope');
    const card = $('#letter-card');
    const hearts = $('#hearts');
    const paper = { w: '#fff3e6', g: '#ffb3d1' };
    const HEART = SPR.url('heart', 4);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rain = 0;

    $('#envelope-img').src = SPR.url('envelope', 12, paper);
    $('#letter-heart').src = SPR.url('heart', 8);
    $('#btn-letter-img').src = SPR.url('envelope', 1, paper);

    // cada lletra de «t'estimooo mooogoolloon» fa onades
    const love = $('#letter-love');
    love.innerHTML = [...love.textContent].map((ch, i) =>
      ch === ' ' ? ' ' : `<span style="animation-delay:${(i * 0.07).toFixed(2)}s">${ch}</span>`).join('') +
      ` <span style="animation-delay:1.7s">&#9829;</span>`;

    function heart(burst) {
      if (reduced) return;
      const h = document.createElement('img');
      h.src = HEART;
      h.alt = '';
      h.className = 'float-heart';
      h.style.left = (burst ? 30 + Math.random() * 40 : Math.random() * 100) + '%';
      h.style.setProperty('--dx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px');
      h.style.setProperty('--s', (0.6 + Math.random() * 0.9).toFixed(2));
      h.style.animationDuration = (burst ? 2.2 + Math.random() * 1.5 : 5 + Math.random() * 4) + 's';
      hearts.appendChild(h);
      h.addEventListener('animationend', () => h.remove());
    }

    function open() {
      card.classList.add('hidden');
      env.classList.remove('hidden', 'opening');
      back.classList.remove('hidden');
      clearInterval(rain);
      rain = setInterval(() => heart(false), 700);
      env.focus();
    }
    function read() {
      env.classList.add('opening');
      PX.sfx.init();
      PX.sfx.seq([659, 784, 880, 1047, 880, 1047, 1319], 0.12, 'triangle', 0.16, 0.35);
      for (let k = 0; k < 26; k++) setTimeout(() => heart(true), k * 45);
      setTimeout(() => {
        env.classList.add('hidden');
        card.classList.remove('hidden');
        $('#letter-close').focus();
      }, 380);
      clearInterval(rain);
      rain = setInterval(() => heart(false), 450);
    }
    function close() {
      back.classList.add('hidden');
      clearInterval(rain);
      hearts.innerHTML = '';
      try { sessionStorage.setItem('cr_letter_seen', '1'); } catch (e) { /* sense emmagatzematge */ }
      PX.sfx.tone(1047, 0.08, 'triangle', 0.12);
    }

    env.addEventListener('click', read);
    $('#letter-close').addEventListener('click', close);
    $('#btn-letter').addEventListener('click', open);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !back.classList.contains('hidden') && !card.classList.contains('hidden')) close();
    });

    // Surt un cop per visita: no torna a sortir quan tornes d'un joc
    let seen = false;
    try { seen = sessionStorage.getItem('cr_letter_seen') === '1'; } catch (e) { seen = false; }
    if (!seen) open();
    return { open };
  }

  $('#favicon').href = SPR.url('heart', 3);
  renderCards();
  $('#btn-sync').addEventListener('click', () => { PX.sfx.tone(880, 0.05, 'square', 0.08); Sync.open(); });
  Sync.checkLink();
  window.addEventListener('hashchange', Sync.checkLink);
  letterApi = setupLetter();
  requestAnimationFrame(loop);
})();
