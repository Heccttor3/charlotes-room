'use strict';
/* =========================================================
   CHARLOTE'S ROOM · sincronització entre navegadors
   Empaqueta les partides de tots els jocs en un codi (comprimit)
   que es pot copiar o enviar com a enllaç, i les carrega en un
   altre navegador. No fa servir cap servidor: el codi és una
   foto de les partides en el moment de crear-lo.
   ========================================================= */
const Sync = (() => {
  const $ = (s) => document.querySelector(s);
  const GAME_KEYS = ['jardin_save_v1', 'profundis_save_v1', 'gemas_save_v1', 'oleadas_save_v1'];
  const KEYS = [...GAME_KEYS, 'cr_sound', 'cr_pets', 'cr_room'];
  const ZIP = 'CR1.', RAW = 'CR0.';

  // Errors pensats per mostrar a la persona (la resta es tradueixen a un missatge general)
  const userErr = (msg) => Object.assign(new Error(msg), { user: true });

  /* ---------- Codificació ---------- */
  function toB64url(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64url(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function pipe(bytes, stream) {
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  }

  function collect() {
    const d = {};
    for (const k of KEYS) {
      try {
        const v = localStorage.getItem(k);
        if (v !== null) d[k] = v;
      } catch (e) { /* sense emmagatzematge */ }
    }
    return { v: 1, t: Date.now(), d };
  }
  const hasGames = (obj) => GAME_KEYS.some((k) => obj.d[k]);

  async function encode() {
    const bytes = new TextEncoder().encode(JSON.stringify(collect()));
    if ('CompressionStream' in window) {
      try { return ZIP + toB64url(await pipe(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* sense compressió */ }
    }
    return RAW + toB64url(bytes);
  }

  async function decode(text) {
    let code = String(text || '').trim();
    const m = code.match(/#sync=([^&\s]+)/);
    if (m) code = decodeURIComponent(m[1]);
    code = code.replace(/\s+/g, '');
    let bytes;
    if (code.startsWith(ZIP)) {
      if (!('DecompressionStream' in window)) throw userErr('Aquest navegador és massa antic per llegir el codi. Actualitza\'l i torna-ho a provar.');
      bytes = await pipe(fromB64url(code.slice(ZIP.length)), new DecompressionStream('deflate-raw'));
    } else if (code.startsWith(RAW)) {
      bytes = fromB64url(code.slice(RAW.length));
    } else {
      throw userErr('Aquest codi no és vàlid. Ha de començar per «CR1.» o ser un enllaç de sincronització.');
    }
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || obj.v !== 1 || !obj.d || typeof obj.d !== 'object') throw userErr('Aquest codi no és vàlid.');
    for (const k of Object.keys(obj.d)) {
      let ok = KEYS.includes(k) && typeof obj.d[k] === 'string';
      if (ok) { try { JSON.parse(obj.d[k]); } catch (e) { ok = false; } }
      if (!ok) delete obj.d[k];
    }
    if (!hasGames(obj)) throw userErr('Aquest codi no conté cap partida.');
    return obj;
  }

  function apply(obj) {
    for (const k of Object.keys(obj.d)) {
      try { localStorage.setItem(k, obj.d[k]); } catch (e) { throw userErr('Aquest navegador no deixa desar dades (potser és una finestra privada).'); }
    }
  }

  /* ---------- Resum del contingut ---------- */
  function summary(obj) {
    const p = (k) => { try { return JSON.parse(obj.d[k]); } catch (e) { return null; } };
    const rows = [];
    const j = p('jardin_save_v1');
    if (j) rows.push(['El jardí de Charlote', `nivell ${j.level || 1} · ${PX.fmt(j.coins || 0)} monedes`]);
    const pr = p('profundis_save_v1');
    if (pr) rows.push(['Profundis', `${PX.fmt(pr.totalEarned || 0)} d'or`]);
    const g = p('gemas_save_v1');
    if (g) rows.push(['Cofre de Gemmes', `nivell ${g.unlocked || 1} · ${Object.values(g.stars || {}).reduce((a, b) => a + b, 0)} estrelles`]);
    const o = p('oleadas_save_v1');
    if (o && o.runs) rows.push(['Nit de Plagues', `rècord ${PX.fmtTime(o.best || 0)}`]);
    const date = new Date(obj.t).toLocaleString('ca-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    return `<div class="sync-sum">${rows.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('')}</div>
      <p class="muted small">Codi creat el ${date}.</p>`;
  }

  /* ---------- Interfície ---------- */
  async function copyText(text, fallbackEl) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      if (fallbackEl) { fallbackEl.value = text; fallbackEl.select(); try { return document.execCommand('copy'); } catch (e2) { return false; } }
      return false;
    }
  }

  function linkFor(code) {
    return `${location.origin}${location.pathname}#sync=${code}`;
  }

  function confirmLoad(obj) {
    UI.modal('Vols carregar aquestes partides?', `
      ${summary(obj)}
      <p>Les partides d'aquest navegador se substituiran per aquestes. <b>No es pot desfer.</b></p>`, [
      { text: 'Cancel·la' },
      { text: 'Carrega-les', cls: 'green', onClick: () => {
        try {
          apply(obj);
        } catch (e) {
          setTimeout(() => UI.modal('No s\'ha pogut carregar', `<p>${e.user ? e.message : 'Hi ha hagut un problema en desar les partides.'}</p>`), 0);
          return true;
        }
        PX.sfx.seq([784, 988, 1175, 1568], 0.07, 'square', 0.14);
        UI.toast(null, 'Partides carregades!', 'Ja pots continuar on ho havies deixat.');
        setTimeout(() => location.reload(), 1200);
        return true;
      } },
    ]);
  }

  function open() {
    UI.modal('Sincronitza les partides', `
      <div class="sync">
        <p>Passa les teves partides a un altre navegador o dispositiu, per exemple del portàtil al mòbil.</p>
        <h3>A l'aparell on ja jugues</h3>
        <button id="sync-make" class="px-btn pink">CREA EL MEU CODI</button>
        <div id="sync-out" class="hidden">
          <textarea id="sync-code" readonly aria-label="Codi de sincronització"></textarea>
          <div class="sync-row">
            <button id="sync-copy-link" class="px-btn small gold">COPIA L'ENLLAÇ</button>
            <button id="sync-copy-code" class="px-btn small">COPIA EL CODI</button>
          </div>
          <p class="muted small">Envia't l'enllaç (per WhatsApp, Telegram o correu) i obre'l a l'altre aparell. El codi guarda les partides tal com estan ara mateix.</p>
        </div>
        <h3>A l'altre aparell</h3>
        <textarea id="sync-in" aria-label="Enganxa el codi" placeholder="Enganxa aquí el codi o l'enllaç"></textarea>
        <button id="sync-load" class="px-btn green">CARREGA LES PARTIDES</button>
        <p id="sync-msg" class="sync-msg"></p>
      </div>`, [{ text: 'Tanca' }]);

    let code = '';
    $('#sync-make').addEventListener('click', async () => {
      code = await encode();
      if (!hasGames(await decode(code).catch(() => ({ d: {} })))) {
        $('#sync-msg').textContent = 'Encara no hi ha cap partida en aquest navegador. Juga una mica primer!';
        return;
      }
      $('#sync-code').value = code;
      $('#sync-out').classList.remove('hidden');
      $('#sync-make').textContent = 'TORNA A CREAR EL CODI';
      PX.sfx.tone(988, 0.08, 'triangle', 0.12);
    });
    $('#sync-copy-link').addEventListener('click', async () => {
      const ok = await copyText(linkFor(code), $('#sync-code'));
      UI.toast(null, ok ? 'Enllaç copiat' : 'No s\'ha pogut copiar', ok ? 'Ara envia-te\'l i obre\'l a l\'altre aparell.' : 'Selecciona el codi i copia\'l a mà.');
      $('#sync-code').value = code;
    });
    $('#sync-copy-code').addEventListener('click', async () => {
      const ok = await copyText(code, $('#sync-code'));
      UI.toast(null, ok ? 'Codi copiat' : 'No s\'ha pogut copiar', ok ? 'Enganxa\'l a l\'altre aparell.' : 'Selecciona el codi i copia\'l a mà.');
    });
    $('#sync-load').addEventListener('click', async () => {
      const msg = $('#sync-msg');
      msg.textContent = '';
      try {
        const obj = await decode($('#sync-in').value);
        confirmLoad(obj);
      } catch (e) {
        msg.textContent = e.user ? e.message : 'Aquest codi no és vàlid. Comprova que l\'hagis copiat sencer.';
        PX.sfx.tone(140, 0.12, 'sawtooth', 0.1, 0, 0.8);
      }
    });
  }

  // Si s'obre la web amb un enllaç #sync=..., pregunta si es vol carregar
  async function checkLink() {
    if (!location.hash.startsWith('#sync=')) return;
    const hash = location.hash;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* res */ }
    try {
      confirmLoad(await decode(hash));
    } catch (e) {
      UI.modal('Enllaç de sincronització', `<p>${e.user ? e.message : 'Aquest enllaç no és vàlid. Potser no s\'ha copiat sencer.'}</p>`);
    }
  }

  return { open, checkLink };
})();
