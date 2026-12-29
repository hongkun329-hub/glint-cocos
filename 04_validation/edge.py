from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
if not __debug__:raise RuntimeError("Run without -O so checks are active.")
base=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description="Offline GLINT input and browser checks")
parser.add_argument('--project',type=Path,default=base/'03_reference')
parser.add_argument('--screens',type=Path,help='Save screenshots in a separate directory')
args=parser.parse_args()
if args.screens:
    args.screens.mkdir(parents=True,exist_ok=True)
game=args.project.resolve()
errors=[]
def tab(b,w=1366,h=768,dpr=1,touch=False):
    p=b.new_page(viewport={'width':w,'height':h},has_touch=touch,device_scale_factor=dpr,offline=True,reduced_motion='no-preference')
    p.on('pageerror',lambda e:errors.append(e.stack[:330]))
    p.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
    p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('file:','data:','blob:')) else (errors.append(r.request.url[:35]),r.abort()))
    p.add_init_script(script="""(()=>{
const root=window,callback=new Map();let key=0,virtual=performance.now(),origin=Date.now()-virtual;
Date.now=()=>Math.floor(virtual+origin);
Object.defineProperty(performance,'now',{value:()=>virtual});
root.requestAnimationFrame=fn=>{callback.set(++key,fn);return key};
root.cancelAnimationFrame=n=>callback.delete(n);
window.advanceFrame=(ms)=>{
 virtual+=ms;
 let current=[...callback.values()];callback.clear();
 for(const fn of current)fn(virtual);
 return callback.size
};
})();""")
    p.goto((game/'index.html').as_uri())
    p.wait_for_function("()=>window.cc && document.querySelector('#ring').dataset.phase === 'ready'",polling=30,timeout=5000)
    p.evaluate("""()=>{ for(let k=0;k<8;k++)advanceFrame(1000/60);window.runTo=(n)=>{let tries=0;while(+ring.dataset.frame<n && tries++<n*4+20 && ring.dataset.phase==='fight')advanceFrame(8);return [+ring.dataset.frame,+ring.dataset.tick,ring.dataset.phase,+ring.dataset.p,+ring.dataset.e]}; }""")
    print('open',w,h,errors[:2])
    return p
def snap(p,n):
    if args.screens:p.screenshot(path=str(args.screens/f'{n}.png'),scale='css')
