'use strict';
/* =========================================================
   NIT DE PLAGUES · roguelite d'onades
   Mou-te amb WASD, les eines ataquen soles i cal aguantar
   10 minuts fins que surti el sol.
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const sfx = PX.sfx;
  const fmt = PX.fmt;
  const SAVE_KEY = 'oleadas_save_v1';
  const W = 320, H = 180, RUN_TIME = 600, TILE = 32;

  /* ---------- Sprites ---------- */
  const SPR = PX.atlas({
    girl: [
      '...yyyyyy...', '..yYyyyyYy..', '.yyyyyyyyyy.', '...HHHHHH...',
      '..HHffffHH..', '..HfkffkfH..', '..HffffffH..', '..HHfmmfHH..',
      '...eeeeee...', '..feleelef..', '..feeeeeef..', '...eeeeee...',
      '...tt..tt...', '...tt..tt...', '...HH..HH...', '..HHH..HHH..',
    ],
    girl2: [
      '...yyyyyy...', '..yYyyyyYy..', '.yyyyyyyyyy.', '...HHHHHH...',
      '..HHffffHH..', '..HfkffkfH..', '..HffffffH..', '..HHfmmfHH..',
      '...eeeeee...', '..feleelef..', '..feeeeeef..', '...eeeeee...',
      '....tttt....', '...tt..tt...', '..HH....HH..', '.HHH....HHH.',
    ],
    aphid: ['.l...l.', '..lll..', '.lelel.', 'leeeeel', '.eeeee.', '.e.e.e.'],
    snail: ['....hhhh..', '...hzzzzh.', '...hzhhzh.', 'g..hzzhzh.', 'gg.hhzzh..', 'ggggggggg.', '.gggggggg.'],
    beetle: ['..k....k..', '...kddk...', '..dVVVVd..', '.dVvVVvVd.', '.dVVVVVVd.', '.dVvVVvVd.', '..dVVVVd..', '.k.k..k.k.'],
    wasp: ['...ww.ww...', '..wwwwwww..', '.kykykyk...', 'kykykykyyk.', '.kykykyyykk', '..k.k.kk...'],
    wasp2: ['...........', '..ww.ww....', '.kykykyk...', 'kykykykyyk.', '.kykykyyykk', '..k.k.kk...'],
    mole: [
      '.......HHHHHH.......',
      '.....HHhhhhhhHH.....',
      '....HhhhhhhhhhhH....',
      '...HhhkhhhhhhkhhH...',
      '...HhhhhhhhhhhhhH...',
      '..HhhhhhhmmhhhhhhH..',
      '..HhhhhhmmmmhhhhhH..',
      '.fHhhhhhhmmhhhhhhHf.',
      'ffHhhhhhhhhhhhhhhHff',
      'fffHhhhhhhhhhhhhHfff',
      '.f.HhhhhhhhhhhhhH.f.',
      '....HhhhhhhhhhhH....',
      '.....HHhhhhhhHH.....',
      '.......HHHHHH.......',
    ],
    can: ['....GGGG......', '...G....G.....', '..cccccccc..c.', '.ccaccccccccc.', '.cacccccccbc..', '.ccccccccbb...', '.cccccccbb....', '..bbbbbbb.....'],
    scissors: ['kk......kk', 'kgk....kgk', '.kgk..kgk.', '..kgkkgk..', '...kggk...', '...kggk...', '..rr..rr..', '.r..r.r..r', '.r..r.r..r', '..rr...rr.'],
    seed: ['..hh..', '.hzzh.', 'hzzzzh', 'hzyzzh', 'hzzzzh', '.hzzh.', '..hh..'],
    bee: ['..ww.ww..', '..wwwww..', '.kyykyyk.', 'kyykyykyk', '.kyykyyk.', '..k...k..'],
    lavender: ['..v...v...', '.vVv.vVv.v', '..v.v.v.vV', '..e..v..v.', '..e..e.e..', '...e.e.e..', '...eeeee..', '....eee...'],
    boots: ['..yyy....', '..yYy....', '..yYy....', '..yYy....', '..yYyyyy.', '..yyyyyyy', '.kkkkkkkk'],
    glove: ['....l.l.l...', '....lelel...', '..l.lelel...', '..lelelel...', '..lelllll...', '..llllllll..', '...lllllll..', '...elllll...', '....eeeee...', '....ttttt...'],
    bag: ['...hhhhhh...', '..h.zzzz.h..', '..hzzzzzzh..', '..zzzzzzzz..', '..zzeleezz..', '..zzleelzz..', '..zzeeeezz..', '..hzzzzzzh..', '...hhhhhh...'],
    pot: ['...e.e....', '..elele...', '...eee....', '....e.....', '.ssssssss.', '..shhhhs..', '..shhhhs..', '...hhhh...'],
    magnet: ['kkk....kkk', 'kwk....kwk', 'krk....krk', 'krk....krk', 'krrk..krrk', '.krrkkrrk.', '..krrrrk..', '...kkkk...'],
    hat: ['....yyyy....', '...yYyyYy...', '...rrrrrr...', 'yyyyyyyyyyyy', '.YyyyyyyyyY.'],
    tea: ['..g..g....', '...g..g...', '.wwwwwwww.', '.wyyyyyyww', '.wyyyyyyw.w', '.wyyyyyyww', '..wwwwww..'],
    book: ['.rrrrrrrr.', 'rwwwwwwwwr', 'rweeewwwwr', 'rwwwwwwwwr', 'rweeeewwwr', 'rwwwwwwwwr', 'rrrrrrrrrr'],
    apple: ['...h...', '...hl..', '.RR.RR.', 'RwRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..'],
    chest: ['.hhhhhhhhhh.', 'hzzzzzzzzzzh', 'hhhhhhhhhhhh', 'hzzzzyyzzzzh', 'hzzzzyyzzzzh', 'hzzzzzzzzzzh', 'hhhhhhhhhhhh'],
    petal: ['..m.m..', '.mimim.', 'mmiyimm', '.miiim.', '..m.m..'],
    heart: ['.RR.RR.', 'RwRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
    dice: ['kkkkkkkk', 'kwwwwwwk', 'kwkwwwwk', 'kwwwkwwk', 'kwwwwkwk', 'kwwwwwwk', 'kkkkkkkk'],
  });
  const PETAL = SPR.url('petal', 3);

  /* ---------- Dígits petits per als números de dany ---------- */
  const DIGITS = {
    0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'],
    3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'],
    6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'],
    9: ['111', '101', '111', '001', '111'],
  };

  /* ---------- Armes, passives, enemics ---------- */
  const WEAPONS = {
    regadora: {
      name: 'Regadora', icon: 'can', first: 'Dispara gotes d\'aigua al bitxo més proper.',
      params: (l) => ({ cd: 0.9 - 0.08 * (l - 1), dmg: 10 + 4 * (l - 1), n: [1, 2, 2, 3, 3][l - 1], pierce: [0, 0, 1, 1, 2][l - 1] }),
    },
    tisores: {
      name: 'Tisores de podar', icon: 'scissors', first: 'Unes tisores giren al teu voltant i tallen els bitxos.',
      params: (l) => ({ n: [2, 2, 3, 4, 5][l - 1], dmg: 7 + 3 * (l - 1), radius: 26 + 3 * (l - 1), speed: 3.2 + 0.3 * l }),
    },
    llavors: {
      name: 'Llavors explosives', icon: 'seed', first: 'Llances llavors que esclaten i fan mal al voltant.',
      params: (l) => ({ cd: 2.4 - 0.2 * (l - 1), n: [1, 2, 2, 3, 4][l - 1], dmg: 22 + 8 * (l - 1), radius: 20 + 3 * (l - 1) }),
    },
    abelles: {
      name: 'Abelles amigues', icon: 'bee', first: 'Abelles que persegueixen els bitxos i els piquen.',
      params: (l) => ({ cd: 3 - 0.3 * (l - 1), n: [1, 2, 2, 3, 4][l - 1], dmg: 9 + 3 * (l - 1) }),
    },
    espigol: {
      name: 'Aura d\'espígol', icon: 'lavender', first: 'Una aroma d\'espígol fa mal i alenteix els bitxos propers.',
      params: (l) => ({ radius: 26 + 5 * (l - 1), dmg: 3 + 2 * (l - 1), slow: 0.3 + 0.05 * (l - 1) }),
    },
  };
  const PARAM_LABEL = { cd: 'Recàrrega', dmg: 'Dany', n: 'Quantitat', pierce: 'Travessa', radius: 'Radi', speed: 'Velocitat', slow: 'Alentiment' };

  const PASSIVES = {
    botes: { name: 'Botes d\'aigua', icon: 'boots', desc: '+10% de velocitat.' },
    guants: { name: 'Guants de jardinera', icon: 'glove', desc: 'Les eines ataquen un 8% més ràpid.' },
    adob: { name: 'Adob màgic', icon: 'bag', desc: '+12% de dany.' },
    test: { name: 'Test gran', icon: 'pot', desc: '+20 de vida màxima i et cura.' },
    imant: { name: 'Imant de llavors', icon: 'magnet', desc: '+35% de radi per recollir llavors.' },
    barret: { name: 'Barret de palla', icon: 'hat', desc: 'Reps 1 punt de dany menys per cop.' },
    camamilla: { name: 'Te de camamilla', icon: 'tea', desc: 'Recuperes 0,3 de vida per segon.' },
    llibre: { name: 'Llibre de jardineria', icon: 'book', desc: '+12% d\'experiència.' },
  };

  const ENEMY = {
    pugo: { name: 'Pugó', spr: 'aphid', hp: 6, speed: 40, dmg: 5, xp: 1, r: 4, face: 0, goo: '#a7f070' },
    cargol: { name: 'Cargol', spr: 'snail', hp: 22, speed: 17, dmg: 8, xp: 2, r: 5, face: -1, goo: '#d9a066' },
    escarabat: { name: 'Escarabat', spr: 'beetle', hp: 40, speed: 30, dmg: 10, xp: 4, r: 5, face: 0, goo: '#b58ae6' },
    vespa: { name: 'Vespa', spr: 'wasp', hp: 16, speed: 62, dmg: 7, xp: 3, r: 5, face: 1, goo: '#ffcd75', erratic: true },
    talp: { name: 'Talp Rondinaire', spr: 'mole', hp: 900, speed: 24, dmg: 20, xp: 80, r: 10, face: 0, goo: '#8a5a34', boss: true },
    reina: { name: 'Reina Vespa', spr: 'wasp', scale: 2, hp: 1600, speed: 40, dmg: 22, xp: 150, r: 10, face: 1, goo: '#ffcd75', boss: true },
  };
  const BOSSES = [[300, 'talp'], [540, 'reina']];

  const META = [
    { id: 'vida', name: 'Cor fort', icon: 'heart', desc: '+10% de vida màxima' },
    { id: 'forca', name: 'Eines esmolades', icon: 'scissors', desc: '+6% de dany' },
    { id: 'vel', name: 'Botes lleugeres', icon: 'boots', desc: '+5% de velocitat' },
    { id: 'imant', name: 'Butxaques grans', icon: 'magnet', desc: '+15% de radi per recollir' },
    { id: 'canvi', name: 'Dau de la sort', icon: 'dice', desc: '+1 canvi d\'opcions per partida' },
  ];
  const metaCost = (l) => 15 + l * l * 12;

  /* ---------- Desat ---------- */
  let meta = PX.store.get(SAVE_KEY, null);
  if (!meta || typeof meta !== 'object') meta = {};
  meta = Object.assign({ petals: 0, up: {}, best: 0, kills: 0, runs: 0, wins: 0 }, meta);
  meta.up = Object.assign({ vida: 0, forca: 0, vel: 0, imant: 0, canvi: 0 }, meta.up || {});
  const persist = () => PX.store.set(SAVE_KEY, meta);

  /* ---------- Estat ---------- */
  const cvs = $('#game');
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const dark = document.createElement('canvas');
  dark.width = W; dark.height = H;
  const dctx = dark.getContext('2d');
  let G = null, S = null;
  const keys = new Set();
  let titleT = 0;

  function recalc() {
    const P = G.passives, M = meta.up;
    const lv = (id) => P[id] || 0;
    S = {
      maxHp: Math.round(100 * (1 + 0.1 * M.vida) + 20 * lv('test')),
      speed: 62 * (1 + 0.05 * M.vel) * Math.pow(1.1, lv('botes')),
      dmgMult: (1 + 0.06 * M.forca) * Math.pow(1.12, lv('adob')),
      cdMult: Math.pow(0.92, lv('guants')),
      pickup: 30 * (1 + 0.15 * M.imant) * Math.pow(1.35, lv('imant')),
      armor: lv('barret'),
      regen: 0.3 * lv('camamilla'),
      xpMult: Math.pow(1.12, lv('llibre')),
    };
  }

  function newRun() {
    G = {
      t: 0, over: false, paused: false, choosing: false, pending: 0,
      p: { x: 0, y: 0, hp: 0, inv: 0, face: 1, moving: false, anim: 0 },
      weapons: { regadora: 1 }, passives: {}, cd: {},
      enemies: [], projs: [], gems: [], items: [], parts: [], nums: [], blasts: [],
      kills: 0, level: 1, xp: 0, spawnAcc: 0, swarmAt: 60, bossDone: {}, boss: null,
      rerolls: meta.up.canvi, shake: 0, orbit: 0, auraT: 0, streak: 0, streakT: 0,
    };
    recalc();
    G.p.hp = S.maxHp;
    show('hud');
    hide('title'); hide('end'); hide('meta'); hide('levelup'); hide('pause');
    renderSlots();
  }

  const show = (id) => $('#' + id).classList.remove('hidden');
  const hide = (id) => $('#' + id).classList.add('hidden');

  /* ---------- Sons ---------- */
  const last = {};
  const limit = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
  const SND = {
    shoot() { if (limit('s', 90)) sfx.tone(900, 0.05, 'sine', 0.04, 0, 0.6); },
    hit() { if (limit('h', 60)) sfx.noise(0.03, 0.05, 0, 3000); },
    kill() { if (limit('k', 45)) sfx.tone(320 + Math.random() * 80, 0.06, 'square', 0.06, 0, 0.5); },
    gem() { if (limit('g', 35)) sfx.tone(1000 + Math.min(G.streak, 30) * 35, 0.05, 'sine', 0.05); },
    hurt() { sfx.noise(0.15, 0.2, 0, 1200); sfx.tone(150, 0.15, 'sawtooth', 0.1, 0, 0.6); },
    level() { sfx.seq([523, 659, 784, 1047], 0.07, 'square', 0.14); },
    boom() { if (limit('b', 80)) sfx.noise(0.2, 0.12, 0, 700); },
    boss() { sfx.seq([110, 98, 87], 0.2, 'sawtooth', 0.15, 0.4); sfx.noise(0.8, 0.15, 0, 300); },
    pick() { sfx.seq([784, 1047], 0.05, 'triangle', 0.12); },
    win() { sfx.seq([523, 659, 784, 1047, 1319, 1568], 0.12, 'square', 0.15, 0.35); },
    lose() { sfx.seq([392, 330, 262, 196], 0.18, 'triangle', 0.18, 0.35); },
    click() { sfx.tone(880, 0.04, 'square', 0.07); },
  };

  /* ---------- Utilitats ---------- */
  const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  function nearest(x, y, maxD = 1e9) {
    let best = null, bd = maxD * maxD;
    for (const e of G.enemies) {
      if (e.dead) continue;
      const d = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  function spawnPart(x, y, vx, vy, life, col, s = 1, g = 0) {
    if (G.parts.length > 400) G.parts.shift();
    G.parts.push({ x, y, vx, vy, life, max: life, col, s, g });
  }

  /* ---------- Enemics ---------- */
  function spawnPos(extra = 0) {
    const a = Math.random() * Math.PI * 2, d = 205 + extra + Math.random() * 30;
    return { x: G.p.x + Math.cos(a) * d, y: G.p.y + Math.sin(a) * d * 0.72 };
  }
  function spawnEnemy(type, pos) {
    const T = ENEMY[type];
    const scale = T.boss ? 1 + G.t / 200 : 1 + G.t / 150;
    const p = pos || spawnPos(T.boss ? 20 : 0);
    const e = {
      type, x: p.x, y: p.y, hp: T.hp * scale, maxHp: T.hp * scale,
      speed: T.speed * (0.88 + Math.random() * 0.24), dmg: T.dmg, r: T.r, xp: T.xp,
      kx: 0, ky: 0, flash: 0, wob: Math.random() * 6, hitT: {}, boss: !!T.boss, summonT: 2.5,
    };
    G.enemies.push(e);
    return e;
  }
  function pickType(t) {
    const r = Math.random();
    if (t > 210 && r < 0.18) return 'vespa';
    if (t > 120 && r < 0.42) return 'escarabat';
    if (t > 30 && r < 0.68) return 'cargol';
    return 'pugo';
  }
  function spawnLogic(dt) {
    const t = G.t;
    G.spawnAcc += (1.1 + t * 0.02) * dt;
    while (G.spawnAcc >= 1) {
      G.spawnAcc -= 1;
      if (G.enemies.length < 240) spawnEnemy(pickType(t));
    }
    if (t >= G.swarmAt) {
      G.swarmAt += 60;
      const n = 14 + Math.floor(t / 30);
      const type = t > 240 ? 'vespa' : 'pugo';
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        spawnEnemy(type, { x: G.p.x + Math.cos(a) * 190, y: G.p.y + Math.sin(a) * 130 });
      }
      UI.toast(SPR.url('aphid', 4), 'Un eixam!', 'Molts bitxos alhora. Compte!');
    }
    for (const [bt, type] of BOSSES) {
      if (t >= bt && !G.bossDone[bt]) {
        G.bossDone[bt] = true;
        G.boss = spawnEnemy(type);
        SND.boss();
        G.shake = 4;
        UI.toast(SPR.url(ENEMY[type].spr, 2), 'Arriba un cap!', ENEMY[type].name);
      }
    }
  }

  function hurt(d) {
    if (G.p.inv > 0) return;
    const dmg = Math.max(1, d - S.armor);
    G.p.hp -= dmg;
    G.p.inv = 0.7;
    G.shake = 3;
    SND.hurt();
    if (G.p.hp <= 0) { G.p.hp = 0; endRun(false); }
  }

  function damage(e, amount, kx = 0, ky = 0) {
    if (e.dead) return;
    amount *= S.dmgMult;
    e.hp -= amount;
    e.flash = 0.1;
    if (!e.boss) { e.kx += kx; e.ky += ky; }
    if (G.nums.length < 60) G.nums.push({ x: e.x, y: e.y - e.r - 3, v: Math.max(1, Math.round(amount)), life: 0.6 });
    if (e.hp <= 0) kill(e); else SND.hit();
  }

  function kill(e) {
    e.dead = true;
    G.kills++;
    const T = ENEMY[e.type];
    for (let k = 0; k < (e.boss ? 30 : 6); k++) {
      const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 50;
      spawnPart(e.x, e.y, Math.cos(a) * v, Math.sin(a) * v, 0.35 + Math.random() * 0.3, PX.pick([T.goo, '#f4f4f4']), Math.random() < 0.3 ? 2 : 1, 60);
    }
    if (e.boss) {
      G.items.push({ kind: 'chest', x: e.x, y: e.y });
      for (let k = 0; k < 12; k++) G.gems.push({ x: e.x + (Math.random() - 0.5) * 30, y: e.y + (Math.random() - 0.5) * 30, v: 20 });
      if (G.boss === e) G.boss = null;
      G.shake = 5;
      SND.boom();
    } else {
      G.gems.push({ x: e.x, y: e.y, v: e.xp });
      if (Math.random() < 0.012) G.items.push({ kind: 'apple', x: e.x, y: e.y });
    }
    SND.kill();
  }

  /* ---------- Armes ---------- */
  function fire(id, P) {
    const p = G.p;
    if (id === 'regadora') {
      const tgt = nearest(p.x, p.y, 200);
      if (!tgt) return false;
      const base = Math.atan2(tgt.y - p.y, tgt.x - p.x);
      for (let k = 0; k < P.n; k++) {
        const a = base + (k - (P.n - 1) / 2) * 0.2;
        G.projs.push({ kind: 'drop', x: p.x, y: p.y - 4, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, dmg: P.dmg, pierce: P.pierce, life: 1.2, hit: new Set() });
      }
      SND.shoot();
      return true;
    }
    if (id === 'llavors') {
      for (let k = 0; k < P.n; k++) {
        const tgt = G.enemies.length ? G.enemies[(Math.random() * G.enemies.length) | 0] : null;
        let tx, ty;
        if (tgt && Math.abs(tgt.x - p.x) < 150 && Math.abs(tgt.y - p.y) < 85) { tx = tgt.x; ty = tgt.y; }
        else { const a = Math.random() * Math.PI * 2; tx = p.x + Math.cos(a) * 60; ty = p.y + Math.sin(a) * 40; }
        G.projs.push({ kind: 'seed', x0: p.x, y0: p.y - 6, tx, ty, t: 0, dur: 0.6, x: p.x, y: p.y, dmg: P.dmg, radius: P.radius });
      }
      return true;
    }
    if (id === 'abelles') {
      for (let k = 0; k < P.n; k++) {
        G.projs.push({ kind: 'bee', x: p.x + (Math.random() - 0.5) * 10, y: p.y - 8, vx: (Math.random() - 0.5) * 60, vy: -40, dmg: P.dmg, life: 4.5, hitT: 0 });
      }
      return true;
    }
    return true;
  }

  function updateWeapons(dt) {
    const p = G.p;
    for (const id of Object.keys(G.weapons)) {
      const P = WEAPONS[id].params(G.weapons[id]);
      if (id === 'tisores') {
        G.orbit += P.speed * dt;
        for (let k = 0; k < P.n; k++) {
          const a = G.orbit + (k / P.n) * Math.PI * 2;
          const bx = p.x + Math.cos(a) * P.radius, by = p.y - 4 + Math.sin(a) * P.radius * 0.8;
          for (const e of G.enemies) {
            if (e.dead) continue;
            if ((e.x - bx) ** 2 + (e.y - by) ** 2 > (e.r + 6) ** 2) continue;
            if ((e.hitT.tis || 0) > G.t) continue;
            e.hitT.tis = G.t + 0.4;
            damage(e, P.dmg, Math.cos(a) * 40, Math.sin(a) * 40);
          }
        }
        continue;
      }
      if (id === 'espigol') {
        G.auraT -= dt;
        if (G.auraT <= 0) {
          G.auraT = 0.5;
          for (const e of G.enemies) if (!e.dead && dist2(e, p) < (P.radius + e.r) ** 2) damage(e, P.dmg);
        }
        continue;
      }
      G.cd[id] = (G.cd[id] || 0) - dt;
      if (G.cd[id] <= 0) {
        const ok = fire(id, P);
        G.cd[id] = ok ? P.cd * S.cdMult : 0.2;
      }
    }
  }

  function updateProjs(dt) {
    for (const pr of G.projs) {
      if (pr.kind === 'drop') {
        pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
        for (const e of G.enemies) {
          if (e.dead || pr.hit.has(e)) continue;
          if ((e.x - pr.x) ** 2 + (e.y - pr.y) ** 2 > (e.r + 3) ** 2) continue;
          pr.hit.add(e);
          damage(e, pr.dmg, pr.vx * 0.25, pr.vy * 0.25);
          for (let k = 0; k < 3; k++) spawnPart(pr.x, pr.y, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, 0.25, '#73eff7');
          if (pr.pierce-- <= 0) { pr.life = 0; break; }
        }
      } else if (pr.kind === 'seed') {
        pr.t += dt;
        const k = Math.min(1, pr.t / pr.dur);
        pr.x = pr.x0 + (pr.tx - pr.x0) * k;
        pr.y = pr.y0 + (pr.ty - pr.y0) * k - Math.sin(k * Math.PI) * 22;
        if (k >= 1) {
          pr.life = 0;
          G.blasts.push({ x: pr.tx, y: pr.ty, r: pr.radius, life: 0.3 });
          for (const e of G.enemies) {
            if (!e.dead && (e.x - pr.tx) ** 2 + (e.y - pr.ty) ** 2 < (pr.radius + e.r) ** 2) {
              const a = Math.atan2(e.y - pr.ty, e.x - pr.tx);
              damage(e, pr.dmg, Math.cos(a) * 80, Math.sin(a) * 80);
            }
          }
          for (let j = 0; j < 14; j++) {
            const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60;
            spawnPart(pr.tx, pr.ty, Math.cos(a) * v, Math.sin(a) * v, 0.35, PX.pick(['#ffcd75', '#ef7d57', '#a7f070']), 1, 40);
          }
          SND.boom();
        } else pr.life = 1;
      } else if (pr.kind === 'bee') {
        pr.life -= dt;
        pr.hitT -= dt;
        const tgt = nearest(pr.x, pr.y, 160);
        if (tgt) {
          const a = Math.atan2(tgt.y - pr.y, tgt.x - pr.x);
          pr.vx += Math.cos(a) * 400 * dt; pr.vy += Math.sin(a) * 400 * dt;
        } else { pr.vx += (G.p.x - pr.x) * dt; pr.vy += (G.p.y - 10 - pr.y) * dt; }
        const sp = Math.hypot(pr.vx, pr.vy), max = 115;
        if (sp > max) { pr.vx *= max / sp; pr.vy *= max / sp; }
        pr.x += pr.vx * dt; pr.y += pr.vy * dt;
        if (tgt && pr.hitT <= 0 && (tgt.x - pr.x) ** 2 + (tgt.y - pr.y) ** 2 < (tgt.r + 3) ** 2) {
          damage(tgt, pr.dmg, pr.vx * 0.2, pr.vy * 0.2);
          pr.hitT = 0.35;
          pr.vx = -pr.vx * 0.6; pr.vy = -pr.vy * 0.6;
        }
      }
    }
    G.projs = G.projs.filter((pr) => pr.life > 0);
  }

  /* ---------- Experiència ---------- */
  const xpNeed = (L) => 4 + L * 5;
  function addXP(v) {
    G.xp += v * S.xpMult;
    while (G.xp >= xpNeed(G.level)) {
      G.xp -= xpNeed(G.level);
      G.level++;
      G.pending++;
    }
    if (G.pending > 0 && !G.choosing && !G.over) openLevelUp();
  }

  function buildChoices() {
    const opts = [];
    const wN = Object.keys(G.weapons).length, pN = Object.keys(G.passives).length;
    for (const id of Object.keys(WEAPONS)) {
      const lv = G.weapons[id] || 0;
      if (lv >= 5 || (!lv && wN >= 4)) continue;
      opts.push({ kind: 'w', id, lv, w: lv ? 3 : 2 });
    }
    for (const id of Object.keys(PASSIVES)) {
      const lv = G.passives[id] || 0;
      if (lv >= 5 || (!lv && pN >= 4)) continue;
      opts.push({ kind: 'p', id, lv, w: lv ? 2 : 1.4 });
    }
    const out = [];
    while (out.length < 3 && opts.length) {
      const total = opts.reduce((a, o) => a + o.w, 0);
      let r = Math.random() * total;
      let k = 0;
      while (k < opts.length - 1 && (r -= opts[k].w) > 0) k++;
      out.push(opts.splice(k, 1)[0]);
    }
    if (!out.length) out.push({ kind: 'heal' }, { kind: 'petals' });
    return out;
  }

  function cardHTML(o, idx) {
    if (o.kind === 'heal') return `<button class="card" data-i="${idx}"><img src="${SPR.url('apple', 4)}" alt=""><div class="c-name">Berenar</div><div>Recuperes 40 de vida.</div><kbd>${idx + 1}</kbd></button>`;
    if (o.kind === 'petals') return `<button class="card" data-i="${idx}"><img src="${SPR.url('petal', 5)}" alt=""><div class="c-name">Pètals</div><div>+15 pètals per a millores permanents.</div><kbd>${idx + 1}</kbd></button>`;
    if (o.kind === 'w') {
      const Wd = WEAPONS[o.id];
      let desc = Wd.first;
      if (o.lv) {
        const a = Wd.params(o.lv), b = Wd.params(o.lv + 1);
        desc = Object.keys(b).filter((k) => a[k] !== b[k]).map((k) => {
          const f = (v) => (k === 'cd' ? v.toFixed(2).replace('.', ',') + 's' : k === 'slow' ? Math.round(v * 100) + '%' : k === 'speed' ? v.toFixed(1).replace('.', ',') : Math.round(v));
          return `${PARAM_LABEL[k]}: ${f(a[k])} → <b>${f(b[k])}</b>`;
        }).join('<br>');
      }
      return `<button class="card" data-i="${idx}"><img src="${SPR.url(Wd.icon, 4)}" alt=""><span class="c-tag${o.lv ? ' up' : ''}">${o.lv ? 'NIVELL ' + (o.lv + 1) : 'NOVA EINA'}</span><div class="c-name">${Wd.name}</div><div>${desc}</div><kbd>${idx + 1}</kbd></button>`;
    }
    const Pd = PASSIVES[o.id];
    return `<button class="card" data-i="${idx}"><img src="${SPR.url(Pd.icon, 4)}" alt=""><span class="c-tag passive">${o.lv ? 'NIVELL ' + (o.lv + 1) : 'PASSIVA'}</span><div class="c-name">${Pd.name}</div><div>${Pd.desc}</div><kbd>${idx + 1}</kbd></button>`;
  }

  let currentChoices = [];
  function openLevelUp() {
    G.choosing = true;
    currentChoices = buildChoices();
    $('#cards').innerHTML = currentChoices.map(cardHTML).join('');
    $('#cards').querySelectorAll('.card').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.i)));
    const rr = $('#btn-reroll');
    rr.textContent = `CANVIA LES OPCIONS (${G.rerolls})`;
    rr.disabled = G.rerolls <= 0;
    show('levelup');
    SND.level();
  }
  function choose(i) {
    const o = currentChoices[i];
    if (!o || !G.choosing) return;
    if (o.kind === 'w') G.weapons[o.id] = (G.weapons[o.id] || 0) + 1;
    else if (o.kind === 'p') {
      G.passives[o.id] = (G.passives[o.id] || 0) + 1;
      const before = S.maxHp;
      recalc();
      if (S.maxHp > before) G.p.hp = Math.min(S.maxHp, G.p.hp + (S.maxHp - before) + 20);
    } else if (o.kind === 'heal') G.p.hp = Math.min(S.maxHp, G.p.hp + 40);
    else if (o.kind === 'petals') { meta.petals += 15; persist(); renderPetals(); }
    recalc();
    renderSlots();
    SND.click();
    G.pending--;
    hide('levelup');
    G.choosing = false;
    if (G.pending > 0) setTimeout(() => { if (G && !G.over) openLevelUp(); }, 150);
  }

  /* ---------- Final de partida ---------- */
  function endRun(win) {
    if (G.over) return;
    G.over = true;
    const minutes = Math.floor(G.t / 60);
    const earned = win ? Math.floor(G.kills / 8) + 60 + G.level * 2 : Math.floor(G.kills / 10) + minutes * 4;
    meta.petals += earned;
    meta.best = Math.max(meta.best, Math.floor(G.t));
    meta.kills += G.kills;
    meta.runs++;
    if (win) meta.wins++;
    persist();
    renderPetals();
    hide('levelup');
    hide('pause');
    if (win) SND.win(); else SND.lose();
    $('#end-title').textContent = win ? 'Ja surt el sol!' : 'Els bitxos han guanyat aquesta nit…';
    $('#end-body').innerHTML = `
      <p style="text-align:center">${win ? 'Has defensat el jardí tota la nit. Quina valentia!' : 'No passa res: amb les millores, la propera nit aniràs més lluny.'}</p>
      <div class="end-stats">
        <span>Temps aguantat</span><span>${PX.fmtTime(G.t)}</span>
        <span>Bitxos derrotats</span><span>${fmt(G.kills)}</span>
        <span>Nivell</span><span>${G.level}</span>
        <span>Pètals guanyats</span><span>+${earned}</span>
      </div>`;
    setTimeout(() => show('end'), win ? 600 : 900);
  }

  /* ---------- Bucle ---------- */
  function update(dt) {
    if (!G || G.over || G.paused || G.choosing) return;
    G.t += dt;
    if (G.t >= RUN_TIME) { endRun(true); return; }
    const p = G.p;

    let dx = 0, dy = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) dx--;
    if (keys.has('KeyD') || keys.has('ArrowRight')) dx++;
    if (keys.has('KeyW') || keys.has('ArrowUp')) dy--;
    if (keys.has('KeyS') || keys.has('ArrowDown')) dy++;
    const len = Math.hypot(dx, dy);
    p.moving = len > 0;
    if (len) { p.x += (dx / len) * S.speed * dt; p.y += (dy / len) * S.speed * dt; if (dx) p.face = Math.sign(dx); p.anim += dt; }
    p.inv -= dt;
    if (S.regen) p.hp = Math.min(S.maxHp, p.hp + S.regen * dt);

    spawnLogic(dt);
    updateWeapons(dt);
    updateProjs(dt);

    const aura = G.weapons.espigol ? WEAPONS.espigol.params(G.weapons.espigol) : null;
    // malla per separar els bitxos
    const cell = 12, grid = new Map();
    for (const e of G.enemies) {
      if (e.dead) continue;
      const k = ((e.x / cell) | 0) + ',' + ((e.y / cell) | 0);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(e);
    }
    for (const e of G.enemies) {
      if (e.dead) continue;
      const T = ENEMY[e.type];
      let a = Math.atan2(p.y - e.y, p.x - e.x);
      if (T.erratic) a += Math.sin(G.t * 4 + e.wob) * 0.9;
      let sp = e.speed;
      if (aura && dist2(e, p) < (aura.radius + e.r) ** 2) sp *= 1 - aura.slow;
      e.x += Math.cos(a) * sp * dt + e.kx * dt;
      e.y += Math.sin(a) * sp * dt + e.ky * dt;
      e.kx *= Math.pow(0.02, dt); e.ky *= Math.pow(0.02, dt);
      e.flash = Math.max(0, e.flash - dt);
      const gx = (e.x / cell) | 0, gy = (e.y / cell) | 0;
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const arr = grid.get((gx + ox) + ',' + (gy + oy));
          if (!arr) continue;
          for (const o of arr) {
            if (o === e) continue;
            const ddx = e.x - o.x, ddy = e.y - o.y, d = Math.hypot(ddx, ddy), min = e.r + o.r - 2;
            if (d > 0 && d < min) { const push = (min - d) * 0.5; e.x += (ddx / d) * push; e.y += (ddy / d) * push; }
          }
        }
      }
      if (dist2(e, p) < (e.r + 5) ** 2) hurt(e.dmg);
      if (e.type === 'reina') {
        e.summonT -= dt;
        if (e.summonT <= 0) { e.summonT = 2.5; for (let k = 0; k < 3; k++) spawnEnemy('vespa', { x: e.x + (Math.random() - 0.5) * 20, y: e.y + (Math.random() - 0.5) * 20 }); }
      }
      if (Math.abs(e.x - p.x) > 400 || Math.abs(e.y - p.y) > 300) {
        if (e.boss) { const sp2 = spawnPos(20); e.x = sp2.x; e.y = sp2.y; } else e.dead = true;
      }
    }
    G.enemies = G.enemies.filter((e) => !e.dead);
    if (G.over) return;

    // llavors d'experiència
    G.streakT -= dt;
    if (G.streakT <= 0) G.streak = 0;
    for (const gm of G.gems) {
      const d2 = dist2(gm, p);
      if (gm.mag || d2 < S.pickup * S.pickup) {
        gm.mag = true;
        const d = Math.sqrt(d2) || 1;
        const sp = 90 + (gm.sp = (gm.sp || 0) + dt * 260);
        gm.x += ((p.x - gm.x) / d) * sp * dt;
        gm.y += ((p.y - 4 - gm.y) / d) * sp * dt;
        if (d < 7) { gm.taken = true; G.streak++; G.streakT = 0.5; SND.gem(); addXP(gm.v); }
      }
    }
    G.gems = G.gems.filter((gm) => !gm.taken);
    if (G.gems.length > 350) G.gems.splice(0, G.gems.length - 350);

    for (const it of G.items) {
      if (dist2(it, p) < 12 * 12) {
        it.taken = true;
        SND.pick();
        if (it.kind === 'apple') { G.p.hp = Math.min(S.maxHp, G.p.hp + 25); UI.toast(SPR.url('apple', 4), 'Una poma!', '+25 de vida'); }
        else { G.pending++; meta.petals += 10; persist(); renderPetals(); UI.toast(SPR.url('chest', 3), 'Un cofre!', 'Millora extra i +10 pètals'); if (!G.choosing) openLevelUp(); }
      }
    }
    G.items = G.items.filter((it) => !it.taken);

    for (const pa of G.parts) { pa.life -= dt; pa.vy += pa.g * dt; pa.x += pa.vx * dt; pa.y += pa.vy * dt; }
    G.parts = G.parts.filter((pa) => pa.life > 0);
    for (const n of G.nums) { n.life -= dt; n.y -= 18 * dt; }
    G.nums = G.nums.filter((n) => n.life > 0);
    for (const b of G.blasts) b.life -= dt;
    G.blasts = G.blasts.filter((b) => b.life > 0);
    G.shake = Math.max(0, G.shake - dt * 12);
  }

  /* ---------- Dibuix ---------- */
  const tiles = (() => {
    const out = [];
    for (let v = 0; v < 6; v++) {
      const c = document.createElement('canvas');
      c.width = TILE; c.height = TILE;
      const g = c.getContext('2d');
      const R = PX.mulberry(100 + v);
      g.fillStyle = '#2a5a3e'; g.fillRect(0, 0, TILE, TILE);
      for (let k = 0; k < 40; k++) { g.fillStyle = R() < 0.5 ? '#244e36' : '#336a48'; g.fillRect((R() * TILE) | 0, (R() * TILE) | 0, 1, R() < 0.4 ? 2 : 1); }
      if (v === 1 || v === 4) for (let k = 0; k < 3; k++) { const x = (R() * 28) | 0, y = (R() * 28) | 0; g.fillStyle = PX.pick(['#ff77a8', '#fff3c4', '#b58ae6']); g.fillRect(x, y, 1, 1); g.fillStyle = '#38b764'; g.fillRect(x, y + 1, 1, 1); }
      if (v === 2) { g.fillStyle = '#566c86'; g.fillRect(12, 14, 5, 3); g.fillStyle = '#94b0c2'; g.fillRect(13, 14, 3, 1); }
      if (v === 3) for (let k = 0; k < 5; k++) { g.fillStyle = '#4a8a5a'; g.fillRect(8 + k * 3, 18 - (k % 2), 1, 3); }
      out.push(c);
    }
    return out;
  })();
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (h ^ (h >>> 16)) >>> 0; };

  function drawNum(v, x, y, col) {
    const s = String(v);
    let cx = Math.round(x - (s.length * 4) / 2);
    const cy = Math.round(y);
    for (const ch of s) {
      const g = DIGITS[ch];
      if (g) {
        for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
          if (g[r][c] === '1') {
            ctx.fillStyle = '#000'; ctx.fillRect(cx + c + 1, cy + r + 1, 1, 1);
            ctx.fillStyle = col; ctx.fillRect(cx + c, cy + r, 1, 1);
          }
        }
      }
      cx += 4;
    }
  }

  function drawSprite(name, x, y, flip, scale = 1, tint = null) {
    const spr = SPR.canvas(name, scale, null, tint);
    const sx = Math.round(x - spr.width / 2), sy = Math.round(y - spr.height / 2);
    if (flip) { ctx.save(); ctx.translate(sx + spr.width, sy); ctx.scale(-1, 1); ctx.drawImage(spr, 0, 0); ctx.restore(); }
    else ctx.drawImage(spr, sx, sy);
  }

  function draw(time) {
    const px = G ? G.p.x : Math.sin(time * 0.1) * 200 + time * 12;
    const py = G ? G.p.y : time * 6;
    const ox = Math.round(px - W / 2), oy = Math.round(py - H / 2);
    ctx.save();
    if (G && G.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * G.shake * 2), Math.round((Math.random() - 0.5) * G.shake * 2));
    for (let tx = Math.floor(ox / TILE) - 1; tx <= Math.floor((ox + W) / TILE) + 1; tx++) {
      for (let ty = Math.floor(oy / TILE) - 1; ty <= Math.floor((oy + H) / TILE) + 1; ty++) {
        ctx.drawImage(tiles[hash(tx, ty) % 6], tx * TILE - ox, ty * TILE - oy);
      }
    }
    ctx.translate(-ox, -oy);

    if (G) {
      const p = G.p;
      if (G.weapons.espigol) {
        const P = WEAPONS.espigol.params(G.weapons.espigol);
        ctx.fillStyle = 'rgba(181,138,230,0.12)';
        ctx.beginPath(); ctx.ellipse(p.x, p.y, P.radius, P.radius * 0.8, 0, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 16; k++) {
          const a = time * 0.8 + (k / 16) * Math.PI * 2;
          ctx.fillStyle = k % 2 ? '#b58ae6' : '#6a4bb0';
          ctx.fillRect(Math.round(p.x + Math.cos(a) * P.radius), Math.round(p.y + Math.sin(a) * P.radius * 0.8), 1, 1);
        }
      }
      for (const gm of G.gems) {
        const col = gm.v >= 20 ? '#ff77a8' : gm.v >= 4 ? '#a7f070' : '#73eff7';
        const s = gm.v >= 20 ? 3 : gm.v >= 4 ? 2 : 1;
        const x = Math.round(gm.x), y = Math.round(gm.y + Math.sin(time * 4 + gm.x) * 1);
        ctx.fillStyle = col;
        ctx.fillRect(x - s, y, s * 2 + 1, 1); ctx.fillRect(x, y - s, 1, s * 2 + 1);
        ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1, 1);
      }
      for (const it of G.items) drawSprite(it.kind, it.x, it.y + Math.sin(time * 3) * 1.5);
      for (const b of G.blasts) {
        ctx.fillStyle = `rgba(255,205,117,${b.life / 0.3 * 0.5})`;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1.2 - b.life), 0, Math.PI * 2); ctx.fill();
      }
      const ents = G.enemies.slice().sort((a, b) => a.y - b.y);
      for (const e of ents) {
        const T = ENEMY[e.type];
        let spr = T.spr;
        if (e.type === 'vespa' || e.type === 'reina') spr = Math.floor(time * 12 + e.wob) % 2 ? 'wasp' : 'wasp2';
        const flip = T.face !== 0 && Math.sign(p.x - e.x) !== T.face;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(Math.round(e.x - e.r), Math.round(e.y + e.r - 1), e.r * 2, 2);
        drawSprite(spr, e.x, e.y + (e.type === 'cargol' ? 0 : Math.round(Math.sin(time * 10 + e.wob))), flip, T.scale || 1, e.flash > 0 ? '#ffffff' : null);
      }
      // jugadora
      if (!(p.inv > 0 && Math.floor(time * 14) % 2)) {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(Math.round(p.x - 4), Math.round(p.y + 7), 8, 2);
        drawSprite(p.moving && Math.floor(p.anim * 8) % 2 ? 'girl2' : 'girl', p.x, p.y, p.face < 0);
      }
      if (G.weapons.tisores) {
        const P = WEAPONS.tisores.params(G.weapons.tisores);
        for (let k = 0; k < P.n; k++) {
          const a = G.orbit + (k / P.n) * Math.PI * 2;
          drawSprite('scissors', p.x + Math.cos(a) * P.radius, p.y - 4 + Math.sin(a) * P.radius * 0.8, false);
        }
      }
      for (const pr of G.projs) {
        if (pr.kind === 'drop') {
          ctx.fillStyle = '#41a6f6'; ctx.fillRect(Math.round(pr.x - 1), Math.round(pr.y - 1), 3, 3);
          ctx.fillStyle = '#f4f4f4'; ctx.fillRect(Math.round(pr.x), Math.round(pr.y - 1), 1, 1);
          ctx.fillStyle = 'rgba(115,239,247,0.4)'; ctx.fillRect(Math.round(pr.x - pr.vx * 0.02), Math.round(pr.y - pr.vy * 0.02), 2, 2);
        } else if (pr.kind === 'seed') {
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(Math.round(pr.tx - 2), Math.round(pr.ty), 5, 2);
          drawSprite('seed', pr.x, pr.y, false);
        } else if (pr.kind === 'bee') drawSprite('bee', pr.x, pr.y + Math.sin(time * 20) * 0.6, pr.vx < 0);
      }
      for (const pa of G.parts) {
        ctx.globalAlpha = Math.min(1, (pa.life / pa.max) * 1.5);
        ctx.fillStyle = pa.col;
        ctx.fillRect(Math.round(pa.x), Math.round(pa.y), pa.s, pa.s);
      }
      ctx.globalAlpha = 1;
      for (const n of G.nums) drawNum(n.v, n.x, n.y, n.v >= 50 ? '#ffcd75' : '#f4f4f4');
    }
    ctx.restore();

    // foscor de la nit amb la llum del fanalet
    const prog = G ? G.t / RUN_TIME : 0;
    const alpha = 0.62 - 0.45 * prog * prog;
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = `rgba(8,10,34,${alpha})`;
    dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    const lx = W / 2, ly = H / 2 - 2;
    const grad = dctx.createRadialGradient(lx, ly, 10, lx, ly, 92);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, W, H);
    ctx.drawImage(dark, 0, 0);
    if (prog > 0.75) {
      ctx.fillStyle = `rgba(255,150,90,${(prog - 0.75) * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
    // cuques de llum
    for (let k = 0; k < 10; k++) {
      const fx = (k * 71 + time * (6 + k)) % W, fy = (k * 37 + Math.sin(time + k) * 20 + 200) % H;
      if (Math.sin(time * 2 + k * 3) > 0.3) { ctx.fillStyle = 'rgba(214,255,120,0.85)'; ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
    }
  }

  /* ---------- HUD ---------- */
  function renderSlots() {
    if (!G) return;
    const html = [
      ...Object.entries(G.weapons).map(([id, lv]) => `<div class="slot"><img src="${SPR.url(WEAPONS[id].icon, 3)}" alt=""><span>${lv}</span></div>`),
      ...Object.entries(G.passives).map(([id, lv]) => `<div class="slot passive"><img src="${SPR.url(PASSIVES[id].icon, 3)}" alt=""><span>${lv}</span></div>`),
    ].join('');
    UI.setHTML($('#slots'), html);
  }
  function updateHUD() {
    if (!G) return;
    $('#hpfill').style.width = (G.p.hp / S.maxHp) * 100 + '%';
    UI.setText($('#hptext'), `${Math.ceil(G.p.hp)}/${S.maxHp}`);
    const left = Math.max(0, RUN_TIME - G.t);
    UI.setText($('#timer'), `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')}`);
    UI.setText($('#kills'), `${fmt(G.kills)} bitxos`);
    $('#xpfill').style.width = (G.xp / xpNeed(G.level)) * 100 + '%';
    UI.setText($('#lvltext'), `Nv ${G.level}`);
    if (G.boss && !G.boss.dead) {
      show('boss');
      UI.setText($('#bossname'), ENEMY[G.boss.type].name);
      $('#bossfill').style.width = Math.max(0, (G.boss.hp / G.boss.maxHp) * 100) + '%';
    } else hide('boss');
  }
  function renderPetals() { $('#petals').innerHTML = `<img src="${PETAL}" alt="">${fmt(meta.petals)}`; }
  function renderRecords() {
    $('#records').innerHTML = meta.runs
      ? `Rècord: <b>${PX.fmtTime(meta.best)}</b> · Partides: ${meta.runs} · Albes vistes: ${meta.wins} · Bitxos: ${fmt(meta.kills)}`
      : 'Encara no has defensat el jardí cap nit.';
  }
  function renderMeta() {
    $('#meta-list').innerHTML = META.map((m) => {
      const lv = meta.up[m.id];
      const cost = metaCost(lv);
      return `<div class="meta-row"><img src="${SPR.url(m.icon, 4)}" alt="">
        <div><div class="m-name">${m.name}<span class="pips">${[0, 1, 2, 3, 4].map((k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}</span></div><div class="m-desc">${m.desc}</div></div>
        ${lv >= 5 ? '<span class="muted">MÀXIM</span>' : `<button class="px-btn small pink" data-m="${m.id}" ${meta.petals < cost ? 'disabled' : ''}><img src="${PETAL}" alt="">${cost}</button>`}</div>`;
    }).join('');
    $('#meta-list').querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.m, cost = metaCost(meta.up[id]);
      if (meta.petals < cost || meta.up[id] >= 5) return;
      meta.petals -= cost;
      meta.up[id]++;
      persist();
      SND.level();
      renderMeta();
      renderPetals();
    }));
  }

  function setPause(v) {
    if (!G || G.over || G.choosing) return;
    G.paused = v;
    if (v) {
      $('#pause-info').innerHTML = `<p style="text-align:center">Temps: ${PX.fmtTime(G.t)} · Bitxos: ${fmt(G.kills)} · Nivell ${G.level}</p>`;
      show('pause');
    } else hide('pause');
  }

  function toMenu() {
    G = null;
    hide('hud'); hide('end'); hide('pause'); hide('levelup'); hide('meta');
    show('title');
    renderRecords();
    renderPetals();
  }

  /* ---------- Entrada ---------- */
  document.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if ((e.code === 'Escape' || e.code === 'KeyP') && G && !G.over) setPause(!G.paused);
    if (G && G.choosing && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) choose(+e.code.slice(-1) - 1);
  });
  document.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => { keys.clear(); if (G && !G.over && !G.choosing) setPause(true); });

  $('#btn-play').addEventListener('click', () => { SND.click(); newRun(); });
  $('#btn-again').addEventListener('click', () => { SND.click(); newRun(); });
  $('#btn-end-menu').addEventListener('click', () => { SND.click(); toMenu(); });
  $('#btn-meta').addEventListener('click', () => { SND.click(); hide('title'); renderMeta(); show('meta'); });
  $('#btn-meta-back').addEventListener('click', () => { SND.click(); hide('meta'); show('title'); renderRecords(); });
  $('#btn-resume').addEventListener('click', () => setPause(false));
  $('#btn-quit').addEventListener('click', () => { G.paused = false; hide('pause'); endRun(false); });
  $('#btn-reroll').addEventListener('click', () => {
    if (!G || G.rerolls <= 0) return;
    G.rerolls--;
    G.choosing = false;
    hide('levelup');
    openLevelUp();
  });
  function applySound() { $('#btn-sound').textContent = 'SO: ' + (sfx.isEnabled() ? 'SÍ' : 'NO'); }
  $('#btn-sound').addEventListener('click', () => { sfx.setEnabled(!sfx.isEnabled()); applySound(); });

  function fit() {
    const h = $('#stage-holder');
    const s = Math.max(1, Math.min((h.clientWidth - 20) / W, (h.clientHeight - 20) / H));
    const k = s >= 2 ? Math.floor(s * 2) / 2 : s;
    $('#stage').style.width = Math.floor(W * k) + 'px';
    $('#stage').style.height = Math.floor(H * k) + 'px';
  }
  new ResizeObserver(fit).observe($('#stage-holder'));

  let lastT = performance.now();
  function loop(ms) {
    const dt = Math.min(0.05, (ms - lastT) / 1000);
    lastT = ms;
    titleT += dt;
    update(dt);
    draw(G ? ms / 1000 : titleT);
    updateHUD();
    requestAnimationFrame(loop);
  }

  $('#logo').src = SPR.url('girl', 2);
  $('#favicon').href = SPR.url('bee', 3);
  applySound();
  toMenu();
  fit();
  requestAnimationFrame(loop);
})();
