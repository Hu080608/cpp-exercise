/* 码上过 · 程序设计期末复习工作台
   纯静态、无依赖的复习应用。所有学习记录保存在浏览器的 localStorage 中。 */
(() => {
  'use strict';

  const data = window.COURSE_DATA;
  const main = document.getElementById('main');
  if (!data) {
    main.innerHTML = '<div class="empty-state"><div class="empty-art">!</div><h1 class="empty-title">题库数据未加载</h1><p class="empty-text">请先运行 npm run build，生成 docs/data/bank.js 后再打开页面。</p></div>';
    return;
  }

  const { chapters, knowledge, questions, scopeNote } = data;
  const kpMap = new Map(knowledge.map((k) => [k.id, k]));
  const chapterMap = new Map(chapters.map((c) => [c.id, c]));
  const qMap = new Map(questions.map((q) => [q.id, q]));
  const STORE_KEY = 'cpp-exam-progress-v1';
  const THEME_KEY = 'cpp-exam-theme';
  const PAGE_SIZE = 6;
  const TIME_LIMIT_MS = 1200;
  const VIEW_NAMES = { dashboard: '复习总览', bank: '题库演练', mistakes: '错题本', knowledge: '知识点清单', assessment: '综合考核' };
  const TYPE_LABEL = { fill: '填空', single: '单选', multi: '多选', code: '代码' };
  const TYPE_SHORT = { fill: '填', single: '单', multi: '多', code: '码' };
  const STATUS_LABEL = { AC: '通过', WA: '答案错误', TLE: '运行超时', RE: '运行错误', CE: '编译错误' };

  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    mistakes: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    play: '<path d="m8 5 11 7-11 7V5z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    capstone: '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>'
  };
  const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const normFill = (value) => String(value ?? '').replace(/\u00a0/g, ' ').replace(/\u3000/g, ' ').trim().replace(/\s+/g, ' ');
  const normalizeOutput = (text) => String(text ?? '').replace(/\r\n/g, '\n').split('\n').map((line) => line.replace(/[ \t]+$/g, '')).join('\n').trim().replace(/\n{3,}/g, '\n\n');

  /** 轻量 Markdown：只处理行内代码、**加粗** 和换行，所有内容均先转义。 */
  function inline(raw) {
    return String(raw ?? '').split(/(`[^`]+`)/g).map((part) => {
      if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) return `<code>${esc(part.slice(1, -1))}</code>`;
      return esc(part).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    }).join('');
  }

  function formatBytes(bytes) {
    if (bytes === null || bytes === undefined) return '—';
    if (bytes < 1024) return `${Math.round(bytes)} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (parsed && typeof parsed === 'object') {
        const results = parsed.results && typeof parsed.results === 'object' ? parsed.results : {};
        const code = parsed.code && typeof parsed.code === 'object' ? parsed.code : {};
        for (const key of Object.keys(results)) {
          const r = results[key];
          if (!qMap.has(key) || !r || !['correct', 'wrong'].includes(r.status)) delete results[key];
        }
        return { results, code };
      }
    } catch (err) { /* localStorage 不可用或数据损坏：使用空进度 */ }
    return { results: {}, code: {} };
  }
  let progress = loadProgress();
  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (err) { /* 无痕模式等场景下静默降级 */ }
  }

  const emptyFilters = () => ({ type: 'all', chapter: 'all', kp: 'all', status: 'all', search: '', page: 1 });
  let filters = emptyFilters();
  let view = 'dashboard';
  let mistakesPage = 1;
  let retrySet = new Set();
  let drafts = {};
  let codeResults = {};
  let activeJobs = {};
  let jobSeq = 0;
  let modalOpen = false;
  let toastTimer = null;
  let codeSaveTimer = null;

  function getStats() {
    const entries = Object.entries(progress.results).filter(([id]) => qMap.has(id));
    const correct = entries.filter(([, r]) => r.status === 'correct').length;
    const wrong = entries.filter(([, r]) => r.status === 'wrong').length;
    const answered = correct + wrong;
    return { correct, wrong, answered, accuracy: answered ? Math.round((correct / answered) * 100) : 0, total: questions.length };
  }

  function typeCount(type) {
    if (type === 'choice') return questions.filter((q) => q.type === 'single' || q.type === 'multi').length;
    return questions.filter((q) => q.type === type).length;
  }

  // ---------------------------------------------------------------------------
  // Routing & filters
  // ---------------------------------------------------------------------------
  const VALID_TYPES = ['all', 'fill', 'choice', 'code'];
  const VALID_STATUS = ['all', 'todo', 'correct', 'wrong'];

  function filtersFromParams(params) {
    const f = emptyFilters();
    const t = params.get('t');
    if (VALID_TYPES.includes(t)) f.type = t;
    const ch = Number(params.get('ch'));
    if (Number.isInteger(ch) && chapterMap.has(ch)) f.chapter = ch;
    const kp = params.get('kp');
    if (kp && kpMap.has(kp)) {
      if (f.chapter === 'all' || kpMap.get(kp).chapter === f.chapter) f.kp = kp;
    }
    const st = params.get('st');
    if (VALID_STATUS.includes(st)) f.status = st;
    const s = params.get('s');
    if (s) f.search = s.slice(0, 120);
    const p = Number(params.get('p'));
    if (Number.isInteger(p) && p > 0) f.page = p;
    return f;
  }

  function bankHash() {
    const params = new URLSearchParams();
    if (filters.type !== 'all') params.set('t', filters.type);
    if (filters.chapter !== 'all') params.set('ch', String(filters.chapter));
    if (filters.kp !== 'all') params.set('kp', filters.kp);
    if (filters.status !== 'all') params.set('st', filters.status);
    if (filters.search) params.set('s', filters.search);
    if (filters.page > 1) params.set('p', String(filters.page));
    const qs = params.toString();
    return '#bank' + (qs ? '?' + qs : '');
  }

  function hashForBank(overrides = {}) {
    const saved = filters;
    filters = { ...emptyFilters(), ...overrides };
    const result = bankHash();
    filters = saved;
    return result;
  }

  function parseLocation() {
    const raw = (location.hash || '#dashboard').replace(/^#\/?/, '');
    const pieces = raw.split('?');
    const name = pieces[0] || 'dashboard';
    view = Object.prototype.hasOwnProperty.call(VIEW_NAMES, name) ? name : 'dashboard';
    if (view === 'bank') filters = filtersFromParams(new URLSearchParams(pieces.slice(1).join('?') || ''));
  }

  function navigate(hash) {
    if (location.hash === hash) {
      parseLocation();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      location.hash = hash;
    }
  }

  function applyFilters(patch, { scroll = true } = {}) {
    filters = { ...filters, ...patch, page: 1 };
    history.replaceState(null, '', bankHash());
    renderApp();
    if (scroll) requestAnimationFrame(scrollToResults);
  }

  function scrollToResults() {
    const el = document.getElementById('results-top');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToCard(qid) {
    requestAnimationFrame(() => {
      const card = document.getElementById('card-' + qid);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  function filteredQuestions() {
    const term = filters.search.trim().toLowerCase();
    return questions.filter((q) => {
      if (filters.type !== 'all') {
        if (filters.type === 'choice') { if (q.type !== 'single' && q.type !== 'multi') return false; }
        else if (q.type !== filters.type) return false;
      }
      if (filters.chapter !== 'all' && q.chapter !== filters.chapter) return false;
      if (filters.kp !== 'all' && q.kp !== filters.kp) return false;
      if (filters.status !== 'all') {
        const r = progress.results[q.id];
        const current = !r ? 'todo' : r.status;
        if (current !== filters.status) return false;
      }
      if (term) {
        const kp = kpMap.get(q.kp);
        const haystack = [q.id, q.title || '', q.stem, q.explanation || '', kp ? kp.title : '', ...(q.options || [])].join(' ').toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }

  // ---------------------------------------------------------------------------
  // Shell: sidebar, topbar, toast, modal
  // ---------------------------------------------------------------------------
  function renderSidebar() {
    const stats = getStats();
    const pct = Math.round((stats.answered / stats.total) * 100);
    const examSummary = window.AssessmentExamUI && typeof window.AssessmentExamUI.getSummary === 'function' ? window.AssessmentExamUI.getSummary() : null;
    let assessmentBadge = 'NEW';
    let assessmentHot = true;
    if (examSummary && examSummary.status === 'in_progress') {
      assessmentBadge = `${examSummary.answered}/${examSummary.total}`;
    } else if (examSummary && examSummary.status === 'graded') {
      assessmentBadge = `${Math.round(examSummary.score * 10) / 10}分`;
      assessmentHot = false;
    }
    const items = [
      { id: 'dashboard', href: '#dashboard', label: '复习总览', icon: 'grid', count: null },
      { id: 'bank', href: '#bank', label: '题库演练', icon: 'list', count: questions.length },
      { id: 'mistakes', href: '#mistakes', label: '错题本', icon: 'mistakes', count: stats.wrong, hot: stats.wrong > 0 },
      { id: 'knowledge', href: '#knowledge', label: '知识点清单', icon: 'book', count: knowledge.length },
      { id: 'assessment', href: '#assessment', label: '综合考核', icon: 'capstone', count: assessmentBadge, hot: assessmentHot }
    ];
    document.getElementById('sidebar').innerHTML = `
      <a class="brand" href="#dashboard" aria-label="码上过 首页">
        <span class="brand-mark" aria-hidden="true">CPP</span>
        <span class="brand-text"><strong>码上过</strong><small>FINAL REVIEW LAB</small></span>
      </a>
      <p class="nav-label">复习工作台 / DESK</p>
      <nav class="side-nav" aria-label="复习功能">
        ${items.map((it) => `<a class="nav-link ${view === it.id ? 'is-active' : ''}" href="${it.href}" ${view === it.id ? 'aria-current="page"' : ''}>${icon(it.icon, 18)}<span>${it.label}</span>${it.count !== null ? `<span class="nav-count ${it.hot ? 'is-hot' : ''}">${it.count}</span>` : ''}</a>`).join('')}
      </nav>
      <div class="sidebar-card">
        <div class="sidebar-card-head"><span>本轮复习进度</span><strong>${pct}%</strong></div>
        <div class="sidebar-bar" role="progressbar" aria-label="已作答进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
        <p>已作答 <strong>${stats.answered} / ${stats.total}</strong> 题，已答对 <strong>${stats.correct}</strong> 题。错题会留给下一轮的自己。</p>
        <button type="button" class="sidebar-reset" data-action="reset-progress">${icon('reset', 13)} 重置刷题记录</button>
      </div>
      <div class="sidebar-foot"><span>JSCPP · LOCAL ONLY</span><span>V1.0</span></div>`;
  }

  function renderTopbar() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const searchValue = view === 'bank' ? filters.search : '';
    document.getElementById('topbar').innerHTML = `
      <div class="topbar-left">
        <button type="button" class="icon-btn menu-btn" data-action="toggle-sidebar" aria-label="打开导航菜单" aria-controls="sidebar">${icon('menu', 19)}</button>
        <div class="breadcrumb"><span class="crumb-root">复习工作台</span><span class="slash">/</span><strong>${VIEW_NAMES[view]}</strong></div>
      </div>
      <div class="topbar-right">
        <form class="topbar-search" id="global-search-form" role="search">
          ${icon('search', 15)}
          <input id="global-search" type="search" placeholder="搜索题干、知识点…" aria-label="搜索题库" value="${esc(searchValue)}" autocomplete="off">
          <kbd>↵</kbd>
        </form>
        <button type="button" class="icon-btn theme-btn" data-action="toggle-theme" aria-label="切换为${isDark ? '浅色' : '深色'}主题" aria-pressed="${isDark}">
          ${icon(isDark ? 'sun' : 'moon', 16)}<span>${isDark ? '浅色' : '深色'}</span>
        </button>
      </div>`;
  }

  function toast(message, type = 'info') {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.toggle('is-error', type === 'error');
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 3200);
  }

  function openResetModal() {
    modalOpen = true;
    document.getElementById('modal-root').innerHTML = `
      <div class="modal-backdrop" data-action="modal-backdrop">
        <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-kicker">RESET / 重新刷题</div>
          <h2 class="modal-title" id="modal-title">清空题库的作答记录？</h2>
          <p class="modal-text">已答题结果、错题本和保存的代码草稿都会被清空，且无法恢复。综合考核的勾选与自评、题库和主题设置不会受影响。</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-soft btn-sm" data-action="cancel-reset">保留记录</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="confirm-reset">确认清空</button>
          </div>
        </section>
      </div>`;
    const btn = document.querySelector('[data-action="cancel-reset"]');
    if (btn) btn.focus();
  }

  function closeModal() {
    modalOpen = false;
    document.getElementById('modal-root').innerHTML = '';
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('sidebar-scrim').hidden = true;
    document.body.style.overflow = '';
  }

  function renderApp() {
    renderSidebar();
    renderTopbar();
    renderMain();
  }

  function renderMain() {
    if (view === 'bank') { renderBank(); return; }
    if (view === 'mistakes') { renderMistakes(); return; }
    if (view === 'knowledge') { renderKnowledge(); return; }
    if (view === 'assessment' && window.AssessmentUI && typeof window.AssessmentUI.render === 'function') {
      window.AssessmentUI.render(main);
      return;
    }
    renderDashboard();
  }

  // ---------------------------------------------------------------------------
  // Dashboard
  // ---------------------------------------------------------------------------
  function renderDashboard() {
    const stats = getStats();
    const pct = Math.round((stats.answered / stats.total) * 100);
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - stats.answered / stats.total);
    let ticketBig = '从第一题开始，<br>把未知变已知。';
    if (stats.answered === stats.total) ticketBig = '全部作答完成，<br>回去看看错题。';
    else if (stats.answered > 0) ticketBig = '下一站，<br>把错题清零。';
    const chapterRows = chapters.map((c) => {
      const qs = questions.filter((q) => q.chapter === c.id);
      const answered = qs.filter((q) => progress.results[q.id]).length;
      const correct = qs.filter((q) => progress.results[q.id]?.status === 'correct').length;
      const cpct = Math.round((answered / qs.length) * 100);
      return `<a class="chapter-row" href="#bank?ch=${c.id}" aria-label="第${c.id}章 ${esc(c.title)}，已答 ${answered}/${qs.length} 题">
        <span class="chapter-index">0${c.id}</span>
        <span class="chapter-info">
          <span class="chapter-title-line"><span class="chapter-name">${esc(c.title)}</span><span class="chapter-short">${esc(c.short)}</span></span>
          <span class="chapter-meta"><span class="chapter-bar"><i style="width:${cpct}%"></i></span><span>已答 ${answered}/${qs.length} · 答对 ${correct}</span></span>
        </span>
        <span class="chapter-progress-num">${cpct}%</span><span class="chapter-arrow" aria-hidden="true">→</span>
      </a>`;
    }).join('');
    main.innerHTML = `
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow"><span class="eyebrow-mark"></span>FINAL REVIEW · 程序设计期末复习</div>
          <h1>把期末，写成一次<br><em>可验证的通过。</em></h1>
          <p class="hero-lead">从进制补码到继承构造顺序，用 <strong>${knowledge.length} 个知识点</strong>、<strong>${questions.length} 道题</strong>和一个真正能运行 C++ 的浏览器沙箱，把「我看懂了」变成「我做对了」。</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#bank">开始刷题 ${icon('arrow', 16)}</a>
            <a class="btn btn-ghost" href="#assessment">综合考核 ${icon('arrow', 15)}</a>
            <a class="btn btn-ghost" href="#knowledge">查看知识清单</a>
          </div>
          <div class="hero-proof">
            <span class="proof-item"><strong>7</strong> 章</span>
            <span class="proof-item"><strong>${knowledge.length}</strong> 知识点</span>
            <span class="proof-item"><strong>${questions.length}</strong> 道题</span>
            <span class="proof-item"><strong>100%</strong> 前端运行</span>
          </div>
        </div>
        <div class="hero-ticket" aria-label="答题卡进度">
          <div class="ticket-head"><span>ANSWER SHEET / 答题卡</span><span class="ticket-no">NO. 0001</span></div>
          <div class="ticket-main">
            <div class="ticket-ring">
              <svg viewBox="0 0 126 126" aria-hidden="true"><circle class="ring-track" cx="63" cy="63" r="${radius}"/><circle class="ring-fill" cx="63" cy="63" r="${radius}" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/></svg>
              <div class="ticket-ring-inner"><strong>${pct}%</strong><span>已作答</span></div>
            </div>
            <div class="ticket-copy">
              <div class="small">TODAY'S MISSION</div>
              <div class="big">${ticketBig}</div>
              <p>每次交卷都会留下痕迹：答对点亮一格，答错自动收进错题本。</p>
            </div>
          </div>
          <div class="ticket-metrics">
            <div class="ticket-metric"><strong>${stats.correct}</strong><span>已答对</span></div>
            <div class="ticket-metric"><strong>${stats.accuracy}%</strong><span>正确率</span></div>
            <div class="ticket-metric"><strong>${stats.wrong}</strong><span>待订正</span></div>
          </div>
          <div class="ticket-barcode" aria-hidden="true"></div>
          <div class="ticket-foot"><span>PROGRAMMING · C++</span><span>KEEP GOING ————→</span></div>
        </div>
      </section>

      <section class="section" aria-labelledby="choose-title">
        <div class="section-head"><div><div class="section-kicker">01 / PRACTICE</div><h2 class="section-title" id="choose-title">三种题型，一张复习桌</h2></div><p class="section-desc">点开任意一种，直接从对应题型开始。</p></div>
        <div class="type-grid">
          <a class="type-card type-fill" href="#bank?t=fill">
            <div class="type-top"><span class="type-index">TYPE 01</span><span class="type-count">${typeCount('fill')}<small>题</small></span></div>
            <h3 class="type-name">概念填空</h3><p class="type-desc">关键字 · 表达式 · 运行结果，填完立刻判分。</p>
            <div class="type-foot"><span>即时判分，解析紧随其后</span><span class="type-arrow">→</span></div>
          </a>
          <a class="type-card type-choice" href="#bank?t=choice">
            <div class="type-top"><span class="type-index">TYPE 02</span><span class="type-count">${typeCount('choice')}<small>题</small></span></div>
            <h3 class="type-name">选择判断</h3><p class="type-desc">${questions.filter((q) => q.type === 'single').length} 道单选 · ${questions.filter((q) => q.type === 'multi').length} 道多选，辨析相似概念。</p>
            <div class="type-foot"><span>每个选项，都是一次判断</span><span class="type-arrow">→</span></div>
          </a>
          <a class="type-card type-code" href="#bank?t=code">
            <div class="type-top"><span class="type-index">TYPE 03</span><span class="type-count">${typeCount('code')}<small>题</small></span></div>
            <h3 class="type-name">在线代码</h3><p class="type-desc">在浏览器里写 C++，跑样例、看判题结果。</p>
            <div class="type-foot"><span>AC · WA · TLE · RE · CE</span><span class="type-arrow">→</span></div>
          </a>
        </div>
      </section>

      <section class="section dash-grid" aria-label="章节进度与复习方法">
        <div class="panel">
          <div class="panel-head"><h2 class="panel-title">七章进度</h2><span class="panel-hint">READING MAP / 点击进入章节</span></div>
          <div class="chapter-progress-list">${chapterRows}</div>
        </div>
        <aside class="method-card">
          <div class="section-kicker">HOW TO USE / 三轮复习法</div>
          <h2 class="panel-title">别从第一题硬啃到最后一题</h2>
          <div class="method-list">
            <div class="method-step"><span class="method-num">01</span><div><strong>先读地图</strong><p>打开知识点清单，先看 29 个重点，知道每一章到底在考什么。</p></div></div>
            <div class="method-step"><span class="method-num">02</span><div><strong>按章刷题</strong><p>一次锁定一章，从填空到代码，让每个知识点至少对过一次。</p></div></div>
            <div class="method-step"><span class="method-num">03</span><div><strong>错题回炉</strong><p>只看错题本，把「差一点」变成真正掌握，再挑战在线判题。</p></div></div>
          </div>
          <a class="btn btn-ghost btn-block" href="#knowledge">打开知识点清单 ${icon('arrow', 15)}</a>
        </aside>
      </section>

      <div class="source-note">${icon('info', 16)}<div><strong>覆盖口径 · 我们考什么</strong><br>${esc(scopeNote)}</div></div>
      <div class="page-footnote"><span>码上过 · FINAL REVIEW LAB</span><span>答题进度只保存在当前浏览器 · 无需登录</span></div>`;
  }

  // ---------------------------------------------------------------------------
  // Question cards (fill / single / multi)
  // ---------------------------------------------------------------------------
  function pillForType(type) { return `<span class="pill pill-${type}">${TYPE_LABEL[type]}</span>`; }

  function fillReview(q, result) {
    const correct = result.status === 'correct';
    return `<div class="review ${correct ? 'is-correct' : 'is-wrong'}">
      <div class="review-banner ${correct ? 'is-correct' : 'is-wrong'}"><span class="result-mark">${correct ? '✓' : '×'}</span>${correct ? '回答正确，保持这个手感。' : '答错了，把这个易混点记下来。'}<small>即时判分</small></div>
      <div class="answer-compare">
        ${correct ? '' : `<span class="picked"><strong>你的答案</strong><code>${esc(result.answer)}</code></span>`}
        <span class="expected"><strong>参考答案</strong><code>${esc(q.answer)}</code></span>
      </div>
      <div class="explanation"><div class="explanation-title">EXPLANATION / 解析</div><p>${inline(q.explanation)}</p></div>
      <div class="retry-row"><button type="button" class="retry-btn" data-action="retry" data-qid="${q.id}">${icon('refresh', 12)} 再做一次</button></div>
    </div>`;
  }

  function choiceOptionsHtml(q, result) {
    const reviewed = !!result;
    const answer = q.answer || '';
    const picked = reviewed ? String(result.answer || '') : '';
    const isSingleFresh = !reviewed && q.type === 'single';
    return `<div class="options-list" role="${q.type === 'single' ? 'group' : 'group'}" aria-label="选项">${q.options.map((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      let cls = 'option';
      let inner = `<span class="option-key">${letter}</span><span class="option-text">${inline(opt)}</span>`;
      if (reviewed) {
        if (answer.includes(letter)) cls += ' is-correct';
        else if (picked.includes(letter)) cls += ' is-wrong';
        return `<div class="${cls}">${inner}</div>`;
      }
      if (isSingleFresh) {
        return `<button type="button" class="${cls}" data-action="choose" data-qid="${q.id}" data-choice="${letter}">${inner}</button>`;
      }
      const checked = (drafts[q.id] || '').includes(letter) ? ' checked' : '';
      return `<label class="${cls}"><input type="checkbox" data-multi-choice="true" data-qid="${q.id}" value="${letter}"${checked}><span class="option-key">${letter}</span><span class="option-text">${inline(opt)}</span></label>`;
    }).join('')}</div>`;
  }

  function choiceReview(q, result) {
    const correct = result.status === 'correct';
    const triedMaybe = String(result.answer || '') || '（未选择）';
    return `<div class="review ${correct ? 'is-correct' : 'is-wrong'}">
      <div class="review-banner ${correct ? 'is-correct' : 'is-wrong'}"><span class="result-mark">${correct ? '✓' : '×'}</span>${correct ? '判断正确，概念边界很清晰。' : '选项有陷阱，对照解析再想一遍。'}<small>${q.type === 'multi' ? '多选题' : '单选题'}</small></div>
      <div class="answer-compare">
        ${correct ? '' : `<span class="picked"><strong>你的选择</strong><code>${esc(triedMaybe)}</code></span>`}
        <span class="expected"><strong>正确答案</strong><code>${esc(q.answer)}</code></span>
      </div>
      <div class="explanation"><div class="explanation-title">EXPLANATION / 解析</div><p>${inline(q.explanation)}</p></div>
      <div class="retry-row"><button type="button" class="retry-btn" data-action="retry" data-qid="${q.id}">${icon('refresh', 12)} 再做一次</button></div>
    </div>`;
  }

  function questionCard(q) {
    if (q.type === 'code') return codeCard(q);
    const kp = kpMap.get(q.kp);
    const result = progress.results[q.id];
    const isRetry = retrySet.has(q.id);
    const reviewed = result && !isRetry;
    const statusHtml = reviewed
      ? `<span class="q-status-badge is-${result.status}">${icon(result.status === 'correct' ? 'check' : 'x', 14)} ${result.status === 'correct' ? '已答对' : '待订正'}</span>`
      : isRetry ? '<span class="q-status-badge">重做中</span>' : '<span class="q-status-badge">未作答</span>';
    let body = '';
    if (q.type === 'fill') {
      body = reviewed ? fillReview(q, result) : `<form class="fill-form" data-form="fill" data-qid="${q.id}" novalidate>
        <label class="sr-only" for="fill-${q.id}">第 ${q.id.slice(1)} 题的填空答案</label>
        <input class="answer-input" id="fill-${q.id}" name="answer" type="text" placeholder="在这里输入答案…" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="btn btn-primary" type="submit">提交判分</button>
        <span class="input-hint">按 <kbd>Enter</kbd> 快速提交 · 忽略首尾空白与多余空格，区分大小写</span>
      </form>`;
    } else if (q.type === 'single') {
      body = choiceOptionsHtml(q, reviewed ? result : null) + (reviewed ? choiceReview(q, result) : '');
    } else if (q.type === 'multi') {
      body = `<form data-form="multi" data-qid="${q.id}" novalidate>${choiceOptionsHtml(q, reviewed ? result : null)}${reviewed ? '' : `<div class="multi-submit"><button class="btn btn-primary btn-sm" type="submit">提交答案</button><span class="multi-tip" id="multi-count-${q.id}">${drafts[q.id] && drafts[q.id].length ? `已选 ${drafts[q.id].length} 项` : '多选题 · 少选、多选、错选均不得分'}</span></div>`}</form>${reviewed ? choiceReview(q, result) : ''}`;
    }
    return `<article class="qcard ${result && !isRetry ? 'is-' + result.status : ''}" id="card-${q.id}" data-qid="${q.id}">
      <header class="q-head">
        <div class="q-meta"><span class="q-no">Q${q.id.slice(1)}</span>${pillForType(q.type)}<span class="pill pill-${kp.level}">${kp.level === 'core' ? '重点' : '基础'}</span><span class="q-kp">${esc(kp.title)}</span></div>
        ${statusHtml}
      </header>
      <div class="q-body"><div class="q-stem">${inline(q.stem)}</div>${body}</div>
    </article>`;
  }

  // ---------------------------------------------------------------------------
  // Code workspace
  // ---------------------------------------------------------------------------
  function codeResultState(q) {
    if (activeJobs[q.id]) return activeJobs[q.id];
    return codeResults[q.id] || null;
  }

  function verdictClass(status) {
    if (status === 'AC' || status === 'PASS') return 'ok';
    if (status === 'pending') return 'pending';
    return 'bad';
  }

  function renderRunPanel(q, state) {
    const total = state.tests.length;
    const sampleCount = q.samples.length;
    const results = state.results || [];
    const done = !!state.done;
    const getResult = (i) => results[i] || null;
    const passed = results.filter((r) => r && r.status === 'AC').length;
    const finished = results.filter(Boolean).length;
    const failing = results.find((r) => r && r.status !== 'AC') || null;
    let stamp = '…';
    let stampText = '运行中';
    let detail = `正在解释执行，已完成 ${finished} / ${total} 个${state.mode === 'run' ? '样例' : '测试点'}…`;
    let overall = 'pending';
    if (done) {
      const all = results.length === total && results.every((r) => r && r.status === 'AC');
      if (state.mode === 'run') {
        overall = all ? 'PASS' : (failing ? failing.status : 'WA');
        stamp = all ? 'PASS' : overall;
        stampText = all ? '样例全部通过' : '样例未通过';
        detail = all ? `${passed} / ${total} 个样例通过。提交后会运行全部 ${q.tests.length} 个测试点。` : `${passed} / ${total} 个样例通过；${STATUS_LABEL[overall] || overall}。`;
      } else {
        overall = all ? 'AC' : (failing ? failing.status : 'WA');
        stamp = overall;
        stampText = all ? '全部测试点通过' : ({ WA: '答案错误', TLE: '运行超时', RE: '运行错误', CE: '编译错误' }[overall] || '未通过');
        detail = all ? `${passed} / ${total} 个测试点全部通过，本题已记为答对。` : `通过 ${passed} / ${total} 个测试点；${stampText}。`;
      }
    }
    const totalTime = results.filter(Boolean).reduce((sum, r) => sum + (r.timeMs || 0), 0);
    const maxMemory = results.filter(Boolean).reduce((max, r) => Math.max(max, r.memoryBytes || 0), 0);
    const memoryAvailable = results.some((r) => r && r.memoryAvailable);
    const timeLabel = state.mode === 'run' ? '样例' : '测试点';
    const rows = state.tests.map((test, i) => {
      const r = getResult(i);
      const isSample = i < sampleCount;
      const label = isSample ? `样例 ${i + 1}` : `测试点 ${i + 1}`;
      const status = r ? r.status : 'pending';
      const tone = status === 'AC' ? 'ok' : status === 'pending' ? 'pending' : 'bad';
      const sign = status === 'AC' ? '✓' : status === 'pending' ? '…' : '×';
      let extra = '';
      if (isSample) {
        const expected = normalizeOutput(test.output);
        const actual = r ? (r.output || '').replace(/\r\n/g, '\n') : '';
        extra = `<details class="test-detail"${status !== 'AC' && r ? ' open' : ''}><summary>查看样例输入、期望输出与实际输出</summary><div class="test-io">
          <div class="test-io-col"><span>输入 / INPUT</span><pre>${esc(test.input.replace(/\n$/, ''))}</pre></div>
          <div class="test-io-col"><span>期望输出 / EXPECTED</span><pre>${esc(expected)}</pre></div>
          <div class="test-io-col"><span>实际输出 / YOURS</span><pre>${r ? esc(actual.replace(/\n+$/, '') || '（无输出）') + (r.outputTruncated ? '\n…' : '') : '运行中…'}</pre></div>
        </div></details>`;
      }
      return `<div class="test-row ${tone}"><span class="test-sign">${sign}</span><span class="test-name">${label}</span><span class="test-status">${status === 'pending' ? '运行中…' : STATUS_LABEL[status] || status}</span><span class="test-time">${r ? `${r.timeMs} ms` : ''}</span>${extra}</div>`;
    }).join('');
    const error = results.find((r) => r && r.error);
    return `<div class="verdict-box ${done ? verdictClass(overall) : 'pending'}">
      <div class="verdict-summary">
        <span class="verdict-stamp ${done ? verdictClass(overall) : 'pending'}">${stamp}</span>
        <div class="verdict-main"><strong>${done ? stampText : '正在运行…'}</strong><span>${detail}</span></div>
        <div class="verdict-meta"><span>${done ? `总耗时 ${totalTime} ms` : `时限 ${TIME_LIMIT_MS} ms / ${timeLabel}`}<br><span>${done ? (memoryAvailable ? `JS 堆增量 ${formatBytes(maxMemory)}` : '内存 —（此浏览器未提供）') : '内存统计准备中'}</span></span></div>
      </div>
      ${done ? `<div class="test-list">${rows}</div>` : ''}
      ${error ? `<pre class="error-text" aria-label="错误信息">${esc(error.error)}</pre>` : ''}
    </div>`;
  }

  function resultPlaceholder(q) {
    const result = progress.results[q.id];
    if (result && result.source === 'code') {
      const status = result.answer || (result.status === 'correct' ? 'AC' : 'WA');
      const cls = result.status === 'correct' ? 'ok' : 'bad';
      return `<div class="verdict-box ${cls}"><div class="verdict-summary"><span class="verdict-stamp ${cls}">${esc(status)}</span><div class="verdict-main"><strong>上次提交：${STATUS_LABEL[status] || status}</strong><span>${result.status === 'correct' ? '这道题已经答对。重新运行可查看当前结果。' : '这道题还在错题本里，修改代码后重新提交吧。'}</span></div></div></div>`;
    }
    return `<div class="result-placeholder">还没有运行结果。先点「运行样例」检查格式，再点「提交判题」运行全部隐藏测试点。</div>`;
  }

  function gutterFor(code) {
    const lines = String(code || '').split('\n').length;
    return Array.from({ length: Math.max(1, lines) }, (_, i) => i + 1).join('\n');
  }

  function codeCard(q) {
    const kp = kpMap.get(q.kp);
    const result = progress.results[q.id];
    const code = progress.code[q.id] ?? q.starter;
    const state = codeResultState(q);
    const running = !!activeJobs[q.id];
    const statusHtml = result
      ? `<span class="q-status-badge is-${result.status}">${icon(result.status === 'correct' ? 'check' : 'x', 14)} ${result.status === 'correct' ? '已答对' : '待订正'}</span>`
      : '<span class="q-status-badge">在线判题</span>';
    const sampleHtml = q.samples.map((s, i) => `<div class="sample">
      <div class="sample-head"><span>样例 ${i + 1}</span><span>${i === 0 ? '与首个测试点一致' : '公开样例'}</span></div>
      <div class="sample-io">
        <div class="sample-block"><span class="sample-label">输入 INPUT</span><pre class="code-pre">${esc(s.input.replace(/\n$/, ''))}</pre></div>
        <div class="sample-block"><span class="sample-label">输出 OUTPUT</span><pre class="code-pre">${esc(s.output.replace(/\n$/, ''))}</pre></div>
      </div>
    </div>`).join('');
    const resultHtml = state ? renderRunPanel(q, state) : resultPlaceholder(q);
    return `<article class="qcard code-card ${result ? 'is-' + result.status : ''}" id="card-${q.id}" data-qid="${q.id}">
      <header class="q-head">
        <div class="q-meta"><span class="q-no">Q${q.id.slice(1)}</span>${pillForType('code')}<span class="pill pill-${kp.level}">${kp.level === 'core' ? '重点' : '基础'}</span><span class="q-kp">${esc(kp.title)}</span></div>
        ${statusHtml}
      </header>
      <div class="q-body">
        <h3 class="code-title">${esc(q.title)}</h3>
        <div class="q-stem">${inline(q.stem)}</div>
        <div class="code-layout">
          <section class="problem-pane" aria-label="题目说明与样例">
            <div class="io-grid">
              <div class="io-item"><span class="io-label">输入格式 / INPUT</span><div class="io-text">${inline(q.input)}</div></div>
              <div class="io-item"><span class="io-label">输出格式 / OUTPUT</span><div class="io-text">${inline(q.output)}</div></div>
            </div>
            <div class="problem-label">SAMPLES / 输入输出样例</div>
            <div class="samples">${sampleHtml}</div>
            <details class="reference-details"><summary>查看参考解答与解题解析（先自己试一试）</summary><div class="reference-body">
              <pre class="code-pre">${esc(q.reference)}</pre><p>${inline(q.explanation)}</p>
            </div></details>
          </section>
          <section class="editor-pane" aria-label="C++ 代码编辑器与判题">
            <div class="editor-frame">
              <div class="editor-head"><span class="editor-dot"></span><span class="editor-dot"></span><span class="editor-dot"></span><span class="editor-file">solution.cpp</span><span class="editor-lang">C++ · JSCPP</span></div>
              <div class="editor-shell">
                <pre class="code-gutter" id="gutter-${q.id}" aria-hidden="true">${gutterFor(code)}</pre>
                <textarea class="code-editor" id="editor-${q.id}" data-qid="${q.id}" aria-label="${esc(q.title)}的 C++ 代码编辑器" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" wrap="off">${esc(code)}</textarea>
              </div>
              <div class="editor-toolbar">
                <button type="button" class="run-btn ghost" data-action="run-code" data-qid="${q.id}" data-mode="run" ${running ? 'disabled' : ''}>${icon('play', 13)} 运行样例</button>
                <button type="button" class="run-btn primary" data-action="run-code" data-qid="${q.id}" data-mode="submit" ${running ? 'disabled' : ''}>${icon('send', 13)} 提交判题</button>
                <button type="button" class="reset-code" data-action="reset-code" data-qid="${q.id}" ${running ? 'disabled' : ''}>${icon('reset', 12)} 还原初始代码</button>
              </div>
            </div>
            <div class="limits-line"><span>时限 ${TIME_LIMIT_MS} ms / 测试点</span><span>输出上限 64 KB</span><span>Code 不出浏览器</span><span>Ctrl + Enter 运行</span></div>
            <div class="run-result" id="result-${q.id}" aria-live="polite">${resultHtml}</div>
          </section>
        </div>
        <div class="sandbox-note"><strong>沙箱说明与边界：</strong>本题在浏览器 Worker 中用 JSCPP <em>解释执行</em>，代码不会上传到服务器，也不是真正的 g++ 编译。适合课程范围内的过程式 C++ 与数组、字符、指针等基础语法；对结构体、<code>new/delete</code>、STL、模板、异常等支持不完整。判题会忽略行末空格、末尾空行，以及输出末尾的多余空行；只比对输出，不检查写法。内存列显示 Chrome 提供的 JS 堆增量，浏览器不提供时显示「—」，不是硬性内存限制。请以本地 g++ 作为最终标准。</div>
      </div>
    </article>`;
  }

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------
  function paginationHtml(total, page, action) {
    const pages = Math.ceil(total / PAGE_SIZE);
    if (pages <= 1) return '';
    const nums = new Set([1, pages, page - 1, page, page + 1]);
    const clean = [...nums].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
    let inner = '';
    let previous = 0;
    for (const n of clean) {
      if (previous && n - previous > 1) inner += '<span class="page-ellipsis">…</span>';
      inner += `<button type="button" class="page-btn ${n === page ? 'is-active' : ''}" data-action="${action}" data-page="${n}" ${n === page ? 'aria-current="page"' : ''} aria-label="第 ${n} 页">${n}</button>`;
      previous = n;
    }
    return `<nav class="pagination" aria-label="题目分页">
      <button type="button" class="page-btn" data-action="${action}" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="上一页">‹</button>
      ${inner}
      <button type="button" class="page-btn" data-action="${action}" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="下一页">›</button>
    </nav>`;
  }

  function emptyResultsHtml() {
    return `<div class="empty-state"><div class="empty-art" aria-hidden="true">∅</div><h2 class="empty-title">这里暂时没有题目</h2><p class="empty-text">换一个关键词，或者放宽章节、题型、作答状态筛选。已作答的题还可以按「已答对 / 待订正」找回来。</p><button type="button" class="btn btn-primary btn-sm" data-action="clear-filters">清除全部筛选</button></div>`;
  }

  // ---------------------------------------------------------------------------
  // Bank view
  // ---------------------------------------------------------------------------
  function buildBankMain() {
    const kpOptions = knowledge.map((k) => `<option value="${k.id}" ${filters.kp === k.id ? 'selected' : ''}>${esc(k.id)} · ${esc(k.title)}</option>`).join('');
    const chapterOptions = chapters.map((c) => `<option value="${c.id}" ${filters.chapter === c.id ? 'selected' : ''}>第 ${c.id} 章 · ${esc(c.short)}</option>`).join('');
    const typeTabs = [['all', '全部'], ['fill', '填空'], ['choice', '选择'], ['code', '代码']].map(([key, label]) =>
      `<button type="button" class="type-tab ${filters.type === key ? 'is-active' : ''}" data-action="filter-type" data-type="${key}" aria-pressed="${filters.type === key}">${label}<b>${key === 'all' ? questions.length : typeCount(key)}</b></button>`).join('');
    const chapterPills = `<button type="button" class="chapter-pill ${filters.chapter === 'all' ? 'is-active' : ''}" data-action="filter-chapter" data-chapter="all">全部章节</button>` + chapters.map((c) =>
      `<button type="button" class="chapter-pill ${filters.chapter === c.id ? 'is-active' : ''}" data-action="filter-chapter" data-chapter="${c.id}"><b>0${c.id}</b>${esc(c.short)}</button>`).join('');
    const active = filters.type !== 'all' || filters.chapter !== 'all' || filters.kp !== 'all' || filters.status !== 'all' || filters.search;
    return `<div class="page-head">
        <div><div class="eyebrow"><span class="eyebrow-mark"></span>PRACTICE / 题库演练</div><h1 class="page-title">今天，练哪一道？</h1><p class="page-desc">按题型、章节、知识点或作答状态收窄范围。填空题和选择题提交即判分并展开解析，代码题进入浏览器沙箱。</p></div>
        <div class="head-stat"><div><strong>${questions.length}</strong><span>题库总量</span></div><div><strong>${knowledge.length}</strong><span>知识点覆盖</span></div></div>
      </div>
      <section class="filter-panel" aria-label="题库筛选">
        <div class="type-tabs" role="group" aria-label="按题型筛选">${typeTabs}</div>
        <div class="filter-row">
          <label class="search-field">${icon('search', 15)}<span class="sr-only">搜索题目</span><input id="bank-search" type="search" placeholder="搜索题干、解析、题号（如 q012）…" value="${esc(filters.search)}" autocomplete="off"></label>
          <label class="select-field"><span class="select-label">作答状态 / STATUS</span><select id="filter-status" class="filter-select"><option value="all" ${filters.status === 'all' ? 'selected' : ''}>全部状态</option><option value="todo" ${filters.status === 'todo' ? 'selected' : ''}>未作答</option><option value="correct" ${filters.status === 'correct' ? 'selected' : ''}>已答对</option><option value="wrong" ${filters.status === 'wrong' ? 'selected' : ''}>待订正</option></select></label>
          <label class="select-field"><span class="select-label">章节 / CHAPTER</span><select id="filter-chapter" class="filter-select"><option value="all" ${filters.chapter === 'all' ? 'selected' : ''}>全部章节</option>${chapterOptions}</select></label>
          <label class="select-field kp-select"><span class="select-label">知识点 / TOPIC</span><select id="filter-kp" class="filter-select"><option value="all" ${filters.kp === 'all' ? 'selected' : ''}>全部知识点（${knowledge.length}）</option>${kpOptions}</select></label>
          <button type="button" class="clear-filters" data-action="clear-filters" ${active ? '' : 'hidden'}>× 清除筛选</button>
        </div>
        <div class="chapter-pills" role="group" aria-label="按章筛选">${chapterPills}</div>
      </section>
      <div class="results-head" id="results-top"><span id="result-count"></span><span class="results-page" id="result-page"></span></div>
      <div id="question-results" class="question-list"></div>
      <div id="pagination-root"></div>`;
  }

  function bankResultsFragment() {
    const all = filteredQuestions();
    const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    filters.page = Math.min(Math.max(1, filters.page), pages);
    const start = (filters.page - 1) * PAGE_SIZE;
    const pageItems = all.slice(start, start + PAGE_SIZE);
    return {
      total: all.length, page: filters.page, pages,
      countHtml: `找到 <strong>${all.length}</strong> 道题${all.length !== questions.length ? `，题库共 ${questions.length} 道` : ''}`,
      pageHtml: all.length ? `第 ${filters.page} / ${pages} 页` : '',
      listHtml: pageItems.length ? pageItems.map(questionCard).join('') : emptyResultsHtml(),
      pagination: paginationHtml(all.length, filters.page, 'page')
    };
  }

  function renderBank() {
    main.innerHTML = buildBankMain();
    updateBankResults();
    history.replaceState(null, '', bankHash());
  }

  function updateBankResults() {
    const frag = bankResultsFragment();
    const count = document.getElementById('result-count');
    const page = document.getElementById('result-page');
    const list = document.getElementById('question-results');
    const pager = document.getElementById('pagination-root');
    const clear = document.querySelector('.clear-filters');
    const hasFilter = filters.type !== 'all' || filters.chapter !== 'all' || filters.kp !== 'all' || filters.status !== 'all' || Boolean(filters.search);
    if (clear) clear.hidden = !hasFilter;
    if (count) count.innerHTML = frag.countHtml;
    if (page) page.textContent = frag.pageHtml;
    if (list) list.innerHTML = frag.listHtml;
    if (pager) pager.innerHTML = frag.pagination;
  }

  // ---------------------------------------------------------------------------
  // Mistakes view
  // ---------------------------------------------------------------------------
  function renderMistakes() {
    const stats = getStats();
    const wrong = questions.filter((q) => progress.results[q.id]?.status === 'wrong').sort((a, b) => (progress.results[b.id].at || 0) - (progress.results[a.id].at || 0));
    const pages = Math.max(1, Math.ceil(wrong.length / PAGE_SIZE));
    mistakesPage = Math.min(Math.max(1, mistakesPage), pages);
    const start = (mistakesPage - 1) * PAGE_SIZE;
    const current = wrong.slice(start, start + PAGE_SIZE);
    const body = wrong.length
      ? `<div class="mistakes-summary"><strong>${wrong.length}</strong> 道题等你亲手订正</div>
         <div class="mistakes-tip">这里只收录最近一次作答为「待订正」的题。看完解析后点「再做一次」，重新答对就会自动移出错题本；代码题需重新提交并拿到 AC。</div>
         <div class="question-list">${current.map(questionCard).join('')}</div>${paginationHtml(wrong.length, mistakesPage, 'mistakes-page')}`
      : `<div class="empty-state"><div class="empty-art" aria-hidden="true">0</div><h2 class="empty-title">错题本目前是空的</h2><p class="empty-text">这很好，也可能是还没有开始。去题库做几题，答错的题会自动收进这里；答对之后，它会安静地离开。</p><a class="btn btn-primary btn-sm" href="#bank">去题库挑几道题 ${icon('arrow', 15)}</a></div>`;
    main.innerHTML = `<div class="mistakes-page">
      <div class="page-head"><div><div class="eyebrow"><span class="eyebrow-mark"></span>REVIEW / 错题本</div><h1 class="page-title">把错题，再变成对题。</h1><p class="page-desc">错题不是失败记录，而是下一轮复习的目录。看懂解析，合上答案，再独立做一遍。</p></div><div class="head-stat"><div><strong>${stats.wrong}</strong><span>待订正</span></div><div><strong>${stats.correct}</strong><span>已答对</span></div></div></div>
      ${body}
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Knowledge view
  // ---------------------------------------------------------------------------
  function renderKnowledge() {
    const coreCount = knowledge.filter((k) => k.level === 'core').length;
    const basicCount = knowledge.length - coreCount;
    const chapterSections = chapters.map((c) => {
      const kps = knowledge.filter((k) => k.chapter === c.id);
      const chapterQuestionCount = questions.filter((q) => q.chapter === c.id).length;
      const cards = kps.map((k) => {
        const qs = questions.filter((q) => q.kp === k.id);
        const correctCount = qs.filter((q) => progress.results[q.id]?.status === 'correct').length;
        const core = k.level === 'core';
        return `<article class="kp-card">
          <div class="kp-top"><span class="level-badge ${core ? 'core' : 'basic'}">${core ? '重点 · CORE' : '基础 · BASIC'}</span><span class="kp-id">${k.id}</span></div>
          <h3 class="kp-title">${esc(k.title)}</h3>
          <p class="kp-summary">${esc(k.summary)}</p>
          <p class="kp-basis"><b>考查依据：</b>${esc(k.basis || '课程资料中的基础内容。')}</p>
          <p class="kp-sources">来源：${esc((k.sources || []).join(' · '))}</p>
          <div class="kp-links"><span class="kp-qcount">覆盖 <strong>${qs.length}</strong> 题</span>${qs.map((q) => {
            const r = progress.results[q.id];
            return `<a class="q-chip ${r ? 'is-' + r.status : ''}" href="#bank?s=${q.id}" title="${TYPE_LABEL[q.type]}题 ${q.id}，点击单独练习"><span class="q-chip-type">${TYPE_SHORT[q.type]}</span>${q.id}</a>`;
          }).join('')}<span class="kp-userline">已答对 <strong>${correctCount}</strong> / ${qs.length}</span></div>
        </article>`;
      }).join('');
      return `<section class="kp-chapter" id="chapter-${c.id}">
        <header class="kp-chapter-head"><div class="chapter-big" aria-hidden="true">0${c.id}</div><div class="kp-chapter-info"><h2>${esc(c.title)}</h2><p>课件来源：${esc(c.file)}</p></div><div class="kp-chapter-stats">${kps.length} 个知识点 · ${chapterQuestionCount} 道题</div></header>
        <div class="kp-grid">${cards}</div>
      </section>`;
    }).join('');
    main.innerHTML = `<div class="knowledge-page">
      <div class="page-head"><div><div class="eyebrow"><span class="eyebrow-mark"></span>KNOWLEDGE MAP / 知识点清单</div><h1 class="page-title">先看见全图，再逐点攻克。</h1><p class="page-desc">依据课程资料逐页整理的全部可考查知识点。每个知识点都标出来源、重要程度、覆盖题量与你的答对进度——点题号可以直接打开对应题目。</p></div><div class="head-stat"><div><strong>${knowledge.length}</strong><span>知识点</span></div><div><strong>${questions.length}</strong><span>覆盖题量</span></div></div></div>
      <div class="scope-note">${icon('book', 18)}<div><strong>筛选与收录边界</strong>${esc(scopeNote)}</div></div>
      <div class="klegend"><span class="legend-item"><i class="legend-dot"></i>重点知识点 ${coreCount} 个 · 每个至少 3 题</span><span class="legend-item"><i class="legend-dot basic"></i>基础知识点 ${basicCount} 个 · 每个至少 1 题</span><span class="legend-item">题目点击可单独练习</span><a class="text-link" href="#dashboard">返回总览 ${icon('arrow', 13)}</a></div>
      ${chapterSections}
      <div class="page-footnote"><span>共 ${coreCount + basicCount} 个知识点，逐一有题可练</span><span>来源：课程课件 · 复习课 · 教师指南 · 示例源码</span></div>
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Grading interactions
  // ---------------------------------------------------------------------------
  function recordResult(qid, correct, answer) {
    progress.results[qid] = { status: correct ? 'correct' : 'wrong', answer: String(answer).slice(0, 200), at: Date.now(), source: 'interactive' };
    retrySet.delete(qid);
    delete drafts[qid];
    saveProgress();
  }

  function submitFill(qid, form) {
    const q = qMap.get(qid);
    const input = form.querySelector('input[name="answer"]');
    const raw = input ? input.value : '';
    if (!normFill(raw)) { toast('先写下你的答案，再提交判分。', 'error'); if (input) input.focus(); return; }
    const correct = [q.answer, ...(q.accept || [])].map(normFill).includes(normFill(raw));
    recordResult(qid, correct, normFill(raw));
    renderApp();
    scrollToCard(qid);
    toast(correct ? '回答正确，解析已展开。' : '这题记入错题本了，看完解析再试一次。', correct ? 'info' : 'error');
  }

  function chooseSingle(qid, choice) {
    const q = qMap.get(qid);
    const correct = q.answer === choice;
    recordResult(qid, correct, choice);
    renderApp();
    scrollToCard(qid);
    toast(correct ? '判断正确，解析已展开。' : '选项有陷阱，这题已收进错题本。', correct ? 'info' : 'error');
  }

  function submitMulti(qid, form) {
    const q = qMap.get(qid);
    const selected = Array.from(form.querySelectorAll('input[data-multi-choice]:checked')).map((input) => input.value).sort().join('');
    if (!selected) { toast('多选题至少选择一个选项再提交。', 'error'); return; }
    const correct = selected === q.answer;
    recordResult(qid, correct, selected);
    renderApp();
    scrollToCard(qid);
    toast(correct ? '多选全部命中，解析已展开。' : '多选题少选、多选、错选均不得分，看看解析。', correct ? 'info' : 'error');
  }

  // ---------------------------------------------------------------------------
  // JSCPP worker runner
  // ---------------------------------------------------------------------------
  function updateCodeResultDOM(qid) {
    const q = qMap.get(qid);
    if (!q) return;
    const holder = document.getElementById('result-' + qid);
    if (!holder) return;
    const state = activeJobs[qid] || codeResults[qid];
    holder.innerHTML = state ? renderRunPanel(q, state) : resultPlaceholder(q);
  }

  function clearJobTimer(job) {
    if (job && job.timer) { clearTimeout(job.timer); job.timer = null; }
  }

  function armWatchdog(qid) {
    const job = activeJobs[qid];
    if (!job) return;
    clearJobTimer(job);
    job.timer = setTimeout(() => {
      const current = activeJobs[qid];
      if (!current || current.id !== job.id) return;
      if (current.worker) current.worker.terminate();
      current.done = true;
      for (let i = 0; i < current.tests.length; i++) {
        if (!current.results[i]) current.results[i] = { index: i, status: 'TLE', output: '', error: '运行超过时限：判题 Worker 已被中止（可能存在无法中断的死循环）。', timeMs: TIME_LIMIT_MS, memoryBytes: null, memoryAvailable: false };
      }
      finalizeJob(qid, current);
    }, TIME_LIMIT_MS + 1700);
  }

  function finalizeJob(qid, job) {
    const q = qMap.get(qid);
    clearJobTimer(job);
    if (job.worker) { try { job.worker.terminate(); } catch (err) { /* ignore */ } job.worker = null; }
    for (let i = 0; i < job.tests.length; i++) {
      if (!job.results[i]) job.results[i] = { index: i, status: 'RE', output: '', error: '判题 Worker 未返回该测试点的结果。', timeMs: 0, memoryBytes: null, memoryAvailable: false };
    }
    job.done = true;
    const failing = job.results.find((r) => r.status !== 'AC');
    job.overall = failing ? failing.status : 'AC';
    codeResults[qid] = { mode: job.mode, tests: job.tests, results: job.results.slice(), done: true, overall: job.overall };
    delete activeJobs[qid];
    if (job.mode === 'submit') {
      const correct = job.overall === 'AC';
      progress.results[qid] = { status: correct ? 'correct' : 'wrong', answer: job.overall, at: Date.now(), source: 'code' };
      saveProgress();
    }
    const stillBank = view === 'bank' && document.getElementById('card-' + qid);
    const stillMistake = view === 'mistakes' && document.getElementById('card-' + qid);
    if (job.mode === 'submit' && (stillBank || stillMistake)) {
      renderApp();
      scrollToCard(qid);
    } else {
      updateCodeResultDOM(qid);
      if (job.mode === 'submit') renderSidebar();
    }
    if (job.mode === 'submit') {
      if (job.overall === 'AC') toast('AC · 全部测试点通过，这道题已记为答对。', 'info');
      else toast(`${job.overall} · 还没有全部通过。查看判题详情，修改代码后再试。`, 'error');
    } else if (job.overall !== 'AC') {
      toast('样例没有全部通过，下面标出了失败位置和输入输出。', 'error');
    }
  }

  function runCode(qid, mode) {
    const q = qMap.get(qid);
    if (!q || q.type !== 'code') return;
    if (activeJobs[qid]) { toast('这道题正在判题，请等结果出来。', 'error'); return; }
    const code = progress.code[qid] ?? q.starter;
    if (!code.trim()) { toast('编辑器是空的，先写点代码吧。', 'error'); return; }
    const tests = mode === 'run' ? q.tests.slice(0, q.samples.length) : q.tests.slice();
    if (typeof Worker === 'undefined') { toast('当前浏览器不支持 Web Worker，无法启动本地沙箱。', 'error'); return; }
    const jobId = ++jobSeq;
    let worker;
    try { worker = new Worker('sandbox-worker.js'); }
    catch (err) { toast('沙箱 Worker 启动失败：' + err.message, 'error'); return; }
    const job = { id: jobId, worker, mode, tests, results: [], done: false, timer: null, overall: null };
    activeJobs[qid] = job;
    codeResults[qid] = { mode, tests, results: job.results, done: false, overall: null };
    const card = document.getElementById('card-' + qid);
    if (card) {
      card.querySelectorAll('[data-action="run-code"]').forEach((btn) => { btn.disabled = true; });
      const reset = card.querySelector('[data-action="reset-code"]'); if (reset) reset.disabled = true;
    }
    updateCodeResultDOM(qid);
    armWatchdog(qid);
    worker.onmessage = (event) => {
      const dataMsg = event.data || {};
      const current = activeJobs[qid];
      if (!current || current.id !== jobId || current.id !== dataMsg.jobId) return;
      if (dataMsg.type === 'test') {
        current.results[dataMsg.index] = dataMsg.result;
        current.armAfter = true;
        updateCodeResultDOM(qid);
        armWatchdog(qid);
      } else if (dataMsg.type === 'done') {
        finalizeJob(qid, current);
      }
    };
    worker.onerror = (event) => {
      const current = activeJobs[qid];
      if (!current || current.id !== jobId) return;
      const message = event.message || '判题 Worker 加载失败，可能是浏览器不支持 Web Worker 或资源加载被拦截。';
      for (let i = 0; i < current.tests.length; i++) {
        if (!current.results[i]) current.results[i] = { index: i, status: 'RE', output: '', error: message, timeMs: 0, memoryBytes: null, memoryAvailable: false };
      }
      finalizeJob(qid, current);
    };
    worker.postMessage({ jobId, code, tests: tests.map((t) => ({ input: t.input, expected: t.output })) });
  }

  // ---------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------
  function handleAction(btn, event) {
    const action = btn.dataset.action;
    const qid = btn.dataset.qid;
    if (action === 'toggle-theme') {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
      const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', next === 'dark' ? '#0d1713' : '#122a23');
      renderTopbar();
      const again = document.querySelector('[data-action="toggle-theme"]'); if (again) again.focus();
    } else if (action === 'toggle-sidebar') {
      const sidebar = document.getElementById('sidebar');
      const open = !sidebar.classList.contains('is-open');
      sidebar.classList.toggle('is-open', open);
      document.getElementById('sidebar-scrim').hidden = !open;
      if (open) {
        document.body.style.overflow = 'hidden';
        const first = sidebar.querySelector('.nav-link'); if (first) first.focus();
      } else closeSidebar();
    } else if (action === 'reset-progress') {
      openResetModal();
    } else if (action === 'cancel-reset') {
      closeModal();
    } else if (action === 'modal-backdrop') {
      if (event.target === btn) closeModal();
    } else if (action === 'confirm-reset') {
      Object.values(activeJobs).forEach((job) => { clearJobTimer(job); if (job.worker) job.worker.terminate(); });
      activeJobs = {}; codeResults = {}; retrySet.clear(); drafts = {}; progress = { results: {}, code: {} };
      try { localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
      closeModal();
      if (view === 'mistakes' || view === 'knowledge') { history.replaceState(null, '', '#bank'); view = 'bank'; filters = emptyFilters(); }
      renderApp();
      toast('学习记录已清空，可以重新开始了。');
    } else if (action === 'filter-type') {
      applyFilters({ type: btn.dataset.type });
    } else if (action === 'filter-chapter') {
      const val = btn.dataset.chapter === 'all' ? 'all' : Number(btn.dataset.chapter);
      applyFilters({ chapter: val, kp: 'all' });
    } else if (action === 'clear-filters') {
      filters = emptyFilters();
      history.replaceState(null, '', '#bank');
      renderApp();
      scrollToResults();
    } else if (action === 'page') {
      filters.page = Number(btn.dataset.page);
      history.replaceState(null, '', bankHash());
      renderApp();
      scrollToResults();
    } else if (action === 'mistakes-page') {
      mistakesPage = Number(btn.dataset.page);
      renderApp();
      const el = document.querySelector('.mistakes-page .question-list'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (action === 'choose') {
      chooseSingle(qid, btn.dataset.choice);
    } else if (action === 'retry') {
      retrySet.add(qid);
      delete drafts[qid];
      renderApp();
      scrollToCard(qid);
      requestAnimationFrame(() => {
        const input = document.getElementById('fill-' + qid);
        if (input) input.focus();
        else { const box = document.querySelector(`#card-${qid} input[type="checkbox"]`); if (box) box.focus(); }
      });
    } else if (action === 'run-code') {
      runCode(qid, btn.dataset.mode);
    } else if (action === 'reset-code') {
      const q = qMap.get(qid);
      if (!q) return;
      delete progress.code[qid];
      saveProgress();
      const editor = document.getElementById('editor-' + qid);
      if (editor) { editor.value = q.starter; editor.dispatchEvent(new Event('input', { bubbles: true })); }
      toast('已还原为初始代码模板。');
    }
  }

  document.addEventListener('click', (event) => {
    if (event.target.closest('.nav-link')) { closeSidebar(); return; }
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    handleAction(btn, event);
  });

  document.addEventListener('change', (event) => {
    const t = event.target;
    if (t.id === 'filter-status') { applyFilters({ status: t.value }); return; }
    if (t.id === 'filter-chapter') {
      applyFilters({ chapter: t.value === 'all' ? 'all' : Number(t.value), kp: 'all' });
      return;
    }
    if (t.id === 'filter-kp') {
      const kp = t.value;
      const patch = { kp };
      if (kp !== 'all') {
        const k = kpMap.get(kp);
        if (k && filters.chapter !== 'all' && k.chapter !== filters.chapter) patch.chapter = 'all';
      }
      applyFilters(patch);
      return;
    }
    if (t.matches && t.matches('input[data-multi-choice]')) {
      const qid = t.dataset.qid;
      const selected = Array.from(document.querySelectorAll(`input[data-multi-choice][data-qid="${qid}"]:checked`)).map((input) => input.value).sort().join('');
      if (selected) drafts[qid] = selected; else delete drafts[qid];
      const counter = document.getElementById('multi-count-' + qid);
      if (counter) counter.textContent = selected ? `已选 ${selected.length} 项` : '多选题 · 少选、多选、错选均不得分';
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.id === 'global-search-form') {
      event.preventDefault();
      const input = form.querySelector('input');
      const term = input ? input.value.trim() : '';
      const target = hashForBank({ search: term });
      navigate(target);
      return;
    }
    const kind = form.dataset.form;
    if (!kind) return;
    event.preventDefault();
    const qid = form.dataset.qid;
    if (kind === 'fill') submitFill(qid, form);
    else if (kind === 'multi') submitMulti(qid, form);
  });

  function refreshGutter(editor) {
    const gutter = document.getElementById('gutter-' + editor.dataset.qid);
    if (!gutter) return;
    gutter.textContent = gutterFor(editor.value);
    gutter.scrollTop = editor.scrollTop;
  }

  function saveEditor(editor) {
    const qid = editor.dataset.qid;
    if (!qid) return;
    progress.code[qid] = editor.value;
    clearTimeout(codeSaveTimer);
    codeSaveTimer = setTimeout(saveProgress, 120);
  }

  document.addEventListener('input', (event) => {
    const t = event.target;
    if (t.id === 'bank-search') {
      filters.search = t.value;
      filters.page = 1;
      history.replaceState(null, '', bankHash());
      updateBankResults();
    } else if (t.classList && t.classList.contains('code-editor')) {
      refreshGutter(t);
      saveEditor(t);
    }
  });

  document.addEventListener('keydown', (event) => {
    const t = event.target;
    if (event.key === 'Escape') {
      if (modalOpen) { closeModal(); return; }
      if (document.getElementById('sidebar').classList.contains('is-open')) { closeSidebar(); return; }
      if (t.classList && t.classList.contains('code-editor')) { t.blur(); }
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      const target = document.getElementById('bank-search') || document.getElementById('global-search');
      if (target) { target.focus(); target.select && target.select(); }
      return;
    }
    if (t.id === 'global-search' && event.key === 'Enter') {
      event.preventDefault();
      const form = t.closest('form'); if (form) form.requestSubmit();
      return;
    }
    if (t.classList && t.classList.contains('code-editor')) {
      if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault();
        const start = t.selectionStart;
        const end = t.selectionEnd;
        t.value = t.value.slice(0, start) + '    ' + t.value.slice(end);
        t.selectionStart = t.selectionEnd = start + 4;
        t.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        const qid = t.dataset.qid;
        if (qid && !activeJobs[qid]) runCode(qid, 'run');
      }
    }
  });

  document.addEventListener('scroll', () => {
    document.querySelectorAll('.code-editor').forEach((editor) => {
      if (editor.scrollTop === 0) return;
      const gutter = document.getElementById('gutter-' + editor.dataset.qid);
      if (gutter && gutter.scrollTop !== editor.scrollTop) gutter.scrollTop = editor.scrollTop;
    });
  }, true);

  window.addEventListener('cpp-assessment-change', () => renderSidebar());
  window.addEventListener('cpp-assessment-exam-change', () => renderSidebar());

  window.addEventListener('hashchange', () => {
    parseLocation();
    closeSidebar();
    if (modalOpen) closeModal();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  // Initial paint
  if (!location.hash) history.replaceState(null, '', '#dashboard');
  parseLocation();
  renderApp();
})();
