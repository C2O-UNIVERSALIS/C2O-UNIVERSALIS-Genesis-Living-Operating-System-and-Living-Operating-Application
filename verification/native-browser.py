"""Kyle Alexander Steen — original founder and research author.
Native browser checks, synthetic fresh context only; public educational pages only.
Requires Playwright and its installed Chromium. Absence is a failed acceptance run.
"""
import argparse
import asyncio
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
from threading import Thread
from urllib.parse import urlsplit

from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parent.parent

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

async def qualify(origin):
    async with async_playwright() as p:
        browser=await p.chromium.launch()
        try:
            context=await browser.new_context(service_workers="block")
            external=[]
            errors=[]
            async def boundary(route):
                url=route.request.url
                u=urlsplit(url)
                if u.scheme in {"data","blob"} or f"{u.scheme}://{u.netloc}"==origin:
                    await route.continue_()
                else:
                    external.append("out-of-scope request")
                    await route.abort()
            await context.route("**/*",boundary)
            async def page_at(relative):
                page=await context.new_page()
                page.on("pageerror",lambda err:errors.append("browser script error"))
                response=await page.goto(origin+"/"+relative,wait_until="load")
                if response is None or response.status!=200:
                    raise AssertionError("page unavailable")
                return page
            paths=sorted((ROOT/"examples").glob("*.html"))
            if not paths: raise AssertionError("public pages missing")
            for path in paths:
                page=await page_at("examples/"+path.name)
                if path.name=="terra-demo.html":
                    # Explicit educational interaction: all six timeline states,
                    # including withdrawal, late record and incomplete claim.
                    await page.locator("#subject").select_option(index=1)
                    if not (await page.locator("#question").inner_text()).strip():raise AssertionError("subject selection missing")
                    for index,answer in enumerate(("4 shaded seats","4 shaded seats","2 shaded seats","Count unknown","Count unknown","Review required")):
                        await page.locator("#record").select_option(index=index)
                        if await page.locator("#answer").inner_text()!=answer:raise AssertionError("wrong educational timeline response")
                        if not (await page.locator("#evidence").inner_text()).strip():raise AssertionError("missing evidence explanation")
                    print("Native Chromium: six public educational timeline interactions passed")
                result=await page.evaluate("""async () => ({
                   local:localStorage.length,session:sessionStorage.length,
                   cookie:document.cookie,db:(await indexedDB.databases()).length
                })""")
                if result!={"local":0,"session":0,"cookie":"","db":0}:
                    raise AssertionError("public page wrote browser storage")
                await page.close()
            if await context.cookies(): raise AssertionError("public cookies present")
            print(f"Native Chromium: {len(paths)} public page initial-load storage checks passed")
            if external or errors: raise AssertionError(f"blocked external requests: {len(external)}; page errors: {len(errors)}")
            await context.close()
        finally:
            await browser.close()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--edition",choices=["public"],required=True)
    parser.add_argument("--expected-commit",required=True)
    args=parser.parse_args()
    def git(*args):
        return subprocess.check_output(["git",*args],cwd=ROOT)
    if git("rev-parse","HEAD").decode().strip()!=args.expected_commit or git("status","--porcelain","--untracked-files=no"):
        raise RuntimeError("wrong revision or modified tracked checkout")
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=str(ROOT)))
    worker=Thread(target=server.serve_forever,daemon=True);worker.start()
    try:
        asyncio.run(qualify(f"http://127.0.0.1:{server.server_port}"))
    finally:
        server.shutdown()
        server.server_close()
        worker.join()

if __name__=="__main__":
    main()
