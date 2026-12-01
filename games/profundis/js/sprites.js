'use strict';
/* =========================================================
   PROFUNDIS · Sprites pixel-art
   Cada sprite es una lista de filas de texto: cada carácter
   es un color de la paleta PAL y '.' es transparente.
   Los caracteres X / x se rellenan con colores a medida.
   ========================================================= */

const PAL = {
  k: '#1a1c2c', p: '#5d275d', r: '#b13e53', o: '#ef7d57', y: '#ffcd75', Y: '#e8a33c',
  l: '#a7f070', e: '#38b764', t: '#257179', n: '#29366f', b: '#3b5dc9', c: '#41a6f6',
  a: '#73eff7', w: '#f4f4f4', g: '#94b0c2', G: '#566c86', d: '#333c57',
  f: '#f2b48c', h: '#8a5a34', H: '#4e3220', m: '#ff77a8', s: '#c26a3d',
};

// Singularidad: se genera por código (disco de acreción alrededor de un núcleo negro)
function genHole() {
  const W = 18, H = 14, rows = [];
  for (let y = 0; y < H; y++) {
    let row = '';
    for (let x = 0; x < W; x++) {
      const dx = x - 8.5, dy = y - 6.5;
      const d = Math.hypot(dx, dy);
      const ed = Math.hypot(dx / 8.8, dy / 2.1);
      let ch = '.';
      if (d < 3.6) ch = 'k';
      else if (d < 4.6) ch = 'p';
      if (ed < 1 && (d >= 3.6 || dy > 0.6)) ch = ed < 0.5 ? 'w' : ed < 0.78 ? 'y' : 'o';
      else if (ch === '.' && ed >= 1 && ed < 1.2) ch = 'r';
      row += ch;
    }
    rows.push(row);
  }
  return rows;
}

