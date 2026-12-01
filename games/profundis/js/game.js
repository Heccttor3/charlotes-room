'use strict';
/* =========================================================
   PROFUNDIS · Lógica principal e interfaz
   ========================================================= */
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const SAVE_KEY = 'profundis_save_v1';
  const GEM_DIV = 1e6;          // oro total necesario para la 1ª gema (crece en raíz cuadrada)
  const GEM_BONUS = 0.03;       // +3% de producción por gema
  const STRATUM_BONUS = 0.10;   // +10% por cada estrato alcanzado
  const COST_GROWTH = 1.15;
  const BUY_AMOUNTS = [1, 10, 100, 'max'];
  const UPG = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
  const RELIC = Object.fromEntries(RELICS.map((r) => [r.id, r]));
  const COIN = spriteURL('coin', 2);
  const GEM = spriteURL('gem', 2);

  const el = {
    gold: $('#gold'), gps: $('#gps'), cp: $('#click-power'), buffs: $('#buffs'),
    stratum: $('#stratum-name'), depth: $('#depth-val'), depthBar: $('#depth-bar'), next: $('#next-stratum'),
    hint: $('#hint'), fx: $('#fx-layer'), tip: $('#tooltip'),
    upgrades: $('#upgrades'), gens: $('#gens'),
    canvas: $('#scene'), wrap: $('#scene-wrap'), holder: $('#scene-holder'),
  };

  let S = null;     // estado guardable
  let D = null;     // valores derivados (multiplicadores)
  let tab = 'shop';
  let veinEl = null, veinTimeout = 0;
  let upgKey = '', shownUpg = [], genRows = [];
  let unseenAch = 0;
  let lastTick = Date.now(), slowAcc = 0, saveAcc = 0, autoAcc = 0;
  const floats = [];

  /* =======================================================
     ESTADO
     ======================================================= */
  function freshState() {
    const now = Date.now();
    return {
      v: 1,
      gold: 0, runEarned: 0, totalEarned: 0,
      gens: GENS.map(() => 0), upg: new Set(),
      clicks: 0, runClicks: 0, clickEarned: 0,
      blockDmg: 0, blockRich: false, blockSeed: (Math.random() * 1e9) | 0,
      stratum: 0, genSeen: 0,
      gemsTotal: 0, gemsSpent: 0, relics: new Set(), ach: new Set(),
      buffs: [],
      stats: { veins: 0, blocks: 0, richBlocks: 0, prestiges: 0, maxStratum: 0, combo: 0, bestGps: 0, start: now, runStart: now },
      settings: { sound: true, particles: true, floats: true },
      buyAmt: 1, nextVein: 0, lastSave: now, intro: false,
    };
  }

  function newRun() {
    S.gold = 0; S.runEarned = 0;
    S.gens = GENS.map(() => 0);
    S.upg = new Set();
    S.runClicks = 0;
    S.blockDmg = 0; S.blockRich = false; S.blockSeed = (Math.random() * 1e9) | 0;
    S.stratum = 0; S.genSeen = 0;
    S.buffs = [];
    S.stats.runStart = Date.now();
    applyMemoria();
  }

  function applyMemoria() {
    if (!S.relics.has('memoria')) return;
    S.gens[0] = Math.max(S.gens[0], 10);
    S.gens[1] = Math.max(S.gens[1], 5);
    S.genSeen = Math.max(S.genSeen, 1);
  }

  /* =======================================================
     CÁLCULOS
     ======================================================= */
  function recalc() {
    const genMult = GENS.map(() => 1);
    let clickMult = 1, clickPct = 0, upgMult = 1, veinTime = 1, veinDur = 1;
    for (const id of S.upg) {
      const u = UPG[id];
      if (!u) continue;
      if (u.kind === 'gen') genMult[u.gen] *= 2;
      else if (u.kind === 'click') { clickMult *= u.mult || 1; clickPct += u.pct || 0; }
      else if (u.kind === 'global') upgMult *= 1 + u.pct;
      else if (u.kind === 'vein') { veinTime *= u.time || 1; veinDur *= u.dur || 1; }
    }
    const R = S.relics;
    if (R.has('pico')) clickMult *= 3;
    if (R.has('iman')) veinTime *= 0.5;
    if (R.has('ojo')) veinDur *= 2;
    let relicMult = 1;
    if (R.has('corazon')) relicMult *= 2;
    if (R.has('corona')) relicMult *= 3;
    const achMult = 1 + (R.has('lampara') ? 0.02 : 0.01) * S.ach.size;
    const gemMult = 1 + GEM_BONUS * S.gemsTotal;
    const stratMult = 1 + STRATUM_BONUS * S.stratum;
    D = {
      genMult, clickMult, clickPct, veinTime, veinDur,
      achMult, gemMult, stratMult, relicMult, upgMult,
      global: upgMult * achMult * gemMult * stratMult * relicMult,
      discount: R.has('contrato') ? 0.9 : 1,
      offline: R.has('reloj') ? 1 : 0.5,
      auto: R.has('martillo') ? 4 : 0,
    };
  }

  const genRate = (i) => GENS[i].prod * D.genMult[i] * D.global;
  function baseGps() {
    let t = 0;
    for (let i = 0; i < GENS.length; i++) t += S.gens[i] * genRate(i);
    return t;
  }
  function buffMult(type) {
    const now = Date.now();
    let m = 1;
    for (const b of S.buffs) if (b.type === type && b.until > now) m *= b.mult;
    return m;
  }
  const hasBuff = (type) => buffMult(type) > 1;
  const gps = () => baseGps() * buffMult('prod');
  const clickPower = () => (D.clickMult + gps() * D.clickPct) * buffMult('click');
  const blockHP = () => 10 + S.stratum * 2;
  const gemsPotential = () => Math.floor(Math.sqrt(S.totalEarned / GEM_DIV));
  const gemsOnReset = () => Math.max(0, gemsPotential() - S.gemsTotal);
  const gemsAvail = () => S.gemsTotal - S.gemsSpent;

  function earn(x) {
    if (!(x > 0)) return;
    S.gold += x;
    S.runEarned += x;
    S.totalEarned += x;
  }

  const unitCost = (i) => GENS[i].base * D.discount * Math.pow(COST_GROWTH, S.gens[i]);
  const costFor = (i, amt) => unitCost(i) * (Math.pow(COST_GROWTH, amt) - 1) / (COST_GROWTH - 1);
  function maxBuy(i) {
    const b = unitCost(i);
    let n = Math.floor(Math.log((S.gold * (COST_GROWTH - 1)) / b + 1) / Math.log(COST_GROWTH));
    while (n > 0 && costFor(i, n) > S.gold) n--;
    return Math.max(0, n);
  }
  const amtFor = (i) => (S.buyAmt === 'max' ? maxBuy(i) : S.buyAmt);

  /* =======================================================
     ACCIONES
     ======================================================= */
  function hitBlock(x, y, auto) {
    const p = clickPower();
    earn(p);
    S.clickEarned += p;
    if (!auto) {
      S.clicks++;
      S.runClicks++;
      Sfx.hit();
      if (S.clicks >= 6) el.hint.classList.add('hide');
    } else {
      Sfx.tick();
    }
    Scene.hit(x, y, auto);
    floatText(x + (Math.random() - 0.5) * 10, y - 4, '+' + fmt(p), auto ? 'auto' : '');
    S.blockDmg++;
    if (S.blockDmg >= blockHP()) breakBlock();
    else Scene.setDamage(S.blockDmg / blockHP());
  }

  function breakBlock() {
    const rich = S.blockRich;
    const bonus = (clickPower() * 10 + gps() * 8) * (rich ? 7 : 1);
    earn(bonus);
    S.stats.blocks++;
    if (rich) S.stats.richBlocks++;
    Scene.breakFx();
    Sfx.brk();
    floatText(Scene.W / 2, 80, (rich ? 'VETA RICA! +' : 'ROCA TRENCADA! +') + fmt(bonus), rich ? 'big rich' : 'big');
    S.blockDmg = 0;
    S.blockRich = Math.random() < 0.07;
    S.blockSeed = (Math.random() * 1e9) | 0;
    Scene.newBlock(S.stratum, S.blockRich, S.blockSeed);
  }

  function buyGen(i) {
    if (i > S.genSeen) return;
    const amt = amtFor(i);
    if (amt < 1) { Sfx.fail(); return; }
    const c = costFor(i, amt);
    if (c > S.gold) { Sfx.fail(); return; }
    S.gold -= c;
    S.gens[i] += amt;
    Sfx.buy();
    recalc();
    Scene.syncWalkers(S.gens, true);
    renderUpgrades();
    updateShop();
    checkAch();
  }

  function buyUpgrade(id) {
    const u = UPG[id];
    if (!u || S.upg.has(id)) return;
    if (u.cost > S.gold) { Sfx.fail(); return; }
    S.gold -= u.cost;
    S.upg.add(id);
    Sfx.upgrade();
    recalc();
    hideTip();
    renderUpgrades(true);
    updateShop();
  }

  function addBuff(type, mult, secs, name) {
    const until = Date.now() + secs * 1000;
    S.buffs = S.buffs.filter((b) => b.type !== type);
    S.buffs.push({ type, mult, until, name });
    if (hasBuff('prod') && hasBuff('click')) S.stats.combo = 1;
  }

  /* ---------- Vetas doradas ---------- */
  function scheduleVein(first) {
    const secs = first ? 20 + Math.random() * 25 : 55 + Math.random() * 85;
    S.nextVein = Date.now() + secs * 1000 * D.veinTime;
  }

  function spawnVein() {
    const v = document.createElement('img');
    v.className = 'vein';
    v.src = spriteURL('nugget', 5);
    v.alt = 'Veta dorada';
    v.draggable = false;
    v.style.left = (10 + Math.random() * 62) + '%';
    v.style.top = (14 + Math.random() * 58) + '%';
    v.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      collectVein(v);
    });
    el.fx.appendChild(v);
    veinEl = v;
    Sfx.vein();
    veinTimeout = setTimeout(() => {
      if (veinEl !== v) return;
      v.classList.add('gone');
      setTimeout(() => v.remove(), 500);
      veinEl = null;
      scheduleVein(false);
    }, 13000);
  }

  function removeVein() {
    clearTimeout(veinTimeout);
    if (veinEl) veinEl.remove();
    veinEl = null;
  }

  function collectVein(v) {
    if (veinEl !== v) return;
    clearTimeout(veinTimeout);
    veinEl = null;
    const x = (parseFloat(v.style.left) / 100) * Scene.W;
    const y = (parseFloat(v.style.top) / 100) * Scene.H;
    v.remove();
    S.stats.veins++;
    Scene.sparkle(x, y, 40);
    Sfx.collect();
    const r = Math.random();
    const nugget = spriteURL('nugget', 3);
    if (r < 0.5) {
      const g = Math.max(gps() * 90, clickPower() * 25, 15) + Math.min(S.gold * 0.12, gps() * 900);
      earn(g);
      floatText(x, y, 'FILÓ! +' + fmt(g), 'vein');
      toast(nugget, 'Un filó!', `Trobes <b>${fmt(g)}</b> d'or.`);
    } else if (r < 0.85) {
      const secs = Math.round(40 * D.veinDur);
      addBuff('prod', 7, secs, 'Febre de l\'or');
      floatText(x, y, 'FEBRE DE L\'OR!', 'vein');
      toast(nugget, 'Febre de l\'or!', `Producció <b>x7</b> durant ${secs} segons.`);
    } else {
      const secs = Math.round(12 * D.veinDur);
      addBuff('click', 50, secs, 'Fúria del pic');
      floatText(x, y, 'FÚRIA DEL PIC!', 'vein');
      toast(nugget, 'Fúria del pic!', `Cops <b>x50</b> durant ${secs} segons. Pica sense parar!`);
    }
    scheduleVein(false);
    checkAch();
  }

  /* ---------- Renacer ---------- */
  function askRebirth() {
    const n = gemsOnReset();
    if (n < 1) return;
    modal('Vols renéixer?', `
      <p>Perdràs l'or, els treballadors i les millores d'aquesta vida.</p>
      <p>Conservaràs els teus <b>assoliments</b>, <b>relíquies</b> i <b>gemmes</b>.</p>
      <p>Obtindràs <span class="gem-gain">+${n}</span> gemmes de l'abisme (<b>+${Math.round(n * GEM_BONUS * 100)}%</b> de producció per sempre).</p>`,
    [
      { text: 'Cancel·la' },
      { text: 'Reneix', cls: 'gem', onClick: () => doRebirth(n) },
    ]);
  }

  function doRebirth(n) {
    S.gemsTotal += n;
    S.stats.prestiges++;
    newRun();
    fullRefresh();
    Scene.flash('#ff77a8', 1);
    Sfx.prestige();
    toast(spriteURL('gem', 4), 'Has renascut', `+${n} gemmes de l'abisme. A per més!`, 'gem');
    checkAch();
    save();
  }

  function buyRelic(id) {
    const r = RELIC[id];
    if (!r || S.relics.has(id)) return;
    if (gemsAvail() < r.cost) { Sfx.fail(); return; }
    S.gemsSpent += r.cost;
    S.relics.add(id);
    if (id === 'memoria') {
      applyMemoria();
      Scene.syncWalkers(S.gens, true);
      renderGens();
    }
    recalc();
    Sfx.upgrade();
    toast(r.icon(), 'Relíquia aconseguida', r.name, 'gem');
    renderPrestige();
    checkAch();
    save();
  }

  /* ---------- Progreso: estratos, desbloqueos, logros ---------- */
  function checkStratum() {
    const d = depthOf(S.runEarned);
    let idx = S.stratum;
    while (idx + 1 < STRATA.length && d >= STRATA[idx + 1].depth) idx++;
    if (idx === S.stratum) return;
    S.stratum = idx;
    S.stats.maxStratum = Math.max(S.stats.maxStratum, idx);
    recalc();
    Scene.setStratum(idx);
    Scene.newBlock(idx, S.blockRich, S.blockSeed);
    Scene.setDamage(S.blockDmg / blockHP());
    Scene.flash(STRATA[idx].light, 0.9);
    Sfx.stratum();
    toast(iconURL('trophy', '#73eff7', { X: '#73eff7', x: '#41a6f6' }), 'Nou estrat!',
      `<b>${STRATA[idx].name}</b> · +${Math.round(STRATUM_BONUS * 100)}% de producció`, 'stratum');
  }

  function updateGenSeen() {
    let changed = false;
    while (S.genSeen < GENS.length - 1) {
      const n = S.genSeen + 1;
      if (S.gens[n] > 0 || S.runEarned >= GENS[n].base * 0.4) { S.genSeen = n; changed = true; }
      else break;
    }
    if (changed) renderGens();
  }

  function checkAch() {
    const g = gps();
    let got = 0;
    for (const a of ACH) {
      if (S.ach.has(a.id) || !a.test(S, g)) continue;
      S.ach.add(a.id);
      got++;
      unseenAch++;
      toast(a.icon(), 'Assoliment desbloquejat!', a.name, 'ach');
    }
    if (got) {
      recalc();
      Sfx.ach();
      if (tab === 'ach') renderAch();
    }
  }

  /* =======================================================
     GUARDADO
     ======================================================= */
  function serialize() {
    return JSON.stringify({ ...S, upg: [...S.upg], relics: [...S.relics], ach: [...S.ach] });
  }

  function parseSave(str) {
    const o = JSON.parse(str);
    if (!o || typeof o !== 'object' || !Array.isArray(o.gens)) throw new Error('Partida no válida');
    const f = freshState();
    const s = Object.assign(f, o);
    const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d);
    s.gold = num(o.gold); s.runEarned = num(o.runEarned); s.totalEarned = num(o.totalEarned);
    s.gens = GENS.map((_, i) => Math.floor(num(o.gens[i])));
    s.upg = new Set((o.upg || []).filter((id) => UPG[id]));
    s.relics = new Set((o.relics || []).filter((id) => RELIC[id]));
    s.ach = new Set(o.ach || []);
    s.stats = Object.assign(freshState().stats, o.stats || {});
    s.settings = Object.assign(freshState().settings, o.settings || {});
    s.buffs = Array.isArray(o.buffs) ? o.buffs.filter((b) => b && b.until > Date.now()) : [];
    s.stratum = Math.min(STRATA.length - 1, Math.floor(num(o.stratum)));
    s.genSeen = Math.min(GENS.length - 1, Math.floor(num(o.genSeen)));
    if (!BUY_AMOUNTS.includes(s.buyAmt)) s.buyAmt = 1;
    return s;
  }

  function save() {
    S.lastSave = Date.now();
    try { localStorage.setItem(SAVE_KEY, serialize()); } catch (e) { /* almacenamiento no disponible */ }
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      S = parseSave(raw);
      return true;
    } catch (e) {
      return false;
    }
  }

  const encodeSave = () => btoa(unescape(encodeURIComponent(serialize())));
  const decodeSave = (txt) => parseSave(decodeURIComponent(escape(atob(txt.trim()))));

  /* =======================================================
     INTERFAZ
     ======================================================= */
  function setText(node, t) {
    t = String(t);
    if (node._t !== t) { node._t = t; node.textContent = t; }
  }

  /* ---------- Tooltip ---------- */
  let tipFn = null, mx = 0, my = 0;
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (tipFn) placeTip();
  });
  function bindTip(node, fn) {
    node.addEventListener('mouseenter', () => {
      tipFn = fn;
      el.tip.innerHTML = fn();
      el.tip.style.display = 'block';
      placeTip();
    });
    node.addEventListener('mouseleave', () => { if (tipFn === fn) hideTip(); });
  }
  function hideTip() { tipFn = null; el.tip.style.display = 'none'; }
  function placeTip() {
    const r = el.tip.getBoundingClientRect();
    let x = mx - r.width - 18;
    if (x < 8) x = mx + 18;
    let y = my - 12;
    if (y + r.height > innerHeight - 8) y = innerHeight - r.height - 8;
    el.tip.style.left = x + 'px';
    el.tip.style.top = Math.max(8, y) + 'px';
  }
  function refreshTip() {
    if (!tipFn) return;
    const h = tipFn();
    if (el.tip._h !== h) { el.tip._h = h; el.tip.innerHTML = h; placeTip(); }
  }

  function upgTip(u) {
    const can = S.gold >= u.cost;
    return `<div class="tt-head"><img src="${u.icon()}" alt=""><div><div class="tt-title">${u.name}</div><div class="tt-sub">${u.sub}</div></div></div>
      <div class="tt-desc">${u.desc}</div>
      ${u.flavor ? `<div class="tt-flavor">«${u.flavor}»</div>` : ''}
      <div class="tt-cost ${can ? '' : 'no'}"><img src="${COIN}" alt="">${fmt(u.cost)}</div>`;
  }

  function genTip(i) {
    const g = GENS[i];
    if (i > S.genSeen) return '<div class="tt-title">???</div><div class="tt-desc">Continua excavant per descobrir aquest treballador.</div>';
    const each = genRate(i), n = S.gens[i], tot = each * n, all = baseGps();
    const pct = all > 0 ? ((tot / all) * 100).toFixed(1).replace('.', ',') : '0';
    return `<div class="tt-head"><img src="${spriteURL(g.sprite, 3)}" alt="" style="width:auto;height:auto"><div><div class="tt-title">${g.name}</div><div class="tt-sub">En tens ${n}</div></div></div>
      <div class="tt-flavor">${g.desc}</div>
      <div class="tt-line">Cadascun produeix <b>${fmt(each)}</b> or/s</div>
      ${n > 0 ? `<div class="tt-line">Els ${n} produeixen <b>${fmt(tot)}</b> or/s (${pct}% del total)</div>` : ''}`;
  }

  /* ---------- Números flotantes ---------- */
  function floatText(x, y, text, cls = '') {
    const important = /big|vein/.test(cls);
    if (!S.settings.floats && !important) return;
    const f = document.createElement('div');
    f.className = 'float ' + cls;
    f.textContent = text;
    f.style.left = (x / Scene.W) * 100 + '%';
    f.style.top = (y / Scene.H) * 100 + '%';
    el.fx.appendChild(f);
    floats.push(f);
    if (floats.length > 40) floats.shift().remove();
    f.addEventListener('animationend', () => {
      f.remove();
      const k = floats.indexOf(f);
      if (k >= 0) floats.splice(k, 1);
    });
  }

  /* ---------- Avisos ---------- */
  function toast(icon, title, text, cls = '') {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast px-box ' + cls;
    t.innerHTML = `${icon ? `<img src="${icon}" alt="">` : ''}<div><div class="t-title">${title}</div><div class="t-text">${text}</div></div>`;
    box.appendChild(t);
    while (box.children.length > 5) box.firstChild.remove();
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 400);
    }, 4200);
  }

  /* ---------- Modal ---------- */
  function modal(title, html, buttons) {
    const back = $('#modal-back');
    const box = $('#modal');
    box.innerHTML = `<h2>${title}</h2><div class="modal-body">${html}</div><div class="modal-btns"></div>`;
    const btns = box.querySelector('.modal-btns');
    for (const b of buttons) {
      const btn = document.createElement('button');
      btn.className = 'px-btn' + (b.cls ? ' ' + b.cls : '');
      btn.textContent = b.text;
      btn.addEventListener('click', () => {
        if (b.onClick && b.onClick() === false) return;
        closeModal();
      });
      btns.appendChild(btn);
    }
    back.classList.add('show');
    hideTip();
  }
  function closeModal() { $('#modal-back').classList.remove('show'); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  /* ---------- HUD ---------- */
  function updateHUD() {
    setText(el.gold, fmt(Math.floor(S.gold)));
    setText(el.gps, fmt(gps()));
    setText(el.cp, fmt(clickPower()));

    const d = depthOf(S.runEarned);
    const cur = STRATA[S.stratum], nxt = STRATA[S.stratum + 1];
    setText(el.stratum, cur.name);
    setText(el.depth, Math.floor(d).toLocaleString('es-ES') + ' m');
    if (nxt) {
      const p = Math.min(1, (d - cur.depth) / (nxt.depth - cur.depth));
      el.depthBar.style.width = (p * 100).toFixed(1) + '%';
      setText(el.next, `Següent: ${nxt.name} (${nxt.depth.toLocaleString('ca-ES')} m)`);
    } else {
      el.depthBar.style.width = '100%';
      setText(el.next, 'Has arribat al fons!');
    }

    const now = Date.now();
    const html = S.buffs
      .filter((b) => b.until > now)
      .map((b) => `<div class="buff ${b.type}">${b.name} x${b.mult} · ${Math.ceil((b.until - now) / 1000)}s</div>`)
      .join('');
    if (el.buffs._h !== html) { el.buffs._h = html; el.buffs.innerHTML = html; }
  }

  /* ---------- Tienda ---------- */
  function availableUpgrades() {
    return UPGRADES.filter((u) => !S.upg.has(u.id) && u.unlock(S)).sort((a, b) => a.cost - b.cost);
  }

  function renderUpgrades(force) {
    const list = availableUpgrades();
    const key = list.map((u) => u.id).join(',');
    if (!force && key === upgKey) return;
    upgKey = key;
    if (tipFn && el.upgrades.contains(document.querySelector('.upg:hover'))) hideTip();
    el.upgrades.innerHTML = '';
    shownUpg = [];
    if (!list.length) {
      el.upgrades.innerHTML = '<p class="empty">Continua excavant per descobrir millores…</p>';
      return;
    }
    for (const u of list) {
      const node = document.createElement('div');
      node.className = 'upg';
      node.innerHTML = `<img src="${u.icon()}" alt="">`;
      node.addEventListener('click', () => buyUpgrade(u.id));
      bindTip(node, () => upgTip(u));
      el.upgrades.appendChild(node);
      shownUpg.push({ u, node });
    }
    updateShop();
  }

  function renderGens() {
    if (tipFn && document.querySelector('.gen:hover')) hideTip();
    el.gens.innerHTML = '';
    genRows = [];
    const last = Math.min(GENS.length - 1, S.genSeen + 1);
    for (let i = 0; i <= last; i++) {
      const g = GENS[i];
      const locked = i > S.genSeen;
      const row = document.createElement('div');
      row.className = 'gen' + (locked ? ' locked' : '');
      const img = locked ? spriteURL(g.sprite, 3, null, '#0b0c14') : spriteURL(g.sprite, 3);
      row.innerHTML = `
        <div class="gen-icon"><img src="${img}" alt=""></div>
        <div class="gen-info">
          <div class="gen-name">${locked ? '???' : g.name}</div>
          <div class="gen-cost"><img src="${COIN}" alt=""><span></span></div>
        </div>
        <div class="gen-owned"></div>`;
      if (!locked) row.addEventListener('click', () => buyGen(i));
      bindTip(row, () => genTip(i));
      el.gens.appendChild(row);
      genRows.push({ i, locked, row, cost: row.querySelector('.gen-cost span'), owned: row.querySelector('.gen-owned') });
    }
    updateShop();
  }

  function updateShop() {
    for (const r of genRows) {
      if (r.locked) {
        setText(r.cost, fmt(unitCost(r.i)));
        r.row.classList.toggle('cant', true);
        continue;
      }
      const amt = amtFor(r.i);
      const shown = Math.max(1, amt);
      const c = costFor(r.i, shown);
      r.row.classList.toggle('cant', !(amt >= 1 && c <= S.gold));
      setText(r.cost, (shown > 1 ? `x${shown} · ` : '') + fmt(c));
      setText(r.owned, S.gens[r.i] || '');
    }
    for (const { u, node } of shownUpg) node.classList.toggle('cant', u.cost > S.gold);
  }

  function renderBuyAmt() {
    const box = $('#buy-amount');
    box.innerHTML = '';
    for (const a of BUY_AMOUNTS) {
      const b = document.createElement('button');
      b.className = 'px-btn tiny' + (S.buyAmt === a ? ' sel' : '');
      b.textContent = a === 'max' ? 'MAX' : 'x' + a;
      b.addEventListener('click', () => { S.buyAmt = a; renderBuyAmt(); updateShop(); });
      box.appendChild(b);
    }
  }

  /* ---------- Renacer ---------- */
  function renderPrestige() {
    const box = $('#tab-prestige');
    box.innerHTML = `
      <h2>Gemmes de l'Abisme</h2>
      <div class="gem-hero">
        <img src="${spriteURL('gem', 6)}" alt="">
        <div>
          <div class="gem-count"><span id="gem-avail"></span> <small>disponibles</small></div>
          <div class="muted">Aconseguides en total: <b id="gem-total"></b><br>Bonus permanent: <b id="gem-bonus"></b> de producció</div>
        </div>
      </div>
      <div class="rebirth">
        <p>En <b>renéixer</b> comences de zero: perds l'or, els treballadors i les millores d'aquesta vida.
        A canvi guanyes <b>gemmes de l'abisme</b>: cadascuna dona <b>+3% de producció</b> per sempre i serveixen per comprar relíquies.</p>
        <p>Gemmes si reneixes ara: <span id="gem-gain" class="gem-gain"></span></p>
        <p class="muted" id="gem-next"></p>
        <button class="px-btn gem" id="btn-rebirth">Reneix</button>
      </div>
      <h2>Relíquies</h2>
      <p class="muted small">Es compren amb gemmes i no es perden mai.</p>
      <div id="relics"></div>`;
    $('#btn-rebirth').addEventListener('click', askRebirth);
    const list = $('#relics');
    for (const r of RELICS) {
      const own = S.relics.has(r.id);
      const row = document.createElement('div');
      row.className = 'relic' + (own ? ' owned' : '');
      row.innerHTML = `<img src="${r.icon()}" alt="">
        <div><div class="r-name">${r.name}</div><div class="r-desc">${r.desc}</div></div>
        ${own ? '<div class="r-own">ACTIVA</div>' : `<button class="px-btn gem small" data-id="${r.id}"><img src="${GEM}" alt="">${r.cost}</button>`}`;
      list.appendChild(row);
    }
    list.querySelectorAll('button[data-id]').forEach((b) => b.addEventListener('click', () => buyRelic(b.dataset.id)));
    updatePrestige();
  }

  function updatePrestige() {
    const avail = $('#gem-avail');
    if (!avail) return;
    setText(avail, fmt(gemsAvail()));
    setText($('#gem-total'), fmt(S.gemsTotal));
    setText($('#gem-bonus'), '+' + fmt(S.gemsTotal * GEM_BONUS * 100) + '%');
    const gain = gemsOnReset();
    setText($('#gem-gain'), '+' + fmt(gain));
    const nextAt = Math.pow(gemsPotential() + 1, 2) * GEM_DIV;
    setText($('#gem-next'), gain < 1
      ? `Necessites ${fmt(nextAt)} d'or total per a la propera gemma (en portes ${fmt(S.totalEarned)}).`
      : `Següent gemma extra quan arribis a ${fmt(nextAt)} d'or total.`);
    $('#btn-rebirth').disabled = gain < 1;
    $$('#relics button[data-id]').forEach((b) => { b.disabled = RELIC[b.dataset.id].cost > gemsAvail(); });
  }

  /* ---------- Logros y estadísticas ---------- */
  function renderAch() {
    const grid = $('#ach-grid');
    if (tipFn && grid.querySelector('.ach:hover')) hideTip();
    grid.innerHTML = '';
    for (const a of ACH) {
      const got = S.ach.has(a.id);
      const cell = document.createElement('div');
      cell.className = 'ach' + (got ? '' : ' locked');
      cell.innerHTML = `<img src="${a.icon()}" alt="">`;
      bindTip(cell, () => (got
        ? `<div class="tt-title">${a.name}</div><div class="tt-desc">${a.desc}</div><div class="tt-good">Aconseguit · +${S.relics.has('lampara') ? 2 : 1}% producció</div>`
        : `<div class="tt-title">???</div><div class="tt-desc">${a.desc}</div><div class="muted">Bloquejat</div>`));
      grid.appendChild(cell);
    }
    setText($('#ach-count'), `${S.ach.size}/${ACH.length}`);
    updateStats();
  }

  function updateStats() {
    const rows = [
      ['Or en aquesta vida', fmt(S.runEarned)],
      ['Or total', fmt(S.totalEarned)],
      ['Producció rècord', fmt(S.stats.bestGps) + '/s'],
      ['Cops a la roca', fmt(S.clicks)],
      ['Or a cops', fmt(S.clickEarned)],
      ['Roques trencades', fmt(S.stats.blocks)],
      ['Vetes atrapades', fmt(S.stats.veins)],
      ['Estrat més profund', STRATA[S.stats.maxStratum].name],
      ['Renaixements', fmt(S.stats.prestiges)],
      ['Temps en aquesta vida', fmtTime((Date.now() - S.stats.runStart) / 1000)],
      ['Temps total', fmtTime((Date.now() - S.stats.start) / 1000)],
      ['Bonus per assoliments', '+' + Math.round((D.achMult - 1) * 100) + '%'],
    ];
    const html = rows.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('');
    const box = $('#stats');
    if (box._h !== html) { box._h = html; box.innerHTML = html; }
  }

  function updateBadges() {
    const bp = $('#badge-prestige');
    const gain = gemsOnReset();
    bp.classList.toggle('show', gain >= 1 && tab !== 'prestige');
    bp.textContent = gain >= 1 ? '+' + fmt(gain) : '';
    const ba = $('#badge-ach');
    ba.classList.toggle('show', unseenAch > 0 && tab !== 'ach');
    ba.textContent = unseenAch;
  }

  function switchTab(name) {
    tab = name;
    $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + name));
    hideTip();
    if (name === 'prestige') renderPrestige();
    if (name === 'ach') { unseenAch = 0; renderAch(); }
    updateBadges();
  }

  /* ---------- Opciones ---------- */
  function applySettings() {
    const on = (v) => (v ? 'SÍ' : 'NO');
    Sfx.setEnabled(S.settings.sound);
    Scene.setParticles(S.settings.particles);
    $('#opt-sound').textContent = on(S.settings.sound);
    $('#opt-parts').textContent = on(S.settings.particles);
    $('#opt-floats').textContent = on(S.settings.floats);
    $('#btn-sound').textContent = 'SO: ' + on(S.settings.sound);
  }

  function bindOptions() {
    const toggle = (k) => () => { S.settings[k] = !S.settings[k]; applySettings(); save(); };
    $('#opt-sound').addEventListener('click', toggle('sound'));
    $('#btn-sound').addEventListener('click', toggle('sound'));
    $('#opt-parts').addEventListener('click', toggle('particles'));
    $('#opt-floats').addEventListener('click', toggle('floats'));
    $('#opt-save').addEventListener('click', () => { save(); toast(COIN, 'Partida desada', 'Tot a bon recer.'); });
    $('#opt-export').addEventListener('click', () => {
      const code = encodeSave();
      modal('Exporta la partida', `<p>Copia aquest codi i guarda'l on vulguis:</p><textarea readonly id="exp-code">${code}</textarea>`, [
        { text: 'Copia', cls: 'gold', onClick: () => {
          const ta = $('#exp-code');
          ta.select();
          if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => document.execCommand('copy'));
          else document.execCommand('copy');
          toast(COIN, 'Copiat', 'El codi és al teu porta-retalls.');
        } },
        { text: 'Tanca' },
      ]);
    });
    $('#opt-import').addEventListener('click', () => {
      modal('Importa una partida', '<p>Enganxa aquí un codi exportat. <b>Substituirà la partida actual.</b></p><textarea id="imp-code"></textarea>', [
        { text: 'Cancel·la' },
        { text: 'Carrega', cls: 'gold', onClick: () => {
          try {
            S = decodeSave($('#imp-code').value);
            lastTick = Date.now();
            fullRefresh();
            save();
            toast(COIN, 'Partida carregada', 'Benvinguda de nou a la mina!');
          } catch (e) {
            toast(null, 'Codi no vàlid', 'Comprova que l\'hagis copiat sencer.');
            return false;
          }
          return true;
        } },
      ]);
    });
    $('#opt-reset').addEventListener('click', () => {
      modal('Vols esborrar la partida?', '<p>Es perdrà <b>tot</b>: or, gemmes, relíquies i assoliments. No es pot desfer.</p>', [
        { text: 'Cancel·la' },
        { text: 'Esborra-ho tot', cls: 'danger', onClick: () => {
          try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nada */ }
          S = freshState();
          S.intro = true;
          unseenAch = 0;
          lastTick = Date.now();
          fullRefresh();
          save();
        } },
      ]);
    });
  }

  /* ---------- Escena: tamaño ---------- */
  function fitScene() {
    const w = el.holder.clientWidth - 12;
    const h = el.holder.clientHeight - 12;
    if (w <= 0 || h <= 0) return;
    let s = Math.min(w / Scene.W, h / Scene.H);
    if (s >= 2) s = Math.floor(s * 2) / 2;
    el.wrap.style.width = Math.floor(Scene.W * s) + 'px';
    el.wrap.style.height = Math.floor(Scene.H * s) + 'px';
  }

  /* =======================================================
     REFRESCO COMPLETO Y BUCLES
     ======================================================= */
  function fullRefresh() {
    recalc();
    removeVein();
    Scene.clearWalkers();
    Scene.setStratum(S.stratum);
    Scene.newBlock(S.stratum, S.blockRich, S.blockSeed);
    Scene.setDamage(S.blockDmg / blockHP());
    Scene.syncWalkers(S.gens, false);
    upgKey = '';
    renderGens();
    renderUpgrades(true);
    renderBuyAmt();
    applySettings();
    if (tab === 'prestige') renderPrestige();
    if (tab === 'ach') renderAch();
    if (!S.nextVein || S.nextVein - Date.now() > 200000) scheduleVein(true);
    el.hint.classList.toggle('hide', S.clicks >= 6);
    updateHUD();
    updateBadges();
  }

  function tick() {
    const now = Date.now();
    let dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt <= 0) return;
    dt = Math.min(dt, 86400);

    S.buffs = S.buffs.filter((b) => b.until > now);
    // si la pestaña estuvo en segundo plano mucho rato, no aplicamos potenciadores
    earn((dt > 5 ? baseGps() : gps()) * dt);

    if (D.auto && dt < 5) {
      autoAcc += dt * D.auto;
      while (autoAcc >= 1) {
        autoAcc -= 1;
        const p = Scene.randomBlockPoint();
        hitBlock(p.x, p.y, true);
      }
    }

    // las vetas no aparecen con una ventana abierta ni con la pestaña oculta
    if (!veinEl && now >= S.nextVein && !document.hidden && !$('#modal-back').classList.contains('show')) spawnVein();

    slowAcc += dt;
    if (slowAcc >= 0.5) { slowAcc = 0; slowTick(); }
    saveAcc += dt;
    if (saveAcc >= 15) { saveAcc = 0; save(); }

    updateHUD();
    updateShop();
    if (tab === 'prestige') updatePrestige();
    refreshTip();
  }

  function slowTick() {
    checkStratum();
    updateGenSeen();
    renderUpgrades();
    checkAch();
    const g = gps();
    if (g > S.stats.bestGps) S.stats.bestGps = g;
    document.title = `${fmt(Math.floor(S.gold))} d'or · Profundis`;
    if (tab === 'ach') updateStats();
    updateBadges();
  }

  let lastFrame = performance.now();
  function frame(t) {
    const dt = Math.min(0.1, (t - lastFrame) / 1000);
    lastFrame = t;
    Scene.update(dt, { prod: hasBuff('prod'), click: hasBuff('click') });
    Scene.draw(S.gens);
    requestAnimationFrame(frame);
  }

  /* =======================================================
     ARRANQUE
     ======================================================= */
  function boot() {
    $('#hud-coin').src = spriteURL('coin', 4);
    $('#logo-icon').src = spriteURL('nugget', 3);
    $('#favicon').href = spriteURL('nugget', 3);
    el.canvas.style.cursor = `url(${spriteURL('pick', 2, { X: '#f4f4f4', x: '#94b0c2' })}) 11 2, pointer`;

    Scene.init(el.canvas);
    const loaded = load();
    if (!loaded) S = freshState();
    recalc();

    // ganancias mientras no estabas
    let offline = null;
    if (loaded) {
      const away = (Date.now() - S.lastSave) / 1000;
      if (away > 60) {
        const g = baseGps() * Math.min(away, 86400) * D.offline;
        if (g > 0) { earn(g); offline = { away, g }; }
      }
    }
    lastTick = Date.now();

    fullRefresh();
    bindOptions();
    $$('.tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));

    el.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const p = Scene.toCanvas(e);
      if (Scene.blockContains(p.x, p.y)) hitBlock(p.x, p.y, false);
    });
    document.addEventListener('pointerdown', () => Sfx.init(), { capture: true });

    new ResizeObserver(fitScene).observe(el.holder);
    fitScene();

    window.addEventListener('beforeunload', save);
    document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

    if (!S.intro) {
      S.intro = true;
      modal('Una herència inesperada, Charlote', `
        <p>La teva tieta àvia Remei t'ha deixat en herència una vella mina abandonada… i una nota arrugada:</p>
        <p class="quote">«Hi ha or allà baix. Moltíssim. No paris de cavar.»</p>
        <ul class="howto">
          <li><b>Pica la roca</b> amb clics per aconseguir or.</li>
          <li><b>Contracta treballadors</b> que extreuen or per tu, fins i tot amb el joc tancat.</li>
          <li>Atrapa les <b>vetes daurades</b> que apareixen brillant: donen premis enormes.</li>
          <li><b>Baixa</b> pels estrats i <b>reneix</b> per fer-te cada cop més forta.</li>
        </ul>`, [{ text: 'A picar!', cls: 'gold' }]);
      save();
    } else if (offline) {
      modal('Hola de nou, My Darliing!', `
        <p>Has estat fora <b>${fmtTime(offline.away)}</b>.</p>
        <p>Els teus treballadors han extret <b>${fmt(offline.g)}</b> d'or${D.offline < 1 ? ' (al 50% de rendiment)' : ''}.</p>`,
      [{ text: 'Genial!', cls: 'gold' }]);
    }

    setInterval(tick, 100);
    requestAnimationFrame(frame);
  }

  boot();
})();
