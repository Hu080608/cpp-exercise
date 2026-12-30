import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import bank from './bank.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE = path.join(ROOT, 'data', 'assessment.md');
export const OUT_DATA = path.join(ROOT, 'docs', 'data', 'assessment.js');
export const OUT_DOC = path.join(ROOT, 'docs', 'assets', 'assessment-plan.md');

const SECTION_IDS = [
  'overview', 'goals', 'matrix', 'milestones', 'brief', 'deliverables',
  'rubric', 'pitfalls', 'tiers', 'contract', 'tests',
];
const ROLE_IDS = { 核心必用: 'core', 支撑性使用: 'support', 延伸挑战: 'challenge' };

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

const plain = (value) => String(value ?? '')
  .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  .replace(/`([^`]+)`/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/\s+/g, ' ')
  .trim();

function linkHref(href) {
  if (/knowledge\.md(?:#.*)?$/i.test(href)) return '#knowledge';
  return href;
}

/** Inline Markdown in this document: code spans, strong text, links, and bold with code inside. */
export function renderInline(raw) {
  const input = String(raw ?? '');
  let out = '';
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        out += `<code>${esc(input.slice(i + 1, end))}</code>`;
        i = end + 1;
        continue;
      }
    }
    if (input.startsWith('**', i)) {
      const end = input.indexOf('**', i + 2);
      if (end !== -1) {
        out += `<strong>${renderInline(input.slice(i + 2, end))}</strong>`;
        i = end + 2;
        continue;
      }
    }
    if (ch === '[') {
      const match = /^\[([^\]]+)\]\(([^)]+)\)/.exec(input.slice(i));
      if (match) {
        out += `<a href="${esc(linkHref(match[2]))}">${renderInline(match[1])}</a>`;
        i += match[0].length;
        continue;
      }
    }
    out += esc(ch);
    i++;
  }
  return out;
}

/** Split a table row on pipes that are outside inline code spans. */
export function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cell = '';
  let inCode = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '`') { inCode = !inCode; cell += ch; continue; }
    if (ch === '\\' && s[i + 1] === '|') { cell += '|'; i++; continue; }
    if (ch === '|' && !inCode) { cells.push(cell.trim()); cell = ''; continue; }
    cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

const isSeparator = (line) => {
  if (!line || !line.includes('-')) return false;
  const cells = splitRow(line);
  return cells.length > 1 && cells.every((c) => /^:?-{3,}:?$/.test(c));
};

function parseTable(lines, start) {
  const header = splitRow(lines[start]);
  const marks = splitRow(lines[start + 1]);
  const align = marks.map((m) => {
    if (m.startsWith(':') && m.endsWith(':')) return 'center';
    if (m.endsWith(':')) return 'right';
    return 'left';
  });
  const rows = [];
  let i = start + 2;
  while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
    const cells = splitRow(lines[i]);
    while (cells.length < header.length) cells.push('');
    rows.push(cells);
    i++;
  }
  return { header, align, rows, next: i };
}

