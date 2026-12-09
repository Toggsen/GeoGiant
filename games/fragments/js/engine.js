// Fragments: game rules. Reuses Flag Fusion's countries, flags and search.
// A round is a base flag (layout and colours of country A, its own emblem removed)
// carrying a new emblem made of two pieces: a top piece from B and a bottom piece from C.
//   crown round: B's crown (or condor, stars...) sits on top of C's figure
//   frame round: B's figure stands in front of C's frame (pillars, wreath, flags)
(function (root) {
  const F = root.FFEngine || require('../../flag-fusion/js/engine.js');
  const S = root.FFStructure || require('../../flag-fusion/js/structure.js');
  const PIECES = root.FragPieces || require('./pieces.js');

  const RULES = F.RULES;
  const PARTS = ['base', 'top', 'bottom'];
  const { byCode, countries, search } = F;

  // ---------- fairness groups ----------
  // flags with the same layout and the same colours in the same places look identical once the emblem is gone
  const baseKey = (c) => c.structKey + '|' + c.P.slice(0, c.k).map((p) => p[0]).join(',');
  const baseGroups = {};
  for (const c of countries) {
    if (c.k < 2) continue; // a plain one-colour field says nothing
    (baseGroups[baseKey(c)] = baseGroups[baseKey(c)] || []).push(c.code);
  }
  const basePool = Object.entries(baseGroups);

  const pieceById = {};
  const pieceGroups = {}; // look-alike pieces (Argentina's and Uruguay's suns) are the same answer
  for (const p of PIECES) {
    if (!byCode[p.code]) continue;
    pieceById[p.id] = p;
    const g = p.group || p.id;
    (pieceGroups[g] = pieceGroups[g] || []).push(p);
  }
  const groupOf = (p) => p.group || p.id;
  const codesOf = (p) => [...new Set(pieceGroups[groupOf(p)].map((x) => x.code))];
  const poolOf = (role) => Object.values(pieceGroups).filter((g) => g[0].role === role);
  const pools = { crown: poolOf('crown'), figure: poolOf('figure'), frame: poolOf('frame') };

  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function disjoint(a, b) { const s = new Set(a); return !b.some((x) => s.has(x)); }

  function acceptable(round) {
    return {
      base: baseGroups[baseKey(byCode[round.A])],
      top: codesOf(pieceById[round.top]),
      bottom: codesOf(pieceById[round.bottom]),
    };
  }

  function newRound(rng, recent) {
    rng = rng || Math.random;
    const avoid = new Set(recent || []);
    for (let attempt = 0; attempt < 600; attempt++) {
      const strict = attempt < 450;
      const type = rng() < 0.5 ? 'crown' : 'frame';
      const top = pick(pick(type === 'crown' ? pools.crown : pools.figure, rng), rng);
      const bottom = pick(pick(type === 'crown' ? pools.figure : pools.frame, rng), rng);
      const A = pick(pick(basePool, rng)[1], rng);
      const round = { A, B: top.code, C: bottom.code, type, top: top.id, bottom: bottom.id };
      if (new Set([round.A, round.B, round.C]).size < 3) continue;
      if (strict && [round.A, round.B, round.C].some((c) => avoid.has(c))) continue;
      const acc = acceptable(round);
      if (!disjoint(acc.base, acc.top) || !disjoint(acc.base, acc.bottom) || !disjoint(acc.top, acc.bottom)) continue;
      if (strict && !standsOut(round)) continue;
      return round;
    }
    throw new Error('could not build a round');
  }

  // the main figure must not melt into the stripe behind it (Oman's white daggers on Ireland's white)
  function hexRGB(h) { return [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)); }
  function dist(a, b) { const x = hexRGB(a), y = hexRGB(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); }
  function standsOut(round) {
    const a = byCode[round.A];
    const { cx, cy } = placement(a);
    const slot = S.slotAt(a.L, cx, cy);
    if (slot < 0) return true;
    const fig = pieceById[round.type === 'crown' ? round.bottom : round.top];
    return dist(a.P[slot][1], fig.avg) >= 80;
  }
  // where the new emblem goes: the base flag's own emblem spot, or the usual spot for one
  function placement(a) {
    let cx, cy, hf;
    if (a.emblem && a.emblem.box[3] - a.emblem.box[1] > 0.8) {
      [cx, cy, hf] = [0.5, 0.5, 0.62]; // a full-height band (Belarus' ornament): use the middle instead
    } else if (a.emblem) {
      const [x0, y0, x1, y1] = a.emblem.box;
      cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; hf = y1 - y0;
    } else {
      [cx, cy, hf] = a.anchor;
    }
    const central = Math.abs(cx - 0.5) < 0.15 && Math.abs(cy - 0.5) < 0.15;
    hf = central ? Math.min(0.74, Math.max(0.58, hf)) : Math.min(0.5, Math.max(0.4, hf));
    return { cx, cy, hf };
  }

  // ---------- composing the emblem ----------
  // boxes are fractions of the 4:3 artwork; work in units where the artwork is 4 x 3
  const rectOf = (b) => ({ x: b[0] * 4, y: b[1] * 3, w: (b[2] - b[0]) * 4, h: (b[3] - b[1]) * 3 });
  function compose(round) {
    const top = pieceById[round.top], bottom = pieceById[round.bottom];
    const items = [];
    if (round.type === 'crown') {
      const fig = rectOf(bottom.box);
      const G = { x: 0, y: 0, w: fig.w, h: fig.h };
      const K = rectOf(top.box), R = rectOf(top.ref);
      let s = Math.sqrt((G.w * G.h) / (R.w * R.h));
      s = Math.min(Math.max(s, (0.55 * G.w) / K.w), (1.15 * G.w) / K.w); // crown keeps to the figure's width
      const w = K.w * s, h = K.h * s;
      const cx = G.x + G.w / 2 + (K.x + K.w / 2 - (R.x + R.w / 2)) * s;
      const bottomEdge = G.y + Math.min(K.y + K.h - R.y, K.h * 0.35) * s;
      items.push({ p: bottom, x: G.x, y: G.y, w: G.w, h: G.h });
      items.push({ p: top, x: cx - w / 2, y: bottomEdge - h, w, h });
    } else {
      const Fr = rectOf(bottom.box), R = rectOf(bottom.ref), fig = rectOf(top.box);
      const g = 1.12 * Math.min(R.w / fig.w, R.h / fig.h); // a touch bigger than the original, so it reads as the main figure
      const w = fig.w * g, h = fig.h * g;
      items.push({ p: bottom, x: Fr.x, y: Fr.y, w: Fr.w, h: Fr.h });
      items.push({ p: top, x: R.x + (R.w - w) / 2, y: R.y + (R.h - h) / 2, w, h });
    }
    const x0 = Math.min(...items.map((i) => i.x)), y0 = Math.min(...items.map((i) => i.y));
    const x1 = Math.max(...items.map((i) => i.x + i.w)), y1 = Math.max(...items.map((i) => i.y + i.h));
    return { items, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
  }

  function render(round, W, H, pieceBase) {
    const a = byCode[round.A];
    const colors = a.P.slice(0, a.k).map((p) => p[1]);
    const { items, box } = compose(round);
    const { cx, cy, hf } = placement(a);
    const scale = Math.min((hf * H) / box.h, (0.9 * W) / box.w);
    const w = box.w * scale, h = box.h * scale;
    const ox = Math.max(0, Math.min(W - w, cx * W - w / 2)) - box.x * scale;
    const oy = Math.max(0, Math.min(H - h, cy * H - h / 2)) - box.y * scale;
    const base = pieceBase || 'assets/pieces/';
    const r = (v) => Math.round(v * 100) / 100;
    const overlay = '<g filter="url(#fragsep)">' + items.map((it) =>
      `<image href="${base}${it.p.id}.${it.p.ext || 'webp'}" x="${r(ox + it.x * scale)}" y="${r(oy + it.y * scale)}" width="${r(it.w * scale)}" height="${r(it.h * scale)}" preserveAspectRatio="none"/>`).join('') + '</g>';
    const defs = '<filter id="fragsep" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#000" flood-opacity=".18"/></filter>';
    return S.renderSVG(a.L, colors, W, H, { overlay, defs, attrs: 'role="img" aria-label="A flag with an emblem made of two pieces"' });
  }

  // ---------- scoring ----------
  function check(round, answers) {
    const acc = acceptable(round);
    const res = {};
    for (const p of PARTS) res[p] = !!answers[p] && acc[p].includes(answers[p]);
    const wrong = PARTS.filter((p) => !res[p]).length;
    return { parts: res, wrong, points: RULES.PERFECT - RULES.PENALTY * wrong };
  }
  function sourceOf(round, part) { return part === 'base' ? round.A : part === 'top' ? round.B : round.C; }
  // what the part was, shown with the answer
  function label(round, part) {
    if (part === 'base') return 'Flag without its emblem';
    return pieceById[part === 'top' ? round.top : round.bottom].name;
  }
  function valid(round) {
    return !!(round && byCode[round.A] && pieceById[round.top] && pieceById[round.bottom]);
  }

  const api = { RULES, PARTS, countries, byCode, newRound, render, check, acceptable, sourceOf, search, label, valid,
    compose, pieces: pieceById, groups: { baseGroups, pieceGroups, pools } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FragEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
