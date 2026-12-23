/* ONYX : pages légales. Un X en 3D à côté du titre, qui part avec lui ; un autre naît à côté du sommaire. Aucun ne passe sur le texte. */
(() => {
  'use strict';
  const root = document.documentElement, rm = root.classList.contains('rm'), $ = (id) => document.getElementById(id), $$ = (s) => [...document.querySelectorAll(s)];
  const c01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v, seg = (p, a, b) => c01((p - a) / (b - a));
  const ST = window.STONE && window.STONE.ok ? window.STONE : null, bar = $('navBar'), A = $('s-a'), B = $('s-b');
  root.classList.add('io');
  const secs = $$('.lg-a section'), heads = secs.map((s) => s.querySelector('h2')), links = $$('.lg-s a'), gem = () => ({ rz: 0, a: [.545, .361, .965], b: [.855, .408, .945] }), H = gem(), G = gem();
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  let vw = innerWidth, vh = innerHeight, sy = scrollY, last = performance.now(), raf = 0, on = -1, hit = -1e6, idle = 0, dusk = null, born = 1, busy = false;
  const t0 = last, m = { x: 0, y: 0, tx: 0, ty: 0 };
  // Sur téléphone, le doigt fait défiler plus vite que la 3D ne se redessine : le X y est une image, posée dans la page.
  const flat = vw < 820 || matchMedia('(hover:none) and (pointer:coarse)').matches;
  if (flat && !rm && A) { const e = document.createElement('span'); e.className = 'xd'; e.innerHTML = '<u></u><b></b><b></b>'; A.append(e); setTimeout(() => e.classList.add('born'), 140); }
  if (!rm) {
    addEventListener('pointermove', (e) => { m.tx = (e.clientX / vw - .5) * 2; m.ty = (e.clientY / vh - .5) * 2; }, { passive: true });
    if (ST) addEventListener('pointerdown', (e) => ST.ripple(e.clientX, e.clientY), { passive: true });
    if (secs.length) { dusk = document.createElement('i'); dusk.className = 'dusk'; dusk.setAttribute('aria-hidden', 'true'); document.body.append(dusk); }
  }
  const read = () => {
    let k = -1; const tops = heads.map((h) => h.getBoundingClientRect());
    tops.forEach((r, i) => { if (r.top < vh * .42) k = i; if (rm) return; const f = seg(vh * .94 - r.top, 0, vh * .4), h = heads[i]; if (h._f !== f) { h._f = f; h.firstElementChild.style.setProperty('--f', (f * 103).toFixed(1) + '%'); h.classList.toggle('full', f === 1); } });
    if (k !== on) { on = k; links.forEach((a, i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); if (k >= 0 && !rm) { hit = performance.now(); if (ST) ST.ripple(tops[k].left + 40, tops[k].top + 20); } }
  };
  const tick = (now) => {
    raf = 0; const dt = Math.min(60, now - last), d = scrollY - sy, max = Math.max(1, root.scrollHeight - vh); last = now; sy = rm || Math.abs(d) < .4 || Math.abs(d) > vh * 5 ? scrollY : sy + d * (1 - Math.exp(-dt / 85));
    const p = c01(sy / max); if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`; read();
    if (dusk) dusk.style.opacity = (seg(sy, vh * .15, vh * .6) * seg(max - sy, vh * .7, vh * 1.5)).toFixed(3);
    if (!ST) { if (Math.abs(scrollY - sy) > .3) kick(); return; }
    m.x += (m.tx - m.x) * .06; m.y += (m.ty - m.y) * .06; ST.gems = [];
    if (!rm && A && !flat) {
      const b = B ? box(B) : [0, 0, 0], to = b[2] ? 1 - seg(sy, vh * .6, vh * .95) : 1; born += Math.max(-dt / 950, Math.min(dt / 480, to - born)); busy = Math.abs(to - born) > .001;
      const put = (g, [x, y, w], s, h) => { if (s < 1 && y + w * .7 > 0 && y - w * .7 < vh) ST.gems.push(Object.assign(g, { x, y, w: w * (1 + h * .06), f: seg(1 - s, 0, .06), s, g: 1.05 + h * 2.1 + s * 2, ry: s * -.38 + m.x * .4 + Math.sin(now / 1900) * .28, rx: m.y * .22 + Math.cos(now / 2300) * .16 })); };
      put(H, box(A), 1 - seg(now - t0, 120, 1700), 0); put(G, b, born, Math.exp(-(now - hit) / 460));
    }
    ST.y = -sy / vh * .11; const mv = 1 - Math.exp(-dt / 520); ST.g += (-.5 + p * 2.1 - ST.g) * mv; ST.z += (1.2 - .35 * p - ST.z) * mv; ST.v += (c01(Math.abs(d) / vh * 1.1) - ST.v) * .09;
    const t = now / 1000, lx = m.tx * .5 * (vw / vh) || Math.sin(t * .13) * .5, ly = -m.ty * .42 || Math.cos(t * .17) * .24; ST.light[0] += (lx - ST.light[0]) * .035; ST.light[1] += (ly - ST.light[1]) * .035;
    const calm = !busy && Math.abs(d) < .4 && now - t0 > 2600; if (!calm || (idle ^= 1)) ST.draw(now, calm ? 0 : dt);
    if (!rm) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; kick(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  addEventListener('load', kick); kick();
})();
