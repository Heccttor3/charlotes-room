'use strict';
/* =========================================================
   PROFUNDIS · dades del joc (equilibri, textos, llistes)
   Toca aquí per ajustar costos, producció i contingut.
   ========================================================= */

/* ---------- Format de números ---------- */
const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc',
  'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc', 'OcDc', 'NoDc', 'Vg'];

function fmt(n) {
  if (n === Infinity) return '∞';
  if (typeof n !== 'number' || !isFinite(n)) return '0';
  if (n < 0) return '-' + fmt(-n);
  if (n < 10) return String(Math.floor(n * 10) / 10).replace('.', ',');
  if (n < 1000) return String(Math.floor(n));
  let e = Math.floor(Math.log10(n) / 3);
  if (e >= SUFFIXES.length) return n.toExponential(2).replace('.', ',');
  let v = n / Math.pow(1000, e);
  if (v >= 1000) { e++; v /= 1000; }
  const d = v < 10 ? 2 : v < 100 ? 1 : 0;
  const p = Math.pow(10, d);
  return (Math.floor(v * p) / p).toFixed(d).replace('.', ',') + SUFFIXES[e];
}

function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${s}s`;
  return `${s}s`;
}

const lcFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/* ---------- Estrats (profunditat) ---------- */
// La profunditat creix amb l'or guanyat a la vida actual.
function depthOf(runEarned) { return Math.pow(Math.max(0, runEarned), 0.3); }

const STRATA = [
  { name: 'Terra fèrtil',      depth: 0,     bg: ['#2e1d12', '#3e2718', '#4e3220'], rock: ['#b4824f', '#8a5a34', '#5e3a1f'], ore: '#ffcd75', oreHi: '#fff3c4', light: '#ffb35c' },
  { name: 'Argila vermella',   depth: 10,    bg: ['#2e1416', '#45201f', '#5a2a28'], rock: ['#d07a55', '#a5503a', '#6a2e24'], ore: '#ffcd75', oreHi: '#fff3c4', light: '#ff9a5c' },
  { name: 'Roca viva',         depth: 50,    bg: ['#1b1e2e', '#262b40', '#333c57'], rock: ['#a9bfcf', '#7189a1', '#475670'], ore: '#ffcd75', oreHi: '#ffffff', light: '#ffc27a' },
  { name: 'Coves de cristall', depth: 200,   bg: ['#10173a', '#18225a', '#22306e'], rock: ['#6f8fe0', '#3b5dc9', '#29366f'], ore: '#73eff7', oreHi: '#ffffff', light: '#73eff7' },
  { name: 'Rius de magma',     depth: 800,   bg: ['#220a10', '#3a1018', '#561620'], rock: ['#6a6470', '#45404c', '#29252e'], ore: '#ef7d57', oreHi: '#ffcd75', light: '#ff6a3a' },
  { name: 'Obsidiana',         depth: 2500,  bg: ['#0e0a18', '#181128', '#24183a'], rock: ['#5a4880', '#3a2c5c', '#221a3a'], ore: '#ff77a8', oreHi: '#ffffff', light: '#c77dff' },
  { name: 'L\'Abisme',         depth: 8000,  bg: ['#05060c', '#0a0d18', '#111628'], rock: ['#34405e', '#222a44', '#141a30'], ore: '#a7f070', oreHi: '#ffffff', light: '#a7f070' },
  { name: 'El Nucli',          depth: 25000, bg: ['#341204', '#4e1e06', '#6c2e0c'], rock: ['#ffd98a', '#ef7d57', '#b13e53'], ore: '#f4f4f4', oreHi: '#ffffff', light: '#ffe08a' },
];

/* ---------- Treballadors ---------- */
// base: cost inicial · prod: or/s de cadascun · cap: quants se'n dibuixen a l'escena
const GENS = [
  { id: 'aprendiz',     name: 'Gnom aprenent',    plural: 'Gnoms aprenents',    art: 'Els', base: 10,     prod: 0.2,    sprite: 'apprentice', move: 'walk',   speed: 9,  cap: 8, desc: 'Pica amb molt d\'entusiasme i molt poca tècnica.' },
  { id: 'enano',        name: 'Miner nan',        plural: 'Miners nans',        art: 'Els', base: 120,    prod: 1.5,    sprite: 'dwarf',      move: 'walk',   speed: 7,  cap: 7, desc: 'Va néixer amb un pic a la mà. Literalment.' },
  { id: 'vagoneta',     name: 'Vagoneta',         plural: 'Vagonetes',          art: 'Les', base: 1400,   prod: 10,     sprite: 'cart',       move: 'rail',   speed: 30, cap: 3, desc: 'Treu el mineral a tota velocitat pels rails.' },
  { id: 'taladro',      name: 'Trepant de vapor', plural: 'Trepants de vapor',  art: 'Els', base: 16000,  prod: 62,     sprite: 'drill',      move: 'walk',   speed: 5,  cap: 3, desc: 'Sorollós, fumejant i terriblement eficaç.' },
  { id: 'polvorin',     name: 'Polvorí',          plural: 'Polvorins',          art: 'Els', base: 190000, prod: 360,    sprite: 'tnt',        move: 'blast',             cap: 4, desc: 'Obre galeries senceres d\'una sola explosió.' },
  { id: 'golem',        name: 'Gòlem de pedra',   plural: 'Gòlems de pedra',    art: 'Els', base: 2.2e6,  prod: 2000,   sprite: 'golem',      move: 'walk',   speed: 3,  cap: 2, desc: 'Fet de la mateixa roca que excava.' },
  { id: 'automata',     name: 'Autòmat rúnic',    plural: 'Autòmats rúnics',    art: 'Els', base: 2.7e7,  prod: 11500,  sprite: 'automaton',  move: 'walk',   speed: 6,  cap: 3, desc: 'Gravat amb runes oblidades. No descansa mai.' },
  { id: 'dragon',       name: 'Drac miner',       plural: 'Dracs miners',       art: 'Els', base: 3.5e8,  prod: 68000,  sprite: 'dragon',     move: 'fly',    speed: 26, cap: 2, desc: 'Fon la roca amb l\'alè i dorm sobre l\'or.' },
  { id: 'portal',       name: 'Portal al Nucli',  plural: 'Portals al Nucli',   art: 'Els', base: 4.6e9,  prod: 410000, sprite: 'portal',     move: 'static',            cap: 2, desc: 'Una drecera directa a les vetes més profundes del planeta.' },
  { id: 'singularidad', name: 'Singularitat',     plural: 'Singularitats',      art: 'Les', base: 6.2e10, prod: 2.6e6,  sprite: 'hole',       move: 'float',             cap: 1, desc: 'Un forat negre domesticat que tritura muntanyes senceres.' },
];

/* ---------- Millores ---------- */
const UPGRADES = [];

// Millores per treballador: cada nivell en duplica la producció
const TIER_REQ = [1, 5, 25, 50, 100, 150, 200];
const TIER_COST = [10, 50, 500, 5e4, 5e6, 5e9, 5e12];
const TIER_NAMES = ['Formació bàsica', 'Eines de ferro', 'Torns dobles', 'Runes de força', 'Benedicció de la muntanya', 'Pacte amb l\'abisme', 'Ascensió mineral'];
const TIER_COLORS = ['#94b0c2', '#a7f070', '#41a6f6', '#73eff7', '#ffcd75', '#ff77a8', '#f4f4f4'];
const TIER_FLAVOR = [
  'Primer cal aprendre a agafar el pic.',
  'El ferro no es cansa mai.',
  'Ningú va dir que seria fàcil.',
  'Les runes brillen a la foscor.',
  'La muntanya recompensa els tossuts.',
  'Alguna cosa a l\'abisme et torna la mirada.',
  'Més enllà de l\'or hi ha alguna cosa més.',
];
GENS.forEach((g, gi) => {
  TIER_REQ.forEach((req, t) => {
    UPGRADES.push({
      id: `g${gi}t${t}`, kind: 'gen', gen: gi,
      name: TIER_NAMES[t],
      sub: `Millora · ${g.plural}`,
      desc: `${g.art} ${lcFirst(g.plural)} produeixen <b>el doble</b>.`,
      flavor: TIER_FLAVOR[t],
      cost: g.base * TIER_COST[t],
      unlock: (s) => s.gens[gi] >= req,
      iconArgs: [g.sprite, TIER_COLORS[t]],
    });
  });
});

// Millores de cop (pic)
const CLICK_UPG = [
  ['Pic de ferro',     80,     { mult: 2 },     ['#94b0c2', '#566c86'], 'Millor que el de fusta, això segur.'],
  ['Pic d\'acer',      700,    { mult: 2 },     ['#f4f4f4', '#94b0c2'], 'Esmolat i lluent.'],
  ['Pic temperat',     9000,   { mult: 2 },     ['#ef7d57', '#b13e53'], 'Forjat amb foc i aigua gelada.'],
  ['Pic de mithril',   1.2e5,  { pct: 0.01 },   ['#73eff7', '#41a6f6'], 'Lleuger com una ploma.'],
  ['Pic de diamant',   1.5e7,  { pct: 0.01 },   ['#f4f4f4', '#73eff7'], 'Talla la roca com si fos mantega.'],
  ['Pic d\'obsidiana', 2e9,    { pct: 0.01 },   ['#5d275d', '#333c57'], 'Negre com la nit més fosca.'],
  ['Pic de magma',     3e11,   { pct: 0.02 },   ['#ffcd75', '#ef7d57'], 'Encara és calent.'],
  ['Pic estel·lar',    5e13,   { pct: 0.02 },   ['#a7f070', '#38b764'], 'Caigut del cel, literalment.'],
  ['Pic del buit',     8e15,   { pct: 0.03 },   ['#ff77a8', '#5d275d'], 'No reflecteix la llum.'],
];
CLICK_UPG.forEach(([name, cost, eff, cols, flavor], i) => {
  UPGRADES.push({
    id: 'c' + i, kind: 'click', name, flavor, cost, ...eff,
    sub: 'Millora · Cop',
    desc: eff.mult
      ? 'Els teus cops valen <b>el doble</b>.'
      : `Cada cop guanya a més el <b>${Math.round(eff.pct * 100)}%</b> de la teva producció per segon.`,
    unlock: i === 0
      ? (s) => s.runClicks >= 10 || s.runEarned >= 30
      : (s) => s.upg.has('c' + (i - 1)) && s.runEarned >= cost * 0.3,
    iconArgs: ['pick', '#a7f070', { X: cols[0], x: cols[1] }],
  });
});

// Millores globals
const GLOBAL_UPG = [
  ['Llums d\'oli',         2500,   0.10, 'lamp',   'Per fi veus el que piques.'],
  ['Rails de ferro',       6e4,    0.10, 'cart',   'Tot roda millor sobre rails.'],
  ['Ventilació forçada',   7e6,    0.15, 'drill',  'Menys pols, més or.'],
  ['Mapa geològic',        9e8,    0.20, 'scroll', 'La X marca el filó.'],
  ['Sindicat miner',       1.2e11, 0.25, 'trophy', 'Treballadors feliços piquen més.'],
  ['Llei de l\'Abisme',    2e13,   0.30, 'eye',    'Allà baix manen altres normes.'],
  ['Farga del Nucli',      4e15,   0.40, 'heart',  'El cor del planeta batega al teu ritme.'],
];
GLOBAL_UPG.forEach(([name, cost, pct, icon, flavor], i) => {
  UPGRADES.push({
    id: 'm' + i, kind: 'global', name, flavor, cost, pct,
    sub: 'Millora · Tota la mina',
    desc: `Tota la producció <b>+${Math.round(pct * 100)}%</b>.`,
    unlock: (s) => s.runEarned >= cost * 0.25,
    iconArgs: [icon, '#ffcd75', icon === 'trophy' ? { X: '#ffcd75', x: '#e8a33c' } : null],
  });
});

// Millores de vetes daurades
const VEIN_UPG = [
  ['Olfacte de miner', 7777,    { time: 0.8 },            'nugget',  'Les vetes daurades apareixen <b>un 20% més sovint</b>.', 1],
  ['Brúixola de vetes', 777777, { time: 0.8 },            'compass', 'Les vetes daurades apareixen <b>un 20% més sovint</b>.', 3],
  ['Lupa de joier',    7.77e7,  { dur: 1.5 },             'eye',     'Els efectes de les vetes duren <b>un 50% més</b>.', 7],
  ['Veta mare',        7.77e9,  { time: 0.85, dur: 1.2 }, 'gem',     'Vetes <b>més freqüents</b> i efectes <b>més llargs</b>.', 15],
];
VEIN_UPG.forEach(([name, cost, eff, icon, desc, veins], i) => {
  UPGRADES.push({
    id: 'v' + i, kind: 'vein', name, cost, desc, ...eff,
    sub: 'Millora · Vetes daurades',
    flavor: 'El que brilla, de vegades sí que és or.',
    unlock: (s) => s.stats.veins >= veins && s.runEarned >= cost * 0.2,
    iconArgs: [icon, '#ef7d57'],
  });
});

UPGRADES.forEach((u) => {
  u.icon = () => u._icon || (u._icon = iconURL(...u.iconArgs));
});

/* ---------- Relíquies (es compren amb gemmes, són permanents) ---------- */
const RELICS = [
  { id: 'pico',     name: 'Pic ancestral',      cost: 1,   ic: 'pick',      over: { X: '#73eff7', x: '#41a6f6' }, desc: 'Els teus cops valen x3.' },
  { id: 'memoria',  name: 'Memòria del miner',  cost: 2,   ic: 'scroll',    desc: 'Comences cada vida amb 10 gnoms aprenents i 5 miners nans.' },
  { id: 'iman',     name: 'Imant de vetes',     cost: 4,   ic: 'magnet',    desc: 'Les vetes daurades apareixen el doble de sovint.' },
  { id: 'reloj',    name: 'Rellotge de sorra',  cost: 5,   ic: 'hourglass', desc: 'Mentre no jugues produeixes al 100% (en lloc del 50%).' },
  { id: 'martillo', name: 'Martell fantasma',   cost: 7,   ic: 'hammer',    desc: 'Un martell invisible colpeja la roca 4 cops per segon.' },
  { id: 'corazon',  name: 'Cor de magma',       cost: 12,  ic: 'heart',     desc: 'Tota la producció x2.' },
  { id: 'contrato', name: 'Contracte etern',    cost: 18,  ic: 'scroll',    over: { y: '#ff77a8', Y: '#b13e53' }, desc: 'Els treballadors costen un 10% menys.' },
  { id: 'ojo',      name: 'Ull de l\'abisme',   cost: 30,  ic: 'eye',       desc: 'Els efectes de les vetes daurades duren el doble.' },
  { id: 'lampara',  name: 'Fanal etern',        cost: 50,  ic: 'lamp',      desc: 'Cada assoliment dona +2% de producció en lloc de +1%.' },
  { id: 'corona',   name: 'Corona del Nucli',   cost: 100, ic: 'crown',     desc: 'Tota la producció x3.' },
];
RELICS.forEach((r) => {
  r.icon = () => r._icon || (r._icon = iconURL(r.ic, '#ff77a8', r.over || null));
});

/* ---------- Assoliments ---------- */
const ACH_COLORS = {
  click: ['#94b0c2', '#566c86'], earn: ['#ffcd75', '#e8a33c'], gps: ['#a7f070', '#38b764'],
  own: ['#41a6f6', '#3b5dc9'], vein: ['#ef7d57', '#b13e53'], block: ['#c26a3d', '#8a5a34'],
  stratum: ['#73eff7', '#41a6f6'], prestige: ['#ff77a8', '#5d275d'], special: ['#f4f4f4', '#94b0c2'],
};
const ACH = [];
const addAch = (id, name, desc, cat, test) => ACH.push({ id, name, desc, cat, test });

[[1, 'Primer cop'], [100, 'Braç de ferro'], [1000, 'Tendinitis'], [10000, 'Martell humà'], [50000, 'Llegenda del pic']]
  .forEach(([n, name], i) => addAch('clk' + i, name, `Colpeja la roca ${fmt(n)} ${n === 1 ? 'cop' : 'cops'}.`, 'click', (s) => s.clicks >= n));

[[100, 'Quatre cèntims'], [1e4, 'Bossa plena'], [1e6, 'Milionària'], [1e9, 'Magnat'], [1e12, 'Tresor nacional'], [1e15, 'Avarícia infinita'], [1e18, 'Més or que roca']]
  .forEach(([n, name], i) => addAch('earn' + i, name, `Aconsegueix ${fmt(n)} d'or en total.`, 'earn', (s) => s.totalEarned >= n));