const SPRITES = {
  coin: [
    '..kkkk..',
    '.kyyyyk.',
    'kyywyyYk',
    'kywyyyYk',
    'kyyyyyYk',
    'kyyyyYYk',
    '.kYYYYk.',
    '..kkkk..',
  ],
  gem: [
    '..kkkk..',
    '.kmwmmk.',
    'kmwmmmpk',
    'kmmmmmpk',
    '.kmmmpk.',
    '..kmpk..',
    '...kk...',
  ],
  nugget: [
    '....kkkk....',
    '...kyyyyk...',
    '..kywwyyykk.',
    '.kyywyyyyYk.',
    '.kyyyyyyyYk.',
    'kyyyyyyyYYk.',
    'kYyyyyyYYYk.',
    '.kYYyyYYYk..',
    '..kkYYYYk...',
    '....kkkk....',
  ],
  pick: [
    '...XXXXX...',
    '.XXxxxxxXX.',
    'XX...h...XX',
    'X....h....X',
    '.....h.....',
    '.....h.....',
    '.....h.....',
    '.....h.....',
    '.....h.....',
    '.....H.....',
  ],
  lamp: [
    '....kk....',
    '...k..k...',
    '..kkkkkk..',
    '.kGGGGGGk.',
    '.kGyyyyGk.',
    '.kGywwyGk.',
    '.kGyyyyGk.',
    '.kGGGGGGk.',
    '..kkkkkk..',
  ],
  scroll: [
    '.kkkkkkkkkk.',
    'kyYYYYYYYYyk',
    '.kyyyyyyyyk.',
    '.kyhhhhhyyk.',
    '.kyyyyyyyyk.',
    '.kyhhhhyyyk.',
    '.kyyyyyyyyk.',
    '.kyhhhhhhyk.',
    'kyYYYYYYYYyk',
    '.kkkkkkkkkk.',
  ],
  compass: [
    '...kkkk...',
    '..kYYYYk..',
    '.kYwwrwYk.',
    'kYwwwrwwYk',
    'kYwwwkwwYk',
    'kYwwbwwwYk',
    '.kYwbwwYk.',
    '..kYYYYk..',
    '...kkkk...',
  ],
  hourglass: [
    'hhhhhhhh',
    '.kggggk.',
    '.kyyyyk.',
    '..kyyk..',
    '...kk...',
    '..kgyk..',
    '.kgyyyk.',
    '.kyyyyk.',
    'hhhhhhhh',
  ],
  heart: [
    '.kk...kk.',
    'kook.kook',
    'kowokoook',
    'koooooook',
    '.koooook.',
    '..koook..',
    '...kok...',
    '....k....',
  ],
  eye: [
    '....kkkk....',
    '..kkwwwwkk..',
    '.kwwwppwwwk.',
    'kwwwpmmpwwwk',
    'kwwwpmmpwwwk',
    '.kwwwppwwwk.',
    '..kkwwwwkk..',
    '....kkkk....',
  ],
  hammer: [
    'kkkkkkkkkk',
    'kawwaaaaak',
    'kaaaaaaaak',
    'kkkkhhkkkk',
    '....hh....',
    '....hh....',
    '....hh....',
    '....hh....',
    '....HH....',
  ],
  magnet: [
    'kkk....kkk',
    'kwk....kwk',
    'krk....krk',
    'krk....krk',
    'krrk..krrk',
    '.krrkkrrk.',
    '..krrrrk..',
    '...kkkk...',
  ],
  trophy: [
    'kkkkkkkkkk',
    'kXwXXXXXxk',
    'kXwXXXXXxk',
    '.kXXXXXxk.',
    '..kXXXxk..',
    '...kXxk...',
    '....kk....',
    '...kXxk...',
    '..kXXXxk..',
    '..kkkkkk..',
  ],
  crown: [
    '.y...y...y.',
    'yyy.yyy.yyy',
    'yyyyyyyyyyy',
    'YyyrYayYryY',
    'YYYYYYYYYYY',
  ],

  /* ----- Trabajadores (miran a la derecha) ----- */
  apprentice: [
    '....r.......',
    '...rr.......',
    '...rrr......',
    '..rrrrr.....',
    '..rrrrrr....',
    '.pppppppp...',
    '..fkffkf.GG.',
    '..ffffff..gG',
    '..wwwwww.h..',
    '..wwwwwwh...',
    '.fbwwwwbf...',
    '..bbbbbb....',
    '...H..H.....',
    '..HH..HH....',
  ],
  dwarf: [
    '....yy......',
    '...GGGG.....',
    '..GggggG....',
    '.GggggggG...',
    '.GGGGGGGG..G',
    '..ffffff..Gg',
    '..fkffkf.Gg.',
    '.oooooooo.h.',
    '.oooooooo.h.',
    'fooooooofh..',
    '.teooooetH..',
    '..tttttt....',
    '..HH..HH....',
    '.HHH..HHH...',
  ],
  cart: [
    '....y.yy......',
    '..yyYyyYyy....',
    '.yYyywyyYyy...',
    'kGGGGGGGGGGGGk',
    'kGgggggggggggk',
    'kGgddddddddgGk',
    'kGgddddddddgGk',
    'kGGGGGGGGGGGGk',
    '.kkkkkkkkkkkk.',
    '..kGk....kGk..',
    '..GgG....GgG..',
    '..kGk....kGk..',
  ],
  drill: [
    '..w...........',
    '.w.w..........',
    '..GG..........',
    '..GG..........',
    '.rrrrrrrr.....',
    '.rooooooorg...',
    '.rorrrrrorggg.',
    '.rorrrrrorgggg',
    '.rooooooorggg.',
    '.rrrrrrrrrg...',
    'kGkGkGkGkGk...',
    '.kkkkkkkkk....',
  ],
  tnt: [
    '.....y....',
    '....oyo...',
    '.....k....',
    '.....k....',
    '.rrprrprr.',
    '.rwprwprw.',
    '.rrprrprr.',
    '.rrprrprr.',
    '.yyyyyyyy.',
    '.rrprrprr.',
    '.rrprrprr.',
    '.pppppppp.',
  ],
  golem: [
    '.....dddddd.....',
    '....dggggggd....',
    '....dgaggagd....',
    '....dGGGGGGd....',
    '..dddddddddddd..',
    '.dgGdggggeggdGgd',
    '.dgGdgeeggggdGgd',
    '.dgGdggggggGdGgd',
    '.dGGdGGGGGGdGGd.',
    '..dd.dggggd.dd..',
    '.....dggggd.....',
    '....ddGddGdd....',
    '....dgd..dgd....',
    '...ddgd..dgdd...',
    '...dddd..dddd...',
  ],
  automaton: [
    '.....YYYY.....',
    '....YyyyyY....',
    '....YaYYaY....',
    '....YyyyyY....',
    '.....YYYY.....',
    '..YYYYYYYYYY..',
    '.YyyYYYYYYyyY.',
    '.YyyYYaaYYyyY.',
    '.YyyYaYYaYyyY.',
    '.YYYYYaaYYYYY.',
    '..sY.YYYY.Ys..',
    '..ss.YssY.ss..',
    '.....Y..Y.....',
    '....YY..YY....',
    '....Ys..sY....',
    '...sss..sss...',
  ],
  dragon: [
    '.....kk...........',
    '....kllk..........',
    '...kleelk.........',
    '..kleeeelk........',
    '..keeeeeeek....kk.',
    '...kkeeeeeek..keek',
    '......keeeeekkeaek',
    '.kk..keeeeeeeeeeek',
    'kek.keeyyyyyeeekk.',
    'keekeeyyyyyyyek...',
    '.keeeeekkkkkeek...',
    '..kkkkk....keek...',
    '............kk....',
  ],
  portal: [
    '....GGGGGG....',
    '..GGggggggGG..',
    '.GgppppppppgG.',
    '.GpmmmmmmmmpG.',
    'GgpmppppppmpgG',
    'GgpmpaaaapmpgG',
    'GgpmpawwapmpgG',
    'GgpmpawwapmpgG',
    'GgpmpaaaapmpgG',
    'GgpmppppppmpgG',
    'GgpmmmmmmmmpgG',
    'GgppppppppppgG',
    'GgG........GgG',
    'GgG........GgG',
    'GGGG......GGGG',
    'dddddddddddddd',
  ],
  hole: genHole(),
};

