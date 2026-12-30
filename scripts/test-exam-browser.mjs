/* 在线考核 UI 浏览器验收（可选开发依赖：playwright 或 playwright-core）。
   运行：先 npm run serve，再 node scripts/test-exam-browser.mjs
   若 Playwright 不在本项目 node_modules，可设 PLAYWRIGHT_CORE 指向已安装模块目录。
   若浏览器缓存不在默认位置，可设 PLAYWRIGHT_CHROMIUM_EXECUTABLE。
   可用 SITE_BASE 指向线上地址；截图写入 docs/assets/exam-*.png。 */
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
for (const candidate of [process.env.PLAYWRIGHT_CORE, 'playwright', 'playwright-core'].filter(Boolean)) {
  try { ({ chromium } = require(candidate)); break; } catch (err) { /* try next */ }
}
if (!chromium) throw new Error('找不到 Playwright。请先安装 playwright-core，或通过 PLAYWRIGHT_CORE 指定模块。');

function findBrowser() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE) candidates.push(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE);
  for (const root of [process.env.PLAYWRIGHT_BROWSERS_PATH, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright'), path.join(os.homedir(), '.cache', 'ms-playwright')].filter(Boolean)) {
    if (!fs.existsSync(root)) continue;
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('chromium_headless_shell-')) {
        candidates.push(path.join(root, entry.name, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'));
        candidates.push(path.join(root, entry.name, 'chrome-headless-shell-linux64', 'chrome-headless-shell'));
      }
      if (!entry.name.startsWith('chromium-')) continue;
      candidates.push(path.join(root, entry.name, 'chrome-win64', 'chrome.exe'), path.join(root, entry.name, 'chrome-linux', 'chrome'));
      candidates.push(path.join(root, entry.name, 'chrome-win', 'chrome.exe'), path.join(root, entry.name, 'chrome-linux64', 'chrome'));
    }
  }
  return candidates.find((file) => fs.existsSync(file));
}

