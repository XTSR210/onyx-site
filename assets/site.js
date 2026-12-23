/* ONYX : le site. Un seul moteur de défilement anime toutes les scènes ; chaque scène reçoit son avancement de 0 à 1. */
(() => {
  'use strict';
  const root = document.documentElement, rm = root.classList.contains('rm');
  const $ = (id) => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const c01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v, seg = (p, a, b) => c01((p - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const io = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, out = (k) => 1 - Math.pow(1 - k, 3), inn = (k) => k * k * k;
  const ST = window.STONE && window.STONE.ok ? window.STONE : null;
  root.classList.add('io');
  // Sur téléphone la barre du navigateur se replie en défilant : on garde la hauteur stable, celle où elle est dépliée.
  const touch = matchMedia('(hover:none) and (pointer:coarse)').matches, gauge = document.createElement('i'); gauge.style.cssText = 'position:absolute;left:0;top:0;width:0;height:100svh;visibility:hidden'; document.body.append(gauge);
  const tall = () => (touch && gauge.offsetHeight) || innerHeight;
  let vw = innerWidth, vh = tall(), small = vw < 820;
  const put = (el, v) => { if (el && el._t !== v) { el._t = v; el.style.transform = v; } };
  const fade = (el, v) => { v = Math.round(v * 200) / 200; if (el && el._o !== v) { el._o = v; el.style.opacity = v; if (el._h === undefined) el._h = Boolean(el.closest('[aria-hidden="true"]') || el.querySelector('a,button')); if (el._h) el.style.visibility = v ? 'visible' : 'hidden'; } };
  const cls = (el, k, on) => { if (el) el.classList.toggle(k, on); };

  /* ---------- Couleurs de la famille ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const TINT = { hq: ['#8b5cf6', '#da68f1'], team: ['#1f6bff', '#66c7ff'], core: ['#ffae00', '#ffe27a'], pilot: ['#ff2438', '#ff7d66'] };
  for (const k in TINT) TINT[k] = TINT[k].map(hex);
  const mix3 = (a, b, k) => [0, 1, 2].map((i) => lerp(a[i], b[i], k));

  /* ---------- Scènes ---------- */
  const scenes = []; let sy = scrollY;
  const scene = (el, fn, o = {}) => { if (!el) return; let at = el; if (o.free) { at = document.createElement('i'); at.className = 'mk'; el.before(at); } scenes.push({ el, at, fn, top: 0, len: 1, last: -1, st: rm ? null : el.querySelector(':scope > .stick'), ...o }); };
  // Le bord d'une scène qui arrive ou qui part se fond dans la pierre au lieu d'être coupé net.
  const soft = (s, pre) => { const post = c01((sy - s.top - s.len) / vh), a = pre < 1 && s.top > 0 ? Math.round(vh * .3 * Math.min(1, (1 - pre) * 3)) : 0, b = post > 0 && post < 1 ? Math.round(vh * .3 * Math.min(1, post * 4)) : 0; if (a === s.mt && b === s.mb) return; s.mt = a; s.mb = b; s.st.classList.toggle('soft', Boolean(a || b)); s.st.style.setProperty('--mt', a + 'px'); s.st.style.setProperty('--mb', b + 'px'); };
  // Cartes et questions : elles montent et se posent, au rythme du défilement.
  // Distance qui reste avant qu'une scène se pose en haut de l'écran.
  const gap = (el) => scenes.find((s) => s.el === el).top - Math.min(sy, scrollY);
  let rise = []; const pageTop = (e) => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
  const lift = () => { for (const r of rise) { const k = Math.round(out(seg(sy + vh - r.y, 0, vh * .46)) * 500) / 500; if (k === r.k) continue; r.k = k; r.el.style.translate = k < 1 ? `0 ${((1 - k) * 130).toFixed(1)}px` : ''; r.el.style.scale = k < 1 ? (.93 + .07 * k).toFixed(4) : ''; r.el.style.opacity = k < 1 ? seg(k, 0, .75).toFixed(3) : ''; } };
  let tops = [];
  const measure = () => { vw = innerWidth; vh = tall(); small = vw < 820; for (const s of scenes) { s.top = s.at.getBoundingClientRect().top + scrollY; s.pre = -1; s.h = s.el.offsetHeight; s.len = s.free ? s.h + vh : Math.max(1, s.h - (s.st ? s.st.offsetHeight : vh)); s.last = -1; } tops = $$('section[id]').map((e) => [pageTop(e), e.id]); if (!rm) rise = $$('.offer, .news, .faq details').map((el) => ({ el, y: pageTop(el), k: -1 })); };

  const gem = (k = 'hq') => ({ x: 0, y: 0, w: 0, f: 0, s: 0, g: 1, rx: 0, ry: 0, rz: 0, a: TINT[k][0], b: TINT[k][1] });
  const slotR = {}, slot = (id) => { const e = slotR[id] ||= $(id), r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  // Un X posé dans la page : image du même cristal, née de la même lumière. Sur téléphone il suit le doigt au pixel près, là où le dessin en 3D arriverait une image en retard.
  const flat = () => small || touch, xds = {}, xd = (id, on) => { const e = xds[id]; if (e && e._on !== on) { e._on = on; e.classList.toggle('born', on); } };
  if (!rm) for (const [id, k] of Object.entries({ 's-c': 'hq', 's-r0': 'team', 's-r1': 'core', 's-r2': 'pilot', 's-r3': 'hq', 's-t0': 'team', 's-t1': 'core', 's-t2': 'pilot', 's-t3': 'hq', 's-o0': 'hq', 's-o1': 'team', 's-o2': 'core', 's-o3': 'pilot', 's-o4': 'hq', 's-q': 'hq', 's-end': 'face' })) { const at = $(id); if (!at) continue; const e = document.createElement('span'); e.className = 'xd ' + (k === 'face' ? 'hq face' : k); e.innerHTML = '<u></u><b></b><b></b>'; at.append(e); xds[id] = e; }
  if (!rm) { const o = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) xd(e.target.id, true); }, { threshold: .6 }); for (const id of ['s-o0', 's-o1', 's-o2', 's-o3', 's-o4', 's-q']) if ($(id)) o.observe($(id)); }
  const poses = []; // [section, marge en écrans, pose] : dessinées seulement quand la section est à l'écran

  /* ---------- 1. Ouverture ---------- */
  const lx = $('lx'), hero = { rx: 0, ry: 0, tx: 0, ty: 0 }, X0 = { x: 0, y: 0, w: 0, f: 0 };
  addEventListener('pointermove', (e) => { hero.tx = (e.clientX / vw - .5) * 2; hero.ty = (e.clientY / vh - .5) * 2; }, { passive: true });
  const letters = ['.lo', '.ln', '.ly'].map((s) => document.querySelector(s));
  let heroP = 0, t0 = performance.now(), ready = 0;
  const ease5 = (k) => k * k * k * (k * (k * 6 - 15) + 10);
  scene($('top'), (p) => {
    if (rm) return; heroP = p; cls($('hint'), 'gone', p > .01); const k = io(seg(p, .05, .75)), o = 1 - seg(p, .04, .2);
    letters.forEach((l, i) => { if (!l || (l._o === undefined && p <= .002)) return; l.style.animation = 'none'; const f = inn(seg(p, .02 + i * .012, .32)); put(l, `translate3d(${([-.42, -.24, -.12][i] * vw * f).toFixed(1)}px,${([.1, -.34, -.3][i] * vh * f).toFixed(1)}px,0) rotate(${([-16, -7, 12][i] * f).toFixed(1)}deg) scale(${(1 + 1.9 * f).toFixed(3)})`); fade(l, 1 - seg(p, .07, .21)); });
    for (const e of $$('#heroIn > .h1, #heroIn > .lead, #heroIn > .ctas, #heroIn > .caption, #heroIn > .ember-label')) if (e._o !== undefined || p > .002) { e.style.animation = 'none'; fade(e, o); put(e, `translate3d(0,${(-40 * (1 - o)).toFixed(1)}px,0)`); }
    const orb = $('orbit'); if (orb && (orb._o !== undefined || p > .002)) { orb.style.animation = 'none'; fade(orb, 1 - seg(p, .25, .7)); put(orb, `scale(${(1 + k * 1.1).toFixed(3)})`); }
  });
  let rang = false;
  const poseHero = (now) => {
    const r = lx.getBoundingClientRect(), t = ready < 0 ? (now - t0) / 1000 : 0, a = seg(t, .1, 1.7), z = inn(seg(heroP, .12, .95)), k = io(seg(heroP, .14, .7));
    X0.x = lerp(r.left + r.width / 2, vw / 2, k); X0.y = lerp(r.top + r.height / 2, vh / 2, k); X0.w = lerp(r.width, small ? vw * 1.9 : Math.max(vw, vh) * 3.4, z);
    X0.s = 1 - a; X0.rx = hero.ry * .32 * (1 - k); X0.ry = hero.rx * .5 * (1 - k); X0.rz = 0; if (!rang && a > .4) { rang = true; ST.ripple(X0.x, X0.y); }
    X0.g = 1 + 1.7 * (1 - ease5(seg(t, .9, 2.4))) + k * .9; X0.f = ease5(seg(t, .05, .3)) * (1 - (small ? seg(heroP, .3, .72) : seg(heroP, .74, .97))); X0.a = TINT.hq[0]; X0.b = TINT.hq[1];
    return X0;
  };

  /* ---------- 2. L'IA écrit ---------- */
  // La fenêtre est la vraie interface d'ONYX (assets/app) : le défilement la fait vivre, sans rien redessiner.
  const typer = (el, txt, k0 = 'textContent') => { let n = -1; return (k) => { const m = Math.round(k * txt.length); if (m !== n) { n = m; el[k0] = txt.slice(0, m); } }; };
  const coder = (pre) => {
    const L = [...pre.children], len = L.map((s) => s.textContent.length + 1), total = len.reduce((a, b) => a + b, 0); let at = -2, cut = -1;
    return (k) => {
      let c = k * total, i = 0; while (i < L.length && c >= len[i]) { c -= len[i]; i++; }
      if (i !== at) { L.forEach((s, n) => { s.classList.toggle('no', n > i || (n === i && k <= 0)); s.style.clipPath = ''; }); at = i; cut = -1; pre.scrollTop = pre.scrollHeight; }
      const w = i < L.length ? Math.round(c / len[i] * 100) : 100; if (w !== cut && L[i]) { L[i].style.clipPath = `inset(0 ${100 - w}% 0 0)`; cut = w; }
      return Math.min(i + 1, L.length);
    };
  };
  const live = $('direct'), frame = $('app');
  if (live && frame) {
    const caps = $$('.cap', live), phone = $('phone'), stage = $('stage');
    const T = { ask: [.05, .125], sent: .14, think: [.155, .25], html: [.27, .49], css: [.51, .68], test: [.70, .87], done: [.885, .955] }, marks = [0, .145, .26, .50, .69, .88, 1.01];
    let fit = 1, capAt = -1, W = null, last = null;
    const size = () => { fit = small ? 1 : Math.min(1.08, (stage.clientWidth - 48) / 1360, (stage.clientHeight - 24) / 760); stage.style.setProperty('--k', fit.toFixed(4)); };
    addEventListener('resize', size, { passive: true }); size(); setTimeout(size, 400);
    const set = (el, k, v) => { if (el[k] !== v) el[k] = v; };
    const boot = () => {
      const d = frame.contentDocument; if (W || !d || !d.getElementById('pvIn')) return;
      const g = (id) => d.getElementById(id), one = (s) => d.querySelector(s), pv = g('pv'), pvIn = g('pvIn'), cur = g('cursor');
      const phIn = $('phIn'); phIn.innerHTML = ''; phIn.className = 'ph-in s1 s2 s3 s4 s5 s6 s7 s8 s9'; const clone = document.importNode(pvIn, true); clone.removeAttribute('id'); $$('[id]', clone).forEach((e) => { if (e.id === 'pName') e.textContent = 'Camille'; if (e.id === 'pDay') e.textContent = 'Jeudi, 14 h'; if (e.id === 'pOk') e.classList.add('on'); e.removeAttribute('id'); }); phIn.appendChild(clone); $$('[data-l]', clone).forEach((e) => e.classList.add('on'));
      if (document.documentElement.classList.contains('rm')) { $$('[data-l]', pv).forEach((e) => e.classList.add('on')); g('thinkT').textContent = 'Un salon de quartier, chaleureux. Il faut les prix visibles tout de suite et un rendez-vous en deux champs.'; return; }
      const byLine = $$('[data-l]', pv).map((e) => [Number(e.dataset.l), e]), hide = (el, v) => cls(el, 'hide', v);
      const input = g('chatInput'), list = g('messageList'), main = one('.chat-main'), think = g('think'), run = g('run'), box = g('live'), use = one('.assistant-usage'), ml = g('modelLoadBtn'), mlT = ml.querySelector('.ml-txt'), ring = g('ctxRing'), state = g('taskProgressLabel');
      const ask = typer(input, 'Crée le site d’Atelier Nour, un salon de coiffure à Nantes, avec un formulaire de rendez-vous.', 'value');
      const th = typer(g('thinkT'), 'Un salon de quartier, chaleureux. Il faut les prix visibles tout de suite et un rendez-vous en deux champs. J’écris la page, puis le style, et j’essaie le formulaire comme un visiteur.');
      const say = typer(g('say'), 'Ton site est prêt. J’ai envoyé une demande de rendez-vous sur ordinateur et sur téléphone : elle est bien confirmée. Les prix sont des exemples, donne-moi les tiens.');
      const h = coder(g('codeH')), c = coder(g('codeC')), nm = typer(g('pName'), 'Camille'), dy = typer(g('pDay'), 'Jeudi, 14 h');
      const spot = (el) => { const a = el.getBoundingClientRect(), b = pv.getBoundingClientRect(); return [a.left - b.left + a.width * .55, a.top - b.top + a.height * .6]; };
      let listH = -1;
      W = (p) => {
        const home = p < T.sent, work = !home && p < T.done[1], hk = seg(p, ...T.html), ck = seg(p, ...T.css), q = seg(p, ...T.test), tk = seg(p, ...T.think);
        // Accueil, saisie, envoi
        cls(main, 'is-empty', home); hide(g('chatEmpty'), !home); hide(list, home);
        ask(home ? seg(p, ...T.ask) : 0); set(input, 'placeholder', home ? 'Écris ton message : nemotron-3.5-bolt:e4b se chargera à l’envoi' : work ? 'Écris-lui sans l’arrêter : elle lira ton message après son action en cours' : 'nemotron-3.5-bolt:e4b est chargé · écris ton message…');
        cls(g('sendChatBtn'), 'hidden', work); cls(g('cancelChatBtn'), 'hidden', !work); if (ml.dataset.state !== (home ? 'off' : 'on')) { ml.dataset.state = home ? 'off' : 'on'; mlT.textContent = home ? 'Charger le modèle' : 'Décharger le modèle'; }
        ring.style.setProperty('--ctx', (home ? 0 : 6 + 34 * seg(p, T.sent, 1)).toFixed(0)); set(state, 'textContent', home ? 'Prêt' : p < T.html[0] ? 'Réfléchit' : p < T.css[0] ? 'Écrit index.html' : p < T.test[0] ? 'Écrit style.css' : p < T.done[0] ? 'Essaie la page' : 'Terminé');
        // Réflexion
        hide(think, p < T.think[0]); th(tk); const open = p < T.html[0] - .004; if (think.open !== open) think.open = open; cls(think, 'live', open);
        set(g('thinkL'), 'textContent', open ? `Réflexion en cours · ${1 + Math.round(tk * 8)} s · ≈ ${Math.round(4 + tk * 56)} tokens` : 'A réfléchi 9 s · ≈ 60 tokens');
        // Action en cours, puis fichier écrit ligne par ligne
        hide(run, home || p >= T.done[0]); const act = p < T.html[0] ? ['Réflexion…', T.think] : p < T.css[0] ? ['Création index.html', T.html] : p < T.test[0] ? ['Création style.css', T.css] : ['Essai de index.html (ordinateur et téléphone)', T.test];
        set(g('runT'), 'textContent', act[0]); set(g('runS'), 'textContent', `${1 + Math.round(seg(p, ...act[1]) * 14)}s`);
        const inH = p < T.css[0], nl = h(hk), nc = c(ck); hide(box, p < T.html[0] || p >= T.test[0]); hide(g('codeH'), !inH); hide(g('codeC'), inH);
        set(g('liveT'), 'textContent', inH ? `Écrit index.html (${nl} ligne${nl > 1 ? 's' : ''})` : `Écrit style.css (${nc} ligne${nc > 1 ? 's' : ''})`); set(g('liveS'), 'textContent', `${1 + Math.round((inH ? hk : ck) * 14)} s`);
        // Aperçu : il s'ouvre dès les premières lignes ; sur téléphone il prend toute la fenêtre quand il y a de quoi voir
        cls(d.body, 'show-preview', small ? (hk > .55 && hk < 1) || (ck > .3 && p < T.done[0]) : hk > .03);
        cls(pv, 'raw', hk > 0); for (const [l, el] of byLine) cls(el, 'on', hk >= 1 || (hk > 0 && nl > l)); for (let i = 1; i <= 9; i++) cls(pv, 's' + i, ck >= 1 || (ck > 0 && nc > i + 1));
        const busy = (hk > 0 && hk < 1) || (ck > 0 && ck < 1) || (tk > 0 && tk < 1), sp = `${busy ? 50 + Math.round(9 * Math.abs(Math.sin(p * 90))) : 0} tok/s`; for (const id of ['tok', 'tokM']) { set(g(id), 'textContent', busy ? sp : '0,0 tok/s'); cls(g(id), 'idle', !busy); }
        // Essai : le curseur va au bouton, descend au formulaire, écrit, envoie.
        const max = Math.max(0, pvIn.offsetHeight - pv.clientHeight);
        const yy = hk < 1 ? max * .55 * seg(hk, .6, 1) : ck < 1 ? max * .55 * (1 - seg(ck, 0, .3)) + max * io(seg(ck, .62, .95)) : q < .25 ? max * (1 - io(seg(q, 0, .1))) : max * io(seg(q, .3, .42));
        put(pvIn, `translate3d(0,${(-yy).toFixed(1)}px,0)`); nm(seg(q, .5, .62)); dy(seg(q, .64, .72)); cls(g('pOk'), 'on', q > .82); cls(g('pBtn'), 'hit', q > .2 && q < .27); cls(g('pSend'), 'hit', q > .78 && q < .83);
        if (q > 0 && p < .9) { const A = spot(g('pBtn')), B = spot(g('pName').parentNode), D = spot(g('pSend')), start = [pv.clientWidth * .92, pv.clientHeight * .95]; let a = start, b = A, k = io(seg(q, .1, .2)); if (q > .42) { a = A; b = B; k = io(seg(q, .42, .5)); } if (q > .7) { a = B; b = D; k = io(seg(q, .72, .78)); } if (q > .2 && q <= .42) a = b = [A[0], Math.max(40, A[1])]; put(cur, `translate3d(${lerp(a[0], b[0], k).toFixed(1)}px,${lerp(a[1], b[1], k).toFixed(1)}px,0)`); fade(cur, seg(q, .04, .1) * (1 - seg(p, .87, .885))); } else fade(cur, 0);
        // Résultat
        hide(g('acts'), p < T.done[0]); hide(g('say'), p < T.done[0]); say(seg(p, ...T.done)); hide(g('card'), p < T.done[1]); hide(use, p < T.done[1]);
        const nh = home ? 0 : list.scrollHeight; if (nh !== listH) { listH = nh; list.scrollTop = nh; }
      };
      if (last !== null) W(last);
    };
    frame.addEventListener('load', boot); boot();
    scene(live, (p, pre) => {
      const e = out(seg(pre, .3, 1)), far = vh * .165, w = !small ? 0 : rm ? 1 : 1 - c01(gap(live) / far); put(frame, small ? (w >= 1 ? '' : `scale(${(.78 + .22 * w).toFixed(4)})`) : `translate(-50%,-50%) perspective(1600px) rotateX(${((1 - e) * 34).toFixed(2)}deg) scale(${((.74 + .26 * e) * fit).toFixed(4)})`); fade(frame, small ? seg(w, 0, .4) : seg(pre, .3, .62));
      let ci = 0; while (ci < caps.length - 1 && p >= marks[ci + 1]) ci++; if (ci !== capAt) { caps.forEach((c, i) => { c.classList.toggle('on', i === ci); c.classList.toggle('past', i < ci); }); capAt = ci; }
      last = p; W?.(p);
      const f = out(seg(p, .865, .94)); fade(phone, seg(p, .865, .9)); put(phone, `translate3d(${((1 - f) * 220).toFixed(1)}px,${((1 - f) * 60).toFixed(1)}px,0) rotate(${((1 - f) * 14 + (small ? 0 : 3)).toFixed(2)}deg)`);
    });
  }

  /* ---------- 3. La vidéo s'ouvre à travers le X ---------- */
  // Un X dans un carré de -1 à 1 : a = largeur de la fente, 1 = tout le carré.
  const xShape = (a) => [[-1, -1], [a - 1, -1], [0, -a], [1 - a, -1], [1, -1], [1, a - 1], [a, 0], [1, 1 - a], [1, 1], [1 - a, 1], [0, a], [a - 1, 1], [-1, 1], [-1, 1 - a], [-a, 0], [-1, a - 1]];
  let slit = null;
  const vid = $('demoVideo'); let filmP = 0, filmPre = 0;
  if ($('film')) {
    const T = $('filmT'), W1 = T.firstElementChild, W2 = T.lastElementChild, box = $('screen'), rims = $$('.rim', box), G = gem(); let was = -1, playing = false;
    scene($('film'), (p, pre) => {
      filmP = p; filmPre = pre; if (rm) return; if (pre > 0 && vid.preload !== 'auto') vid.preload = 'auto';
      const k = inn(seg(p, .1, .32)), e = out(seg(pre, .3, 1)), dx = small ? 30 : 58; put(W1, `translate3d(${(-(1 - e) * 4 - k * dx).toFixed(2)}vw,0,0)`); put(W2, `translate3d(${((1 - e) * 4 + k * dx).toFixed(2)}vw,0,0)`); fade(T, seg(pre, .3, .75) * (1 - seg(p, .1, .19)));
      fade(box, seg(p, .2, .212)); fade(rims[0], seg(p, .6, .7)); fade($('filmFull'), seg(p, .62, .7)); fade($('filmSub'), seg(p, .64, .72));
      const on = p > .3 && p < 1; if (on !== playing) { playing = on; if (on) { vid.play().catch(() => { vid.controls = true; }); } else vid.pause(); }
    }, { mood: [-.55, 1.2] });
    // Sur téléphone le cadre est plus étroit que la vidéo : il suit l'action.
    let pan = -1; vid.addEventListener('timeupdate', () => { const t = vid.currentTime, x = t < 1 ? 72 : t < 7 ? 56 : t < 9.2 ? 82 : t < 23.4 ? 56 : 50; if (x !== pan) { pan = x; vid.style.objectPosition = small ? x + '% 50%' : ''; } });
    const size = () => { const r = box.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; }, near = () => small ? seg(filmPre, .8, 1) : filmPre;
    poses.push([$('film'), .9, (now) => { const [x, y, w] = slot('s-f'), [bx, by, bw, bh] = size(), k = io(seg(filmP, .05, .21)), u = io(seg(filmP, .24, .46)); return [Object.assign(G, { x: lerp(x, bx, k), y: lerp(y, by, k), w: lerp(w, Math.min(bh * .91, bw), k), f: seg(near(), .3, .4) * (1 - seg(filmP, .37, .46)), s: 1 - seg(near(), .35, .95), g: 1 + k * 2, ry: (1 - k) * (Math.sin(now / 1500) * .28 + hero.rx * .3), rx: (1 - k) * Math.cos(now / 1900) * .14 + k * -.32 * (1 - u), rz: k * .08 * (1 - u) })]; }]);
    // La fente suit le X affiché, image par image : mêmes traits, même centre, même perspective. Puis elle rejoint les coins de la vidéo.
    slit = () => {
      if (rm) return; const p = filmP, key = p <= .19 ? 0 : p >= .66 ? 1 : p; if (key === was && key !== p) return; was = key; if (!key) return;
      if (key === 1) { vid.style.clipPath = rims[1].style.clipPath = 'none'; put(vid, ''); return; }
      const v = ST && ST.ok && held.get(G), [bx, by, bw, bh] = size(), a = .0177 + .05 * out(seg(p, .2, .28)) + .9323 * io(seg(p, .25, .64)), z = v ? io(seg(p, .39, .64)) : 1, zoom = 1.12 - .12 * io(seg(p, .22, .64)), far = v ? 1 - Math.pow(1 - Math.min(1, (1 - v.s) / .5), 3) : 1;
      const at = (d, grow) => xShape(Math.min(1, a + d)).map(([x, y]) => { const m = v ? ST.project(v, x * grow * far, -y * grow * far, .256) : [bx, by]; return [lerp(m[0], bx + x * grow * bw / 2, z) - bx, lerp(m[1], by + y * grow * bh / 2, z) - by]; });
      const css = (l, s, pad) => `polygon(${l.map(([x, y]) => `${(x / s + bw / 2 + pad).toFixed(1)}px ${(y / s + bh / 2 + pad).toFixed(1)}px`).join(',')})`;
      put(vid, `scale(${zoom.toFixed(4)})`); vid.style.clipPath = css(at(0, 1), zoom, 0); const r = 2.6 / (bh / 2); rims[1].style.clipPath = css(at(r, 1 + r), 1, 3);
    };
  }

  /* ---------- 4. Ce qu'elle crée ---------- */
  const ring = $('ring3');
  if (ring) {
    const M = [...ring.children], T = $$('#makesT li'), n = M.length; let on = -1;
    scene($('creations'), (p, pre) => {
      if (rm) return; const k = c01((p - .06) / .88) * (n - 1), i0 = Math.round(k), snap = i0 + Math.sign(k - i0) * Math.pow(Math.abs(k - i0) * 2, 3) / 2, W = small ? 230 : 300, z = small ? Math.min(1.12, vh * .42 / 300) : Math.max(.7, Math.min(1.5, vh * .5 / 372)), rise = out(seg(pre, .25, 1));
      // Éventail : la carte active fait face, les autres s'ouvrent de chaque côté.
      put(ring, `translate3d(0,${((1 - rise) * vh * .3).toFixed(1)}px,0) rotateX(${((1 - rise) * -38).toFixed(2)}deg) scale(${z.toFixed(3)})`);
      M.forEach((m, i) => { const d = i - snap, a = Math.min(1, Math.abs(d)), s = Math.sign(d); put(m, `translate(-50%,-50%) translate3d(${(d * W * .5 + s * a * W * .5).toFixed(1)}px,0,${(-a * W * .62 - Math.max(0, Math.abs(d) - 1) * W * .3).toFixed(1)}px) rotateY(${(-s * a * 48).toFixed(2)}deg)`); m.style.setProperty('--d', Math.min(1, Math.abs(d) / 2.6).toFixed(3)); m.style.zIndex = 20 - Math.round(Math.abs(d) * 2); cls(m, 'on', i === i0); });
      if (i0 !== on) { on = i0; T.forEach((t, i) => { cls(t, 'on', i === i0); cls(t, 'past', i < i0); }); }
    });
  }

  /* ---------- 5. Outils : les mots traversent l'écran, puis les panneaux se lèvent et s'empilent ---------- */
  const kin = $('kin');
  if (kin) scene(kin, (p) => { if (rm) return; [...kin.children].forEach((l, i) => { const d = i % 2 ? -1 : 1; if (small) { put(l.firstElementChild, `translate3d(${(d * 100 * (1 - out(seg(p, .05 + i * .05, .36 + i * .05)))).toFixed(2)}vw,0,0)`); l.style.setProperty('--f', (seg(p, .3 + i * .05, .52 + i * .06) * 104).toFixed(1) + '%'); return; } const q = seg(p, .02 + i * .06, .74 + i * .07); put(l.firstElementChild, `translate3d(${(d * (44 - 74 * q)).toFixed(2)}vw,0,0)`); l.style.setProperty('--f', (seg(q, .3, .72) * 104).toFixed(1) + '%'); }); }, { free: true, mood: [1.25, 1.1] });
  const panels = $$('.panel');
  panels.forEach((el, i) => {
    const next = panels[i + 1]; let up = 0, back = 0; if (rm) return;
    const draw = () => { put(el, up >= 1 && !back ? '' : `perspective(1700px) rotateX(${((1 - up) * 30).toFixed(2)}deg) scale(${(.9 + .1 * up - .07 * back).toFixed(4)})`); el.style.setProperty('--veil', (back * .74).toFixed(3)); };
    scene(el, (p) => { if (small) return; up = out(seg(p, .02, .46)); draw(); }, { free: true, mood: [1.25 - i * .32, 1 + i * .06] }); if (next) scene(next, (p) => { if (small) return; back = seg(p, 0, .5); draw(); }, { free: true });
  });

  // Sur téléphone, les cinq panneaux se font glisser ; les onglets y mènent et suivent.
  const deck = $('panels'), tabs = $$('#pnTabs button');
  if (deck && tabs.length) {
    let cur = -1; const mark = (i) => { if (i === cur) return; cur = i; tabs.forEach((t, n) => t.setAttribute('aria-pressed', String(n === i))); $('pnTabs').style.setProperty('--i', i); };
    const gap = () => panels[1].offsetLeft - panels[0].offsetLeft; mark(0);
    deck.addEventListener('scroll', () => mark(Math.max(0, Math.min(tabs.length - 1, Math.round(deck.scrollLeft / (gap() || 1))))), { passive: true });
    tabs.forEach((t, i) => t.addEventListener('click', () => deck.scrollTo({ left: i * gap(), behavior: rm ? 'auto' : 'smooth' })));
  }
  if ($('filmFull')) $('filmFull').addEventListener('click', () => { const go = vid.requestFullscreen || vid.webkitEnterFullscreen; if (go) { vid.play().catch(() => {}); go.call(vid); } });

  /* ---------- 6. IA locale ---------- */
  if ($('locale')) {
    const TX = 'Voici le résumé de ton contrat. Il dure un an et se renouvelle tout seul, sauf si tu préviens deux mois avant la fin. Le prix peut augmenter une fois par an, de 3 % au plus. Le point à surveiller : les frais de résiliation, article 9.', ty = typer($('ltxt'), TX), arcs = $$('#wifi path:not(.cut)'), G = gem(); let P = 0, lit = false;
    poses.push([$('locale'), 0, (now) => { const [x, y, w] = slot('s-l'); return [Object.assign(G, { x, y, w, f: seg(P, .46, .48) * (small ? 1 - seg(P, .92, 1) : 1), g: 1.1 + 2 * (1 - seg(P, .5, .68)), s: 1 - seg(P, .46, .62), ry: Math.sin(now / 1300) * .28 + hero.rx * .3, rx: Math.cos(now / 1700) * .16 })]; }]);
    scene($('locale'), (p, pre) => {
      P = p; if (!rm) { fade($('wifi').firstElementChild, 1 - seg(p, .42, .46)); if (p > .47 !== lit) { lit = !lit; if (lit && ST) { const [x, y] = slot('s-l'); ST.ripple(x, y); } } }
      const o = seg(p, .12, .34); arcs.forEach((a, i) => { a.style.opacity = 1 - c01(o * 3 - i) * .88; }); $('wifi').style.setProperty('--cut', seg(p, .3, .4).toFixed(3)); cls($('wifi'), 'off', p > .36);
      if (!rm) { const a = $('cutA'), b = $('cutB'), q = small ? seg(pre, .45, .85) : seg(p, 0, .06); fade(a, q * (1 - seg(p, .4, .46))); put(a, `translate3d(0,${(40 * (1 - out(small ? q : seg(p, 0, .08))) - 60 * inn(seg(p, .4, .47))).toFixed(1)}px,0)`); fade(b, seg(p, .46, .53)); put(b, `translate3d(0,${(60 * (1 - out(seg(p, .46, .55)))).toFixed(1)}px,0) scale(${(.94 + .06 * out(seg(p, .46, .55))).toFixed(3)})`); fade($('localSub'), seg(p, .84, .92)); }
      const k = seg(p, .06, .86); ty(k); $('ltok').textContent = k > 0 && k < 1 ? 52 + Math.round(6 * Math.abs(Math.sin(p * 70))) : k >= 1 ? 57 : 0;
      if (ST) ST.want = p > .34 && p < .46 ? .4 : 1;
    }, { mood: [.1, .75] });
  }

  /* ---------- 7. Intégrations ---------- */
  const wall = $('wall'); let tiles = [], words = [['', []], ['factures', ['ventes']], ['design', ['design']], ['site et code', ['code']], ['planning', ['reunions', 'projets']]];
  const loadApps = () => { if (loadApps.done) return; loadApps.done = 1; const s = document.createElement('script'); s.src = 'assets/apps.js?v=3'; s.onload = buildWall; document.head.appendChild(s); };
  // Un logo trop sombre pour la pierre passe en clair.
  const tone = (h) => { if (!h) return 'eeeaf7'; const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return .3 * r + .59 * g + .11 * b < .27 ? 'eeeaf7' : h; };
  const icon = (a) => a[4] ? `<img src="${a[4]}" alt="" width="28" height="28" decoding="async">` : `<svg viewBox="0 0 24 24"><path d="${a[3]}"/></svg>`;
  const buildWall = () => {
    const A = window.ONYX_APPS || [], few = (n) => { const by = {}, L = []; for (const a of A) (by[a[1]] ||= []).push(a); for (let i = 0; L.length < n && i < A.length; i++) for (const k in by) if (by[k][i] && L.length < n) L.push(by[k][i]); return L; }, list = small ? few(49) : A;
    const order = list.map((a, i) => [((i * 53) % list.length), a]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    wall.innerHTML = order.map((a) => `<i style="--c:#${tone(a[2])}" data-c="${a[1]}">${icon(a)}</i>`).join('');
    tiles = [...wall.children].map((el, i) => { const s = Math.sin(i * 12.9898) * 43758.5453, r = s - Math.floor(s), s2 = Math.sin(i * 78.233) * 12543.123, r2 = s2 - Math.floor(s2); return { el, x: (r - .5) * 2.4, y: (r2 - .5) * 2.2, z: -900 - r * 2200, a: (r2 - .5) * 240, d: r * .55, c: el.dataset.c }; });
    if ($('planA')) { const m = A.filter((a) => a[1] !== 'local'), row = (n) => { const l = m.slice(n * 15, n * 15 + 15); return `<div><span>${[...l, ...l].map((a) => `<i style="--c:#${tone(a[2])}">${icon(a)}<em>${a[0]}</em></i>`).join('')}</span></div>`; }; $('planA').innerHTML = [0, 1, 2, 3].map(row).join(''); $('planB').innerHTML = [4, 5, 6, 7].map(row).join(''); }
    measure(); kick();
  };
  if (wall) {
    const ft = $('findT'); let wi = -1, wk = -1;
    scene($('integrations'), (p, pre) => {
      const g = seg(p + (pre - 1) * .2, -.12, .36);
      for (const t of tiles) { const k = rm ? 1 : out(c01(g * 1.55 - t.d)); put(t.el, k >= 1 ? '' : `translate3d(${(t.x * vw * .6 * (1 - k)).toFixed(0)}px,${(t.y * vh * .6 * (1 - k)).toFixed(0)}px,${(t.z * (1 - k)).toFixed(0)}px) rotate(${(t.a * (1 - k)).toFixed(0)}deg)`); const o = Math.round(seg(k, .05, .6) * 20) / 20; if (t.o !== o) { t.o = o; t.el.style.opacity = o; } }
      put(wall, rm ? '' : small ? `rotateX(${(26 - 26 * g).toFixed(2)}deg) rotateZ(${(-7 + 7 * g).toFixed(2)}deg)` : `rotateX(${(26 - 16 * g + 6 * seg(p, .42, 1)).toFixed(2)}deg) rotateZ(${(-7 + 7 * g).toFixed(2)}deg) translateY(${(-40 * seg(p, .42, 1)).toFixed(1)}px)`);
      const s = seg(p, .46, .84), i = s <= 0 || s >= 1 ? 0 : 1 + Math.min(3, Math.floor(s * 4)), k = i ? (s * 4) % 1 : 0, w = words[i][0], n = Math.round(c01(k * 2.4) * w.length); if (i !== wi || n !== wk) { wi = i; wk = n; ft.textContent = w.slice(0, n); const lit = i && n >= w.length; wall.classList.toggle('pick', Boolean(lit)); for (const t of tiles) t.el.classList.toggle('hot', Boolean(lit) && words[i][1].includes(t.c)); }
      $$('#own li').forEach((l, n) => cls(l, 'on', rm || p > .85 + n * .035));
    });
  }

  /* ---------- 8. ONYX BUSINESS ---------- */
  const biz = $('business'), KEYS = ['team', 'core', 'pilot', 'hq'], GEM = KEYS.map((k, i) => ({ x: 0, y: 0, w: 0, f: 0, s: 0, g: 1, rx: 0, ry: 0, rz: 0, i, a: TINT[k][0], b: TINT[k][1] }));
  let bizP = -1, bizPre = 0, bizOn = false; const F0 = .215, FL = .152;
  if (biz) {
    const spark = $('spark'); spark.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="--h:${Math.round(18 + 78 * Math.abs(Math.sin(i * .62) * Math.cos(i * .23)))}%;--n:${i}"></i>`).join('');
    const apps = $$('.bz-app'); $$('.beat i').forEach((e, i) => e.style.setProperty('--n', i));
    scene(biz, (p, pre) => {
      bizP = p; bizPre = seg(pre, .3, .8); if (rm) return;
      // Sur téléphone : le pack, les quatre apps, puis le schéma. Chaque X naît à sa place, aucun ne traverse l'écran.
      if (small) {
        const op = $('bzOpen'), k = seg(p, .2, .27), m = $('bzMap'), row = $('bzRow'); fade(op, seg(pre, .35, .75) * (1 - k)); put(op, `scale(${(1 + .12 * inn(k)).toFixed(3)})`); op.style.setProperty('--sp', (1 - out(seg(pre, .35, .9))).toFixed(3)); xd('s-c', pre > .6 && p < .22);
        fade(row, seg(p, .25, .31) * (1 - seg(p, .58, .64))); fade(m, seg(p, .625, .69)); m.style.setProperty('--l', out(seg(p, .69, .85)).toFixed(3)); cls(m, 'on', p > .83); fade($('bzMini'), 0); apps.forEach((a) => fade(a, 0));
        for (let i = 0; i < 4; i++) { xd('s-r' + i, p > .245 + i * .02 && p < .6); xd('s-t' + i, p > .635 + i * .02); } return;
      }
      const op = $('bzOpen'), k = seg(p, .085, .13); fade(op, seg(pre, .45, .95) * (1 - k)); put(op, `scale(${(1 + .25 * inn(k)).toFixed(3)})`); op.style.setProperty('--sp', (1 - out(seg(pre, .35, 1))).toFixed(3));
      fade($('bzRow'), seg(p, .13, .165) * (1 - seg(p, .195, .22))); fade($('bzMini'), seg(p, .225, .25) * (1 - seg(p, .815, .835)));
      apps.forEach((a, i) => { const s = F0 + i * FL, q = seg(p, s + .012, s + .055), z = seg(p, s + FL - .022, s + FL + .004); fade(a, q * (1 - z)); const t = a.firstElementChild, u = a.lastElementChild; put(t, `translate3d(${(-70 * (1 - out(q)) - 50 * inn(z)).toFixed(1)}px,0,0)`); put(u, `perspective(1200px) translate3d(${(120 * (1 - out(q)) + 70 * inn(z)).toFixed(1)}px,${(40 * (1 - out(q))).toFixed(1)}px,0) rotateY(${(-26 * (1 - out(q)) - 8).toFixed(2)}deg) rotateX(4deg)`); cls(a, 'on', q > .6 && z < .9); cls(a, 'near', q > 0 && z < 1); });
      const m = $('bzMap'), mk = seg(p, .835, .87); fade(m, mk); m.style.setProperty('--l', out(seg(p, .87, .95)).toFixed(3)); cls(m, 'on', p > .945);
    });
  }
  const poseBiz = (now) => {
    if (small) { ST.goal = TINT.hq; return []; }
    const p = bizP, t = now / 1000, foc = c01((p - F0) / (FL * 4)) * 4, fi = Math.min(3, Math.floor(foc));
    GEM.forEach((g, i) => {
      // Étapes : ensemble au centre, en ligne, chacune en grand à son tour, puis à sa place dans le schéma.
      const own = i === 3 ? 's-c' : 's-r' + i, st = [[0, own, 1], [.085, own, 1], [.165, 's-r' + i, 1], [.198, 's-r' + i, 1]];
      for (let j = 0; j < 4; j++) { const s = F0 + j * FL, id = i === j ? 'big' + j : 's-m' + i; st.push([s + .03, id, i === j ? 2 : .55], [s + FL - .018, id, i === j ? 2 : .55]); }
      st.push([.865, 's-t' + i, 1], [1.01, 's-t' + i, 1]);
      let n = 0; while (n < st.length - 2 && p >= st[n + 1][0]) n++; const A = st[n], B = st[n + 1], k = io(seg(p, A[0], B[0]));
      const at = (id) => id.startsWith('big') ? (small ? [vw * .5, vh * .235, Math.min(vw * .42, vh * .2)] : [vw * .705, vh * .36, Math.min(vw * .23, vh * .42)]) : slot(id), a = at(A[1]), b = at(B[1]);
      g.x = lerp(a[0], b[0], k); g.y = lerp(a[1], b[1], k); g.w = lerp(a[2], b[2], k); g.g = lerp(A[2], B[2], k) * .8; const big = A[1] === 'big' + i && B[1] === 'big' + i ? 1 : A[1] !== B[1] ? k * (B[1] === 'big' + i ? 1 : 0) + (1 - k) * (A[1] === 'big' + i ? 1 : 0) : 0;
      const sp = seg(p, .085, .165); g.ry = (A[1] !== B[1] ? Math.sin(k * Math.PI) : 0) * .4 + Math.sin(t * .55 + i * sp) * (.16 + .18 * big) + hero.rx * .2; g.rx = Math.cos(t * .43 + i * 1.7 * sp) * (.08 + .08 * big) + hero.ry * .12;
      g.s = i === 3 ? 1 - bizPre : 1 - seg(p, .1 + i * .014, .15 + i * .014);
      // D'abord un seul X, violet comme ONYX Ember ; les trois autres naissent à leur place, chacun dans sa couleur.
      g.a = TINT[KEYS[i]][0]; g.b = TINT[KEYS[i]][1]; g.f = seg(bizPre, 0, .15) * (i === 3 || p > .1 + i * .014 ? 1 : 0);
    });
    const on = p > F0 && p < F0 + FL * 4 ? KEYS[fi] : 'hq'; ST.goal = TINT[on]; return GEM;
  };

  /* ---------- 9. Le couloir : les services défilent au plafond et au sol, vers le regard ---------- */
  if ($('planA')) scene($('business-integrations'), (p, pre) => {
    if (rm) return; const o = .3 * out(seg(pre, .5, 1)) + .7 * io(seg(p, 0, .34)), a = 87 - 26 * o + 12 * inn(seg(p, .74, 1)), y = -14 + 34 * p, see = .35 * seg(pre, .8, 1) + .65 * seg(p, 0, .16), end = 1 - io(seg(p, .72, .97)); fade($('planA'), see * end); fade($('planB'), see * end); put($('planA'), `rotateX(${(-a).toFixed(2)}deg) translate3d(0,${(-y).toFixed(2)}%,0)`); put($('planB'), `rotateX(${a.toFixed(2)}deg) translate3d(0,${y.toFixed(2)}%,0)`);
    put($('corrT'), `translate3d(0,0,0) scale(${(.8 + .2 * o + .12 * p).toFixed(4)})`); fade($('corrT'), seg(pre, .35, .85));
  }, { mood: [1.5, 1.25] });

  /* ---------- 10. L'offre et les questions : des X en 3D qui réagissent ---------- */
  if ($('s-o0')) {
    const G = ['hq', 'team', 'core', 'pilot', 'hq'].map(gem), hov = [0, 0], cards = $$('.offer'); if (!rm) cards.forEach((c, i) => { c.addEventListener('pointerenter', () => { hov[i] = 1; }); c.addEventListener('pointerleave', () => { hov[i] = 0; }); });
    const turn = [0, 0]; poses.push([$('obtenir'), .2, (now) => { if (flat()) return []; hov.forEach((h, i) => { turn[i] += (h - turn[i]) * .08; }); return G.map((g, i) => { const [x, y, w] = slot('s-o' + i), h = turn[i ? 1 : 0], seen = seg(vh - y, 0, vh * .3); return Object.assign(g, { x, y, w: w * (1 + h * .08), f: seg(seen, 0, .2), s: 1 - seen, ry: Math.sin(now / 1200 + i) * .26 * (1 - h), rx: Math.cos(now / 1500 + i) * .12 * (1 - h), g: .9 + h * 1.1 }); }); }]);
    scene($('obtenir'), () => {}, { free: true, mood: [.55, 1] });
  }
  if ($('s-q')) {
    const G = gem(); let hit = -1e6; $$('.faq details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) { hit = performance.now(); if (ST && !rm) { const [x, y] = slot('s-q'); ST.ripple(x, y); } } }));
    poses.push([$('questions'), .2, (now) => { if (flat()) return []; const [x, y, w] = slot('s-q'), h = Math.exp(-(now - hit) / 420), k = seg(vh - y, vh * .06, vh * .5); return [Object.assign(G, { x, y, w: w * (1 + h * .06), f: seg(k, 0, .2), s: 1 - k, g: 1 + h * 2.2, ry: Math.sin(now / 1900) * .34 + hero.rx * .3, rx: Math.cos(now / 2100) * .14 })]; }]);
    scene($('questions'), () => {}, { free: true, mood: [-.7, 1.15] });
  }

  /* ---------- 11. Le logo se reforme à la fin ---------- */
  if ($('endWord')) {
    const G = gem(), L = [...$('endWord').children]; let P = 0, done = false;
    scene($('fin'), (p, pre) => {
      if (rm) return; P = c01(pre * .3 + p * .7);
      if (small) {
        const e = pre * .6 + p * .4; xd('s-end', pre > .55); L.slice(0, 3).forEach((l, i) => { const k = out(seg(e, .4 + i * .05, .64 + i * .04)), f = 1 - k; put(l, f ? `translate3d(${([-60, -20, -12][i] * f).toFixed(2)}vw,${([10, -50, 46][i] * f).toFixed(2)}vh,0) rotate(${([-50, 24, 40][i] * f).toFixed(1)}deg) scale(${(1 + 1.2 * f).toFixed(3)})` : ''); fade(l, seg(e, .4 + i * .05, .5 + i * .05)); });
        const t = seg(e, .68, .8); fade($('endT'), t); put($('endT'), `translate3d(0,${((1 - out(t)) * 40).toFixed(1)}px,0)`); return;
      }
      L.slice(0, 3).forEach((l, i) => { const k = out(seg(P, .6 + i * .05, .86 + i * .025)), f = 1 - k; put(l, f ? `translate3d(${([-60, -20, -12][i] * f).toFixed(2)}vw,${([10, -70, 64][i] * f).toFixed(2)}vh,0) rotate(${([-50, 24, 40][i] * f).toFixed(1)}deg) scale(${(1 + 1.6 * f).toFixed(3)})` : ''); fade(l, seg(P, .6 + i * .05, .72 + i * .05)); });
      const t = seg(P, .86, .95); fade($('endT'), t); put($('endT'), `translate3d(0,${((1 - out(t)) * 46).toFixed(1)}px,0)`); if (P > .65 !== done) { done = !done; if (done && ST) { const [x, y] = slot('s-end'); ST.ripple(x, y); } }
    }, { mood: [0, 1] });
    poses.push([$('fin'), .34, (now) => { if (small) return []; const [x, y, w] = slot('s-end'), k = io(seg(P, .43, .66)), e = 1 - k; return [Object.assign(G, { x: lerp(vw / 2, x, k), y: lerp(vh / 2, y, k), w: lerp(Math.min(vh, vw) * .74, w, k), f: seg(P, .22, .26), s: 1 - seg(P, .22, .46), ry: hero.rx * .4, rx: hero.ry * .25, g: 1 + 1.5 * e + 1.8 * Math.max(0, 1 - Math.abs(P - .67) * 12) })]; }]);
  }

  /* ---------- Moteur ---------- */
  let last = performance.now(), raf = 0, idle = 0, dimNow = 1;
  const bar = $('navBar');
  // Chaque X garde son élan : la pose demandée par le défilement est rejointe en douceur, et il s'assemble toujours sous les yeux.
  const held = new Map(); let shot = 0, wasY = scrollY;
  const glide = (G, dt) => {
    shot++; const e = (ms) => 1 - Math.exp(-dt / ms), eF = e(110), eS = e(80), eR = e(170), eW = e(95), eG = e(140), dy = scrollY - wasY, R = []; wasY = scrollY; const turn = (d) => { d = (d + Math.PI) % (Math.PI * 2); return (d < 0 ? d + Math.PI * 2 : d) - Math.PI; };
    const grow = (v, to) => { v.s += Math.max(-dt / 950, Math.min(dt / 480, (to - v.s) * eS)); if (v.s < .0015) v.s = 0; v.rx = v.qx + v.s * .14; v.ry = v.qy - v.s * .38; v.rz = v.qz; };
    for (const g of G) {
      let v = held.get(g); if (!v) held.set(g, v = { f: 0, n: -9 });
      if (v.n < shot - 1 && v.f < .02) Object.assign(v, { f: 0, s: 1, qx: g.rx || 0, qy: g.ry || 0, qz: g.rz || 0, w: g.w, g: g.g ?? 1 });
      v.n = shot; v.x = g.x; v.y = g.y; v.a = g.a; v.b = g.b; v.f += (g.f - v.f) * eF; v.w += (g.w - v.w) * eW; v.g += ((g.g ?? 1) - v.g) * eG; v.qx += turn((g.rx || 0) - v.qx) * eR; v.qy += turn((g.ry || 0) - v.qy) * eR; v.qz += turn((g.rz || 0) - v.qz) * eR; grow(v, g.s || 0);
    }
    for (const v of held.values()) { if (v.n !== shot) { if (v.f < .01) { v.f = 0; continue; } v.f -= v.f * e(150); v.y -= dy; grow(v, 1); } R.push(v); }
    return R;
  };
  const tick = (now) => {
    raf = 0; const dt = Math.min(60, now - last); last = now; if (ready >= 0 && ((ready = dt < 26 ? ready + 1 : ready) > 5 || now - t0 > 900)) { ready = -1; t0 = now; } const d = scrollY - sy; sy = Math.abs(d) < .4 || rm || Math.abs(d) > vh * 6 ? scrollY : sy + d * (1 - Math.exp(-dt / 85));
    let mood = null;
    for (const s of scenes) { const p = rm ? 1 : c01((sy - s.top + (s.free ? vh : 0)) / s.len), pre = rm ? 1 : c01((sy - s.top) / (vh * .8) + 1); if (p !== s.last || pre !== s.pre) { s.last = p; s.pre = pre; s.fn(p, pre); } if (s.st) { if (small) { const on = scrollY >= s.top - 80; if (on !== s.in) { s.in = on; cls(s.el, 'in', on); } } else soft(s, pre); } if (s.mood && sy >= s.top - vh * .55) mood = s.mood; }
    lift(); const hx = c01(sy / Math.max(1, document.documentElement.scrollHeight - vh)); if (bar) put(bar, `scaleX(${hx.toFixed(4)})`);
    hero.rx += (hero.tx - hero.rx) * .06; hero.ry += (hero.ty - hero.ry) * .06;
    if (ST && ST.ok) {
      const G = []; ST.goal = TINT.hq; if (lx && sy < vh * 1.35 + 200) G.push(poseHero(now)); const b = scenes.find((s) => s.el === biz); bizOn = Boolean(b) && sy > b.top - vh * .6 && sy < b.top + b.h - vh * .55; if (bizOn && !rm) { G.push(...poseBiz(now)); const out2 = c01((b.top + b.h - vh - sy) / (vh * .4) + 1); for (const g of GEM) g.f *= out2; } if (!rm) for (const [el, m, f] of poses) { const r = el.getBoundingClientRect(); if (r.top < vh * m + 1 && r.bottom > 0) G.push(...f(now)); }
      for (const k of ['a', 'b']) ST[k] = mix3(ST[k], ST.goal[k === 'a' ? 0 : 1], 1 - Math.exp(-dt / 260)); dimNow += ((ST.want ?? 1) - dimNow) * .06; ST.dim = dimNow; ST.gems = glide(G, dt); ST.y = -sy / vh * .11; const mv = 1 - Math.exp(-dt / 620); ST.g += ((mood ? mood[0] : 0) - ST.g) * mv; ST.z += ((mood ? mood[1] : 1) - ST.z) * mv; ST.v += (c01(Math.abs(d) / vh * 1.1) - ST.v) * .09;
      const t = now / 1000, lxp = hero.tx * .5 * (vw / vh) || Math.sin(t * .13) * .5, ly = -hero.ty * .42 || Math.cos(t * .17) * .24; ST.light[0] += (lxp - ST.light[0]) * .035; ST.light[1] += (ly - ST.light[1]) * .035;
      // Au repos, une image sur deux suffit.
      const calm = Math.abs(d) < .4 && now - t0 > 3200 && !ST.gems.length; if (!calm || (idle ^= 1)) ST.draw(now, calm ? 0 : dt);
      raf = requestAnimationFrame(tick);
    } else if (Math.abs(scrollY - sy) > .3) raf = requestAnimationFrame(tick);
    if (slit) slit();
  };
  const kick = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  // Après une rotation, la page reprend à la section quittée.
  let back = history.state && history.state.at, leaving = false;
  if (back) { const go = () => { const e = $(back); if (e) scrollTo({ top: pageTop(e), behavior: 'instant' }); }; addEventListener('load', () => { measure(); go(); requestAnimationFrame(go); setTimeout(() => { if (leaving) return; go(); back = null; history.replaceState(null, ''); }, 500); }); }
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => {
    if (leaving || touch && innerWidth === vw) return;
    // Téléphone couché : l'écran est trop bas pour les scènes épinglées. La page repart en version simple, à la même section, et inversement.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(max-height:480px) and (orientation:landscape) and (pointer:coarse)').matches !== rm) {
      leaving = true; const at = tops.filter((t) => t[0] <= sy + vh * .4).pop(); history.scrollRestoration = 'manual'; history.replaceState({ at: back || (at ? at[1] : 'top') }, '', location.pathname); location.reload(); return;
    }
    measure(); kick();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  addEventListener('load', () => { measure(); kick(); }); measure(); kick(); if (document.fonts?.ready) document.fonts.ready.then(() => { measure(); kick(); });
  if ('ResizeObserver' in window) { let h = 0; new ResizeObserver(() => { const n = document.body.offsetHeight; if (Math.abs(n - h) > 2) { h = n; measure(); kick(); } }).observe(document.body); }

  if (ST && !rm) addEventListener('pointerdown', (e) => ST.ripple(e.clientX, e.clientY), { passive: true });

  /* ---------- Apparitions simples et menu ---------- */
  const seen = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) e.target.classList.add('seen'); }, { threshold: .12 });
  $$('.sec, .tools-h, .panel, .offer').forEach((e) => seen.observe(e)); if ($('planA')) new IntersectionObserver(([e]) => cls($('business-integrations'), 'run', e.isIntersecting)).observe($('business-integrations'));
  // Les cartes s'inclinent vers la souris, une lumière suit leur bord.
  if (!rm && matchMedia('(hover:hover)').matches) $$('.offer, .panel').forEach((o) => { const set = (k, v) => o.style.setProperty(k, v); o.addEventListener('pointermove', (e) => { const r = o.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; set('--mx', x * 100 + '%'); set('--my', y * 100 + '%'); set('--tx', (x - .5).toFixed(3)); set('--ty', (y - .5).toFixed(3)); }); o.addEventListener('pointerleave', () => { set('--tx', 0); set('--ty', 0); }); });
  // Les liens arrivent au bon moment de la scène, pas à son début encore vide.
  const AT = { direct: .015, integrations: .3, business: .03 }, goTo = (id, how) => { const s = scenes.find((x) => x.el.id === id); if (!s) return false; measure(); scrollTo({ top: s.top + AT[id] * s.len, behavior: how }); return true; };
  if (!rm) { document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'), id = a && a.hash.slice(1); if (!id || !(id in AT) || !goTo(id, 'smooth')) return; e.preventDefault(); history.pushState(null, '', a.hash); const t = $(id); t.tabIndex = -1; t.focus({ preventScroll: true }); }); addEventListener('load', () => { const id = location.hash.slice(1); if (id in AT) setTimeout(() => goTo(id, 'instant'), 60); }); }
  const links = $$('.nav-links a'), spy = new IntersectionObserver((l) => { for (const e of l) links.forEach((a) => { if (a.hash === '#' + e.target.id) a.classList.toggle('on', e.isIntersecting); }); }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });
  if (wall) { const near = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { loadApps(); near.disconnect(); } }, { rootMargin: '250% 0px' }); near.observe(wall.closest('section')); if ($('planA')) near.observe($('planA')); const calm = window.requestIdleCallback || ((f) => setTimeout(f, 400)); addEventListener('load', () => setTimeout(() => calm(loadApps), 4200)); }
  if (vid && rm) { vid.controls = true; vid.preload = 'metadata'; }

  /* ---------- GitHub : version, tailles et nouveautés (les textes fixes restent si c'est indisponible) ---------- */
  const isWin = /Windows/i.test(navigator.userAgent), file = (h) => decodeURIComponent(h.split('/').pop()), mo = (b) => Math.round(b / 1048576) + ' Mo';
  const safe = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  (async () => {
    let rel = null; try { rel = JSON.parse(sessionStorage.getItem('onyx-rel3') || 'null'); } catch {}
    if (!rel) try { const r = await fetch('https://api.github.com/repos/XTSR210/ONYX_EMBER/releases/latest'); if (!r.ok) return; const x = await r.json(); rel = { v: String(x.tag_name || '').replace(/^v/, ''), d: x.published_at, body: x.body || '', size: Object.fromEntries((x.assets || []).map((a) => [a.name, a.size])) }; try { sessionStorage.setItem('onyx-rel3', JSON.stringify(rel)); } catch {} } catch { return; }
    if (!rel.v) return; const a = rel.size[file($('dlMac').href)], b = rel.size[file($('dlWin').href)], day = new Date(rel.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    $('relCap').textContent = `Version ${rel.v} du ${day}` + (a ? `, Mac ${mo(a)}` : '') + (b ? `, Windows ${mo(b)}` : ''); $('heroCap').textContent = `Pour Mac et Windows. Version ${rel.v}`;
    const items = rel.body.split('\n').filter((l) => /^\s*[-*] /.test(l)).slice(0, 5).map((l) => '<li>' + safe(l.replace(/^\s*[-*] /, '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') + '</li>');
    if (items.length) { $('newsVer').textContent = rel.v; $('newsList').innerHTML = items.join(''); $('news').hidden = false; }
  })();

  /* ---------- Après un téléchargement : comment ouvrir l'app la première fois ---------- */
  const help = $('help');
  if (help && help.showModal) {
    document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="/releases/latest/download/"]'); if (!a) return; const win = /\.exe$/i.test(a.href); $('helpMac').hidden = win; $('helpWin').hidden = !win; $('helpRetry').href = a.href; setTimeout(() => { if (!help.open) help.showModal(); }, 400); });
    $('helpClose').addEventListener('click', () => help.close()); help.addEventListener('click', (e) => { if (e.target === help) help.close(); });
  }
  if (isWin) root.classList.add('win');
})();
