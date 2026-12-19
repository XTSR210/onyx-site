/* ONYX Ember — site public : téléchargement selon l'ordinateur, version et nouveautés, aide à l'installation, braises, sommaire, vidéo. */
(() => {
  const root = document.documentElement;
  const rm = root.classList.contains('rm');
  root.classList.add('io');
  const $ = (id) => document.getElementById(id);
  const REL = 'https://github.com/XTSR210/ONYX_RELEASES/releases/latest/download/';
  const LINKS = { mac: REL + 'ONYX-Studio-macOS-arm64.dmg', win: REL + 'ONYX-Studio-Windows-x64.exe', winArm: REL + 'ONYX-Studio-Windows-arm64.exe' };

  /* ---- Bouton principal selon l'ordinateur du visiteur ---- */
  const ua = navigator.userAgent;
  const isWin = /Windows/i.test(ua);
  const main = $('dlMain'), alt = $('dlAlt'), cap = $('dlCaption');
  let capBase = 'Pour macOS, puce Apple (M1 à M5)', rel = null;
  const fileOf = (href) => decodeURIComponent(href.split('/').pop());
  const mo = (b) => Math.round(b / 1048576) + ' Mo';
  const paintCaption = () => {
    if (!cap || !main) return;
    const size = rel && rel.size[fileOf(main.href)];
    cap.textContent = capBase + (rel ? ' · Version ' + rel.v : '') + (size ? ' · ' + mo(size) : '') + ' · Gratuit';
  };
  if (isWin && main && alt) {
    main.href = LINKS.win; $('dlMainText').textContent = 'Télécharger pour Windows';
    alt.href = LINKS.mac; $('dlAltText').textContent = 'Télécharger pour Mac';
    capBase = 'Pour Windows 10 et 11, Intel ou AMD'; paintCaption();
    navigator.userAgentData?.getHighEntropyValues?.(['architecture']).then((v) => {
      if (v.architecture === 'arm') { main.href = LINKS.winArm; capBase = 'Pour Windows 11 sur processeur ARM'; paintCaption(); }
    }).catch(() => {});
  } else if (/iPhone|iPad|Android/i.test(ua) && cap) {
    capBase = 'ONYX Ember s’installe sur un Mac ou un PC'; paintCaption();
  }

  /* ---- Version, taille et nouveautés, lues sur GitHub (les textes fixes restent si c'est indisponible) ---- */
  const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  (async () => {
    try { rel = JSON.parse(sessionStorage.getItem('onyx-rel') || 'null'); } catch { rel = null; }
    if (!rel) {
      try {
        const r = await fetch('https://api.github.com/repos/XTSR210/ONYX_RELEASES/releases/latest');
        if (!r.ok) return;
        const x = await r.json();
        rel = { v: String(x.tag_name || '').replace(/^v/, ''), d: x.published_at, body: x.body || '', size: Object.fromEntries((x.assets || []).map((a) => [a.name, a.size])) };
        try { sessionStorage.setItem('onyx-rel', JSON.stringify(rel)); } catch {}
      } catch { rel = null; return; }
    }
    if (!rel.v) { rel = null; return; }
    paintCaption();
    const date = new Date(rel.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const c2 = $('dlCaption2'), sm = rel.size[fileOf(LINKS.mac)], sw = rel.size[fileOf(LINKS.win)];
    if (c2) c2.textContent = `Version ${rel.v} du ${date}` + (sm ? ` · Mac ${mo(sm)}` : '') + (sw ? ` · Windows ${mo(sw)}` : '') + ' · Gratuit';
    const items = rel.body.split('\n').filter((l) => /^\s*[-*] /.test(l)).slice(0, 5)
      .map((l) => '<li>' + esc(l.replace(/^\s*[-*] /, '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</li>');
    if (items.length && $('news')) { $('newsVer').textContent = rel.v; $('newsList').innerHTML = items.join(''); $('news').hidden = false; }
  })();

  /* ---- Après le clic sur Télécharger : comment ouvrir l'app la première fois ---- */
  const help = $('help');
  if (help && help.showModal) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="/releases/latest/download/"]');
      if (!a) return;
      const win = /\.exe$/i.test(a.href);
      $('helpMac').hidden = win; $('helpWin').hidden = !win; $('helpRetry').href = a.href;
      setTimeout(() => { if (!help.open) help.showModal(); }, 400);
    });
    $('helpClose').addEventListener('click', () => help.close());
    help.addEventListener('click', (e) => { if (e.target === help) help.close(); });
  }

  /* ---- Logos des apps connectées (Simple Icons, CC0) ---- */
  const L = window.ONYX_LOGOS || {};
  const NAMES = { figma: 'Figma', notion: 'Notion', stripe: 'Stripe', blender: 'Blender', linear: 'Linear', asana: 'Asana', airtable: 'Airtable', shopify: 'Shopify', hubspot: 'HubSpot', zapier: 'Zapier', vercel: 'Vercel', netlify: 'Netlify', cloudflare: 'Cloudflare', supabase: 'Supabase', webflow: 'Webflow', framer: 'Framer', miro: 'Miro', todoist: 'Todoist', paypal: 'PayPal', chrome: 'Chrome', huggingface: 'Hugging Face', sentry: 'Sentry' };
  const svg = (d, fill, label) => `<svg viewBox="0 0 24 24"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}><path${fill ? ` fill="${fill}"` : ''} d="${d}"/></svg>`;
  const wall = $('logos');
  if (wall) for (const [k, v] of Object.entries(L)) {
    const s = document.createElement('span');
    s.style.setProperty('--c', '#' + v.hex);
    s.title = NAMES[k] || k;
    s.innerHTML = svg(v.d, '', NAMES[k] || k);
    wall.appendChild(s);
  }
  const sync = () => (document.timeline && document.timeline.currentTime ? -document.timeline.currentTime / 1000 : 0);
  document.querySelectorAll('.tile.logo').forEach((t) => {
    const v = L[t.dataset.logo];
    if (!v) { t.remove(); return; }
    t.innerHTML = svg(v.d, '#' + v.hex);
    const el = t.firstElementChild;
    if (el) el.style.animationDelay = sync() + 's'; // garde le logo droit, en phase avec l'anneau
  });

  /* ---- Braises qui montent ---- */
  const cv = $('embers');
  if (cv && !rm) {
    const ctx = cv.getContext('2d');
    const COLORS = ['255,77,46', '255,120,60', '255,154,82', '255,205,160', '255,255,255'];
    let W = 0, H = 0, run = false, raf = 0, started = false;
    const P = [];
    const n = () => (innerWidth < 700 ? 34 : 72);
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (p, first) => {
      p.x = Math.random() * W;
      p.y = first ? H * (0.3 + Math.random() * 0.7) : H + 8;
      p.r = 0.6 + Math.random() * 1.9;
      p.vy = 0.22 + Math.random() * 0.75;
      p.vx = (Math.random() - 0.5) * 0.22;
      p.age = first ? Math.random() * 200 : 0;
      p.life = 280 + Math.random() * 340;
      p.ph = Math.random() * 6.283;
      p.c = COLORS[Math.random() < 0.12 ? 4 : Math.floor(Math.random() * 4)];
      return p;
    };
    const frame = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.age++;
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.age / 38 + p.ph) * 0.28;
        const t = p.age / p.life;
        if (t >= 1 || p.y < -12) { spawn(p, false); continue; }
        const a = (t < 0.14 ? t / 0.14 : 1 - (t - 0.14) / 0.86) * 0.9;
        ctx.fillStyle = `rgba(${p.c},${(a * 0.16).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.4, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const play = () => { if (!run && started && !document.hidden) { run = true; raf = requestAnimationFrame(frame); } };
    const stop = () => { run = false; cancelAnimationFrame(raf); };
    size();
    for (let i = 0; i < n(); i++) P.push(spawn({}, true));
    addEventListener('resize', () => { size(); }, { passive: true });
    new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop())).observe(cv);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    setTimeout(() => { started = true; play(); }, 1050); // s'allument avec la lueur
  }

  /* ---- Règle de défilement, sommaire et titres ---- */
  const mark = $('rulerMark'), ruler = $('ruler');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    if (mark && ruler) mark.style.transform = `translate3d(0,${(p * (ruler.clientHeight - 2)).toFixed(1)}px,0)`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const links = [...document.querySelectorAll('.index a')];
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.dataset.sec === e.target.id));
  }, { rootMargin: '-45% 0px -50% 0px' });
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
  }, { threshold: 0.12 });
  document.querySelectorAll('.sec').forEach((s) => { spy.observe(s); seen.observe(s); });
  const hero = $('top');
  if (hero) new IntersectionObserver(([e]) => { if (e.isIntersecting) links.forEach((a) => a.classList.remove('on')); }, { threshold: 0.6 }).observe(hero);

  /* ---- Vidéo de démonstration : elle ne se charge et ne joue que lorsqu'elle est visible ---- */
  const vid = $('demoVideo');
  if (vid) {
    if (rm) { vid.controls = true; vid.preload = 'metadata'; }
    else new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { vid.preload = 'auto'; vid.play().catch(() => { vid.controls = true; }); } else vid.pause();
    }, { threshold: 0.3 }).observe(vid);
  }
})();
