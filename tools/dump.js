// writes my structure renders (own palette) at 1280x960 for comparison, plus data json
const path = require('path');
const S = require('/home/user/geogiant/games/flag-fusion/js/structure.js');
const D = require('/home/user/geogiant/games/flag-fusion/js/countries.js');
const fs = require('fs');
const out = '/home/user/build/struct';
fs.mkdirSync(out, { recursive: true });
const meta = [];
const FI = '/home/user/dl/fi/package/flags/4x3/';
const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); };
const named = { red: '#ff0000', white: '#ffffff', black: '#000000', blue: '#0000ff', green: '#008000', yellow: '#ffff00' };
const snaps = [];
const SNAP = fs.existsSync('/home/user/build/snapped.json') ? JSON.parse(fs.readFileSync('/home/user/build/snapped.json')) : {};
for (const c of D.COUNTRIES) {
  const svg = fs.readFileSync(FI + c.code + '.svg', 'utf8');
  const fills = [...svg.matchAll(/fill(?:=\"|:)\s*(#[0-9a-fA-F]{3,6}\b|red|white|black|blue|green|yellow)/g)].map((m) => m[1].startsWith('#') ? m[1].toLowerCase() : named[m[1]]);
  const counts = {}; fills.forEach((f) => counts[f] = (counts[f] || 0) + 1);
  c.P = c.P.map(([n, h]) => {
    const a = hex(h); let best = null, bd = 1e9;
    for (const f of Object.keys(counts)) { const b = hex(f); const d = Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]); if (d < bd) { bd = d; best = f; } }
    if (best && bd < 70 && best.length === 7) { if (bd > 0) snaps.push(`${c.code} ${n} ${h} -> ${best} (${bd.toFixed(0)})`); return [n, best]; }
    if (best && bd < 70 && best.length === 4) { const full = '#' + best.slice(1).split('').map((x) => x + x).join(''); if (full !== h) snaps.push(`${c.code} ${n} ${h} -> ${full}`); return [n, full]; }
    snaps.push(`${c.code} ${n} ${h} NO MATCH (nearest ${best} ${bd.toFixed(0)})`);
    return [n, h];
  });
  if (SNAP[c.code]) c.P = c.P.map(([n, h], i) => [n, SNAP[c.code][i] || h]);
  const colors = c.P.map((p) => p[1]);
  fs.writeFileSync(path.join(out, c.code + '.svg'), S.renderSVG(c.L, colors, 1280, 960, { background: '#808080' }));
  meta.push({ code: c.code, name: c.name, P: c.P, E: c.E, bb: c.bb || null, key: c.key === undefined ? null : c.key, th: c.th, dt: c.dt, fill: c.fill || false, oval: !!c.oval, a: c.a || [0.5, 0.5, 0.5], k: S.slotCount(c.L) });
}
fs.writeFileSync('/home/user/build/meta.json', JSON.stringify(meta));
fs.writeFileSync('/home/user/build/snaps.txt', snaps.join('\n')); console.log('dumped', meta.length, 'snaps', snaps.length);
