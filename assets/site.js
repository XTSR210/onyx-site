/* ONYX Ember — site public : téléchargement selon l'ordinateur, braises, sommaire, panneau en direct. */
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
  if (isWin && main && alt) {
    main.href = LINKS.win; $('dlMainText').textContent = 'Télécharger pour Windows';
    alt.href = LINKS.mac; $('dlAltText').textContent = 'Télécharger pour Mac';
    cap.textContent = 'Pour Windows 10 et 11, Intel ou AMD · Gratuit';
    navigator.userAgentData?.getHighEntropyValues?.(['architecture']).then((v) => {
      if (v.architecture === 'arm') { main.href = LINKS.winArm; cap.textContent = 'Pour Windows 11 sur processeur ARM · Gratuit'; }
    }).catch(() => {});
  } else if (/iPhone|iPad|Android/i.test(ua) && cap) {
    cap.textContent = 'ONYX Ember s’installe sur un Mac ou un PC · Gratuit';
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

  /* ---- Panneau « en direct » (illustration) ---- */
  const live = $('live'), body = $('liveBody'), state = $('liveState'), tps = $('liveTps');
  if (!live || !body) return;
  const THINK = 'Il veut une lettre de motivation en PDF pour une alternance en maintenance. Je fais un plan court : en-tête, accroche, parcours, motivation, formule de politesse. Ensuite je crée le PDF directement.';
  const FILE = 'lettre_de_motivation.pdf';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const el = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; body.appendChild(d); return d; };
  const fmt = (x) => x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let visible = false, running = false;

  const finalState = () => {
    body.innerHTML = '';
    el('ln-row', `<span class="k">✦</span><div><strong>A réfléchi 6 s</strong> <span class="mono">≈ 180 tokens</span></div>`);
    el('ln-row', `<span class="k">☰</span><div class="plan"><strong>Plan</strong><span class="ok">✓ Lire la demande</span><span class="ok">✓ Écrire la lettre</span><span class="ok">✓ Créer le PDF</span></div>`);
    el('ln-row', `<span class="k">✎</span><div><strong>A écrit</strong> <span class="mono">${FILE}</span> · 46 lignes</div>`);
    el('ln-row', `<span class="k">✓</span><div><strong>Terminé en 38 s.</strong> Le PDF est sur ton Bureau.</div>`);
    state.textContent = 'Terminé'; tps.textContent = '14,2 tokens/s';
  };

  const play = async () => {
    if (running) return;
    running = true;
    while (visible) {
      body.innerHTML = '';
      live.classList.add('run');
      state.textContent = 'Réflexion en cours';
      const row = el('ln-row', `<span class="k">✦</span><div style="flex:1"><strong>Réflexion</strong> <span class="mono" data-k></span><div class="think" data-t></div></div>`);
      const k = row.querySelector('[data-k]'), t = row.querySelector('[data-t]');
      const t0 = performance.now();
      for (let i = 1; i <= THINK.length && visible; i += 2) {
        t.textContent = THINK.slice(0, i);
        const s = (performance.now() - t0) / 1000, tok = Math.round(i / 4);
        k.textContent = `${Math.max(1, Math.round(s))} s · ≈ ${tok} tokens`;
        tps.textContent = `${fmt(13.6 + Math.random() * 1.6)} tokens/s`;
        await wait(28);
      }
      if (!visible) break;
      row.querySelector('strong').textContent = 'A réfléchi 6 s';
      k.textContent = '≈ 180 tokens';
      await wait(500);
      state.textContent = 'Plan';
      const plan = el('ln-row', `<span class="k">☰</span><div class="plan"><strong>Plan</strong><span>☐ Lire la demande</span><span>☐ Écrire la lettre</span><span>☐ Créer le PDF</span></div>`);
      const items = plan.querySelectorAll('span');
      items[0].className = 'ok'; items[0].textContent = '✓ Lire la demande';
      await wait(700);
      state.textContent = 'Écrit ' + FILE;
      const w = el('ln-row', `<span class="k">✎</span><div style="flex:1"><strong>Écrit</strong> <span class="mono">${FILE}</span> · <span data-l>0</span> lignes<div class="bar-p"><i></i></div></div>`);
      const lines = w.querySelector('[data-l]'), bar = w.querySelector('.bar-p i');
      for (let n = 1; n <= 46 && visible; n++) {
        lines.textContent = n; bar.style.width = (n / 46 * 100).toFixed(1) + '%';
        tps.textContent = `${fmt(13.8 + Math.random() * 1.4)} tokens/s`;
        if (n === 20) { items[1].className = 'ok'; items[1].textContent = '✓ Écrire la lettre'; }
        await wait(60);
      }
      if (!visible) break;
      items[2].className = 'ok'; items[2].textContent = '✓ Créer le PDF';
      w.querySelector('strong').textContent = 'A écrit';
      await wait(400);
      el('ln-row', `<span class="k">✓</span><div><strong>Terminé en 38 s.</strong> Le PDF est sur ton Bureau.</div>`);
      live.classList.remove('run');
      state.textContent = 'Terminé'; tps.textContent = '14,2 tokens/s';
      await wait(4200);
    }
    live.classList.remove('run');
    running = false;
  };

  if (rm) { finalState(); return; }
  finalState();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play(); }, { threshold: 0.45 }).observe(live);
})();
