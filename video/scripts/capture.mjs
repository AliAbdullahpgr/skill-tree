// Captures the real SkillWeave board for the demo video.
// Serves the app's static export (../out), drives it with Playwright at 1920×1080 (2× pixels),
// and writes public/shots/<name>.png plus public/shots/shots.json with focus rectangles in CSS px.
// Run `npm run build` in the app first. Set CHROMIUM_PATH if Playwright's default browser is missing.
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const appOut = resolve(here, '../../out');
const shotsDir = resolve(here, '../public/shots');
const port = 3097;
const base = `http://127.0.0.1:${port}`;

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, base).pathname);
  if (path.endsWith('/')) path += 'index.html';
  for (const candidate of [path, `${path}.html`]) {
    try { const file = join(appOut, candidate); if ((await stat(file)).isFile()) { res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }); return res.end(await readFile(file)); } } catch {}
  }
  res.writeHead(404); res.end(await readFile(join(appOut, '404.html')));
}).listen(port);

// A realistic mid-level frontend developer: strong web basics, some backend, little ops.
const levels = {
  html: 4, css: 4, javascript: 4, typescript: 2, react: 3, nodejs: 2, express: 2, sql: 2, postgres: 1, git: 3,
  linux: 1, http: 3, rest: 2, accessibility: 2, responsive: 3, flexbox: 4, 'css-grid': 3, dom: 3, 'async-js': 3,
  'react-hooks': 3, 'semantic-html': 3, 'state-management': 2, 'testing-basics': 2, 'unit-testing': 1,
  logic: 3, communication: 3, structures: 2, algorithms: 2, python: 1, networks: 1,
};
const day = 864e5, now = Date.now();
const history = [
  ['React Hooks', 2, 3, .2], ['TypeScript', 1, 2, 1], ['Unit Testing', 0, 1, 2], ['CSS Grid', 2, 3, 4],
  ['REST APIs', 1, 2, 6], ['Accessibility', 1, 2, 9], ['React', 2, 3, 12],
].map(([name, from, to, ago]) => ({ name: name === 'Accessibility' ? 'Web Accessibility' : name, from, to, at: new Date(now - ago * day).toISOString() }));
const save = { version: 2, ratingScale: 5, levels, history, theme: 'obsidian', sample: false, goalId: '', sound: false };

const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await context.addInitScript(value => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('skillweave-progress-v2', value); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(save));
await mkdir(shotsDir, { recursive: true });
const shots = {};

async function open() {
  const page = await context.newPage();
  page.on('pageerror', error => { throw error; });
  await page.goto(base);
  await page.waitForSelector('.react-flow__node');
  await page.waitForTimeout(900);
  return page;
}
const settle = page => page.waitForTimeout(700);
async function rect(page, selector) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`No box for ${selector}`);
  return { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) };
}
// Saves a screenshot and the rectangles the video will focus on.
async function shot(page, name, focus = {}) {
  await page.mouse.move(1919, 540); // park the pointer so no hover tooltip shows
  await settle(page);
  await page.screenshot({ path: join(shotsDir, `${name}.png`) });
  const rects = {};
  for (const [key, selector] of Object.entries(focus)) rects[key] = await rect(page, selector);
  shots[name] = rects;
  console.log(`shot ${name}`, Object.keys(rects).join(', '));
}
async function nodeRect(page, id) { return rect(page, `.react-flow__node[data-id="${id}"]`); }
async function search(page, text) {
  await page.keyboard.press('Escape');
  await page.getByRole('textbox', { name: 'Find a skill' }).fill(text);
  await page.waitForTimeout(300);
}
async function openSkill(page, text, name) {
  await search(page, text);
  await page.locator('.search-results button').filter({ hasText: name }).first().click();
  await page.locator('.inspector').waitFor();
  await page.waitForTimeout(900);
}

// 1 · Hook and board: landing on the Frontend branch, the full atlas, then panning to Backend.
{
  const page = await open();
  await shot(page, 'landing', { realm: '.realm-trigger', header: '.progress-summary' });
  shots.landing.nodes = { react: await nodeRect(page, 'react'), html: await nodeRect(page, 'html') };
  await page.getByRole('button', { name: 'View entire atlas' }).click();
  await page.waitForTimeout(1200);
  await shot(page, 'atlas', { frontend: '.constellation-label:has-text("Frontend")', backend: '.constellation-label:has-text("Backend")', board: '.react-flow' });
  // Pan the way a user would: drag from the Backend side of the board toward the left.
  await page.getByRole('button', { name: 'Choose realm or branch' }).click();
  await page.locator('.branch-shortcuts').getByRole('button', { name: 'Frontend', exact: true }).click();
  await page.waitForTimeout(1300);
  const board = await page.locator('.react-flow').boundingBox();
  await page.mouse.move(board.x + board.width * .82, board.y + board.height * .5);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(board.x + board.width * (.82 - .6 * i / 20), board.y + board.height * .5);
  await page.mouse.up();
  await page.waitForTimeout(1200);
  await shot(page, 'backend', { realm: '.realm-trigger' });
  await page.close();
}

