import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
Path("qa-output").mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    for width in [1440,375]:
        page=browser.new_page(viewport={"width":width,"height":1000 if width>400 else 850})
        page.set_default_timeout(10000)
        errors=[]
        page.on("console",lambda msg:errors.append(msg.text) if msg.type in ["error","warning"] else None)
        page.on("pageerror",lambda e:errors.append(str(e)))
        click=lambda s:page.locator(s).first.click()
        def snap(name,full=False):
            page.wait_for_timeout(450)
            lang=page.locator("html").get_attribute("lang")
            screen=f"{name}-{lang}-{width}"
            actual=page.evaluate("Math.max(document.documentElement.scrollWidth,document.querySelector(\'#main\').scrollWidth)")
            print(screen,actual,errors,flush=True)
            if name=="ticket":
                original=page.viewport_size
                ticket=page.locator("#ticket")
                height=int(ticket.bounding_box()["height"])+300
                page.set_viewport_size({"width":width,"height":max(original["height"],height)})
                ticket.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
                page.wait_for_timeout(250)
                ticket.screenshot(path="qa-output/"+screen+".png")
                page.set_viewport_size(original)
            else:
                page.screenshot(path="qa-output/"+screen+".png")
            if name=="calendar":
                assert page.evaluate("Array.from(document.querySelectorAll('.rdp-month')).every(m=>m.getBoundingClientRect().left>=0 && m.getBoundingClientRect().right<=innerWidth)")
            assert actual <= width
        def switch():
            click("header .pref")
            click(".preferences .chips button:not(.active)")
            page.wait_for_timeout(450)
        page.goto("http://127.0.0.1:"+sys.argv[1],wait_until="networkidle",timeout=60000)
        snap("home",True)
        click("button.date")
        snap("calendar")
        page.keyboard.press("Escape")
        page.wait_for_timeout(450)
        switch()
        snap("home",True)
        click("button.date")
        snap("calendar")
        assert page.locator(".rdp-month").count()==(2 if width>760 else 1)
        page.locator(".rdp-day_button:not(:disabled)").nth(3).click()
        page.locator(".rdp-day_button:not(:disabled)").nth(7).click()
        page.wait_for_timeout(550)
        click(".searchbtn")
        page.wait_for_selector("article")
        snap("results")
        for i in range(2):
            click(".quote button")
            page.wait_for_selector(".fare")
            if width>760:
                page.evaluate("document.getElementById('main').scrollTo(0,document.querySelector('article').offsetTop-208)")
            snap("fares")
            if width>760:
                click(".quote button")
            else:
                click(".sheet .modalhead button")
            page.wait_for_timeout(500)
            switch()
        if width<760:click(".hamb")
        click("header nav button:last-child")
        click(".chips button:last-child")
        click("section.noprint .outline")
        page.locator(".otp").fill("1234")
        click("[role=dialog] .primary")
        page.wait_for_selector("#ticket")
        snap("ticket",True)
        switch()
        snap("ticket",True)
        click(".roles button:last-child")
        page.wait_for_selector(".charts svg")
        snap("admin",True)
        click(".office .outline")
        snap("admin",True)
        click(".office aside button:nth-child(3)")
        snap("pricing",True)
        assert not errors, errors
        page.close()
    browser.close()
