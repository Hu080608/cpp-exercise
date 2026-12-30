"""浏览器冒烟测试（开发环境可选）：python scripts/smoke_browser.py
需要：pip install playwright && python -m playwright install chromium；并先运行 npm run serve。
本脚本只访问本机站点，不上传任何内容。"""
import os
import sys
import time
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SITE_BASE", "http://127.0.0.1:8080/")
ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "docs" / "assets"
MODE = sys.argv[1] if len(sys.argv) > 1 else "smoke"


def log(message):
    print("[smoke]", message, flush=True)


def launch_browser(p):
    """优先用环境变量或本机实际安装的 Chromium，避免 Playwright 版本与缓存版本不一致。"""
    candidates = []
    if os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE"):
        candidates.append(Path(os.environ["PLAYWRIGHT_CHROMIUM_EXECUTABLE"]))
    cache = Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright"
    if cache.is_dir():
        candidates += list(cache.glob("chromium-*/chrome-win*/chrome.exe"))
        candidates += list(cache.glob("chromium_headless_shell-*/chrome-headless-shell-win*/chrome-headless-shell.exe"))
    executable = next((str(path) for path in candidates if path.is_file()), None)
    options = {"headless": True}
    if executable:
        options["executable_path"] = executable
        log("Chromium: " + executable)
    return p.chromium.launch(**options)