[[10, 'Negoci en marxa'], [1000, 'Indústria pesant'], [1e5, 'Imperi subterrani'], [1e7, 'Màquina d\'or'], [1e9, 'Economia planetària'], [1e11, 'Pluja daurada']]
  .forEach(([n, name], i) => addAch('gps' + i, name, `Produeix ${fmt(n)} d'or per segon.`, 'gps', (s, g) => g >= n));

const OWN1 = ['Mà d\'obra', 'Barba i pic', 'Sobre rails', 'Vapor a pressió', 'Bum!', 'Roca que camina', 'Runes despertes', 'Foc i or', 'Porta oberta', 'Horitzó d\'esdeveniments'];
const OWN50 = ['Colònia de gnoms', 'Clan de nans', 'Xarxa ferroviària', 'Soroll infernal', 'Piròmana', 'Pedrera vivent', 'Exèrcit rúnic', 'Niu de dracs', 'Xarxa de portals', 'Col·lapse gravitatori'];
GENS.forEach((g, i) => {
  addAch('own1_' + i, OWN1[i], `Aconsegueix ${g.art === 'Les' ? 'una' : 'un'} ${lcFirst(g.name)}.`, 'own', (s) => s.gens[i] >= 1);
  addAch('own50_' + i, OWN50[i], `Tingues 50 ${lcFirst(g.plural)} alhora.`, 'own', (s) => s.gens[i] >= 50);
});

