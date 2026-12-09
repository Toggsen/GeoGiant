const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.waitForTimeout(800);
  // grid of 12 random fused flags rendered by the engine
  await p.evaluate(() => {
    const E = window.FFEngine; const div = document.createElement('div');
    div.id = 'grid'; div.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(4,300px);gap:8px;padding:8px';
    for (let i = 0; i < 16; i++) { const r = E.newRound(); const d = document.createElement('div');
      d.innerHTML = E.render(r, 300, 200).replace('width="300" height="200"', 'width="300" height="200" style="display:block;box-shadow:0 0 0 1px #ccc"') + `<div style="font:11px sans-serif">${E.byCode[r.A].name} / ${E.byCode[r.B].name} / ${E.byCode[r.C].name}</div>`; div.appendChild(d); }
    document.body.appendChild(div);
  });
  await p.waitForTimeout(800);
  await p.screenshot({ path: '/home/user/build/s_grid.png' });
  await p.evaluate(() => document.getElementById('grid').remove());
  // play until the run ends, answering correctly on the structure part only
  let rounds = 0;
  while (rounds < 40) {
    const over = await p.isVisible('#over');
    if (over) break;
    const next = await p.isVisible('#next');
    if (next) { await p.click('#next'); await p.waitForTimeout(50); continue; }
    const names = await p.evaluate(() => { const E = window.FFEngine; return null; });
    for (const part of ['structure', 'emblem', 'colors']) {
      await p.fill('#in-' + part, part === 'structure' ? 'Japan' : 'Peru');
      await p.keyboard.press('Enter');
    }
    await p.click('#lock'); rounds++;
    await p.waitForTimeout(50);
  }
  await p.screenshot({ path: '/home/user/build/s_over.png' });
  console.log('rounds', rounds, 'errors', errs.join('\n') || 'none', await p.textContent('#overLine'));
  await b.close();
})();
