import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import YAML from 'yaml';

const dist = path.resolve('dist');
const branch = process.argv[2] || 'main';
const expectedOrigin = branch === 'main'
  ? 'https://freshfit.sk'
  : 'https://staging.freshfit-sk.pages.dev';
const config = YAML.parse(await readFile(path.join(dist, 'admin/config.yml'), 'utf8'));
assert.equal(config.backend.branch, branch);
assert.equal(config.backend.base_url, expectedOrigin);
assert.equal(config.backend.site_domain, new URL(expectedOrigin).hostname);
assert.equal(config.backend.auth_scope, 'repo');
const headers = await readFile(path.join(dist, '_headers'), 'utf8');
assert.match(headers, /\/admin\/\*\s+X-Robots-Tag: noindex/);
const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
if (branch === 'staging') {
  assert.match(headers, /^\/\*\s+X-Robots-Tag: noindex, nofollow/);
  assert.match(robots, /Disallow: \//);
} else {
  assert.match(robots, /Sitemap: https:\/\/freshfit\.sk\/sitemap\.xml/);
}
const tracking = /G-[0-9A-Z]{10}\b|googletagmanager|google-analytics|doubleclick|cloudflareinsights|cdn-cgi\/zaraz|analytics_storage|ad_user_data|cookieBanner|cookieModal/i;
for (const name of await readdir(dist, { recursive: true })) {
  // The vendored CMS serves only /admin.
  if (/^(admin[\\/]|vendor[\\/]decap-cms-)/.test(name)) continue;
  if (!/\.(html|js|css|json|xml|txt|webmanifest)$/.test(name)) continue;
  assert.doesNotMatch(await readFile(path.join(dist, name), 'utf8'), tracking, name);
}

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript',
  '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let resource = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
  if (resource === '/api/albums') resource += '.json';
  if (!path.extname(resource)) resource += '.html';
  const file = path.resolve(dist, '.' + resource);
  try {
    if (!file.startsWith(dist + path.sep)) throw new Error('Invalid path');
    res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'content-type': types['.html'] });
    res.end(await readFile(path.join(dist, '404.html')));
  }
});
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const site = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const motion = await browser.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'no-preference', javaScriptEnabled: false });
  const animated = await motion.newPage();
  await animated.goto(site);
  const start = await animated.locator('.marquee-inner').evaluateAll(strips => strips.map(strip => new DOMMatrix(getComputedStyle(strip).transform).m41));
  await animated.waitForTimeout(350);
  const end = await animated.locator('.marquee-inner').evaluateAll(strips => strips.map(strip => new DOMMatrix(getComputedStyle(strip).transform).m41));
  assert.equal(start.length, 2);
  assert.ok(end[0] < start[0] && end[1] > start[1], 'Both marquee strips scroll in their intended directions');
  await animated.emulateMedia({ reducedMotion: 'reduce' });
  assert.deepEqual(await animated.locator('.marquee-inner').evaluateAll(strips => strips.map(strip => getComputedStyle(strip).animationName)), ['none', 'none']);
  await motion.close();
  console.log(`${branch}: both marquee directions work without JavaScript and respect reduced motion`);
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const external = [];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === site) return route.continue();
      external.push(new URL(route.request().url()).hostname);
      return route.abort();
    });

    for (const [pathname, status] of [['/', 200], ['/galeria', 200], ['/ochrana-udajov', 200], ['/stage2-missing', 404]]) {
      const response = await page.goto(site + pathname);
      assert.equal(response.status(), status, pathname);
      await page.mouse.wheel(0, 100000);
      await page.waitForTimeout(300);
      assert.equal(await page.locator('iframe, #cookieBanner, #cookieModal').count(), 0, pathname);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), pathname);
      assert.ok(await page.locator('a[href*="ochrana-udajov"]').count(), pathname);
    }
    assert.deepEqual(await context.cookies(), []);
    assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);

    await page.goto(site);
    const map = page.getByRole('link', { name: /Google Maps/ });
    assert.equal(new URL(await map.getAttribute('href')).hostname, 'www.google.com');
    assert.match(await page.locator('#contact a[href^="tel:"]').getAttribute('href'), /^tel:\+?\d+$/);
    assert.match(await page.locator('#contact a[href^="mailto:"]').getAttribute('href'), /^mailto:.+@/);
    if (width === 390) {
      const menu = page.locator('#navToggle');
      await menu.click();
      await page.locator('#nav a[href="/galeria"]').click();
    } else {
      await page.locator('#nav a[href="/galeria"]').click();
    }
    await page.waitForURL(/galeria(?:\.html)?$/);

    await context.addCookies([
      { name: '_ga', value: 'old', url: site },
      { name: '_ga_TEST', value: 'old', url: site },
      { name: '_ga_PATH', value: 'old', domain: '127.0.0.1', path: '/galeria' },
      { name: 'functional_test', value: 'keep', url: site },
    ]);
    await page.evaluate(() => {
      localStorage.setItem('ff_cookie_consent', 'old');
      localStorage.setItem('unrelated', 'keep');
      sessionStorage.setItem('unrelated', 'keep');
    });
    await page.goto(site + '/galeria');
    await page.waitForTimeout(8500);
    assert.deepEqual((await context.cookies()).map(cookie => cookie.name), ['functional_test']);
    assert.deepEqual(await page.evaluate(() => [
      localStorage.getItem('ff_cookie_consent'), localStorage.getItem('unrelated'), sessionStorage.getItem('unrelated'),
    ]), [null, 'keep', 'keep']);
    assert.deepEqual(external, [], 'External requests on public pages');
    assert.deepEqual(errors, [], 'Public JavaScript exceptions');

    await page.goto(site + '/admin/');
    await page.getByRole('button', { name: 'Prihlásiť sa cez GitHub' }).waitFor({ timeout: 10000 });
    await context.close();
    console.log(`${branch} ${width}px: 4 public pages, navigation, revisit, cookies/storage, zero external requests, CMS login screen`);
  }
  for (const width of [320, 390, 430, 768, 1024, 1366, 1920, 2560, 3840]) {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(site);
    const hero = page.locator('.hero-bg');
    const background = await hero.evaluate(element => getComputedStyle(element).backgroundImage);
    const image = new URL(background.match(/url\("(.*)"\)/)[1]);
    assert.equal(image.pathname, width <= 900 ? '/images/priestory/5-m.webp' : '/images/priestory/5.webp');
    assert.ok((await context.request.get(image.href)).ok());
    assert.equal(await page.locator('.hero-stat').count(), 4);
    assert.ok(await page.locator('#nav a[href="/galeria"]').isVisible());
    assert.ok(await page.locator('#cms-hero-subtitle').isVisible());
    const plans = JSON.parse(await readFile(path.join(dist, 'data/pricing.json'), 'utf8')).plans;
    assert.equal(await page.locator('[data-price-id]').count(), plans.filter(plan => plan.visible !== false).length);
    await page.locator('#faq summary').first().click();
    assert.ok(await page.locator('#faq details[open] .faq-answer').first().isVisible());
    assert.ok(await page.locator('#contact a[href^="tel:"]').isVisible());
    assert.ok(await page.locator('#contact a[href^="mailto:"]').isVisible());
    assert.ok(await page.locator('#treneri .trener-card').first().isVisible());
    assert.match(await page.locator('#equipment').innerText(), /Hip Thrust/);
    assert.ok(await page.locator('html').evaluate(node => node.scrollWidth <= innerWidth + 2), `Home at ${width}px`);
    await page.locator('#nav a[href="/galeria"]').click();
    const album = page.locator('.album-details').first();
    await album.locator('summary').click();
    assert.ok(await album.locator('a').first().isVisible());
    assert.ok(await page.locator('html').evaluate(node => node.scrollWidth <= innerWidth + 2), `Gallery at ${width}px`);
    await context.close();
    console.log(`${branch} ${width}px without JS: original hero photo, prices, contact, trainers, equipment, FAQ, navigation, album, no horizontal overflow`);
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
