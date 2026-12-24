/* ONYX : demander ONYX. Trois étapes (quoi, pour combien d'ordinateurs, où répondre), et la demande arrive dans ONYX HQ.
   Sans JavaScript, les mêmes boutons ouvrent un e-mail. */
(() => {
  'use strict';
  const API = 'https://onyx-api.ecomsia.fr/v1/demande', MAIL = 'contact@ecomsia.fr', root = document.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = { product: '', seats: 1, os: '', step: 0, at: 0, v: { name: '', company: '', email: '', phone: '', message: '' }, busy: false };
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const biz = () => S.product === 'business', say = (tu, vous) => (biz() ? vous : tu), nf = (n) => Number(n).toLocaleString('fr-FR');
  // Le X d'ONYX : la lumière part du centre, puis la pierre pousse le long. Toujours entier, jamais en morceaux.
  const X = (c) => `<span class="ax ${c}" aria-hidden="true"><svg class="ax-s" viewBox="-4 -4 108 108"><polygon fill="#cfc8e2" points="0,0 0,26.4 73.6,100 100,100"/><polygon fill="#0c0812" points="0,0 26.4,0 100,73.6 100,100"/><polygon fill="#cfc8e2" points="0,100 26.4,100 100,26.4 100,0"/><polygon fill="#0c0812" points="0,100 0,73.6 73.6,0 100,0"/></svg><svg class="ax-l" viewBox="-4 -4 108 108">${[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => `<line x1="50" y1="50" x2="${x}" y2="${y}" pathLength="1"/>`).join('')}</svg></span>`;
  let css = null, d = null, from = null, box = null;
  const style = () => (css ||= new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/ask.css?v=1'; l.onload = l.onerror = ok; document.head.append(l); }));

  const STEPS = [
    () => `<h2 tabindex="-1">Qu’est-ce qu’on installe ?</h2><div class="ak-two">
      ${[['ember', 'hq', 'ONYX Ember', 'Pour toi, sur ton Mac ou ton PC.'], ['business', 'biz', 'ONYX BUSINESS', 'Pour votre équipe, sur votre serveur.']].map(([k, c, n, t]) => `<button type="button" class="ak-pick${S.product === k ? ' on' : ''}" data-product="${k}">${k === 'business' ? `<span class="ak-xs">${['team', 'core', 'pilot'].map(X).join('')}</span>` : X(c)}<b>${n}</b><span>${t}</span></button>`).join('')}</div>`,
    () => `<h2 tabindex="-1">Pour combien d’ordinateurs ?</h2><p class="ak-lead">${say('Compte chaque Mac ou PC où tu veux ONYX.', 'Comptez un poste par personne. Vous pourrez en ajouter plus tard.')}</p>
      <div class="ak-n"><button type="button" data-add="-1" aria-label="Un de moins">−</button><input name="seats" type="number" inputmode="numeric" min="1" max="10000" value="${S.seats}" aria-label="Nombre d’ordinateurs"><button type="button" data-add="1" aria-label="Un de plus">+</button></div>
      <div class="ak-chips" role="group" aria-label="Choix rapides">${(biz() ? [5, 10, 25, 50, 100, 250] : [1, 2, 3, 5, 10]).map((n) => `<button type="button" data-seats="${n}">${n}</button>`).join('')}</div>
      <div class="ak-os" role="radiogroup" aria-labelledby="akOs"><p id="akOs">${say('Tu es sur', 'Vous êtes sur')}</p>${[['mac', 'Mac'], ['windows', 'Windows'], ['both', 'Les deux']].map(([k, n]) => `<label><input type="radio" name="os" value="${k}"${S.os === k ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>`,
    () => `<h2 tabindex="-1">${say('Où t’envoyer la réponse ?', 'Où vous répondre ?')}</h2><p class="ak-lead">${say('Tu reçois le prix et ta clé d’authentification par e-mail.', 'Vous recevez le prix et votre clé d’authentification par e-mail.')}</p>
      <div class="ak-f">${field('name', say('Ton nom', 'Votre nom'), 'text', 'name', 100, true)}${biz() ? field('company', 'Votre entreprise', 'text', 'organization', 120, true) : ''}${field('email', 'E-mail', 'email', 'email', 160, true)}${field('phone', '', 'tel', 'tel', 30, false, say('Téléphone, si tu préfères un appel', 'Téléphone, si vous préférez un appel'))}
        <label class="wide"><span>${say('Ce que tu veux faire avec ONYX (facultatif)', 'Ce que vous voulez faire avec ONYX (facultatif)')}</span><textarea name="message" rows="3" maxlength="1500">${esc(S.v.message)}</textarea></label>
        <label class="ak-z" aria-hidden="true">Ne rien écrire ici<input name="zz" tabindex="-1" autocomplete="off"></label></div>
      <p class="ak-err" role="alert" hidden></p><p class="ak-note">${say('Ta demande ne t’engage à rien. Tes coordonnées servent seulement à te répondre.', 'Votre demande ne vous engage à rien. Vos coordonnées servent seulement à vous répondre.')} <a href="/legal/confidentialite/#site" target="_blank" rel="noopener">Confidentialité</a></p>`,
    () => `<div class="ak-ok">${X(biz() ? 'biz' : 'hq')}<h2 tabindex="-1">C’est reçu.</h2><p class="ak-lead">${say('La réponse arrive à', 'La réponse arrive à')} <b>${esc(S.v.email)}</b>, avec le prix et la marche à suivre.</p>${S.ref ? `<p class="ak-ref">Demande <b>${esc(S.ref)}</b>, ${biz() ? 'ONYX BUSINESS' : 'ONYX Ember'} pour ${nf(S.seats)} ordinateur${S.seats > 1 ? 's' : ''}</p>` : ''}<p class="ctas"><button type="button" class="btn btn-main" data-end>Fermer</button><a class="btn btn-ghost" href="/aide/#installer">Voir comment on l’installe</a></p></div>`,
  ];
  function field(k, label, type, auto, max, need, alt) { return `<label${k === 'phone' && !biz() ? ' class="wide"' : ''}><span>${alt || label}</span><input name="${k}" type="${type}" autocomplete="${auto}" maxlength="${max}" value="${esc(S.v[k])}"${need ? ' aria-required="true"' : ''}><small class="ak-bad" hidden></small></label>`; }

  function build() {
    d = document.createElement('dialog'); d.className = 'ask'; d.setAttribute('aria-label', 'Demander ONYX');
    d.innerHTML = `<form class="ak" novalidate><header><ol class="ak-p"><li></li><li></li><li></li></ol><button type="button" class="ak-x" data-end aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><div class="ak-body"><div class="ak-step"></div><div class="ak-see" aria-hidden="true"></div></div><footer><button type="button" class="btn btn-ghost" data-back>Retour</button><button class="btn btn-main" data-next>Continuer</button></footer></form>`;
    document.body.append(d); box = d.querySelector('.ak-step');
    d.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
    d.addEventListener('click', click); d.addEventListener('input', input);
    d.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); next(); });
    // La page derrière ne défile pas : le panneau couvre tout l'écran.
    for (const k of ['wheel', 'touchmove']) d.addEventListener(k, (e) => { if (d.scrollHeight <= d.clientHeight && !e.target.closest('textarea')) e.preventDefault(); }, { passive: false });
  }
  function draw(dir = 1) {
    const s = S.step, end = s === 3, c = biz() ? 'biz' : 'hq';
    d.className = `ask on ${c} s${s}`; d.style.setProperty('--dir', dir); box.innerHTML = STEPS[s](); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    d.querySelectorAll('.ak-p li').forEach((l, i) => l.classList.toggle('on', i <= s)); d.querySelector('.ak-p').setAttribute('aria-label', end ? 'Terminé' : `Étape ${s + 1} sur 3`);
    d.querySelector('[data-back]').hidden = s === 0 || end; const n = d.querySelector('[data-next]'); n.hidden = end || s === 0; n.textContent = s === 2 ? 'Envoyer ma demande' : 'Continuer'; n.disabled = false; d.scrollTop = 0;
    if (s === 1) seats(S.seats, true); else d.querySelector('.ak-see').textContent = '';
    box.querySelector('h2').focus({ preventScroll: true });
  }
  /** Un petit écran par ordinateur : ils s'allument avec le nombre choisi. */
  function seats(n, fresh) {
    S.seats = Math.min(10000, Math.max(1, Math.round(Number(n)) || 1)); const see = d.querySelector('.ak-see'), [w, all] = S.seats <= 12 ? [4, 12] : S.seats <= 48 ? [8, 48] : [10, 100];
    if (fresh || see.dataset.all !== String(all)) { see.dataset.all = all; see.style.setProperty('--w', w); see.style.setProperty('--m', { 12: 12, 48: 16, 100: 20 }[all]); see.innerHTML = Array.from({ length: all }, (_, i) => `<i style="--t:${((i % w) + Math.floor(i / w)) * (all > 48 ? 14 : 26)}ms"></i>`).join('') + '<b hidden></b>'; void see.offsetWidth; }
    see.querySelectorAll('i').forEach((x, i) => x.classList.toggle('on', i < S.seats)); const more = see.querySelector('b'); more.hidden = S.seats <= all; more.textContent = `+ ${nf(S.seats - all)}`;
    const f = d.querySelector('[name=seats]'); if (f && document.activeElement !== f) f.value = S.seats; f?.style.setProperty('--l', String(f.value || S.seats).length);
    d.querySelectorAll('[data-seats]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.seats) === S.seats))); d.querySelector('[data-add="-1"]').disabled = S.seats <= 1;
  }
  function click(e) {
    const b = e.target.closest('button,a'); if (!b || S.busy) return;
    if ('end' in b.dataset) return shut(); if ('back' in b.dataset) { S.step--; return draw(-1); }
    if (b.dataset.product) { if (S.product !== b.dataset.product) S.seats = b.dataset.product === 'business' ? 10 : 1; S.product = b.dataset.product; S.step = 1; return draw(); }
    if (b.dataset.add) return seats(S.seats + Number(b.dataset.add)); if (b.dataset.seats) return seats(b.dataset.seats);
  }
  function input(e) {
    const t = e.target; if (t.name === 'seats') { if (t.value) seats(t.value); return; } if (t.name === 'os') { S.os = t.value; return; }
    if (t.name in S.v) { S.v[t.name] = t.value; const m = t.parentElement.querySelector('.ak-bad'); if (m) { m.hidden = true; t.removeAttribute('aria-invalid'); } }
  }
  function next() { if (S.busy) return; if (S.step === 1) { S.step = 2; return draw(); } if (S.step === 2) return send(); }
  async function send() {
    const v = Object.fromEntries(Object.entries(S.v).map(([k, x]) => [k, x.trim()])), bad = {};
    if (v.name.length < 2) bad.name = say('Écris ton nom.', 'Écrivez votre nom.');
    if (biz() && v.company.length < 2) bad.company = 'Écrivez le nom de votre entreprise.';
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[a-z]{2,}$/i.test(v.email)) bad.email = v.email ? 'Cette adresse n’est pas complète.' : say('Écris ton adresse e-mail.', 'Écrivez votre adresse e-mail.');
    if (v.phone && !/^[\d +().\/-]{6,30}$/.test(v.phone)) bad.phone = 'Un numéro ne contient que des chiffres, des espaces et +.';
    box.querySelectorAll('.ak-bad').forEach((m) => { const i = m.previousElementSibling, t = bad[i.name]; m.hidden = !t; m.textContent = t || ''; t ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); });
    const err = box.querySelector('.ak-err'), first = Object.keys(bad)[0]; err.hidden = true; if (first) return box.querySelector(`[name=${first}]`).focus();
    const n = d.querySelector('[data-next]'), stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000); S.busy = true; n.disabled = true; n.textContent = 'Envoi…'; d.classList.add('busy');
    let r = null, code = 0;
    try {
      const soon = 3200 - (Date.now() - S.at); if (soon > 0) await new Promise((k) => setTimeout(k, soon));
      const a = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ product: S.product, seats: S.seats, os: S.os, ...v, company: biz() ? v.company : '', ms: Date.now() - S.at, site: box.querySelector('[name=zz]').value }), signal: stop.signal }); code = a.status; r = await a.json();
    } catch { /* message juste après */ }
    clearTimeout(t); S.busy = false; d.classList.remove('busy');
    if (r?.ok) { S.ref = r.ref || ''; S.step = 3; return draw(); }
    n.disabled = false; n.textContent = 'Envoyer ma demande'; err.hidden = false;
    err.innerHTML = `${code === 429 ? 'Trop de demandes sont parties d’ici aujourd’hui.' : `La demande n’est pas partie. ${say('Vérifie ta connexion, puis réessaie.', 'Vérifiez votre connexion, puis réessayez.')}`} ${say('Tu peux aussi écrire à', 'Vous pouvez aussi écrire à')} <a href="mailto:${MAIL}?subject=${encodeURIComponent(biz() ? 'ONYX BUSINESS' : 'ONYX Ember')}">${MAIL}</a>.`;
    const f = r?.field && box.querySelector(`[name=${r.field}]`); if (f) f.focus();
  }

  async function open(product, by) {
    await style(); if (!d) build(); if (d.open) return; from = by || null;
    if (S.step === 3) { S.step = 0; S.v.message = ''; }
    if (product && product !== S.product) { S.product = product; S.seats = product === 'business' ? 10 : 1; } S.step = product ? Math.max(1, S.step) : S.step; S.at ||= Date.now();
    d.showModal(); root.classList.add('ask-on'); history.pushState({ ask: 1 }, ''); draw();
  }
  let going = false;
  function hide() { if (!d?.open) return; d.classList.remove('on'); setTimeout(() => { d.close(); root.classList.remove('ask-on'); from?.focus({ preventScroll: true }); }, rm ? 0 : 320); }
  function shut() { if (going) return; if (history.state?.ask) { going = true; history.back(); } hide(); setTimeout(() => { going = false; }, 400); }
  addEventListener('popstate', () => { if (d?.open) hide(); });
  document.addEventListener('click', (e) => { const a = e.target.closest?.('[data-ask]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(a.dataset.ask, a); });
  if (/^#demande/.test(location.hash)) open({ '#demande-ember': 'ember', '#demande-business': 'business' }[location.hash] || '');
  else (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(style);
})();
