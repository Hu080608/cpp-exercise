import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bank from './bank.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://hu080608.github.io/cpp-exercise/';
const TYPE_LABEL = { fill: '填空', single: '单选', multi: '多选', code: '代码' };
const KNOWLEDGE_BASIS_DEFAULT = '课程资料中的基础内容。';

const kpMap = new Map(bank.knowledge.map((k) => [k.id, k]));
const byKp = new Map(bank.knowledge.map((k) => [k.id, []]));
for (const q of bank.questions) byKp.get(q.kp).push(q);
const byType = { fill: 0, single: 0, multi: 0, code: 0 };
for (const q of bank.questions) byType[q.type] += 1;
const core = bank.knowledge.filter((k) => k.level === 'core');
const basic = bank.knowledge.filter((k) => k.level !== 'core');
const testPointCount = bank.questions.filter((q) => q.type === 'code').reduce((sum, q) => sum + q.tests.length, 0);
const coverageOk = bank.knowledge.every((k) => byKp.get(k.id).length >= (k.level === 'core' ? 3 : 1));

// ---------------------------------------------------------------------------
// docs/data/bank.js — the only runtime copy of the question bank
// ---------------------------------------------------------------------------
const dataDir = path.join(ROOT, 'docs', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const bankJs = '/* 自动生成：npm run build。请修改 data/ 下的源数据后重新构建。 */\n' +
  'window.COURSE_DATA = ' + JSON.stringify(bank).replace(/</g, '\\u003c') + ';\n';
fs.writeFileSync(path.join(dataDir, 'bank.js'), bankJs, 'utf8');

// ---------------------------------------------------------------------------
// docs/knowledge.md — full inventory for reading / review outside the website
// ---------------------------------------------------------------------------
const mdEscape = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const inventory = [];
inventory.push('# 程序设计 · 知识点清单（全量）', '');
inventory.push('> 本文件由 `npm run build` 从 `data/knowledge.js` 自动生成；网页的「知识点清单」页读取同一份源数据。', '');
inventory.push(`共 **${bank.knowledge.length}** 个知识点：重点 **${core.length}** 个（每点至少 3 题），基础 **${basic.length}** 个（每点至少 1 题）；全站 **${bank.questions.length}** 道题。`, '');
inventory.push('**收录边界**', '', bank.scopeNote, '');
for (const chapter of bank.chapters) {
  const kps = bank.knowledge.filter((k) => k.chapter === chapter.id);
  inventory.push(`## 第 ${chapter.id} 章 · ${chapter.title}`, '', `来源文件：\`${chapter.file}\``, '');
  for (const k of kps) {
    const qs = byKp.get(k.id);
    inventory.push(`### ${k.id} · ${k.title}`, '');
    inventory.push(`- **重要程度**：${k.level === 'core' ? '重点 / 核心（每点至少 3 题）' : '基础（每点至少 1 题）'}`);
    inventory.push(`- **来源文件**：${(k.sources || []).map((s) => '`' + s + '`').join('、')}`);
    inventory.push(`- **考查依据**：${k.basis || KNOWLEDGE_BASIS_DEFAULT}`);
    inventory.push(`- **内容摘要**：${k.summary}`);
    inventory.push(`- **题量与题号（${qs.length} 题）**：${qs.map((q) => `${q.id}（${TYPE_LABEL[q.type]}）`).join('、')}`);
    inventory.push('');
  }
}
inventory.push('---', '', '若有题目或重要程度调整，请修改 `data/knowledge.js`、`data/questions-*.js`、`data/code.js`，再运行 `npm run build && npm run check`。', '');
fs.writeFileSync(path.join(ROOT, 'docs', 'knowledge.md'), inventory.join('\n'), 'utf8');

// ---------------------------------------------------------------------------
// README.md
// ---------------------------------------------------------------------------
const statRows = [
  `| 填空 | ${byType.fill} | 关键字、表达式、运行结果；支持等价写法，提交即判分并展开解析 |`,
  `| 单选 | ${byType.single} | 四选一；点击选项即判分并收起为解析卡 |`,
  `| 多选 | ${byType.multi} | 五个选项中至少两个正确；少选、多选、错选均不得分 |`,
  `| 代码 | ${byType.code} | 题干 + I/O + 公开样例 + 编辑器 + 在线判题 + 参考解答 |`,
  `| **合计** | **${bank.questions.length}** | ${core.length} 个重点 × ≥3 题，${basic.length} 个基础 × ≥1 题；${testPointCount} 组参考解测试点 |`
];
const chapterRows = bank.chapters.map((c) => {
  const qs = bank.questions.filter((q) => q.chapter === c.id);
  const kps = bank.knowledge.filter((k) => k.chapter === c.id);
  const count = (type) => qs.filter((q) => q.type === type).length;
  return `| 第 ${c.id} 章 | ${mdEscape(c.title)} | ${kps.length} | ${kps.filter((k) => k.level === 'core').length} | ${count('fill')} | ${count('single')} | ${count('multi')} | ${count('code')} | **${qs.length}** |`;
}).join('\n');
const coverageRows = bank.knowledge.map((k, i) => {
  const qs = byKp.get(k.id);
  const qcell = qs.map((q) => `[${q.id}](${SITE}#bank?s=${q.id})`).join(' ');
  return `| ${String(i + 1).padStart(2, '0')} | ${k.id} · ${mdEscape(k.title)} | ${k.level === 'core' ? '**重点**' : '基础'} | ${(k.sources || []).map((s) => '`' + s + '`').join('<br>')} | ${qs.length} | ${qcell} |`;
}).join('\n');

const SKIP_NAMES = new Set(['node_modules', '.git', '.npm-cache', '.DS_Store', '__pycache__', 'extracted']);
function tree(dir, prefix = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !SKIP_NAMES.has(e.name) && !e.name.endsWith('.log'));
  entries.sort((a, b) => (Number(b.isDirectory()) - Number(a.isDirectory())) || a.name.localeCompare(b.name, 'en'));
  const lines = [];
  entries.forEach((entry, i) => {
    const last = i === entries.length - 1;
    lines.push(prefix + (last ? '└── ' : '├── ') + entry.name + (entry.isDirectory() ? '/' : ''));
    if (entry.isDirectory()) lines.push(...tree(path.join(dir, entry.name), prefix + (last ? '    ' : '│   ')));
  });
  return lines;
}
const projectTree = ['cpp-exam-workbench/', ...tree(ROOT)].join('\n');

