// Flag Fusion: structure templates and the SVG renderer.
// A structure is a list of layers in fractional coordinates (0..1 of width and height).
// Every layer paints one colour slot; the slot is filled from a palette at render time.
//   ['r', x, y, w, h, slot]          rectangle
//   ['p', [[x,y],...], slot]          polygon
//   ['c', cx, cy, r, slot]            circle, r is a fraction of the HEIGHT
//   ['g', [x,y,w,h], [layers...]]     group clipped to a rectangle
(function (root) {
  const ASPECT = 1.5; // helpers compute thick diagonal bands assuming a 3:2 flag

  // ---------- helpers used by the country data ----------
  function hb(ratios, slots, box) {
    const [bx, by, bw, bh] = box || [0, 0, 1, 1];
    const total = ratios.reduce((a, b) => a + b, 0);
    let y = by;
    return ratios.map((r, i) => {
      const h = (r / total) * bh;
      const layer = ['r', bx, y, bw, h, slots[i]];
      y += h;
      return layer;
    });
  }
  function vb(ratios, slots, box) {
    const [bx, by, bw, bh] = box || [0, 0, 1, 1];
    const total = ratios.reduce((a, b) => a + b, 0);
    let x = bx;
    return ratios.map((r, i) => {
      const w = (r / total) * bw;
      const layer = ['r', x, by, w, bh, slots[i]];
      x += w;
      return layer;
    });
  }
  function stripes(n, slotsCycle, box) {
    const ratios = Array(n).fill(1);
    const slots = ratios.map((_, i) => slotsCycle[i % slotsCycle.length]);
    return hb(ratios, slots, box);
  }
  function field(slot) { return [['r', 0, 0, 1, 1, slot]]; }
  function tri(w, slot) { return [['p', [[0, 0], [w, 0.5], [0, 1]], slot]]; }
  function rect(x, y, w, h, slot) { return [['r', x, y, w, h, slot]]; }
  function poly(pts, slot) { return [['p', pts, slot]]; }
  function disc(cx, cy, r, slot) { return [['c', cx, cy, r, slot]]; }
  // straight band between two points, thickness t as a fraction of the height
  function band(x1, y1, x2, y2, t, slot) {
    const X1 = x1 * ASPECT, X2 = x2 * ASPECT; // to square units (height = 1)
    const dx = X2 - X1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const ext = 2; // extend past the ends, the flag edge clips it
    const ax = X1 - ux * ext, ay = y1 - uy * ext, bx = X2 + ux * ext, by = y2 + uy * ext;
    const nx = -uy * t / 2, ny = ux * t / 2;
    const pts = [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]];
    return [['p', pts.map(([x, y]) => [x / ASPECT, y]), slot]];
  }
  // Nordic cross: vertical bar from x0 to x1, horizontal bar from y0 to y1
  function nordic(x0, x1, y0, y1, slot) {
    return [['r', x0, 0, x1 - x0, 1, slot], ['r', 0, y0, 1, y1 - y0, slot]];
  }
  function centreCross(tv, th, slot) { // tv: vertical bar width (fraction of W), th: bar height (fraction of H)
    return [['r', 0.5 - tv / 2, 0, tv, 1, slot], ['r', 0, 0.5 - th / 2, 1, th, slot]];
  }
  // Union Jack inside a box, drawn in the box's own coordinates through a clipped group
  function ujack(box, sBlue, sWhite, sRed) {
    const [x, y, w, h] = box;
    const L = [];
    const sx = (v) => x + v * w, sy = (v) => y + v * h;
    const k = h; // thickness unit relative to flag height
    L.push(['r', x, y, w, h, sBlue]);
    L.push(...band(sx(0), sy(0), sx(1), sy(1), 0.2 * k, sWhite));
    L.push(...band(sx(0), sy(1), sx(1), sy(0), 0.2 * k, sWhite));
    // counterchanged red saltire (simplified: offset thin bands)
    L.push(...redSaltire(x, y, w, h, 0.0667 * k, sRed));
    L.push(['r', sx(0.5) - (h * 0.333) / ASPECT / 2, y, (h * 0.333) / ASPECT, h, sWhite]);
    L.push(['r', x, sy(0.5) - h * 0.1667, w, h * 0.333, sWhite]);
    L.push(['r', sx(0.5) - (h * 0.2) / ASPECT / 2, y, (h * 0.2) / ASPECT, h, sRed]);
    L.push(['r', x, sy(0.5) - h * 0.1, w, h * 0.2, sRed]);
    return [['g', box, L]];
  }
  function redSaltire(x, y, w, h, t, s) {
    // four half-arms, each shifted to one side of the diagonal
    const cx = x + w / 2, cy = y + h / 2;
    const off = t / 2;
    const arms = [
      [x, y, cx, cy, +1], [cx, cy, x + w, y + h, -1],
      [x, y + h, cx, cy, +1], [cx, cy, x + w, y, -1],
    ];
    const out = [];
    for (const [x1, y1, x2, y2, sign] of arms) {
      const X1 = x1 * ASPECT, X2 = x2 * ASPECT;
      const dx = X2 - X1, dy = y2 - y1, len = Math.hypot(dx, dy);
      const nx = (-dy / len) * off * sign, ny = (dx / len) * off * sign;
      const pts = [[X1, y1], [X2, y2], [X2 + 2 * nx, y2 + 2 * ny], [X1 + 2 * nx, y1 + 2 * ny]];
      out.push(['p', pts.map(([a, b]) => [a / ASPECT, b]), s]);
    }
    return out;
  }
  // ---------- rendering ----------
  let clipCounter = 0;
  function num(v) { return Math.round(v * 100) / 100; }
  function renderLayers(layers, colors, W, H, defs) {
    let out = '';
    for (const L of layers) {
      const type = L[0];
      if (type === 'r') {
        const [, x, y, w, h, s] = L;
        out += `<rect x="${num(x * W)}" y="${num(y * H)}" width="${num(w * W)}" height="${num(h * H)}" fill="${colors[s]}"/>`;
      } else if (type === 'p') {
        const [, pts, s] = L;
        out += `<polygon points="${pts.map(([x, y]) => num(x * W) + ',' + num(y * H)).join(' ')}" fill="${colors[s]}"/>`;
      } else if (type === 'c') {
        const [, cx, cy, r, s] = L;
        out += `<circle cx="${num(cx * W)}" cy="${num(cy * H)}" r="${num(r * H)}" fill="${colors[s]}"/>`;
      } else if (type === 'g') {
        const [, [x, y, w, h], sub] = L;
        const id = 'ffclip' + (++clipCounter);
        defs.push(`<clipPath id="${id}"><rect x="${num(x * W)}" y="${num(y * H)}" width="${num(w * W)}" height="${num(h * H)}"/></clipPath>`);
        out += `<g clip-path="url(#${id})">${renderLayers(sub, colors, W, H, defs)}</g>`;
      }
    }
    return out;
  }
  // Returns an SVG string. opts.emblem = {href, x, y, w, h} in pixel units of W x H.
  function renderSVG(layers, colors, W, H, opts) {
    opts = opts || {};
    const defs = [];
    const body = renderLayers(layers, colors, W, H, defs);
    let emblem = '';
    if (opts.emblem) {
      const e = opts.emblem;
      emblem = `<image href="${e.href}" x="${num(e.x)}" y="${num(e.y)}" width="${num(e.w)}" height="${num(e.h)}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    const bg = opts.background ? `<rect width="${W}" height="${H}" fill="${opts.background}"/>` : '';
    const attrs = opts.attrs || '';
    const overlay = opts.overlay || '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${attrs}><defs>${defs.join('')}${opts.defs || ''}<clipPath id="ffedge"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#ffedge)">${bg}${body}${emblem}${overlay}</g></svg>`;
  }

  // ---------- geometry helpers for game logic ----------
  function slotCount(layers) {
    let max = -1;
    const walk = (ls) => ls.forEach((L) => {
      if (L[0] === 'g') walk(L[2]);
      else max = Math.max(max, L[L.length - 1]);
    });
    walk(layers);
    return max + 1;
  }
  function pointInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  // which slot is visible at a fractional point (aspect is W/H of the render)
  function slotAt(layers, x, y, aspect) {
    aspect = aspect || ASPECT;
    let found = -1;
    const walk = (ls, clip) => ls.forEach((L) => {
      const t = L[0];
      if (t === 'g') {
        const [cx, cy, cw, ch] = L[1];
        if (x >= cx && x <= cx + cw && y >= cy && y <= cy + ch) walk(L[2]);
        return;
      }
      let hit = false;
      if (t === 'r') hit = x >= L[1] && x <= L[1] + L[3] && y >= L[2] && y <= L[2] + L[4];
      else if (t === 'p') hit = pointInPoly(x, y, L[1]);
      else if (t === 'c') hit = Math.hypot((x - L[1]) * aspect, y - L[2]) <= L[3];
      if (hit) found = L[L.length - 1];
    });
    walk(layers);
    return found;
  }
  // signature of the geometry, ignoring colour slots: used to group identical structures
  function signature(layers) {
    const strip = (ls) => ls.map((L) => {
      if (L[0] === 'g') return ['g', L[1].map(num), strip(L[2])];
      if (L[0] === 'p') return ['p', L[1].map(([a, b]) => [num(a), num(b)])];
      return L.slice(0, -1).map((v) => (typeof v === 'number' ? num(v) : v));
    });
    return JSON.stringify(strip(layers));
  }

  const api = { hb, vb, stripes, field, tri, rect, poly, disc, band, nordic, centreCross, ujack,
    renderSVG, slotCount, slotAt, signature, ASPECT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FFStructure = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