def run_smoke(p):
    browser = launch_browser(p)
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, locale="zh-CN")
    page = context.new_page()
    console_errors = []
    page_errors = []
    failed_requests = []
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    page.on("requestfailed", lambda request: failed_requests.append(f"{request.method} {request.url} {request.failure}"))
    responses = []
    page.on("response", lambda response: responses.append((response.status, response.url)))

    page.goto(BASE, wait_until="networkidle")
    expect(page.locator(".hero")).to_be_visible()
    assert "把期末" in page.locator("h1").inner_text()
    log("首页加载成功：" + page.title())

    # 1. 填空题：错误答案 -> 错误反馈、解析、错题本；再做一次 -> 正确答案
    page.goto(BASE + "#bank?t=fill", wait_until="networkidle")
    page.wait_for_function("document.querySelector('.type-tab.is-active')?.dataset.type === 'fill'")
    expect(page.locator(".qcard").first).to_be_visible()
    qid = page.locator(".qcard").first.get_attribute("data-qid")
    q = page.evaluate("(id) => window.COURSE_DATA.questions.find(q => q.id === id)", qid)
    log(f"填空题 {qid} 已渲染：{q['stem'][:28]}")
    page.locator(f"#fill-{qid}").fill("__wrong_answer__")
    page.locator(f"#card-{qid} form").locator("button[type=submit]").click()
    expect(page.locator(f"#card-{qid} .review-banner.is-wrong")).to_be_visible()
    expect(page.locator(f"#card-{qid} .explanation")).to_contain_text("解析")
    assert "待订正" in page.locator(f"#card-{qid}").inner_text()
    log("填空错误判分 + 解析显示通过")
    page.locator(f"#card-{qid} .retry-btn").click()
    page.locator(f"#fill-{qid}").fill("  " + q["answer"].replace(" ", "   ") + "  ")
    page.locator(f"#card-{qid} form").locator("button[type=submit]").click()
    expect(page.locator(f"#card-{qid} .review-banner.is-correct")).to_be_visible()
    log("填空正确判分（含空白规范化）通过")

    # 2. 单选题：选择题页签同时包含单选与多选，首个按钮选项题即单选；只验证判分与解析
    page.goto(BASE + "#bank?t=choice", wait_until="networkidle")
    page.wait_for_function("document.querySelector('.type-tab.is-active')?.dataset.type === 'choice'")
    qid = page.locator(".qcard:has(button.option)").first.get_attribute("data-qid")
    q = page.evaluate("(id) => window.COURSE_DATA.questions.find(q => q.id === id)", qid)
    page.locator(f"#card-{qid} button.option").first.click()
    expect(page.locator(f"#card-{qid} .review-banner")).to_be_visible()
    expect(page.locator(f"#card-{qid} .answer-compare")).to_contain_text(q["answer"])
    expect(page.locator(f"#card-{qid} .explanation")).to_contain_text("解析")
    log(f"单选 {qid} 点击判分、答案与解析通过")

    # 3. 多选题：在另一页（或直接搜一个多选）
    page.goto(BASE + "#bank?s=" + "以下", wait_until="networkidle")
    multi_id = page.evaluate("window.COURSE_DATA.questions.find(q => q.type === 'multi').id")
    page.goto(BASE + "#bank?s=" + multi_id, wait_until="networkidle")
    page.wait_for_function("document.querySelector('#bank-search')?.value === '" + multi_id + "'")
    q = page.evaluate("(id) => window.COURSE_DATA.questions.find(q => q.id === id)", multi_id)
    log(f"多选题 {multi_id} 题面显示检查")
    assert page.locator(f"#card-{multi_id} input[data-multi-choice]").count() >= 4
    # 先故意少选一个正确项，验证错选/少选判错并进入解析卡
    wrong_choice = q["answer"][0]
    page.locator(f'#card-{multi_id} input[value="{wrong_choice}"]').check()
    page.locator(f"#card-{multi_id} form button[type=submit]").click()
    expect(page.locator(f"#card-{multi_id} .review-banner.is-wrong")).to_be_visible()
    page.locator(f"#card-{multi_id} .retry-btn").click()
    for letter in q["answer"]:
        page.locator(f'#card-{multi_id} input[value="{letter}"]').check()
    page.locator(f"#card-{multi_id} form button[type=submit]").click()
    expect(page.locator(f"#card-{multi_id} .review-banner.is-correct")).to_be_visible()
    log("多选少选判错 + 重做全选判对通过")

    # 4. 筛选、搜索、分页
    page.goto(BASE + "#bank", wait_until="networkidle")
    assert page.locator(".qcard").count() == 6
    page.locator("#bank-search").fill("指针")
    page.wait_for_timeout(300)
    assert "s=" in page.url
    count_text = page.locator("#result-count").inner_text()
    log("搜索“指针”结果：" + count_text.replace("\n", " "))
    assert int(page.locator("#result-count strong").inner_text()) > 0
    page.locator('[data-action="clear-filters"]').first.click()
    page.wait_for_timeout(200)
    page.locator(".type-tab", has_text="代码").click()
    page.wait_for_timeout(300)
    page.wait_for_function("document.querySelector('.type-tab.is-active')?.dataset.type === 'code'")
    assert page.locator(".qcard.code-card").count() > 0
    log("题型/搜索筛选和 URL 状态通过")

    # 5. 错题本
    page.goto(BASE + "#mistakes", wait_until="networkidle")
    assert "错题" in page.locator("h1").inner_text()
    log("错题本页：" + page.locator("h1").inner_text())

    # 6. 知识点清单
    page.goto(BASE + "#knowledge", wait_until="networkidle")
    kp_cards = page.locator(".kp-card").count()
    assert kp_cards == 46, f"知识点卡数量 {kp_cards}"
    assert page.locator(".kp-chapter").count() == 7
    assert page.locator(".q-chip").count() == 132  # 每道题对应一个覆盖标记
    log(f"知识点清单：{kp_cards} 张卡、7 章、132 个题号 chip 通过")

    # 7. 主题切换
    before = page.evaluate("document.documentElement.dataset.theme")
    page.locator('[data-action="toggle-theme"]').click()
    after = page.evaluate("document.documentElement.dataset.theme")
    assert before != after and after in ("dark", "light")
    page.locator('[data-action="toggle-theme"]').click()
    log("主题切换通过：" + before + " -> " + after)

    # 8. 回到仪表板，进度统计应反映已答题
    page.goto(BASE + "#dashboard", wait_until="networkidle")
    page.wait_for_selector(".hero")
    assert page.locator(".hero").is_visible()
    metric = page.locator(".ticket-metric strong").all_inner_texts()
    log("仪表板统计：" + " / ".join(metric))

    # 检查网络、控制台
    bad = [(status, url) for status, url in responses if status >= 400]
    if bad:
        raise AssertionError("发现 4xx/5xx 请求: " + str(bad[:10]))
    if failed_requests:
        raise AssertionError("发现失败请求: " + str(failed_requests[:10]))
    if page_errors:
        raise AssertionError("页面 JS 异常: " + str(page_errors[:10]))
    if console_errors:
        raise AssertionError("控制台 error: " + str(console_errors[:10]))
    log("全部冒烟检查通过：无 4xx/5xx、无失败请求、无 JS 异常、无 console.error")
    browser.close()


