import subprocess,json,os,time,sys
from playwright.sync_api import sync_playwright
from PIL import Image
W,H,L,B,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];only=sys.argv[6].split(',') if len(sys.argv)>6 else None
PORT=str(5300+W%97+(100 if "g" in sys.argv[0] else 0));SRV=subprocess.Popen(['node','server/play.mjs'],cwd='/home/claude/redline-game.github.io',env={**os.environ,'DIST':'/tmp/d1','PORT':PORT},stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(2);errs=[]
SEED={'name':'TurboShark82','tut':1,'geo':6,'xp':900,'cr':7600,'own':['kestrel','norden','rf180'],'st':{'races':31,'wins':9},'tr':{'n':1130,'hi':1130,'got':{str(i):1 for i in range(9)},'fr':1,'day':''},'set':{'touch':'arrows'}}
P=[('home','ui.home()'),('modes','ui.modes()')]+[('g_'+g,f"ui.group('{g}')") for g in('race','party','battle','stunts')]+[('m_'+k,f"ui.party('{k}')") for k in('cup','paint','chase','flag','rush','bomb','swap','bull','arena','tag')]+[
('friends','ui.friends()'),('friendsT',"ui.withFriends({mode:'fight',rule:'cup',mins:3})"),('lobby',"ui.enter()"),('pick',"ui.root.querySelector('[data-a=pick]').click()"),('lobbyF',"ui.net.send({t:'cfg',...ui.net.room.cfg,mode:'fight',rule:'',arena:'bowl',lives:3,bots:2})"),('left',"ui.net.leave();ui.home()"),
('crew','ui.crew()'),('clips','ui.clips()'),('garage','ui.garage()')]+[('ga%d'%i,f"document.querySelectorAll('.dock .tabs button')[{i}]?.click()") for i in(1,2,3)]+[('gs%d'%i,f"document.querySelectorAll('.dock .tabs button')[1].click();document.querySelectorAll('.gsub button')[{i}]?.click()") for i in(1,2,3)]+[
('build',"ui.nav('build')"),('road',"ui.trophies()"),('today',"ui.trophies('today')"),('goals',"ui.trophies('goals')"),('boards',"ui.trophies('world')"),
('prof','ui.prof()'),('s_c',"ui.settings(null,'controls')"),('s_s',"ui.settings(null,'save')"),('s_cam',"ui.settings(null,'camera')"),('s_g',"ui.settings(null,'graphics')"),('s_snd',"ui.settings(null,'sound')"),('s_h',"ui.settings(null,'help')"),
('levels','ui.levels()'),('races','ui.races()'),('bosses','ui.bosses()'),('rivals','ui.rivals()'),('climb',"ui.nav('climb')"),('events','ui.events()'),('setup','ui.setup()'),('park','ui.park()'),('share',"ui.brag({game:'Skyline',art:'c_skyline',car:'vortex',big:'1st place',sub:'1:42.318 on Skyline'})")]
JS=r"""()=>{const out=[],seen=new Set(),nm=e=>((e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,28)||e.className);const S=(e,k)=>{const o=getComputedStyle(e)['overflow'+k];return o==='auto'||o==='scroll'};
for(const e of document.querySelectorAll('#ui button,#ui a,#ui input,#ui h1,#ui h2,#ui h3,#ui b,#ui small,#ui p,#ui span,.brg button')){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const leaf=/BUTTON|A|INPUT/.test(e.tagName)||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!leaf||e.closest('.tr-w,.art'))continue;const r=e.getBoundingClientRect();if(r.width<3||r.height<3||getComputedStyle(e).visibility==='hidden'||+getComputedStyle(e).opacity===0)continue;
 let p=e.parentElement,scX=false,scY=false,bad='';for(;p&&p.id!=='ui';p=p.parentElement){const q=p.getBoundingClientRect(),c=getComputedStyle(p),box=p.matches('.card,.k-pan,section,article,.tile,.gt,button,.gmn-c');const oy=S(p,'Y')||p.scrollHeight>p.clientHeight+2&&S(p,'Y'),ox=S(p,'X');if(oy)scY=true;if(ox)scX=true;const hid=c.overflow!=='visible'||c.clipPath!=='none';if(box||hid){if(!scY&&(r.bottom>q.bottom+2||r.top<q.top-2))bad=`V ${Math.max(r.bottom-q.bottom,q.top-r.top).toFixed(0)} out of .${p.className||p.tagName}`;if(!scX&&(r.right>q.right+2||r.left<q.left-2))bad=`H ${Math.max(r.right-q.right,q.left-r.left).toFixed(0)} out of .${p.className||p.tagName}`}if(bad)break;if(c.position==='fixed')break}
 if(!bad&&!scX&&(r.right>innerWidth+1||r.left<-1))bad='off screen side';if(!bad&&!scY&&(r.bottom>innerHeight+1||r.top<-1))bad='off screen bottom';if(!bad&&e.scrollWidth>e.clientWidth+3&&e.clientWidth&&getComputedStyle(e).display!=='inline'&&getComputedStyle(e).overflow!=='visible')bad='cut text';if(!bad&&e.tagName==='BUTTON'){for(const b of document.querySelectorAll('#ui button')){if(b===e||e.contains(b)||b.contains(e)||!b.offsetParent)continue;const q=b.getBoundingClientRect(),w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>4&&h>4&&!b.closest('.gmn')===!e.closest('.gmn')){bad='over button '+nm(b);break}}}
 if(bad){const t=nm(e)+' | '+bad;if(!seen.has(t)){seen.add(t);out.push(t)}}}return out.slice(0,9)}"""
F=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
  c=b.new_context(viewport={'width':W,'height':H},has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script("if(!localStorage.getItem('redline.v2'))localStorage.setItem('redline.v2',%s)"%json.dumps(json.dumps(SEED)))
  s=c.new_cdp_session(pg);s.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'top':0,'left':L,'bottom':B,'right':L}})
  pg.goto(f'http://localhost:{PORT}/');pg.wait_for_function("window.rf&&rf.ui.screen==='home'",timeout=200000);pg.evaluate("rf.g.adapt=()=>{};0");pg.wait_for_timeout(5500)
  for n,e in P:
    if only and n not in only and not(n=='lobby' and 'pick' in only):continue
    try:pg.evaluate("()=>{const ui=rf.ui;"+e+";0}")
    except Exception as x:print(n,'ERR',str(x)[:120]);continue
    pg.wait_for_timeout(1900 if n.startswith('lob') else 1100);pg.evaluate("document.activeElement?.blur();document.querySelector('.accn')?.remove()");pg.screenshot(path=f'/tmp/ph_{n}.png');F.append(n);r=pg.evaluate(JS)
    if r:print(n,'\n   '+'\n   '.join(r),flush=True)
  print('errs',errs[:5])
finally:SRV.kill()
sc=2 if W>800 else 2
for k in range(0,len(F),10):
  Q=F[k:k+10];I=Image.new('RGB',(sc*(W+6),-(-len(Q)//sc)*(H+6)))
  for i,n in enumerate(Q):I.paste(Image.open(f'/tmp/ph_{n}.png').convert('RGB'),(i%sc*(W+6),i//sc*(H+6)))
  I.save(f'/tmp/{out}{k//10}.jpg',quality=80)
print(F)
