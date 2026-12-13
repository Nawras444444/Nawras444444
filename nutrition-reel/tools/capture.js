// Render index.html frame by frame. Usage: node capture.js <outDir> [from] [to] [workers]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [out = 'frames', from = '0', to = '1050', workers = '3'] = process.argv.slice(2);
const FPS = 30, url = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1' + (process.env.HANDLE ? '&handle=' + encodeURIComponent(process.env.HANDLE) : '');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const a = +from, b = +to, W = +workers, per = Math.ceil((b - a) / W);
  await Promise.all(Array.from({ length: W }, async (_, w) => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.goto(url); await page.evaluate(() => window.ready);
    for (let f = a + w * per; f < Math.min(b, a + (w + 1) * per); f++) {
      await page.evaluate(t => window.render(t), f / FPS);
      await page.screenshot({ path: path.join(out, String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    }
  }));
  await browser.close();
})();
