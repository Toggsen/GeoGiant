const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8765/games/fragments/index.html'); await p.waitForTimeout(600);
  const info = await p.evaluate(() => { const E = window.FragEngine, s = window.FFGame.state; const a = E.acceptable(s.round);
    const wrong = E.countries.find((c) => !a.top.includes(c.code) && !a.base.includes(c.code) && !a.bottom.includes(c.code));
    return { round: s.round, a, names: Object.fromEntries(['base', 'top', 'bottom'].map((k) => [k, E.byCode[a[k][0]].name])), wrong: wrong.name }; });
  console.log(JSON.stringify(info.round));
  // hint on the top piece
  await p.click('.hint[data-part="top"]');
  const clue = await p.textContent('.part[data-part="top"] .clue');
  const pickName = async (part, name) => { await p.fill('#in-' + part, name); await p.waitForTimeout(80); await p.keyboard.press('Enter'); };
  await pickName('base', info.names.base); await pickName('top', info.wrong); await pickName('bottom', info.names.bottom);
  console.log('answers', await p.evaluate(() => JSON.stringify(window.FFGame.state.answers)), info.names, info.wrong);
  await p.click('#lock', { timeout: 3000 }); await p.waitForTimeout(200);
  let st = await p.evaluate(() => { const s = window.FFGame.state; return { phase: s.phase, errors: s.errors, potential: s.potential, solved: s.solved, hints: s.hintsLeft }; });
  console.log('after 1 wrong', JSON.stringify(st), 'clue', clue);
  await p.screenshot({ path: '/home/user/build/frag/play_wrong.png' });
  await pickName('top', info.names.top); await p.click('#lock'); await p.waitForTimeout(300);
  st = await p.evaluate(() => { const s = window.FFGame.state; return { phase: s.phase, score: s.score, errors: s.errors }; });
  console.log('after fix', JSON.stringify(st));
  await p.screenshot({ path: '/home/user/build/frag/play_reveal.png' });
  await p.click('#next'); await p.waitForTimeout(300);
  st = await p.evaluate(() => { const s = window.FFGame.state; return { phase: s.phase, round: s.roundNo }; });
  console.log('next', JSON.stringify(st));
  // home page
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(800);
  await p.screenshot({ path: '/home/user/build/frag/home.png', fullPage: true });
  // fusion still works
  await p.goto('http://localhost:8765/games/flag-fusion/index.html'); await p.waitForTimeout(600);
  const ok = await p.evaluate(() => { const E = window.FFEngine, s = window.FFGame.state; return !!(s.round && document.querySelector('#flag svg') && E.PARTS.length === 3); });
  await p.fill('#in-structure', 'fra'); await p.waitForTimeout(100);
  const list = await p.textContent('#list-structure');
  console.log('fusion ok', ok, list.slice(0, 40));
  console.log('errors', errs);
  await b.close();
})();
