/* ONYX : pages Intégrations, Aide, Sécurité et Nouveautés (avec page.js). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], rm = document.documentElement.classList.contains('rm');
  const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const press = (all, b) => all.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  // Chrome et Edge ne jugent jamais « visible » un élément caché par sa propre découpe : on mesure sa place à l'écran (part = hauteur d'écran à atteindre).
  const watch = window.onyxWatch || (window.onyxWatch = (part, show) => {
    const wait = new Set(); let on = 0;
    const look = () => { on = 0; let i = 0; for (const e of wait) { const b = e.getBoundingClientRect(); if (b.height && b.bottom > 0 && b.top < innerHeight * part) { wait.delete(e); show(e, i++); } } };
    const ask = () => { if (wait.size && !on) on = requestAnimationFrame(look); };
    for (const t of ['scroll', 'resize', 'load']) addEventListener(t, ask, { passive: true });
    for (const t of ['click', 'input']) addEventListener(t, () => { ask(); setTimeout(ask, 420); }, { passive: true });
    return (els) => { els.forEach((e) => wait.add(e)); ask(); };
  });
  let io = null;
  const arrive = (els) => { if (io) { els.forEach((e) => e.classList.add('ar')); io(els); } };
  if (!rm) {
    io = watch(.93, (e, i) => { e.style.setProperty('--d', Math.min(i, 9) * .045 + 's'); e.classList.add('in'); });
    arrive($$('.cs,.sq-l li,.mine-l>div,.ver,.lim dt,.lim dd,.tw-g>div,.dg,.os-l li,.mem-l li'));
  }

  /* Intégrations : recherche et familles */
  const q = $('#q');
  if (q) {
    const fs = $$('.cat-f button'), n = $('.cat-n'), grid = $('.cat-g'); let fam = -1, wait;
    const list = $$('.cs').map((el) => ({ el, f: +el.dataset.f, t: plain(el.textContent + ' ' + fs[+el.dataset.f + 1].textContent) }));
    const run = () => {
      const w = plain(q.value).split(/\s+/).filter(Boolean); grid.classList.add('swap'); clearTimeout(wait);
      wait = setTimeout(() => {
        let k = 0; list.forEach((c) => { const ok = (fam < 0 || c.f === fam) && w.every((x) => c.t.includes(x)); c.el.hidden = !ok; if (ok) c.el.style.setProperty('--d', Math.min(k++, 14) * .022 + 's'); });
        n.textContent = k ? `${k} service${k > 1 ? 's' : ''}` : 'Aucun service à ce nom. Tu peux ajouter le tien, plus bas.'; grid.classList.remove('swap');
      }, rm ? 0 : 130);
    };
    q.addEventListener('input', run); fs.forEach((b) => b.addEventListener('click', () => { fam = +b.dataset.f; press(fs, b); run(); }));
  }
  /* Intégrations : une phrase relie deux services */
  const dp = $$('.dp');
  if (dp.length && !rm) {
    const out = $('.duo-t span'); let i = 0, seen = true, timer;
    const play = () => {
      const p = dp[i], t = p.dataset.t; dp.forEach((x) => { x.classList.toggle('on', x === p); x.classList.remove('go'); }); let k = 0; clearInterval(timer);
      timer = setInterval(() => { k += 2; out.textContent = t.slice(0, k); if (k < t.length) return; clearInterval(timer); p.classList.add('go'); timer = setTimeout(() => { i = (i + 1) % dp.length; if (seen && !document.hidden) play(); else timer = null; }, 3000); }, 34);
    };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !timer) play(); }).observe($('.duo')); document.addEventListener('visibilitychange', () => { if (!document.hidden && seen && !timer) play(); }); play();
  }

  /* Aide : Mac ou Windows, puis la mémoire */
  const os = $$('.hs .seg button');
  if (os.length) {
    const pick = (k) => { press(os, os.find((b) => b.dataset.os === k)); $$('.os').forEach((o) => { o.hidden = o.dataset.os !== k; }); };
    os.forEach((b) => b.addEventListener('click', () => pick(b.dataset.os))); if (/win/i.test(navigator.platform || '')) pick('win');
    const ram = $('#ram'), val = $('#ramv'), G = [8, 16, 24, 32, 48, 64, 96, 128], rows = $$('.mem-l li');
    const calc = () => { const m = G[+ram.value]; val.textContent = m + ' Go'; ram.setAttribute('aria-valuetext', m + ' Go'); ram.style.setProperty('--v', ram.value / 7); rows.forEach((li) => { const g = +li.dataset.g, k = g <= m * .55 ? 'ok' : g <= m * .75 ? 'mid' : 'no'; li.dataset.k = k; li.lastElementChild.textContent = { ok: 'Tourne bien', mid: 'Possible, plus lent', no: 'Trop lourd' }[k]; }); };
    ram.addEventListener('input', calc); calc();
  }

  /* Sécurité : ce qui passe la ligne */
  const fl = $('.fl');
  if (fl) {
    const F = JSON.parse(fl.dataset.flow), bs = $$('.fl-h .seg button'), rows = $$('.fl-r');
    bs.forEach((b) => b.addEventListener('click', () => { press(bs, b); const [zone, r] = F[b.dataset.m]; $('#flz').textContent = zone; fl.classList.toggle('biz', b.dataset.m === 'biz'); rows.forEach((el, i) => { el.style.setProperty('--d', i * .06 + 's'); el.classList.toggle('go', !!r[i][0]); const s = el.lastElementChild; if (s.textContent === r[i][1]) return; s.classList.add('chg'); setTimeout(() => { s.textContent = r[i][1]; s.classList.remove('chg'); }, rm ? 0 : 260 + i * 60); }); }));
  }

  /* Nouveautés : le grand numéro suit la lecture, et les versions sorties depuis s'ajoutent */
  const vl = $('.vs-l');
  if (vl) {
    const cols = $$('.vs-n i'); let cur = '', asked = false;
    const see = () => { asked = false; let v = ''; $$('.ver', vl).forEach((a) => { if (!v || a.getBoundingClientRect().top < innerHeight * .5) v = a.dataset.v; }); if (v === cur) return; cur = v; v.split('.').forEach((d, i) => cols[i] && (cols[i].style.transform = `translateY(${-d * 10}%)`)); };
    addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(see); } }, { passive: true }); see();
    const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), inl = (t) => esc(t).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1');
    const md = (t) => { let h = '', ul = false; String(t || '').split(/\r?\n/).forEach((l) => { l = l.trim(); if (!l) return; if (/^[-*] /.test(l)) { if (!ul) { h += '<ul>'; ul = true; } h += `<li>${inl(l.slice(2))}</li>`; return; } if (ul) { h += '</ul>'; ul = false; } h += /^#|^\*\*[^*]+\*\*$/.test(l) ? `<h3>${inl(l.replace(/^[#* ]+|[* ]+$/g, ''))}</h3>` : `<p>${inl(l)}</p>`; }); return h + (ul ? '</ul>' : ''); };
    const num = (v) => v.split('.').reduce((a, x) => a * 1000 + +x, 0);
    fetch('https://onyx-api.ecomsia.fr/maj/nouveautes.json').then((r) => r.ok ? r.json() : []).then((list) => {
      const first = $('.ver', vl), top = num(first.dataset.v), add = list.filter((x) => /^\d+\.\d+\.\d+$/.test(x.version) && num(x.version) > top).sort((a, b) => num(b.version) - num(a.version));
      add.forEach((x) => { const a = document.createElement('article'), d = new Date(x.date); a.className = 'ver'; a.dataset.v = x.version; a.innerHTML = `<h2>Version ${x.version}</h2><time>${isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</time><div>${md(x.notes)}</div>`; first.before(a); arrive([a]); }); if (add.length) see();
    }).catch(() => { /* hors ligne : la liste de la page suffit */ });
  }
})();
