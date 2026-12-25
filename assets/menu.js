/* ONYX : le menu « Produits » de la barre du haut. Sur ordinateur, un panneau sous la barre ; sur téléphone, tout l'écran. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), root = document.documentElement, mn = $('mn'), btn = $('mnBtn'), tel = $('mnTel'), nav = $('nav'); if (!mn || !btn) return;
  let open = false, timer = 0, from = null;
  const small = () => matchMedia('(max-width:819px)').matches;
  const set = (on, by) => {
    if (on === open) return; open = on; clearTimeout(timer); from = on ? by : from;
    for (const b of [btn, tel]) b.setAttribute('aria-expanded', String(on)); tel.setAttribute('aria-label', on ? 'Fermer le menu' : 'Menu');
    if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('on', on); root.classList.toggle('mn-on', on && small());
    for (const e of [$('main'), document.querySelector('.foot')]) if (e) e.inert = on && small();
    if (!on) timer = setTimeout(() => { mn.hidden = true; }, 420);
  };
  btn.addEventListener('click', () => set(!open, btn)); tel.addEventListener('click', () => set(!open, tel));
  // À la souris, le panneau s'ouvre au survol et reste tant qu'on est dessus.
  let near = 0; const hover = matchMedia('(hover:hover) and (pointer:fine)');
  for (const e of [btn, mn]) { e.addEventListener('pointerenter', () => { if (hover.matches && !small()) { clearTimeout(near); near = setTimeout(() => set(true, btn), e === btn ? 90 : 0); } }); e.addEventListener('pointerleave', () => { if (hover.matches && !small()) { clearTimeout(near); near = setTimeout(() => set(false), 260); } }); }
  mn.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', (e) => { if (open && !mn.contains(e.target) && !nav.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => {
    if (!open) return; if (e.key === 'Escape') { set(false); from?.focus(); return; }
    const L = [...mn.querySelectorAll('a')].filter((a) => a.offsetParent), i = L.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); }
    if (e.key === 'Tab' && small()) { const all = [tel, ...L], k = all.indexOf(document.activeElement); e.preventDefault(); all[(k + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus(); }
  });
  mn.addEventListener('focusout', (e) => { if (open && !small() && e.relatedTarget && !mn.contains(e.relatedTarget) && !nav.contains(e.relatedTarget)) set(false); });
  addEventListener('pageshow', () => set(false)); matchMedia('(max-width:819px)').addEventListener('change', () => set(false));
})();
// Le site garde ses animations même si l'ordinateur les a coupées (choix du propriétaire, 25 déc. 2026). Celui qu'elles gênent les coupe ici, pour ce site.
(() => {
  const n = document.querySelector('.foot nav'); let c; try { c = localStorage.calme; } catch { return; } if (!n) return;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = c ? 'Remettre les animations' : 'Couper les animations';
  b.addEventListener('click', () => { if (c) localStorage.removeItem('calme'); else localStorage.calme = '1'; location.reload(); }); n.append(b);
})();