/* ---------- Renderizado y caché ---------- */
const _sprCache = new Map();
const _urlCache = new Map();
const _key = (...parts) => parts.map((p) => (p && typeof p === 'object' ? JSON.stringify(p) : String(p))).join('|');

function spriteCanvas(name, scale = 1, over = null, tint = null) {
  const key = _key(name, scale, over, tint);
  let c = _sprCache.get(key);
  if (c) return c;
  const rows = SPRITES[name];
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
      const col = tint || (over && over[ch]) || PAL[ch];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  _sprCache.set(key, c);
  return c;
}

function spriteURL(name, scale = 1, over = null, tint = null) {
  const key = _key('url', name, scale, over, tint);
  if (!_urlCache.has(key)) _urlCache.set(key, spriteCanvas(name, scale, over, tint).toDataURL());
  return _urlCache.get(key);
}

// Icono cuadrado con marco de color (para mejoras, reliquias y logros)
function iconURL(name, frame = '#566c86', over = null, size = 20) {
  const key = _key('icon', name, frame, over, size);
  if (_urlCache.has(key)) return _urlCache.get(key);
  const spr = spriteCanvas(name, 1, over);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = frame;
  g.fillRect(1, 0, size - 2, size);
  g.fillRect(0, 1, size, size - 2);
  g.fillStyle = '#1a1c2c';
  g.fillRect(1, 1, size - 2, size - 2);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fillRect(1, 1, size - 2, 1);
  const inner = size - 2;
  const s = Math.min(1, inner / spr.width, inner / spr.height);
  const dw = Math.round(spr.width * s);
  const dh = Math.round(spr.height * s);
  g.drawImage(spr, Math.floor((size - dw) / 2), Math.floor((size - dh) / 2), dw, dh);
  const url = c.toDataURL();
  _urlCache.set(key, url);
  return url;
}
