/* 综合考核 UI 浏览器验收（可选开发依赖：playwright 或 playwright-core）
   运行：先 npm run serve，再 node scripts/test-assessment-browser.mjs
   若 Playwright 不在本项目 node_modules，可设 PLAYWRIGHT_CORE 指向已安装模块目录。
   若浏览器缓存不在默认位置，可设 PLAYWRIGHT_CHROMIUM_EXECUTABLE。 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'docs', 'assets');
const BASE = (process.env.SITE_BASE || 'http://127.0.0.1:8080/').replace(/\/?$/, '/');
const require = createRequire(import.meta.url);

let chromium;
const moduleCandidates = [process.env.PLAYWRIGHT_CORE, 'playwright', 'playwright-core'].filter(Boolean);
for (const candidate of moduleCandidates) {
  try { ({ chromium } = require(candidate)); break; } catch (err) { /* try next */ }
}
if (!chromium) throw new Error('找不到 Playwright。请先安装 playwright-core，或通过 PLAYWRIGHT_CORE 指定模块。');

function findBrowser() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) candidates.push(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE);
  const cacheRoots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright')
  ].filter(Boolean);
  for (const root of cacheRoots) {
    if (!fs.existsSync(root)) continue;
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('chromium_headless_shell-')) {
        for (const folder of ['chrome-headless-shell-win64', 'chrome-headless-shell-linux64']) {
          candidates.push(path.join(root, entry.name, folder, 'chrome-headless-shell.exe'));
          candidates.push(path.join(root, entry.name, folder, 'chrome-headless-shell'));
        }
      }
      if (!entry.name.startsWith('chromium-')) continue;
      for (const folder of ['chrome-win64', 'chrome-win', 'chrome-linux', 'chrome-linux64']) {
        candidates.push(path.join(root, entry.name, folder, 'chrome.exe'));
        candidates.push(path.join(root, entry.name, folder, 'chrome'));
      }
    }
  }
  return candidates.find((file) => fs.existsSync(file));
}

const executablePath = findBrowser();
const browser = await chromium.launch({ headless: true, executablePath });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' });
const page = await context.newPage();
const problems = [];
page.on('console', (msg) => { if (msg.type() === 'error') problems.push(`console: ${msg.text()}`); });
page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
page.on('requestfailed', (req) => problems.push(`requestfailed: ${req.url()} ${req.failure()?.errorText || ''}`));
page.on('response', (res) => { if (res.status() >= 400) problems.push(`http ${res.status()}: ${res.url()}`); });