function renderTable(table) {
  const alignStyle = (index) => table.align[index] && table.align[index] !== 'left'
    ? ` style="text-align:${table.align[index]}"` : '';
  return `<div class="table-scroll" role="region" aria-label="可横向滚动的数据表格" tabindex="0"><table>
    <thead><tr>${table.header.map((h, i) => `<th scope="col"${alignStyle(i)}>${renderInline(h)}</th>`).join('')}</tr></thead>
    <tbody>${table.rows.map((row) => `<tr>${row.map((cell, i) => `<td${alignStyle(i)}>${renderInline(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

const startsBlock = (line) =>
  /^\s*$/.test(line) || /^```/.test(line) || /^#{1,6}\s/.test(line) ||
  /^\s*>/.test(line) || /^---+$/.test(line.trim()) || /^\s*(?:[-*+]|\d+\.)\s/.test(line) ||
  (line.includes('|') && /^\s*\|?\s*:?-{3,}/.test(line));

/** Convert the Markdown blocks used in the assessment document to semantic HTML. */
export function renderBlocks(lines) {
  let out = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      out += `<pre class="md-code"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(code.join('\n'))}</code></pre>`;
      continue;
    }
    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (heading) {
      const level = Math.min(6, Math.max(3, heading[1].length));
      out += `<h${level}>${renderInline(heading[2])}</h${level}>`;
      i++;
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''));
      const paragraphs = quote.join('\n').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      out += `<blockquote>${paragraphs.map((p) => `<p>${renderInline(p).replace(/\n/g, '<br>')}</p>`).join('')}</blockquote>`;
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isSeparator(lines[i + 1])) {
      const table = parseTable(lines, i);
      out += renderTable(table);
      i = table.next;
      continue;
    }
    if (/^---+$/.test(line.trim())) { out += '<hr>'; i++; continue; }
    const ordered = /^\s*(\d+)\.\s+/.exec(line);
    const unordered = /^\s*[-*+]\s+/.exec(line);
    if (ordered || unordered) {
      const tag = ordered ? 'ol' : 'ul';
      const items = [];
      while (i < lines.length && (ordered ? /^\s*\d+\.\s+/.test(lines[i]) : /^\s*[-*+]\s+/.test(lines[i]))) {
        items.push(lines[i++].replace(ordered ? /^\s*\d+\.\s+/ : /^\s*[-*+]\s+/, ''));
      }
      out += `<${tag}>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</${tag}>`;
      continue;
    }
    const paragraph = [line];
    i++;
    while (i < lines.length && !startsBlock(lines[i])) paragraph.push(lines[i++]);
    out += `<p>${renderInline(paragraph.join('\n')).replace(/\n/g, '<br>')}</p>`;
  }
  return out;
}

function sectionLines(body) {
  return body.split('\n').map((line) => line.replace(/\s+$/, ''));
}

function findTable(section, predicate, label) {
  const lines = sectionLines(section.body);
  for (let i = 0; i + 1 < lines.length; i++) {
    if (lines[i].includes('|') && isSeparator(lines[i + 1])) {
      const table = parseTable(lines, i);
      if (predicate(table.header)) return table;
      i = table.next - 1;
    }
  }
  throw new Error(`未找到表格：${label}`);
}

function must(condition, message) {
  if (!condition) throw new Error(message);
}

function shortTitle(title) {
  if (/^附录/.test(title)) return title.replace(/^附录\s+[A-Z]\s+/, '').trim();
  return title.replace(/^[一二三四五六七八九十]+、/, '').trim();
}

function ordinalOf(title) {
  if (/^附录/.test(title)) return title.match(/^附录\s+([A-Z])/)?.[1] || '';
  return title.match(/^([一二三四五六七八九十]+)、/)?.[1] || '';
}

