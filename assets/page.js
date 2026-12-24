/* ONYX : pages BUSINESS, Intégrations, Aide, Sécurité et Nouveautés.
   Les X naissent quand on les voit, les vraies fenêtres des apps s'ouvrent dans leur trait de lumière, et deux scènes suivent le défilement. */
(() => {
  'use strict';
  const root = document.documentElement, rm = root.classList.contains('rm'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const c01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v, seg = (p, a, b) => c01((p - a) / (b - a)), out = (x) => 1 - Math.pow(1 - x, 3);
  const ST = window.STONE && window.STONE.ok ? window.STONE : null, bar = $('#navBar'), touch = matchMedia('(hover:none) and (pointer:coarse)').matches;
  const TINT = { hq: [[.545, .361, .965], [.855, .408, .945]], team: [[.122, .42, 1], [.4, .78, 1]], core: [[1, .68, 0], [1, .886, .478]], pilot: [[1, .141, .22], [1, .49, .4]] };
  root.classList.add('io');
  // Sur téléphone la barre du navigateur se replie en défilant : on garde la hauteur où elle est dépliée.
  const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;top:0;width:0;height:100vh;height:100svh;visibility:hidden'; document.body.append(probe);
  let vw = innerWidth, vh = probe.offsetHeight || innerHeight, sy = scrollY, last = performance.now(), raf = 0, idle = 0; const t0 = last, m = { x: 0, y: 0, tx: 0, ty: 0 };
  const flat = vw < 820 || touch;

  // ---------- Les X ----------
  const gems = $$('[data-x]').map((el) => {
    const k = el.dataset.x, g = { el, to: 0, b: 0, o: { rz: 0, a: TINT[k][0], b: TINT[k][1] } };
    if (!rm && (flat || !ST)) { const e = document.createElement('span'); e.className = 'xd ' + k; e.innerHTML = '<u></u><b></b><b></b>'; el.append(e); g.xd = e; }
    return g;
  });
  if (!rm) { const o = new IntersectionObserver((l) => { for (const e of l) { const g = gems.find((x) => x.el === e.target); if (e.intersectionRatio > .35) g.to = 1; else if (!e.isIntersecting) { g.to = 0; g.b = 0; } if (g.xd) g.xd.classList.toggle('born', g.to === 1); } }, { threshold: [0, .4] }); gems.forEach((g) => o.observe(g.el)); }

  // ---------- Titres révélés par un trait oblique ----------
  // Chrome et Edge ne jugent jamais « visible » un élément caché par sa propre découpe : on mesure sa place à l'écran (part = hauteur d'écran à atteindre).
  const watch = window.onyxWatch || (window.onyxWatch = (part, show) => {
    const wait = new Set(); let on = 0;
    const look = () => { on = 0; let i = 0; for (const e of wait) { const b = e.getBoundingClientRect(); if (b.height && b.bottom > 0 && b.top < innerHeight * part) { wait.delete(e); show(e, i++); } } };
    const ask = () => { if (wait.size && !on) on = requestAnimationFrame(look); };
    for (const t of ['scroll', 'resize', 'load']) addEventListener(t, ask, { passive: true });
    for (const t of ['click', 'input']) addEventListener(t, () => { ask(); setTimeout(ask, 420); }, { passive: true });
    return (els) => { els.forEach((e) => wait.add(e)); ask(); };
  });
  if (!rm) watch(.88, (e) => e.classList.add('in'))($$('.rv'));

  // ---------- Les fenêtres : chaque étape montre une vraie vue de l'app ----------
  const apps = $$('.ap').map((el) => ({ el, win: $('.ap-w', el), steps: $$('.ap-s', el), shots: $$('.sh', el), on: -1, img: -1 }));
  const cam = (img, s) => { const [z, x, y] = ((vw < 820 && s.dataset.zm) || s.dataset.z || '1,50,50').split(',').map(Number), c = (v) => Math.min(100 - 100 / z, Math.max(0, v - 50 / z)); img.firstElementChild.style.transform = `scale(${z}) translate(${-c(x)}%,${-c(y)}%)`; };
  const show = (a, k) => {
    const s = a.steps[k], i = Number(s.dataset.shot) || 0, img = a.shots[i]; a.steps.forEach((e, n) => e.classList.toggle('on', n === k)); cam(img, s);
    if (i !== a.img) { a.shots.forEach((e, n) => { e.classList.toggle('was', n === a.img); e.classList.toggle('on', n === i); }); if (a.img >= 0) { a.win.classList.remove('cut'); a.win.offsetWidth; a.win.classList.add('cut'); } a.img = i; }
    a.on = k;
  };
  const stage = (a) => {
    const r = a.el.getBoundingClientRect(); if (r.top > vh * 1.4 || r.bottom < -vh * .4) return;
    const w = a.win.getBoundingClientRect(), small = vw < 820, line = small ? w.bottom + (vh - w.bottom) * .5 : vh * .58; let k = 0;
    a.steps.forEach((s, i) => { const t = s.getBoundingClientRect(); if (t.top < line) k = i; if (small && !rm) { const o = seg(t.top + 6 - w.bottom, 0, 40).toFixed(2); if (s._o !== o) { s._o = o; s.style.opacity = o; } } });
    if (k !== a.on) show(a, k);
  };
  apps.forEach((a) => a.steps.length && show(a, 0));

  // ---------- La barre des apps : où l'on est ----------
  const tabs = $$('.sub-n a'), zones = tabs.map((a) => $(a.hash)); let zone = -2;
  /* iPhone : un bloc collant qui touche le bas de l'écran fait poser une bande opaque par Safari. Il ne devient collant qu'une fois monté. */
  const held = flat ? $$('.sub-n,.ap-w,.cat-b,.vs-n') : [], hold = () => held.forEach((e) => { const t = e.getBoundingClientRect().top; e.classList.toggle('st', t < vh * .55); e.classList.toggle('up', t < 84); });
  const where = () => { hold(); if (!tabs.length) return; let k = -1; zones.forEach((z, i) => { if (z && z.getBoundingClientRect().top < vh * .5) k = i; }); if (k === zone) return; zone = k; tabs.forEach((a, i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };

  // ---------- Le trajet d'une demande ----------
  const jr = $('#trajet'), J = jr && { st: $('.stick', jr), svg: $('svg', jr), n: { team: $('.jr-n.team', jr), core: $('.jr-n.core', jr), pilot: $('.jr-n.pilot', jr), hq: $('.jr-n.hq', jr) }, p: ['l0', 'l1', 'l2'].map((c) => $('.' + c, jr)), pk: $$('.pk', jr), caps: $$('.jr-c > div', jr), q: $('.jr-q', jr), a: $('.jr-a', jr), eq: $('.jr-eq', jr), cap: -1 };
  if (J) { J.qt = J.q.textContent; J.at = J.a.textContent; for (let i = 0; i < 22; i++) J.eq.append(document.createElement('i')); J.bars = [...J.eq.children]; }
  const lines = () => {
    if (!J) return; const b = J.svg.getBoundingClientRect(), c = (e) => { const r = $('.slot', e).getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, r.width * .62, e.getBoundingClientRect().bottom - b.top + 8]; }, T = c(J.n.team), C = c(J.n.core), P = c(J.n.pilot), H = c(J.n.hq), tall = vw < 820;
    J.svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); const bend = (a, b) => { const A = tall ? [a[0], a[3]] : [a[0] + a[2], a[1]], B = tall ? [b[0], b[1] - b[2]] : [b[0] - b[2], b[1]], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; return tall ? `M${A[0]} ${A[1]}C${A[0]} ${my} ${B[0]} ${my} ${B[0]} ${B[1]}` : `M${A[0]} ${A[1]}C${mx} ${A[1]} ${mx} ${B[1]} ${B[0]} ${B[1]}`; };
    [[T, C], [C, P], [C, H]].forEach(([a, z], i) => { J.p[i].setAttribute('d', bend(a, z)); J.p[i]._l = J.p[i].getTotalLength(); const g = $('#lg' + i); [['x1', a[0]], ['y1', a[1]], ['x2', z[0]], ['y2', z[1]]].forEach(([k, v]) => g.setAttribute(k, v)); });
  };
  const put = (i, path, t, o) => { const e = J.pk[i]; if (o <= 0) { e.style.opacity = 0; return; } const q = path.getPointAtLength(path._l * t); e.style.opacity = o; e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; };
  const type = (e, t, k) => { const n = Math.round(t.length * k); if (e._n !== n) { e._n = n; e.textContent = t.slice(0, n) || '\u00a0'; } };
  const journey = (now) => {
    if (!J) return; const r = jr.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return; const p = rm ? 1 : c01(-r.top / Math.max(1, r.height - J.st.offsetHeight)), pre = c01(1 - r.top / vh);
    const go = seg(p, .13, .3), back = seg(p, .5, .64), tell = seg(p, .72, .84), see = seg(p, .86, .97);
    type(J.q, J.qt, seg(p, 0, .1)); type(J.a, J.at, seg(p, .64, .72)); J.n.team.classList.toggle('ok', p > .64);
    J.p[0].style.strokeDashoffset = 1 - Math.max(seg(pre, .5, 1) * .06, go); J.p[1].style.strokeDashoffset = 1 - tell; J.p[2].style.strokeDashoffset = 1 - see;
    if (!rm) { put(0, J.p[0], go < 1 ? go : 1 - back, go < 1 ? Math.min(1, go * 12, (1 - go) * 12) : Math.min(1, back * 12, (1 - back) * 12)); put(1, J.p[1], tell, Math.min(1, tell * 12, (1 - tell) * 12)); put(2, J.p[2], see, Math.min(1, see * 12, (1 - see) * 12)); J.pk[0].classList.toggle('ret', back > 0); }
    const w = seg(p, .3, .5), work = w > 0 && w < 1; J.n.core.classList.toggle('work', work); J.bars.forEach((e, i) => { const k = seg(w * 22 - i, 0, 1), h = k * (.35 + .6 * Math.abs(Math.sin(i * 1.7 + (work ? now / 260 : 0)))); e.style.transform = `scaleY(${Math.max(.06, h).toFixed(3)})`; });
    J.n.core.classList.toggle('lit', p > .29); J.n.pilot.classList.toggle('lit', p > .83); J.n.hq.classList.toggle('lit', p > .96);
    const c = p < .12 ? 0 : p < .3 ? 1 : p < .7 ? 2 : p < .85 ? 3 : 4; if (c !== J.cap) { J.cap = c; J.caps.forEach((e, i) => e.classList.toggle('on', i === c)); }
  };

  // ---------- La nuit : les mises à jour ----------
  const nt = $('#nuit'), Z = nt && { st: $('.stick', nt), h: $('.nt-h', nt), t: $('.nt-t', nt), ticks: $$('.nt-k', nt), rows: $$('.nt-r li', nt), arc: $('.nt-arc', nt), says: $$('.nt-s p', nt), say: -1 };
  const night = () => {
    if (!Z) return; const r = nt.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return; const p = rm ? 1 : c01(-r.top / Math.max(1, r.height - Z.st.offsetHeight)), k = seg(p, .05, .74), hr = 18 + 9 * k, mn = Math.round(hr * 12) * 5, t = `${Math.floor(mn / 60) % 24}\u202fh\u202f${String(mn % 60).padStart(2, '0')}`;
    if (Z.t.textContent !== t) Z.t.textContent = t; Z.h.style.transform = `rotate(${(hr / 24 * 360).toFixed(2)}deg)`; Z.arc.style.strokeDashoffset = 1 - k * 9 / 24;
    Z.ticks.forEach((e, i) => { const h = i * 2, at = h < 18 ? h + 24 : h; e.classList.toggle('on', at <= hr + .01 && at > 18); }); nt.classList.toggle('done', k >= 1);
    Z.rows.forEach((e, i) => { const q = seg(p, .76 + i * .045, .83 + i * .045); e.style.setProperty('--q', q.toFixed(3)); e.classList.toggle('new', q >= 1); });
    const s = k < .3 ? 0 : k < .98 ? 1 : 2; if (s !== Z.say) { Z.say = s; Z.says.forEach((e, i) => e.classList.toggle('on', i === s)); }
  };

  // ---------- Boucle ----------
  const tick = (now) => {
    raf = 0; const dt = Math.min(60, now - last), d = scrollY - sy, max = Math.max(1, root.scrollHeight - vh); last = now; sy = rm || Math.abs(d) < .4 || Math.abs(d) > vh * 5 ? scrollY : sy + d * (1 - Math.exp(-dt / 85));
    const p = c01(scrollY / max); if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`; apps.forEach(stage); where(); journey(now); night();
    let busy = false;
    if (ST && !flat) {
      m.x += (m.tx - m.x) * .06; m.y += (m.ty - m.y) * .06; ST.gems = [];
      for (const g of gems) { if (rm) break; if (g.b !== g.to) { g.b = c01(g.b + (g.to > g.b ? dt / 1150 : -dt / 400)); busy = true; } if (!g.b) continue; const r = g.el.getBoundingClientRect(), w = r.width, x = r.left + w / 2, y = r.top + w / 2; if (y + w * .7 < 0 || y - w * .7 > vh) continue; const s = 1 - out(g.b); ST.gems.push(Object.assign(g.o, { x, y, w, f: seg(g.b, 0, .06), s, g: 1.05 + s * 2, ry: s * -.38 + m.x * .4 + Math.sin(now / 1900 + x) * .28, rx: m.y * .22 + Math.cos(now / 2300 + x) * .16 })); }
      ST.y = -sy / vh * .11; const mv = 1 - Math.exp(-dt / 520); ST.g += (-.5 + p * 2.1 - ST.g) * mv; ST.z += (1.2 - .35 * p - ST.z) * mv; ST.v += (c01(Math.abs(d) / vh * 1.1) - ST.v) * .09;
    } else if (ST) { ST.gems = []; ST.y = -sy / vh * .11; }
    if (ST) { const t = now / 1000, lx = m.tx * .5 * (vw / vh) || Math.sin(t * .13) * .5, ly = -m.ty * .42 || Math.cos(t * .17) * .24; ST.light[0] += (lx - ST.light[0]) * .035; ST.light[1] += (ly - ST.light[1]) * .035; const calm = !busy && Math.abs(d) < .4 && now - t0 > 2600; if (!calm || (idle ^= 1)) ST.draw(now, calm ? 0 : dt); }
    if (!rm) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  if (!rm) { addEventListener('pointermove', (e) => { m.tx = (e.clientX / vw - .5) * 2; m.ty = (e.clientY / vh - .5) * 2; }, { passive: true }); if (ST) addEventListener('pointerdown', (e) => ST.ripple(e.clientX, e.clientY), { passive: true }); }
  const fit = () => { vw = innerWidth; vh = probe.offsetHeight || innerHeight; lines(); apps.forEach((a) => a.on >= 0 && cam(a.shots[a.img], a.steps[a.on])); kick(); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', fit, { passive: true }); addEventListener('load', fit); document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  fit();
})();