with sync_playwright() as api:
    b=api.chromium.launch(channel='msedge',headless=True)
    print('Edge',b.version)
    for w,h,mobile,low in [(1366,768,False,False),(390,844,True,True),(844,390,True,False),(1366,768,False,True)]:
        p=tab(b,w,h,2 if mobile else 1,mobile)
        cdp=p.context.new_cdp_session(p)
        touches={}
        keys={'guard':'l','right':'d','left':'a','jab':'j','hook':'k'}
        def point(k):
            return p.evaluate("""id=>{let r=document.getElementById(id).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}}""",k)
        def dispatch(k,down):
            if not mobile:
                (p.keyboard.down if down else p.keyboard.up)(keys[k])
            else:
                if down:touches[k]={**point(k),'id':list(keys).index(k)+1}
                else:del touches[k]
                cdp.send('Input.dispatchTouchEvent',{'type':'touchStart' if down else 'touchEnd','touchPoints':list(touches.values())})
        def press(k):
            dispatch(k,True)
            dispatch(k,False)
        def tool(k):
            xy=point(k)
            (p.touchscreen.tap if mobile else p.mouse.click)(xy['x'],xy['y'])
        def run(n):
            state=p.evaluate('n=>runTo(n)',n)
            assert state[0]==n,(state,n)
            return state
        def check_camera():
            assert p.evaluate("""()=>{
             const w=Math.min(1280,ring.clientWidth*560/ring.clientHeight);
             const x=(1280-w)*parseFloat(getComputedStyle(ring).objectPosition)/100;
             return +ring.dataset.blueX>=x&&+ring.dataset.redX<=x+w&&w>=680
            }""")
        def freeze_check():
            now=p.evaluate('()=>JSON.stringify(ring.dataset)')
            p.evaluate('()=>{for(let i=0;i<110;i++)advanceFrame(21)}')
            assert now==p.evaluate('()=>JSON.stringify(ring.dataset)')
        assert p.evaluate("""()=>['left','right','guard','jab','hook','go','reset','fx','help'].every(k=>{
          const el=document.getElementById(k),r=el.getBoundingClientRect();
          return r.left>=0&&r.top>=0&&r.right<=innerWidth+.1&&r.bottom<=innerHeight+.1&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el
        })""")
        if w==390:
            gap=p.evaluate("""()=>{let r=[...document.querySelectorAll('#meta button')].map(e=>e.getBoundingClientRect());
                return Math.min(...r.slice(1).map((s,i)=>s.x-r[i].right))}""")
            assert gap>=6
            print('Portrait top controls, minimum gap',round(gap,2))
        if low:tool('fx')
        assert p.inner_text('#fx')==('简效开' if low else '简效关')
        ref=str(w)+('-lite' if low else '')
        assert p.get_attribute('#fx','aria-pressed')==str(low).lower()
        snap(p,'ready-'+ref)
        (tool('go') if mobile else p.keyboard.press('Space'))
        run(20)
        dispatch('right',True)
        if mobile:
            dispatch('guard',True)
            assert p.evaluate("()=>ring.dataset.guard==='1' && ring.dataset.right==='1'")
            dispatch('guard',False)
        run(35)
        tool('help')
        assert p.evaluate("()=>guide.open && ring.dataset.phase==='pause' && ring.dataset.right==='0'")
        assert '输入帧 35' in p.inner_text('#record')
        dispatch('right',False)
        p.keyboard.press('j')
        freeze_check()
        p.keyboard.press('Escape')
        tool('reset')
        tool('go')
        run(98)
        p.evaluate("()=>window.dispatchEvent(new Event('blur'))")
        assert p.evaluate("()=>ring.dataset.phase==='pause'")
        freeze_check()
        tool('go')
        assert run(585)==[585,557,'lost',0,100]
        assert int(p.inner_text('#numP'))==0
        assert p.inner_text('#go')=='再战'
        check_camera()
        snap(p,'lost-'+ref)
        tool('go')
        for start in (120,235,383,495):
            run(start-1)
            dispatch('guard',True)
            run(start+2)
            dispatch('guard',False)
            dispatch('right',True)
            if start==120:snap(p,'parry-'+ref)
            run(start+10)
            press('jab')
            run(start+17)
            dispatch('right',False)
            press('hook')
            if start==120:
                print('first pair',run(152))
                assert run(152)[3:]==[100,75]
                run(155)
                assert p.evaluate("()=>Math.abs(hpE.offsetWidth/hpE.parentElement.clientWidth-.75)<.01")
                snap(p,'impact-'+ref)
        final=run(527)
        print('counter',w,final)
        assert final==[527,455,'won',100,0]
        assert p.inner_text('#numP')=='100' and p.inner_text('#numE')=='0'
        check_camera()
        assert p.evaluate("()=>ring.dataset.parries==='4'&&ring.dataset.chains==='4'")
        assert p.evaluate("()=>hpE.getBoundingClientRect().width<3")
        snap(p,'won-'+ref)
        freeze_check()
        tool('reset')
        tool('go')
        dispatch('guard',True)
        assert run(2796)==[2796,2700,'lost',20,100]
        dispatch('guard',False)
        print('hold',w,run(2796))
        assert p.inner_text('#timeLeft')=='00' and p.inner_text('#numP')=='20'
        check_camera()
        snap(p,'timeout-'+ref)
        tool('reset')
        tool('go')
        for f in range(1,183,16):
            run(f-1)
            press('jab')
        run(183)
        assert '被识破' in p.inner_text('#status'),p.inner_text('#status')
        tool('reset')
        tool('go')
        for f in (116,117,122,123):
            if f!=116:
                tool('reset')
                tool('go')
            run(f-1)
            dispatch('guard',True)
            opening=run(123)
            dispatch('guard',False)
            assert opening[3]=={116:99,117:100,122:100,123:88}[f]
            assert p.inner_text('#numP')==str(opening[3])
        print('guard boundaries and UI',w,low,'PASS')
        assert not errors,errors[:3]
        p.close()
    b.close()
    print('PASS')
