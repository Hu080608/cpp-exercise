"""真实浏览器中的代码题端到端测试（开发环境可选）。

先运行 `python -m http.server 8080 --directory docs`（或 npm run serve），再运行：
    python scripts/smoke_code.py             # 13 道代码题的参考解答全部提交，检查数到 AC
    python scripts/smoke_code.py outcomes    # 额外验证 WA / CE / RE / TLE 与真实 Worker 执行
脚本只需要 Python Playwright；若 Playwright 与浏览器缓存版本不同，会自动使用本机已装 Chromium。
"""
import os
import sys
import time
from playwright.sync_api import sync_playwright
from smoke_browser import BASE, MODE, launch_browser, log

# 若从仓库根目录直接运行，保证同目录模块可导入
sys.path.insert(0, os.path.dirname(__file__))


def collect_errors(page, console_errors, page_errors, failed):
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    page.on("requestfailed", lambda request: failed.append(f"{request.method} {request.url} {request.failure}"))


def set_code(page, qid, code):
    editor = page.locator(f"#editor-{qid}")
    editor.wait_for(state="visible")
    editor.fill(code)
    return editor


def wait_verdict(page, qid, timeout=60000):
    stamp = page.locator(f"#result-{qid} .verdict-stamp.ok, #result-{qid} .verdict-stamp.bad")
    stamp.first.wait_for(state="visible", timeout=timeout)
    return page.locator(f"#result-{qid} .verdict-summary").inner_text().replace("\n", " | ")


def run_all(p):
    browser = launch_browser(p)
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, locale="zh-CN")
    page = context.new_page()
    console_errors, page_errors, failed = [], [], []
    collect_errors(page, console_errors, page_errors, failed)
    page.goto(BASE + "#bank?t=code", wait_until="networkidle")
    page.wait_for_function("document.querySelector('.type-tab.is-active')?.dataset.type === 'code'")
    qs = page.evaluate("window.COURSE_DATA.questions.filter(q => q.type === 'code').map(q => ({id:q.id,title:q.title,reference:q.reference,tests:q.tests.length}))")
    assert len(qs) == 13, f"expected 13 code questions, got {len(qs)}"
    total_tests = 0
    for i, q in enumerate(qs, 1):
        qid = q["id"]
        # SPA search only re-renders the result list and keeps the filter panel input focused.
        search = page.locator("#bank-search")
        search.fill(qid)
        page.wait_for_selector(f"#editor-{qid}")
        set_code(page, qid, q["reference"])
        page.locator(f'button[data-action="run-code"][data-mode="submit"][data-qid="{qid}"]').click()
        verdict = wait_verdict(page, qid)
        assert verdict.startswith("AC"), f"{qid} {q['title']} 未 AC: {verdict}; panel={page.locator(f'#result-{qid}').inner_text()[:600]}"
        rows = page.locator(f"#result-{qid} .test-row .test-status").all_inner_texts()
        assert len(rows) == q["tests"], f"{qid} test rows {len(rows)} != {q['tests']}"
        total_tests += q["tests"]
        log(f"[{i:02d}/{len(qs)}] {qid} {q['title']} AC，{q['tests']} 个测试点 | {verdict[:130]}")
    assert total_tests == 57, total_tests

    # 提交后刷新：进度、代码草稿应从 localStorage 恢复，而不是只存在内存里。
    page.goto(BASE + "#dashboard", wait_until="networkidle")
    page.wait_for_selector(".hero")
    metrics = page.locator(".ticket-metric strong").all_inner_texts()
    assert metrics[0].strip() == "13", metrics
    log("刷新后仪表板已答对代码题数：" + metrics[0])
    assert not console_errors and not page_errors and not failed, (console_errors[:5], page_errors[:5], failed[:5])
    log(f"全部代码题端到端通过：{len(qs)} 题 / {total_tests} 个测试点全部 AC；无控制台/页面错误")
    browser.close()


def run_outcomes(p):
    browser = launch_browser(p)
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, locale="zh-CN")
    page = context.new_page()
    console_errors, page_errors, failed = [], [], []
    collect_errors(page, console_errors, page_errors, failed)
    page.goto(BASE + "#bank?t=code", wait_until="networkidle")
    page.wait_for_function("document.querySelector('.type-tab.is-active')?.dataset.type === 'code'")
    page.locator("#bank-search").fill("q120")
    page.wait_for_selector("#editor-q120")
    qid = "q120"
    samples = [
        ("WA", "答案错误", "#include <iostream>\nusing namespace std;\nint main(){ long long n; cin >> n; cout << 0 << endl; return 0; }\n"),
        ("CE", "编译错误", "int main( { this is not valid C++\n"),
        ("RE", "运行错误", "#include <iostream>\nusing namespace std;\nint main(){ int a = 0; cout << 1 / a << endl; return 0; }\n"),
        ("TLE", "运行超时", "int main(){ while (true) { } return 0; }\n"),
    ]
    for expected, label, code in samples:
        set_code(page, qid, code)
        page.locator(f'button[data-action="run-code"][data-mode="submit"][data-qid="{qid}"]').click()
        # CE completes synchronously in the worker very fast; TLE takes about a second.
        stamp = page.locator(f"#result-{qid} .verdict-stamp")
        page.wait_for_function("document.querySelector('#result-q120 .verdict-stamp')?.classList.contains('ok') || document.querySelector('#result-q120 .verdict-stamp')?.classList.contains('bad')", timeout=30000)
        text = stamp.inner_text().strip()
        panel = page.locator(f"#result-{qid}").inner_text().replace("\n", " | ")
        log(f"结果 {text}（期望 {expected} / {label}）| {panel[:260]}")
        assert text == expected, f"expected {expected}, got {text}: {panel[:800]}"
        if expected in ("CE", "RE", "TLE"):
            assert page.locator(f"#result-{qid} .error-text").count() > 0, f"{expected} should show an error message"
        if expected == "WA":
            assert "实际输出" in panel or "测试点" in panel
    # TLE 终止其 Worker 后，同一题应能重新启动 Worker 并正常判对。
    reference = page.evaluate("window.COURSE_DATA.questions.find(q => q.id === 'q120').reference")
    set_code(page, qid, reference)
    page.locator(f'button[data-action="run-code"][data-mode="submit"][data-qid="{qid}"]').click()
    page.locator("#result-q120 .verdict-stamp.ok").wait_for(state="visible", timeout=30000)
    recovered = page.locator("#result-q120 .verdict-summary").inner_text().replace("\n", " | ")
    assert "AC" in recovered, f"q120 did not recover after TLE: {recovered}"
    log("TLE 后恢复：重建 Worker 并重新提交参考解得到 AC | " + recovered[:160])
    assert not console_errors and not page_errors and not failed, (console_errors[:5], page_errors[:5], failed[:5])
    log("判题边界通过：WA / CE / RE / TLE 均真实返回，TLE 后可恢复 AC；无控制台/页面错误")
    browser.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        if MODE == "outcomes":
            run_outcomes(p)
        else:
            run_all(p)