const sandboxRows = [
  '| 项目 | 说明 |',
  '| --- | --- |',
  '| 运行方式 | JSCPP 2.0.9 在独立的 Web Worker 中解释执行（`docs/vendor/jscpp.bundle.js`，本地相对路径加载） |',
  '| 判题形态 | 运行样例（只跑公开样例）/ 提交判题（运行全部测试点），状态码包含 AC、WA、TLE、RE、CE |',
  '| 时限 | 原题库每点 `maxTimeout = 1200 ms`，主线程约 2900 ms 看门狗；在线考核每组同样 1200 ms，整题另设 4200 ms 看门狗。Worker 无响应时终止并回报 TLE |',
  '| 输出上限 | 每个测试点 64 KB；超过上限继续计数、停止缓存，并按 WA 提示 |',
  '| 内存显示 | 若当前浏览器的 Worker 暴露 `performance.memory`，显示每个测试点的 JS 堆增量；不提供的浏览器（本次实测的 Chromium Worker 即如此）诚实显示「—（此浏览器未提供）」。它是可选观测值，不是硬性内存限制 |',
  '| 错误信息 | 超时、解析失败（统一显示为 CE）与运行期错误（RE）都会保留原始报错的关键信息；样例失败可展开输入、期望输出、实际输出 |',
  '| 比较规则 | 忽略每一行的行末空格/制表符、末尾空行以及多余空行（连续空行折叠）；区分大小写，其余内容逐字符比较 |',
  '| 隐私 | 无后端与外部运行时请求，代码只在本地浏览器执行；答题进度、错题与代码草稿保存在 `localStorage` |',
  '| 不保证的语法 | JSCPP 不是完整 g++：结构体、`new/delete`、STL 容器、模板、异常等支持不完整；原题库 13 道与在线考核 3 道代码题均已按可执行子集编写并实测 |',
  '| 课程范围外 | 大型工程、多文件编译、链接、头文件与预处理器、虚函数/多态等未纳入可判题代码题；以本地 `g++ -std=c++17 -O2` 为最终标准 |'
].join('\n');

