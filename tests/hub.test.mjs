import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { before, test } from 'node:test';
import { JSDOM } from 'jsdom';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist-hub');
const origin = 'https://yiage.vip';
let projects;
let homepage;

before(async () => {
  execFileSync(process.execPath, ['tools/build-hub.mjs'], { cwd: root, stdio: 'pipe' });
  projects = JSON.parse(await fs.readFile(path.join(root, 'portal/projects.json'), 'utf8'));
  homepage = await fs.readFile(path.join(output, 'index.html'), 'utf8');
});

async function assertPublishedReference(reference, pagePath) {
  if (reference.startsWith('#') || reference.startsWith('data:') || reference.startsWith('blob:')) return;
  const url = new URL(reference, origin + pagePath);
  assert.equal(url.origin, origin, `Runtime asset must be local: ${reference}`);
  const relative = decodeURIComponent(url.pathname).replace(/^\//, '');
  let file = path.resolve(output, relative);
  assert.ok(file.startsWith(output + path.sep), `Asset escaped publish directory: ${reference}`);
  const info = await fs.stat(file);
  if (info.isDirectory()) file = path.join(file, 'index.html');
  assert.ok((await fs.stat(file)).isFile(), `Missing project asset: ${url.pathname}`);
}

test('every homepage project opens a complete independent local page without publishing server files', async () => {
  const page = new JSDOM(homepage, { url: origin });
  const cards = [...page.window.document.querySelectorAll('[data-project-id]')];
  assert.equal(cards.length, projects.length);
  assert.ok(projects.some(({ path: url }) => url === '/rehearsal/'));
  assert.ok(projects.some(({ path: url }) => url === '/inmo/'));
  assert.equal(page.window.document.querySelector('#scene'), null);

  for (const project of projects) {
    const card = cards.find((node) => node.dataset.projectId === project.id);
    assert.ok(card, `Missing project card: ${project.id}`);
    assert.equal(card.querySelector('a').getAttribute('href'), project.path);
    await assertPublishedReference(project.path, '/');
    await assertPublishedReference(project.image, '/');

    const html = await fs.readFile(path.join(output, project.path, 'index.html'), 'utf8');
    const document = new JSDOM(html, { url: origin + project.path }).window.document;
    assert.ok([...document.querySelectorAll('a')].some((link) => link.getAttribute('href') === '/'),
      `Project needs a route back home: ${project.id}`);
    for (const element of document.querySelectorAll('script[src], link[rel="stylesheet"][href], audio[src], img[src]')) {
      await assertPublishedReference(element.getAttribute('src') ?? element.getAttribute('href'), project.path);
    }
    assert.equal(document.querySelector('[onclick]'), null, 'Published pages must work with the script policy.');
  }

  const files = await fs.readdir(output, { recursive: true });
  assert.ok(files.every((file) => !/(^|[/\\])(?:netlify|node_modules|\.git|\.codex-tmp|inmo-ad|nimo-ad)([/\\]|$)/.test(file)));
  assert.ok(files.every((file) => !/(?:admin-verifier|admin-key|\.env)(?:[.\/\\]|$)/.test(file)));
  page.window.close();
});

test('project filters and search keep the project navigation usable', async () => {
  const page = new JSDOM(homepage, { url: origin, runScripts: 'outside-only' });
  const { window } = page;
  const { document } = window;
  window.eval(await fs.readFile(path.join(output, 'portal-assets/app.js'), 'utf8'));
  const visible = () => [...document.querySelectorAll('[data-project-id]')].filter((node) => !node.hidden);

  document.querySelector('[data-filter="game"]').click();
  assert.ok(visible().length > 0);
  assert.ok(visible().every((node) => node.dataset.category === 'game'));
  document.querySelector('[data-filter="all"]').click();
  const search = document.querySelector('#project-search');
  search.value = 'ＩＮＭＯ';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  // The INMO cards, including the tournament, match normalized search.
  assert.deepEqual(visible().map((node) => node.dataset.projectId), ['inmo', 'downloads', 'team-arena-ten']);
  search.value = '汉口';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual(visible().map((node) => node.dataset.projectId), ['hankou-1988']);
  search.value = '不存在的项目名称';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(document.querySelector('#empty-state').hidden, false);
  document.querySelector('#reset-filters').click();
  assert.equal(visible().length, projects.length);
  assert.equal(document.querySelector('#empty-state').hidden, true);
  window.close();
});

test('the Hankou page keeps nested modules, games and sound local to its route', async () => {
  const projectPath = '/hankou-1988/';
  const root = path.join(output, 'hankou-1988');
  const document = new JSDOM(await fs.readFile(path.join(root, 'index.html'), 'utf8')).window.document;
  for (const id of ['courtyardTour', 'marbleCanvas', 'viewpoint', 'winterTour', 'busTour88', 'activityStart8', 'snowTour8', 'replayOpening9', 'newGame11', 'chooseSave11']) {
    assert.ok(document.getElementById(id), `Missing gameplay control: ${id}`);
  }
  const files = await fs.readdir(root, { recursive: true });
  for (const file of files.filter((name) => name.endsWith('.js') && !name.startsWith('vendor/'))) {
    const source = await fs.readFile(path.join(root, file), 'utf8');
    for (const match of source.matchAll(/(?:\bfrom\s*|new Audio\(\s*)['"](\.\/[^'"]+)['"]/g)) {
      if (!match[1].endsWith('/')) await assertPublishedReference(match[1], projectPath + file);
    }
  }
  for (const module of ['city88.js','race7.js','ride7.js','alley7.js','repair7.js','life7.js','streetguide8.js','snowfight8.js','tape8.js','ui8.js','ui8.css','ui8-icons.svg','ui8-frame.svg','bikespeed11.js','bikespeed11.css','zoom11.js','street-audio12.js','saves11.js','saves11.css']) {
    await assertPublishedReference('./' + module, projectPath);
  }
  const art = await fs.readdir(path.join(root,'art9'));
  assert.equal(art.filter(name=>name.endsWith('.webp')).length,33);
  for(const f of ['hero.webp','hero-avatar.webp','mother-worried.webp','radio.webp']) {
    await assertPublishedReference('./art9/'+f,projectPath);
  }
  await assertPublishedReference('./audio/hankou-theme.mp3', projectPath);
  const voice = JSON.parse(await fs.readFile(path.join(root, 'audio/index.json'), 'utf8'));
  assert.equal(voice.length, 8);
  for (const slug of voice) await assertPublishedReference(`./audio/${slug}.mp3`, projectPath);
});

test('the AR arena publishes only its local game and all render/input modules', async () => {
  const route = '/team-arena-ten/';
  await assertPublishedReference('./icon.svg', route);
  await assertPublishedReference('./nameplates.css', route);
  for (const art of ['office-cup', 'future-prize', 'sidearm', 'scatter', 'stream', 'field', 'precision']) {
    await assertPublishedReference('./art/' + art + '.webp', route);
  }

  const modules = ['game.js', 'world.js', 'combat.js', 'input.js', 'ui.js', 'fx.js', 'bubbles.js', 'loot.js', 'buffs.js', 'paintfeel.js', 'nameplates.js', 'haptics.js', 'soundtrack.js'];
  for (const file of modules) {
    await assertPublishedReference('./' + file, route);
    const source = await fs.readFile(path.join(output, 'team-arena-ten', file), 'utf8');
    for (const m of source.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)) {
      if (!m[1].startsWith('.')) continue;
      await assertPublishedReference(m[1], route + file);
    }
  }
  await assertPublishedReference('./vendor/three.module.js', route);
  await assertPublishedReference('./vendor/THREE-LICENSE.txt', route);
  const html = await fs.readFile(path.join(output, 'team-arena-ten/index.html'), 'utf8');
  assert.match(html, /<title>INMO Future 眼镜争夺战/);
  assert.doesNotMatch(html, /chatgpt\.site|signin-with-chatgpt/);
  assert.ok(!(await fs.readdir(path.join(output, 'team-arena-ten'))).some(name => /^(?:qa|test|check|\.openai)/.test(name)));
});

test('the Shuihu game publishes its /shuihu/ build with local assets, home route and CSP', async () => {
  const route = '/shuihu/';
  const projectRoot = path.join(output, 'shuihu');
  const html = await fs.readFile(path.join(projectRoot, 'index.html'), 'utf8');
  assert.match(html, /<title>星宿避难所：灾厄纹章<\/title>/);
  assert.match(html, /src="\/shuihu\/assets\/index-[A-Za-z0-9_-]+\.js"/);
  assert.match(html, /href="\/shuihu\/assets\/index-[A-Za-z0-9_-]+\.css"/);
  assert.match(html, /<link rel="icon" type="image\/x-icon" href="\/shuihu\/assets\/favicon-[A-Za-z0-9_-]+\.ico"/);

  const document = new JSDOM(html, { url: origin + route }).window.document;
  const home = [...document.querySelectorAll('a')].find((link) => link.getAttribute('href') === '/');
  assert.ok(home, 'Shuihu needs a route back home');
  assert.ok(home.classList.contains('shuihu-home-link'), 'Shuihu home link must use the title-screen placement');
  for (const element of document.querySelectorAll('script[src], link[rel="stylesheet"][href]')) {
    await assertPublishedReference(element.getAttribute('src') ?? element.getAttribute('href'), route);
  }
  await assertPublishedReference(document.querySelector('link[rel="icon"]').getAttribute('href'), route);
  assert.equal(document.querySelector('[onclick]'), null);

  const scripts = [...document.querySelectorAll('script[src]')].map((node) => node.getAttribute('src'));
  const entry = await fs.readFile(path.join(output, 'shuihu', scripts[0].replace('/shuihu/', '')), 'utf8');
  assert.match(entry, /\/shuihu\/assets\//, 'Script chunks must stay under the /shuihu/ base');
  assert.doesNotMatch(entry, /(?<![\w-])\/assets\//, 'No root-absolute /assets/ URLs may leak into the subpath build');
  const styles = [...document.querySelectorAll('link[rel="stylesheet"][href]')].map((node) => node.getAttribute('href'));
  assert.match(styles[0], /\/shuihu\/assets\//);
  const css = await fs.readFile(path.join(output, 'shuihu', styles[0].replace('/shuihu/', '')), 'utf8');
  for (const font of css.matchAll(/url\((\/shuihu\/assets\/[^)]+\.woff2)\)/g)) {
    await assertPublishedReference(font[1], route);
  }
  assert.ok((await fs.stat(path.join(projectRoot, 'favicon.ico'))).isFile());
  assert.ok((await fs.stat(path.join(projectRoot, 'art', 'cover_1440x960.webp'))).isFile());

  const netlifyToml = await fs.readFile(path.join(root, 'netlify.toml'), 'utf8');
  const section = netlifyToml.split('for = "/shuihu/*"')[1];
  assert.ok(section, 'Shuihu needs its own CSP header section');
  assert.match(section, /Content-Security-Policy = "[^"]*script-src 'self'/);
  assert.match(section, /style-src 'self' 'unsafe-inline'/);
  assert.match(section, /img-src 'self' data: blob:/);
  assert.match(section, /font-src 'self'/);
  assert.match(section, /object-src 'none'/);
});
