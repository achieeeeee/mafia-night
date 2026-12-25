const http = require('http');
const crypto = require('crypto');
const ROLES = ['mafia', 'doctor', 'detective', 'boy'];
const rooms = new Map();

const PAGE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>ليلة المافيا</title><style>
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
@media(prefers-reduced-motion:reduce){*,*:before{animation:none!important;transition:none!important}}
</style></head><body><div class="fog"></div><main><h1>ليلة المافيا</h1><div id="app"></div><p id="msg" role="alert"></p></main><script>
const ROLES=['mafia','doctor','detective','boy'];
const NAMES={mafia:'مافيا',doctor:'طبيب',detective:'محقق',boy:'ولد'};
const ICONS={mafia:'🔪',doctor:'🩺',detective:'🕵️',boy:'👦'};
const app=document.getElementById('app'),msg=document.getElementById('msg');
let room=(new URLSearchParams(location.search).get('room')||'').toUpperCase(),token=null,last='',seen=new Set();
try{token=localStorage.getItem('t-'+room)}catch(e){}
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
  el('p',room?'ادخل اسمك وانضم للعبة':'أنشئ لعبة وأرسل الرابط لأصحابك');
  const n=el('input','');n.placeholder='اسمك';n.maxLength=20;
  button(room?'انضم':'أنشئ لعبة',()=>enter(room?'join':'create',n.value));
}
function card(s){
  const c=button('',null,app);c.id='card';c.ariaLabel='اضغط مطولا لرؤية دورك';
  const flip=el('span','',c,'flip'),front=el('span','',flip,'face');
  el('span','🌙',front,'icon');el('span','اضغط مطولا لترى دورك',front);
  const back=el('span','',flip,'face back');let timer;
  const show=()=>{clearTimeout(timer);back.textContent='';
    el('span',ICONS[s.role],back,'icon');el('b',NAMES[s.role],back);
    if(s.team.length)el('span','المافيا معك: '+s.team.join('، '),back);
    c.classList.add('open');if(navigator.vibrate)navigator.vibrate(40)};
  const hide=()=>{c.classList.remove('open');timer=setTimeout(()=>back.textContent='',600)};
  c.onpointerdown=show;c.onpointerup=c.onpointerleave=c.onpointercancel=c.onblur=hide;
  c.onkeydown=e=>{if(e.key===' '||e.key==='Enter')show()};c.onkeyup=hide;
  c.oncontextmenu=e=>e.preventDefault();
}
function draw(s){
  app.textContent='';
  if(s.started){
    el('p','الجولة '+s.round+'، '+s.name+(s.host?' (أنت المدير)':''));
    if(s.host){
      const list=el('div','',app,'list');
      s.all.forEach(p=>el('div',ICONS[p.role]+' '+p.name+': '+NAMES[p.role],list,'tile new'));
      button('أنهِ الجولة',()=>call('reset'));
    }else if(s.role)card(s);else el('p','انتظر الجولة القادمة');
    return;
  }
  button('📨 انسخ رابط الدعوة',()=>{
    const link=location.origin+'/?room='+s.room;
    navigator.clipboard.writeText(link).then(()=>msg.textContent='تم نسخ الرابط').catch(()=>msg.textContent=link);
  });
  el('h2','اللاعبون ('+s.players.length+') 👑 = المدير');
  const list=el('div','',app,'list');
  s.players.forEach(p=>{
    const t=el('div','',list,'tile');
    if(!seen.has(p.id)){seen.add(p.id);t.classList.add('new')}
    el('span',(p.host?'👑 ':'🎭 ')+p.name,t);
    if(!p.host&&(s.host||s.owner))button('👑',()=>call('host',{id:p.id}),t).ariaLabel='اجعله المدير';
    if(!p.host&&!p.owner&&s.host)button('✕',()=>call('remove',{id:p.id}),t).ariaLabel='احذف';
  });
  if(!s.host){el('p','انتظر المدير ليبدأ اللعبة ⏳');return}
  const grid=el('div','',app,'roles');
  ROLES.forEach(r=>{
    const t=el('div','',grid,'tile');el('span',ICONS[r]+' '+NAMES[r],t);
    button('+',()=>call('settings',{role:r,delta:1}),t);
    el('b',s.counts[r],t);
    button('−',()=>call('settings',{role:r,delta:-1}),t);
  });
  const need=s.players.length-1,total=ROLES.reduce((a,r)=>a+s.counts[r],0);
  el('p','الأدوار: '+total+' / اللاعبون بدون المدير: '+need);
  button('🎴 وزّع الأدوار',()=>call('start'),app,'go').disabled=total!==need||need<1;
}
async function refresh(){
  if(!token)return;
  try{
    const r=await fetch('/api/state?room='+room,{headers:{'x-token':token}});
    const s=await r.json();
    if(s.error){token=null;last='';room='';history.replaceState(null,'','/');msg.textContent=s.error;home();return}
    const text=JSON.stringify(s);
    if(text!==last){last=text;draw(s)}
  }catch(e){msg.textContent='انقطع الاتصال، نحاول مرة أخرى'}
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
  const s = { room: code, name: me.name, host, owner: me.id === room.owner, started: room.started, round: room.round };
  if (!room.started) {
    s.players = room.players.map(p => ({ id: p.id, name: p.name, host: p.id === room.host, owner: p.id === room.owner }));
    if (host) s.counts = room.counts;
  } else if (host) {
    s.all = room.players.filter(p => p.role).map(p => ({ name: p.name, role: p.role }));
  } else {
    s.role = me.role;
    s.team = me.role === 'mafia' ? room.players.filter(p => p !== me && p.role === 'mafia').map(p => p.name) : [];
  }
  return s;
}