const readme = `# 码上过 · 程序设计期末复习与综合考核

> 把「我看懂了」变成「我做对了」，再把「我做对了」变成「我交得出」。从课程资料出发的静态复习站：**${bank.knowledge.length} 个知识点、${bank.questions.length} 道题、浏览器内可运行的 C++ 判题沙箱**，把知识带进真实交付的 **MakerDesk 工坊值守 · 综合考核**，以及现在可以直接在网页里 **作答 → 自测 → 交卷 → 评判 → 看逐题解析** 的 **90 分钟在线模拟考核**。

**线上访问：<${SITE}>**（GitHub Pages，\`main\` 分支 \`/docs\` 目录）

**综合考核直达：<${SITE}#assessment>**

**在线考核直达：<${SITE}#assessment?tab=exam>**（25 题 / 100 分 / 90 分钟）

> 线上地址由 GitHub Pages 从 \`main\` 分支的 \`/docs\` 目录发布；部署与排障方法见下文「部署」。

![MakerDesk 综合考核总览](docs/assets/assessment-overview.png)

![在线模拟考核首屏](docs/assets/exam-landing.png)

## 这是什么

- **有出处的题库**：先通读并抽取课程资料，再建立 46 个知识点的清单（重点 29 / 基础 17），所有题目都标注所考知识点、来源依据、答案与解析。
- **三类必答题型 + 多选**：填空（即时判分）、单选、多选、代码题（在线运行判题）；所有代码题提供参考解答。
- **真的能运行 C++**：浏览器 Worker 里解释执行 C++，不是用正则或关键词假装判题。运行样例 → 提交全部测试点 → AC / WA / TLE / RE / CE，并给出逐点耗时、错误提示及浏览器支持时的内存观测值。
- **复习工作台**：知识点地图、按题型/章节/知识点/作答状态筛选、题干与解析搜索、答题进度与正确率、错题本、一键重做、浅色/深色主题、移动端侧栏抽屉。
- **综合考核工作台**：在同一个页面里读完整任务书，查看 46 个知识点的考核落点，按七日路线推进项目，勾选交付物与自测组，用七维评分量规自评，并随时查阅完整原文与命令契约。
- **在线模拟考核（网页内全流程）**：从综合考核进入后，完成一套 90 分钟、25 题、100 分的闭卷模拟卷——填空 8 题、单选 9 题、多选 5 题、C++ 代码 3 题。支持倒计时、答题卡跳题、标记待查、自动保存与刷新续答；代码题可先跑公开样例；交卷后自动评判客观题、在浏览器 Worker 中运行 3 道代码题的全部 12 组测试、按通过比例计分，并生成总分、分模块得分、历史成绩与 25 题逐题解析。
- **纯静态可托管**：无后端、无前端框架运行时、无外部 CDN 依赖、无追踪。全部资源引用为相对路径，适合 GitHub Pages 的 \`/cpp-exercise/\` 子路径。
- **本地持久化**：答题记录、错题、草稿保存在当前浏览器的 \`localStorage\`（键 \`cpp-exam-progress-v1\`）；综合考核的勾选与自评使用独立键 \`cpp-exam-assessment-v1\`；在线考核的答案、剩余时间与成绩历史使用独立键 \`cpp-exam-capstone-attempt-v1\`；无需登录，也不会上传。

## 题库统计

> 以下数字由 \`npm run build\` 从题库源数据自动计算；可用 \`npm run check\` 复核。

| 题型 | 题量 | 作答方式 |
| --- | ---: | --- |
${statRows.join('\n')}

### 按章节

| 章节 | 主要内容 | 知识点 | 其中重点 | 填空 | 单选 | 多选 | 代码 | 合计 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${chapterRows}
| **合计** | 7 章 | **${bank.knowledge.length}** | **${core.length}** | **${byType.fill}** | **${byType.single}** | **${byType.multi}** | **${byType.code}** | **${bank.questions.length}** |

- 覆盖率：**${bank.knowledge.length} / ${bank.knowledge.length}（100%）**；${coverageOk ? '重点知识点均 ≥ 3 题，基础知识点均 ≥ 1 题。' : '⚠ 覆盖校验未通过，请运行 npm run check。'}
- 重要程度判断依据：课件中的学习目标/重点、复习课与指南的强调程度、例题与练习的重复度（见 \`research/outline.txt\` 与 \`research/emphasis.py\`）。
- 题量最少的知识点：${Math.min(...bank.knowledge.map((k) => byKp.get(k.id).length))} 题；重点知识点最少 ${Math.min(...core.map((k) => byKp.get(k.id).length))} 题。
- 代码题参考解：**${testPointCount} 组测试点全部通过**，其中包含每组题的公开样例与隐藏测试点；\`npm run test:bank\` 可用 JSCPP 重新验证。

## 知识点覆盖对照表

> 重要程度：**重点** = 必考/高频，每点至少 3 题；基础 = 需掌握，每点至少 1 题。点题号可打开线上题库并自动筛选到该题（部署后生效）。完整内容摘要与考查依据见 [知识点清单](docs/knowledge.md)，或网页「知识点清单」。

| # | 知识点 | 重要程度 | 来源文件 | 覆盖题量 | 覆盖题号 |
| ---: | --- | --- | --- | ---: | --- |
${coverageRows}

## 功能清单

| 模块 | 已实现 |
| --- | --- |
| 复习总览 | 答题卡圆形进度、已答对/正确率/待订正指标、七章答题进度、题型入口、三轮复习方法 |
| 题库演练 | 题型 tab、章节 pill、章节/知识点/状态下拉、实时搜索、筛选清除、每页 6 题分页、空状态 |
| 填空 | 提交后即时判分；答案规范化（首尾空白、全角空格、连续空格）；参考答案 + 解析；错误后收进错题本 |
| 单选 / 多选 | 单选点击即判；多选至少选一项后提交，按字母集合判分；正确、错误选项高亮与答案解析 |
| 代码题 | 题干、输入输出格式、公开样例、参考代码与解析折叠区、行号编辑器、Tab 缩进、Ctrl+Enter 运行、还原初始模板 |
| 判题 | 本地 Worker、每点 1200 ms 限时、64 KB 输出上限、AC/WA/TLE/RE/CE、逐点状态/耗时、浏览器支持时的内存观测值、样例输入输出比对、错误原文 |
| 错题本 | 自动收录最近一次答错的题，倒序排列，支持重做；答对自动移出；空状态 |
| 进度 | 已作答/答对/正确率/错题数实时统计，章节与知识点维度进度，顶部与侧栏同步 |
| 知识点清单 | 46 个知识点按章展示来源、依据、摘要、重要程度、覆盖题量、我的答对进度与直达题号 |
| 综合考核 | 侧栏与首页直达入口；11 个分区标签页；七日路线、交付物与自测清单勾选；七维评分量规自评；原文阅读 |
| 在线模拟考核 | 90 分钟倒计时与到点自动交卷；25 题答题卡（已答/未答/标记）；填空、单选、多选作答；C++ 编辑器与公开样例自测；整卷提交、代码判题、按空/按组计分；成绩报告、历史成绩与逐题解析 |
| 体验 | 浅色/深色主题（首屏不闪烁）、响应式布局、移动端抽屉、键盘焦点样式、跳转链接、\`prefers-reduced-motion\`、打印样式 |
| 数据 | 版本化 \`localStorage\`，异常数据自净；重置学习记录前有二次确认弹窗；搜索词/筛选写入 URL hash，可分享可返回 |
| 无障碍 | 语义按钮、表单 label、\`aria-current\`/\`aria-pressed\`/\`aria-live\`、跳过导航链接、可见焦点、颜色不作为唯一信息载体 |

## 在线模拟考核 · 在网页里完成题目、答题与评判

入口：综合考核页顶部「试 在线考核」，或直接访问 <${SITE}#assessment?tab=exam>。它复用原有侧栏、主题和移动端外壳，不是另一个站点；点击「开始考核」后，从读题、作答、代码自测到交卷与看解析，全程不需要离开本页。

### 试卷结构（25 题 / 100 分 / 90 分钟）

| 模块 | 考核内容 | 填空 | 单选 | 多选 | 代码 | 题量 | 分值 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| M1 建档 | 工坊开门：种子、字段类型、位运算与语言底座 | 3 | 2 | 1 | 0 | 6 | 20 |
| M2 目录 | 写指针、指针数组、C 风格字符串与查找 | 2 | 1 | 2 | 0 | 5 | 18 |
| M3 借还计费 | 借还规则、权限、计费、撤销与状态机 | 2 | 3 | 1 | 0 | 6 | 20 |
| M4 对象模型 | 构造与析构、深拷贝、继承与对象切片 | 1 | 3 | 1 | 0 | 5 | 17 |
| M5 在线编码 | 三道可在浏览器里真实运行判题的 C++ 编程题 | 0 | 0 | 0 | 3 | 3 | 25 |
| **合计** | 5 个模块 | **8** | **9** | **5** | **3** | **25** | **100** |

- 按题型分值：填空 8 题 28 分、单选 9 题 27 分、多选 5 题 20 分、代码 3 题 25 分；60 分合格，90 分优秀。题目只考综合考核知识矩阵中列出的课程知识点，不超出课程范围。
- 代码题每题 4 组测试、三题共 12 组；公开样例自测和交卷后的完整评判都调用同一套 Worker + JSCPP 沙箱，详细能力边界见下文「浏览器内 C++ 沙箱」。

### 一次完整流程

1. **开考**：在首页查看试卷结构、规则与能力说明后点击「开始考核」。第一次开始才启动 90 分钟倒计时；之后刷新、切到其他标签再回来，剩余时间不会被重置。
2. **作答**：左侧是当前题（填空输入框、单选/多选选项或带行号的 C++ 编辑器），右侧是 25 题答题卡，可按模块跳题、查看已答/未答/当前题、把拿不准的题目标记为待查。上一题/下一题、键盘 \`Ctrl+Enter\` 运行样例、编辑器 \`Tab\` 缩进都可用。
3. **自动保存与续答**：每次输入或选择都会写入 \`cpp-exam-capstone-attempt-v1\`；刷新后仍在原来的倒计时与作答进度上继续，不丢答案。到点未交卷会自动交卷。
4. **公开样例自测（代码题）**：点击「运行公开样例」，沙箱会真实执行你写的 C++ 子集程序，显示 AC / WA / TLE / RE / CE、逐组耗时、内存读数（浏览器不提供时为 N/A）与错误提示。自测只运行公开样例，不泄露隐藏测试点，也不提前计入成绩。
5. **交卷**：点击「交卷并查看成绩」并确认。交卷后客观题即时判分；3 道代码题在浏览器里依次跑完全部 4 组测试，再结算整卷。评判期间会显示逐题进度；全部结束后锁定本次答案。
6. **成绩与解析**：成绩单显示总分、合格/优秀档位、用时、完全答对题数、分模块得分、历史成绩（最多保留 8 次）以及按未全对题目汇总的薄弱知识点。下方 25 道题逐题回顾：填空题给出你的空与参考答案，选择题标出你的选择与正确选项，代码题给出你的代码、逐组判题结果与参考解答；每题都有解题解析。错题默认展开，正确题可自行展开；可点击知识点回到综合考核矩阵查用途。
7. **再考一次**：保留历史成绩，但清空本轮答案、代码与结果，重新开始一轮 90 分钟倒计时。综合考核的勾选自评、原 132 题刷题记录与在线考核记录互不覆盖。

### 判分规则

| 题型 | 判分规则 |
| --- | --- |
| 填空 | 按空给分：先做 NFKC 规范化（全角/半角、首尾空白、连续空格和逗号周围空格），再与可接受答案匹配；全对才标为「完全答对」，答对部分空可得部分分 |
| 单选 | 选出唯一正确选项得满分；未选或选错 0 分，不倒扣 |
| 多选 | 选项集合与正确集合完全相同才得分；少选、多选、错选均为 0 分，不倒扣 |
| 代码 | 对 4 组测试真实运行，按 AC 组数占比计分（例如 2/4 组通过得该题一半分）；全 AC 才标为完全答对，部分通过会在复查中逐组列出并通过/失败详情 |
| 整卷 | 总分 = 各题得分之和（保留按空/按组产生的小数分），满分 100；60 分及以上合格，90 分及以上优秀 |

### 沙箱与数据边界

- 在线考核同样只用本地 JSCPP 2.0.9 + Web Worker，无服务器判题、无跨域脚本、无外部 CDN。3 道编程题支持课程内的数组、循环、函数、简单类与基础 \`iostream\` 写法，不覆盖完整 \`std::\` 限定、STL、多文件工程、真实 g++ 诊断或 ASan。
- 每题每组 1200 ms 解释器时限，主线程另有看门狗；CE 表示解析/语法错误，RE 表示运行期异常，TLE 表示超过时限。内存若 Worker 不暴露 \`performance.memory\`，如实显示 N/A；没有硬性内存上限，也不伪造成绩。
- 这是复习模拟器：所有题面、答案和解析在交卷前都可通过浏览器开发者工具读取，不能防作弊；正式考核以教师要求为准。成绩历史、答题与计时只保存在本机当前浏览器，换设备或清除站点数据后不会同步。

## 综合考核 · MakerDesk 工坊值守

入口：侧栏「综合考核」、首页 Hero 的「综合考核」按钮，或直接访问 <${SITE}#assessment>。它不是一个独立页面，而是复用「码上过」的侧栏、顶栏、主题、响应式外壳和本机存储的第五个视图。

考核让学生写一台可运行的 **C++11 命令行工坊值守终端**：按 \`READY\` / \`OK\` / \`ERR\` / \`BYE\` 等稳定输出契约，完成工具目录、会员卡、工具借还、计费、快照恢复与报表等功能，并提交实现、测试、设计文档和 8–10 分钟代码答辩。建议 **280 分钟 / 7 天路线 / 100 分**；它是课程知识点的综合运用，不替代前面的填空、选择与在线判题。

| 分区 | 内容 | 交互 |
| --- | --- | --- |
| 01 总览 | 任务背景、建议投入、四种进度（交付物 / 里程碑 / 自测组 / 量规）、考核口径与三步建议起手式 | 四项进度条、任务书与路线入口、执行提示与原文折叠参考 |
| 02 考察目标 | 能力目标、评分导向与完成定义 | 原文阅读 |
| 03 知识矩阵 | 把现有 46 个知识点逐个映射到项目中的具体用途与里程碑 | 按「核心必用 28 / 支撑性使用 14 / 延伸挑战 4」筛选；按 ID、名称、用途或关卡搜索；从知识点回到题库练习 |
| 04 七日路线 | M1 建档（50′）→ M2 目录与核验（45′）→ M3 借还、计费与撤销（70′）→ M4 快照、报表与对象模型（70′）→ M5 验收、文档与答辩（45′） | 五个里程碑节点、累计工时、过关门槛；逐项勾选并同步总览 |
| 05 任务书 | 给学员的完整任务书：背景、命令语义、数据、必须实现项、硬约束与提交要求 | 排版为可读的标题、列表、表格与代码块 |
| 06 交付物 | D1–D7：源码与构建、可运行程序、命令与边界证据、测试与内存验证、设计与覆盖证据、面向对象专项证据、代码答辩与现场迁移 | 七项可勾选，显示已完成项数 |
| 07 评分量规 | R1–R7 七维 100 分：构建与命令契约 10、数据结构与内存 20、借还/计费/状态机 20、对象模型与复用 15、语言要点与健壮性 10、交付/测试/证据 10、独立完成与迁移 15 | 每维在「优秀 / 合格 / 未达标」中选一个当前档位，按所选档位上界估算总分；一维只能选一个 |
| 08 易错点 | 语义、边界、混合计费、对象生命周期与答辩中的高频错误及应对 | 原文阅读 |
| 09 难度调节 | 基础、标准、挑战三种强度与不可删减的 46 项覆盖 | 原文对照 |
| A 命令契约 | \`READY\` / \`OK\` / \`ERR\` / \`BYE\` 输出约定、数据文件、14 个命令的输入与错误码、对象专项小实验 | 契约表格；横向可滚动的代码块（移动端不撑破版面） |
| B 自测清单 | T01–T10 十组最小测试矩阵：启动/退出、目录/查找、权限/状态、额度/欠费、到期/宽限/计费、流水/备注/递归、撤销双分支、退役/屏障、深拷贝/友元/统计、内存/扩容/专项 | 十组可勾选，显示已自测组数 |

- **两种「重点」不要混用**：上文题库的「重点 29 / 基础 17」是期末理论复习的重要程度；综合考核里的「核心必用 28 / 支撑性使用 14 / 延伸挑战 4」是 46 个知识点在该项目中的使用角色，两套口径都保留原意，不互相覆盖。
- **独立进度**：综合考核状态单独存入 \`cpp-exam-assessment-v1\`。已完成计数 = 已勾选交付物 7 + 已勾选里程碑 5 + 已自测组 10 + 已评量规维度 7，共 29 项，侧栏徽标显示完成百分比；「重置刷题记录」只清题库作答、错题与代码草稿，不影响综合考核的勾选与自评。
- **原文可查**：\`data/assessment.md\` 是方案源文件；构建时由 \`scripts/assessment.mjs\` 校验并编译为结构化数据 \`docs/data/assessment.js\`（\`window.ASSESSMENT_DATA\`），同时生成可在 GitHub 直接阅读的 [考核方案全文](docs/assets/assessment-plan.md)（正文里指向课程知识清单的链接改写到站内「知识点清单」）。
- **路由**：\`#assessment\` 默认总览；可深链到具体分区，例如 \`#assessment?tab=matrix\`、\`#assessment?tab=milestones\`、\`#assessment?tab=rubric\`。所有资源均为相对路径，无新后端或外部依赖。
- **图片**：总览、知识矩阵、七日路线、量规、深色主题和 390×844 移动端实机截图放在 \`docs/assets/assessment-*.png\`，均由真实 Chromium 渲染后截取。

## 浏览器内 C++ 沙箱：能力与限制

**选型**：静态站点没有后端判题机。本项目选择 **JSCPP 2.0.9**（JavaScript 实现的 C++ 解释器），通过 esbuild 打成单个本地浏览器包，在 Web Worker 中运行。相比「把 C++ 编译成 WebAssembly」，它体积与构建复杂度更小，且真正执行语句；代价是语言子集有限、速度慢于原生编译。页面内每道代码题下方也明确说明了边界。

${sandboxRows}

### 判题流程

1. 点击「运行样例」：只运行题目的公开样例（与正式测试点一一对应），用于快速查错。
2. 点击「提交判题」：顺序运行全部测试点（含隐藏测试点），碰到错误也会继续跑完以给出逐点详情。
3. Worker 对每个测试点捕获标准输出、耗时、可选的 JS 堆观测值与错误；主线程将输出按行尾空白不敏感的方式与期望输出比较。
4. 提交得到 AC 才会将题目标为「已答对」；其他状态记为「待订正」并进入错题本。样例运行不改变学习记录。
5. 主线程为每个测试点设置看门狗：如果解释器陷入无法被 \`maxTimeout\` 中断的情况，主线程会终止 Worker 并把该点记为 TLE。

### 为什么不用真正的 g++ 编译到 WebAssembly

完整 C++ 工具链的 wasm 包体通常较大，需要额外的 sysroot、crt 与虚拟文件系统，对 GitHub Pages 托管与移动端加载都不友好；而且并非所有 glibc/线程特性都能在无后端环境直接运行。JSCPP 足以解释本项目课程范围内的数组、循环、函数、类与简单继承，并能在每个测试点真实执行、计时、收集输出。若用于真实 OJ，应改用后端隔离的编译运行沙箱；本项目不声称 JSCPP 等价于 g++。

### 已知限制与设计取舍

- **解释器语义差异**：JSCPP 对结构体、\`new/delete\`、STL、模板、异常、部分指针自减/复杂特性支持不完整。出题时刻意选用其可执行的子集，并用参考解实测（详见 \`research/jscpp-smoke.cjs\` 与 \`scripts/test-bank.mjs\`）。
- **超时是软实时**：\`maxTimeout\` 依赖解释器在语句间检查时间，极端死循环由主线程看门狗兜底；慢设备上同一份正确代码可能比快设备更接近 1200 ms。课程题目的参考解在开发机上远低于时限。
- **内存是可选观测值，不是限制**：JSCPP 不追踪 C++ 变量级内存；页面只在运行 Worker 暴露 \`performance.memory\` 时显示 JS 堆增量，可能因 GC、浏览器实现而不准。实测的 Chromium 1248 Worker 不提供该 API，因此逐点界面显示 \`—（此浏览器未提供）\`，主线程的 \`performance.memory\` 也不会拿来冒充 Worker 内存。没有强制的内存上限。
- **CE 是解析失败**：解释器没有链接阶段；语法/解析错误统一显示为「编译错误 CE」，保留原始报错信息；运行期异常显示为 RE。
- **仅比对输出**：判题不检查算法、复杂度或是否使用禁用写法；隐藏测试点只在「提交判题」时运行，界面不公开其输入与期望输出。
- **输出上限**：超过 64 KB 时停止缓存输出并显示提示，按 WA 处理，避免恶意/死循环输出拖垮页面。
- **无后端**：不能阻止用户读取本地题库文件；这是复习工具，不是防作弊竞赛平台。

## 项目结构

所有源码、题库数据、构建脚本、文档、研究/过程文件都集中在 \`cpp-exam-workbench/\` 一个文件夹内；\`.gitignore\` 排除依赖目录、npm 缓存和日志。\`docs/\` 是 GitHub Pages 的发布根目录。

\`\`\`text
${projectTree}
\`\`\`

### 目录职责

| 路径 | 作用 |
| --- | --- |
| \`data/knowledge.js\` | 7 章信息、46 个知识点（名称、重要程度、来源文件、依据、摘要）与收录边界 |
| \`data/questions-a.js\` … \`questions-e.js\` | 填空、单选、多选源题（含答案、可接受写法、解析）；五个分片合计 119 道 |
| \`data/code.js\` | 13 道代码题的题面、I/O、样例、隐藏测试点、初始模板、参考解答、解析 |
| \`data/helpers.js\` | 出题辅助校验（统一数据结构） |
| \`data/assessment.md\` | 《程序设计》期末综合实践考核方案原文（MakerDesk 工坊值守）：11 个分区、46 项知识落点、七日路线、任务书与量规 |
| \`data/exam.js\` | 在线模拟考核源题（25 题 / 100 分）：5 个模块、填空/单选/多选、3 道 C++ 代码题、4 组测试、参考答案与解析 |
| \`scripts/bank.mjs\` | 合并题意并分配稳定题号 \`q001\`…；是构建、校验与测试的唯一入口 |
| \`scripts/build.mjs\` | 生成 \`docs/data/bank.js\`、\`docs/knowledge.md\` 与本 README 的覆盖表、统计、发布树；保留已填写的验收记录 |
| \`scripts/assessment.mjs\` | 编译综合考核原文：抽取 11 节、知识矩阵、里程碑、交付物、量规、14 条命令与 10 组自测，生成站内数据与原文 Markdown 副本 |
| \`scripts/validate.mjs\` | 结构校验：题型字段、选项、答案、参考解、测试组、覆盖下限 |
| \`scripts/test-bank.mjs\` | 用 JSCPP 逐题运行全部参考解与测试点（含隐藏测试点），验证题库自身可解 |
| \`scripts/test-assessment.mjs\` | 综合考核数据单测：分区、46 项矩阵、角色计数、时间线、量规权重与档次、命令/自测、Markdown 转换及构建产物一致性 |
| \`scripts/test-assessment-browser.mjs\` | 可选真实浏览器验收：综合考核 11 分区交互、勾选持久化、量规自评、深浅主题和 390×844 移动端；保存实机截图 |
| \`scripts/exam.mjs\` | 校验并编译在线考核题源，生成 \`docs/data/exam.js\` |
| \`scripts/test-exam.mjs\` | 在线考核数据与规则单测：25 题结构、分模块/分题型分值、答案、参考解答、解析与存储键 |
| \`scripts/test-exam-browser.mjs\` | 可选真实浏览器全流程验收：开始、倒计时、续答、填空/单选/多选、样例自测、AC/WA/CE/TLE/RE、交卷、部分分、自动交卷、成绩解析、再考、移动端与网络/控制台检查 |
| \`scripts/serve.mjs\` | 零依赖本地静态服务器（正确的 MIME 与端口参数），用于本地预览 |
| \`scripts/smoke_browser.py\` | 可选真实浏览器冒烟（Python + Playwright + Chromium）：填空、单选、多选、错题本、搜索、知识点、主题与网络/控制台检查；\`visual\` 模式重拍桌面预览图，\`mobile\` 模式检查 390×844 抽屉与横向溢出 |
| \`scripts/smoke_code.py\` | 可选真实浏览器判题验收：逐题提交 13 道参考解并断言 57 个测试点 AC；\`outcomes\` 模式验证 WA/CE/RE/TLE 与错误提示 |
| \`docs/index.html\` | 静态入口：侧栏、顶栏、主区、模态框、toast；主题首屏脚本；相对路径加载题库、综合考核数据与两套界面脚本 |
| \`docs/styles.css\` | 基础设计变量、布局、刷题组件与主题样式；无 Tailwind/字体 CDN |
| \`docs/app.js\` | 视图路由、渲染、判分、错题本、知识点清单、localStorage、Worker 通信与看门狗；挂载综合考核入口并同步侧栏进度 |
| \`docs/assessment.css\` | 综合考核专用工作台样式：总览主视觉、粘性分区导航、卡片/路线/量规网格、暗色与移动端适配 |
| \`docs/assessment-ui.js\` | 综合考核交互：11 分区切换、矩阵筛选搜索、里程碑/交付物/自测勾选、量规自评、独立本机持久化 |
| \`docs/assessment-exam.css\` | 在线考核桌面/移动/深色样式：开考首屏、答题卡、编辑器、判题进度与成绩报告、逐题回顾 |
| \`docs/assessment-exam.js\` | 在线考核交互与状态机：90 分钟计时、自动保存/续答、作答、公开样例自测、Worker 判题、按空/按组计分、成绩与逐题解析 |
| \`docs/data/exam.js\` | 构建生成的在线考核运行数据：\`window.EXAM_DATA\`（与 \`data/exam.js\` 同源） |
| \`docs/data/assessment.js\` | 构建生成的综合考核运行数据：\`window.ASSESSMENT_DATA\`（与原文同源） |
| \`docs/assets/assessment-plan.md\` | 可在 GitHub 直接阅读的考核方案全文（站内链接已改写） |
| \`docs/sandbox-worker.js\` | 浏览器内判题 Worker（JSCPP 调用、输出比对、时限、错误分类、可选内存采样） |
| \`docs/vendor/jscpp.bundle.js\` | 本地打包的 JSCPP 运行时（MIT），不依赖外网 |
| \`docs/data/bank.js\` | 构建生成的运行题库：\`window.COURSE_DATA\` |
| \`docs/knowledge.md\` | 给阅读/打印的全量知识点清单（构建生成） |
| \`docs/assets/\` | 站点 favicon、题库/综合考核/在线考核的实机截图（\`assessment-*.png\`、\`exam-*.png\`）与原文 Markdown 副本 |
| \`src/vendor/\` | 用 esbuild 重新打包 JSCPP 的 Worker 入口、三个 CommonJS 依赖 shim 与构建脚本 |
| \`research/\` | 课程资料抽取文本、逐章提纲、原始材料说明、重点依据脚本、JSCPP 特性验证脚本等过程产物（见下）；本地缓存和解压副本不提交 |

### 题库数据结构速览

\`\`\`js
// 填空题
{ type: 'fill', kp: 'ch3-pointers', stem: '…', answer: '12', accept: ['…'], explanation: '…' }
// 单选题
{ type: 'single', kp: 'ch5-dynamic', stem: '…', options: ['…', '…', '…', '…'], answer: 'B', explanation: '…' }
// 多选题
{ type: 'multi', kp: 'ch6-oop', stem: '…', options: ['…', '…', '…', '…', '…'], answer: 'ACD', explanation: '…' }
// 代码题
{ type: 'code', kp: 'ch4-recursion', title: '…', stem: '…', input: '…', output: '…',
  samples: [{ input: '…', output: '…' }], tests: [{ input: '…', output: '…' }],
  starter: '#include …', reference: '#include …', explanation: '…' }
\`\`\`

\`chapters\` 与 \`knowledge\` 决定章节/知识点；\`scripts/bank.mjs\` 合并题目后按顺序分配 \`id\`（\`q001\`…\`q132\`），并根据知识点自动填入 \`chapter\`。修改题库后运行 \`npm run build\` 会同步发布数据、覆盖对照表和统计，避免文档与实现数字漂移。

## 本地运行与复现

环境：Node.js 20+（开发环境 Node 24）、npm；运行站点不需要 Python、后端或网络服务（首次 \`npm ci\` 需下载 npm 依赖）。

\`\`\`bash
cd cpp-exam-workbench
npm ci                 # 安装 JSCPP / esbuild 等构建依赖
npm run build          # 生成考核数据、题库、知识点清单与 README 统计
npm run check          # 题库结构与覆盖校验
npm run test:bank      # 用 JSCPP 跑 13 道代码题参考解的全部测试点
npm run test:assessment # 综合考核数据结构、量规与原文转换测试
npm run test:exam       # 在线考核 25 题结构、分值、答案与参考解测试
npm run serve          # http://localhost:8080/ ，零依赖本地静态服务
\`\`\`

- 本地预览请用 \`npm run serve\` 或任意静态服务器，不要直接双击 \`docs/index.html\`（\`file://\` 下 Web Worker 与部分浏览器安全策略会阻止判题）。
- 修改端口：\`npm run serve -- --port 8090\`。
- 重新打包 JSCPP（通常不需要，已提交 \`docs/vendor/jscpp.bundle.js\`）：先 \`npm ci\`，再运行 \`npm run build:vendor\`，输出直接写入 \`docs/vendor/\`；入口与原因见 \`src/vendor/worker-entry.js\` 和 \`src/vendor/build.mjs\`。
- \`npm run test:bank\` 验证的是 **参考解答** 而非选手界面；界面的判题由 \`docs/sandbox-worker.js\` 完成，两者共用同一份测试数据。
- 综合考核的源文件在 \`data/assessment.md\`；只改原文后运行 \`npm run build\`（其中包含 \`npm run build:assessment\`），会同步生成 \`docs/data/assessment.js\`、\`docs/assets/assessment-plan.md\`；随后用 \`npm run test:assessment\` 复核结构与构建产物。页面入口为 <http://localhost:8080/#assessment>。
- \`npm run test:assessment\` 无需浏览器；若要复核综合考核的真实界面，先让 \`npm run serve\` 在 8080 运行，再另开终端执行 \`npm run test:assessment:ui\`。该脚本需要可选依赖 Playwright（本仓库不把它写入运行依赖），可用 \`PLAYWRIGHT_CORE\` 指定已有模块路径；默认自动寻找 Playwright 缓存的 Chromium，也可用 \`PLAYWRIGHT_CHROMIUM_EXECUTABLE\` 指定可执行文件；用 \`SITE_BASE\` 可改为线上地址验收。
- 在线考核题源在 \`data/exam.js\`，改后运行 \`npm run build\` 会重新生成 \`docs/data/exam.js\`；随后运行 \`npm run test:exam\`。真实浏览器全流程验收先让 \`npm run serve\` 在 8080 运行，再另开终端运行 \`npm run test:exam:ui\`（入口为 <http://localhost:8080/#assessment?tab=exam>）；它同样支持 \`PLAYWRIGHT_CORE\`、\`PLAYWRIGHT_CHROMIUM_EXECUTABLE\` 与 \`SITE_BASE\`，并会把桌面/移动/深浅主题截图写到 \`docs/assets/exam-*.png\`。
- 可选的真实浏览器验收需要 Python 3.10+、\`pip install playwright\` 与 Chromium。另开终端运行 \`npm run serve\`，再运行 \`npm run test:smoke\`；\`npm run test:code\` 会自行启动临时静态服务，运行 13 题全部 AC，\`python scripts/smoke_code.py outcomes\` 验证 WA/CE/RE/TLE。脚本优先读取 \`PLAYWRIGHT_CHROMIUM_EXECUTABLE\`，否则在 Playwright 缓存中寻找已安装的 Chromium。

## 从课程资料到题库：过程与收录边界

1. \`research/extract_text.py\` 抽取 \`D:\\\\ds_workplace\\\\程序设计\` 中 PPTX、DOCX、PDF 的正文与讲稿（原目录只读，不改动）；\`research/extract_archive.py\` 解压并检查示例源码 \`NeonCourse.zip\`。
2. \`research/outline.py\` 按章输出 \`research/outline.txt\`（每章页码/幻灯片序与标题）；随后逐章通读并整理为 \`data/knowledge.js\` 的 46 个知识点；\`research/emphasis.py\` 统计复习课、指南与课件中的强调信号，作为重要程度依据。
3. 题库按知识点覆盖矩阵出题：先保证重点 ≥3、基础 ≥1，再增加代码题与多选；\`scripts/validate.mjs\` 是硬门禁。
4. 对每道代码题，先确认 JSCPP 能执行（\`research/jscpp-smoke.cjs\` 做特性验证），再编写参考解并把全部测试点跑通。与解释器不兼容的题目设计已改写：不考结构体成员、动态数组/链表、STL 或引用传参；排序改用并列数组/二维数组，交换与反转使用函数返回值/指针解引用，删除使用覆盖移动而不是 vector::erase，最大公约数使用迭代循环。

**收录边界（原文摘自站点「覆盖口径」）**：${bank.scopeNote}

- 这里的「基础」是本复习站给出的相对重要程度（课程资料覆盖但课件/复习课强调较少），**不是指考试不考**；同样要求至少 1 题并给出依据。
- 原始资料中部分演示性、扩展性内容（如虚函数、多态、虚继承、模板、异常、STL 使用）并没有形成课程明确要求，或仅作为名称出现，无法可靠命题；它们被明确列为边界，而不是悄悄省略。若你能提供这部分的老师讲义或明确考试范围，可把它们加入 \`data/knowledge.js\` 后重新出题并构建。
- 题目均为基于课程概念的原创/改写复习题，不是历年真题原文；题型与难度参考 7 套章节练习、复习课和 Guide。资料目录、抽取文本与提纲保留在 \`research/\`，每道题的 \`kp\` 可追溯到知识点来源。

## 部署

站点是纯静态页面：GitHub Pages 可直接从仓库的 \`main\` 分支 \`/docs\` 目录发布，不需要 Actions，也不需要后端。

### 一次性设置（网页）

1. 打开 <https://github.com/Hu080608/cpp-exercise> → **Settings** → **Pages**。
2. **Build and deployment** → **Source** 选 **Deploy from a branch**。
3. **Branch** 选 **main**，文件夹选 **/docs**，点 **Save**。
4. 等 1–3 分钟，访问 <${SITE}>；首次部署后可在 Actions 页查看 \`pages build and deployment\` 运行结果。

### 本地首次推送命令（如果仓库尚未初始化/尚无 remote）

\`\`\`bash
cd cpp-exam-workbench
git init -b main
git add .
git commit -m "feat: add programming final exam review workbench"
git remote add origin https://github.com/Hu080608/cpp-exercise.git
git push -u origin main
\`\`\`

如果远程已有提交，用 \`git pull --rebase origin main\` 对齐后再推送，不要强推覆盖他人内容。若本机没有 GitHub 凭据，先 \`gh auth login\`，或使用带 \`repo\` 权限的 Personal Access Token 通过 HTTPS 登录；不要将 token 写进仓库。

### 缓存与排障

- 所有运行时请求都是相对路径（\`styles.css\`、\`assessment.css\`、\`assessment-exam.css\`、\`data/bank.js\`、\`data/assessment.js\`、\`data/exam.js\`、\`assessment-ui.js\`、\`assessment-exam.js\`、\`sandbox-worker.js\`、\`vendor/jscpp.bundle.js\`），因此仓库子路径 \`/cpp-exercise/\` 下正常；本地根路径 \`/\` 也正常。
- 页面使用 hash 路由（\`#dashboard\`、\`#bank?...\`、\`#mistakes\`、\`#knowledge\`、\`#assessment\`、\`#assessment?tab=matrix\`、\`#assessment?tab=exam\`），不依赖服务器重写规则，刷新任意视图都不会 404；在线考核的续答由独立的本机存储键恢复。
- 更新题库后重新运行 \`npm run build\`，提交 \`docs/\` 与 README。若浏览器仍加载旧版，请强制刷新或检查 Pages 最近部署是否完成（Pages 对静态资源有缓存）。
- 若样式加载但无题目：检查 \`docs/data/bank.js\` 是否存在并由 \`index.html\` 在 \`app.js\` 之前加载；若代码题无法判题：查看 Network 中 \`sandbox-worker.js\` 与 \`vendor/jscpp.bundle.js\` 是否 200（相对路径错误会 404）；先确认通过 HTTP 而不是 \`file://\` 访问。

## 验收对照

| 要求 | 实现与验证 |
| --- | --- |
| 线上可访问、无 404/致命控制台错误 | GitHub Pages 线上地址由真实浏览器在仓库子路径验收；结果与资源清单见下方「验收记录」 |
| 每个知识点至少 1 题 | 覆盖表 46 行全部有题号；\`npm run check\` 断言重点 ≥3、基础 ≥1 |
| 重点至少 3 题 | 校验通过；重点共 ${core.length} 个 |
| 填空/选择/代码可作答判分并显示解析；代码真实判题 | 真实浏览器冒烟覆盖填空正确/错误、单选、多选、错题本；13 道代码参考解在浏览器 Worker 中逐题提交全部 AC；见下方记录 |
| 代码沙箱：编辑、运行/提交、样例、AC/WA/TLE/RE/CE、耗时、错误 | JSCPP + Worker 独立判题；AC 逐点时间、输出比对、错误原文、重试、内存限制说明与实测边界见下方记录；内存为浏览器可选观测值 |
| 综合考核集成进既有复习网页 | 新增独立视图 \`#assessment\`，保留原四视图；11 分区原文、46 项知识覆盖、路线/交付/自测可勾选、七维量规可自评、状态持久化并以独立 local storage 键隔离；桌面、移动与深浅主题真实浏览器验收见下 |
| 在线考核：同一个网页内完成题目 + 答题 + 评判全流程 | \`#assessment?tab=exam\`：25 题 / 100 分 / 90 分钟；客观题与三道 C++ 代码题作答、代码公开样例自测、整卷提交、Worker 判题、AC/WA/TLE/RE/CE、分数与每题解析；续答、部分分、自动交卷、历史成绩、再考与移动端真实浏览器验收见下 |
| 全部文件在同一文件夹且结构清晰 | 本 README「项目结构」；\`git ls-files\` 可复核 |
| README 含结构、覆盖表、统计、运行与线上链接 | 本文件由 \`scripts/build.mjs\` 生成 |

### 验收记录

${'PLACEHOLDER_ACCEPTANCE'}

## 许可与致谢

- 题库与站点代码：为本项目原创整理，供课程复习使用。
- [JSCPP](https://github.com/frank-weigel/JSCPP)（MIT License）：C++ 解释器运行时，本地打包，未修改其语义。
- 课程资料版权归原授课教师/课程团队所有；本项目只引用少量必要事实与概念用于学习，不转载整份课件。

---

*Generated by \`scripts/build.mjs\` · 码上过 / FINAL REVIEW LAB · 无后端 · 本地优先*
`;

let readmeOut = readme;
const existingReadme = path.join(ROOT, 'README.md');
let acceptance = '> 待填写：部署与验收完成后，由发布者补充最终记录。';
if (fs.existsSync(existingReadme)) {
  const previous = fs.readFileSync(existingReadme, 'utf8');
  const match = previous.match(/### 验收记录\s*\n([\s\S]*?)\n## 许可与致谢/);
  if (match && match[1].trim() && !match[1].includes('待填写')) acceptance = match[1].trim();
}
readmeOut = readmeOut.replace('PLACEHOLDER_ACCEPTANCE', acceptance);
fs.writeFileSync(existingReadme, readmeOut, 'utf8');

console.log(`✓ 已生成 docs/data/bank.js（${(bankJs.length / 1024).toFixed(1)} KB）`);
console.log(`✓ 已生成 docs/knowledge.md（${bank.knowledge.length} 个知识点）`);
console.log(`✓ 已生成 README.md（${bank.questions.length} 道题，${byType.fill} 填空 / ${byType.single} 单选 / ${byType.multi} 多选 / ${byType.code} 代码）`);
