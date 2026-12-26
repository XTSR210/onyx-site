/* ONYX : page Tarifs. Le visiteur compose, le prix suit, puis sa configuration part avec sa demande dans ONYX HQ. */
(() => {
  'use strict';
  const T = window.TARIFS, box = document.getElementById('composer'), f = document.getElementById('cf'); if (!T || !box) return;
  const $ = (s) => document.getElementById(s), rm = document.documentElement.classList.contains('rm'), nf = (n) => Number(n).toLocaleString('fr-FR'), eur = T.eur, B = T.biz, E = T.ember;
  const S = { product: 'business', seats: 10, billing: 'year', options: [], os: '' }, wall = $('cfWall'), range = $('cfRange'), num = f.elements.seats, CELLS = 250;
  // Le curseur : cinq paliers de même largeur, pour choisir aussi bien 12 que 180.
  const STOP = [...B.off.map(([n]) => n), 500], W = 1000 / (STOP.length - 1);
  const place = (n) => { const i = Math.min(STOP.length - 2, STOP.filter((x) => n >= x).length - 1); return Math.min(1000, (i + (n - STOP[i]) / (STOP[i + 1] - STOP[i])) * W); };
  const count = (p) => { const i = Math.min(STOP.length - 2, Math.floor(p / W)); return Math.round(STOP[i] + (p / W - i) * (STOP[i + 1] - STOP[i])); };

  /** Chiffres qui roulent, calés à droite : les unités restent à leur place. */
  function roll(el, text) {
    const a = [...text]; el.style.setProperty('--len', a.length);
    while (el.children.length > a.length) el.firstChild.remove(); while (el.children.length < a.length) el.prepend(document.createElement('span'));
    a.forEach((c, i) => { const e = el.children[i], n = /\d/.test(c); if (n && e.className !== 'd') { e.className = 'd'; e.innerHTML = `<i>${[...'0123456789'].map((x) => `<u>${x}</u>`).join('')}</i>`; void e.offsetWidth; } if (!n) { e.className = 'c'; e.textContent = c; } else e.style.setProperty('--d', c); });
  }
  wall.innerHTML = '<i></i>'.repeat(CELLS) + '<b hidden></b>'; const cells = [...wall.children].slice(0, CELLS), more = wall.lastChild; let lit = 0;
  function light(n) {
    const to = Math.min(CELLS, n), a = Math.min(lit, to), b = Math.max(lit, to), gap = Math.min(9, 420 / Math.max(1, b - a));
    for (let i = a; i < b; i++) { cells[i].style.setProperty('--t', `${Math.round((to > lit ? i - a : b - 1 - i) * gap)}ms`); cells[i].classList.toggle('on', i < to); }
    lit = to; more.hidden = n <= CELLS; more.textContent = `et ${nf(n - CELLS)} de plus`;
  }

  // Paiement en ligne : ouvert quand ONYX HQ a relié Stripe. Sinon, la demande part comme avant.
  let live = 0; const PAY = 'https://onyx-api.ecomsia.fr/maj/', note = document.querySelector('.cf-note'), calm = note.innerHTML; fetch(`${PAY}paiement.json`).then((r) => r.json()).then((d) => { if (d.ember) { live = d.days; draw(); } }).catch(() => {});
  let off = 0, was = '', say = 0, ready = false;
  function draw() {
    const biz = S.product === 'business', q = T.quote(S), other = (k) => T.quote({ ...S, billing: k }), year = q.billing === 'year'; if (biz) S.seats = q.seats;
    box.classList.toggle('biz', biz); box.classList.toggle('ember', !biz); f.querySelectorAll('.of-biz').forEach((e) => { e.hidden = !biz; }); f.querySelectorAll('.of-ember').forEach((e) => { e.hidden = biz; });
    f.querySelectorAll('.cf-o').forEach((l) => l.classList.toggle('on', l.firstChild.checked));
    if (was !== S.product) { was = S.product; $('cfX').innerHTML = (biz ? ['team', 'core', 'pilot', 'hq'] : ['hq']).map(window.onyxAsk ? window.onyxAsk.X : () => '').join(''); $('cfName').textContent = biz ? 'ONYX BUSINESS' : 'ONYX Ember'; }
    for (const k of ['year', 'month']) { f.querySelector(`[data-u=${k}]`).textContent = eur(biz ? other(k).unit : E[k]); f.querySelector(`[data-s=${k}]`).textContent = biz ? 'par ordinateur et par mois' : k === 'year' ? `${eur(E.month * 12 - E.year)} de moins que 12 mois` : 'on arrête quand on veut'; }
    if (biz) {
      light(q.seats); if (document.activeElement !== num) num.value = q.seats; num.style.setProperty('--l', String(num.value || q.seats).length); f.querySelector('[data-add="-1"]').disabled = q.seats <= B.min;
      const p = place(q.seats); if (document.activeElement !== range || Math.abs(range.value - p) > W / 3) range.value = p; range.style.setProperty('--v', range.value / 1000); range.setAttribute('aria-valuetext', `${nf(q.seats)} ordinateurs${q.off ? `, remise de ${q.off} %` : ''}`);
      $('cfHint').innerHTML = q.next ? `<button type="button" data-seats="${q.next.seats}">${q.next.seats} ordinateurs coûtent moins cher que ${q.seats} : ${eur(q.next.month)} au lieu de ${eur(q.month)}</button>` : '';
    }
    document.querySelectorAll('[data-row]').forEach((r) => { const i = B.off.findIndex(([n]) => n === Number(r.dataset.row)); r.classList.toggle('on', biz && q.seats >= B.off[i][0] && q.seats < (B.off[i + 1]?.[0] ?? Infinity)); });
    f.querySelectorAll('.cf-r li').forEach((l, i) => l.classList.toggle('on', q.seats >= STOP[i] && q.seats < (STOP[i + 1] ?? Infinity)));
    const main = biz ? q.month : q.price, per = biz || !year ? 'par mois' : 'par an'; roll($('cfTot'), eur(main));
    $('cfSub').textContent = biz ? `hors taxes par mois, ${year ? `payé à l’année : ${eur(q.year)}` : 'payé chaque mois'}` : `${per}, taxes comprises`;
    const e = $('cfOff'); e.hidden = !biz || !q.off; e.textContent = `−${q.off} %`; if (biz && q.off > off && !rm) { for (const [x, c] of [[e, 'pop'], [$('total'), 'ray']]) { x.classList.remove(c); void x.offsetWidth; x.classList.add(c); } } off = biz ? q.off : 0;
    const li = (a, b, s = '') => `<li><span>${a}${s ? `<small>${s}</small>` : ''}</span><b>${b}</b></li>`;
    $('cfLines').innerHTML = biz ? li(`${nf(q.seats)} ordinateurs`, eur(q.license), `${eur(q.unit)} chacun${q.off ? `, au lieu de ${eur(B[q.billing])}` : ''}`) + (q.support ? li('Assistance prioritaire', eur(q.support), 'par mois') : '') + (q.once ? li('Installation et formation', eur(q.once), 'une seule fois') : '') : li('Une clé', `${E.seats} ordinateurs`, 'Mac et Windows') + (year ? li('Au lieu de', eur(E.month * 12), '12 mois payés un par un') : '');
    const now = !biz && live; $('cfGo').textContent = biz ? 'Recevoir cette offre' : now ? `Essayer ${live} jours gratuitement` : 'Recevoir ma clé';
    note.innerHTML = now ? `Rien à payer pendant ${live} jours, puis ${eur(q.price)} ${per}. On arrête d’un clic, quand on veut. <a href="/#cle">J’ai déjà une clé</a>` : calm;
    const m = $('cfMini'); m.querySelector('b').textContent = eur(main) + (biz ? ' HT' : ''); m.querySelector('span').textContent = per + (biz ? `, ${nf(q.seats)} ordinateurs` : '');
    clearTimeout(say); say = setTimeout(() => { $('cfSay').textContent = `${eur(main)} ${per}${biz ? ` hors taxes, pour ${nf(q.seats)} ordinateurs` : ''}`; }, 700);
    if (ready) history.replaceState(history.state, '', `#${S.product}${biz ? `-${q.seats}` : ''}${year ? '' : '-mois'}`);
  }
  const seats = (n) => { S.product = 'business'; f.elements.product.value = 'business'; S.seats = n; draw(); };
  f.addEventListener('submit', (e) => e.preventDefault());
  f.addEventListener('input', (e) => {
    const t = e.target; if (t === range) return seats(count(Number(t.value))); if (t === num) return t.value && seats(t.value);
    S.options = [...f.querySelectorAll('[name=options]:checked')].map((x) => x.value); for (const k of ['product', 'billing', 'os']) S[k] = f.elements[k].value; draw();
  });
  num.addEventListener('blur', () => { num.value = S.seats; num.style.setProperty('--l', String(S.seats).length); });
  num.addEventListener('keydown', (e) => { if (e.key === 'Enter') num.blur(); });
  // Au clavier, le curseur avance d'un ordinateur, ou de dix avec Page.
  range.addEventListener('keydown', (e) => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (!by) return; e.preventDefault(); range.value = place(S.seats + by); seats(S.seats + by); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-seats],[data-add]'); if (!b || b.closest('dialog')) return;
    seats(b.dataset.add ? S.seats + Number(b.dataset.add) : Number(b.dataset.seats)); if (b.closest('table')) box.scrollIntoView({ behavior: rm ? 'auto' : 'smooth' });
  });
  $('cfGo').addEventListener('click', (e) => {
    if (S.product === 'ember' && live) { const go = Object.assign(document.createElement('form'), { method: 'post', action: `${PAY}achat` }); go.append(Object.assign(document.createElement('input'), { type: 'hidden', name: 'by', value: S.billing })); document.body.append(go); return go.submit(); }
    window.onyxAsk({ ...S, options: S.product === 'business' ? S.options : [] }, e.currentTarget);
  });
  // Lien direct : /tarifs/#business-50, /tarifs/#ember, /tarifs/#business-12-mois.
  const go = () => { const h = /^#(business|ember)(?:-(\d+))?(-mois)?$/.exec(location.hash); if (!h) return; S.product = h[1]; if (h[2]) S.seats = Number(h[2]); S.billing = h[3] ? 'month' : 'year'; f.elements.product.value = S.product; f.elements.billing.value = S.billing; };
  addEventListener('hashchange', () => { go(); draw(); });
  go(); draw(); ready = true;
})();
