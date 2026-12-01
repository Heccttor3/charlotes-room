'use strict';
/* =========================================================
   COFRE DE GEMAS · puzzle de juntar 3
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const sfx = PX.sfx;
  const fmt = PX.fmt;
  const SAVE_KEY = 'gemas_save_v1';

  const N = 8, CELL = 20, OX = 8, OY = 8, W = 176, H = 176, GS = 14, PAD = 3;
  const SPEED = 240;

  /* ---------- Gemas: cada una con forma y color propios ---------- */
  const GEMS = [
    { name: 'Robí', pl: 'robins', shape: 'square', L: '#ff9a9a', X: '#e43b44', x: '#9a1f2e' },
    { name: 'Safir', pl: 'safirs', shape: 'diamond', L: '#9ad0ff', X: '#3b8ef0', x: '#1f3f9a' },
    { name: 'Maragda', pl: 'maragdes', shape: 'octagon', L: '#c8f59a', X: '#38b764', x: '#1e6f50' },
    { name: 'Topazi', pl: 'topazis', shape: 'triangle', L: '#fff3c4', X: '#ffcd75', x: '#c98a2a' },
    { name: 'Ametista', pl: 'ametistes', shape: 'circle', L: '#e0c8ff', X: '#9a6ee0', x: '#5a3d9a' },
    { name: 'Quars rosa', pl: 'quars rosa', shape: 'heart', L: '#ffd1e6', X: '#ff77a8', x: '#c13e78' },
  ];
  const RAINBOW = 6;
  const RAINBOW_SP = 'rainbow';

  const SPR = PX.atlas({
    square: [
      '..kkkkkkkkkk..',
      '.kLLLLLLLLLLk.',
      'kLwLLLLLLLLXxk',
      'kLLXXXXXXXXXxk',
      'kLLXLXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLXxxxxxxxxxxk',
      '.kxxxxxxxxxxk.',
      '..kkkkkkkkkk..',
    ],
    diamond: [
      '......kk......',
      '.....kLLk.....',
      '....kLwLXk....',
      '...kLLLXXXk...',
      '..kLLLXXXXXk..',
      '.kLLLXXXXXXXk.',
      'kLLLXXXXXXXXxk',
      'kLLXXXXXXXXxxk',
      '.kXXXXXXXXxxk.',
      '..kXXXXXXxxk..',
      '...kXXXXxxk...',
      '....kXXxxk....',
      '.....kxxk.....',
      '......kk......',
    ],
    octagon: [
      '...kkkkkkkk...',
      '..kLLLLLLLXk..',
      '.kLwLLLLLLXxk.',
      'kLLXXXXXXXXXxk',
      'kLLXLLLLLLXXxk',
      'kLLXLXXXXXXXxk',
      'kLLXLXXXXXXXxk',
      'kLLXLXXXXXXXxk',
      'kLLXLXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLXxxxxxxxxxxk',
      '.kXxxxxxxxxxk.',
      '..kxxxxxxxxk..',
      '...kkkkkkkk...',
    ],
    triangle: [
      '......kk......',
      '.....kLLk.....',
      '.....kLXk.....',
      '....kLwXXk....',
      '....kLLXXk....',
      '...kLLXXXXk...',
      '...kLXXXXXk...',
      '..kLLXXXXXxk..',
      '..kLXXXXXXxk..',
      '.kLLXXXXXXXxk.',
      '.kLXXXXXXXxxk.',
      'kLXXXXXXXXxxxk',
      'kxxxxxxxxxxxxk',
      '.kkkkkkkkkkkk.',
    ],
    circle: [
      '....kkkkkk....',
      '..kkLLLLLLkk..',
      '.kLLwLLLLLXXk.',
      '.kLwLLLLLXXXk.',
      'kLLLLXXXXXXXxk',
      'kLLLXXXXXXXXxk',
      'kLLXXXXXXXXXxk',
      'kLLXXXXXXXXxxk',
      'kLXXXXXXXXXxxk',
      'kXXXXXXXXXxxxk',
      '.kXXXXXXXxxxk.',
      '.kxXXXXxxxxxk.',
      '..kkxxxxxxkk..',
      '....kkkkkk....',
    ],
    heart: [
      '..kkk....kkk..',
      '.kLLLk..kLLXk.',
      'kLwLLLkkLLXXxk',
      'kLLLLLLLLXXXxk',
      'kLLLLLXXXXXXxk',
      'kLLLXXXXXXXXxk',
      '.kLXXXXXXXXxk.',
      '..kXXXXXXXxk..',
      '...kXXXXXxk...',
      '....kXXXxk....',
      '.....kXxk.....',
      '......kk......',
    ],
    star: [
      '...yy...',
      '...yy...',
      'yyyyyyyy',
      '.yyyyyy.',
      '..yyyy..',
      '.yy..yy.',
      'yy....yy',
    ],
    lock: [
      '..kkkk..',
      '.k....k.',
      '.k....k.',
      'kkkkkkkk',
      'kGGGGGGk',
      'kGGkkGGk',
      'kGGGGGGk',
      'kkkkkkkk',
    ],
  });
  const gemOver = (t) => ({ L: GEMS[t].L, X: GEMS[t].X, x: GEMS[t].x });
  const gemCanvas = (t) => SPR.canvas(GEMS[t].shape, 1, gemOver(t));
  const gemURL = (t, s = 3) => SPR.url(GEMS[t].shape, s, gemOver(t));
  const STAR = SPR.url('star', 3);

  /* ---------- Guardado ---------- */
  let saveData = PX.store.get(SAVE_KEY, null) || { unlocked: 1, stars: {}, best: {} };
  const persist = () => PX.store.set(SAVE_KEY, saveData);

  /* ---------- Niveles ---------- */
  function levelCfg(n) {
    const colors = n <= 4 ? 5 : 6;
    const moves = 20 + Math.floor(n / 6);
    const kind = n % 3 === 0 ? 'collect2' : n % 3 === 2 ? 'collect' : 'score';
    const cfg = { n, colors, moves, kind, goals: [] };
    if (kind === 'score') {
      cfg.target = 1000 + n * 350;
      cfg.stars = [cfg.target, Math.round(cfg.target * 1.35), Math.round(cfg.target * 1.7)];
    } else {
      const R = PX.mulberry(n * 97 + 13);
      const t1 = (R() * colors) | 0;
      if (kind === 'collect') cfg.goals = [{ t: t1, n: 9 + Math.floor(n / 2) }];
      else {
        const t2 = (t1 + 1 + ((R() * (colors - 1)) | 0)) % colors;
        cfg.goals = [{ t: t1, n: 7 + Math.floor(n / 3) }, { t: t2, n: 7 + Math.floor(n / 3) }];
        cfg.moves += 3;
      }
      cfg.stars = [0, 1800 + n * 250, 3000 + n * 350];
    }
    return cfg;
  }

  /* ---------- Estado de la partida ---------- */
  const cvs = $('#board');
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  let grid = [], dying = [], parts = [], beams = [];
  let L = null;
  let busy = false, sel = null, drag = null, hint = null, idleSince = performance.now(), time = 0;
  let nextId = 1;

  const pos = (r, c) => ({ x: OX + c * CELL + PAD, y: OY + r * CELL + PAD });
  const inb = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const newGem = (t, sp = null) => ({ id: nextId++, t, sp, x: 0, y: 0, flash: 0 });
  const randType = () => (Math.random() * L.cfg.colors) | 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

  function fillBoard() {
    for (let tries = 0; tries < 50; tries++) {
      grid = [];
      for (let r = 0; r < N; r++) {
        const row = [];
        for (let c = 0; c < N; c++) {
          let t;
          do { t = randType(); } while (
            (c >= 2 && row[c - 1].t === t && row[c - 2].t === t) ||
            (r >= 2 && grid[r - 1][c].t === t && grid[r - 2][c].t === t)
          );
          const g = newGem(t);
          const p = pos(r, c);
          g.x = p.x;
          g.y = p.y - H - (N - r) * 6;
          row.push(g);
        }
        grid.push(row);
      }
      if (hasMoves()) return;
    }
  }

  function findRuns() {
    const runs = [];
    for (let r = 0; r < N; r++) {
      let c = 0;
      while (c < N) {
        const g = grid[r][c];
        if (!g || g.t === RAINBOW) { c++; continue; }
        let e = c + 1;
        while (e < N && grid[r][e] && grid[r][e].t === g.t) e++;
        if (e - c >= 3) runs.push({ dir: 'h', t: g.t, cells: Array.from({ length: e - c }, (_, k) => ({ r, c: c + k })) });
        c = e;
      }
    }
    for (let c = 0; c < N; c++) {
      let r = 0;
      while (r < N) {
        const g = grid[r][c];
        if (!g || g.t === RAINBOW) { r++; continue; }
        let e = r + 1;
        while (e < N && grid[e][c] && grid[e][c].t === g.t) e++;
        if (e - r >= 3) runs.push({ dir: 'v', t: g.t, cells: Array.from({ length: e - r }, (_, k) => ({ r: r + k, c })) });
        r = e;
      }
    }
    return runs;
  }

  function swapData(a, b) {
    const t = grid[a.r][a.c];
    grid[a.r][a.c] = grid[b.r][b.c];
    grid[b.r][b.c] = t;
  }

  function findMove() {
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const a = { r, c }, b = { r: r + dr, c: c + dc };
          if (!inb(b.r, b.c)) continue;
          if (grid[a.r][a.c].t === RAINBOW || grid[b.r][b.c].t === RAINBOW) return [a, b];
          swapData(a, b);
          const ok = findRuns().length > 0;
          swapData(a, b);
          if (ok) return [a, b];
        }
      }
    }
    return null;
  }
  const hasMoves = () => !!findMove();

  /* ---------- Efectos visuales ---------- */
  function spawn(x, y, vx, vy, life, col, s = 1, g = 0) {
    if (parts.length > 500) parts.shift();
    parts.push({ x, y, vx, vy, life, max: life, col, s, g });
  }
  function burst(g, n = 7) {
    const cx = g.x + GS / 2, cy = g.y + GS / 2;
    const cols = g.t === RAINBOW ? GEMS.map((x) => x.X) : [GEMS[g.t].L, GEMS[g.t].X, '#ffffff'];
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 70;
      spawn(cx, cy, Math.cos(a) * v, Math.sin(a) * v, 0.4 + Math.random() * 0.3, PX.pick(cols), Math.random() < 0.3 ? 2 : 1, 80);
    }
  }
  function floatText(x, y, text, cls = '') {
    const f = document.createElement('div');
    f.className = 'float ' + cls;
    f.textContent = text;
    f.style.left = (x / W) * 100 + '%';
    f.style.top = (y / H) * 100 + '%';
    $('#fx').appendChild(f);
    f.addEventListener('animationend', () => f.remove());
  }

  const SND = {
    select() { sfx.tone(660, 0.04, 'square', 0.08); },
    swap() { sfx.tone(440, 0.05, 'triangle', 0.12, 0, 1.4); },
    bad() { sfx.tone(220, 0.08, 'square', 0.1); sfx.tone(180, 0.1, 'square', 0.1, 0.08); },
    match(cascade) {
      const base = 523 * Math.pow(1.122, Math.min(cascade - 1, 10));
      sfx.tone(base, 0.08, 'square', 0.14);
      sfx.tone(base * 1.5, 0.1, 'square', 0.1, 0.05);
    },
    special() { sfx.noise(0.25, 0.2, 0, 2000); sfx.tone(880, 0.2, 'sawtooth', 0.08, 0, 0.3); },
    create() { sfx.seq([784, 1047, 1319], 0.05, 'triangle', 0.14); },
    win() { sfx.seq([523, 659, 784, 1047, 784, 1047, 1319], 0.1, 'square', 0.15, 0.3); },
    lose() { sfx.seq([392, 349, 311, 262], 0.15, 'triangle', 0.18, 0.3); },
    tick() { sfx.tone(1200 + Math.random() * 400, 0.04, 'square', 0.07); },
  };

  /* ---------- Resolución de jugadas ---------- */
  function settled() {
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const g = grid[r][c];
        if (!g) continue;
        const p = pos(r, c);
        if (Math.abs(g.x - p.x) > 0.3 || Math.abs(g.y - p.y) > 0.3) return false;
      }
    }
    return true;
  }
  async function waitSettle() { while (!settled()) await nextFrame(); }

  function pivotOf(run, pivots) {
    for (const p of pivots) if (p && run.cells.some((c) => c.r === p.r && c.c === p.c)) return { r: p.r, c: p.c };
    const m = run.cells[Math.floor(run.cells.length / 2)];
    return { r: m.r, c: m.c };
  }

  function presentColor() {
    const counts = {};
    for (const row of grid) for (const g of row) if (g && g.t !== RAINBOW) counts[g.t] = (counts[g.t] || 0) + 1;
    const keys = Object.keys(counts);
    return keys.length ? +PX.pick(keys) : 0;
  }

  async function clearCells(clear, cascade, creates) {
    const queue = [...clear];
    const done = new Set();
    let specials = 0;
    while (queue.length) {
      const k = queue.shift();
      const r = (k / N) | 0, c = k % N;
      const g = grid[r][c];
      if (!g || !g.sp || done.has(g.id)) continue;
      done.add(g.id);
      specials++;
      const extra = [];
      if (g.sp === 'h') { for (let cc = 0; cc < N; cc++) extra.push(r * N + cc); beams.push({ dir: 'h', i: r, life: 0.3 }); }
      else if (g.sp === 'v') { for (let rr = 0; rr < N; rr++) extra.push(rr * N + c); beams.push({ dir: 'v', i: c, life: 0.3 }); }
      else if (g.sp === 'bomb') {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (inb(r + dr, c + dc)) extra.push((r + dr) * N + c + dc);
        beams.push({ dir: 'b', r, c, life: 0.35 });
      } else if (g.sp === 'rainbow') {
        const t = presentColor();
        for (let rr = 0; rr < N; rr++) for (let cc = 0; cc < N; cc++) if (grid[rr][cc] && grid[rr][cc].t === t) extra.push(rr * N + cc);
      }
      for (const e of extra) if (!clear.has(e)) { clear.add(e); queue.push(e); }
    }
    if (specials) SND.special();

    let n = 0, sx = 0, sy = 0;
    for (const k of clear) {
      const r = (k / N) | 0, c = k % N;
      const g = grid[r][c];
      if (!g) continue;
      n++;
      sx += g.x; sy += g.y;
      if (g.t !== RAINBOW) L.collected[g.t] = (L.collected[g.t] || 0) + 1;
      dying.push({ ...g, life: 0.22, max: 0.22 });
      burst(g);
      grid[r][c] = null;
    }
    const pts = n * 20 * cascade + specials * 50 + creates.reduce((a, cr) => a + (cr.sp === RAINBOW_SP ? 200 : cr.sp === 'bomb' ? 120 : 60), 0);
    L.score += pts;
    if (n) floatText(sx / n + GS / 2, sy / n + GS / 2, '+' + pts, cascade >= 3 ? 'combo' : '');
    if (cascade >= 2) {
      const words = ['', '', 'Combo!', 'Genial!', 'Increïble!', 'Brillant!', 'Espectacular!'];
      floatText(W / 2, H / 2 - 10, words[Math.min(cascade, words.length - 1)] + ` x${cascade}`, 'combo');
    }
    SND.match(cascade);
    for (const cr of creates) {
      const g = newGem(cr.t, cr.sp);
      const p = pos(cr.r, cr.c);
      g.x = p.x; g.y = p.y; g.flash = 0.5;
      grid[cr.r][cr.c] = g;
    }
    if (creates.length) SND.create();
    updatePanel();
    await sleep(170);
  }

  function gravity() {
    for (let c = 0; c < N; c++) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r--) {
        if (grid[r][c]) {
          if (r !== write) { grid[write][c] = grid[r][c]; grid[r][c] = null; }
          write--;
        }
      }
      const missing = write + 1;
      for (let r = write; r >= 0; r--) {
        const g = newGem(randType());
        const p = pos(r, c);
        g.x = p.x;
        g.y = p.y - missing * CELL - 6;
        grid[r][c] = g;
      }
    }
  }

  async function resolve(pivots) {
    let cascade = 0;
    for (;;) {
      const runs = findRuns();
      if (!runs.length) break;
      cascade++;
      const clear = new Set();
      const creates = [];
      const used = new Set();
      for (const run of runs) {
        if (run.cells.length >= 5) { creates.push({ ...pivotOf(run, pivots), t: RAINBOW, sp: RAINBOW_SP }); used.add(run); }
      }
      const byCell = new Map();
      runs.forEach((run) => run.cells.forEach(({ r, c }) => {
        const k = r * N + c;
        if (!byCell.has(k)) byCell.set(k, []);
        byCell.get(k).push(run);
      }));
      for (const [k, rs] of byCell) {
        if (rs.length >= 2 && !rs.some((x) => used.has(x))) {
          creates.push({ r: (k / N) | 0, c: k % N, t: rs[0].t, sp: 'bomb' });
          rs.forEach((x) => used.add(x));
        }
      }
      for (const run of runs) {
        if (run.cells.length === 4 && !used.has(run)) { creates.push({ ...pivotOf(run, pivots), t: run.t, sp: run.dir }); used.add(run); }
      }
      runs.forEach((run) => run.cells.forEach(({ r, c }) => clear.add(r * N + c)));
      await clearCells(clear, cascade, creates);
      pivots = [];
      gravity();
      await waitSettle();
    }
    if (!hasMoves()) await reshuffle();
  }

  async function reshuffle() {
    floatText(W / 2, H / 2, 'Barrejant!', 'big');
    await sleep(400);
    const keep = [];
    for (const row of grid) for (const g of row) keep.push(g);
    for (let tries = 0; tries < 60; tries++) {
      keep.sort(() => Math.random() - 0.5);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) grid[r][c] = keep[r * N + c];
      if (!findRuns().length && hasMoves()) break;
      if (tries === 59) for (const g of keep) if (g.t !== RAINBOW) g.t = randType();
    }
    await waitSettle();
  }

  async function rainbowSwap(a, b) {
    const ga = grid[a.r][a.c], gb = grid[b.r][b.c];
    const clear = new Set();
    if (ga.t === RAINBOW && gb.t === RAINBOW) {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) clear.add(r * N + c);
      ga.sp = null; gb.sp = null;
    } else {
      const rb = ga.t === RAINBOW ? ga : gb;
      const other = ga.t === RAINBOW ? gb : ga;
      rb.sp = null;
      clear.add((ga === rb ? a.r : b.r) * N + (ga === rb ? a.c : b.c));
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const g = grid[r][c];
          if (g && g.t === other.t) {
            if (other.sp && other.sp !== RAINBOW_SP && g !== other) g.sp = other.sp === 'bomb' ? 'bomb' : (Math.random() < 0.5 ? 'h' : 'v');
            clear.add(r * N + c);
          }
        }
      }
    }
    floatText(W / 2, H / 2, 'Arc de Sant Martí!', 'big');
    await clearCells(clear, 1, []);
    gravity();
    await waitSettle();
    await resolve([]);
  }

  async function trySwap(a, b) {
    if (busy || !L || L.over) return;
    busy = true;
    hint = null;
    sel = null;
    SND.swap();
    swapData(a, b);
    await waitSettle();
    const ga = grid[a.r][a.c], gb = grid[b.r][b.c];
    if (ga.t === RAINBOW || gb.t === RAINBOW) {
      L.moves--;
      updatePanel();
      await rainbowSwap(a, b);
      await endMove();
      return;
    }
    if (!findRuns().length) {
      SND.bad();
      swapData(a, b);
      await waitSettle();
      busy = false;
      idleSince = performance.now();
      return;
    }
    L.moves--;
    updatePanel();
    await resolve([a, b]);
    await endMove();
  }

  /* ---------- Objetivos y final ---------- */
  function goalDone() {
    if (L.cfg.kind === 'score') return L.score >= L.cfg.target;
    return L.cfg.goals.every((g) => (L.collected[g.t] || 0) >= g.n);
  }
  function starsNow() {
    if (!goalDone()) return 0;
    return 1 + (L.score >= L.cfg.stars[1] ? 1 : 0) + (L.score >= L.cfg.stars[2] ? 1 : 0);
  }

  async function endMove() {
    updatePanel();
    if (goalDone()) {
      L.over = true;
      if (L.moves > 0) floatText(W / 2, H / 2, 'Bonus de moviments!', 'combo');
      while (L.moves > 0) {
        L.moves--;
        L.score += 300;
        const r = (Math.random() * N) | 0, c = (Math.random() * N) | 0;
        if (grid[r][c]) burst(grid[r][c], 12);
        SND.tick();
        updatePanel();
        await sleep(130);
      }
      const stars = starsNow();
      const n = L.cfg.n;
      saveData.stars[n] = Math.max(saveData.stars[n] || 0, stars);
      saveData.best[n] = Math.max(saveData.best[n] || 0, L.score);
      saveData.unlocked = Math.max(saveData.unlocked, n + 1);
      persist();
      SND.win();
      await sleep(300);
      const cheers = ['Molt bé, Mi niñaa!', 'Ets una crack, Charlote!', 'Genial, My Darliing!'];
      UI.modal(`Nivell ${n} superat!`, `
        <div class="result-stars">${[1, 2, 3].map((k) => `<img src="${STAR}" class="${k <= stars ? '' : 'off'}" alt="">`).join('')}</div>
        <p style="text-align:center">${PX.pick(cheers)}</p>
        <p style="text-align:center">Punts: <b>${fmt(L.score)}</b>${saveData.best[n] === L.score ? ' · Nou rècord!' : ''}</p>`, [
        { text: 'Nivells', onClick: showMap },
        { text: 'Repeteix', onClick: () => startLevel(n) },
        { text: 'Següent', cls: 'pink', onClick: () => startLevel(n + 1) },
      ]);
    } else if (L.moves <= 0) {
      L.over = true;
      SND.lose();
      await sleep(250);
      UI.modal('Sense moviments!', `<p style="text-align:center">T'has quedat molt a prop. Ho tornes a provar?</p>`, [
        { text: 'Nivells', onClick: showMap },
        { text: 'Torna-hi', cls: 'pink', onClick: () => startLevel(L.cfg.n) },
      ]);
    }
    busy = false;
    idleSince = performance.now();
  }

  /* ---------- Interfaz ---------- */
  function updatePanel() {
    if (!L) return;
    UI.setText($('#lvl-n'), L.cfg.n);
    UI.setText($('#moves'), Math.max(0, L.moves));
    $('.moves').classList.toggle('low', L.moves <= 5 && !L.over);
    UI.setText($('#score'), fmt(L.score));
    let goal = '';
    if (L.cfg.kind === 'score') goal = `<div class="goal-item${L.score >= L.cfg.target ? ' ok' : ''}">Aconsegueix <b>${fmt(L.cfg.target)}</b> punts</div>`;
    else {
      goal = L.cfg.goals.map((g) => {
        const left = Math.max(0, g.n - (L.collected[g.t] || 0));
        return `<div class="goal-item${left === 0 ? ' ok' : ''}"><img src="${gemURL(g.t, 3)}" alt="">${left === 0 ? 'OK' : 'x' + left}</div>`;
      }).join('');
    }
    UI.setHTML($('#goal'), goal);
    const max = L.cfg.stars[2] * 1.05;
    $('#starfill').style.width = Math.min(100, (L.score / max) * 100) + '%';
    $('#m2').style.left = (L.cfg.stars[1] / max) * 100 + '%';
    $('#m3').style.left = (L.cfg.stars[2] / max) * 100 + '%';
    const st = starsNow();
    UI.setHTML($('#star-row'), [1, 2, 3].map((k) => `<img src="${STAR}" class="${k <= st ? '' : 'off'}" alt="">`).join(''));
  }

  function totalStars() { return Object.values(saveData.stars).reduce((a, b) => a + b, 0); }
  function renderTotal() {
    $('#total-stars').innerHTML = `<img src="${STAR}" alt="">${totalStars()}`;
  }

  function showMap() {
    L = null;
    UI.closeModal();
    $('#play').classList.add('hidden');
    $('#map').classList.remove('hidden');
    const box = $('#levels');
    box.innerHTML = '';
    const shown = Math.max(30, saveData.unlocked + 5);
    for (let n = 1; n <= shown; n++) {
      const b = document.createElement('button');
      const locked = n > saveData.unlocked;
      const st = saveData.stars[n] || 0;
      b.className = 'lvl-btn' + (locked ? ' locked' : st ? ' done' : n === saveData.unlocked ? ' next' : '');
      b.innerHTML = locked
        ? `<img src="${SPR.url('lock', 3)}" alt="" style="width:24px;height:24px">`
        : `${n}<span class="stars">${[1, 2, 3].map((k) => `<img src="${STAR}" class="${k <= st ? '' : 'off'}" alt="">`).join('')}</span>`;
      if (!locked) {
        b.addEventListener('click', () => startLevel(n));
        b.addEventListener('mouseenter', () => sfx.tone(880, 0.03, 'square', 0.06));
      }
      box.appendChild(b);
    }
    renderTotal();
  }

  function startLevel(n) {
    UI.closeModal();
    const cfg = levelCfg(n);
    L = { cfg, moves: cfg.moves, score: 0, collected: {}, over: false };
    dying = []; parts = []; beams = [];
    sel = null; hint = null; busy = false;
    $('#fx').innerHTML = '';
    $('#map').classList.add('hidden');
    $('#play').classList.remove('hidden');
    fillBoard();
    updatePanel();
    fitBoard();
    renderTotal();
    idleSince = performance.now();
    const goalText = cfg.kind === 'score'
      ? `Aconsegueix ${fmt(cfg.target)} punts`
      : 'Recull ' + cfg.goals.map((g) => `${g.n} ${GEMS[g.t].pl}`).join(' i ');
    floatText(W / 2, H / 2, `Nivell ${n}`, 'big');
    UI.toast(gemURL(cfg.goals[0] ? cfg.goals[0].t : 5, 3), `Nivell ${n}`, `${goalText} en ${cfg.moves} moviments.`);
  }

  /* ---------- Entrada ---------- */
  function cellAt(e) {
    const r = cvs.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    const c = Math.floor((x - OX) / CELL), rr = Math.floor((y - OY) / CELL);
    return inb(rr, c) ? { r: rr, c } : null;
  }
  const adjacent = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;

  cvs.addEventListener('pointerdown', (e) => {
    if (!L || busy || L.over || e.button !== 0) return;
    const cell = cellAt(e);
    if (!cell) return;
    idleSince = performance.now();
    if (sel && adjacent(sel, cell)) { const a = sel; sel = null; trySwap(a, cell); return; }
    sel = (sel && sel.r === cell.r && sel.c === cell.c) ? null : cell;
    if (sel) SND.select();
    drag = { cell, x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || busy) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    const th = cvs.getBoundingClientRect().width / N * 0.35;
    if (Math.abs(dx) < th && Math.abs(dy) < th) return;
    const a = drag.cell;
    const b = Math.abs(dx) > Math.abs(dy) ? { r: a.r, c: a.c + Math.sign(dx) } : { r: a.r + Math.sign(dy), c: a.c };
    drag = null;
    if (inb(b.r, b.c)) { sel = null; trySwap(a, b); }
  });
  window.addEventListener('pointerup', () => { drag = null; });

  /* ---------- Dibujo ---------- */
  function drawRainbow(x, y) {
    const cx = 6.5, cy = 6.5;
    for (let py = 0; py < GS; py++) {
      for (let px = 0; px < GS; px++) {
        const d = Math.hypot(px - cx, py - cy);
        if (d > 6.8) continue;
        let col;
        if (d > 6) col = '#1a1c2c';
        else if (d < 2) col = '#ffffff';
        else {
          const a = (Math.atan2(py - cy, px - cx) + Math.PI + time * 3) / (Math.PI * 2);
          col = GEMS[Math.floor(a * 6) % 6].X;
        }
        ctx.fillStyle = col;
        ctx.fillRect(x + px, y + py, 1, 1);
      }
    }
  }

  function drawGem(g, scale = 1) {
    const x = Math.round(g.x), y = Math.round(g.y);
    if (scale !== 1) {
      const s = GS * scale;
      if (g.t === RAINBOW) { ctx.globalAlpha = scale; drawRainbow(x, y); ctx.globalAlpha = 1; return; }
      ctx.drawImage(gemCanvas(g.t), x + (GS - s) / 2, y + (GS - s) / 2, s, s);
      return;
    }
    if (g.t === RAINBOW) drawRainbow(x, y);
    else ctx.drawImage(gemCanvas(g.t), x, y);
    if (g.sp === 'h' || g.sp === 'v') {
      ctx.fillStyle = `rgba(255,255,255,${0.65 + 0.3 * Math.sin(time * 8)})`;
      if (g.sp === 'h') { ctx.fillRect(x + 1, y + 4, GS - 2, 1); ctx.fillRect(x + 1, y + 9, GS - 2, 1); }
      else { ctx.fillRect(x + 4, y + 1, 1, GS - 2); ctx.fillRect(x + 9, y + 1, 1, GS - 2); }
    } else if (g.sp === 'bomb') {
      const a = 0.5 + 0.4 * Math.sin(time * 6);
      ctx.strokeStyle = `rgba(255,243,196,${a})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 1.5, y - 1.5, GS + 3, GS + 3);
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(x + 6, y + 6, 2, 2);
    }
    if (g.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${g.flash})`;
      ctx.fillRect(x, y, GS, GS);
    }
  }

  function update(dt) {
    time += dt;
    for (const row of grid) {
      for (let c = 0; c < row.length; c++) {
        const g = row[c];
        if (!g) continue;
        if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 1.5);
      }
    }
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < N; c++) {
        const g = grid[r][c];
        if (!g) continue;
        const p = pos(r, c);
        const dx = p.x - g.x, dy = p.y - g.y;
        const d = Math.hypot(dx, dy);
        const step = SPEED * dt * (dy > CELL ? 1.4 : 1);
        if (d <= step) { g.x = p.x; g.y = p.y; } else { g.x += (dx / d) * step; g.y += (dy / d) * step; }
      }
    }
    for (let i = dying.length - 1; i >= 0; i--) { dying[i].life -= dt; if (dying[i].life <= 0) dying.splice(i, 1); }
    for (let i = beams.length - 1; i >= 0; i--) { beams[i].life -= dt; if (beams[i].life <= 0) beams.splice(i, 1); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    if (L && !busy && !L.over && !hint && performance.now() - idleSince > 6000) hint = findMove();
  }

  function draw() {
    ctx.fillStyle = '#2b1a3a';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5d275d';
    ctx.fillRect(OX - 3, OY - 3, N * CELL + 6, N * CELL + 6);
    ctx.fillStyle = '#1a1028';
    ctx.fillRect(OX - 1, OY - 1, N * CELL + 2, N * CELL + 2);
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        ctx.fillStyle = (r + c) % 2 ? '#3a2850' : '#33224a';
        ctx.fillRect(OX + c * CELL, OY + r * CELL, CELL, CELL);
      }
    }
    if (!grid.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(OX, OY, N * CELL, N * CELL);
    ctx.clip();

    if (sel) {
      ctx.fillStyle = `rgba(255,243,196,${0.25 + 0.15 * Math.sin(time * 8)})`;
      ctx.fillRect(OX + sel.c * CELL, OY + sel.r * CELL, CELL, CELL);
    }
    if (hint) {
      ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(time * 6)})`;
      ctx.lineWidth = 1;
      for (const h of hint) ctx.strokeRect(OX + h.c * CELL + 0.5, OY + h.r * CELL + 0.5, CELL - 1, CELL - 1);
    }
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const g = grid[r][c];
        if (!g) continue;
        const bob = sel && sel.r === r && sel.c === c ? Math.round(Math.sin(time * 10)) : 0;
        if (bob) { g.y += bob; drawGem(g); g.y -= bob; } else drawGem(g);
      }
    }
    for (const d of dying) drawGem(d, d.life / d.max);
    for (const b of beams) {
      ctx.fillStyle = `rgba(255,255,255,${b.life / 0.3})`;
      if (b.dir === 'h') ctx.fillRect(OX, OY + b.i * CELL + 7, N * CELL, 6);
      else if (b.dir === 'v') ctx.fillRect(OX + b.i * CELL + 7, OY, 6, N * CELL);
      else {
        ctx.fillStyle = `rgba(255,205,117,${b.life / 0.35 * 0.6})`;
        ctx.fillRect(OX + (b.c - 1) * CELL, OY + (b.r - 1) * CELL, CELL * 3, CELL * 3);
      }
    }
    ctx.restore();
    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.5);
      ctx.fillStyle = p.col;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    ctx.globalAlpha = 1;
  }

  let last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function fitBoard() {
    const h = $('#board-holder');
    const s = Math.max(1, Math.min((h.clientWidth - 12) / W, (h.clientHeight - 12) / H));
    const k = s >= 2 ? Math.floor(s * 2) / 2 : s;
    $('#board-wrap').style.width = Math.floor(W * k) + 'px';
    $('#board-wrap').style.height = Math.floor(H * k) + 'px';
  }

  /* ---------- Arranque ---------- */
  function applySound() { $('#btn-sound').textContent = 'SO: ' + (sfx.isEnabled() ? 'SÍ' : 'NO'); }
  $('#btn-sound').addEventListener('click', () => { sfx.setEnabled(!sfx.isEnabled()); applySound(); });
  $('#btn-map').addEventListener('click', () => { if (!busy) showMap(); });
  $('#btn-retry').addEventListener('click', () => { if (!busy && L) startLevel(L.cfg.n); });
  new ResizeObserver(fitBoard).observe($('#board-holder'));

  $('#logo').src = gemURL(5, 2);
  $('#favicon').href = gemURL(5, 2);
  // iconos de ayuda de especiales
  const helpIcon = (draw) => {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    draw(g);
    return c.toDataURL();
  };
  $('#ic-line').src = helpIcon((g) => { g.drawImage(gemCanvas(1), 1, 1); g.fillStyle = '#fff'; g.fillRect(2, 5, 12, 1); g.fillRect(2, 10, 12, 1); });
  $('#ic-bomb').src = helpIcon((g) => { g.drawImage(gemCanvas(0), 1, 1); g.strokeStyle = '#fff3c4'; g.strokeRect(0.5, 0.5, 15, 15); g.fillStyle = '#fff3c4'; g.fillRect(7, 7, 2, 2); });
  $('#ic-rain').src = helpIcon((g) => {
    for (let py = 0; py < 14; py++) for (let px = 0; px < 14; px++) {
      const d = Math.hypot(px - 6.5, py - 6.5);
      if (d > 6.8) continue;
      g.fillStyle = d > 6 ? '#1a1c2c' : d < 2 ? '#fff' : GEMS[Math.floor(((Math.atan2(py - 6.5, px - 6.5) + Math.PI) / (Math.PI * 2)) * 6) % 6].X;
      g.fillRect(px + 1, py + 1, 1, 1);
    }
  });

  applySound();
  showMap();
  requestAnimationFrame(loop);

  // Ayuda para pruebas: abre el juego con ?debug para poder jugar movimientos desde la consola
  if (location.search.includes('debug')) {
    window.__gemas = { findMove, trySwap, state: () => L, isBusy: () => busy };
  }
})();