// 2 · Rating: open Next.js (unlocked, unrated) and fill the stars one by one.
{
  const page = await open();
  await openSkill(page, 'next', 'Next.js');
  await shot(page, 'rate-0', { card: '.inspector', stars: '.proficiency-editor', saved: '.save-status' });
  for (const star of [1, 2, 3]) {
    await page.getByRole('radio', { name: new RegExp(`^${star} stars? ·`) }).click();
    await page.waitForTimeout(400);
    await shot(page, `rate-${star}`, { card: '.inspector', stars: '.proficiency-editor', saved: '.save-status', toast: '.toast' });
  }
  await page.close();
}

// 3 · Locked skill: the reason, the path on the board, "I already know", and the unlock moment.
{
  const page = await open();
  await openSkill(page, 'kubern', 'Kubernetes');
  await shot(page, 'locked-card', { card: '.inspector', note: '.locked-note', prereq: '.unlock-requirements' });
  await page.getByRole('button', { name: 'Focus path on board' }).click();
  await page.waitForTimeout(1300);
  await shot(page, 'locked-path', { pill: '.path-control' });
  shots['locked-path'].nodes = { linux: await nodeRect(page, 'linux'), containers: await nodeRect(page, 'containers'), kubernetes: await nodeRect(page, 'kubernetes') };
  await page.getByRole('button', { name: 'Back to Kubernetes card' }).click();
  await page.locator('.inspector').waitFor();
  await page.getByRole('button', { name: 'I already know Kubernetes' }).click();
  await shot(page, 'locked-know', { note: '.locked-note' });
  await page.close();
}
{
  // Following the path: rate Linux, then Container Fundamentals, which unlocks Kubernetes.
  const page = await open();
  await openSkill(page, 'kubern', 'Kubernetes');
  await page.locator('.dependency-guide li button').filter({ hasText: 'Linux' }).click();
  await page.getByRole('radio', { name: /^2 stars ·/ }).click();
  await page.waitForTimeout(500);
  await page.locator('.dependency-guide li button').filter({ hasText: 'Container Fundamentals' }).click();
  await page.getByRole('radio', { name: /^2 stars ·/ }).click();
  await page.locator('.cinematic').waitFor();
  await shot(page, 'unlock', { content: '.cinematic-content' });
  await page.close();
}

// 4 · Search, library and history.
{
  const page = await open();
  await page.keyboard.press('/');
  await page.keyboard.type('kub', { delay: 60 });
  await page.waitForTimeout(400);
  await shot(page, 'search', { search: '.search-wrap', results: '.search-results' });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Skills', exact: true }).click();
  await page.locator('.library-overlay').waitFor();
  await shot(page, 'library', { panel: '.library-overlay', heading: '.codex-branch h3', grid: '.codex-grid' });
  await page.locator('.library-overlay').getByRole('button', { name: 'Return to skill board' }).click();
  await page.getByRole('button', { name: 'History', exact: true }).click();
  await page.locator('.chronicle-list').waitFor();
  await shot(page, 'history', { panel: '.library-overlay', list: '.chronicle-list' });
  await page.close();
}

// 5 · Learning links in a skill card.
{
  const page = await open();
  await openSkill(page, 'react', 'React');
  await page.locator('.roadmap-section h3').scrollIntoViewIfNeeded();
  await page.locator('.inspector-body').evaluate(body => { const heading = body.querySelector('.roadmap-section h3'); body.scrollTo({ top: heading.offsetTop - 24 }); });
  await shot(page, 'learn', { card: '.inspector', links: '.roadmap-links', section: '.roadmap-section' });
  await page.close();
}

await writeFile(join(shotsDir, 'shots.json'), JSON.stringify(shots, null, 1));
await copyFile(resolve(here, '../../public/brand/skillweave-logo.webp'), resolve(here, '../public/logo.webp'));
await browser.close();
server.close();
console.log(`Captured ${Object.keys(shots).length} shots into ${shotsDir}`);
