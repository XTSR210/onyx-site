/* ONYX : la grille des prix. Une seule source, ONYX-Entreprise/commun/tarifs.js, recopiée telle quelle sur le site, dans ONYX HQ et dans le serveur (un test le vérifie).
   ONYX BUSINESS : hors taxes, par ordinateur et par mois. ONYX Ember : taxes comprises, une clé pour trois ordinateurs. Tout se calcule en centimes, sans arrondi. */
globalThis.TARIFS = (() => {
  const biz = { year: 19, month: 24, min: 5, max: 10000, off: [[5, 0], [30, 5], [50, 10], [100, 15], [250, 20]], setup: 900, support: 150 }, ember = { year: 79, month: 9, seats: 3 };
  const eur = (n) => Number(n).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  function quote({ product, seats, billing, options }) {
    const by = billing === 'month' ? 'month' : 'year', o = options || [];
    if (product !== 'business') return { product: 'ember', billing: by, seats: ember.seats, price: ember[by], year: by === 'month' ? ember.month * 12 : ember.year };
    const n = Math.min(biz.max, Math.max(biz.min, Math.round(Number(seats)) || biz.min)), k = biz.off.filter(([from]) => n >= from).length - 1, off = biz.off[k][1], up = biz.off[k + 1];
    const cents = (m, less) => m * biz[by] * (100 - less), extra = o.includes('support') ? biz.support * 100 : 0, month = cents(n, off) + extra, once = o.includes('setup') ? biz.setup : 0;
    return { product: 'business', billing: by, seats: n, off, unit: cents(1, off) / 100, license: cents(n, off) / 100, support: extra / 100, month: month / 100, year: month * 12 / 100, once,
      next: up && cents(...up) < cents(n, off) ? { seats: up[0], month: (cents(...up) + extra) / 100 } : null };
  }
  return { biz, ember, eur, quote };
})();
