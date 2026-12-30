/* 浏览器内 C++ 判题 Worker：JSCPP 解释执行 + 输出比对。
   只在本地 Worker 中运行，不发起任何网络请求。 */
'use strict';

// JSCPP 的浏览器包仍假设 window（导出目标）与 CommonJS 的 global 存在；Web Worker 只有 self，这里补两个只指向自身的别名。
self.window = self;
self.global = self;
importScripts('vendor/jscpp.bundle.js');

// 注意：厂商 bundle 以 var JSCPP 暴露全局；这里不能再用同名 const 声明（会触发重复声明 SyntaxError）。
const Runtime = self.JSCPP;
const TIME_LIMIT_MS = 1200;
const OUTPUT_LIMIT = 65536;

function normalizeOutput(text) {
  return String(text ?? '').replace(/\r\n/g, '\n').split('\n').map((line) => line.replace(/[ \t]+$/g, '')).join('\n').trim().replace(/\n{3,}/g, '\n\n');
}

function describeError(error) {
  if (!error) return 'Unknown runtime error.';
  if (typeof error === 'string') return error;
  const message = error.message || String(error);
  const name = error.name && !message.startsWith(error.name) ? error.name + ': ' : '';
  return name + message;
}

function classifyError(text) {
  if (/time limit exceeded/i.test(text)) return 'TLE';
  if (/parsing failure|unsyntactic|unexpected|syntax\s*error|parse\s*error|expected\s+.*\s+but/i.test(text)) return 'CE';
  return 'RE';
}

function memoryNow() {
  try {
    const value = self.performance && self.performance.memory && self.performance.memory.usedJSHeapSize;
    return Number.isFinite(value) ? value : null;
  } catch (err) { return null; }
}

self.onmessage = function (event) {
  const payload = event.data || {};
  const jobId = payload.jobId;
  const code = String(payload.code || '');
  const tests = Array.isArray(payload.tests) ? payload.tests : [];
  if (!Runtime || typeof Runtime.run !== 'function') {
    for (let i = 0; i < tests.length; i++) {
      self.postMessage({ type: 'test', jobId, index: i, result: { index: i, status: 'RE', output: '', error: 'JSCPP 运行时未加载：请检查 vendor/jscpp.bundle.js。', timeMs: 0, memoryBytes: null, memoryAvailable: false, outputTruncated: false } });
    }
    self.postMessage({ type: 'done', jobId });
    return;
  }

  for (let index = 0; index < tests.length; index++) {
    const test = tests[index] || {};
    const input = String(test.input ?? '');
    const expected = String(test.expected ?? '');
    let output = '';
    let rawLength = 0;
    let outputTruncated = false;
    let errorMessage = '';
    let status = 'AC';
    const memoryBefore = memoryNow();
    const started = self.performance.now();

    try {
      Runtime.run(code, input, {
        stdio: {
          write: function (chunk) {
            const text = String(chunk ?? '');
            rawLength += text.length;
            if (output.length < OUTPUT_LIMIT) {
              output += text.slice(0, OUTPUT_LIMIT - output.length);
            }
            if (rawLength > OUTPUT_LIMIT) outputTruncated = true;
          }
        },
        maxTimeout: TIME_LIMIT_MS
      });
    } catch (error) {
      errorMessage = describeError(error).slice(0, 4000);
      status = classifyError(errorMessage);
    }

    const elapsed = Math.max(0, Math.round(self.performance.now() - started));
    if (status === 'AC') {
      if (normalizeOutput(output) !== normalizeOutput(expected)) {
        status = 'WA';
      } else if (outputTruncated) {
        status = 'WA';
        errorMessage = '程序输出超过 64 KB 上限，判题按答案错误处理。';
      }
    }
    if (status === 'TLE') {
      errorMessage = `运行超时：本次解释执行超过 ${TIME_LIMIT_MS} ms 时限。` + (errorMessage ? `\n${errorMessage}` : '');
    }
    const memoryAfter = memoryNow();
    const memoryAvailable = memoryBefore !== null && memoryAfter !== null;
    const result = {
      index,
      status,
      output,
      outputTruncated,
      error: errorMessage,
      timeMs: elapsed,
      memoryBytes: memoryAvailable ? Math.max(0, memoryAfter - memoryBefore) : null,
      memoryAvailable
    };
    self.postMessage({ type: 'test', jobId, index, result });
  }
  self.postMessage({ type: 'done', jobId });
};