def run_visual(p):
    browser = launch_browser(p)
    console_errors = []
    page_errors = []
    failed = []
    context = browser.new_context(viewport={"width": 1440, "height": 980}, locale="zh-CN", device_scale_factor=1)
    page = context.new_page()
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    page.on("requestfailed", lambda request: failed.append(request.url))
    page.goto(BASE + "#dashboard", wait_until="networkidle")
    page.screenshot(path=str(SHOTS / "preview.png"), full_page=False)
    page.screenshot(path=str(SHOTS / "preview-full.png"), full_page=True)
    log("dashboard screenshot saved")
    page.goto(BASE + "#bank?t=code", wait_until="networkidle")
    page.wait_for_timeout(400)
    page.screenshot(path=str(SHOTS / "code-bank.png"), full_page=False)
    page.goto(BASE + "#knowledge", wait_until="networkidle")
    page.screenshot(path=str(SHOTS / "knowledge.png"), full_page=False)
    log("code-bank & knowledge screenshot saved")
    # dark
    page.goto(BASE + "#dashboard", wait_until="networkidle")
    page.evaluate("document.documentElement.dataset.theme = 'dark'; localStorage.setItem('cpp-exam-theme', 'dark')")
    page.reload(wait_until="networkidle")
    page.screenshot(path=str(SHOTS / "preview-dark.png"), full_page=False)
    log("dark screenshot saved")
    log(f"console errors: {console_errors}; page errors: {page_errors}; failed: {failed}")
    browser.close()


def run_mobile(p):
    """在 iPhone 13 逻辑尺寸下验证抽屉导航、题目渲染和横向溢出。"""
    browser = launch_browser(p)
    errors = []
    failed = []
    context = browser.new_context(viewport={"width": 390, "height": 844}, locale="zh-CN", device_scale_factor=1, is_mobile=True, has_touch=True)
    page = context.new_page()
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: failed.append(request.url))
    page.goto(BASE + "#dashboard", wait_until="networkidle")
    expect(page.locator(".hero")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "手机端首页横向溢出"
    page.screenshot(path=str(SHOTS / "mobile.png"), full_page=False)
    # 抽屉：最初隐藏，菜单按钮打开后可见，点击导航后关闭并切换页面
    sidebar = page.locator("#sidebar")
    assert "is-open" not in (sidebar.get_attribute("class") or "")
    page.locator('[data-action="toggle-sidebar"]').click()
    page.wait_for_function("document.getElementById('sidebar').classList.contains('is-open')")
    expect(page.locator("#sidebar-scrim")).to_be_visible()
    page.screenshot(path=str(SHOTS / "mobile-menu.png"), full_page=False)
    sidebar.locator('.nav-link[href="#bank"]').click()
    page.wait_for_function("!document.getElementById('sidebar').classList.contains('is-open')")
    expect(page.locator(".qcard").first).to_be_visible()
    page.goto(BASE + "#bank?t=code", wait_until="networkidle")
    expect(page.locator(".code-card").first).to_be_visible()
    page.evaluate("window.scrollTo(0, document.querySelector('.code-card').offsetTop)")
    page.wait_for_timeout(200)
    overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    page.screenshot(path=str(SHOTS / "mobile-code.png"), full_page=False)
    if errors or failed:
        raise AssertionError(f"手机端错误: console={errors[:5]}; failed={failed[:5]}")
    log(f"移动端 390x844：首页、抽屉导航、题库/代码题渲染通过；scrollWidth 溢出 {overflow}px")
    browser.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        if MODE == "visual":
            run_visual(p)
        elif MODE == "mobile":
            run_mobile(p)
        else:
            run_smoke(p)
