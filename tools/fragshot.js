const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/games/fragments/index.html');
  await p.waitForTimeout(800);
  await p.screenshot({ path: '/home/user/build/frag/page.png' });
  const seed = +(process.argv[2] || 1);
  await p.evaluate((seed) => {
    const E = window.FragEngine;
    let s = seed; const rng = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const rounds = [{ A: 'de', B: 'mx', C: 'es', type: 'frame', top: 'mx-eagle', bottom: 'es-pillars' },
      { A: 'it', B: 'es', C: 'ar', type: 'crown', top: 'es-crown', bottom: 'ar' }];
    for (let i = 0; i < 10; i++) rounds.push(E.newRound(rng, []));
    document.body.innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,330px);gap:8px;padding:8px;background:#eee">' +
      rounds.map((r) => `<div style="font:11px sans-serif">${E.render(r, 330, 220).replace('width="330" height="220"', 'width="330" height="220"')}<br>${r.A} | ${r.top} | ${r.bottom}</div>`).join('') + '</div>';
  }, seed);
  await p.waitForTimeout(800);
  await p.screenshot({ path: '/home/user/build/frag/gallery.png', clip: { x: 0, y: 0, width: 1370, height: 760 } });
  console.log('errors', errs);
  await b.close();
})();
