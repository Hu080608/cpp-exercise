/* 码上过 · 综合考核工作台
   把 assessment-plan.md 编译出的 ASSESSMENT_DATA 接到原有复习站里。
   这是一层独立的 UI：只读写自己的 localStorage 键，不影响刷题进度与错题本。 */
(() => {
  'use strict';

  const D = window.ASSESSMENT_DATA;
  const STORE_KEY = 'cpp-exam-assessment-v1';
  const root = document.documentElement;

  // ---------------------------------------------------------------------------
  // Metadata & helpers
  // ---------------------------------------------------------------------------
  const TABS = [
    { id: 'exam', label: '在线考核', short: '在线考核', icon: '试' },
    { id: 'overview', label: '总览', short: '总览', icon: '01' },
    { id: 'goals', label: '考察目标', short: '考察目标', icon: '02' },
    { id: 'matrix', label: '知识矩阵', short: '知识矩阵', icon: '03' },
    { id: 'milestones', label: '七日路线', short: '七日路线', icon: '04' },
    { id: 'brief', label: '任务书', short: '任务书', icon: '05' },
    { id: 'deliverables', label: '交付物', short: '交付物', icon: '06' },
    { id: 'rubric', label: '评分量规', short: '评分量规', icon: '07' },
    { id: 'pitfalls', label: '易错点', short: '易错点', icon: '08' },
    { id: 'tiers', label: '难度调节', short: '难度调节', icon: '09' },
    { id: 'contract', label: '命令契约', short: '契约', icon: 'A' },
    { id: 'tests', label: '自测清单', short: '自测清单', icon: 'B' }
  ];
  const TAB_BY_ID = new Map(TABS.map((t) => [t.id, t]));
  const SECTION_BY_ID = new Map((D?.sections || []).map((s) => [s.id, s]));
  const DESC = {
    exam: '90 分钟闭卷模拟：25 道题、100 分。作答即保存，交卷自动判分，逐题查看解析。',
    overview: '考核全貌、当前进度与开始方式。先知道要交付什么，再决定今天先做什么。',
    goals: '不只考“会不会写”，更考“为什么这样写、能否迁移、能否讲清楚”。',
    matrix: '46 个知识点逐个落到考核任务里。可以按角色筛选，也可以直接回题库复习对应的点。',
    milestones: '建议总投入 280 分钟。每个里程碑都有明确的过关门槛，过不了不要跳步。',
    brief: '可直接交给学员的完整任务书：背景、输入输出、必做要求与硬约束都在这里。',
    deliverables: '七项交付物逐一勾选。每一项都给出可判定的完成标准，而不是模糊的“做好了”。',
    rubric: '七维百分制评分量规。点选你目前达到的档位，按各档上限得到自评总分，找到最该补的那一维。',
    pitfalls: '这些地方最容易“看起来会、写出来错”。动手之前先读一遍，答辩之前再读一遍。',
    tiers: '同一份任务书可按基础、标准、挑战三种强度实施，但三种强度都不能删减知识点。',
    contract: '最需要逐字读的部分：命令格式、错误优先级、输出字段和数据结构约定。',
    tests: '十组最小自测矩阵。完成一组就勾一组；它们不是“做过了”，而是“可重复、能通过”。'
  };
  const ROLE_FILTERS = [
    { id: 'all', label: '全部', count: D?.matrix?.length ?? 46 },
    { id: 'core', label: '核心必用', count: D?.stats?.roles?.core ?? 0 },
    { id: 'support', label: '支撑性使用', count: D?.stats?.roles?.support ?? 0 },
    { id: 'challenge', label: '延伸挑战', count: D?.stats?.roles?.challenge ?? 0 }
  ];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const mdInline = (raw) => esc(raw).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const pct = (done, total) => total ? Math.round((done / total) * 100) : 0;
  const pad = (n) => String(n).padStart(2, '0');
  const fmtTime = (ts) => {
    if (!ts) return '';
    try { return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }); } catch (err) { return ''; }
  };
  const icon = (name) => {
    const paths = {
      arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
      down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      pin: '<path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
      print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
      reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
      external: '<path d="M14 3h7v7M21 3l-9 9M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>'
    };
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
  };

  if (!D || !SECTION_BY_ID.size) {
    window.AssessmentUI = {
      render(main) {
        main.innerHTML = '<div class="empty-state"><div class="empty-art">!</div><h1 class="empty-title">综合考核数据未加载</h1><p class="empty-text">请先运行 <code>npm run build</code>，生成 <code>docs/data/assessment.js</code> 后再打开页面。</p></div>';
      },
      reset() {}
    };
    return;
  }

  // ---------------------------------------------------------------------------
  // Local state. Keep this in its own key so resetting quiz progress stays explicit.
  // ---------------------------------------------------------------------------
  function emptyState() { return { deliverables: {}, milestones: {}, tests: {}, rubric: {}, updatedAt: 0 }; }
  function loadState() {
    const empty = emptyState();
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!parsed || typeof parsed !== 'object') return empty;
      for (const d of D.deliverables) if (parsed.deliverables?.[d.key] === true) empty.deliverables[d.key] = true;
      for (const m of D.milestones) if (parsed.milestones?.[m.label] === true) empty.milestones[m.label] = true;
      for (const t of D.tests) if (parsed.tests?.[t.id] === true) empty.tests[t.id] = true;
      for (const r of D.rubric) {
        const value = parsed.rubric?.[r.id];
        if (Number.isInteger(value) && value >= 0 && value < r.levels.length) empty.rubric[r.id] = value;
      }
      empty.updatedAt = Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : 0;
      return empty;
    } catch (err) { return empty; }
  }

  let state = loadState();
  let storageOK = true;
  let lastSavedAt = state.updatedAt || 0;
  let matrixQuery = '';
  let matrixRole = 'all';
  let currentMain = null;
  let currentTab = 'overview';

  function saveState() {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      storageOK = true;
      lastSavedAt = state.updatedAt;
    } catch (err) {
      storageOK = false;
    }
    refreshSaveStatus();
    try { window.dispatchEvent(new CustomEvent('cpp-assessment-change')); } catch (err) { /* ignore */ }
  }

  function progress() {
    const deliverables = D.deliverables.filter((d) => state.deliverables[d.key]).length;
    const milestones = D.milestones.filter((m) => state.milestones[m.label]).length;
    const tests = D.tests.filter((t) => state.tests[t.id]).length;
    let rated = 0;
    let score = 0;
    for (const r of D.rubric) {
      const chosen = state.rubric[r.id];
      if (Number.isInteger(chosen) && r.levels[chosen]) { rated++; score += r.levels[chosen].defaultScore; }
    }
    return { deliverables, milestones, tests, rated, score, totalDeliverables: D.deliverables.length, totalMilestones: D.milestones.length, totalTests: D.tests.length, totalRubric: D.rubric.length };
  }

  function saveStatusText() {
    if (!storageOK) return '未保存：浏览器禁止了本地存储';
    if (lastSavedAt) return `已保存到本机 · ${fmtTime(lastSavedAt)}`;
    return '进度只保存在当前浏览器';
  }
  function refreshSaveStatus() {
    document.querySelectorAll('[data-as-save-status]').forEach((el) => { el.textContent = saveStatusText(); });
  }

  // ---------------------------------------------------------------------------
  // Shared header / tabs
  // ---------------------------------------------------------------------------
  function heroHtml() {
    const s = D.stats;
    const p = progress();
    const boardRows = [
      { key: 'deliverables', label: '交付物', value: `${p.deliverables}/${p.totalDeliverables}`, pct: pct(p.deliverables, p.totalDeliverables) },
      { key: 'milestones', label: '里程碑', value: `${p.milestones}/${p.totalMilestones}`, pct: pct(p.milestones, p.totalMilestones) },
      { key: 'tests', label: '自测组', value: `${p.tests}/${p.totalTests}`, pct: pct(p.tests, p.totalTests) },
      { key: 'rubric', label: '量规已评', value: `${p.rated}/${p.totalRubric}`, pct: pct(p.rated, p.totalRubric) }
    ];
    return `<header class="as-hero">
      <div class="as-hero-copy">
        <div class="eyebrow"><span class="eyebrow-mark"></span>COMPREHENSIVE ASSESSMENT · 综合考核</div>
        <div class="as-hero-kicker">FINAL MISSION / 从复习，走向交付</div>
        <h1>MakerDesk <em>工坊值守</em></h1>
        <p class="as-hero-lead">不是再做一套选择题。把 <strong>${s.knowledge} 个知识点</strong>带进一台真正可验收的 C++11 命令行终端：写得出、跑得通、讲得明。</p>
        <div class="as-hero-facts" aria-label="考核基本信息">
          <span><b>方式</b> 单人闭卷式项目开发 + 代码答辩</span>
          <span><b>投入</b> 建议 ${s.plannedMinutes} 分钟 · 7 天路线</span>
          <span><b>满分</b> ${s.rubricWeight} 分 · ${s.rubricDimensions} 个量规维度</span>
        </div>
        <div class="as-hero-actions">
          <a class="btn btn-primary" href="#assessment?tab=exam">进入在线考核 ${icon('arrow')}</a>
          <a class="btn btn-ghost" href="#assessment?tab=brief">打开任务书</a>
          <a class="btn btn-ghost" href="#assessment?tab=milestones">看七日路线</a>
        </div>
      </div>
      <div class="as-board" aria-label="综合考核进度">
        <div class="as-board-head"><span>ASSESSMENT RECORD</span><span>考核档案 · 001</span></div>
        <div class="as-board-main">
          <div class="as-board-seal"><span>建议投入</span><strong>${s.plannedMinutes}</strong><small>分钟</small></div>
          <div class="as-board-copy">
            <div class="as-board-label">TODAY'S BUILD</div>
            <h2>把「我学过」<br>变成「我交得出」。</h2>
            <p>每完成一项就在对应分区勾选，本机自动记住你的路线。</p>
          </div>
        </div>
        <div class="as-board-metrics">
          ${boardRows.map((row) => `<div class="as-board-row">
            <span class="as-board-row-label">${row.label}</span>
            <span class="as-board-bar" aria-hidden="true"><i data-as-live-bar="${row.key}" style="width:${pct}%"></i></span>
            <strong data-as-live="${row.key}">${row.value}</strong>
          </div>`).join('')}
        </div>
        <div class="as-board-foot"><span>LOCAL-FIRST · NO LOGIN</span><span>${esc(saveStatusText())}</span></div>
      </div>
    </header>`;
  }

  function tabsHtml(activeId) {
    return `<nav class="as-tabs" aria-label="综合考核分区">
      <div class="as-tabs-track">
        ${TABS.map((t) => `<a class="as-tab ${t.id === activeId ? 'is-active' : ''}" href="#assessment?tab=${t.id}" ${t.id === activeId ? 'aria-current="page"' : ''}><span class="as-tab-num">${t.icon}</span>${t.label}</a>`).join('')}
      </div>
    </nav>`;
  }

  function examEntryHtml() {
    const summary = window.AssessmentExamUI && typeof window.AssessmentExamUI.getSummary === 'function'
      ? window.AssessmentExamUI.getSummary()
      : { status: 'idle' };
    let statusText = '25 道题 · 100 分 · 90 分钟 · 交卷即出成绩与逐题解析';
    let cta = '进入在线考核';
    if (summary.status === 'in_progress') {
      statusText = `本场进行中 · 已作答 ${summary.answered} / ${summary.total} · 倒计时仍在继续`;
      cta = '继续作答';
    } else if (summary.status === 'graded') {
      statusText = `本场已完成 · 得分 ${summary.score} / 100 · 可回看解析与再考`;
      cta = '查看成绩与解析';
    }
    return `<section class="as-exam-entry panel" aria-label="在线模拟考核入口">
      <div class="as-exam-entry-copy">
        <div class="as-kicker">ONLINE ASSESSMENT / 在线模拟考核</div>
        <h3>把方案，变成一场可判分的自测。</h3>
        <p>${esc(statusText)}</p>
      </div>
      <div class="as-exam-entry-tags" aria-hidden="true"><span>填空</span><span>单选</span><span>多选</span><span>C++ 判题</span></div>
      <a class="btn btn-primary" href="#assessment?tab=exam">${cta} ${icon('arrow')}</a>
    </section>`;
  }

  function tabFoot(tab) {
    const index = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(index + 1) % TABS.length];
    return `<div class="as-tab-foot">
      <span class="as-tab-foot-brand">MAKERDESK · 综合考核 / ${esc(TAB_BY_ID.get(tab)?.label || '')}</span>
      <a class="as-next-link" href="#assessment?tab=${next.id}"><span>${index === TABS.length - 1 ? '回到开头' : '下一节'}</span>${next.label} ${icon('arrow')}</a>
    </div>`;
  }

  function pageHead(tab, sec, actions = '') {
    const tabInfo = TAB_BY_ID.get(tab);
    const index = TABS.findIndex((t) => t.id === tab) + 1;
    return `<div class="as-page-head">
      <div class="as-page-index" aria-hidden="true">${esc(tabInfo?.icon || pad(index))}</div>
      <div class="as-page-heading">
        <div class="as-kicker">ASSESSMENT / ${esc(tab.toUpperCase())}</div>
        <h2>${esc(sec.title)}</h2>
        <p>${esc(DESC[tab] || '')}</p>
      </div>
      ${actions ? `<div class="as-page-actions">${actions}</div>` : ''}
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Overview
  // ---------------------------------------------------------------------------
  function overviewHtml() {
    const sec = SECTION_BY_ID.get('overview');
    const s = D.stats;
    const p = progress();
    const rows = [
      { key: 'deliverables', label: '交付物', href: 'deliverables', value: `${p.deliverables} / ${p.totalDeliverables}`, pct: pct(p.deliverables, p.totalDeliverables), hint: 'D1–D7 逐项可判定' },
      { key: 'milestones', label: '里程碑', href: 'milestones', value: `${p.milestones} / ${p.totalMilestones}`, pct: pct(p.milestones, p.totalMilestones), hint: '从建档到验收，逐段过关' },
      { key: 'tests', label: '自测矩阵', href: 'tests', value: `${p.tests} / ${p.totalTests}`, pct: pct(p.tests, p.totalTests), hint: '至少 10 组可重复场景' },
      { key: 'rubric', label: '量规自评', href: 'rubric', value: `${p.rated} / ${p.totalRubric} 维`, pct: pct(p.rated, p.totalRubric), hint: '选出每一维当前档位' }
    ];
    return `<div class="as-view as-overview">
      ${examEntryHtml()}
      <div class="as-preamble panel">${D.preambleHtml}</div>
      <div class="as-kpis">
        <div class="as-kpi"><span class="as-kpi-label">KNOWLEDGE MAP</span><strong>${s.knowledge}<small>个</small></strong><span>知识点全部落位</span><em>${s.roles.core} 核心必用 · ${s.roles.support} 支撑 · ${s.roles.challenge} 挑战</em></div>
        <div class="as-kpi"><span class="as-kpi-label">DELIVERABLES</span><strong>${s.deliverables}<small>项</small></strong><span>可验收的交付物</span><em>源码 · 程序 · 证据 · 测试 · 文档 · 专项 · 答辩</em></div>
        <div class="as-kpi"><span class="as-kpi-label">FIVE STAGES</span><strong>${s.plannedMinutes}<small>分钟</small></strong><span>五段式里程碑</span><em>M1 → M2 → M3 → M4 → M5</em></div>
        <div class="as-kpi as-kpi-accent"><span class="as-kpi-label">RUBRIC</span><strong>${s.rubricWeight}<small>分</small></strong><span>七维评分量规</span><em>优秀 / 合格 / 未达标 · 三档可判定</em></div>
      </div>
      <div class="as-overview-grid">
        <section class="as-progress-panel panel">
          <div class="as-panel-head"><div><div class="as-kicker">YOUR ROUTE / 本轮考核</div><h3>把大任务，拆成看得见的进度</h3></div><span class="as-soft-note" data-as-save-status>${esc(saveStatusText())}</span></div>
          <div class="as-progress-list">
            ${rows.map((row) => `<a class="as-progress-row" href="#assessment?tab=${row.href}">
              <span class="as-progress-label"><strong>${row.label}</strong><small>${row.hint}</small></span>
              <span class="as-progress-track" aria-hidden="true"><i data-as-live-bar="${row.key}" style="width:${row.pct}%"></i></span>
              <span class="as-progress-value" data-as-live="${row.key}">${row.value}</span>
              <span class="as-progress-arrow" aria-hidden="true">→</span>
            </a>`).join('')}
          </div>
          <div class="as-self-score">
            <div><div class="as-kicker">SELF CHECK / 量规自评</div><p>按各档位上限估算，只用于定位复习重点，不代替教师评分。</p></div>
            <div class="as-self-score-number"><strong data-as-live="score">${p.rated ? p.score : '—'}</strong><span>/ ${s.rubricWeight}</span></div>
          </div>
          <p class="as-self-score-meta"><span data-as-live="scoreMeta">${p.rated ? `已评 ${p.rated}/${p.totalRubric} 维 · 达到已选档位的分数上限` : '还没有自评。打开量规，为每一维选择当前档位。'}</span> <a class="text-link" href="#assessment?tab=rubric">去自评 ${icon('arrow')}</a></p>
        </section>
        <aside class="as-start-panel">
          <div class="as-kicker">HOW TO START / 建议起手式</div>
          <h3>先读任务书，<br>再动手写第一行。</h3>
          <ol class="as-start-list">
            <li><span>01</span><div><strong>先读任务书</strong><p>弄清交什么、输入输出是什么、什么不能做。硬约束读两遍。</p></div></li>
            <li><span>02</span><div><strong>按路线动手</strong><p>从 M1 建档开始，逐段实现与自测；每过一个门槛再往前。</p></div></li>
            <li><span>03</span><div><strong>用证据验收</strong><p>交付物逐项勾选、十组测试逐组实跑，再用量规找出薄弱维度。</p></div></li>
          </ol>
          <div class="as-start-actions">
            <a class="btn btn-primary btn-sm" href="#assessment?tab=brief">先读任务书 ${icon('arrow')}</a>
            <a class="btn btn-ghost btn-sm" href="#assessment?tab=contract">看命令契约</a>
          </div>
        </aside>
      </div>
      <details class="as-original">
        <summary><span><b>方案原文</b> · ${esc(sec.title)}</span><small>展开阅读完整概述</small></summary>
        <div class="as-prose panel">${sec.html}</div>
      </details>
      ${tabFoot('overview')}
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Knowledge coverage matrix
  // ---------------------------------------------------------------------------
  function matrixRows() {
    const query = matrixQuery.trim().toLowerCase();
    return D.matrix.filter((row) => {
      if (matrixRole !== 'all' && row.role !== matrixRole) return false;
      if (!query) return true;
      return [row.kpId, row.title, row.usage, row.stage, row.roleLabel, row.no].join(' ').toLowerCase().includes(query);
    });
  }
  function matrixCardsHtml() {
    const rows = matrixRows();
    if (!rows.length) {
      return `<div class="as-matrix-empty"><span aria-hidden="true">∅</span><h3>没有匹配的知识落点</h3><p>试试更短的关键词，或清除当前角色筛选。</p><button type="button" class="btn btn-ghost btn-sm" data-as-action="matrix-reset">${icon('reset')} 清除筛选</button></div>`;
    }
    return rows.map((row) => `<article class="as-kp-card" data-role="${esc(row.role)}">
      <div class="as-kp-top"><span class="as-kp-no">KP ${esc(row.no)}</span><span class="as-role as-role-${esc(row.role)}">${esc(row.roleLabel)}</span><span class="as-stage">${esc(row.stage)}</span></div>
      <h3>${esc(row.title)}</h3>
      <p><span class="as-usage-label">考核里怎么用</span>${mdInline(row.usage)}</p>
      <div class="as-kp-foot"><code>${esc(row.kpId)}</code><a class="as-kp-link" href="#bank?kp=${encodeURIComponent(row.kpId)}">回题库练习 ${icon('arrow')}</a></div>
    </article>`).join('');
  }
  function matrixCountHtml() {
    const count = matrixRows().length;
    return `显示 <strong>${count}</strong> / ${D.matrix.length} 个考核落点`;
  }
  function matrixHtml(sec) {
    return `<div class="as-view">
      ${pageHead('matrix', sec)}
      <div class="as-matrix-panel panel">
        <div class="as-matrix-tools">
          <label class="as-matrix-search" for="as-matrix-search">${icon('search')}<span class="sr-only">搜索知识矩阵</span><input id="as-matrix-search" type="search" placeholder="搜索知识点、考核用法或章节 ID…" autocomplete="off" value="${esc(matrixQuery)}"></label>
          <div class="as-role-tabs" role="group" aria-label="按考核角色筛选">
            ${ROLE_FILTERS.map((r) => `<button type="button" class="as-role-filter ${matrixRole === r.id ? 'is-active' : ''}" data-as-action="matrix-role" data-role="${r.id}" aria-pressed="${matrixRole === r.id}">${r.label}<span>${r.count}</span></button>`).join('')}
          </div>
          <span class="as-matrix-count" id="as-matrix-count" aria-live="polite">${matrixCountHtml()}</span>
        </div>
        <p class="as-matrix-note"><span></span>同一份知识清单，换上“在考核里怎么用”的视角：<strong>核心必用 28</strong> 个落点必须直接写进程序，其余也要有可定位的证据或解释。</p>
        <div class="as-matrix-grid" id="as-matrix-grid">${matrixCardsHtml()}</div>
      </div>
      <details class="as-original">
        <summary><span><b>方案原文</b> · ${esc(sec.title)}</span><small>展开查看带“覆盖证据”的完整表格</small></summary>
        <div class="as-prose panel">${sec.html}</div>
      </details>
      ${tabFoot('matrix')}
    </div>`;
  }
  function updateMatrixDom() {
    const grid = document.getElementById('as-matrix-grid');
    const count = document.getElementById('as-matrix-count');
    if (grid) grid.innerHTML = matrixCardsHtml();
    if (count) count.innerHTML = matrixCountHtml();
    document.querySelectorAll('[data-as-action="matrix-role"]').forEach((btn) => {
      const active = btn.dataset.role === matrixRole;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  // ---------------------------------------------------------------------------
  // Milestones, deliverables, tests: the three checklists
  // ---------------------------------------------------------------------------
  function checkLabel(kind, id, checked, text) {
    return `<label class="as-check"><input type="checkbox" data-as-check="${kind}" data-id="${esc(id)}" ${checked ? 'checked' : ''}><span class="as-check-box" aria-hidden="true">${icon('check')}</span><span>${text}</span></label>`;
  }
  function milestonesHtml(sec) {
    const p = progress();
    const nodes = D.milestones.map((m) => `<div class="as-rail-node ${state.milestones[m.label] ? 'is-done' : ''}" data-as-milestone-node="${m.label}"><span>${m.label}</span><small>${m.short} · ${m.duration}′</small></div>`).join('');
    return `<div class="as-view">
      ${pageHead('milestones', sec, `<span class="as-head-chip" data-as-head-chip="milestones">${p.milestones} / ${p.totalMilestones} 个里程碑完成</span>`)}
      <div class="as-route panel">
        <div class="as-route-top"><div><div class="as-kicker">ROUTE MAP / ${D.stats.calendarDays} DAYS</div><h3>${D.stats.plannedMinutes} 分钟，一次从 0 到可验收的完整开发</h3></div><span class="as-soft-note">每段先过门槛，再进入下一段</span></div>
        <div class="as-rail" role="list" aria-label="五个里程碑">${nodes}</div>
        <details class="as-route-detail"><summary>查看带时长与累计工时的阶段表</summary><div class="as-prose">${sec.html}</div></details>
      </div>
      <div class="as-timeline">
        ${D.milestones.map((m, i) => {
          const done = !!state.milestones[m.label];
          return `<article class="as-milestone ${done ? 'is-done' : ''}" data-as-host="milestone" data-id="${m.label}">
            <div class="as-ms-rail"><span class="as-ms-node">${m.label}</span>${i < D.milestones.length - 1 ? '<i aria-hidden="true"></i>' : ''}</div>
            <div class="as-ms-card panel">
              <div class="as-ms-head"><div><span class="as-ms-kicker">STAGE ${pad(i + 1)} · 建议 ${m.duration} 分钟</span><h3>${m.label} · ${esc(m.short)}</h3></div><span class="as-ms-cum">累计 ${m.cumulative} / ${D.stats.plannedMinutes} 分钟</span></div>
              <div class="as-ms-block"><span class="as-ms-label">本阶段任务</span><p>${mdInline(m.task)}</p></div>
              <div class="as-ms-gate"><span class="as-ms-label">过关门槛</span><p>${mdInline(m.gate)}</p></div>
              ${checkLabel('milestone', m.label, done, done ? '这个里程碑已完成' : '完成后勾选这个里程碑')}
            </div>
          </article>`;
        }).join('')}
      </div>
      ${tabFoot('milestones')}
    </div>`;
  }

  function deliverablesHtml(sec) {
    const p = progress();
    return `<div class="as-view">
      ${pageHead('deliverables', sec, `<span class="as-head-chip" data-as-head-chip="deliverables">${p.deliverables} / ${p.totalDeliverables} 项已勾选</span>`)}
      <div class="as-deliverable-summary panel">
        <div><div class="as-kicker">DONE MEANS DEMONSTRABLE</div><h3>先定义“交什么”，再开始写。</h3><p>每勾选一项，都问自己：换一台干净的环境，这条标准能被别人复现吗？</p></div>
        <div class="as-big-fraction"><strong data-as-live="deliverables">${p.deliverables}/${p.totalDeliverables}</strong><span>交付物已勾选</span><i><b data-as-live-bar="deliverables" style="width:${pct(p.deliverables, p.totalDeliverables)}%"></b></i></div>
      </div>
      <div class="as-deliverables">
        ${D.deliverables.map((d) => {
          const done = !!state.deliverables[d.key];
          return `<article class="as-deliverable panel ${done ? 'is-done' : ''}" data-as-host="deliverable" data-id="${d.key}">
            <div class="as-deliverable-top"><span class="as-deliverable-id">${d.id}</span>${checkLabel('deliverable', d.key, done, done ? '已完成' : '标记完成')}</div>
            <h3>${esc(d.title)}</h3>
            <p><span class="as-usage-label">验收标准</span>${mdInline(d.criterion)}</p>
          </article>`;
        }).join('')}
      </div>
      <p class="as-footnote-inline"><span aria-hidden="true">✳</span> D5 的 46 行知识锚点可以直接以本站的「知识矩阵」为核对底稿，但最终要在你的代码里写出真实文件与行号。</p>
      ${tabFoot('deliverables')}
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Rubric self-check
  // ---------------------------------------------------------------------------
  function rubricHtml(sec) {
    const p = progress();
    const scoreText = p.rated ? String(p.score) : '—';
    return `<div class="as-view">
      ${pageHead('rubric', sec, `<span class="as-head-chip" data-as-head-chip="rubric">已评 ${p.rated} / ${p.totalRubric} 维</span>`)}
      <div class="as-score-board">
        <div class="as-score-main">
          <div class="as-kicker">SELF ASSESSMENT / 当前自评</div>
          <div class="as-score-number"><strong data-as-live="score">${scoreText}</strong><span>/ ${D.stats.rubricWeight}</span></div>
          <div class="as-score-bar" aria-hidden="true"><i data-as-live-bar="score" style="width:${p.rated ? p.score : 0}%"></i></div>
          <p data-as-live="scoreMeta">${p.rated ? `已评 ${p.rated}/${p.totalRubric} 维 · 按所选档位上限估算` : '还没有自评。逐维选择一个档位，不需要登录，也不会提交给任何人。'}</p>
        </div>
        <div class="as-score-how"><h3>怎么读这份量规</h3><p>每维有<strong>优秀 / 合格 / 未达标</strong>三档，分数区间连续覆盖该维权重。点击档位即被本机记住；再点同维其他档位可以修改自评。</p><span>这是复习定位工具，最终成绩以教师按量规的评分为准。</span></div>
      </div>
      <div class="as-rubric-list">
        ${D.rubric.map((r) => {
          const chosen = state.rubric[r.id];
          return `<article class="as-rubric panel" data-as-rubric="${r.id}">
            <div class="as-rubric-head">
              <div class="as-rubric-title"><span class="as-rubric-id">${r.id}</span><h3>${esc(r.title)}</h3></div>
              <div class="as-rubric-weight"><strong>${r.weight}</strong><span>分 · 权重 ${r.weight}%</span></div>
            </div>
            <div class="as-levels" role="group" aria-label="${esc(r.title)} 的评分档位">
              ${r.levels.map((l, i) => `<button type="button" class="as-level ${Number.isInteger(chosen) && chosen === i ? 'is-selected' : ''}" data-as-action="rate" data-rubric="${r.id}" data-level="${i}" aria-pressed="${Number.isInteger(chosen) && chosen === i}">
                <span class="as-level-top"><strong>${esc(l.label)}</strong><span>${l.min}–${l.max} 分</span></span>
                <span class="as-level-text">${mdInline(l.text)}</span>
                <span class="as-level-pick">${icon('check')}${Number.isInteger(chosen) && chosen === i ? '当前自评' : '选这一档'}</span>
              </button>`).join('')}
            </div>
          </article>`;
        }).join('')}
      </div>
      ${tabFoot('rubric')}
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Tests & static source sections
  // ---------------------------------------------------------------------------
  function testsHtml(sec) {
    const p = progress();
    return `<div class="as-view">
      ${pageHead('tests', sec, `<span class="as-head-chip" data-as-head-chip="tests">${p.tests} / ${p.totalTests} 组已勾选</span>`)}
      <div class="as-tests-intro panel">
        <span class="as-tests-big" aria-hidden="true">10</span>
        <div><div class="as-kicker">MINIMUM TEST MATRIX</div><h3>十组场景，一个都不能“只靠肉眼”。</h3><p>这些是最小自测矩阵，不是标准答案提示。每组都要有可重复的输入、预期输出和实际记录；黄金路径与边界行为都要覆盖。</p></div>
        <div class="as-test-progress"><strong data-as-live="tests">${p.tests}/${p.totalTests}</strong><span>已自测</span><i><b data-as-live-bar="tests" style="width:${pct(p.tests, p.totalTests)}%"></b></i></div>
      </div>
      <div class="as-tests">
        ${D.tests.map((t) => {
          const done = !!state.tests[t.id];
          return `<article class="as-test panel ${done ? 'is-done' : ''}" data-as-host="test" data-id="${t.id}">
            <div class="as-test-head"><span class="as-test-id">${t.id}</span><h3>${esc(t.title)}</h3>${checkLabel('test', t.id, done, done ? '已自测' : '标记已自测')}</div>
            <p>${mdInline(t.assertion)}</p>
          </article>`;
        }).join('')}
      </div>
      <details class="as-original">
        <summary><span><b>方案原文</b> · ${esc(sec.title)}</span><small>展开查看完整表格</small></summary>
        <div class="as-prose panel">${sec.html}</div>
      </details>
      ${tabFoot('tests')}
    </div>`;
  }

  function staticHtml(sec, tab) {
    return `<div class="as-view">
      ${pageHead(tab, sec, `<button type="button" class="as-tool-btn" data-as-action="print">${icon('print')} 打印本节</button><a class="as-tool-btn" href="assets/assessment-plan.md" target="_blank" rel="noopener">原始 Markdown ${icon('external')}</a>`)}
      <div class="as-prose panel">${sec.html}</div>
      ${tabFoot(tab)}
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Render + live DOM updates
  // ---------------------------------------------------------------------------
  function render(main) {
    if (!main) return;
    currentMain = main;
    const raw = (location.hash || '').replace(/^#\/?/, '').split('?').slice(1).join('?');
    const params = new URLSearchParams(raw);
    let tab = params.get('tab') || 'overview';
    if (!TAB_BY_ID.has(tab) || (tab !== 'exam' && !SECTION_BY_ID.has(tab))) tab = 'overview';
    currentTab = tab;
    if (tab === 'exam') {
      main.innerHTML = `<div class="assessment-app" data-assessment-tab="exam">${tabsHtml('exam')}<div id="assessment-exam-app" class="ax-mount"><div class="ax-loading">正在准备考核…</div></div></div>`;
      if (window.AssessmentExamUI && typeof window.AssessmentExamUI.mount === 'function') window.AssessmentExamUI.mount(document.getElementById('assessment-exam-app'));
      else document.getElementById('assessment-exam-app').innerHTML = '<div class="ax-alert is-error">在线考核数据或脚本未加载，请刷新页面后再试。</div>';
      return;
    }
    if (window.AssessmentExamUI && typeof window.AssessmentExamUI.unmount === 'function') window.AssessmentExamUI.unmount();
    const sec = SECTION_BY_ID.get(tab);
    let body;
    if (tab === 'overview') body = overviewHtml();
    else if (tab === 'matrix') body = matrixHtml(sec);
    else if (tab === 'milestones') body = milestonesHtml(sec);
    else if (tab === 'deliverables') body = deliverablesHtml(sec);
    else if (tab === 'rubric') body = rubricHtml(sec);
    else if (tab === 'tests') body = testsHtml(sec);
    else body = staticHtml(sec, tab);
    main.innerHTML = `<div class="assessment-app" data-assessment-tab="${tab}">${tab === 'overview' ? heroHtml() : ''}${tabsHtml(tab)}${body}</div>`;
    refreshLive();
  }

  function setLive(key, value) {
    document.querySelectorAll(`[data-as-live="${key}"]`).forEach((el) => { el.textContent = value; });
  }
  function refreshLive() {
    const p = progress();
    setLive('deliverables', `${p.deliverables}/${p.totalDeliverables}`);
    setLive('milestones', `${p.milestones}/${p.totalMilestones}`);
    setLive('tests', `${p.tests}/${p.totalTests}`);
    setLive('rubric', `${p.rated}/${p.totalRubric}`);
    setLive('score', p.rated ? String(p.score) : '—');
    setLive('scoreMeta', p.rated ? `已评 ${p.rated}/${p.totalRubric} 维 · 按所选档位上限估算` : '还没有自评。逐维选择一个档位，不需要登录，也不会提交给任何人。');
    const bars = {
      deliverables: pct(p.deliverables, p.totalDeliverables),
      milestones: pct(p.milestones, p.totalMilestones),
      tests: pct(p.tests, p.totalTests),
      rubric: pct(p.rated, p.totalRubric),
      score: p.rated ? p.score : 0
    };
    for (const [key, value] of Object.entries(bars)) {
      document.querySelectorAll(`[data-as-live-bar="${key}"]`).forEach((el) => { el.style.width = `${value}%`; });
    }
    // Keep surfaces in sync when a checkbox changes without a full render.
    document.querySelectorAll('[data-as-check]').forEach((input) => {
      const kind = input.dataset.asCheck;
      const id = input.dataset.id;
      const checked = kind === 'deliverable' ? !!state.deliverables[id] : kind === 'milestone' ? !!state.milestones[id] : !!state.tests[id];
      input.checked = checked;
      const host = input.closest('[data-as-host]');
      if (host) host.classList.toggle('is-done', checked);
      const label = input.closest('.as-check');
      if (label) {
        const text = label.lastElementChild;
        if (text) text.textContent = kind === 'deliverable' ? (checked ? '已完成' : '标记完成') : kind === 'milestone' ? (checked ? '这个里程碑已完成' : '完成后勾选这个里程碑') : (checked ? '已自测' : '标记已自测');
      }
    });
    document.querySelectorAll('[data-as-milestone-node]').forEach((node) => {
      node.classList.toggle('is-done', !!state.milestones[node.dataset.asMilestoneNode]);
    });
    const chipMap = [
      ['deliverables', `${p.deliverables} / ${p.totalDeliverables} 项已勾选`],
      ['milestones', `${p.milestones} / ${p.totalMilestones} 个里程碑完成`],
      ['tests', `${p.tests} / ${p.totalTests} 组已勾选`],
      ['rubric', `已评 ${p.rated} / ${p.totalRubric} 维`]
    ];
    for (const [key, value] of chipMap) {
      document.querySelectorAll(`[data-as-head-chip="${key}"]`).forEach((el) => { el.textContent = value; });
    }
    refreshSaveStatus();
  }

  // ---------------------------------------------------------------------------
  // Events: scoped by data-as-* so they never fight the quiz app's handlers.
  // ---------------------------------------------------------------------------
  document.addEventListener('change', (event) => {
    const input = event.target.closest ? event.target.closest('[data-as-check]') : null;
    if (!input) return;
    const kind = input.dataset.asCheck;
    const id = input.dataset.id;
    const value = !!input.checked;
    if (kind === 'deliverable' && D.deliverables.some((d) => d.key === id)) {
      if (value) state.deliverables[id] = true; else delete state.deliverables[id];
    } else if (kind === 'milestone' && D.milestones.some((m) => m.label === id)) {
      if (value) state.milestones[id] = true; else delete state.milestones[id];
    } else if (kind === 'test' && D.tests.some((t) => t.id === id)) {
      if (value) state.tests[id] = true; else delete state.tests[id];
    } else return;
    saveState();
    refreshLive();
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'as-matrix-search') {
      matrixQuery = event.target.value;
      updateMatrixDom();
    }
  });

  document.addEventListener('click', (event) => {
    const btn = event.target.closest ? event.target.closest('[data-as-action]') : null;
    if (!btn) return;
    const action = btn.dataset.asAction;
    if (action === 'matrix-role') {
      matrixRole = btn.dataset.role || 'all';
      updateMatrixDom();
    } else if (action === 'matrix-reset') {
      matrixQuery = '';
      matrixRole = 'all';
      const search = document.getElementById('as-matrix-search');
      if (search) search.value = '';
      updateMatrixDom();
      if (search) search.focus();
    } else if (action === 'rate') {
      const id = btn.dataset.rubric;
      const level = Number(btn.dataset.level);
      const dim = D.rubric.find((r) => r.id === id);
      if (!dim || !Number.isInteger(level) || !dim.levels[level]) return;
      state.rubric[id] = level;
      saveState();
      if (currentMain) render(currentMain);
      requestAnimationFrame(() => {
        const again = document.querySelector(`[data-as-action="rate"][data-rubric="${id}"][data-level="${level}"]`);
        if (again) again.focus({ preventScroll: true });
      });
    } else if (action === 'print') {
      window.print();
    }
  });

  window.AssessmentUI = {
    render,
    reset() {
      state = emptyState();
      lastSavedAt = 0;
      storageOK = true;
      matrixQuery = '';
      matrixRole = 'all';
      try { localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
    },
    getProgress() { return progress(); }
  };
})();