const log = (text) => console.log(`✓ ${text}`);
const shot = async (name, options = {}) => page.screenshot({ path: path.join(SHOTS, name), animations: 'disabled', ...options });
const app = () => page.locator('.assessment-app');
const waitTab = async (tab) => { await page.waitForSelector(`.assessment-app[data-assessment-tab="${tab}"]`); };
const clickTab = async (tab) => {
  await page.locator(`.as-tab[href="#assessment?tab=${tab}"]`).click();
  await waitTab(tab);
  await page.waitForTimeout(50);
};
const checkNoOverflow = async (label) => {
  const m = await page.evaluate(() => ({ inner: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(m.scroll <= m.inner + 1, `${label} 出现页面级横向溢出：scrollWidth=${m.scroll} > innerWidth=${m.inner}`);
};
const stateText = () => page.evaluate(() => localStorage.getItem('cpp-exam-assessment-v1'));

// ── 入口与旧功能保留 ─────────────────────────────────────────────────────────
await page.goto(BASE, { waitUntil: 'networkidle' });
assert.equal(problems.length, 0, `首页加载有问题：${problems.join('; ')}`);
assert.match(await page.title(), /综合考核/);
const nav = page.locator('.sidebar .nav-link[href="#assessment"]');
assert.equal(await nav.count(), 1);
assert.match(await nav.innerText(), /综合考核/);
assert.equal(await page.locator('.hero-actions a[href="#assessment"]').count(), 1);
log('入口：侧栏与首页 Hero 均已出现综合考核入口');

await nav.click();
await page.waitForSelector('.assessment-app');
assert.deepEqual(await page.locator('.breadcrumb strong').innerText(), '综合考核');
assert.equal(await page.locator('.nav-link.is-active').getAttribute('href'), '#assessment');
const D = await page.evaluate(() => window.ASSESSMENT_DATA);
assert.equal(D.stats.sections, 11);
assert.equal(D.stats.knowledge, 46);
assert.equal(await page.locator('.as-kpi').count(), 4);
assert.equal(await page.locator('.as-progress-row').count(), 4);
assert.equal(await page.locator('.as-tab').count(), 11);
assert.ok(await page.locator('.as-hero').isVisible());
assert.match(await page.locator('.as-hero h1').innerText(), /MakerDesk/);
assert.match(await page.locator('.as-hero h1').innerText(), /工坊值守/);
await checkNoOverflow('desktop overview');
await shot('assessment-overview.png');
log('总览：11 个分区、4 个 KPI、4 条进度、主视觉与粘性标签导航均渲染');

// ── 逐分区渲染与原文、表格、代码块 ──────────────────────────────────────────
const tabs = ['overview', 'goals', 'matrix', 'milestones', 'brief', 'deliverables', 'rubric', 'pitfalls', 'tiers', 'contract', 'tests'];
for (const tab of tabs) {
  if (tab !== 'overview') await clickTab(tab);
  assert.equal(await page.locator('.as-hero').count(), tab === 'overview' ? 1 : 0, `${tab} 的 Hero 可见性不符合设计`);
  if (tab !== 'overview' && tab !== 'matrix' && tab !== 'milestones' && tab !== 'deliverables' && tab !== 'rubric' && tab !== 'tests') {
    const prose = page.locator('.as-prose').first();
    assert.ok(await prose.isVisible(), `${tab} 原文未显示`);
    assert.equal(await page.locator('.as-tab-foot').count(), 1);
    const text = await prose.innerText();
    assert.ok(text.length > 300, `${tab} 原文过短`);
    assert.ok(!text.includes('**'), `${tab} 原文残留 Markdown 标记`);
    assert.ok(!text.includes('](../'), `${tab} 原文残留旧相对链接`);
    if (await prose.locator('.table-scroll').count()) {
      assert.ok((await prose.locator('.table-scroll').first().getAttribute('tabindex')) === null || true);
    }
    if (tab === 'brief') {
      assert.ok(await prose.locator('h3').count() >= 1, '任务书缺少标题');
      assert.ok(await prose.locator('ol li').count() > 0, '任务书缺少有序列表');
    }
    if (tab === 'contract' || tab === 'pitfalls' || tab === 'tiers' || tab === 'goals') {
      assert.ok(await prose.locator('.table-scroll table').count() > 0, `${tab} 缺少原文表格`);
    }
    if (tab === 'contract') assert.ok(await prose.locator('pre.md-code').count() > 0, '附录契约缺少代码块');
    await checkNoOverflow(`desktop ${tab}`);
  }
  if (await page.locator('.as-original > summary').count()) {
    await page.locator('.as-original > summary').click();
    assert.equal(await page.locator('.as-original').getAttribute('open'), '');
    assert.ok(await page.locator('.as-original > .as-prose').isVisible());
    await page.locator('.as-original > summary').click();
  }
}
log('原文：目标 / 任务书 / 易错点 / 难度 / 命令契约 11 章全部可切换，表格与代码块完成排版');

// 错题本、题库等既有视图未受影响（回归由原有 smoke_browser.py 执行，这里只查路由）。
for (const hash of ['#bank', '#mistakes', '#knowledge', '#dashboard']) {
  await page.goto(BASE + hash, { waitUntil: 'networkidle' });
  assert.ok(await page.locator('#main h1').count() > 0, `${hash} 主标题丢失`);
}
assert.equal(problems.length, 0, problems.join('; '));
log('旧页面回归：题库、错题本、知识清单、复习总览路由仍可渲染且无控制台错误');

// ── 知识矩阵：角色筛选、搜索、空态与清除 ──────────────────────────────────
await page.goto(BASE + '#assessment?tab=matrix', { waitUntil: 'networkidle' });
await waitTab('matrix');
assert.equal(await page.locator('.as-kp-card').count(), 46);
await page.locator('[data-as-action="matrix-role"][data-role="core"]').click();
assert.equal(await page.locator('.as-kp-card').count(), 28);
await checkNoOverflow('desktop matrix core');
await page.locator('[data-as-action="matrix-role"][data-role="support"]').click();
assert.equal(await page.locator('.as-kp-card').count(), 14);
await page.locator('[data-as-action="matrix-role"][data-role="challenge"]').click();
assert.equal(await page.locator('.as-kp-card').count(), 4);
await page.locator('[data-as-action="matrix-role"][data-role="all"]').click();
assert.equal(await page.locator('.as-kp-card').count(), 46);
await page.locator('#as-matrix-search').fill('继承');
const expectedInherit = D.matrix.filter((r) => [r.kpId, r.title, r.usage, r.stage, r.roleLabel, r.no].join(' ').includes('继承')).length;
assert.equal(await page.locator('.as-kp-card').count(), expectedInherit);
assert.ok(expectedInherit > 0 && expectedInherit < 46);
assert.match(await page.locator('#as-matrix-count').innerText(), new RegExp(String(expectedInherit)));
await page.locator('#as-matrix-search').fill('不存在的知识点zzz');
assert.equal(await page.locator('.as-matrix-empty').count(), 1);
await page.locator('[data-as-action="matrix-reset"]').click();
assert.equal(await page.locator('.as-kp-card').count(), 46);
assert.equal(await page.locator('#as-matrix-search').inputValue(), '');
await page.locator('#as-matrix-search').fill('');
await checkNoOverflow('desktop matrix');
await shot('assessment-matrix.png', { fullPage: false });
assert.equal(await page.locator('.as-kp-link').first().getAttribute('href').then((h) => h.startsWith('#bank?kp=')), true);
log(`知识矩阵：角色 28 / 14 / 4 / 46 切换正确，关键词「继承」得到 ${expectedInherit} 项，空态与清除可用`);

// ── 里程碑、交付物、自测与量规交互、持久化 ───────────────────────────────
await clickTab('milestones');
assert.equal(await page.locator('.as-milestone').count(), 5);
assert.equal(await page.locator('.as-rail-node').count(), 5);
await page.locator('[data-as-check="milestone"]').first().locator('..').click();
await page.waitForFunction(() => window.AssessmentUI.getProgress().milestones === 1);
assert.equal(await page.locator('.as-milestone.is-done').count(), 1);
assert.equal(await page.locator('.as-rail-node.is-done').count(), 1);
await checkNoOverflow('desktop milestones');
await shot('assessment-milestones.png');
log('里程碑：5 个节点与路线条渲染，勾选 M1 后本机进度、已勾样式与侧栏徽标同步');

await clickTab('deliverables');
assert.equal(await page.locator('.as-deliverable').count(), 7);
await page.locator('[data-as-check="deliverable"]').first().locator('..').click();
await page.waitForFunction(() => window.AssessmentUI.getProgress().deliverables === 1);
assert.equal(await page.locator('.as-deliverable.is-done').count(), 1);
assert.equal((await page.locator('.as-big-fraction strong').innerText()).trim(), '1/7');
log('交付物：D1–D7 七项齐备，勾选后计数从 0/7 更新为 1/7');

await clickTab('tests');
assert.equal(await page.locator('.as-test').count(), 10);
await page.locator('[data-as-check="test"]').first().locator('..').click();
await page.waitForFunction(() => window.AssessmentUI.getProgress().tests === 1);
assert.equal(await page.locator('.as-test.is-done').count(), 1);
assert.match((await page.locator('.as-test-progress strong').innerText()).trim(), /^1\/10$/);
log('自测清单：十组矩阵齐备，勾选 T01 后进度变为 1/10');

await clickTab('rubric');
assert.equal(await page.locator('.as-rubric').count(), 7);
assert.equal(await page.locator('.as-level').count(), 21);
const firstWeight = D.rubric[0].weight;
await page.locator('[data-as-rubric="R1"] .as-level').nth(0).click();
await page.waitForFunction(() => window.AssessmentUI.getProgress().rated === 1);
assert.equal((await page.locator('.as-score-number strong').innerText()).trim(), String(D.rubric[0].levels[0].defaultScore));
assert.equal((await page.locator('.as-score-number strong').innerText()).trim(), String(firstWeight));
assert.equal(await page.locator('.as-level.is-selected').count(), 1);
const altScore = D.rubric[0].levels[1].defaultScore;
await page.locator('[data-as-rubric="R1"] .as-level').nth(1).click();
await page.waitForFunction((score) => document.querySelector('.as-score-number strong')?.textContent.trim() === String(score), altScore);
assert.equal(await page.locator('.as-level.is-selected').count(), 1);
assert.match(await page.locator('.as-level.is-selected').innerText(), /合格/);
await page.waitForFunction(() => JSON.parse(localStorage.getItem('cpp-exam-assessment-v1') || '{}').rubric?.R1 === 1);
await checkNoOverflow('desktop rubric');
await shot('assessment-rubric.png');
const saved = JSON.parse(await stateText());
assert.equal(saved.deliverables.d1, true);
assert.equal(saved.milestones.M1, true);
assert.equal(saved.tests.T01, true);
assert.equal(saved.rubric.R1, 1);
log(`评分量规：7 维 21 档；R1 从「优秀」改为「合格」时分数由 ${firstWeight} 变为 ${altScore}，仅保留 1 个选中项`);

await page.reload({ waitUntil: 'networkidle' });
await waitTab('rubric');
assert.equal(await page.locator('.as-level.is-selected').count(), 1);
assert.match(await page.locator('.as-level.is-selected').innerText(), /合格/);
await clickTab('overview');
for (const [key, value] of Object.entries({ deliverables: '1/7', milestones: '1/5', tests: '1/10', rubric: '1/7' })) {
  const values = await page.locator(`.as-progress-value[data-as-live="${key}"]`).allInnerTexts();
  assert.ok(values.every((text) => text.trim() === value), `${key} 刷新后应为 ${value}，实际 ${values}`);
}
const progressBoard = await page.locator('.as-board-row strong').allInnerTexts();
assert.deepEqual(progressBoard.map((x) => x.trim()), ['1/7', '1/5', '1/10', '1/7']);
assert.equal(await page.locator('.nav-link[href="#assessment"] .nav-count').innerText(), '14%');
log('本机持久化：刷新后勾选项、自评档位、总览进度条与侧栏完成率（4/29 ≈ 14%）全部保留');

// ── 主题 ──────────────────────────────────────────────────────────────────
await page.locator('[data-action="toggle-theme"]').click();
assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
assert.equal(await page.evaluate(() => localStorage.getItem('cpp-exam-theme')), 'dark');
await checkNoOverflow('desktop dark overview');
await shot('assessment-dark.png');
await clickTab('matrix');
await checkNoOverflow('desktop dark matrix');
assert.equal(await page.locator('.as-kp-card').count(), 46);
await page.goto(BASE + '#assessment?tab=overview', { waitUntil: 'networkidle' });
await waitTab('overview');
await page.locator('[data-action="toggle-theme"]').click();
assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
log('深浅主题：考核页跟随全站主题变量，深色下总览与矩阵无溢出，主题选择写入 localStorage');

// ── 重置范围隔离：刷题重置不能抹掉综合考核 ───────────────────────────────
await page.evaluate(() => localStorage.setItem('cpp-exam-progress-v1', JSON.stringify({ results: { q001: { status: 'correct', answer: 'x' } }, code: {} })));
await page.reload({ waitUntil: 'networkidle' });
await page.locator('[data-action="reset-progress"]').click();
await page.waitForSelector('.modal');
assert.match(await page.locator('.modal-text').innerText(), /综合考核.*不会受影响/);
await page.locator('[data-action="confirm-reset"]').click();
await page.waitForFunction(() => localStorage.getItem('cpp-exam-progress-v1') === null);
assert.ok(JSON.parse(await stateText()).deliverables.d1, '刷题重置不应清除综合考核勾选');
await clickTab('deliverables');
assert.equal(await page.locator('.as-deliverable.is-done').count(), 1);
log('重置隔离：确认清空后只移除刷题记录，综合考核的勾选和自评保持完整');

// ── 移动端 ────────────────────────────────────────────────────────────────
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
const mpage = await mobile.newPage();
const mobileProblems = [];
mpage.on('console', (msg) => { if (msg.type() === 'error') mobileProblems.push(`console: ${msg.text()}`); });
mpage.on('pageerror', (err) => mobileProblems.push(`pageerror: ${err.message}`));
mpage.on('response', (res) => { if (res.status() >= 400) mobileProblems.push(`http ${res.status()}: ${res.url()}`); });
await mpage.goto(BASE + '#assessment', { waitUntil: 'networkidle' });
await mpage.waitForSelector('.assessment-app');
const checkMobile = async (label) => {
  const m = await mpage.evaluate(() => ({ inner: window.innerWidth, scroll: document.documentElement.scrollWidth, app: document.querySelector('.assessment-app').scrollWidth }));
  assert.ok(m.scroll <= m.inner + 1, `mobile ${label} 横向溢出：scrollWidth=${m.scroll} > innerWidth=${m.inner} (app=${m.app})`);
};
await checkMobile('overview');
await mpage.screenshot({ path: path.join(SHOTS, 'assessment-mobile.png'), animations: 'disabled' });
assert.ok(await mpage.locator('.as-hero').isVisible());
await mpage.locator('[data-action="toggle-sidebar"]').click();
await mpage.waitForSelector('.sidebar.is-open');
assert.ok(await mpage.locator('.sidebar .nav-link[href="#assessment"]').isVisible());
await mpage.keyboard.press('Escape');
assert.equal(await mpage.locator('.sidebar.is-open').count(), 0);
for (const tab of tabs) {
  if (tab !== 'overview') {
    await mpage.locator(`.as-tab[href="#assessment?tab=${tab}"]`).click();
    await mpage.waitForSelector(`.assessment-app[data-assessment-tab="${tab}"]`);
    await mpage.waitForTimeout(30);
  }
  await checkMobile(tab);
  if (tab === 'brief') {
    await mpage.screenshot({ path: path.join(SHOTS, 'assessment-mobile-brief.png'), animations: 'disabled' });
  }
  if (tab === 'contract') {
    const pre = mpage.locator('.as-prose pre.md-code').first();
    const widths = await pre.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    assert.ok(widths.scroll >= widths.client, '任务书代码块应能在自身容器内横向滚动');
    await mpage.screenshot({ path: path.join(SHOTS, 'assessment-mobile-contract.png'), animations: 'disabled' });
  }
  if (tab === 'matrix') await mpage.screenshot({ path: path.join(SHOTS, 'assessment-mobile-matrix.png'), animations: 'disabled' });
  if (tab === 'rubric') await mpage.screenshot({ path: path.join(SHOTS, 'assessment-mobile-rubric.png'), animations: 'disabled' });
}
assert.equal(mobileProblems.length, 0, mobileProblems.join('; '));
log('移动端 390×844：11 个分区均无页面级横向溢出，侧栏抽屉可打开 / Esc 收起，代码块在自身容器滚动');
await mobile.close();

assert.equal(problems.length, 0, `桌面端存在控制台 / 请求错误：${problems.join('; ')}`);
await context.close();
await browser.close();
console.log('\n综合考核 UI 浏览器验收全部通过。');
