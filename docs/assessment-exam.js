/* 在线综合考核：尝试、计时、自动保存、判题与复盘。
   所有状态留在当前浏览器（localStorage）；代码只在本地 Worker 内由 JSCPP 解释执行。 */
(function () {
  'use strict';

  const DATA = window.EXAM_DATA;
  let mountPoint = null;
  let listenersBound = false;
  if (!DATA) return;

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const TYPE_LABEL = { fill: '概念填空', single: '单项选择', multi: '多项选择', code: '在线编程' };
  const TYPE_SHORT = { fill: '填空', single: '单选', multi: '多选', code: '代码' };
  const STORE_KEY = 'cpp-exam-capstone-attempt-v1';
  const MAX_HISTORY = 8;
  const QUESTIONS = [];
  for (const section of DATA.sections) {
    for (const question of section.questions) QUESTIONS.push(Object.assign({}, question, { section }));
  }
  const Q_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
  const FIRST_ID = QUESTIONS[0].id;
  const CODE_QUESTIONS = QUESTIONS.filter((q) => q.type === 'code');

  const ui = {
    grading: false,
    gradingState: null,
    dialog: null,
    selfTest: null,
    storageError: false,
    saveTimer: null,
    lastSavedAt: 0,
    gradingError: '',
    autoSubmitted: false
  };
  let activeWorker = null;

  // ---------------------------------------------------------------------------
  // Attempt state
  // ---------------------------------------------------------------------------
  function freshAttempt(history) {
    return {
      version: 1,
      status: 'idle',
      startedAt: 0,
      deadline: 0,
      updatedAt: 0,
      currentId: FIRST_ID,
      answers: {},
      flags: {},
      result: null,
      history: Array.isArray(history) ? history.slice(0, MAX_HISTORY) : []
    };
  }

  function loadAttempt() {
    let parsed = null;
    try { parsed = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (err) { parsed = null; }
    if (!parsed || parsed.version !== 1) return freshAttempt();
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter((h) => h && Number.isFinite(h.score) && Number.isFinite(h.gradedAt)).slice(0, MAX_HISTORY)
      : [];
    const base = freshAttempt(history);
    base.currentId = Q_BY_ID.has(parsed.currentId) ? parsed.currentId : FIRST_ID;
    base.flags = parsed.flags && typeof parsed.flags === 'object' ? parsed.flags : {};
    base.answers = parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {};
    if (parsed.status === 'graded' && parsed.result && parsed.result.items) {
      base.status = 'graded';
      base.startedAt = Number(parsed.startedAt) || 0;
      base.deadline = Number(parsed.deadline) || 0;
      base.updatedAt = Number(parsed.updatedAt) || 0;
      base.result = parsed.result;
      return base;
    }
    if (parsed.status === 'in_progress' && Number.isFinite(parsed.deadline)) {
      base.status = 'in_progress';
      base.startedAt = Number(parsed.startedAt) || Date.now();
      base.deadline = parsed.deadline;
      base.updatedAt = Number(parsed.updatedAt) || Date.now();
    }
    return base;
  }

  let attempt = loadAttempt();

  function emitChange() {
    try { window.dispatchEvent(new CustomEvent('cpp-assessment-exam-change')); } catch (err) { /* older browser */ }
  }

  function updateSavedIndicators() {
    if (!mountPoint) return;
    mountPoint.querySelectorAll('[data-ax-saved]').forEach((node) => {
      if (ui.storageError) node.textContent = '本地存储不可用，仅保留在当前页面';
      else if (ui.lastSavedAt) {
        const d = new Date(ui.lastSavedAt);
        node.textContent = '已自动保存至本机 · ' + [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
      }
    });
    mountPoint.querySelectorAll('[data-ax-storage-warning]').forEach((node) => { node.hidden = !ui.storageError; });
  }

  function saveNow() {
    if (ui.saveTimer) { clearTimeout(ui.saveTimer); ui.saveTimer = null; }
    attempt.updatedAt = Date.now();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(attempt));
      ui.storageError = false;
      ui.lastSavedAt = attempt.updatedAt;
    } catch (err) {
      ui.storageError = true;
    }
    updateSavedIndicators();
    emitChange();
  }

  function scheduleSave() {
    if (ui.saveTimer) clearTimeout(ui.saveTimer);
    ui.saveTimer = setTimeout(saveNow, 320);
  }

  function startAttempt() {
    if (ui.grading) return;
    const now = Date.now();
    const next = freshAttempt(attempt.history);
    next.status = 'in_progress';
    next.startedAt = now;
    next.deadline = now + DATA.durationMinutes * 60 * 1000;
    next.updatedAt = now;
    attempt = next;
    ui.selfTest = null;
    ui.dialog = null;
    ui.gradingError = '';
    ui.autoSubmitted = false;
    saveNow();
    render();
    scrollExamTop();
  }

  function getAnswer(q, answers) {
    const map = answers || attempt.answers;
    return map && map[q.id] ? map[q.id] : null;
  }

  function codeText(q, answers) {
    const a = getAnswer(q, answers);
    return a && typeof a.code === 'string' ? a.code : q.starter;
  }

  function isAnswered(q, answers) {
    const a = getAnswer(q, answers);
    if (!a) return false;
    if (q.type === 'code') return a.touched === true && typeof a.code === 'string' && a.code.trim().length > 0;
    if (q.type === 'single') return Number.isInteger(a.selected);
    if (q.type === 'multi') return Array.isArray(a.selected) && a.selected.length > 0;
    if (q.type === 'fill') return Array.isArray(a.values) && a.values.length === q.blanks.length && a.values.every((v) => String(v ?? '').trim().length > 0);
    return false;
  }

  function answeredCount(answers) {
    return QUESTIONS.filter((q) => isAnswered(q, answers)).length;
  }

  function scrollExamTop() {
    // 回到文档顶部而不是把 #ax-root 顶到视口顶端：后者会把整站顶栏也卷出视口。
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  // ---------------------------------------------------------------------------
  // Formatting helpers
  // ---------------------------------------------------------------------------
  function esc(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function paragraphs(text) {
    return String(text ?? '').split(/\n+/).filter((p) => p.trim()).map((p) => '<p>' + esc(p) + '</p>').join('');
  }
  function fmtScore(value) {
    const n = Math.round(Number(value) * 100) / 100;
    return Number.isInteger(n) ? String(n) : String(n);
  }
  function fmtBytes(bytes) {
    if (!Number.isFinite(bytes)) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  }
  function fmtClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }
  function fmtDuration(seconds) {
    const s = Math.max(0, Math.round(seconds));
    const m = Math.floor(s / 60);
    return m ? m + ' 分 ' + String(s % 60).padStart(2, '0') + ' 秒' : s + ' 秒';
  }
  function fmtDate(ts) {
    try {
      return new Date(ts).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (err) { return new Date(ts).toLocaleString(); }
  }
  function gradeFor(score) {
    if (score >= DATA.excellenceScore) return { label: '优秀', tone: 'excellent' };
    if (score >= DATA.passScore) return { label: '合格', tone: 'pass' };
    return { label: '待提升', tone: 'retry' };
  }
  function truncate(text, max) {
    const s = String(text ?? '');
    return s.length > max ? s.slice(0, max) + '\n…（已截断）' : s;
  }

  // ---------------------------------------------------------------------------
  // Objective grading
  // ---------------------------------------------------------------------------
  function normalizeFill(value) {
    return String(value ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',');
  }

  function gradeObjective(q, a) {
    const unanswered = !isAnswered(q, attempt.answers);
    if (q.type === 'fill') {
      const values = q.blanks.map((_, i) => (a && Array.isArray(a.values) ? String(a.values[i] ?? '') : ''));
      const blanks = values.map((value, i) => ({
        value,
        correct: q.blanks[i].answers.some((ans) => normalizeFill(value) === normalizeFill(ans))
      }));
      const hits = blanks.filter((b) => b.correct).length;
      const score = q.points * hits / q.blanks.length;
      return {
        id: q.id, type: q.type, points: q.points, score, correct: hits === q.blanks.length,
        status: hits === q.blanks.length ? 'correct' : (hits > 0 ? 'partial' : (unanswered ? 'unanswered' : 'wrong')),
        unanswered, details: { values, blanks }
      };
    }
    const selected = a ? (q.type === 'single' ? (Number.isInteger(a.selected) ? [a.selected] : []) : (Array.isArray(a.selected) ? a.selected.slice().sort((x, y) => x - y) : [])) : [];
    const expected = q.answer.slice().sort((x, y) => x - y);
    const correct = selected.length === expected.length && selected.every((x, i) => x === expected[i]);
    return {
      id: q.id, type: q.type, points: q.points, score: correct ? q.points : 0, correct,
      status: correct ? 'correct' : (unanswered ? 'unanswered' : 'wrong'), unanswered, details: { selected }
    };
  }

  // ---------------------------------------------------------------------------
  // Browser sandbox runner (protocol matches docs/sandbox-worker.js)
  // ---------------------------------------------------------------------------
  function runCode(q, code, tests) {
    return new Promise((resolve, reject) => {
      if (typeof Worker === 'undefined') { reject(new Error('当前浏览器不支持 Web Worker，无法启动本地沙箱。')); return; }
      let worker;
      try { worker = new Worker('sandbox-worker.js'); }
      catch (err) { reject(new Error('判题 Worker 启动失败：' + err.message)); return; }
      if (activeWorker) { try { activeWorker.terminate(); } catch (err) { /* ignore */ } }
      activeWorker = worker;
      const jobId = 'ax-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      const results = new Array(tests.length);
      let settled = false;
      let watchdog = null;
      function finish(fn, value) {
        if (settled) return;
        settled = true;
        clearTimeout(watchdog);
        worker.onmessage = null;
        worker.onerror = null;
        try { worker.terminate(); } catch (err) { /* ignore */ }
        if (activeWorker === worker) activeWorker = null;
        fn(value);
      }
      function armWatchdog() {
        if (watchdog) clearTimeout(watchdog);
        watchdog = setTimeout(() => {
          for (let i = 0; i < tests.length; i++) {
            if (!results[i]) results[i] = { index: i, status: 'TLE', output: '', error: '判题进程等待超时：请检查无法结束的循环或稍后重试。', timeMs: null, memoryBytes: null, memoryAvailable: false };
          }
          finish(resolve, results.slice());
        }, 4200);
      }
      armWatchdog();
      worker.onmessage = (event) => {
        const msg = event.data || {};
        if (msg.jobId !== jobId) return;
        if (msg.type === 'test' && msg.result) {
          results[msg.index] = msg.result;
          armWatchdog();
        } else if (msg.type === 'done') {
          for (let i = 0; i < tests.length; i++) {
            if (!results[i]) results[i] = { index: i, status: 'RE', output: '', error: '判题 Worker 未返回该测试点的结果。', timeMs: 0, memoryBytes: null, memoryAvailable: false };
          }
          finish(resolve, results.slice());
        }
      };
      worker.onerror = (event) => {
        finish(reject, new Error(event.message || '判题 Worker 加载失败。请确认 sandbox-worker.js 与 vendor/jscpp.bundle.js 可访问。'));
      };
      worker.postMessage({ jobId, code, tests: tests.map((t) => ({ input: t.input, expected: t.expected })) });
    });
  }

  function cleanTestResult(r, index) {
    return {
      index,
      status: r && r.status ? r.status : 'RE',
      output: truncate(r ? r.output : '', 3000),
      outputTruncated: !!(r && r.outputTruncated),
      error: truncate(r ? r.error : '未知运行错误。', 1500),
      timeMs: r && Number.isFinite(r.timeMs) ? Math.round(r.timeMs * 100) / 100 : null,
      memoryBytes: r && Number.isFinite(r.memoryBytes) ? r.memoryBytes : null,
      memoryAvailable: !!(r && r.memoryAvailable)
    };
  }

  function verdictLabel(status) {
    return { AC: 'AC · 通过', WA: 'WA · 答案错误', TLE: 'TLE · 超时', RE: 'RE · 运行错误', CE: 'CE · 编译/语法错误' }[status] || String(status || 'RE');
  }

  function testsResultHtml(tests, results, showInput) {
    return results.map((raw, i) => {
      const r = cleanTestResult(raw, i);
      const test = tests[i] || { input: '', expected: '' };
      const failed = r.status !== 'AC';
      const title = '测试组 ' + (i + 1);
      return [
        '<div class="ax-test-result is-' + esc(r.status.toLowerCase()) + '">',
        '<div class="ax-test-head"><strong>' + title + '</strong><span class="ax-verdict is-' + esc(r.status.toLowerCase()) + '">' + esc(verdictLabel(r.status)) + '</span>',
        '<span class="ax-test-runtime">' + (r.timeMs === null ? '—' : esc(fmtScore(r.timeMs))) + ' ms</span><span class="ax-test-runtime">内存 ' + (r.memoryAvailable ? esc(fmtBytes(r.memoryBytes)) : 'N/A') + '</span></div>',
        failed ? '<p class="ax-test-error">' + esc(r.error || (r.status === 'WA' ? '输出与期望不一致（逐行忽略行尾空白）。' : '该测试未通过。')) + '</p>' : '',
        failed && showInput !== false ? '<details class="ax-test-detail"><summary>查看该组输入、期望与实际输出</summary><div class="ax-test-io">' +
          '<div><span>输入</span><pre>' + esc(test.input || '（空）') + '</pre></div>' +
          '<div><span>期望输出</span><pre>' + esc(test.expected || '（空）') + '</pre></div>' +
          '<div><span>实际输出</span><pre>' + esc(r.output || '（无输出）') + '</pre></div>' +
          '</div></details>' : '',
        '</div>'
      ].join('');
    }).join('');
  }

  // ---------------------------------------------------------------------------
  // Grading
  // ---------------------------------------------------------------------------
  async function gradeAttempt(answers, onProgress) {
    const items = {};
    let done = 0;
    for (const q of CODE_QUESTIONS) {
      if (onProgress) onProgress(done, CODE_QUESTIONS.length, q.title);
      let rawResults;
      try {
        rawResults = await runCode(q, codeText(q, answers), q.tests);
      } catch (err) {
        rawResults = q.tests.map((_, i) => ({ index: i, status: 'RE', output: '', error: err.message || String(err), timeMs: null, memoryBytes: null, memoryAvailable: false }));
      }
      const tests = rawResults.map((r, i) => cleanTestResult(r, i));
      const passed = tests.filter((r) => r.status === 'AC').length;
      const score = q.points * passed / tests.length;
      const correct = passed === tests.length;
      items[q.id] = {
        id: q.id, type: q.type, points: q.points, score, correct,
        status: correct ? 'correct' : (passed > 0 ? 'partial' : 'wrong'),
        unanswered: !isAnswered(q, answers), details: { tests, passed, total: tests.length }
      };
      done += 1;
      if (onProgress) onProgress(done, CODE_QUESTIONS.length, q.title);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    for (const q of QUESTIONS) {
      if (q.type !== 'code') items[q.id] = gradeObjective(q, getAnswer(q, answers));
    }
    const ordered = {};
    for (const q of QUESTIONS) ordered[q.id] = items[q.id];
    const score = Math.round(QUESTIONS.reduce((sum, q) => sum + ordered[q.id].score, 0) * 100) / 100;
    return {
      score, max: DATA.totalPoints, gradedAt: Date.now(),
      autoSubmitted: ui.autoSubmitted, items: ordered,
      correctCount: QUESTIONS.filter((q) => ordered[q.id].correct).length,
      answeredCount: answeredCount(answers),
      durationSeconds: attempt.startedAt ? Math.max(0, Math.round((Date.now() - attempt.startedAt) / 1000)) : 0
    };
  }

  async function finalizeExam(auto) {
    if (ui.grading || attempt.status !== 'in_progress') return;
    if (ui.saveTimer) saveNow();
    ui.dialog = null;
    ui.selfTest = null;
    ui.grading = true;
    ui.gradingError = '';
    ui.autoSubmitted = !!auto;
    ui.gradingState = { done: 0, total: CODE_QUESTIONS.length, title: '' };
    render();
    try {
      const result = await gradeAttempt(attempt.answers, (doneCount, total, title) => {
        ui.gradingState = { done: doneCount, total, title: title || '' };
        renderGradingOnly();
      });
      result.autoSubmitted = !!auto;
      result.durationSeconds = Math.min(DATA.durationMinutes * 60, result.durationSeconds);
      attempt.status = 'graded';
      attempt.result = result;
      attempt.history = [{ score: result.score, max: result.max, gradedAt: result.gradedAt, durationSeconds: result.durationSeconds }].concat(attempt.history || []).slice(0, MAX_HISTORY);
      ui.grading = false;
      saveNow();
      render();
      scrollExamTop();
    } catch (err) {
      ui.grading = false;
      ui.gradingError = err && err.message ? err.message : String(err);
      render();
    }
  }

  // ---------------------------------------------------------------------------
  // Rendering: dialog
  // ---------------------------------------------------------------------------
  function dialogHtml() {
    if (!ui.dialog) return '';
    let title = '';
    let body = '';
    let confirmLabel = '';
    let confirmAction = '';
    if (ui.dialog.type === 'submit') {
      const left = QUESTIONS.length - answeredCount();
      title = '现在交卷吗？';
      body = left > 0
        ? '还有 <strong>' + left + ' 道题未作答</strong>。交卷后将立即评判全部 25 道题，答案不能再修改。'
        : '25 道题均已作答。交卷后将立即评判并生成成绩与逐题解析，答案不能再修改。';
      confirmLabel = '确认交卷并判分';
      confirmAction = 'confirm-submit';
    } else if (ui.dialog.type === 'retake') {
      title = '再考一次？';
      body = '本轮答题与成绩将被新的一场覆盖，<strong>历史最佳分数会保留</strong>。新一场会重新开始 90 分钟倒计时。';
      confirmLabel = '确认再考';
      confirmAction = 'confirm-retake';
    }
    return [
      '<div class="ax-modal-layer"><div class="ax-modal" role="alertdialog" aria-modal="true" aria-labelledby="ax-dialog-title" aria-describedby="ax-dialog-desc">',
      '<button class="ax-modal-x" type="button" data-ax-action="close-dialog" aria-label="关闭对话框">×</button>',
      '<p class="ax-kicker">BEFORE YOU COMMIT</p><h2 id="ax-dialog-title">' + title + '</h2><p id="ax-dialog-desc" class="ax-modal-desc">' + body + '</p>',
      '<div class="ax-modal-actions"><button type="button" class="ax-btn" data-ax-action="close-dialog">继续作答</button><button type="button" class="ax-btn ax-btn-accent" data-ax-action="' + confirmAction + '">' + confirmLabel + '</button></div>',
      '</div></div>'
    ].join('');
  }

  // ---------------------------------------------------------------------------
  // Rendering: landing
  // ---------------------------------------------------------------------------
  function renderLanding() {
    const counts = { fill: 0, single: 0, multi: 0, code: 0 };
    for (const q of QUESTIONS) counts[q.type] += 1;
    const history = attempt.history || [];
    const best = history.length ? Math.max.apply(null, history.map((h) => h.score)) : null;
    const blueprint = DATA.sections.map((s) => {
      return '<li><span class="ax-blue-code">' + esc(s.code) + '</span><div><strong>' + esc(s.title) + '</strong><p>' + esc(s.description) + '</p></div><span class="ax-blue-points">' + s.points + ' 分</span></li>';
    }).join('');
    const record = best !== null
      ? '<div class="ax-return-note"><span class="ax-dot"></span>你已考过 ' + history.length + ' 次，历史最佳 <strong>' + esc(fmtScore(best)) + ' / ' + DATA.totalPoints + '</strong>。准备好后可以再开一场。</div>'
      : '';
    return [
      '<div class="ax-page ax-landing">',
      '<section class="ax-hero">',
      '<div class="ax-hero-copy"><p class="ax-kicker">FINAL ASSESSMENT <span>/</span> 在线闭卷模拟</p>',
      '<h1>把 25 道题，做成一次<br><em>可验证的交付。</em></h1>',
      '<p class="ax-lead">一场 90 分钟的 MakerDesk 工坊值守考核：从位掩码、数据容错到指针、继承与借还状态机，再到三道可真实运行的 C++ 编程题。现在合上参考书，看看自己能不能独立交付。</p>',
      '<div class="ax-hero-actions"><button type="button" class="ax-btn ax-btn-accent ax-btn-lg" data-ax-action="start">' + (history.length ? '再考一场' : '开始考核') + ' <span aria-hidden="true">→</span></button><button type="button" class="ax-btn ax-btn-lg" data-ax-action="scroll-to" data-target="#ax-rules">先看规则与分值</button></div>',
      '<div class="ax-hero-meta"><span><strong>' + QUESTIONS.length + '</strong> 道题</span><span><strong>' + DATA.totalPoints + '</strong> 分</span><span><strong>' + DATA.durationMinutes + '</strong> 分钟</span><span><strong>' + DATA.passScore + '</strong> 分合格</span></div>',
      record,
      '</div>',
      '<aside class="ax-admit" aria-label="考核入场券信息"><div class="ax-admit-top"><span>ASSESSMENT / ADMIT CARD</span><span>NO. 001</span></div><p class="ax-admit-org">MakerDesk · 工坊值守</p><div class="ax-admit-time"><strong>' + DATA.durationMinutes + ':00</strong><span>分钟 · 限时闭卷</span></div><div class="ax-admit-grid"><div><strong>' + DATA.totalPoints + '</strong><span>满分</span></div><div><strong>' + QUESTIONS.length + '</strong><span>题目</span></div><div><strong>5</strong><span>考核模块</span></div></div><div class="ax-admit-foot"><span>题型分布</span><span>填空 ' + counts.fill + ' · 单选 ' + counts.single + ' · 多选 ' + counts.multi + ' · 代码 ' + counts.code + '</span></div><div class="ax-barcode" aria-hidden="true"></div></aside>',
      '</section>',
      '<section class="ax-blueprint" id="ax-rules"><div class="ax-section-head"><div><p class="ax-kicker">01 / EXAM BLUEPRINT</p><h2>五个模块，一张交付蓝图</h2></div><p>题目只考综合考核方案列出的 46 个知识点，不超纲；案例分析以题面给出的 README、models.h 与接口约定为准。</p></div>',
      '<ol class="ax-blue-list">' + blueprint + '</ol></section>',
      '<section class="ax-rules-grid"><div class="ax-rule-card"><p class="ax-kicker">02 / RULES</p><h2>这场考核怎么进行</h2><ul class="ax-rule-list"><li><span>01</span><p><strong>限时 90 分钟，到点自动交卷。</strong>刷新或关闭页面不会重置已用时间；只要本机仍保留答题记录，就会继续原来的倒计时。</p></li><li><span>02</span><p><strong>作答即保存到本机。</strong>填空、选择与代码每次修改都会自动保存；清除站点数据或换浏览器后无法恢复。</p></li><li><span>03</span><p><strong>客观题与编程题统一判分。</strong>填空按空给分；单选、多选全部选对得满分；代码按通过测试组的比例给分。</p></li><li><span>04</span><p><strong>这是自测，不是监考。</strong>成绩与解析用于定位薄弱点，不等同于教师正式评分。交卷后才展示参考解答与全部私有测试。</p></li></ul></div>',
      '<div class="ax-rule-card ax-rule-tech"><p class="ax-kicker">03 / SANDBOX</p><h2>三道代码题，真跑，不是选答案</h2><p>编程题在浏览器 Worker 中由 <strong>JSCPP</strong> 解释执行，逐组比对输出。你可以先运行公开样例调试，交卷时系统会再跑 4 组测试。</p><div class="ax-tech-facts"><div><strong>' + counts.code + ' 道</strong><span>可运行编程题</span></div><div><strong>1200 ms</strong><span>每组测试时限</span></div><div><strong>纯前端</strong><span>无后端 · 不联网判题</span></div></div><details class="ax-cap-detail"><summary>查看 JSCPP 判题能力与限制</summary><p>' + esc(DATA.capabilityNote || '') + '</p></details><p class="ax-small">每次运行会得到 AC / WA / TLE / RE / CE 与耗时；内存读数仅在浏览器暴露 Worker 堆信息时显示，否则为 N/A。</p></div></section>',
      '<section class="ax-start-strip"><div><p class="ax-kicker">READY WHEN YOU ARE</p><h2>准备好了，就把第一题写到最后一题。</h2></div><button type="button" class="ax-btn ax-btn-accent ax-btn-lg" data-ax-action="start">' + (history.length ? '再考一场' : '开始考核') + ' <span aria-hidden="true">→</span></button></section>',
      '</div>'
    ].join('');
  }

  // ---------------------------------------------------------------------------
  // Rendering: running exam
  // ---------------------------------------------------------------------------
  function optionButtonsHtml(q, a) {
    const selected = q.type === 'single' ? (a && Number.isInteger(a.selected) ? [a.selected] : []) : (a && Array.isArray(a.selected) ? a.selected : []);
    return q.options.map((opt, i) => {
      const on = selected.indexOf(i) !== -1;
      return '<button type="button" class="ax-option' + (on ? ' is-selected' : '') + '" data-ax-action="choice" data-value="' + i + '" aria-pressed="' + on + '"><span class="ax-opt-mark">' + LETTERS[i] + '</span><span class="ax-opt-text">' + esc(opt) + '</span><span class="ax-opt-tick" aria-hidden="true">' + (on ? '✓' : '') + '</span></button>';
    }).join('');
  }

  function questionInputHtml(q) {
    const a = getAnswer(q);
    if (q.type === 'single' || q.type === 'multi') {
      return '<div class="ax-options" role="group" aria-label="选项">' + optionButtonsHtml(q, a) + '</div>' + (q.type === 'multi' ? '<p class="ax-input-hint">可多选 · 全部选对才得分（少选、错选均不得分）</p>' : '');
    }
    if (q.type === 'fill') {
      const values = a && Array.isArray(a.values) ? a.values : [];
      return '<div class="ax-blank-list">' + q.blanks.map((b, i) => '<label class="ax-blank"><span class="ax-blank-title"><span>空 ' + (i + 1) + '</span>' + esc(b.label) + '</span><input type="text" class="ax-input" data-ax-blank="' + i + '" value="' + esc(values[i] ?? '') + '" placeholder="' + esc(b.placeholder || '填写答案') + '" autocomplete="off" autocapitalize="off" spellcheck="false"></label>').join('') + '</div>';
    }
    const code = codeText(q);
    const lines = code.split('\n').length;
    return [
      '<div class="ax-editor-shell"><div class="ax-editor-head"><span><i></i><i></i><i></i></span><strong>solution.cpp</strong><span>C++ · JSCPP</span></div>',
      '<textarea class="ax-code-textarea" data-ax-code="' + esc(q.id) + '" spellcheck="false" wrap="off" autocomplete="off" autocapitalize="off" aria-label="' + esc(q.title) + ' 的 C++ 代码编辑器">' + esc(code) + '</textarea>',
      '<div class="ax-editor-foot"><span>Tab 缩进 · Ctrl + Enter 运行公开样例 · 自动保存</span><span data-ax-linecount>' + lines + ' 行</span></div></div>',
      '<div class="ax-code-actions"><button type="button" class="ax-btn" data-ax-action="run-samples">▶ 运行公开样例</button><button type="button" class="ax-btn ax-btn-ghost" data-ax-action="reset-code">恢复初始代码</button><span>自测只运行公开样例；交卷后评判 4 组完整测试。</span></div>',
      '<div class="ax-selftest-slot" data-ax-selftest>' + selfTestHtml(q) + '</div>',
      '<details class="ax-cap-inline"><summary>这道题能运行哪些 C++？查看判题器能力与限制</summary><p>' + esc(DATA.capabilityNote || '') + '</p></details>'
    ].join('');
  }

  function selfTestHtml(q) {
    const st = ui.selfTest;
    if (!st || st.id !== q.id) return '';
    if (st.status === 'running') return '<div class="ax-selftest is-running" aria-live="polite"><span class="ax-spinner"></span>正在本地 Worker 中解释执行公开样例，请稍候…</div>';
    if (st.status === 'error') return '<div class="ax-selftest is-error" role="alert"><strong>没有拿到判题结果</strong><p>' + esc(st.error || '未知错误') + '</p></div>';
    if (st.status === 'done') {
      return '<div class="ax-selftest" aria-live="polite"><div class="ax-selftest-head"><strong>公开样例自测</strong><span>仅自测，不计入成绩；交卷后才最终判分。</span></div>' + testsResultHtml(q.samples, st.results, true) + '</div>';
    }
    return '';
  }

  function questionView(q) {
    const idx = QUESTIONS.indexOf(q);
    const a = getAnswer(q);
    const flagged = !!attempt.flags[q.id];
    const hint = q.type === 'multi' ? '多选' : q.type === 'single' ? '单选' : q.type === 'fill' ? '填空' : '编程';
    const content = [];
    content.push('<div class="ax-qcard-head"><div class="ax-qmeta"><span class="ax-qindex">第 ' + String(idx + 1).padStart(2, '0') + ' 题</span><span class="ax-type-chip">' + TYPE_LABEL[q.type] + '</span><span class="ax-section-chip">' + esc(q.section.code) + ' · ' + esc(q.section.title) + '</span><span class="ax-points">' + q.points + ' 分</span></div>');
    content.push('<button type="button" class="ax-flag' + (flagged ? ' is-on' : '') + '" data-ax-action="toggle-flag" aria-pressed="' + flagged + '"><span aria-hidden="true">' + (flagged ? '◆' : '◇') + '</span> ' + (flagged ? '已标记待查' : '标记待查') + '</button></div>');
    content.push('<p class="ax-topic">TOPIC <span>/</span> ' + esc(q.topic) + '</p><h2 class="ax-qtitle">' + esc(q.title) + '</h2><div class="ax-stem">' + paragraphs(q.stem) + '</div>');
    if (q.type === 'code') {
      content.push('<div class="ax-spec-grid"><div><span>输入格式 / INPUT</span><p>' + esc(q.inputFormat) + '</p></div><div><span>输出格式 / OUTPUT</span><p>' + esc(q.outputFormat) + '</p></div></div>');
      content.push('<div class="ax-sample-head"><span>SAMPLES / 输入输出样例</span><span>以下样例与公开自测一致</span></div><div class="ax-samples">' + q.samples.map((s, i) => '<div class="ax-sample"><div class="ax-sample-title"><span>样例 ' + (i + 1) + '</span><span>' + (i === 0 ? '与首个测试点一致' : '公开样例') + '</span></div><div class="ax-sample-cols"><div><span>输入 INPUT</span><pre>' + esc(s.input) + '</pre></div><div><span>输出 OUTPUT</span><pre>' + esc(s.expected) + '</pre></div></div></div>').join('') + '</div>');
    }
    content.push('<div class="ax-answer-area" data-answer-type="' + q.type + '">' + (q.type === 'fill' ? '<p class="ax-input-hint">填写关键词或表达式；按空给分，大小写与符号须准确。</p>' : '') + questionInputHtml(q) + '</div>');
    content.push('<div class="ax-qnav"><button type="button" class="ax-btn" data-ax-action="prev"' + (idx === 0 ? ' disabled' : '') + '>← 上一题</button><span class="ax-qnav-count">' + (idx + 1) + ' <span>/ ' + QUESTIONS.length + '</span></span><button type="button" class="ax-btn" data-ax-action="next"' + (idx === QUESTIONS.length - 1 ? ' disabled' : '') + '>下一题 →</button></div>');
    return '<article class="ax-qcard" aria-label="' + esc('第 ' + (idx + 1) + ' 题 ' + q.title) + '">' + content.join('') + '</article>';
  }

  function answerSheetHtml() {
    const answered = answeredCount();
    const sections = DATA.sections.map((s) => {
      const buttons = s.questions.map((q) => {
        const idx = QUESTIONS.indexOf(q) + 1;
        const ans = isAnswered(q);
        const flagged = !!attempt.flags[q.id];
        const classes = ['ax-sheet-btn'];
        if (attempt.currentId === q.id) classes.push('is-current');
        if (ans) classes.push('is-answered');
        if (flagged) classes.push('is-flagged');
        const spoken = '第 ' + idx + ' 题，' + (ans ? '已作答' : '未作答') + (flagged ? '，已标记' : '');
        return '<button type="button" class="' + classes.join(' ') + '" data-ax-action="go" data-id="' + q.id + '" data-ax-sheet="' + q.id + '" aria-label="' + esc(spoken) + '"' + (attempt.currentId === q.id ? ' aria-current="true"' : '') + '>' + idx + '</button>';
      }).join('');
      return '<div class="ax-sheet-section"><h3><span>' + esc(s.code) + '</span>' + esc(s.short) + '<small>' + s.points + ' 分</small></h3><div class="ax-sheet-grid">' + buttons + '</div></div>';
    }).join('');
    return [
      '<aside class="ax-side" aria-label="答题卡与交卷">',
      '<div class="ax-panel ax-sheet-panel"><div class="ax-panel-head"><div><p class="ax-kicker">ANSWER SHEET</p><h2>答题卡</h2></div><span class="ax-answered-count" data-ax-answered>' + answered + ' / ' + QUESTIONS.length + '</span></div>',
      '<div class="ax-progress-track"><span data-ax-progressbar style="width:' + Math.round(answered / QUESTIONS.length * 100) + '%"></span></div>',
      '<p class="ax-sheet-tip">点击题号可跳转；标记只提醒你回看，不影响得分。</p>',
      sections,
      '<div class="ax-sheet-legend"><span><i class="is-answered"></i>已答</span><span><i></i>未答</span><span><i class="is-current"></i>当前</span><span><i class="is-flagged"></i>标记</span></div></div>',
      '<div class="ax-panel ax-submit-panel"><p><strong>准备好了吗？</strong>交卷后才显示答案与解析。</p><button type="button" class="ax-btn ax-btn-accent ax-btn-wide" data-ax-action="submit-request">交卷并查看成绩</button><div class="ax-save-state"><span class="ax-dot"></span><span data-ax-saved>已自动保存至本机</span></div></div>',
      '</aside>'
    ].join('');
  }

  function renderRunning() {
    let remaining = Math.max(0, attempt.deadline - Date.now());
    const warn = remaining <= 300000 ? ' is-danger' : remaining <= 600000 ? ' is-warn' : '';
    return [
      '<div class="ax-page ax-running">',
      '<div class="ax-alert is-warning" data-ax-storage-warning hidden>浏览器禁止了本地存储：当前进度只保留在本页，刷新后会丢失。请调整隐私设置或更换浏览器后再试。</div>',
      ui.gradingError ? '<div class="ax-alert is-error" role="alert"><strong>判分没有完成。</strong>' + esc(ui.gradingError) + ' 你的作答仍保留在本机，请检查资源后再次交卷。</div>' : '',
      '<header class="ax-exam-head"><div><p class="ax-kicker">IN PROGRESS <span>/</span> 在线闭卷模拟</p><h1>工坊值守，正在交付。</h1><p class="ax-exam-sub">认真读题，分点作答。选择与填空交卷后统一评判，代码可先自测公开样例。</p></div>',
      '<div class="ax-clock' + warn + '"><span class="ax-clock-label">剩余时间 / TIME LEFT</span><strong data-ax-countdown>' + fmtClock(remaining) + '</strong><small>到点自动交卷</small></div></header>',
      '<div class="ax-progress-row"><span>答题进度</span><div class="ax-progress-track"><span data-ax-progressbar style="width:' + Math.round(answeredCount() / QUESTIONS.length * 100) + '%"></span></div><strong data-ax-answered>' + answeredCount() + ' / ' + QUESTIONS.length + '</strong></div>',
      '<div class="ax-exam-layout"><div class="ax-main">' + questionView(Q_BY_ID.get(attempt.currentId) || QUESTIONS[0]) + '</div>' + answerSheetHtml() + '</div>',
      '</div>', dialogHtml()
    ].join('');
  }

  function renderGradingOnly() {
    const slots = document.querySelectorAll('[data-ax-grading-progress]');
    if (!slots.length) { render(); return; }
    const gs = ui.gradingState || { done: 0, total: CODE_QUESTIONS.length, title: '' };
    slots.forEach((slot) => { slot.innerHTML = gradingProgressHtml(); });
  }
  function gradingProgressHtml() {
    const gs = ui.gradingState || { done: 0, total: CODE_QUESTIONS.length, title: '' };
    return CODE_QUESTIONS.map((q, i) => {
      const state = i < gs.done ? 'done' : i === gs.done ? 'running' : 'waiting';
      return '<li class="is-' + state + '"><span class="ax-grade-dot"></span><strong>' + esc(q.title) + '</strong><small>' + (state === 'done' ? '判题完成' : state === 'running' ? '正在运行 4 组测试…' : '等待判题') + '</small></li>';
    }).join('');
  }

  function renderGrading() {
    return [
      '<div class="ax-page ax-grading-page"><div class="ax-grading-card"><span class="ax-spinner ax-spinner-lg"></span><p class="ax-kicker">GRADING / 正在交卷</p><h1>正在把答案，变成可验证的结果。</h1>',
      '<p>客观题与编程题将统一判分。三组 C++ 参考代码会在本地 Worker 中运行；请保持本页打开，通常几秒内完成。</p>',
      '<ol class="ax-grading-list" data-ax-grading-progress>' + gradingProgressHtml() + '</ol>',
      '<p class="ax-small">你的作答已保存在本机。如果页面意外关闭，重新进入后会恢复为作答状态，可再次交卷。</p></div></div>'
    ].join('');
  }

  // ---------------------------------------------------------------------------
  // Rendering: result + review
  // ---------------------------------------------------------------------------
  function reviewInputHtml(q, item) {
    if (q.type === 'fill') {
      return '<div class="ax-review-fill">' + q.blanks.map((b, i) => {
        const detail = item.details.blanks[i] || { value: '', correct: false };
        return '<div class="ax-review-blank ' + (detail.correct ? 'is-ok' : 'is-bad') + '"><span class="ax-rb-icon">' + (detail.correct ? '✓' : '×') + '</span><div><span>空 ' + (i + 1) + ' · ' + esc(b.label) + '</span><p>你的答案：<strong>' + esc(detail.value.trim() || '（未作答）') + '</strong></p><p>参考答案：<code>' + esc(b.answers.join(' / ')) + '</code></p></div></div>';
      }).join('') + '</div>';
    }
    if (q.type === 'single' || q.type === 'multi') {
      const selected = item.details.selected || [];
      const expected = q.answer || [];
      return '<div class="ax-review-options">' + q.options.map((opt, i) => {
        const right = expected.indexOf(i) !== -1;
        const picked = selected.indexOf(i) !== -1;
        const cls = right ? ' is-right' : (picked ? ' is-wrong' : '');
        return '<div class="ax-review-option' + cls + '"><span class="ax-opt-mark">' + LETTERS[i] + '</span><span class="ax-opt-text">' + esc(opt) + '</span><span class="ax-ro-tags">' + (right ? '<em>正确答案</em>' : '') + (picked ? '<em class="picked">你的选择</em>' : '') + '</span></div>';
      }).join('') + '</div>' + (selected.length === 0 ? '<p class="ax-small">你的作答：（未作答）</p>' : '');
    }
    return '';
  }

  function reviewItemHtml(q, item, idx) {
    const typeCls = item.status === 'correct' ? 'correct' : item.status === 'partial' ? 'partial' : 'wrong';
    const statusText = item.status === 'correct' ? (q.type === 'code' ? '全部 AC' : '全对') : item.status === 'partial' ? (q.type === 'code' ? '部分通过' : '部分得分') : item.status === 'unanswered' ? '未作答' : (q.type === 'code' ? '未通过' : '答错');
    const rows = [];
    rows.push('<details class="ax-review-item is-' + typeCls + '"' + (item.correct ? '' : ' open') + '><summary class="ax-review-summary"><span class="ax-review-no">' + String(idx + 1).padStart(2, '0') + '</span><span class="ax-review-titles"><strong>' + esc(q.title) + '</strong><small>' + TYPE_LABEL[q.type] + ' · ' + esc(q.section.code) + ' ' + esc(q.section.short) + '</small></span><span class="ax-review-summary-score"><strong>' + fmtScore(item.score) + ' <small>/ ' + q.points + '</small></strong><em class="ax-status is-' + typeCls + '">' + statusText + '</em></span></summary>');
    rows.push('<div class="ax-review-body">');
    if (q.type === 'code') {
      rows.push('<div class="ax-review-block"><h4>你的提交</h4>' + (isAnswered(q) || (getAnswer(q) && getAnswer(q).touched) ? '<details class="ax-code-disclosure"><summary>展开我写的代码</summary><pre class="ax-code-block"><code>' + esc(codeText(q)) + '</code></pre></details>' : '<p class="ax-small">未修改初始模板，未作答。</p>') + '</div>');
      rows.push('<div class="ax-review-block"><h4>判题结果 <small>' + item.details.passed + ' / ' + item.details.total + ' 组通过 · 按组计分</small></h4><div class="ax-test-results">' + testsResultHtml(q.tests, item.details.tests, true) + '</div></div>');
      rows.push('<div class="ax-review-block"><h4>参考解答 <small>C++ · 已在 JSCPP 下通过全部 4 组</small></h4><pre class="ax-code-block"><code>' + esc(q.reference) + '</code></pre></div>');
    } else {
      rows.push('<div class="ax-review-block"><h4>作答对照</h4>' + reviewInputHtml(q, item) + '</div>');
      rows.push('<div class="ax-review-block"><h4>正确答案</h4><p class="ax-answer-text">' + esc(q.answerText) + '</p></div>');
    }
    rows.push('<div class="ax-explain"><span class="ax-explain-tag">解析 / EXPLANATION</span>' + paragraphs(q.explanation) + (q.scoring ? '<p class="ax-small">评分规则：' + esc(q.scoring) + '</p>' : '') + '</div>');
    rows.push('</div></details>');
    return rows.join('');
  }

  function renderResult() {
    const r = attempt.result;
    if (!r || !r.items) return renderLanding();
    const grade = gradeFor(r.score);
    const sectionRows = DATA.sections.map((s) => {
      const score = Math.round(s.questions.reduce((sum, q) => sum + (r.items[q.id] ? r.items[q.id].score : 0), 0) * 100) / 100;
      const pct = Math.round(score / s.points * 100);
      return '<div class="ax-section-score"><div><strong>' + esc(s.code) + ' · ' + esc(s.short) + '</strong><span>' + fmtScore(score) + ' / ' + s.points + '</span></div><div class="ax-progress-track"><span style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></div></div>';
    }).join('');
    const wrong = QUESTIONS.filter((q) => r.items[q.id] && !r.items[q.id].correct);
    const weakKps = [];
    const titleByKp = DATA.knowledge || {};
    for (const q of wrong) for (const kp of q.kps || []) if (weakKps.indexOf(kp) === -1) weakKps.push(kp);
    const weakest = weakKps.slice(0, 8);
    const chipHtml = weakest.length
      ? weakest.map((kp) => '<a class="ax-kp-chip" href="#assessment?tab=matrix" title="打开综合考核知识矩阵">' + esc(titleByKp[kp] || kp) + '</a>').join('') + (weakKps.length > weakest.length ? '<span class="ax-small">等 ' + weakKps.length + ' 个考点</span>' : '')
      : '<p class="ax-all-good">这次没有遗漏的考点。全部答对，给自己留一点掌声，再挑战一次限时重考。</p>';
    const best = Math.max(r.score, (attempt.history || []).reduce((m, h) => Math.max(m, h.score), 0));
    const headline = grade.tone === 'excellent' ? '这一场，交付得漂亮。' : grade.tone === 'pass' ? '过了门槛，还能更稳。' : '先收下这份诊断，再练一轮。';
    const summary = grade.tone === 'excellent' ? '客观题与三组 C++ 判题都已结算。把错题解析读透，再考一次守住这个分数。' : grade.tone === 'pass' ? '你已经达到合格线。下方的薄弱考点与逐题解析，就是下一轮最值得投入的地方。' : '分数不是终点，它只是定位器。先看错题解析，再回到知识清单补上薄弱点，然后重新出发。';
    const historyRows = (attempt.history || []).map((h, i) => '<li><span>' + (i === 0 ? '本场' : '第 ' + (attempt.history.length - i) + ' 场') + '</span><span>' + esc(fmtDate(h.gradedAt)) + '</span><strong>' + esc(fmtScore(h.score)) + ' / ' + r.max + '</strong></li>').join('');
    return [
      '<div class="ax-page ax-result">',
      '<section class="ax-report-hero">',
      '<div class="ax-report-copy"><p class="ax-kicker">ASSESSMENT REPORT <span>/</span> 在线考核成绩单</p>',
      r.autoSubmitted ? '<p class="ax-auto-note"><span class="ax-dot"></span>考试时间到，系统已自动替你交卷。</p>' : '',
      '<h1>' + headline + '</h1><p class="ax-report-lead">' + summary + '</p>',
      '<div class="ax-report-actions"><button type="button" class="ax-btn" data-ax-action="scroll-to" data-target="#ax-review">查看逐题解析 <span aria-hidden="true">↓</span></button><button type="button" class="ax-btn ax-btn-accent" data-ax-action="retake-request">再考一次</button></div></div>',
      '<div class="ax-score-card"><div class="ax-score-ring" style="--ax-score:' + Math.max(0, Math.min(100, r.score)) + '%"><div><strong>' + esc(fmtScore(r.score)) + '</strong><span>/ ' + r.max + '</span></div></div><div class="ax-score-meta"><span class="ax-grade is-' + grade.tone + '">' + grade.label + '</span><p>历史最佳 <strong>' + esc(fmtScore(best)) + '</strong> 分</p><small>' + (DATA.passScore + ' 分合格 · ' + DATA.excellenceScore + ' 分优秀') + '</small></div></div>',
      '</section>',
      '<div class="ax-report-grid"><section class="ax-report-card"><p class="ax-kicker">01 / THIS RUN</p><h2>这一场，交出了什么</h2><div class="ax-stat-grid"><div><strong>' + fmtDuration(r.durationSeconds) + '</strong><span>本场用时</span></div><div><strong>' + r.correctCount + ' / ' + QUESTIONS.length + '</strong><span>完全答对</span></div><div><strong>' + r.answeredCount + ' / ' + QUESTIONS.length + '</strong><span>已作答</span></div><div><strong>' + (wrong.length === 0 ? '0' : wrong.length) + '</strong><span>需回看题目</span></div></div><h3 class="ax-subhead">分模块得分</h3><div class="ax-section-scores">' + sectionRows + '</div></section>',
      '<section class="ax-report-card"><p class="ax-kicker">02 / NEXT MOVE</p><h2>下一轮，先补这里</h2><p class="ax-small">按本场未全对的题目汇总；点击考点可打开综合考核的知识矩阵。</p><div class="ax-kp-cloud">' + chipHtml + '</div><h3 class="ax-subhead">历次成绩</h3><ol class="ax-history">' + historyRows + '</ol></section></div>',
      '<section class="ax-review" id="ax-review"><div class="ax-review-head"><div><p class="ax-kicker">03 / ANSWER REVIEW</p><h2>把每一道题，讲清楚。</h2></div><p>共 ' + QUESTIONS.length + ' 题 · 未全对的题目已自动展开。参考解答与解析均可在交卷后查看。</p></div><div class="ax-review-list">' + QUESTIONS.map((q, i) => reviewItemHtml(q, r.items[q.id], i)).join('') + '</div></section>',
      '<div class="ax-result-bottom"><p>想再稳一点？重考会重新计时并保留历史最佳。</p><button type="button" class="ax-btn ax-btn-accent" data-ax-action="retake-request">再考一次</button></div>',
      '</div>', dialogHtml()
    ].join('');
  }

  // ---------------------------------------------------------------------------
  // Mount, live updates, events
  // ---------------------------------------------------------------------------
  function render() {
    if (!mountPoint) return;
    let html;
    if (ui.grading) html = renderGrading();
    else if (attempt.status === 'graded') html = renderResult();
    else if (attempt.status === 'in_progress') html = renderRunning();
    else html = renderLanding();
    mountPoint.innerHTML = '<div id="ax-root">' + html + '</div>';
    tickClock();
    updateSavedIndicators();
  }

  function updateAnswerIndicators() {
    const root = document.getElementById('ax-root');
    if (!root) return;
    const count = answeredCount();
    root.querySelectorAll('[data-ax-answered]').forEach((node) => { node.textContent = count + ' / ' + QUESTIONS.length; });
    root.querySelectorAll('[data-ax-progressbar]').forEach((node) => { node.style.width = Math.round(count / QUESTIONS.length * 100) + '%'; });
    for (const q of QUESTIONS) {
      const btn = root.querySelector('[data-ax-sheet="' + q.id + '"]');
      if (!btn) continue;
      const ans = isAnswered(q);
      btn.classList.toggle('is-answered', ans);
      btn.setAttribute('aria-label', '第 ' + (QUESTIONS.indexOf(q) + 1) + ' 题，' + (ans ? '已作答' : '未作答') + (attempt.flags[q.id] ? '，已标记' : ''));
    }
  }

  let autoSubmitFired = false;
  function tickClock() {
    if (attempt.status !== 'in_progress' || ui.grading) return;
    const remaining = Math.max(0, attempt.deadline - Date.now());
    const node = document.querySelector('[data-ax-countdown]');
    if (node) {
      node.textContent = fmtClock(remaining);
      const clock = node.closest('.ax-clock');
      if (clock) {
        clock.classList.toggle('is-warn', remaining <= 600000 && remaining > 300000);
        clock.classList.toggle('is-danger', remaining <= 300000);
      }
    }
    if (remaining <= 0 && !autoSubmitFired) {
      autoSubmitFired = true;
      finalizeExam(true).finally(() => { autoSubmitFired = false; });
    } else if (remaining > 0) {
      autoSubmitFired = false;
    }
  }

  function openSubmitDialog() {
    if (ui.grading || attempt.status !== 'in_progress') return;
    if (ui.saveTimer) saveNow(); else emitChange();
    ui.dialog = { type: 'submit' };
    render();
    focusDialogConfirm();
  }
  function openRetakeDialog() {
    if (ui.grading) return;
    ui.dialog = { type: 'retake' };
    render();
    focusDialogConfirm();
  }
  function closeDialog() {
    if (!ui.dialog) return;
    ui.dialog = null;
    render();
  }
  function focusDialogConfirm() {
    requestAnimationFrame(() => {
      const btn = mountPoint.querySelector('.ax-modal [data-ax-action="confirm-submit"], .ax-modal [data-ax-action="confirm-retake"]');
      if (btn) btn.focus();
    });
  }

  function goToQuestion(id) {
    if (!Q_BY_ID.has(id) || ui.grading) return;
    if (ui.saveTimer) saveNow(); else emitChange();
    attempt.currentId = id;
    ui.selfTest = null;
    attempt.updatedAt = Date.now();
    render();
    scrollExamTop();
  }

  function handleChoice(value) {
    const q = Q_BY_ID.get(attempt.currentId);
    if (!q || (q.type !== 'single' && q.type !== 'multi')) return;
    if (q.type === 'single') attempt.answers[q.id] = { selected: value };
    else {
      const old = attempt.answers[q.id] && Array.isArray(attempt.answers[q.id].selected) ? attempt.answers[q.id].selected.slice() : [];
      const at = old.indexOf(value);
      if (at === -1) old.push(value); else old.splice(at, 1);
      old.sort((x, y) => x - y);
      attempt.answers[q.id] = { selected: old };
    }
    saveNow();
    render();
    const again = mountPoint.querySelector('[data-ax-action="choice"][data-value="' + value + '"]');
    if (again) again.focus({ preventScroll: true });
  }

  async function runSelfTest(q) {
    if (!q || q.type !== 'code' || ui.grading) return;
    if (ui.saveTimer) saveNow();
    const code = codeText(q);
    if (!code.trim()) {
      ui.selfTest = { id: q.id, status: 'error', error: '编辑器是空的。先写一些代码，再运行公开样例。' };
      const slot = mountPoint.querySelector('[data-ax-selftest]');
      if (slot) slot.innerHTML = selfTestHtml(q);
      return;
    }
    ui.selfTest = { id: q.id, status: 'running' };
    const slot = mountPoint.querySelector('[data-ax-selftest]');
    if (slot) slot.innerHTML = selfTestHtml(q);
    try {
      const results = await runCode(q, code, q.samples);
      if (attempt.currentId !== q.id) return;
      ui.selfTest = { id: q.id, status: 'done', results };
    } catch (err) {
      if (attempt.currentId !== q.id) return;
      ui.selfTest = { id: q.id, status: 'error', error: err && err.message ? err.message : String(err) };
    }
    if (attempt.status === 'in_progress' && !ui.grading) {
      const nowSlot = mountPoint.querySelector('[data-ax-selftest]');
      if (nowSlot) nowSlot.innerHTML = selfTestHtml(q);
    }
  }

  // Live input handlers are registered once on the stable mount node.
  function bindListeners() {
    if (listenersBound) return;
    listenersBound = true;

  document.addEventListener('click', (event) => {
    if (!mountPoint) return;
    const root = mountPoint;
    const btn = event.target.closest ? event.target.closest('[data-ax-action]') : null;
    if (!btn || !root.contains(btn)) return;
    const action = btn.dataset.axAction;
    if (action === 'start') startAttempt();
    else if (action === 'scroll-to') {
      const target = btn.dataset.target && document.querySelector(btn.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'choice') handleChoice(Number(btn.dataset.value));
    else if (action === 'toggle-flag') {
      const id = attempt.currentId;
      if (attempt.flags[id]) delete attempt.flags[id]; else attempt.flags[id] = true;
      saveNow(); render();
      const again = root.querySelector('[data-ax-action="toggle-flag"]');
      if (again) again.focus({ preventScroll: true });
    } else if (action === 'go') goToQuestion(btn.dataset.id);
    else if (action === 'prev' || action === 'next') {
      const idx = QUESTIONS.indexOf(Q_BY_ID.get(attempt.currentId));
      const next = QUESTIONS[idx + (action === 'next' ? 1 : -1)];
      if (next) goToQuestion(next.id);
    } else if (action === 'submit-request') openSubmitDialog();
    else if (action === 'confirm-submit') { ui.dialog = null; finalizeExam(false); }
    else if (action === 'retake-request') openRetakeDialog();
    else if (action === 'confirm-retake') { ui.dialog = null; startAttempt(); }
    else if (action === 'close-dialog') closeDialog();
    else if (action === 'run-samples') { const q = Q_BY_ID.get(attempt.currentId); if (q) runSelfTest(q); }
    else if (action === 'reset-code') {
      const q = Q_BY_ID.get(attempt.currentId);
      if (!q || q.type !== 'code') return;
      delete attempt.answers[q.id];
      ui.selfTest = null;
      saveNow();
      const area = root.querySelector('[data-ax-code="' + q.id + '"]');
      if (area) { area.value = q.starter; area.focus({ preventScroll: true }); }
      const slot = root.querySelector('[data-ax-selftest]'); if (slot) slot.innerHTML = '';
      updateAnswerIndicators();
    }
  });

  document.addEventListener('input', (event) => {
    if (!mountPoint || !mountPoint.contains(event.target)) return;
    const el = event.target;
    if (el.matches('[data-ax-code]')) {
      const q = Q_BY_ID.get(el.dataset.axCode);
      if (!q) return;
      attempt.answers[q.id] = { code: el.value, touched: true };
      const lc = mountPoint.querySelector('[data-ax-linecount]');
      if (lc) lc.textContent = el.value.split('\n').length + ' 行';
      updateAnswerIndicators();
      scheduleSave();
    } else if (el.matches('[data-ax-blank]')) {
      const q = Q_BY_ID.get(attempt.currentId);
      if (!q || q.type !== 'fill') return;
      const old = attempt.answers[q.id] && Array.isArray(attempt.answers[q.id].values) ? attempt.answers[q.id].values.slice() : [];
      while (old.length < q.blanks.length) old.push('');
      old[Number(el.dataset.axBlank)] = el.value;
      attempt.answers[q.id] = { values: old };
      updateAnswerIndicators();
      scheduleSave();
    }
  });

  document.addEventListener('change', (event) => {
    if (!mountPoint || !mountPoint.contains(event.target)) return;
    if (event.target.matches('[data-ax-blank], [data-ax-code]')) saveNow();
  });

  document.addEventListener('keydown', (event) => {
    if (!mountPoint || !mountPoint.contains(event.target)) return;
    const el = event.target;
    if (el.matches('[data-ax-code]') && event.key === 'Tab') {
      event.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      el.value = el.value.slice(0, start) + '    ' + el.value.slice(end);
      el.selectionStart = el.selectionEnd = start + 4;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (el.matches('[data-ax-code]') && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      const q = Q_BY_ID.get(attempt.currentId);
      if (q && q.type === 'code') runSelfTest(q);
    } else if (event.key === 'Escape' && ui.dialog) {
      event.preventDefault();
      closeDialog();
    } else if (ui.dialog && event.key === 'Tab') {
      const focusables = Array.from(mountPoint.querySelectorAll('.ax-modal button'));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  }

  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && attempt.status === 'in_progress') {
      const active = mountPoint;
      if (active && active.contains(document.activeElement)) { event.preventDefault(); saveNow(); }
    }
  });
  window.addEventListener('beforeunload', () => { if (attempt.status === 'in_progress' && ui.saveTimer) saveNow(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tickClock(); });

  setInterval(tickClock, 500);
  bindListeners();

  window.AssessmentExamUI = {
    mount(root) {
      mountPoint = root || document.getElementById('assessment-exam-app');
      if (!mountPoint) return;
      render();
      const isLeavingExam = attempt.status === 'in_progress' && attempt.deadline <= Date.now();
      if (isLeavingExam && !ui.grading) finalizeExam(true);
    },
    unmount() { /* keep timer alive so auto-submit still works while viewing another tab */ mountPoint = null; },
    render,
    getSummary() {
      if (attempt.status === 'in_progress') return { status: 'in_progress', answered: answeredCount(), total: QUESTIONS.length };
      if (attempt.status === 'graded' && attempt.result) return { status: 'graded', score: attempt.result.score, answered: QUESTIONS.length, total: QUESTIONS.length };
      return { status: 'idle' };
    },
    reset() {
      if (activeWorker) { try { activeWorker.terminate(); } catch (err) { /* ignore */ } activeWorker = null; }
      if (ui.saveTimer) { clearTimeout(ui.saveTimer); ui.saveTimer = null; }
      try { localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
      attempt = freshAttempt();
      ui.grading = false; ui.dialog = null; ui.selfTest = null; ui.gradingState = null; ui.gradingError = ''; ui.lastSavedAt = 0;
      render();
      emitChange();
    }
  };
})();
