'use strict';
/* =========================================================
   CHARLOTE'S ROOM · interfaz compartida
   Tooltip, avisos (toasts) y ventanas modales.
   Requiere en el HTML: #tooltip, #toasts, #modal-back > #modal
   ========================================================= */
const UI = (() => {
  const $ = (s) => document.querySelector(s);
  let tipFn = null, mx = 0, my = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (tipFn) place();
  });

  function tipEl() { return $('#tooltip'); }

  function place() {
    const el = tipEl();
    const r = el.getBoundingClientRect();
    let x = mx + 18;
    if (x + r.width > innerWidth - 8) x = mx - r.width - 18;
    let y = my + 14;
    if (y + r.height > innerHeight - 8) y = my - r.height - 10;
    el.style.left = Math.max(8, x) + 'px';
    el.style.top = Math.max(8, y) + 'px';
  }

  function showTip(fn) {
    tipFn = fn;
    const el = tipEl();
    el._h = fn();
    el.innerHTML = el._h;
    el.style.display = 'block';
    place();
  }
  function hideTip() {
    tipFn = null;
    const el = tipEl();
    if (el) el.style.display = 'none';
  }
  function refreshTip() {
    if (!tipFn) return;
    const el = tipEl();
    const h = tipFn();
    if (h === null) { hideTip(); return; }
    if (el._h !== h) { el._h = h; el.innerHTML = h; place(); }
  }
  function bindTip(node, fn) {
    node.addEventListener('mouseenter', () => showTip(fn));
    node.addEventListener('mouseleave', () => { if (tipFn === fn) hideTip(); });
  }

  function toast(icon, title, text, cls = '') {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast px-box ' + cls;
    t.innerHTML = `${icon ? `<img src="${icon}" alt="">` : ''}<div><div class="t-title">${title}</div><div class="t-text">${text}</div></div>`;
    box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 400);
    }, 4000);
  }

  function modal(title, html, buttons = [{ text: 'D\'acord' }]) {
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
  const modalOpen = () => $('#modal-back').classList.contains('show');
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modalOpen()) closeModal(); });

  function setText(node, t) {
    t = String(t);
    if (node._t !== t) { node._t = t; node.textContent = t; }
  }
  // Devuelve true si ha cambiado el contenido (para volver a enlazar eventos solo entonces)
  function setHTML(node, h) {
    if (node._h === h) return false;
    node._h = h;
    node.innerHTML = h;
    return true;
  }

  return { bindTip, showTip, hideTip, refreshTip, toast, modal, closeModal, modalOpen, setText, setHTML };
})();
