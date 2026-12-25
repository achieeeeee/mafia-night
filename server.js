const http = require('http');
const crypto = require('crypto');
const ROLES = ['mafia', 'doctor', 'detective', 'boy'];
const rooms = new Map();

const PAGE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@700;900&display=swap"><title>ليلة المافيا</title><style>
*{box-sizing:border-box}
body{margin:0;height:100vh;height:100dvh;overflow:hidden;background:linear-gradient(#090b1f,#27133a,#55132c,#090b1f);background-size:100% 300%;animation:sky 14s ease infinite alternate;color:#f6ead0;font:16px/1.4 Tahoma,Arial,sans-serif}
body:before{content:"";position:fixed;top:2vh;left:7vw;width:54px;height:54px;border-radius:50%;background:#ffe9ad;animation:glow 3s infinite alternate}
.fog{position:fixed;bottom:-20vh;left:-50%;width:200%;height:40vh;background:radial-gradient(closest-side,#b9a6ff22,transparent);animation:fog 12s ease-in-out infinite alternate;pointer-events:none}
main{position:relative;height:100%;max-width:28rem;margin:auto;padding:.8rem;display:flex;flex-direction:column;gap:.5rem}
h1{margin:0;text-align:center;font-size:2.2rem;text-shadow:0 3px 0 #a3172f,0 0 24px #ff3355;animation:flicker 4s infinite}
h2,p{margin:0;text-align:center;font-size:1rem}
#app{flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem}
input,button{font:inherit;border-radius:12px;border:1px solid #ffffff33;padding:.5rem .8rem;color:#f6ead0;background:#0d0b1dcc}
button{cursor:pointer;background:linear-gradient(#e0314f,#8f1029);transition:transform .15s,filter .2s}
button:hover{filter:brightness(1.2)}button:active{transform:scale(.93)}button:disabled{opacity:.35}
.list{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:.4rem;align-content:start}
.tile{display:flex;align-items:center;gap:.3rem;padding:.35rem .5rem;border-radius:12px;background:#0d0b1dbb;border:1px solid #ffffff22}
.tile span{flex:1;overflow-wrap:anywhere}.tile button{padding:.15rem .55rem}
.roles{display:grid;grid-template-columns:1fr 1fr;gap:.4rem}
.roles .tile{flex-wrap:wrap;justify-content:center}.roles span{flex-basis:100%;text-align:center}
.roles b{min-width:2rem;text-align:center;font-size:1.3rem}
.go:enabled{animation:pulse 1.3s infinite}
.new{animation:pop .5s cubic-bezier(.2,1.6,.4,1) both}
#card{flex:1;min-height:0;padding:0;border:0;background:none;perspective:900px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;animation:deal 1s cubic-bezier(.2,1.3,.4,1) both}
#card:active{transform:none}
.flip{display:block;position:relative;height:100%;transform-style:preserve-3d;transition:transform .6s}
.open .flip{transform:rotateY(180deg)}
.face{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.8rem;border-radius:22px;border:6px double #e8c97a;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:repeating-linear-gradient(45deg,#3a0d22 0 14px,#2a0919 14px 28px);font-size:1.4rem}
.back{transform:rotateY(180deg);background:#f6ead0;color:#1b1030}
.icon{font-size:4.5rem;animation:float 2s ease-in-out infinite alternate}
@keyframes sky{to{background-position:0 100%}}
@keyframes glow{to{box-shadow:0 0 60px 22px #ffe9ad55}}
@keyframes fog{to{transform:translateX(30%)}}
@keyframes flicker{92%,96%{opacity:1}94%{opacity:.4}}
@keyframes pulse{50%{transform:scale(1.04);box-shadow:0 0 24px #ff3355}}
@keyframes pop{from{opacity:0;transform:scale(.3)}}
@keyframes deal{from{opacity:0;transform:translateY(-80vh) rotate(720deg) scale(.2)}}
@keyframes float{to{transform:translateY(-10px)}}
.tabs{display:flex;gap:.3rem}.tabs button{flex:1;opacity:.55}.tabs .on{opacity:1;box-shadow:0 0 14px #ff3355}
.sel{outline:3px solid #ffe9ad;background:#7a1530}
.chat{height:6.5rem;overflow:auto;background:#0009;border-radius:12px;padding:.4rem;animation:pop .4s}
.send{display:flex;gap:.3rem}.send input{flex:1;min-width:0}
body,input,button{font-family:Cairo,Tahoma,sans-serif;font-weight:700}
h1,h2,b,.go{font-weight:900}h1{font-size:2.6rem}
button{box-shadow:0 4px 0 #4c0716}
.big{font-size:1.5rem;padding:.9rem}
.scene>*{animation:rise .5s cubic-bezier(.2,1.5,.4,1) both}
.scene>:nth-child(2){animation-delay:.08s}.scene>:nth-child(3){animation-delay:.16s}.scene>:nth-child(n+4){animation-delay:.24s}
.scene>.go:enabled{animation:rise .5s both,pulse 1.2s .6s infinite}
.tile{animation:sway 2.5s ease-in-out infinite alternate}
.spark{position:fixed;bottom:-3rem;pointer-events:none;opacity:.35;animation:fly linear infinite}
.splash{position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:1rem;background:#080510ee;font-size:2rem;font-weight:900;pointer-events:none;animation:splash 2s both}
.splash i{font-size:8rem;font-style:normal;animation:boom .7s cubic-bezier(.2,1.8,.4,1) both}
@keyframes rise{from{opacity:0;transform:translateY(40px) scale(.8)}}
@keyframes sway{to{transform:translateY(-4px)}}
@keyframes fly{to{transform:translateY(-115vh) rotate(360deg)}}
@keyframes splash{0%{opacity:0}12%,80%{opacity:1}100%{opacity:0;visibility:hidden}}
@keyframes boom{from{transform:scale(0) rotate(-180deg)}}
#bg{position:fixed;inset:0;pointer-events:none;overflow:hidden}
#bg i{position:absolute;font-style:normal}
.star{width:3px;height:3px;border-radius:50%;background:#fff;animation:twinkle 2s infinite alternate}
.house{bottom:0;background:#05040b repeating-linear-gradient(0deg,transparent 0 18px,#05040b 18px 30px),#05040b;border-top:4px solid #2a1838}
.house:after{content:"";position:absolute;inset:12px 8px 0;background:radial-gradient(#ffd66b 35%,transparent 40%) 0 0/22px 30px;animation:twinkle 3s infinite alternate}
.prop{font-size:clamp(3rem,9vw,8rem);opacity:.3;animation:sway 3s ease-in-out infinite alternate}
@keyframes twinkle{to{opacity:.25}}
.report{padding:.5rem;border-radius:14px;border:2px solid #e8c97a;background:#0d0b1dee}
#mute{position:fixed;top:.5rem;right:.5rem;z-index:10;font-size:.8rem;padding:.3rem .7rem}
body:before{display:none}
main{z-index:1}
#app>p,#app>h2,h1{text-shadow:0 2px 6px #000,0 0 14px #000}
#app input{background:#0d0b1de6}
</style></head><body><div id="bg"></div><main><h1>ليلة المافيا</h1><div id="app"></div><p id="msg" role="alert"></p></main><script>
const ROLES=['mafia','doctor','detective','boy'];
const NAMES={mafia:'مافيا',doctor:'طبيب',detective:'محقق',boy:'ولد',civilian:'مدني'};
const ICONS={mafia:'🔪',doctor:'🩺',detective:'🕵️',boy:'👦',civilian:'👤'};
const app=document.getElementById('app'),msg=document.getElementById('msg');
let room=(new URLSearchParams(location.search).get('room')||'').toUpperCase(),token=null,last='',seen=new Set();
const asBot=location.hash.startsWith('#bot=');
if(asBot)token=location.hash.slice(5);else try{token=localStorage.getItem('t-'+room)}catch(e){}
function el(tag,text,parent,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;(parent||app).append(e);return e}
function button(text,fn,parent,cls){const b=el('button',text,parent,cls);b.onclick=fn;return b}
function call(action,data){return api(action,data).then(refresh)}
async function api(action,data){
  const r=await fetch('/api/'+action,{method:'POST',body:JSON.stringify(Object.assign({room,token},data))});
  const j=await r.json();msg.textContent=j.error||'';return j;
}
async function enter(action,name){
  const j=await api(action,{name});if(j.error)return;
  room=j.room;token=j.token;
  try{localStorage.setItem('t-'+room,token)}catch(e){}
  history.replaceState(null,'','?room='+room);refresh();
}
function home(){
  app.textContent='';
  el('span','🕴️',app,'icon').style.textAlign='center';
  el('p',room?'ادخل اسمك وانضم للعبة':'انشئ لعبة وارسل الرابط لاصحابك');
  const n=el('input','');n.placeholder='اسمك';n.maxLength=20;
  button(room?'انضم':'انشئ لعبة',()=>enter(room?'join':'create',n.value));
}
// Original theme made in the browser, no audio files
let ac,out,beat=0,when=0,muted=false;
try{muted=localStorage.getItem('muted')==='1'}catch(e){}
function note(freq,t,len,vol){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=freq;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(1.2,len/3));g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+len)}
// Original winter ambience: wind, a low drone and a sparse slow melody
let windy=false;
function wind(){
  const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();
  src.buffer=b;src.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=1.5;g.gain.value=.05;
  lfo.frequency.value=.08;depth.gain.value=220;lfo.connect(depth);depth.connect(f.frequency);
  src.connect(f);f.connect(g);g.connect(out);src.start();lfo.start();
}
const PHRASES=[[293.7,349.2,329.6,220],[261.6,246.9,293.7,196],[349.2,440,392,293.7],[329.6,261.6,246.9,220]];
function tick(){
  if(ac.state!=='running')return;
  if(!windy){windy=true;wind()}
  when=Math.max(when,ac.currentTime);
  while(when<ac.currentTime+.5){
    note(73.4,when,11,.11);note(110,when,11,.05);
    PHRASES[beat%4].forEach((f,i)=>{const t=when+1+i*2.1;note(f,t,3,.07);note(f*2.003,t,3,.012)});
    beat++;when+=10;
  }
}
function startSound(){
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.connect(ac.destination);out.gain.value=muted?0:.12;setInterval(tick,100)}
  if(ac.state!=='running')ac.resume();
}
['pointerdown','click','keydown'].forEach(e=>document.addEventListener(e,startSound));
const mute=button('',()=>{muted=!muted;try{localStorage.setItem('muted',muted?'1':'0')}catch(e){}if(out)out.gain.value=muted?0:.12;label()},document.body);
mute.id='mute';function label(){mute.textContent=muted?'شغل الصوت':'كتم الصوت'}label();
function hit(){if(!ac||ac.state!=='running')return;const t=ac.currentTime;[523.3,659.3,784].forEach((f,i)=>note(f,t+i*.15,1.8,.07))}
function splash(icon,text){hit();const d=el('div','',document.body,'splash');el('i',icon,d);el('span',text,d);setTimeout(()=>d.remove(),2000)}
// City scene drawn on a canvas at the screen's full pixel density and refresh rate
const cv=el('canvas','',document.getElementById('bg')),g=cv.getContext('2d');cv.style.cssText='width:100%;height:100%';
let W,H,U,towers=[];
function size(){const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);U=Math.max(.55,Math.min(W/1300,H/800));
  towers=[];for(let x=-20;x<W;){const w=50+Math.random()*80;towers.push([x,w,H*(.12+Math.random()*.33),Math.random()]);x+=w+4}}
addEventListener('resize',size);size();
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(c,p){g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.fill()}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function line(c,w,p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
// A person, feet at x,y. dir is 1 facing right, -1 facing left
function man(x,y,dir,coat,hat,arm,low){
  g.save();g.translate(x,y);g.scale(U*dir,U);const d=low?30:0;
  g.fillStyle='#0006';g.beginPath();g.ellipse(0,3,28,7,0,0,7);g.fill();
  line('#14111f',12,low?[[-22,0],[2,-18],[-8,-34]]:[[-14,0],[-4,-40]]);line('#14111f',12,low?[[24,0],[16,-26],[-6,-34]]:[[14,0],[4,-40]]);
  poly(coat,[[-18,-36+d*.3],[18,-36+d*.3],[14,-92+d],[-14,-92+d]]);
  dot(0,-106+d,14,'#e2ad85');box(-20,-119+d,40,5,hat);box(-12,-132+d,24,14,hat);
  line(coat,9,[[6,-82+d],[26,-70+d],arm]);dot(arm[0],arm[1],5,'#e2ad85');if(!low){box(arm[0],arm[1]-9,22,8,'#c9ccd6');box(arm[0],arm[1]-4,7,11,'#c9ccd6')}
  g.restore();
}
function shot(x,y,dir,t){const k=t%1;if(k>.55)return;
  if(k<.12)poly('#ffd24a',[[x,y-9*U],[x+dir*28*U,y],[x,y+9*U],[x+dir*8*U,y]]);
  const bx=x+dir*k*520*U;line('#fff3b0',3*U,[[bx,y],[bx+dir*26*U,y]])}
function car(z,lane,police,t){
  const hz=H*.55,y=hz+(H-hz)*z*z,s=(.12+z*z*1.5)*U,x=W/2+lane*W*.3*(z*z+.04);
  g.save();g.translate(x,y);g.scale(s,s);
  g.fillStyle='#0005';g.beginPath();g.ellipse(0,0,78,14,0,0,7);g.fill();box(-66,-22,24,26,'#08070c');box(42,-22,24,26,'#08070c');
  poly(police?'#e9ecf5':'#b91c32',[[-70,-10],[70,-10],[62,-55],[-62,-55]]);
  poly(police?'#1c2a55':'#5c0d1a',[[-48,-55],[48,-55],[34,-92],[-34,-92]]);
  dot(-46,-32,9,'#fff6c0');dot(46,-32,9,'#fff6c0');box(-20,-30,40,10,'#111');
  if(police){const f=Math.floor(t*7)%2;box(-30,-104,28,12,f?'#ff2b45':'#5a1420');box(2,-104,28,12,f?'#14245a':'#2f7bff');dot(f?-16:16,-98,48,f?'#ff2b4555':'#2f7bff55')}
  g.restore();
}
function frame(ms){
  const t=ms/1000,hz=H*.55;
  const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#0b0a2a');sky.addColorStop(.65,'#5b1e5e');sky.addColorStop(1,'#ff7a45');
  box(0,0,W,hz,sky);dot(W*.5,hz,110*U,'#ffc15e');
  towers.forEach(([x,w,h,r])=>{box(x,hz-h,w,h,r>.5?'#171233':'#21173d');poly('#0e0a22',[[x+w,hz-h],[x+w+10,hz-h+10],[x+w+10,hz],[x+w,hz]]);
    for(let i=8;i<w-10;i+=16)for(let j=10;j<h-10;j+=22)if(Math.sin(i*7+j*3+r*99+Math.floor(t/3))>.55)box(x+i,hz-h+j,6,9,'#ffd978')});
  box(0,hz,W,H-hz,'#2b2440');
  poly('#14121d',[[W*.47,hz],[W*.53,hz],[W*.97,H],[W*.03,H]]);
  line('#ff5fa2',3,[[W*.47,hz],[W*.03,H]]);line('#4fe3ff',3,[[W*.53,hz],[W*.97,H]]);
  for(let i=0;i<9;i++){const z=((i/9+t*.55)%1),a=z*z,b=Math.min(1,a+.05*z);poly('#ffd24a',[[W/2-1-4*a,hz+(H-hz)*a],[W/2+1+4*a,hz+(H-hz)*a],[W/2+1+5*b,hz+(H-hz)*b],[W/2-1-5*b,hz+(H-hz)*b]])}
  const c=(t*.22)%1.25;car(c,-.55+Math.sin(t*2)*.12,true,t);car(c+.22,.45+Math.sin(t*2.6)*.18,false,t);
  // Left side: a mafia gunman and a police officer shooting at each other
  const lx=Math.max(45*U,W*.05),y1=H*.74,gap=Math.max(170*U,W*.17),kick=Math.sin(t*14)*2;
  man(lx,y1,1,'#2a2a33','#111',[48+kick,-78]);shot(lx+52*U,y1-78*U,1,t*1.3);
  man(lx+gap,y1,-1,'#2350a8','#14245a',[48-kick,-70]);shot(lx+gap-52*U,y1-70*U,-1,t*1.1+.5);
  box(lx+20*U,y1-30*U,26*U,32*U,'#6b4a2a');
  // Right side: the detective searching footprints
  const rx=W-Math.max(90*U,W*.1),y2=H*.7,mx=Math.sin(t*1.8)*16;
  man(rx,y2,-1,'#9a7445','#5a4020',[46+mx,-48],true);
  const gx=rx-(58+mx)*U,gy=y2-40*U;g.strokeStyle='#e8c97a';g.lineWidth=5*U;g.beginPath();g.arc(gx,gy,17*U,0,7);g.stroke();dot(gx,gy,14*U,'#bfeaff55');
  for(let i=0;i<4;i++)dot(rx-(90+i*30)*U,y2+(i%2)*9*U,5*U,'#ffffff55');
  // Bottom right: the doctor helping someone who is down
  const dx=W-Math.max(80*U,W*.14),y3=H*.95,p=Math.sin(t*5)*5;
  g.save();g.translate(dx-80*U,y3);g.scale(U,U);box(-60,-18,80,18,'#3d6b57');dot(32,-12,13,'#e2ad85');line('#14111f',11,[[-58,-8],[-94,-4]]);g.restore();
  man(dx,y3,-1,'#f2f4f8','#f2f4f8',[58,-30+p],true);
  box(dx+30*U,y3-30*U,44*U,30*U,'#fff');box(dx+48*U,y3-26*U,8*U,22*U,'#e0314f');box(dx+41*U,y3-19*U,22*U,8*U,'#e0314f');
  for(let i=0;i<3;i++){const k=(t*.7+i/3)%1;g.globalAlpha=1-k;box(dx-60*U+i*14*U,y3-(70+k*60)*U,14*U,4*U,'#5dff9b');box(dx-55*U+i*14*U,y3-(75+k*60)*U,4*U,14*U,'#5dff9b')}
  g.globalAlpha=1;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
let testOpen=false,botCount=6,scene='',S,tab='card',flipped=false,draft='',lastStep=null;
function card(s){
  const c=button('',()=>{flipped=!flipped;c.classList.toggle('open',flipped);fill();if(navigator.vibrate)navigator.vibrate(30)},app);
  c.id='card';if(flipped)c.className='open';
  const flip=el('span','',c,'flip'),front=el('span','',flip,'face');
  el('span','🌙',front,'icon');el('span','اضغط لقلب البطاقة',front);
  const back=el('span','',flip,'face back');
  function fill(){if(!flipped){setTimeout(()=>{if(!flipped)back.textContent=''},600);return}
    back.textContent='';el('span',ICONS[s.role],back,'icon');el('b',NAMES[s.role],back);
    if(s.team.length)el('span','المافيا معك: '+s.team.join('، '),back)}
  fill();
}
function chat(role,msgs){
  const box=el('div','',app,'chat');
  msgs.forEach(m=>el('div',m.from+': '+m.text,box));
  const row=el('div','',app,'send'),i=el('input','',row);i.id='say';i.placeholder='رسالة';i.value=draft;i.maxLength=200;
  i.oninput=()=>draft=i.value;
  const go=()=>{const text=draft;draft='';call('say',{role,text})};
  i.onkeydown=e=>{if(e.key==='Enter')go()};button('ارسل',go,row);
  box.scrollTop=box.scrollHeight;
}
function targets(s,kind,label){
  el('h2',label);const list=el('div','',app,'list');
  s.targets.forEach(p=>button(p.name+(p.mate?' ('+NAMES[s.role]+')':''),()=>call('pick',{kind,id:p.id}),list,s.picks[kind]===p.id?'sel':''));
}
function tabs(items){
  const bar=el('div','',app,'tabs');
  items.forEach(([k,label])=>button(label,()=>{tab=k;draft='';draw(S)},bar,tab===k?'on':''));
}
function draw(s){
  const key=[s.result,testOpen,s.started,s.night,s.step,s.news,tab].join();
  app.className=key===scene?'':'scene';
  if(S&&key!==scene){
    if(s.started&&!S.started)splash('🎴','بدات اللعبة');
    else if(s.role==='detective'&&s.result&&s.result!==S.result)splash('🕵️',s.result);
    else if(s.step&&s.step!==S.step)splash(ICONS[s.step],NAMES[s.step]+' اصحى');
    else if(s.news&&s.news!==S.news)splash('☀️',s.news);
  }
  scene=key;S=s;const typing=document.activeElement&&document.activeElement.id==='say';
  app.textContent='';
  if(s.owner){
    if(testOpen){testPanel(s);return}
    button('تجربة',()=>{testOpen=true;draw(S)});
  }
  if(!s.started){flipped=false;tab='card';lastStep=null;lobby(s);return}
  if(s.step!==lastStep){lastStep=s.step;draft='';if(s.step&&(s.host||s.step===s.role))tab=s.step;else if(!s.host)tab='card'}
  el('p',s.name+(s.host?' (المدير)':'')+(s.mode==='cards'?'':'، الليلة '+s.night));
  if(s.news)el('h2',s.news,app,'new');
  const name=id=>(s.all.find(p=>p.id===id)||{}).name||'—';
  if(s.host&&s.mode==='cards'){
    const list=el('div','',app,'list');
    s.all.forEach(x=>el('div',x.name+' - '+NAMES[x.role],list,'tile'));
    button('انهاء اللعبة',()=>call('reset'));
    return;
  }
  if(s.host){
    const r=s.step,p=s.picks;
    if(r){
      el('h2','دور '+NAMES[r]);
      el('h2',r==='mafia'?'قتل: '+name(p.kill)+' | اسكات: '+name(p.silence):r==='doctor'?'انقاذ: '+name(p.save):'سؤال: '+name(p.check),app,'new');
      button('تاكيد',()=>call('confirm'),app,'go big');
      chat(r,s.chats[r]);
    }else{
      const next=['mafia','doctor','detective'].find(x=>!s.done.includes(x)&&s.all.some(p=>p.role===x));
      if(s.report.length&&(!next||!s.done.length)){
        const box=el('div','',app,'report');el('h2',next?'نتيجة الليلة الماضية':'ملخص الليلة',box);
        s.report.forEach(t=>el('p',t,box));
      }
      const list=el('div','',app,'list');
      s.all.forEach(x=>el('div',x.name+' - '+NAMES[x.role]+(x.alive?'':' (ميت)')+(x.quiet?' (ساكت)':''),list,'tile'));
      if(next)button('صحي '+NAMES[next],()=>call('open',{role:next}),app,'go big');
      else button('اعلن النتيجة',()=>call('morning'),app,'go big');
      button('انهاء اللعبة',()=>call('reset'));
    }
    return;
  }
  if(s.step===s.role&&s.alive){
    tabs([['card','بطاقتي'],[s.role,NAMES[s.role]]]);
    if(tab===s.role){
      if(s.role==='mafia'){targets(s,'kill','من تقتل؟');targets(s,'silence','من تسكت؟')}
      else targets(s,s.role==='doctor'?'save':'check',s.role==='doctor'?'من تنقذ؟':'عن من تسال؟');
      el('p','المدير سيؤكد اختيارك');
      chat(s.role,s.chat);
      if(typing)document.getElementById('say').focus();
      return;
    }
  }
  if(!s.alive)el('h2','خرجت من اللعبة');
  if(s.result)el('h2',s.result,app,'new');
  if(s.role)card(s);else el('p','انتظر اللعبة القادمة');
}
function testPanel(s){
  el('h2','وضع التجربة');
  if(!s.started){
    const row=el('div','',app,'send');row.style.justifyContent='center';
    button('−',()=>{botCount=Math.max(1,botCount-1);draw(S)},row);el('h2',botCount+' بوت',row);
    button('+',()=>{botCount=Math.min(20,botCount+1);draw(S)},row);
    button('ضيف البوتات',()=>call('bots',{n:botCount}),app,'go big');
    button('امسح البوتات',()=>call('bots',{n:0}));
  }
  el('p','البوتات تختار لوحدها. اضغط على بوت لترى شاشته');
  const list=el('div','',app,'list');
  s.bots.forEach(b=>{const a=el('a',b.name,list,'tile');a.href='/?room='+s.room+'#bot='+b.token;a.target='_blank';a.style.color='inherit'});
  button('رجوع',()=>{testOpen=false;draw(S)});
}
function lobby(s){
  if(s.owner)button('انسخ رابط الدعوة',()=>{
    const link=location.origin+'/?room='+s.room;
    navigator.clipboard.writeText(link).then(()=>msg.textContent='تم نسخ الرابط').catch(()=>msg.textContent=link);
  });
  el('h2','اللاعبون ('+s.players.length+') ');
  const list=el('div','',app,'list');
  s.players.forEach(p=>{
    const t=el('div','',list,'tile');
    if(!seen.has(p.id)){seen.add(p.id);t.classList.add('new')}
    el('span',p.name+(p.host?' (المدير)':''),t);
    if(!p.host&&(s.host||s.owner))button('مدير',()=>call('host',{id:p.id}),t).ariaLabel='اجعله المدير';
    if(!p.host&&!p.owner&&s.host)button('احذف',()=>call('remove',{id:p.id}),t).ariaLabel='احذف';
  });
  if(s.owner){
    const row=el('div','',app,'tabs');
    [['cards','البطاقات فقط'],['full','اللعبة الكاملة']].forEach(([m,t])=>button(t,()=>call('mode',{mode:m}),row,s.mode===m?'on':''));
  }else el('p',s.mode==='cards'?'نوع اللعبة: البطاقات فقط':'نوع اللعبة: كاملة');
  if(!s.host){el('p','انتظر المدير ليبدا اللعبة');return}
  const grid=el('div','',app,'roles');
  ROLES.forEach(r=>{
    const t=el('div','',grid,'tile');el('span',NAMES[r],t);
    button('+',()=>call('settings',{role:r,delta:1}),t);
    el('b',s.counts[r],t);
    button('−',()=>call('settings',{role:r,delta:-1}),t);
  });
  const need=s.players.length-1,total=ROLES.reduce((a,r)=>a+s.counts[r],0);
  el('p',total>need?'الادوار اكثر من اللاعبين ('+total+' / '+need+')':'الباقي يصير مدني: '+(need-total));
  button('وزع الادوار',()=>call('start'),app,'go').disabled=total>need||need<1;
}
async function refresh(){
  if(!token)return;
  try{
    const r=await fetch('/api/state?room='+room,{headers:{'x-token':token}});
    const s=await r.json();
    if(s.error){token=null;last='';room='';history.replaceState(null,'','/');msg.textContent=s.error;home();return}
    const text=JSON.stringify(s);
    if(text!==last){const typing=document.activeElement&&document.activeElement.id==='say';last=text;draw(s);const i=document.getElementById('say');if(typing&&i)i.focus()}
  }catch(e){msg.textContent='انقطع الاتصال، نحاول مرة اخرى'}
}
if(token)refresh();else home();
setInterval(refresh,1500);
</script></body></html>`;

const send = (res, data, type = 'application/json') => {
  res.writeHead(200, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
};

// Builds only what this one person is allowed to see
function view(code, room, me) {
  const host = me.id === room.host;
  const s = { room: code, name: me.name, host, owner: me.id === room.owner, started: room.started, round: room.round, mode: room.mode || 'full' };
  if (me.id === room.owner) s.bots = room.players.filter(p => p.bot).map(p => ({ name: p.name, token: p.token }));
  if (!room.started) {
    s.players = room.players.map(p => ({ id: p.id, name: p.name, host: p.id === room.host, owner: p.id === room.owner }));
    if (host) s.counts = room.counts;
  } else {
    s.night = room.night; s.step = room.step; s.news = room.news;
    if (host) {
      s.all = room.players.filter(p => p.role).map(p => ({ id: p.id, name: p.name, role: p.role, alive: !p.dead, quiet: p.id === room.quiet }));
      s.report = room.done.length ? report(room) : room.report; s.picks = room.picks; s.chats = room.chats; s.done = room.done;
    } else {
      s.role = me.role; s.alive = !me.dead;
      s.team = me.role === 'mafia' ? room.players.filter(p => p !== me && p.role === 'mafia').map(p => p.name) : [];
      if (room.step === me.role && !me.dead) {
        s.targets = room.players.filter(p => p.role && !p.dead).map(p => ({ id: p.id, name: p.name, mate: p.role === me.role }));
        s.picks = room.picks; s.chat = room.chats[me.role];
      }
      const find = id => room.players.find(p => p.id === id);
      if (me.role === 'detective' && room.done.includes('detective')) {
        const t = find(room.picks.check);
        if (t) s.result = t.name + ': ' + { mafia: 'مافيا', doctor: 'طبيب', detective: 'محقق', boy: 'ولد', civilian: 'مدني' }[t.role];
      }
      if (me.role === 'doctor' && room.done.includes('doctor') && room.picks.save)
        s.result = room.picks.save === room.picks.kill ? 'انقذت الشخص الصحيح' : 'لم يكن هو المستهدف';
    }
  }
  return s;
}

// Night summary, sent to the manager only
function report(room) {
  const get = id => room.players.find(p => p.id === id);
  const kill = get(room.picks.kill), save = get(room.picks.save), quiet = get(room.picks.silence);
  const saved = kill && kill === save, lines = [];
  if (kill) lines.push(saved ? 'انقتل ورجع للحياة: ' + kill.name : 'مات: ' + kill.name);
  if (save) lines.push(saved ? 'الدكتور انقذ الشخص الصح' : 'الدكتور ما انقذ الصح، اختار: ' + save.name);
  if (quiet) lines.push(quiet === kill && !saved ? 'الساكت مات: ' + quiet.name : 'ساكت: ' + quiet.name);
  return lines;
}

function newNight(room) { room.step = null; room.done = []; room.picks = {}; }

// Bots choose only when no real player is alive in that role
function botTurn(room) {
  const alive = room.players.filter(p => p.role && !p.dead), team = alive.filter(p => p.role === room.step);
  if (!team.length || team.some(p => !p.bot)) return;
  const any = list => list[crypto.randomInt(list.length)].id;
  if (room.step === 'mafia') {
    const others = alive.filter(p => p.role !== 'mafia');
    room.picks.kill = any(others.length ? others : alive); room.picks.silence = any(alive);
  } else if (room.step === 'doctor') {
    const ok = alive.filter(p => !(p.role === 'doctor' && p.id === room.lastSave));
    if (ok.length) room.picks.save = any(ok);
  } else room.picks.check = any(alive);
}

function play(action, body, room, me, host) {
  if (action === 'say') {
    const r = body.role, text = String(body.text || '').trim().slice(0, 200);
    const ok = ['mafia', 'doctor', 'detective'].includes(r) && (host || (me.role === r && room.step === r && !me.dead));
    if (!ok) return { error: 'غير مسموح' };
    if (text) room.chats[r] = [...room.chats[r], { from: host ? 'المدير' : me.name, text }].slice(-30);
    return { ok: true };
  }
  const kind = body.kind, t = room.players.find(p => p.id === body.id && p.role && !p.dead);
  const role = { kill: 'mafia', silence: 'mafia', save: 'doctor', check: 'detective' }[kind];
  if (!t || !role || me.dead || me.role !== role || room.step !== role) return { error: 'غير مسموح' };
  if (kind === 'kill' && t.role === 'mafia' && room.players.filter(p => p.role === 'mafia' && !p.dead).length === 1)
    return { error: 'اخر مافيا لا يستطيع قتل نفسه' };
  if (kind === 'save' && t === me && room.lastSave === me.id) return { error: 'لا يمكنك انقاذ نفسك مرتين متتاليتين' };
  room.picks[kind] = t.id;
  return { ok: true };
}

function act(action, body) {
  if (action === 'create' || action === 'join') {
    const name = String(body.name || '').trim().slice(0, 20);
    if (!name) return { error: 'اكتب اسمك اولا' };
    let code = String(body.room || '');
    if (action === 'create') {
      if (rooms.size > 500) return { error: 'الخادم ممتلئ' };
      do code = crypto.randomBytes(3).toString('hex').toUpperCase(); while (rooms.has(code));
      rooms.set(code, { players: [], started: false, round: 0, counts: { mafia: 1, doctor: 1, detective: 1, boy: 0 } });
    }
    const room = rooms.get(code);
    if (!room) return { error: 'هذه الغرفة لم تعد موجودة' };
    if (room.started) return { error: 'الجولة بدات، انتظر حتى تنتهي' };
    if (room.players.length >= 30) return { error: 'الغرفة ممتلئة' };
    if (room.players.some(x => x.name.toLowerCase() === name.toLowerCase())) return { error: 'الاسم مستخدم' };
    const p = { id: crypto.randomUUID(), token: crypto.randomUUID(), name, role: null };
    room.players.push(p);
    if (action === 'create') room.owner = room.host = p.id;
    return { room: code, token: p.token };
  }
  const room = rooms.get(body.room);
  const me = room && room.players.find(p => p.token === body.token);
  const host = me && me.id === room.host;
  if (me && room.started && (action === 'say' || action === 'pick')) return play(action, body, room, me, host);
  // The link sender can also pick the manager, but only between rounds
  if (!me || !(host || (['host', 'mode', 'bots'].includes(action) && me.id === room.owner))) return { error: 'المدير فقط يستطيع ذلك' };
  if (action === 'reset') { room.started = false; room.players.forEach(p => p.role = null); }
  else if (room.started && action === 'open') {
    if (room.mode === 'cards') return { error: 'غير مسموح' };
    if (room.step || room.done.includes(body.role) || !['mafia', 'doctor', 'detective'].includes(body.role)) return { error: 'غير مسموح' };
    room.step = body.role; room.news = '';
    botTurn(room);
  } else if (room.started && action === 'confirm') {
    const r = room.step, k = room.picks;
    if (!r) return { error: 'غير مسموح' };
    const awake = room.players.some(p => p.role === r && !p.dead);
    if (awake && !(r === 'mafia' ? k.kill && k.silence : r === 'doctor' ? k.save : k.check)) return { error: 'لم يتم الاختيار بعد' };
    if (r === 'doctor') room.lastSave = k.save || null;
    room.done.push(r); room.step = null;
  } else if (room.started && action === 'morning') {
    if (room.step || (!room.done.includes('mafia') && room.players.some(p => p.role === 'mafia'))) return { error: 'اكمل دور المافيا اولا' };
    const { kill, silence, save } = room.picks;
    const dead = kill !== save && room.players.find(p => p.id === kill);
    if (dead) dead.dead = true;
    const quiet = room.players.find(p => p.id === silence && !p.dead);
    room.quiet = quiet ? quiet.id : null;
    room.news = (dead ? 'مات: ' + dead.name : 'لم يمت احد') + (quiet ? ' | ساكت: ' + quiet.name : '');
    room.report = report(room); room.night++; newNight(room);
  } else if (room.started) return { error: 'الجولة بدات' };
  else if (action === 'bots') {
    if (me.id !== room.owner) return { error: 'صاحب اللعبة فقط' };
    room.players = room.players.filter(p => !p.bot || p.id === room.host);
    const n = Math.max(0, Math.min(Number(body.n) || 0, 20, 30 - room.players.length));
    for (let i = 1; i <= n; i++) room.players.push({ id: crypto.randomUUID(), token: crypto.randomUUID(), name: 'بوت ' + i, role: null, bot: true });
    const total = room.players.length - 1, mafia = Math.max(1, Math.floor(total / 4));
    const doctor = total > 1 ? 1 : 0, detective = total > 2 ? 1 : 0;
    room.counts = { mafia: Math.min(mafia, total), doctor, detective, boy: 0 };
  }
  else if (action === 'mode') {
    if (me.id !== room.owner) return { error: 'صاحب اللعبة فقط' };
    room.mode = body.mode === 'cards' ? 'cards' : 'full';
  }
  else if (action === 'host') { if (room.players.some(p => p.id === body.id)) room.host = body.id; }
  else if (action === 'remove') room.players = room.players.filter(p => p.id !== body.id || p.id === room.host || p.id === room.owner);
  else if (action === 'settings') {
    if (ROLES.includes(body.role)) room.counts[body.role] = Math.max(0, Math.min(30, room.counts[body.role] + (body.delta > 0 ? 1 : -1)));
  } else if (action === 'start') {
    const playing = room.players.filter(p => p.id !== room.host);
    const deck = ROLES.flatMap(r => Array(room.counts[r]).fill(r));
    if (!playing.length || deck.length > playing.length) return { error: 'الادوار اكثر من عدد اللاعبين' };
    while (deck.length < playing.length) deck.push('civilian');
    for (let i = deck.length - 1; i > 0; i--) {
      const j = crypto.randomInt(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    playing.forEach((p, i) => p.role = deck[i]);
    room.started = true; room.night = 1; room.news = ''; room.report = []; room.quiet = room.lastSave = null;
    room.chats = { mafia: [], doctor: [], detective: [] };
    room.players.forEach(p => { p.dead = false; if (p.id === room.host) p.role = null; });
    newNight(room);
  } else return { error: 'Unknown action' };
  return { ok: true };
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/state') {
    const room = rooms.get(url.searchParams.get('room'));
    const me = room && room.players.find(p => p.token === req.headers['x-token']);
    return send(res, me ? view(url.searchParams.get('room'), room, me) : { error: 'لم تعد في هذه الغرفة' });
  }
  if (req.method === 'POST' && url.pathname.startsWith('/api/')) {
    let raw = '';
    req.on('data', d => { raw += d; if (raw.length > 2000) req.destroy(); });
    req.on('end', () => {
      try { send(res, act(url.pathname.slice(5), JSON.parse(raw))); }
      catch { send(res, { error: 'Bad request' }); }
    });
    return;
  }
  send(res, PAGE, 'text/html');
}).listen(process.env.PORT || 3000);