[[1, 'Alguna cosa brilla!'], [10, 'Caçavetes'], [50, 'Saurí'], [150, 'Imant humà']]
  .forEach(([n, name], i) => addAch('vein' + i, name, `Atrapa ${n} ${n === 1 ? 'veta daurada' : 'vetes daurades'}.`, 'vein', (s) => s.stats.veins >= n));

[[1, 'Trencapedres'], [50, 'Demolidora'], [500, 'Terratrèmol'], [2500, 'Fi de la muntanya']]
  .forEach(([n, name], i) => addAch('blk' + i, name, `Trenca ${n} ${n === 1 ? 'roca' : 'roques'}.`, 'block', (s) => s.stats.blocks >= n));

STRATA.forEach((st, i) => {
  if (i === 0) return;
  addAch('str' + i, `Descens: ${st.name}`, `Arriba a l'estrat «${st.name}» (${st.depth.toLocaleString('ca-ES')} m).`, 'stratum', (s) => s.stats.maxStratum >= i);
});

[[1, 'Renascuda'], [5, 'Cicle etern'], [20, 'Ouroboros']]
  .forEach(([n, name], i) => addAch('pre' + i, name, `Reneix ${n} ${n === 1 ? 'cop' : 'cops'}.`, 'prestige', (s) => s.stats.prestiges >= n));

addAch('rich', 'Veta rica', 'Trenca una roca plena de mineral brillant.', 'special', (s) => s.stats.richBlocks >= 1);
addAch('combo', 'Doble febre', 'Tingues la Febre de l\'or i la Fúria del pic actives alhora.', 'special', (s) => s.stats.combo >= 1);
addAch('relics', 'Col·leccionista', 'Aconsegueix totes les relíquies.', 'special', (s) => s.relics.size >= RELICS.length);

ACH.forEach((a) => {
  const [c1, c2] = ACH_COLORS[a.cat];
  a.icon = () => a._icon || (a._icon = iconURL('trophy', c2, { X: c1, x: c2 }));
});
