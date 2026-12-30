// 题库 DSL：短小、可校验，构建时统一补齐 id / chapter / type。
export function fill(kp, stem, answer, explanation, extra = {}) {
  return { kp, stem, type: 'fill', answer, explanation, ...extra };
}
export function single(kp, stem, options, answer, explanation) {
  return { kp, stem, type: 'single', options, answer, explanation };
}
export function multi(kp, stem, options, answer, explanation) {
  return { kp, stem, type: 'multi', options, answer, explanation };
}
export function code(kp, title, statement, input, output, samples, starter, reference, tests, explanation) {
  return { kp, type: 'code', title, stem: statement, input, output, samples,
    starter: starter.trim() + '\n', reference: reference.trim() + '\n', tests, explanation };
}