/** Read, extract, and compile the single-source assessment plan. */
export function compileAssessment() {
  const source = fs.readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n');
  const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim() || '程序设计期末综合实践考核方案';
  const chunks = source.split(/^##\s+/m);
  const pre = chunks.shift().split('\n').filter((line) => !/^#\s+/.test(line)).join('\n');
  must(chunks.length === SECTION_IDS.length, `应提取 ${SECTION_IDS.length} 个二级章节，实际 ${chunks.length}`);
  const sections = chunks.map((chunk, index) => {
    const nl = chunk.indexOf('\n');
    const heading = (nl === -1 ? chunk : chunk.slice(0, nl)).trim();
    const body = nl === -1 ? '' : chunk.slice(nl + 1).trim();
    return {
      id: SECTION_IDS[index], index: index + 1, title: heading,
      short: shortTitle(heading), ordinal: ordinalOf(heading), body,
      html: renderBlocks(sectionLines(body)),
    };
  });
  const byId = Object.fromEntries(sections.map((s) => [s.id, s]));

  const matrixTable = findTable(byId.matrix, (h) => h[0] === '#' && h.includes('知识点'), '知识点覆盖矩阵');
  must(matrixTable.rows.length === 46, `矩阵应为 46 行，实际 ${matrixTable.rows.length}`);
  const kpByTitle = new Map(bank.knowledge.map((k) => [k.title, k]));
  const seenKp = new Set();
  const matrix = matrixTable.rows.map((row, i) => {
    const no = plain(row[0]).padStart(2, '0');
    const titleText = plain(row[1]);
    const kp = kpByTitle.get(titleText);
    must(kp, `矩阵第 ${i + 1} 行的知识点不在知识清单中：${titleText}`);
    must(!seenKp.has(kp.id), `矩阵知识点重复：${titleText}`);
    seenKp.add(kp.id);
    const roleLabel = plain(row[4]);
    const role = ROLE_IDS[roleLabel] || (roleLabel.startsWith('延伸挑战') ? 'challenge' : '');
    must(role, `矩阵第 ${no} 行重要程度无法识别：${roleLabel}`);
    must(plain(row[2]).length > 0 && plain(row[3]).length > 0, `矩阵第 ${no} 行使用信息不全`);
    return { no, kpId: kp.id, title: titleText, stage: plain(row[2]), usage: row[3], roleLabel, role };
  });
  must(matrix.map((r) => r.kpId).join('|') === bank.knowledge.map((k) => k.id).join('|'),
    '矩阵的知识点顺序应与知识清单完全一致');

  const milestoneTable = findTable(byId.milestones, (h) => h[0].startsWith('里程碑'), '项目里程碑');
  must(milestoneTable.rows.length === 5, `里程碑应为 5 个，实际 ${milestoneTable.rows.length}`);
  let cumulative = 0;
  const milestones = milestoneTable.rows.map((row) => {
    const label = plain(row[0]);
    const idMatch = /\b(M[1-5])\b/.exec(label);
    must(idMatch, `无法识别里程碑编号：${label}`);
    const id = idMatch[1].toLowerCase();
    const [short, ...rest] = label.replace(/^M[1-5]\s*/, '').replace(/\s*·\s*\d+\s*min$/, '').trim().split(/\s+/);
    const duration = Number(plain(row[1]));
    must(Number.isFinite(duration) && duration > 0, `里程碑 ${id} 用时非法`);
    cumulative += duration;
    return { id, label: id.toUpperCase(), short, detail: rest.join(' '), duration, cumulative, task: row[2], gate: row[3] };
  });
  must(cumulative === 280, `里程碑建议总工时应为 280，实际 ${cumulative}`);

  const deliverableTable = findTable(byId.deliverables, (h) => h.includes('交付编号'), '交付物清单');
  must(deliverableTable.rows.length === 7, `交付物应为 7 项，实际 ${deliverableTable.rows.length}`);
  const deliverables = deliverableTable.rows.map((row, i) => {
    const id = plain(row[0]);
    must(id === `D${i + 1}`, `交付物编号不连续：${id}`);
    return { id, key: id.toLowerCase(), title: plain(row[1]), criterion: row[2] };
  });

  const rubricTable = findTable(byId.rubric, (h) => h[0].includes('维度'), '评分量规');
  must(rubricTable.rows.length === 7, `评分维度应为 7 个，实际 ${rubricTable.rows.length}`);
  const levelMeta = [
    ['excellent', '优秀', '高段'], ['pass', '合格', '中段'], ['fail', '未达标', '低段'],
  ];
  const rubric = rubricTable.rows.map((row, i) => {
    const head = plain(row[0]);
    const match = /^(R\d+)\s+(.+?)（(\d+)）$/.exec(head);
    must(match, `无法解析评分维度：${head}`);
    const weight = Number(match[3]);
    const levels = levelMeta.map(([tone, label, short], j) => {
      const cell = row[j + 1];
      const m = /^(\d+)\s*[–—-]\s*(\d+)\s*[：:]\s*(.+)$/.exec(plain(cell));
      must(m, `无法解析 ${match[1]} 的${label}档：${cell}`);
      const min = Number(m[1]);
      const max = Number(m[2]);
      must(min <= max && max <= weight, `${match[1]} 的${label}档分数超出权重`);
      return { tone, label, short, min, max, defaultScore: max, text: cell };
    });
    must(levels[0].max === weight && levels[2].min === 0, `${match[1]} 的分数区间未覆盖 0–${weight}`);
    must(levels[0].min === levels[1].max + 1 && levels[1].min === levels[2].max + 1, `${match[1]} 的三档分数区间不连续`);
    return { id: match[1], title: match[2], weight, levels };
  });
  must(rubric.map((r) => r.id).join('|') === 'R1|R2|R3|R4|R5|R6|R7', '评分维度编号顺序异常');
  must(rubric.reduce((sum, r) => sum + r.weight, 0) === 100, '评分权重合计应为 100');

  const commandTable = findTable(byId.contract, (h) => h[0] === '命令', '命令表');
  const commands = commandTable.rows.map((row) => ({
    signature: plain(row[0]), success: row[1], rules: row[2],
  }));

  const testTable = findTable(byId.tests, (h) => h[0] === '测试组', '测试矩阵');
  const tests = testTable.rows.map((row) => {
    const head = plain(row[0]);
    const m = /^(T\d+)\s+(.+)$/.exec(head);
    must(m, `无法解析测试组：${head}`);
    return { id: m[1], key: m[1].toLowerCase(), title: m[2], assertion: row[1] };
  });
  must(tests.map((t) => t.id).join('|') === Array.from({ length: 10 }, (_, i) => `T${String(i + 1).padStart(2, '0')}`).join('|'),
    '测试组应连续为 T01–T10');

  const roles = { core: 0, support: 0, challenge: 0 };
  for (const row of matrix) roles[row.role]++;
  must(matrix.length === bank.knowledge.length, '矩阵行数应与知识清单数量相等');

  return {
    version: 1,
    source: 'data/assessment.md',
    title,
    preambleHtml: renderBlocks(sectionLines(pre.trim())),
    sections: sections.map(({ body, ...rest }) => rest),
    matrix, milestones, deliverables, rubric, commands, tests,
    stats: {
      knowledge: matrix.length, roles,
      milestones: milestones.length, plannedMinutes: cumulative, calendarDays: 7,
      deliverables: deliverables.length, rubricDimensions: rubric.length, rubricWeight: 100,
      commands: commands.length, tests: tests.length, sections: sections.length,
    },
  };
}

export function buildAssessment() {
  const compiled = compileAssessment();
  fs.mkdirSync(path.dirname(OUT_DATA), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_DOC), { recursive: true });
  const js = '/* 自动生成：npm run build:assessment。请修改 data/assessment.md 后重新构建。 */\n' +
    'window.ASSESSMENT_DATA = ' +
    JSON.stringify(compiled).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') +
    ';\n';
  fs.writeFileSync(OUT_DATA, js, 'utf8');
  const markdown = fs.readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n')
    .replace(/\]\(\.\.\/cpp-exam-workbench\/docs\/knowledge\.md\)/g, '](../knowledge.md)');
  fs.writeFileSync(OUT_DOC, markdown, 'utf8');
  return compiled;
}

function printSummary(data) {
  const s = data.stats;
  console.log(`✓ 综合考核已编译：${s.sections} 个章节、${s.knowledge} 个知识落点（核心 ${s.roles.core} / 支撑 ${s.roles.support} / 挑战 ${s.roles.challenge}）`);
  console.log(`  ${s.commands} 个命令契约、${s.milestones} 个里程碑（${s.plannedMinutes} 分钟）、${s.deliverables} 项交付物、${s.rubricDimensions} 维量规（${s.rubricWeight} 分）、${s.tests} 组自测`);
  console.log(`  数据：${path.relative(ROOT, OUT_DATA)} · 文档：${path.relative(ROOT, OUT_DOC)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    printSummary(buildAssessment());
  } catch (error) {
    console.error(`✗ 综合考核编译失败：${error.message}`);
    process.exitCode = 1;
  }
}
