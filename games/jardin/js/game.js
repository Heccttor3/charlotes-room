'use strict';
/* =========================================================
   EL JARDÍ DE CHARLOTE · lògica i interfície
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const fmt = PX.fmt;
  const sfx = PX.sfx;

  const SAVE_KEY = 'jardin_save_v1';
  const COLS = GardenScene.COLS, ROWS = GardenScene.ROWS, N = COLS * ROWS;
  const START_PLOTS = [7, 8, 9, 13, 14, 15];
  const WEATHER = {
    sol: { name: 'Assolellat', drain: 1.25, grow: 1.1, icon: 'sun' },
    nubes: { name: 'Ennuvolat', drain: 0.75, grow: 1, icon: 'cloud' },
    lluvia: { name: 'Pluja', drain: 0, grow: 1.05, icon: 'rain' },
  };
  const STAGE_NAMES = ['Llavor', 'Brot', 'Planta jove', 'Amb poncelles', 'A punt per collir!'];
  const COIN = GSPR.url('coin', 2);
  const ABONO_COST = 25;
  // Els sobrenoms, tal com els vol el seu xicot
  const NICKS = ['My Darliing', 'Charlote', 'Mi niñaa'];
  const nick = () => PX.pick(NICKS);

  let S = null;
  let tool = 'hand', seedSel = null, objSel = null;
  let hover = -1, dragging = false, lastDrag = -1;
  let tab = 'seeds', dirty = true;
  let cover = { water: new Set(), bees: new Set(), scare: new Set() };
  let lastTick = Date.now(), saveAcc = 0, ambientAt = Date.now() + 9000, lastWaterSnd = 0, lastDing = 0;
  const floats = [];

  const el = {
    canvas: $('#scene'), wrap: $('#scene-wrap'), holder: $('#scene-holder'), fx: $('#fx-layer'),
    coins: $('#coins'), level: $('#level'), xpfill: $('#xpfill'), xptext: $('#xptext'),
    wIcon: $('#weather-icon'), wName: $('#weather-name'), clock: $('#clock'), toolbar: $('#toolbar'),
  };

  /* ---------- Sons ---------- */
  const SND = {
    plant() { sfx.tone(320, 0.07, 'triangle', 0.2, 0, 1.6); sfx.noise(0.06, 0.1, 0, 1500); },
    water() {
      const now = performance.now();
      if (now - lastWaterSnd < 160) return;
      lastWaterSnd = now;
      sfx.noise(0.3, 0.14, 0, 2800, 'bandpass');
      sfx.tone(1400, 0.05, 'sine', 0.05, 0.05);
      sfx.tone(1750, 0.05, 'sine', 0.05, 0.12);
    },
    harvest() { sfx.seq([659, 880, 1175], 0.05, 'triangle', 0.18); },
    coin() { sfx.seq([988, 1319], 0.05, 'square', 0.12); },
    level() { sfx.seq([523, 659, 784, 1047, 1319, 1568], 0.08, 'square', 0.14, 0.25); },
    plop() { sfx.tone(700, 0.12, 'sine', 0.25, 0, 0.3); },
    fail() { sfx.tone(140, 0.12, 'sawtooth', 0.1, 0, 0.8); },
    order() { sfx.seq([784, 988, 1175, 1568], 0.07, 'square', 0.14); },
    ding() {
      const now = performance.now();
      if (now - lastDing < 400) return;
      lastDing = now;
      sfx.tone(1568, 0.14, 'triangle', 0.08);
      sfx.tone(2093, 0.14, 'triangle', 0.06, 0.08);
    },
    click() { sfx.tone(880, 0.04, 'square', 0.07); },
    bird() {
      const b = 2200 + Math.random() * 800;
      sfx.tone(b, 0.06, 'sine', 0.05, 0, 1.3);
      sfx.tone(b * 1.1, 0.06, 'sine', 0.05, 0.09, 1.25);
      if (Math.random() < 0.5) sfx.tone(b * 0.95, 0.08, 'sine', 0.04, 0.2, 1.3);
    },
    cricket() { for (let k = 0; k < 3; k++) sfx.tone(4200, 0.025, 'square', 0.012, k * 0.07); },
  };

  /* =======================================================
     ESTAT
     ======================================================= */
  function freshState() {
    const now = Date.now();
    const plots = Array.from({ length: N }, (_, i) => ({ unlocked: START_PLOTS.includes(i), plant: null, obj: null, snail: false }));
    plots[8].plant = { id: 'margarida', p: 0.45, water: 0, fert: false, regrowing: false };
    return {
      v: 1, coins: 30, xp: 0, level: 1, plots,
      inv: { items: {}, abono: 1, objs: {} },
      upg: [], herb: {}, orders: [],
      nextOrder: now + 25000, nextSnail: now + 150000,
      weather: { type: 'sol', until: now + 300000 },
      autoSell: false,
      stats: { planted: 0, harvested: 0, orders: 0, earned: 0, snails: 0, start: now },
      tips: {}, lastSave: now, intro: false,
    };
  }

  /* =======================================================
     CÀLCULS
     ======================================================= */
  const hasUpg = (id) => S.upg.includes(id);
  const soilMult = () => 1 + 0.15 * ['soil1', 'soil2', 'soil3'].filter(hasUpg).length;
  const marketMult = () => 1 + 0.1 * ['market1', 'market2', 'market3'].filter(hasUpg).length;
  const sellPrice = (id) => Math.round(PLANT[id].sell * marketMult());
  const maxOrders = () => (hasUpg('orders4') ? 4 : 3);
  const xpNeed = (L) => Math.round(20 * Math.pow(L, 1.55));
  const ownedPlots = () => S.plots.filter((p) => p.unlocked).length;
  const plotCost = () => Math.round(50 * Math.pow(1.45, ownedPlots() - START_PLOTS.length));

  function neighbors(i, rad) {
    const c = i % COLS, r = (i / COLS) | 0, out = [];
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) out.push(rr * COLS + cc);
      }
    }
    return out;
  }
  const cross = (i) => neighbors(i, 1).filter((j) => (j % COLS) === (i % COLS) || ((j / COLS) | 0) === ((i / COLS) | 0));

  function recomputeCover() {
    cover = { water: new Set(), bees: new Set(), scare: new Set() };
    S.plots.forEach((p, i) => {
      if (!p.obj) return;
      if (p.obj.id === 'aspersor') neighbors(i, 1).forEach((n) => cover.water.add(n));
      if (p.obj.id === 'colmena') neighbors(i, 1).forEach((n) => cover.bees.add(n));
      if (p.obj.id === 'espantapajaros') { neighbors(i, 2).forEach((n) => cover.scare.add(n)); cover.scare.add(i); }
    });
  }

  function baseRate(pl) {
    const P = PLANT[pl.id];
    return pl.regrowing ? 0.3 / P.regrow : 1 / P.grow;
  }
  function growMult(i, offline) {
    const plot = S.plots[i];
    let m = soilMult() * (offline ? 1 : WEATHER[S.weather.type].grow);
    if (plot.plant.fert) m *= 2;
    if (cover.bees.has(i)) m *= 1.3;
    if (plot.snail) m *= 0.5;
    return m;
  }
  const drainRate = (pl, offline) => (100 / DRAIN[PLANT[pl.id].water]) * (offline ? 1 : WEATHER[S.weather.type].drain);

  /* ---------- Simulació ---------- */
  function step(dt, offline) {
    for (let i = 0; i < N; i++) {
      const plot = S.plots[i];
      if (plot.obj && plot.obj.id === 'compostera') {
        if ((plot.obj.stock || 0) < 3) {
          plot.obj.t = (plot.obj.t || 0) + dt;
          if (plot.obj.t >= 240) { plot.obj.t -= 240; plot.obj.stock = (plot.obj.stock || 0) + 1; dirty = true; }
        } else plot.obj.t = 0;
      }
      const pl = plot.plant;
      if (!pl || pl.p >= 1) continue;
      if (!offline && S.weather.type === 'lluvia') pl.water = Math.min(100, pl.water + 4 * dt);
      if (cover.water.has(i)) pl.water = Math.min(100, pl.water + 6 * dt);
      if (pl.water > 0) {
        pl.p = Math.min(1, pl.p + baseRate(pl) * growMult(i, offline) * dt);
        if (pl.p >= 1 && !offline) onMature(i);
      }
      pl.water = Math.max(0, pl.water - drainRate(pl, offline) * dt);
    }
  }

  function simulateOffline(sec) {
    const total = Math.min(sec, 12 * 3600);
    for (let t = 0; t < total; t += 5) step(Math.min(5, total - t), true);
    const now = Date.now();
    while (S.orders.length < maxOrders() && now >= S.nextOrder) {
      S.orders.push(makeOrder());
      S.nextOrder += 90000;
    }
    if (S.nextOrder < now) S.nextOrder = now + 30000;
    if (S.weather.until < now) rollWeather(true);
    if (S.nextSnail < now) S.nextSnail = now + 60000;
  }

  function onMature(i) {
    SND.ding();
    GardenScene.burst(i, ['#fff3c4', '#ffcd75', '#f4f4f4'], 12);
    dirty = true;
  }

  /* ---------- Temps ---------- */
  function rollWeather(silent) {
    const prev = S.weather.type;
    const r = Math.random();
    const type = r < 0.55 ? 'sol' : r < 0.8 ? 'nubes' : 'lluvia';
    const dur = type === 'lluvia' ? 90 + Math.random() * 70 : 220 + Math.random() * 200;
    S.weather = { type, until: Date.now() + dur * 1000 };
    if (!silent && type !== prev && type === 'lluvia') {
      UI.toast(GSPR.url('rain', 3), 'Plou!', 'La pluja rega totes les plantes per tu.');
      sfx.noise(1.2, 0.08, 0, 1200);
    }
  }

  /* ---------- Experiència i nivells ---------- */
  function addXP(n) {
    S.xp += n;
    while (S.xp >= xpNeed(S.level)) {
      S.xp -= xpNeed(S.level);
      S.level++;
      levelUp();
    }
    dirty = true;
  }

  function levelUp() {
    const L = S.level;
    const news = [
      ...PLANTS.filter((p) => p.level === L).map((p) => p.name),
      ...OBJECTS.filter((o) => o.level === L).map((o) => o.name),
      ...G_UPGRADES.filter((u) => u.level === L).map((u) => u.name),
    ];
    if (L === 2) news.push('Adob');
    SND.level();
    UI.toast(GSPR.url('star', 4), `Nivell ${L}! Molt bé, ${nick()}!`, news.length ? `Desbloqueges: <b>${news.join(', ')}</b>` : 'El teu jardí no para de créixer!');
    const hud = $('.hud-level');
    hud.classList.remove('flash');
    void hud.offsetWidth;
    hud.classList.add('flash');
  }

  /* =======================================================
     ACCIONS AL JARDÍ
     ======================================================= */
  function fail(msg) {
    SND.fail();
    if (msg) UI.toast(null, 'Ups', msg);
  }

  function floatAt(i, text, cls = '') {
    const pos = GardenScene.plotCenterPct(i);
    const f = document.createElement('div');
    f.className = 'float ' + cls;
    f.textContent = text;
    f.style.left = pos.left + '%';
    f.style.top = pos.top + '%';
    el.fx.appendChild(f);
    floats.push(f);
    if (floats.length > 24) floats.shift().remove();
    f.addEventListener('animationend', () => {
      f.remove();
      const k = floats.indexOf(f);
      if (k >= 0) floats.splice(k, 1);
    });
  }

  function tipOnce(key, title, text, icon) {
    if (S.tips[key]) return;
    S.tips[key] = true;
    UI.toast(icon, title, text);
  }

  function plant(i, id) {
    const P = PLANT[id];
    if (S.level < P.level) return;
    if (S.coins < P.seed) { fail(`No tens prou monedes per a la llavor de ${P.name}.`); return; }
    S.coins -= P.seed;
    S.plots[i].plant = { id, p: 0, water: S.weather.type === 'lluvia' || cover.water.has(i) ? 60 : 0, fert: false, regrowing: false };
    S.stats.planted++;
    SND.plant();
    GardenScene.dust(i);
    floatAt(i, '-' + P.seed, 'cost');
    addXP(1);
    tipOnce('water', 'Ara rega-la!', 'Agafa la regadora (tecla 2) i fes clic a la planta. Sense aigua no creix.', GSPR.url('can', 3));
  }

  function waterAt(i) {
    const area = [i, ...(hasUpg('can2') ? neighbors(i, 1) : hasUpg('can1') ? cross(i) : [])];
    let watered = 0;
    for (const j of area) {
      const p = S.plots[j];
      if (!p.unlocked) continue;
      GardenScene.splash(j);
      if (p.plant && p.plant.p < 1) { p.plant.water = 100; watered++; }
    }
    SND.water();
    if (watered) dirty = true;
  }

  function harvest(i) {
    const plot = S.plots[i];
    const pl = plot.plant;
    const P = PLANT[pl.id];
    S.inv.items[P.id] = (S.inv.items[P.id] || 0) + 1;
    const first = !S.herb[P.id];
    S.herb[P.id] = (S.herb[P.id] || 0) + 1;
    S.stats.harvested++;
    if (P.regrow) { pl.p = 0.7; pl.regrowing = true; pl.fert = false; pl.water = Math.max(pl.water, 30); }
    else plot.plant = null;
    SND.harvest();
    GardenScene.burst(i, [P.accent, '#a7f070', '#fff3c4'], 14);
    floatAt(i, '+1 ' + P.name, 'harvest');
    addXP(P.xp);
    if (first) {
      UI.toast(GSPR.url(P.id, 3), 'Nova planta a l\'herbari!', `<b>${P.name}</b> · <i>${P.latin}</i>`);
    }
    tipOnce('sell', 'A la cistella', 'El que culls va a la cistella. Ven-ho o entrega-ho a la pestanya Mercat.', GSPR.url('basket', 3));
    if (S.autoSell) autoSell(P.id);
  }

  function neededForOrders(id) {
    return S.orders.reduce((a, o) => a + o.items.filter((it) => it.id === id).reduce((b, it) => b + it.q, 0), 0);
  }
  function autoSell(id) {
    const extra = (S.inv.items[id] || 0) - neededForOrders(id);
    if (extra > 0) sell(id, extra, true);
  }

  function fertilize(i) {
    const pl = S.plots[i].plant;
    if (!pl || pl.p >= 1) return;
    if (pl.fert) { UI.toast(GSPR.url('bag', 3), 'Ja té adob', 'Aquesta planta ja està adobada fins que la cullis.'); return; }
    if (S.inv.abono <= 0) { fail(S.level >= 2 ? 'No et queda adob. En pots comprar més a la Botiga.' : 'No et queda adob.'); return; }
    S.inv.abono--;
    pl.fert = true;
    SND.plant();
    GardenScene.burst(i, ['#a7f070', '#38b764', '#d9a066'], 12);
    floatAt(i, 'Adobada! x2', 'harvest');
    dirty = true;
  }

  function removePlant(i) {
    const P = PLANT[S.plots[i].plant.id];
    S.plots[i].plant = null;
    S.plots[i].snail = false;
    GardenScene.dust(i);
    SND.plop();
    floatAt(i, 'Arrencada: ' + P.name, 'cost');
    dirty = true;
  }

  function removeSnail(i) {
    S.plots[i].snail = false;
    S.coins += 3;
    S.stats.snails++;
    SND.plop();
    GardenScene.burst(i, ['#94b0c2', '#d9a066'], 8);
    floatAt(i, 'Fora, cargol! +3', 'coin');
    addXP(1);
  }

  function spawnSnail() {
    if (S.plots.filter((p) => p.snail).length >= 3) return;
    const cands = [];
    S.plots.forEach((p, i) => { if (p.plant && p.plant.p < 1 && !p.snail && !cover.scare.has(i)) cands.push(i); });
    if (!cands.length) return;
    const i = PX.pick(cands);
    S.plots[i].snail = true;
    SND.plop();
    tipOnce('snail', 'Un cargol!', 'S\'està menjant una planta i la fa créixer a la meitat de velocitat. Fes-hi clic a sobre per treure\'l.', GSPR.url('snail', 4));
    dirty = true;
  }

  function placeObj(i) {
    if (!objSel || (S.inv.objs[objSel] || 0) <= 0) return;
    const id = objSel;
    S.inv.objs[id]--;
    S.plots[i].obj = { id, t: 0, stock: 0 };
    recomputeCover();
    SND.plant();
    GardenScene.dust(i);
    floatAt(i, OBJ[id].name, 'harvest');
    if (S.inv.objs[id] <= 0) { objSel = null; setTool('hand'); }
    dirty = true;
  }

  function pickUpObj(i) {
    const o = S.plots[i].obj;
    S.inv.objs[o.id] = (S.inv.objs[o.id] || 0) + 1;
    if (o.id === 'compostera' && o.stock) S.inv.abono += o.stock;
    S.plots[i].obj = null;
    recomputeCover();
    SND.plop();
    GardenScene.dust(i);
    floatAt(i, 'Desat: ' + OBJ[o.id].name, 'cost');
    dirty = true;
  }

  function collectCompost(i) {
    const o = S.plots[i].obj;
    S.inv.abono += o.stock;
    floatAt(i, `+${o.stock} adob`, 'harvest');
    o.stock = 0;
    SND.harvest();
    dirty = true;
  }

  function askBuyPlot(i) {
    const c = plotCost();
    if (S.coins < c) { fail(`Necessites ${fmt(c)} monedes per preparar aquesta parcel·la.`); return; }
    UI.modal('Fer més gran el jardí', `<p>Vols preparar aquesta parcel·la per conrear-hi per <b>${fmt(c)}</b> monedes?</p>`, [
      { text: 'Cancel·la' },
      { text: 'Prepara-la', cls: 'green', onClick: () => {
        if (S.coins < c) return;
        S.coins -= c;
        S.plots[i].unlocked = true;
        SND.coin();
        GardenScene.dust(i);
        GardenScene.burst(i, ['#8a5a34', '#a7f070'], 14);
        dirty = true;
        save();
      } },
    ]);
  }

  // Què passa en fer clic (o arrossegar) sobre una parcel·la
  function handlePlot(i, drag) {
    const plot = S.plots[i];
    if (!plot.unlocked) { if (!drag) askBuyPlot(i); return; }
    if (plot.snail) { removeSnail(i); return; }
    if (plot.obj) {
      if (drag) return;
      if (tool === 'shovel') pickUpObj(i);
      else if (plot.obj.id === 'compostera' && plot.obj.stock > 0) collectCompost(i);
      return;
    }
    const pl = plot.plant;
    if (pl && pl.p >= 1 && tool !== 'shovel') { harvest(i); return; }
    switch (tool) {
      case 'hand':
        if (!pl) {
          if (seedSel) plant(i, seedSel);
          else if (!drag) { SND.click(); UI.toast(GSPR.url('glove', 3), 'Tria una llavor', 'Obre la pestanya Llavors i tria què vols plantar.'); }
        }
        break;
      case 'water': waterAt(i); break;
      case 'fert': if (!drag) fertilize(i); break;
      case 'shovel': if (!drag && pl) removePlant(i); break;
      case 'place': if (!drag && !pl) placeObj(i); break;
    }
  }

  /* =======================================================
     MERCAT, COMANDES I BOTIGA
     ======================================================= */
  function sell(id, n, silent) {
    n = Math.min(n, S.inv.items[id] || 0);
    if (n <= 0) return;
    const gain = sellPrice(id) * n;
    S.inv.items[id] -= n;
    S.coins += gain;
    S.stats.earned += gain;
    if (!silent) SND.coin();
    dirty = true;
  }
  // Ho ven tot menys el que cal per a les comandes obertes
  const sellableTotal = () => Object.keys(S.inv.items).reduce((a, id) => a + Math.max(0, (S.inv.items[id] || 0) - neededForOrders(id)) * sellPrice(id), 0);
  function sellAll() {
    let total = 0;
    for (const id of Object.keys(S.inv.items)) {
      const n = Math.max(0, (S.inv.items[id] || 0) - neededForOrders(id));
      if (n > 0) { total += sellPrice(id) * n; sell(id, n, true); }
    }
    if (total) { SND.coin(); UI.toast(COIN, 'Cistella venuda', `Has guanyat <b>${fmt(total)}</b> monedes.`); }
  }

  function makeOrder() {
    const avail = PLANTS.filter((p) => p.level <= S.level);
    const pool = avail.slice(-7).sort(() => Math.random() - 0.5);
    let nLines = 1 + (Math.random() < 0.5 ? 1 : 0) + (S.level >= 6 && Math.random() < 0.35 ? 1 : 0);
    nLines = Math.min(nLines, pool.length);
    const items = pool.slice(0, nLines).map((p) => ({
      id: p.id,
      q: Math.max(1, Math.min(6, Math.round((1 + Math.random() * 2.2) * Math.sqrt(200 / p.grow)))),
    }));
    const base = items.reduce((a, it) => a + PLANT[it.id].sell * it.q, 0);
    const coins = Math.max(10, Math.round((base * marketMult() * (1.5 + 0.2 * nLines)) / 5) * 5);
    const xp = Math.round(items.reduce((a, it) => a + PLANT[it.id].xp * it.q, 0) * 1.3 + 3 * nLines);
    const c = PX.pick(CUSTOMERS);
    return { key: Date.now() + Math.random(), who: c.name, line: c.line, hair: c.hair, shirt: c.shirt, items, coins, xp };
  }
  const canDeliver = (o) => o.items.every((it) => (S.inv.items[it.id] || 0) >= it.q);

  function deliver(idx) {
    const o = S.orders[idx];
    if (!o || !canDeliver(o)) return;
    o.items.forEach((it) => { S.inv.items[it.id] -= it.q; });
    S.coins += o.coins;
    S.stats.earned += o.coins;
    S.stats.orders++;
    S.orders.splice(idx, 1);
    S.nextOrder = Math.min(S.nextOrder, Date.now() + 20000);
    SND.order();
    UI.toast(GSPR.url('face', 3, { H: o.hair, X: o.shirt }), `Gràcies! · ${o.who}`, `Reps <b>${fmt(o.coins)}</b> monedes i ${o.xp} XP.`);
    addXP(o.xp);
  }
  function discard(idx) {
    S.orders.splice(idx, 1);
    S.nextOrder = Math.max(S.nextOrder, Date.now() + 30000);
    SND.click();
    dirty = true;
  }

  function buyAbono(n) {
    const c = ABONO_COST * n;
    if (S.level < 2) return;
    if (S.coins < c) { fail('No tens prou monedes.'); return; }
    S.coins -= c;
    S.inv.abono += n;
    SND.coin();
    dirty = true;
  }
  function buyObject(id) {
    const O = OBJ[id];
    if (S.level < O.level) return;
    if (S.coins < O.cost) { fail('No tens prou monedes.'); return; }
    S.coins -= O.cost;
    S.inv.objs[id] = (S.inv.objs[id] || 0) + 1;
    SND.coin();
    objSel = id;
    setTool('place');
    UI.toast(GSPR.url(id, 3), `Has comprat: ${O.name}`, 'Fes clic en una parcel·la buida per col·locar-lo.');
    dirty = true;
  }
  function buyUpgrade(id) {
    const U = GUPG[id];
    if (hasUpg(id) || S.level < U.level || (U.req && !hasUpg(U.req))) return;
    if (S.coins < U.cost) { fail('No tens prou monedes.'); return; }
    S.coins -= U.cost;
    S.upg.push(id);
    SND.level();
    UI.toast(GSPR.url(U.icon, 3, U.over || null), 'Millora aconseguida', U.name);
    dirty = true;
  }

  function selectSeed(id) {
    const P = PLANT[id];
    if (S.level < P.level) { fail(`Es desbloqueja al nivell ${P.level}.`); return; }
    seedSel = seedSel === id ? null : id;
    objSel = null;
    setTool('hand');
    SND.click();
  }

  /* =======================================================
     INTERFÍCIE
     ======================================================= */
  const TOOLS = [
    { id: 'hand', name: 'Mà', icon: 'glove', key: '1' },
    { id: 'water', name: 'Regadora', icon: 'can', key: '2' },
    { id: 'fert', name: 'Adob', icon: 'bag', key: '3' },
    { id: 'shovel', name: 'Pala', icon: 'shovel', key: '4' },
  ];

  function canIcon() {
    if (hasUpg('can2')) return GSPR.url('can', 2, GUPG.can2.over);
    if (hasUpg('can1')) return GSPR.url('can', 2, GUPG.can1.over);
    return GSPR.url('can', 2);
  }

  function setTool(t) {
    tool = t;
    if (t !== 'place') objSel = null;
    let cur;
    if (t === 'place' && objSel) cur = `url(${GSPR.url(objSel, 2)}) 16 24, pointer`;
    else if (t === 'water') cur = `url(${canIcon()}) 4 14, pointer`;
    else if (t === 'fert') cur = `url(${GSPR.url('bag', 2)}) 12 10, pointer`;
    else if (t === 'shovel') cur = `url(${GSPR.url('shovel', 2)}) 3 20, pointer`;
    else if (seedSel) cur = `url(${GSPR.url(seedSel, 2)}) 16 28, pointer`;
    else cur = `url(${GSPR.url('glove', 2)}) 10 4, pointer`;
    el.canvas.style.cursor = cur;
    dirty = true;
  }

  function renderToolbar() {
    let html = '<div class="tools">';
    for (const t of TOOLS) {
      const icon = t.id === 'water' ? canIcon() : GSPR.url(t.icon, 2);
      const extra = t.id === 'fert' ? ` <span class="count">x${S.inv.abono}</span>` : '';
      html += `<button class="tool${tool === t.id ? ' sel' : ''}" data-tool="${t.id}" title="${t.name} (${t.key})"><img src="${icon}" alt=""><span>${t.name}${extra}</span><kbd>${t.key}</kbd></button>`;
    }
    html += '</div><div class="selection">';
    if (tool === 'place' && objSel) {
      html += `<img src="${GSPR.url(objSel, 2)}" alt=""><span>Col·locant: <b>${OBJ[objSel].name}</b> x${S.inv.objs[objSel] || 0}</span><button class="px-btn tiny" data-cancel>X</button>`;
    } else if (tool === 'hand' && seedSel) {
      const P = PLANT[seedSel];
      html += `<img src="${GSPR.url(P.id, 2)}" alt=""><span>Sembrant: <b>${P.name}</b> <img class="mini" src="${COIN}" alt="">${P.seed}</span><button class="px-btn tiny" data-cancel>X</button>`;
    } else {
      const hints = {
        hand: 'Tria una llavor a la pestanya <b>Llavors</b> i fes clic en una parcel·la buida.',
        water: 'Fes clic a les plantes per regar-les. Pots arrossegar!',
        fert: 'Fes clic en una planta per adobar-la: creixerà el doble de ràpid.',
        shovel: 'Arrenca una planta o recull un objecte per canviar-lo de lloc.',
        place: '',
      };
      html += `<span class="hint">${hints[tool]}</span>`;
    }
    const placeable = OBJECTS.filter((o) => (S.inv.objs[o.id] || 0) > 0 && objSel !== o.id);
    if (placeable.length) {
      html += '<span class="stored">Desats:</span>';
      for (const o of placeable) html += `<button class="obj-btn" data-obj="${o.id}" title="Col·loca: ${o.name}"><img src="${GSPR.url(o.id, 1)}" alt="">x${S.inv.objs[o.id]}</button>`;
    }
    html += '</div>';
    if (!UI.setHTML(el.toolbar, html)) return;
    el.toolbar.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => { setTool(b.dataset.tool); SND.click(); }));
    el.toolbar.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', () => { seedSel = null; objSel = null; setTool('hand'); }));
    el.toolbar.querySelectorAll('[data-obj]').forEach((b) => b.addEventListener('click', () => { objSel = b.dataset.obj; setTool('place'); }));
  }

  function dropsHTML(water) {
    const n = WATER_DROPS[water];
    let h = '';
    for (let k = 0; k < 3; k++) h += `<img class="mini${k < n ? '' : ' off'}" src="${GSPR.url('drop', 2)}" alt="">`;
    return h;
  }

  function seedTip(P) {
    if (S.level < P.level) return `<div class="tt-title">???</div><div class="tt-line">Es desbloqueja al nivell <b>${P.level}</b>.</div>`;
    return `<div class="tt-head"><img src="${GSPR.url(P.id, 3)}" alt=""><div><div class="tt-title">${P.name}</div><div class="tt-sub"><i>${P.latin}</i></div></div></div>
      <div class="tt-flavor">${P.fact}</div>
      <div class="tt-line">Llavor: <b>${P.seed}</b> · Es ven a <b>${sellPrice(P.id)}</b></div>
      <div class="tt-line">Creix en <b>${PX.fmtTime(P.grow / soilMult())}</b>${P.regrow ? ` · torna a ${P.kind === 'flor' ? 'florir' : 'donar fruit'} cada <b>${PX.fmtTime(P.regrow / soilMult())}</b>` : ''}</div>
      <div class="tt-line">Aigua: <b>${WATER_LABEL[P.water]}</b> · ${P.xp} XP per collita</div>`;
  }

  function renderSeeds() {
    const box = $('#tab-seeds');
    let html = '<h2>Llavors</h2><p class="muted small">Tria\'n una i fes clic en una parcel·la buida. Pots arrossegar per sembrar-ne moltes.</p><div class="seed-list">';
    for (const P of PLANTS) {
      const locked = S.level < P.level;
      const cant = !locked && S.coins < P.seed;
      html += `<div class="seed-card${seedSel === P.id ? ' sel' : ''}${locked ? ' locked' : ''}${cant ? ' cant' : ''}" data-seed="${P.id}">
        <div class="seed-icon"><img src="${locked ? GSPR.url(P.id, 3, null, '#1b2a22') : GSPR.url(P.id, 3)}" alt=""></div>
        <div class="seed-info">
          <div class="seed-name">${locked ? '???' : P.name} <span class="kind">${locked ? '' : KIND_LABEL[P.kind]}</span></div>
          ${locked ? `<div class="muted">Nivell ${P.level}</div>` : `<div class="seed-stats"><span><img class="mini" src="${COIN}" alt="">${P.seed}</span><span>Es ven a ${sellPrice(P.id)}</span><span>${PX.fmtTime(P.grow / soilMult())}</span><span class="drops">${dropsHTML(P.water)}</span></div>`}
          ${!locked && P.regrow ? `<div class="tag">${P.kind === 'flor' ? 'Torna a florir' : 'Dona fruit moltes vegades'}</div>` : ''}
        </div>
      </div>`;
    }
    html += '</div>';
    if (!UI.setHTML(box, html)) return;
    box.querySelectorAll('[data-seed]').forEach((c) => {
      c.onclick = () => selectSeed(c.dataset.seed);
      UI.bindTip(c, () => seedTip(PLANT[c.dataset.seed]));
    });
  }

  function renderMarket() {
    const box = $('#tab-market');
    let html = `<h2>Comandes dels veïns</h2>
      <label class="check"><input type="checkbox" id="autosell" ${S.autoSell ? 'checked' : ''}> Ven en collir (guarda el que demanen les comandes)</label>
      <div class="orders">`;
    S.orders.forEach((o, idx) => {
      const ok = canDeliver(o);
      html += `<div class="order${ok ? ' ready' : ''}">
        <div class="order-head"><img src="${GSPR.url('face', 3, { H: o.hair, X: o.shirt })}" alt="">
          <div><div class="who">${o.who}</div><div class="line">«${o.line}»</div></div></div>
        <div class="order-items">${o.items.map((it) => {
          const have = S.inv.items[it.id] || 0;
          return `<span class="oi${have >= it.q ? ' ok' : ''}" title="${PLANT[it.id].name}"><img src="${GSPR.url(it.id, 2)}" alt="">${Math.min(have, it.q)}/${it.q}</span>`;
        }).join('')}</div>
        <div class="order-foot"><span><img class="mini" src="${COIN}" alt=""><b>${fmt(o.coins)}</b> · ${o.xp} XP</span>
          <span><button class="px-btn tiny" data-discard="${idx}" title="Rebutja la comanda">X</button>
          <button class="px-btn small green" data-deliver="${idx}" ${ok ? '' : 'disabled'}>Entrega</button></span></div>
      </div>`;
    });
    for (let k = S.orders.length; k < maxOrders(); k++) {
      html += '<div class="order empty">Aviat arribarà un altre veí amb una comanda…</div>';
    }
    html += '</div><h2>Cistella</h2>';
    const items = PLANTS.filter((p) => (S.inv.items[p.id] || 0) > 0);
    if (!items.length) html += '<p class="muted">La cistella és buida. A collir!</p>';
    else {
      const total = sellableTotal();
      html += '<div class="basket">';
      for (const P of items) {
        const n = S.inv.items[P.id];
        const need = neededForOrders(P.id);
        html += `<div class="b-row"><img src="${GSPR.url(P.id, 2)}" alt=""><span class="b-name">${P.name} <b>x${n}</b>${need ? ` <span class="muted small">(comandes: ${need})</span>` : ''}</span>
          <span class="b-price"><img class="mini" src="${COIN}" alt="">${sellPrice(P.id)}</span>
          <button class="px-btn tiny" data-sell="${P.id}" data-n="1">Ven 1</button>
          <button class="px-btn tiny gold" data-sell="${P.id}" data-n="${n}">Tot</button></div>`;
      }
      html += `</div><button class="px-btn gold sell-all" id="sell-all" ${total ? '' : 'disabled'}>Ven la cistella · ${fmt(total)}</button>
        <p class="muted small">Es guarda el que demanen les comandes.</p>`;
    }
    if (!UI.setHTML(box, html)) return;
    const auto = $('#autosell');
    if (auto) auto.onchange = () => {
      S.autoSell = auto.checked;
      if (S.autoSell) Object.keys(S.inv.items).forEach(autoSell);
      dirty = true;
    };
    box.querySelectorAll('[data-deliver]').forEach((b) => { b.onclick = () => deliver(+b.dataset.deliver); });
    box.querySelectorAll('[data-discard]').forEach((b) => { b.onclick = () => discard(+b.dataset.discard); });
    box.querySelectorAll('[data-sell]').forEach((b) => { b.onclick = () => sell(b.dataset.sell, +b.dataset.n); });
    const sa = $('#sell-all');
    if (sa) sa.onclick = sellAll;
  }

  function shopCard({ icon, name, desc, cost, locked, lockText, owned, btn, action, data, done }) {
    return `<div class="shop-card${locked ? ' locked' : ''}${done ? ' done' : ''}">
      <img src="${icon}" alt="">
      <div><div class="sc-name">${locked ? '???' : name}${owned ? ` <span class="muted">· en tens ${owned}</span>` : ''}</div>
      <div class="sc-desc">${locked ? lockText : desc}</div></div>
      <div class="sc-buy">${done ? '<span class="ok">COMPRADA</span>' : locked ? '' :
        `<button class="px-btn small gold" data-${action}="${data}" ${S.coins < cost ? 'disabled' : ''}><img src="${COIN}" alt="">${fmt(cost)}</button>`}${btn || ''}</div>
    </div>`;
  }

  function renderShop() {
    const box = $('#tab-shop');
    let html = '<h2>Adob</h2>';
    html += shopCard({
      icon: GSPR.url('bag', 3), name: 'Sac d\'adob', cost: ABONO_COST, action: 'abono', data: 1,
      desc: 'La planta adobada creix el doble de ràpid fins que la culls.', owned: S.inv.abono,
      locked: S.level < 2, lockText: 'Es desbloqueja al nivell 2.',
      btn: S.level >= 2 ? `<button class="px-btn tiny" data-abono="5" ${S.coins < ABONO_COST * 5 ? 'disabled' : ''}>x5</button>` : '',
    });
    html += '<h2>Objectes per al jardí</h2><p class="muted small">Ocupen una parcel·la. Amb la pala els pots recollir i canviar de lloc.</p>';
    for (const O of OBJECTS) {
      const placed = S.plots.filter((p) => p.obj && p.obj.id === O.id).length;
      const owned = placed + (S.inv.objs[O.id] || 0);
      html += shopCard({
        icon: GSPR.url(O.id, 3), name: O.name, desc: O.desc, cost: O.cost, action: 'obj', data: O.id, owned,
        locked: S.level < O.level, lockText: `Es desbloqueja al nivell ${O.level}.`,
      });
    }
    html += '<h2>Millores</h2>';
    for (const U of G_UPGRADES) {
      const done = hasUpg(U.id);
      const locked = !done && (S.level < U.level || (U.req && !hasUpg(U.req)));
      html += shopCard({
        icon: GSPR.url(U.icon, 3, U.over || null), name: U.name, desc: U.desc, cost: U.cost, action: 'upg', data: U.id, done,
        locked, lockText: S.level < U.level ? `Es desbloqueja al nivell ${U.level}.` : U.req ? `Abans necessites: ${GUPG[U.req].name}.` : '',
      });
    }
    html += `<h2>Terreny</h2><p class="muted">Tens <b>${ownedPlots()}</b> de ${N} parcel·les. Fes clic en una parcel·la amb cartell per preparar-la: la següent costa <b>${fmt(plotCost())}</b> monedes.</p>`;
    if (!UI.setHTML(box, html)) return;
    box.querySelectorAll('[data-abono]').forEach((b) => { b.onclick = () => buyAbono(+b.dataset.abono); });
    box.querySelectorAll('[data-obj]').forEach((b) => { b.onclick = () => buyObject(b.dataset.obj); });
    box.querySelectorAll('[data-upg]').forEach((b) => { b.onclick = () => buyUpgrade(b.dataset.upg); });
  }

  function renderHerb() {
    const box = $('#tab-herb');
    const found = PLANTS.filter((p) => S.herb[p.id]).length;
    let html = `<h2>Herbari · ${found}/${PLANTS.length} descobertes</h2><p class="muted small">Cull cada planta almenys un cop per afegir-la a la teva col·lecció.</p><div class="herb">`;
    for (const P of PLANTS) {
      const n = S.herb[P.id] || 0;
      if (!n) {
        html += `<div class="herb-card locked"><img src="${GSPR.url(P.id, 3, null, '#1b2a22')}" alt=""><div><div class="h-name">???</div><div class="muted small">${S.level >= P.level ? 'Conrea-la i cull-la per descobrir-la.' : `Nivell ${P.level}`}</div></div></div>`;
      } else {
        html += `<div class="herb-card"><img src="${GSPR.url(P.id, 3)}" alt=""><div>
          <div class="h-name">${P.name} <span class="kind">${KIND_LABEL[P.kind]}</span></div>
          <div class="h-latin">${P.latin}</div>
          <div class="h-fact">${P.fact}</div>
          <div class="muted small">Collides: <b>${fmt(n)}</b></div></div></div>`;
      }
    }
    html += '</div>';
    UI.setHTML(box, html);
  }

  function renderAll() {
    renderToolbar();
    if (tab === 'seeds') renderSeeds();
    if (tab === 'market') renderMarket();
    if (tab === 'shop') renderShop();
    if (tab === 'herb') renderHerb();
    const ready = S.orders.some(canDeliver);
    const bm = $('#badge-market');
    bm.classList.toggle('show', ready && tab !== 'market');
    bm.textContent = '!';
  }

  function switchTab(name) {
    tab = name;
    $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + name));
    UI.hideTip();
    SND.click();
    dirty = true;
  }

  function updateHUD() {
    UI.setText(el.coins, fmt(Math.floor(S.coins)));
    UI.setText(el.level, S.level);
    const need = xpNeed(S.level);
    el.xpfill.style.width = Math.min(100, (S.xp / need) * 100).toFixed(1) + '%';
    UI.setText(el.xptext, `${fmt(S.xp)}/${fmt(need)} XP`);
    const w = WEATHER[S.weather.type];
    const src = GSPR.url(w.icon, 2);
    if (el.wIcon._src !== src) { el.wIcon._src = src; el.wIcon.src = src; }
    UI.setText(el.wName, w.name);
    const d = new Date();
    UI.setText(el.clock, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
  }

  function plotTip(i) {
    if (i < 0) return null;
    const plot = S.plots[i];
    if (!plot.unlocked) return `<div class="tt-title">Terreny sense preparar</div><div class="tt-line">Fes-hi clic per preparar-lo per <b>${fmt(plotCost())}</b> monedes.</div>`;
    if (plot.obj) {
      const O = OBJ[plot.obj.id];
      let extra = '';
      if (O.id === 'compostera') extra = `<div class="tt-line">Adob a punt: <b>${plot.obj.stock || 0}/3</b>${(plot.obj.stock || 0) < 3 ? ` · el següent d'aquí a ${PX.fmtTime(240 - (plot.obj.t || 0))}` : ''}</div>`;
      return `<div class="tt-head"><img src="${GSPR.url(O.id, 3)}" alt=""><div class="tt-title">${O.name}</div></div><div class="tt-line">${O.desc}</div>${extra}<div class="tt-flavor">Fes servir la pala per recollir-lo.</div>`;
    }
    const pl = plot.plant;
    if (!pl) {
      return `<div class="tt-title">Parcel·la buida</div><div class="tt-line">${seedSel && tool === 'hand' ? `Fes clic per sembrar <b>${PLANT[seedSel].name}</b>.` : 'Tria una llavor per sembrar-la aquí.'}</div>${cover.water.has(i) ? '<div class="tt-good">Regada per un aspersor</div>' : ''}`;
    }
    const P = PLANT[pl.id];
    const st = GardenScene.stageOf(pl.p);
    let html = `<div class="tt-head"><img src="${GSPR.url(P.id, 3)}" alt=""><div><div class="tt-title">${P.name}</div><div class="tt-sub">${STAGE_NAMES[st]}</div></div></div>`;
    if (st < 4) {
      const rate = baseRate(pl) * growMult(i, false);
      const left = (1 - pl.p) / rate;
      html += `<div class="bar"><div style="width:${(pl.p * 100).toFixed(0)}%"></div></div>`;
      html += `<div class="tt-line">Creixement: <b>${Math.floor(pl.p * 100)}%</b>${pl.water > 0 ? ` · a punt d'aquí a ~${PX.fmtTime(left)}` : ''}</div>`;
      const dr = drainRate(pl, false);
      const waterLeft = dr > 0 ? pl.water / dr : Infinity;
      html += `<div class="tt-line ${pl.water <= 0 ? 'tt-bad' : ''}">Aigua: <b>${Math.ceil(pl.water)}%</b> ${pl.water <= 0 ? '· Té set! No creix.' : waterLeft < left && !cover.water.has(i) ? '· Caldrà regar-la més' : ''}</div>`;
      if (pl.fert) html += '<div class="tt-good">Adobada: creix x2</div>';
      if (cover.bees.has(i)) html += '<div class="tt-good">Pol·linitzada per abelles: +30%</div>';
      if (cover.water.has(i)) html += '<div class="tt-good">Regada per un aspersor</div>';
      if (plot.snail) html += '<div class="tt-bad">Un cargol! Creix a la meitat. Fes-hi clic per treure\'l.</div>';
    } else {
      html += `<div class="tt-good">Fes clic per collir-la · es ven a ${sellPrice(P.id)}</div>`;
    }
    return html;
  }
  const plotTipFn = () => plotTip(hover);

  /* =======================================================
     DESAT
     ======================================================= */
  function save() {
    S.lastSave = Date.now();
    PX.store.set(SAVE_KEY, S);
  }
  function load() {
    const o = PX.store.get(SAVE_KEY, null);
    if (!o || !Array.isArray(o.plots) || o.plots.length !== N) return false;
    const f = freshState();
    S = Object.assign(f, o);
    S.inv = Object.assign(f.inv, o.inv || {});
    S.inv.items = Object.fromEntries(Object.entries((o.inv && o.inv.items) || {}).filter(([id]) => PLANT[id]));
    S.inv.objs = Object.assign({}, (o.inv && o.inv.objs) || {});
    S.herb = Object.fromEntries(Object.entries(o.herb || {}).filter(([id]) => PLANT[id]));
    S.stats = Object.assign(f.stats, o.stats || {});
    S.tips = Object.assign({}, o.tips || {});
    S.plots = o.plots.map((p) => ({
      unlocked: !!p.unlocked,
      plant: p.plant && PLANT[p.plant.id] ? p.plant : null,
      obj: p.obj && OBJ[p.obj.id] ? p.obj : null,
      snail: !!p.snail && !!(p.plant && PLANT[p.plant.id]),
    }));
    S.upg = (o.upg || []).filter((id) => GUPG[id]);
    S.orders = (o.orders || []).filter((ord) => ord.items && ord.items.every((it) => PLANT[it.id]));
    if (!WEATHER[S.weather && S.weather.type]) S.weather = f.weather;
    return true;
  }

  /* =======================================================
     ENTRADA
     ======================================================= */
  function fitScene() {
    const w = el.holder.clientWidth - 12, h = el.holder.clientHeight - 12;
    if (w <= 0 || h <= 0) return;
    let s = Math.min(w / GardenScene.W, h / GardenScene.H);
    if (s >= 2) s = Math.floor(s * 2) / 2;
    el.wrap.style.width = Math.floor(GardenScene.W * s) + 'px';
    el.wrap.style.height = Math.floor(GardenScene.H * s) + 'px';
  }

  function bindInput() {
    el.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const p = GardenScene.toCanvas(e);
      const i = GardenScene.plotAt(p.x, p.y);
      if (i < 0) return;
      dragging = true;
      lastDrag = i;
      handlePlot(i, false);
    });
    el.canvas.addEventListener('pointermove', (e) => {
      const p = GardenScene.toCanvas(e);
      const i = GardenScene.plotAt(p.x, p.y);
      if (i !== hover) {
        hover = i;
        if (i >= 0) UI.showTip(plotTipFn); else UI.hideTip();
      }
      if (dragging && i >= 0 && i !== lastDrag) {
        lastDrag = i;
        handlePlot(i, true);
      }
    });
    el.canvas.addEventListener('pointerleave', () => { hover = -1; UI.hideTip(); });
    window.addEventListener('pointerup', () => { dragging = false; lastDrag = -1; });

    document.addEventListener('keydown', (e) => {
      if (UI.modalOpen() || e.target.tagName === 'INPUT') return;
      const t = TOOLS.find((x) => x.key === e.key);
      if (t) { setTool(t.id); SND.click(); }
      if (e.key === 'Escape') { seedSel = null; objSel = null; setTool('hand'); }
    });

    $$('.tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
    $('#btn-sound').addEventListener('click', () => { sfx.setEnabled(!sfx.isEnabled()); applySound(); });
    $('#btn-help').addEventListener('click', showHelp);

    new ResizeObserver(fitScene).observe(el.holder);
    window.addEventListener('beforeunload', save);
    document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  }

  function applySound() { $('#btn-sound').textContent = 'SO: ' + (sfx.isEnabled() ? 'SÍ' : 'NO'); }

  const HOWTO = `<ul>
    <li><b>Sembra</b>: tria una llavor a la pestanya Llavors i fes clic en una parcel·la buida.</li>
    <li><b>Rega</b> amb la regadora (tecla 2). Sense aigua, les plantes no creixen. Pots arrossegar per regar-ne moltes!</li>
    <li>Quan una flor <b>brilli</b>, fes-hi clic per collir-la. Va a la cistella.</li>
    <li>Al <b>Mercat</b> pots vendre la cistella o fer les comandes dels veïns, que paguen molt millor.</li>
    <li>Les plantes creixen encara que tanquis el joc… <b>mentre els quedi aigua</b>. Els aspersors ajuden.</li>
    <li>Treu els <b>cargols</b> fent-hi clic a sobre. Quan plou, la pluja rega per tu.</li>
  </ul>`;

  function showHelp() {
    UI.modal('Com cuidar el teu jardí', HOWTO + '<p class="muted small">Dreceres: 1 Mà · 2 Regadora · 3 Adob · 4 Pala · Esc deixa anar.</p>', [
      { text: 'Esborra la partida', cls: 'danger', onClick: () => {
        setTimeout(() => UI.modal('Començar de zero?', '<p>Es perdrà tot el jardí: plantes, monedes, nivells i herbari. No es pot desfer.</p>', [
          { text: 'Cancel·la' },
          { text: 'Esborra-ho tot', cls: 'danger', onClick: () => { PX.store.del(SAVE_KEY); S = freshState(); S.intro = true; recomputeCover(); seedSel = null; objSel = null; setTool('hand'); save(); } },
        ]), 0);
      } },
      { text: 'Entesos!', cls: 'green' },
    ]);
  }

  /* =======================================================
     BUCLES
     ======================================================= */
  function tick() {
    const now = Date.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt <= 0) return;
    if (dt > 30) simulateOffline(dt);
    else step(dt, false);

    if (now >= S.weather.until) rollWeather(false);
    if (now >= S.nextSnail) { spawnSnail(); S.nextSnail = now + (90 + Math.random() * 100) * 1000; }
    if (S.orders.length >= maxOrders()) S.nextOrder = Math.max(S.nextOrder, now + 15000);
    else if (now >= S.nextOrder) {
      S.orders.push(makeOrder());
      S.nextOrder = now + (70 + Math.random() * 50) * 1000;
      SND.click();
      tipOnce('order', 'Una comanda!', 'Un veí et vol comprar coses. Mira-ho a la pestanya Mercat.', GSPR.url('face', 3, { H: '#94b0c2', X: '#b58ae6' }));
      dirty = true;
    }

    if (now >= ambientAt) {
      const phase = GardenScene.dayPhase();
      if (phase === 'night') SND.cricket(); else if (S.weather.type !== 'lluvia') SND.bird();
      ambientAt = now + (8 + Math.random() * 16) * 1000;
    }

    saveAcc += dt;
    if (saveAcc >= 10) { saveAcc = 0; save(); }
    updateHUD();
    if (dirty) { dirty = false; renderAll(); }
    UI.refreshTip();
  }

  let lastFrame = performance.now();
  function frame(t) {
    const dt = Math.min(0.1, (t - lastFrame) / 1000);
    lastFrame = t;
    const state = { plots: S.plots, weather: S.weather.type, phase: GardenScene.dayPhase(), raining: S.weather.type === 'lluvia' };
    GardenScene.update(dt, state);
    GardenScene.draw(state, hover);
    requestAnimationFrame(frame);
  }

  /* =======================================================
     ARRENCADA
     ======================================================= */
  function boot() {
    $('#hud-coin').src = GSPR.url('coin', 3);
    $('#logo').src = GSPR.url('margarida', 2);
    $('#favicon').href = GSPR.url('margarida', 2);
    GardenScene.init(el.canvas);

    const loaded = load();
    if (!loaded) S = freshState();
    recomputeCover();

    let summary = null;
    if (loaded) {
      const away = (Date.now() - S.lastSave) / 1000;
      if (away > 60) {
        const readyBefore = S.plots.filter((p) => p.plant && p.plant.p >= 1).length;
        const ordersBefore = S.orders.length;
        simulateOffline(away);
        const ready = S.plots.filter((p) => p.plant && p.plant.p >= 1).length;
        const thirsty = S.plots.filter((p) => p.plant && p.plant.p < 1 && p.plant.water <= 0).length;
        summary = { away, ready, newReady: ready - readyBefore, thirsty, orders: S.orders.length - ordersBefore };
      }
    }
    lastTick = Date.now();

    bindInput();
    applySound();
    setTool('hand');
    fitScene();
    updateHUD();
    renderAll();

    if (!S.intro) {
      S.intro = true;
      UI.modal('Benvinguda al teu jardí, Mi niñaa!', `
        <p>Aquest jardí és tot teu, <b>Charlote</b>. Comença petitet, però amb amor pot arribar a ser el jardí més bonic del barri, ple de flors de veritat.</p>
        ${HOWTO}
        <p>Ja t'he deixat una <b>margarida</b> plantada. Comença per regar-la!</p>`, [{ text: 'A plantar flors!', cls: 'green', onClick: () => { setTool('water'); } }]);
      save();
    } else if (summary) {
      const lines = [];
      if (summary.ready) lines.push(`<li><b>${summary.ready}</b> ${summary.ready === 1 ? 'planta està a punt' : 'plantes estan a punt'} per collir.</li>`);
      if (summary.thirsty) lines.push(`<li><b>${summary.thirsty}</b> ${summary.thirsty === 1 ? 'planta té' : 'plantes tenen'} set.</li>`);
      if (summary.orders > 0) lines.push(`<li>${summary.orders === 1 ? 'Ha arribat <b>1</b> comanda nova' : `Han arribat <b>${summary.orders}</b> comandes noves`}.</li>`);
      if (!lines.length) lines.push('<li>Tot segueix tranquil al jardí.</li>');
      UI.modal(`Hola de nou, ${nick()}!`, `<p>Has estat fora <b>${PX.fmtTime(summary.away)}</b>. Mentrestant:</p><ul>${lines.join('')}</ul>`, [{ text: 'Al jardí!', cls: 'green' }]);
    }

    setInterval(tick, 100);
    requestAnimationFrame(frame);
  }

  boot();
})();
