'use strict';
/* =========================================================
   CHARLOTE'S ROOM · portada con la habitación animada
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);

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
    const scr = Math.floor(t / 3) % 3;
    if (scr === 0) {
      ctx.drawImage(SPR.canvas('sunflower'), 174, 49 + (Math.floor(t * 2) % 2));
    } else if (scr === 1) {
      for (let i = 0; i < 3; i++) ctx.drawImage(SPR.canvas('gem', 1, { X: ['#e43b44', '#41a6f6', '#a7f070'][i], x: '#1a1c2c' }), 166 + i * 10, 52 + (Math.floor(t * 4 + i) % 3 === 0 ? -1 : 0));
    } else {
      ctx.drawImage(SPR.canvas('nugget'), 176, 53 + Math.round(Math.sin(t * 4) * 2));
    }
    rect('rgba(115,239,247,0.08)', 164, 48 + (Math.floor(t * 20) % 17), 32, 1);
    rect('#b5aca0', 174, 70, 12, 2);
    // flexo
    rect('#566c86', 214, 66, 6, 4); rect('#566c86', 216, 54, 2, 12); rect('#ff77a8', 210, 50, 12, 5);
    rect('#ffcd75', 212, 55, 8, 1);

    // planta grande en el suelo
    rect('#c26a3d', 296, 86, 16, 14); rect('#8a4a2a', 296, 86, 16, 2);
    ctx.fillStyle = '#38b764';
    [[300, 70, 4, 16], [306, 66, 4, 20], [292, 74, 6, 4], [308, 72, 7, 4], [298, 66, 5, 4], [304, 60, 5, 6]].forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
    rect('#a7f070', 305, 61, 2, 3); rect('#a7f070', 293, 75, 2, 1);

    // alfombra y gato
    ctx.fillStyle = '#c75b8a';
    for (let y = -8; y <= 8; y++) {
      const w = Math.round(46 * Math.sqrt(1 - (y * y) / 81));
      ctx.fillRect(110 - w, 106 + y, w * 2, 1);
    }
    ctx.fillStyle = '#ff9ec4';
    for (let y = -5; y <= 5; y += 5) { const w = Math.round(34 * Math.sqrt(1 - (y * y) / 49)); ctx.fillRect(110 - w, 106 + y, w * 2, 1); }
    const breath = Math.floor(t / 1.4) % 2;
    ctx.drawImage(SPR.canvas('cat'), 98, 96 - breath);
    // zzz
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.5 + i / 3) % 1);
      const zx = 104 + Math.round(p * 10), zy = 92 - Math.round(p * 18);
      ctx.globalAlpha = 1 - p;
      rect('#f4f4f4', zx, zy, 3, 1); rect('#f4f4f4', zx + 1, zy + 1, 1, 1); rect('#f4f4f4', zx, zy + 2, 3, 1);
    }
    ctx.globalAlpha = 1;

    // noche: oscurecer y luces cálidas
    if (phase !== 'day') {
      ctx.fillStyle = phase === 'night' ? 'rgba(12,10,40,0.45)' : 'rgba(80,30,60,0.18)';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lamp = ctx.createRadialGradient(216, 60, 2, 216, 60, 46);
      lamp.addColorStop(0, 'rgba(255,205,117,0.35)'); lamp.addColorStop(1, 'rgba(255,205,117,0)');
      ctx.fillStyle = lamp; ctx.fillRect(170, 14, 92, 92);
      const scrG = ctx.createRadialGradient(180, 56, 2, 180, 56, 30);
      scrG.addColorStop(0, 'rgba(115,239,247,0.18)'); scrG.addColorStop(1, 'rgba(115,239,247,0)');
      ctx.fillStyle = scrG; ctx.fillRect(150, 26, 60, 60);
      ctx.restore();
    }

    // guirnalda de luces
    for (let x = 0; x < W; x++) {
      const y = 5 + Math.round(Math.sin((x % 64) / 64 * Math.PI) * 4);
      rect('#2a1c30', x, y, 1, 1);
      if (x % 16 === 8) {
        const cols = ['#ff77a8', '#ffcd75', '#73eff7', '#a7f070'];
        const on = (Math.floor(t * 2) + x / 16) % 4 !== 0;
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

  /* ---------- Bucle ---------- */
  function loop(ms) {
    const t = ms / 1000;
    draw(t);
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
  }

  $('#favicon').href = SPR.url('heart', 3);
  renderCards();
  $('#btn-sync').addEventListener('click', () => { PX.sfx.tone(880, 0.05, 'square', 0.08); Sync.open(); });
  Sync.checkLink();
  window.addEventListener('hashchange', Sync.checkLink);
  setupLetter();
  requestAnimationFrame(loop);
})();
