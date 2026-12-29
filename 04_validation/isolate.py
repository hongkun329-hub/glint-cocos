# Verify both directories in isolation, using a real browser clock and no network.
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil,tempfile,sys
if not __debug__:raise RuntimeError("Enable assertions, remove -O")
root=Path(__file__).resolve().parents[1]
with sync_playwright() as api, tempfile.TemporaryDirectory(prefix='glint_check_') as d:
    br=api.chromium.launch(channel='msedge',headless=True)
    for name in ['02_starter','03_reference']:
        # Copy into distinct directories without the sibling names present.
        folder=Path(d)/('练习 A' if name=='02_starter' else '实机 B')/'单独运行'
        shutil.copytree(root/name,folder)
        for w,h in [(1366,768),(390,844),(844,390)]:
            failures=[]
            p=br.new_page(offline=True,viewport={'width':w,'height':h},has_touch=w!=1366,
                reduced_motion='reduce')
            p.set_default_timeout(5500)
            p.on('pageerror', lambda exc: failures.append(str(exc)[:90]))
            p.on('request', lambda req: failures.append('outside isolated folder') if not req.url.startswith((folder.as_uri()+'/', 'data:', 'blob:')) else None)
            p.goto((folder/'index.html').as_uri())
            p.wait_for_selector('#ring[data-phase=ready]')
            assert p.evaluate("()=>cc.ENGINE_VERSION==='Cocos2d-JS v3.12' && !!cc.director.getRunningScene()")
            assert p.locator('#fx').get_attribute('aria-pressed')=='true'
            assert p.locator('#fx').inner_text()=='简效开'
            p.keyboard.press('Space')
            p.wait_for_selector('#ring[data-phase=fight]')
            p.keyboard.down('d')
            p.wait_for_function('()=>+ring.dataset.frame>=10')
            if name=='02_starter':
                assert '右移' in p.inner_text('#status')
                p.keyboard.up('d')
                p.keyboard.press('j')
                p.wait_for_function("()=>document.querySelector('#status').innerText.includes('轻拳')")
                assert p.evaluate('()=>+ring.dataset.blueX===348 && +ring.dataset.tick===0')
                print(name,w,h,'preview movement + jab, no combat',flush=True)
            else:
                p.keyboard.up('d')
                assert p.evaluate('()=>+ring.dataset.blueX>348&&+ring.dataset.tick>0')
                p.keyboard.press('j')
                print(name,w,h,'live movement + jab',flush=True)
            p.keyboard.press('h')
            assert p.locator('#guide').is_visible()
            a=p.locator('#ring').get_attribute('data-frame')
            p.wait_for_timeout(200)
            assert p.locator('#ring').get_attribute('data-frame')==a
            p.keyboard.press('Escape')
            p.wait_for_selector('#ring[data-phase=pause]')
            p.keyboard.press('r')
            p.wait_for_selector('#ring[data-phase=ready]')
            assert p.evaluate("()=>ring.dataset.frame==='0' && +ring.dataset.p===100 && +ring.dataset.e===100")
            assert not failures,failures
            p.close()
    br.close()
print('PASS isolated, offline, real time')
