const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, h, name, scheme] of [[1280, 860, 'desk', 'light'], [700, 1100, 'mid', 'dark'], [390, 1400, 'phone', 'light']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.goto('http://localhost:8765/index.html');
    await p.waitForTimeout(1200);
    if (name === 'desk') {
      // play a round: hint then pick answers
      await p.click('.hint[data-part="emblem"]');
      await p.fill('#in-structure', 'fra'); await p.keyboard.press('Enter');
      await p.fill('#in-emblem', 'can'); await p.keyboard.press('Enter');
      await p.screenshot({ path: '/home/user/build/s_typing.png' });
      await p.fill('#in-colors', 'ger'); await p.keyboard.press('Enter');
      await p.waitForTimeout(200);
      await p.click('#lock');
      await p.waitForTimeout(400);
    }
    await p.screenshot({ path: `/home/user/build/s_${name}.png` });
  }
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
