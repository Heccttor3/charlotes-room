'use strict';
/* =========================================================
   CHARLOTE'S ROOM · pantalla de contrasenya
   Es carrega al <head> de cada pàgina, abans de pintar res.
   Només es guarda una empremta (hash) de la contrasenya, no
   la contrasenya en si. Ull: és un pany del navegador, no una
   protecció real; el codi del repositori és públic.
   ========================================================= */
(() => {
  const HASH = 'rlomxcm2rf';
  const SEED = 2026;
  const KEY = 'cr_gate';

  // Accepta majúscules/minúscules i espais de més
  const normalize = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
  function cyrb53(str, seed) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const check = (pw) => cyrb53(normalize(pw), SEED) === HASH;

  let unlocked = false;
  try { unlocked = localStorage.getItem(KEY) === HASH; } catch (e) { unlocked = false; }
  if (unlocked) return;

  const root = document.documentElement;
  root.classList.add('cr-locked');

  const css = `
    html.cr-locked, html.cr-locked body { overflow: hidden !important; }
    html.cr-locked body > *:not(#cr-gate) { visibility: hidden !important; }
    #cr-gate {
      position: fixed; inset: 0; z-index: 10000;
      display: flex; align-items: center; justify-content: center;
      padding: 20px max(16px, env(safe-area-inset-right, 0px)) 20px max(16px, env(safe-area-inset-left, 0px));
      background: #1b1426;
      background-image: radial-gradient(circle at 50% 40%, #3a2350 0%, #1b1426 65%);
      font-family: 'VT323', monospace; color: #fbf3ff;
    }
    #cr-gate .g-box {
      width: min(440px, 100%); padding: 30px 28px 26px; text-align: center;
      background: #2d2240;
      box-shadow: 0 -4px 0 #ff77a8, 0 4px 0 #ff77a8, -4px 0 0 #ff77a8, 4px 0 0 #ff77a8, 10px 10px 0 4px rgba(0,0,0,.45);
    }
    #cr-gate canvas { width: 64px; height: 64px; image-rendering: pixelated; }
    #cr-gate h1 {
      margin: 14px 0 10px; font-family: 'Press Start 2P', monospace; font-size: 18px; line-height: 1.4;
      color: #ffd1e6; text-shadow: 3px 3px 0 #ff77a8, 5px 5px 0 #000;
    }
    #cr-gate p { margin: 0 0 18px; font-size: 21px; color: #b9a6d6; }
    #cr-gate form { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    #cr-gate input {
      flex: 1 1 180px; min-width: 0; padding: 10px 12px;
      font-family: 'VT323', monospace; font-size: 24px; color: #fbf3ff;
      background: #100b18; border: none; box-shadow: inset 0 0 0 3px #4b3a6a; outline: none;
    }
    #cr-gate input:focus { box-shadow: inset 0 0 0 3px #ff77a8; }
    #cr-gate button {
      padding: 10px 16px; font-family: 'Press Start 2P', monospace; font-size: 11px; color: #fff;
      background: #a33a78; border: none; cursor: pointer;
      box-shadow: inset -4px -4px 0 rgba(0,0,0,.35), inset 4px 4px 0 rgba(255,255,255,.15);
    }
    #cr-gate button:hover { filter: brightness(1.15); }
    #cr-gate .g-msg { min-height: 24px; margin: 12px 0 0; font-size: 20px; color: #ff6b7f; }
    #cr-gate .g-box.shake { animation: crShake .4s; }
    #cr-gate.open { animation: crOpen .5s ease-in forwards; }
    @keyframes crShake { 20%, 60% { transform: translateX(-10px); } 40%, 80% { transform: translateX(10px); } }
    @keyframes crOpen { to { opacity: 0; transform: scale(1.06); } }
    @media (prefers-reduced-motion: reduce) { #cr-gate .g-box.shake, #cr-gate.open { animation: none; } }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Cadenat amb cor, dibuixat en píxels
  function drawLock(c) {
    const rows = [
      '....kkkkkk....',
      '...kggggggk...',
      '..kgk....kgk..',
      '..kgk....kgk..',
      '..kgk....kgk..',
      'kkkkkkkkkkkkkk',
      'kyyyyyyyyyyyyk',
      'kyyRRyyyRRyyYk',
      'kyRRRRyRRRRyYk',
      'kyRRRRRRRRRyYk',
      'kyyRRRRRRRyyYk',
      'kyyyRRRRRyyyYk',
      'kyyyyRRRyyyyYk',
      'kYYYYYRYYYYYYk',
      'kkkkkkkkkkkkkk',
    ];
    const pal = { k: '#1a1c2c', g: '#94b0c2', y: '#ffcd75', Y: '#e8a33c', R: '#e43b44' };
    c.width = 14; c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  }

  function build() {
    const gate = document.createElement('div');
    gate.id = 'cr-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'cr-gate-title');
    gate.innerHTML = `
      <div class="g-box">
        <canvas aria-hidden="true"></canvas>
        <h1 id="cr-gate-title">Charlote's Room</h1>
        <p>Aquesta habitació és privada. Escriu la contrasenya per entrar.</p>
        <form autocomplete="off">
          <input id="cr-gate-pw" type="password" aria-label="Contrasenya" placeholder="Contrasenya" autocomplete="current-password">
          <button type="submit">ENTRA</button>
        </form>
        <div class="g-msg" id="cr-gate-msg" aria-live="polite"></div>
      </div>`;
    document.body.appendChild(gate);
    drawLock(gate.querySelector('canvas'));
    const input = gate.querySelector('#cr-gate-pw');
    const box = gate.querySelector('.g-box');
    const msg = gate.querySelector('#cr-gate-msg');
    input.focus();

    gate.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (check(input.value)) {
        try { localStorage.setItem(KEY, HASH); } catch (err) { /* caldrà tornar-la a escriure la propera vegada */ }
        if (window.PX && PX.sfx) { PX.sfx.init(); PX.sfx.seq([523, 659, 784, 1047], 0.07, 'square', 0.14); }
        gate.classList.add('open');
        root.classList.remove('cr-locked');
        setTimeout(() => gate.remove(), 500);
        window.dispatchEvent(new Event('cr-unlocked'));
      } else {
        msg.textContent = 'Contrasenya incorrecta. Torna-ho a provar!';
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
        input.select();
      }
    });
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