function act(action, body) {
  if (action === 'create' || action === 'join') {
    const name = String(body.name || '').trim().slice(0, 20);
    if (!name) return { error: 'اكتب اسمك أولا' };
    let code = String(body.room || '');
    if (action === 'create') {
      if (rooms.size > 500) return { error: 'الخادم ممتلئ' };
      do code = crypto.randomBytes(3).toString('hex').toUpperCase(); while (rooms.has(code));
      rooms.set(code, { players: [], started: false, round: 0, counts: { mafia: 1, doctor: 1, detective: 1, boy: 1 } });
    }
    const room = rooms.get(code);
    if (!room) return { error: 'هذه الغرفة لم تعد موجودة' };
    if (room.started) return { error: 'الجولة بدأت، انتظر حتى تنتهي' };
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
  // The link sender can also pick the manager, but only between rounds
  if (!me || !(host || (action === 'host' && me.id === room.owner))) return { error: 'المدير فقط يستطيع ذلك' };
  if (action === 'reset') { room.started = false; room.players.forEach(p => p.role = null); }
  else if (room.started) return { error: 'الجولة بدأت' };
  else if (action === 'host') { if (room.players.some(p => p.id === body.id)) room.host = body.id; }
  else if (action === 'remove') room.players = room.players.filter(p => p.id !== body.id || p.id === room.host || p.id === room.owner);
  else if (action === 'settings') {
    if (ROLES.includes(body.role)) room.counts[body.role] = Math.max(0, Math.min(30, room.counts[body.role] + (body.delta > 0 ? 1 : -1)));
  } else if (action === 'start') {
    const playing = room.players.filter(p => p.id !== room.host);
    const deck = ROLES.flatMap(r => Array(room.counts[r]).fill(r));
    if (!playing.length || deck.length !== playing.length) return { error: 'عدد الأدوار يجب أن يساوي عدد اللاعبين' };
    for (let i = deck.length - 1; i > 0; i--) {
      const j = crypto.randomInt(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    playing.forEach((p, i) => p.role = deck[i]);
    room.started = true; room.round++;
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