const browser = await chromium.launch({ headless: true, executablePath: findBrowser() });
const problems = [];
const watch = (page, label) => {
  page.on('console', (msg) => { if (msg.type() === 'error') problems.push(`[${label}] console: ${msg.text()}`); });
  page.on('pageerror', (err) => problems.push(`[${label}] pageerror: ${err.message}`));
  page.on('requestfailed', (req) => problems.push(`[${label}] requestfailed: ${req.url()} ${req.failure()?.errorText || ''}`));
  page.on('response', (res) => { if (res.status() >= 400) problems.push(`[${label}] http ${res.status()}: ${res.url()}`); });
};
const log = (text) => console.log(`✓ ${text}`);
const noOverflow = async (page, label) => {
  const m = await page.evaluate(() => ({ inner: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(m.scroll <= m.inner + 1, `${label} 页面级横向溢出：scrollWidth=${m.scroll} > innerWidth=${m.inner}`);
};
const goCurrent = async (page, id) => {
  await page.locator(`.ax-sheet-btn[data-id="${id}"]`).click();
  await page.waitForFunction((qid) => document.querySelector('.ax-sheet-btn.is-current')?.getAttribute('data-id') === qid, id);
};
const selfTest = async (page, code, expectedStatus) => {
  await page.locator('.ax-code-textarea').fill(code);
  await page.locator('[data-ax-action="run-samples"]').click();
  await page.waitForSelector('.ax-selftest:not(.is-running) .ax-verdict, .ax-selftest.is-error', { timeout: 15000 });
  const verdicts = await page.locator('.ax-selftest .ax-verdict').allInnerTexts();
  assert.ok(verdicts.length > 0, '公开样例自测没有得到判定');
  for (const verdict of verdicts) assert.ok(verdict.includes(expectedStatus), `期望 ${expectedStatus}，实际 ${verdict}`);
  return verdicts;
};
const answerCorrectly = async (page, q) => {
  const area = page.locator('.ax-answer-area');
  if (q.type === 'fill') {
    for (let i = 0; i < q.blanks.length; i++) await area.locator(`[data-ax-blank="${i}"]`).fill(q.blanks[i].answers[0]);
  } else if (q.type === 'single') {
    await area.locator(`.ax-option[data-value="${q.answer[0]}"]`).click();
  } else if (q.type === 'multi') {
    for (const answer of q.answer) await area.locator(`.ax-option[data-value="${answer}"]`).click();
  } else {
    await area.locator('.ax-code-textarea').fill(q.reference);
  }
};

try {
  // ── 1. Desktop: entry, landing, theme, full correct attempt ─────────────────
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN', reducedMotion: 'reduce' });
  const page = await context.newPage();
  watch(page, 'desktop');
  await page.goto(`${BASE}#assessment?tab=overview`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.assessment-app .as-exam-entry');
  assert.match(await page.locator('.as-exam-entry').innerText(), /把方案，变成一场可判分的自测/);
  assert.match(await page.locator('.as-exam-entry').innerText(), /25 道题 · 100 分 · 90 分钟/);
  await noOverflow(page, '综合考核总览（含在线入口）');
  await page.screenshot({ path: path.join(SHOTS, 'assessment-exam-entry.png'), animations: 'disabled' });
  log('综合考核总览已出现“在线模拟考核”入口与状态摘要');

  await page.locator('.as-exam-entry a[href="#assessment?tab=exam"]').click();
  await page.waitForSelector('.ax-landing');
  assert.equal(await page.locator('.ax-blue-list li').count(), 5);
  assert.match(await page.locator('.ax-landing').innerText(), /填空 8 · 单选 9 · 多选 5 · 代码 3/);
  assert.equal(await page.locator('.ax-landing').getByText('可运行编程题').count() >= 1, true);
  assert.match(await page.locator('.ax-rule-tech').innerText(), /JSCPP/);
  assert.equal((await page.locator('.ax-rule-tech').innerText()).includes('`'), false, '规则文案不应露出原始反引号');
  await page.evaluate(() => window.scrollTo(0, 0));
  await noOverflow(page, '在线考核首页 1440');
  await page.screenshot({ path: path.join(SHOTS, 'exam-landing.png'), animations: 'disabled' });
  log('在线考核首页：5 个模块、25 题蓝图、JSCPP 说明与启动入口可见');

  await page.locator('.theme-btn').click();
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'dark');
  await page.waitForTimeout(120);
  await noOverflow(page, '在线考核首页 深色 1440');
  await page.screenshot({ path: path.join(SHOTS, 'exam-landing-dark.png'), animations: 'disabled' });
  await page.locator('.theme-btn').click();
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light');
  log('深浅主题切换正常，首页深色截图已保存');

  const qs = await page.evaluate(() => window.EXAM_DATA.sections.flatMap((s) => s.questions));
  assert.equal(qs.length, 25);
  assert.equal(qs.filter((q) => q.type === 'code').length, 3);
  const byId = new Map(qs.map((q) => [q.id, q]));
  await page.locator('.ax-hero [data-ax-action="start"]').click();
  await page.waitForSelector('.ax-running');
  assert.equal(await page.locator('.ax-sheet-btn').count(), 25);
  assert.match(await page.locator('[data-ax-countdown]').innerText(), /^(89|90):\d\d$/);
  await noOverflow(page, '第一题（填空）1440');
  await page.screenshot({ path: path.join(SHOTS, 'exam-running-fill.png'), animations: 'disabled' });
  log('开始考核：倒计时启动、25 个答题卡按钮就绪');

  // First three objective questions, then reload to prove local persistence.
  for (const q of qs.slice(0, 3)) {
    await goCurrent(page, q.id);
    await answerCorrectly(page, q);
  }
  await page.waitForTimeout(520);
  assert.match(await page.locator('.ax-sheet-panel [data-ax-answered]').innerText(), /^3 \/ 25$/);
  assert.match(await page.locator('[data-ax-saved]').innerText(), /已自动保存/);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ax-running');
  assert.equal(await page.locator('.ax-sheet-btn.is-answered').count(), 3, '刷新后应恢复 3 道已答题');
  assert.equal(await page.locator('.ax-sheet-btn.is-current').getAttribute('data-id'), 'a03', '刷新后应恢复当前题');
  assert.equal(await page.locator('[data-ax-blank="0"]').inputValue(), '00001111', '刷新后填空值应恢复');
  const storedClock = await page.locator('[data-ax-countdown]').innerText();
  assert.match(storedClock, /^(8[0-9]|90):\d\d$/);
  log('进度自动保存：答完前三题刷新后仍在原题，倒计时未重置');

  // Complete the objective part, including multi-select and all blanks.
  for (const q of qs.slice(3, 22)) {
    await goCurrent(page, q.id);
    await answerCorrectly(page, q);
  }
  assert.equal(await page.locator('.ax-sheet-btn.is-answered').count(), 22);
  log('22 道客观题均已作答：填空、单选、多选交互正常');

  // Programming part: public sample AC, then WA / CE / TLE / RE modes, then restore reference.
  for (const id of ['e01', 'e02']) {
    await goCurrent(page, id);
    await answerCorrectly(page, byId.get(id));
  }
  const e03 = byId.get('e03');
  await goCurrent(page, e03.id);
  await page.locator('.ax-code-textarea').scrollIntoViewIfNeeded();
  await noOverflow(page, '编程题 1440');
  await page.screenshot({ path: path.join(SHOTS, 'exam-running-code.png'), animations: 'disabled' });
  await selfTest(page, e03.reference, 'AC');
  const runtimeText = await page.locator('.ax-test-runtime').allInnerTexts();
  assert.ok(runtimeText.some((t) => /\d+(\.\d+)? ms/.test(t)), '未显示运行时间');
  assert.ok(runtimeText.some((t) => /内存 (N\/A|[\d.]+ (B|KB|MB))/.test(t)), '未显示内存读数或明确的 N/A');
  await page.screenshot({ path: path.join(SHOTS, 'exam-code-selftest.png'), animations: 'disabled' });
  log('公开样例自测：参考解 AC，显示运行耗时与内存读数（不暴露时为 N/A）');

  const waVerdicts = await selfTest(page, '#include <iostream>\nusing namespace std;\nint main(){ cout << "wrong\\n"; return 0; }\n', 'WA');
  assert.ok(waVerdicts.length >= 1);
  await selfTest(page, 'int main( {\n', 'CE');
  log('错误状态可区分：WA 答案错误、CE 编译/语法错误');
  await selfTest(page, 'int main(){ while(true){} }\n', 'TLE');
  log('死循环在公开样例中被限时终止：TLE');
  await selfTest(page, 'int main(){ return 1/0; }\n', 'RE');
  log('运行时错误可区分：整数除以零被标为 RE 并返回解释器诊断');
  await page.locator('.ax-code-textarea').fill(e03.reference);
  await page.locator('[data-ax-action="run-samples"]').click();
  await page.waitForSelector('.ax-selftest .ax-verdict.is-ac', { timeout: 15000 });
  assert.equal(await page.locator('.ax-sheet-btn.is-answered').count(), 25, '三道参考代码均应被视为已作答');
  log('恢复参考解后全部 25 题已作答');

  // Submit confirmation can be cancelled, then confirmed.
  await page.locator('[data-ax-action="submit-request"]').click();
  await page.waitForSelector('.ax-modal');
  assert.match(await page.locator('.ax-modal').innerText(), /25 道题均已作答/);
  await page.locator('.ax-modal [data-ax-action="close-dialog"]').first().click();
  assert.equal(await page.locator('.ax-modal').count(), 0);
  await page.locator('[data-ax-action="submit-request"]').click();
  await page.waitForSelector('.ax-modal');
  await page.locator('[data-ax-action="confirm-submit"]').click();
  assert.equal(await page.locator('[data-ax-action="confirm-submit"]').count(), 0);
  await page.waitForSelector('.ax-result', { timeout: 60000 });
  const graded = await page.evaluate(() => JSON.parse(localStorage.getItem('cpp-exam-capstone-attempt-v1')));
  assert.equal(graded.status, 'graded');
  assert.equal(graded.result.score, 100, `参考作答应满分，实际 ${graded.result.score}`);
  assert.equal(graded.result.correctCount, 25);
  assert.equal(graded.result.items.e01.details.passed, 4);
  assert.equal(graded.result.items.e02.details.passed, 4);
  assert.equal(graded.result.items.e03.details.passed, 4);
  assert.equal(await page.locator('.ax-score-ring strong').innerText(), '100');
  await page.evaluate(() => window.scrollTo(0, 0));
  await noOverflow(page, '成绩单 1440');
  await page.screenshot({ path: path.join(SHOTS, 'exam-result.png'), animations: 'disabled' });
  await page.locator('.theme-btn').click();
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'dark');
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(SHOTS, 'exam-result-dark.png'), animations: 'disabled' });
  await page.locator('.theme-btn').click();
  await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light');
  log('整卷提交：25 题、3 道编程题 4/4 AC，总分 100，优秀');

  assert.equal(await page.locator('.ax-review-item').count(), 25);
  assert.equal(await page.locator('.ax-review-item[open]').count(), 0);
  assert.equal(await page.locator('.ax-code-block').count(), 6, '三道代码题各有提交代码与参考解答两个代码块');
  await page.locator('.ax-review-item').first().locator('summary').click();
  await page.locator('#ax-review').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(SHOTS, 'exam-review-correct.png'), animations: 'disabled' });
  log('成绩单与逐题解析：25 条回顾、参考答案、分模块得分与历史成绩存在');

  // ── 2. Retake with intentionally incomplete / wrong answers ────────────────
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.ax-report-actions [data-ax-action="retake-request"]').click();
  await page.waitForSelector('.ax-modal');
  assert.match(await page.locator('.ax-modal').innerText(), /历史最佳分数会保留/);
  await page.locator('[data-ax-action="confirm-retake"]').click();
  await page.waitForSelector('.ax-running');
  await page.waitForFunction(() => document.querySelectorAll('.ax-sheet-btn.is-answered').length === 0);
  assert.match(await page.locator('[data-ax-countdown]').innerText(), /^(89|90):\d\d$/);
  log('再考一次：清除本轮作答并重新开始 90 分钟倒计时');

  // Partial fill, wrong single, wrong multi, and deliberately broken code.
  const a01 = byId.get('a01');
  await goCurrent(page, a01.id);
  await page.locator('[data-ax-blank="0"]').fill('3');
  await page.locator('[data-ax-blank="1"]').fill('9');
  await goCurrent(page, 'a02');
  const wrongSingle = [0, 2, 3].find((i) => !byId.get('a02').answer.includes(i));
  await page.locator(`.ax-option[data-value="${wrongSingle}"]`).click();
  await goCurrent(page, 'a03');
  await page.locator('[data-ax-blank="0"]').fill('00001111');
  await page.locator('[data-ax-blank="1"]').fill('0x00');
  await goCurrent(page, 'a05');
  await page.locator('.ax-option[data-value="0"]').click();
  await page.locator('.ax-option[data-value="1"]').click();
  await goCurrent(page, 'e01');
  await answerCorrectly(page, byId.get('e01')); // reference for one code task
  await goCurrent(page, 'e02');
  await page.locator('.ax-code-textarea').fill('int main(){ return 0; }\n');
  await goCurrent(page, 'e03');
  await page.locator('.ax-code-textarea').fill('int main(){ while(true){} }\n');
  await page.locator('.ax-flag').click();
  assert.equal(await page.locator('.ax-flag.is-on').count(), 1);
  assert.equal(await page.locator('.ax-sheet-btn.is-flagged').count(), 1);
  await page.locator('[data-ax-action="submit-request"]').click();
  await page.waitForSelector('.ax-modal');
  assert.match(await page.locator('.ax-modal').innerText(), /还有 18 道题未作答/);
  await page.locator('[data-ax-action="confirm-submit"]').click();
  await page.waitForSelector('.ax-result', { timeout: 60000 });
  const second = await page.evaluate(() => JSON.parse(localStorage.getItem('cpp-exam-capstone-attempt-v1')));
  assert.equal(second.status, 'graded');
  assert.ok(second.result.score > 0 && second.result.score < 100);
  assert.equal(second.result.items.a01.score, 0);
  assert.equal(second.result.items.a02.score, 0);
  assert.equal(second.result.items.a03.score, 2, '部分填空应得一半分');
  assert.equal(second.result.items.a03.status, 'partial');
  assert.equal(second.result.items.a04.status, 'unanswered');
  assert.equal(second.result.items.a05.score, 0);
  assert.equal(second.result.items.e01.details.passed, 4);
  assert.equal(second.result.items.e02.details.tests[0].status, 'WA');
  assert.equal(second.result.items.e03.details.tests[0].status, 'TLE');
  assert.equal(second.history.length, 2);
  assert.ok(await page.locator('.ax-grade').innerText() !== '');
  assert.ok(await page.locator('.ax-review-item[open]').count() >= 20);
  assert.ok(await page.locator('.ax-review .ax-verdict.is-wa').count() >= 1);
  assert.ok(await page.locator('.ax-review .ax-verdict.is-tle').count() >= 1);
  await page.locator('.ax-review-item.is-wrong[open]').first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(80);
  await page.screenshot({ path: path.join(SHOTS, 'exam-review-wrong.png'), animations: 'disabled' });
  await noOverflow(page, '错题解析 1440');
  log(`混合答案交卷：${second.result.score} 分；按空给分、未答/错答、代码 WA/TLE 均正确结算，错题自动展开`);

  // ── 3. Time-out auto submit, verified by shortening the stored deadline ────
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.ax-report-actions [data-ax-action="retake-request"]').click();
  await page.waitForSelector('.ax-modal');
  await page.locator('[data-ax-action="confirm-retake"]').click();
  await page.waitForSelector('.ax-running');
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const key = 'cpp-exam-capstone-attempt-v1';
    const attempt = JSON.parse(localStorage.getItem(key));
    attempt.deadline = Date.now() + 1300;
    localStorage.setItem(key, JSON.stringify(attempt));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ax-result', { timeout: 65000 });
  assert.equal(await page.locator('.ax-auto-note').count(), 1);
  assert.match(await page.locator('.ax-auto-note').innerText(), /自动替你交卷/);
  log('倒计时归零：自动交卷并展示自动交卷提示');

  await context.close();

  // ── 4. Mobile viewport: landing, running question, overflow checks ────────
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', isMobile: true, reducedMotion: 'reduce' });
  const mp = await mobile.newPage();
  watch(mp, 'mobile');
  await mp.goto(`${BASE}#assessment?tab=exam`, { waitUntil: 'networkidle' });
  await mp.waitForSelector('.ax-landing');
  await mp.evaluate(() => window.scrollTo(0, 0));
  await noOverflow(mp, '在线考核首页 390');
  await mp.screenshot({ path: path.join(SHOTS, 'exam-mobile-landing.png'), animations: 'disabled' });
  await mp.locator('.ax-hero [data-ax-action="start"]').click();
  await mp.waitForSelector('.ax-running');
  await noOverflow(mp, '在线考核答题 390');
  await mp.screenshot({ path: path.join(SHOTS, 'exam-mobile-fill.png'), animations: 'disabled' });
  await goCurrent(mp, 'e01');
  await mp.locator('.ax-code-textarea').scrollIntoViewIfNeeded();
  await noOverflow(mp, '在线考核编程题 390');
  await mp.screenshot({ path: path.join(SHOTS, 'exam-mobile-code.png'), animations: 'disabled' });
  const mobileMetrics = await mp.evaluate(() => ({
    body: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
    editor: document.querySelector('.ax-code-textarea').getBoundingClientRect().width,
    options: document.querySelectorAll('.ax-sheet-btn').length
  }));
  assert.ok(mobileMetrics.editor > 250 && mobileMetrics.editor < mobileMetrics.viewport);
  assert.equal(mobileMetrics.options, 25);
  await mobile.close();
  log('移动端 390×844：首页、填空题、编程题均无页面级横向溢出，答题卡 25 题完整');

  assert.deepEqual(problems, [], `浏览器运行存在问题：\n${problems.join('\n')}`);
  log('全部桌面与移动端路径无控制台错误、无失败请求、无 4xx/5xx 资源');
  console.log('\n在线考核浏览器验收通过。');
} finally {
  await browser.close();
}
