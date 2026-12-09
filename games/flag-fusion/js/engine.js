// Flag Fusion: game rules, independent of the page so it can be tested in Node.
(function (root) {
  const S = root.FFStructure || require('./structure.js');
  const D = root.FFData || require('./countries.js');
  const B = root.FFBuilt || require('./built.js');

  const RULES = { PERFECT: 100, PENALTY: 10, MAX_ERRORS: 5, HINTS: 3 };
  const PARTS = ['structure', 'emblem', 'colors'];

  // ---------- prepare countries and fairness groups ----------
  const byCode = {};
  const countries = D.COUNTRIES.map((c) => {
    const P = c.P.map(([name], i) => [name, (B.palettes[c.code] || [])[i] || c.P[i][1]]);
    const x = Object.assign({}, c, {
      P,
      k: S.slotCount(c.L),
      anchor: c.a || [0.5, 0.5, 0.5],
      structKey: c.sg || S.signature(c.L),
      colorKey: P.map((p) => p[0]).sort().join('+'),
      emblem: c.E && B.emblems[c.code] ? { w: B.emblems[c.code][0], h: B.emblems[c.code][1], avg: B.emblems[c.code][2], box: B.emblems[c.code][3], ext: B.emblems[c.code][4] || 'webp' } : null,
    });
    byCode[c.code] = x;
    return x;
  });
  function groupBy(list, key) {
    const g = {};
    for (const c of list) {
      const k = key(c);
      if (k == null) continue;
      (g[k] = g[k] || []).push(c.code);
    }
    return g;
  }
  const structGroups = groupBy(countries, (c) => c.structKey);
  const colorGroups = groupBy(countries, (c) => c.colorKey);
  const emblemGroups = groupBy(countries.filter((c) => c.emblem), (c) => c.E);
  // which countries can supply each part
  const structPool = Object.entries(structGroups)
    .map(([k, codes]) => [k, codes.filter((code) => byCode[code].k >= 2)])
    .filter(([, codes]) => codes.length);
  const emblemPool = Object.entries(emblemGroups);
  const colorPoolBySize = {};
  for (const [k, codes] of Object.entries(colorGroups)) {
    const m = byCode[codes[0]].P.length;
    if (m < 2) continue;
    (colorPoolBySize[m] = colorPoolBySize[m] || []).push([k, codes]);
  }

  // ---------- randomness ----------
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function hexRGB(h) { return [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)); }
  function dist(a, b) { const x = hexRGB(a), y = hexRGB(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }
  function permutations(n) {
    const out = [];
    const rec = (arr, rest) => {
      if (!rest.length) { out.push(arr); return; }
      rest.forEach((v, i) => rec(arr.concat(v), rest.slice(0, i).concat(rest.slice(i + 1))));
    };
    rec([], Array.from({ length: n }, (_, i) => i));
    return out;
  }

  function acceptable(round) {
    return {
      structure: structGroups[byCode[round.A].structKey],
      emblem: emblemGroups[byCode[round.B].E],
      colors: colorGroups[byCode[round.C].colorKey],
    };
  }
  function disjoint(a, b) { const s = new Set(a); return !b.some((x) => s.has(x)); }

  // recent: codes used in the last rounds, avoided when possible
  function newRound(rng, recent) {
    rng = rng || Math.random;
    const avoid = new Set(recent || []);
    for (let attempt = 0; attempt < 400; attempt++) {
      const strict = attempt < 300;
      const [, sCodes] = pick(structPool, rng);
      const A = pick(sCodes, rng);
      const k = byCode[A].k;
      const cPool = colorPoolBySize[k];
      if (!cPool) continue;
      const [, cCodes] = pick(cPool, rng);
      const C = pick(cCodes, rng);
      const [, eCodes] = pick(emblemPool, rng);
      const Bc = pick(eCodes, rng);
      if (A === Bc || A === C || Bc === C) continue;
      if (strict && (avoid.has(A) || avoid.has(Bc) || avoid.has(C))) continue;
      const round = { A, B: Bc, C };
      const acc = acceptable(round);
      if (!disjoint(acc.structure, acc.emblem) || !disjoint(acc.structure, acc.colors) || !disjoint(acc.emblem, acc.colors)) continue;
      round.perm = choosePerm(round, rng);
      return round;
    }
    throw new Error('could not build a round');
  }

  // spread colour source C over structure A's slots so the emblem stands out
  function choosePerm(round, rng) {
    const a = byCode[round.A], c = byCode[round.C], e = byCode[round.B].emblem;
    const perms = permutations(a.k);
    const [px, py] = e ? emblemCentre(e) : a.anchor;
    const slot = S.slotAt(a.L, px, py);
    const scored = perms.map((p) => {
      const bg = slot >= 0 ? c.P[p[slot]][1] : '#808080';
      return { p, d: e ? dist(bg, e.avg) : 999 };
    });
    const good = scored.filter((s) => s.d >= 120);
    if (good.length) return pick(good, rng).p;
    scored.sort((x, y) => y.d - x.d);
    return scored[0].p;
  }

  // the emblem keeps the place and size it has on its own flag
  function emblemCentre(e) { const [x0, y0, x1, y1] = e.box; return [(x0 + x1) / 2, (y0 + y1) / 2]; }

  // ---------- drawing ----------
  function render(round, W, H, emblemBase) {
    const a = byCode[round.A], b = byCode[round.B], c = byCode[round.C];
    const colors = round.perm.map((i) => c.P[i][1]);
    let emblem = null;
    if (b.emblem) {
      const [x0, y0, x1, y1] = b.emblem.box;
      const [cx, cy] = emblemCentre(b.emblem);
      // the artwork is 4:3, our flag is 3:2: keep the centre and the height, keep the emblem's own shape
      let h = (y1 - y0) * H;
      let w = h * (b.emblem.w / b.emblem.h);
      if (w > W * 0.98) { w = W * 0.98; h = w * (b.emblem.h / b.emblem.w); }
      let x = cx * W - w / 2, y = cy * H - h / 2;
      x = Math.max(0, Math.min(W - w, x));
      y = Math.max(0, Math.min(H - h, y));
      emblem = { href: (emblemBase || 'assets/emblems/') + b.code + '.' + b.emblem.ext, x, y, w, h };
    }
    return S.renderSVG(a.L, colors, W, H, { emblem, attrs: 'role="img" aria-label="A fused flag"' });
  }

  // ---------- scoring ----------
  function check(round, answers) {
    const acc = acceptable(round);
    const res = {};
    for (const p of PARTS) res[p] = !!answers[p] && acc[p].includes(answers[p]);
    const wrong = PARTS.filter((p) => !res[p]).length;
    return { parts: res, wrong, points: RULES.PERFECT - RULES.PENALTY * wrong };
  }
  function sourceOf(round, part) { return part === 'structure' ? round.A : part === 'emblem' ? round.B : round.C; }

  function normalize(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const searchIndex = countries.map((c) => ({ code: c.code, name: c.name, keys: [c.name].concat(c.alt || []).map(normalize) }))
    .sort((x, y) => x.name.localeCompare(y.name));
  function search(q, limit) {
    q = normalize(q || '');
    if (!q) return searchIndex.slice(0, limit || 8);
    // one letter: every country whose name starts with it, nothing else
    if (q.length === 1) return searchIndex.filter((it) => it.keys[0].startsWith(q)).slice(0, limit || 8);
    const scored = [];
    for (const it of searchIndex) {
      let best = 9;
      for (const k of it.keys) {
        if (k === q) best = -1;
        else if (k.startsWith(q)) best = Math.min(best, 0);
        else if (k.split(' ').some((w) => w.startsWith(q))) best = Math.min(best, 1);
        else if (k.includes(q)) best = Math.min(best, 2);
      }
      if (best < 9) scored.push([best, it]);
    }
    scored.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name));
    return scored.slice(0, limit || 8).map((s) => s[1]);
  }

  const api = { RULES, PARTS, countries, byCode, newRound, render, check, acceptable, sourceOf, search,
    groups: { structGroups, colorGroups, emblemGroups, structPool, emblemPool, colorPoolBySize } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FFEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
