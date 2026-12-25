const http = require('http');
const crypto = require('crypto');
const ROLES = ['mafia', 'doctor', 'detective', 'boy'];
const rooms = new Map();

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Mafia night</title><style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;overflow-x:hidden;background:linear-gradient(#090b1f,#24143a 60%,#4a1530) fixed;color:#f6ead0;font:18px/1.5 Georgia,serif}
body:before{content:"";position:fixed;top:5vh;right:8vw;width:74px;height:74px;border-radius:50%;background:#ffe9ad;box-shadow:0 0 50px 14px #ffe9ad55;animation:glow 4s ease-in-out infinite alternate}
body:after{content:"";position:fixed;left:0;right:0;bottom:0;height:22vh;background:#06050d;clip-path:polygon(0 45%,8% 45%,8% 20%,17% 20%,17% 60%,28% 60%,28% 5%,36% 5%,36% 50%,49% 50%,49% 30%,58% 30%,58% 65%,70% 65%,70% 12%,79% 12%,79% 48%,90% 48%,90% 28%,100% 28%,100% 100%,0 100%)}
main{position:relative;z-index:1;max-width:27rem;margin:auto;padding:3rem 1.2rem 26vh}
h1{font-size:3.2rem;line-height:1;margin:0 0 1.5rem;text-shadow:0 4px 0 #a3172f,0 0 30px #ff335577}
.in{animation:in .5s ease both}
input,button{font:inherit;border-radius:12px;border:1px solid #ffffff33;padding:.7rem 1rem;color:#f6ead0;background:#0d0b1dcc}
input{width:100%;margin-bottom:.8rem}
button{cursor:pointer;background:linear-gradient(#e0314f,#8f1029);box-shadow:0 5px 0 #4c0716;transition:transform .12s,box-shadow .12s,filter .2s}
button:hover{filter:brightness(1.15)}
button:active{transform:translateY(4px);box-shadow:0 1px 0 #4c0716}
button:focus-visible,input:focus-visible{outline:3px solid #ffe9ad}
button:disabled{opacity:.35;cursor:default}
.row{display:flex;align-items:center;gap:.6rem;margin:.6rem 0;padding:.6rem .8rem;background:#0d0b1dbb;border:1px solid #ffffff22;border-radius:14px;backdrop-filter:blur(6px)}
.row span{flex:1;text-transform:capitalize;overflow-wrap:anywhere}
.row b{min-width:1.5rem;text-align:center}
#go{width:100%;margin-top:.6rem}
#go:enabled{animation:pulse 1.4s infinite}
#card{display:block;width:100%;height:25rem;padding:0;background:none;border:0;box-shadow:none;perspective:900px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;animation:deal .8s cubic-bezier(.2,1.3,.4,1) both}
#card:active{transform:none;box-shadow:none}
.flip{display:block;position:relative;height:100%;transform-style:preserve-3d;transition:transform .5s}
.open .flip{transform:rotateY(180deg)}
.face{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1rem;padding:1rem;border-radius:22px;border:6px double #e8c97a;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:repeating-linear-gradient(45deg,#3a0d22 0 14px,#2a0919 14px 28px);font-size:1.4rem}
.back{transform:rotateY(180deg);background:#f6ead0;color:#1b1030}
.icon{font-size:5rem;line-height:1.2}
@keyframes in{from{opacity:0;transform:translateY(18px)}}
@keyframes deal{from{opacity:0;transform:translateY(-60vh) rotate(-35deg) scale(.4)}}
@keyframes pulse{50%{filter:brightness(1.35);transform:scale(1.03)}}
@keyframes glow{to{box-shadow:0 0 80px 28px #ffe9ad44}}
@media(prefers-reduced-motion:reduce){*,*:before{animation:none!important;transition:none!important}}
</style></head><body><main><h1>Mafia night</h1><div id="app"></div><p id="msg" role="alert"></p></main><script>
const ROLES=['mafia','doctor','detective','boy'];
const app=document.getElementById('app'),msg=document.getElementById('msg');
let room=(new URLSearchParams(location.search).get('room')||'').toUpperCase();
let token=null,last='';
try{token=localStorage.getItem('t-'+room)}catch(e){}
function el(tag,text,parent){const e=document.createElement(tag);e.textContent=text||'';(parent||app).append(e);return e}
function button(text,fn,parent){const b=el('button',text,parent);b.onclick=fn;return b}
async function api(action,data){
  const r=await fetch('/api/'+action,{method:'POST',body:JSON.stringify(Object.assign({room,token},data))});
  const j=await r.json();
  msg.textContent=j.error||'';
  return j;
}
async function enter(action,name){
  const j=await api(action,{name});
  if(j.error)return;
  room=j.room;token=j.token;
  try{localStorage.setItem('t-'+room,token)}catch(e){}
  history.replaceState(null,'','?room='+room);
  refresh();
}
function home(){
  app.textContent='';
  el('p',room?'Join room '+room:'Start a game, then send the link to your friends.');
  const n=el('input');n.type='text';n.placeholder='Your name';n.maxLength=20;
  button(room?'Join game':'Create game',()=>enter(room?'join':'create',n.value));
}
const ICONS={mafia:'🔪',doctor:'🩺',detective:'🕵️',boy:'👦'};
let screen='',seen=new Set();
function draw(s){
  app.textContent='';
  const now=s.started?'game'+s.round:'lobby';
  if(now!==screen){screen=now;app.className='';void app.offsetWidth;app.className='in'}
  if(s.started){
    el('p',s.name+', round '+s.round+'. Night falls...');
    if(s.role){
      const c=button('',()=>{});c.id='card';c.ariaLabel='Hold to see your role';
      const flip=el('span','',c);flip.className='flip';
      const front=el('span','',flip);front.className='face';
      el('span','🌙',front).className='icon';el('span','Hold to see your role',front);
      const back=el('span','',flip);back.className='face back';
      let timer;
      const show=()=>{clearTimeout(timer);back.textContent='';
        el('span',ICONS[s.role],back).className='icon';el('b',s.role.toUpperCase(),back);
        if(s.team.length)el('span','Other mafia: '+s.team.join(', '),back);
        c.classList.add('open');if(navigator.vibrate)navigator.vibrate(40)};
      const hide=()=>{c.classList.remove('open');timer=setTimeout(()=>back.textContent='',500)};
      c.onpointerdown=show;c.onpointerup=c.onpointerleave=c.onpointercancel=c.onblur=hide;
      c.onkeydown=e=>{if(e.key===' '||e.key==='Enter')show()};c.onkeyup=hide;
      c.oncontextmenu=e=>e.preventDefault();
    }else el('p','This round started without you. Wait for the next one.');
    if(s.host)button('End round and go to lobby',()=>api('reset').then(refresh));
    return;
  }
  el('p','Room '+s.room);
  button('Copy invite link',e=>{
    const link=location.origin+'/?room='+s.room;
    navigator.clipboard.writeText(link).then(()=>msg.textContent='Link copied').catch(()=>msg.textContent=link);
  });
  el('h2','Players ('+s.players.length+')');
  s.players.forEach(p=>{
    const row=el('div');row.className='row';
    el('span',(p.host?'👑 ':'🎭 ')+p.name,row);
    if(!seen.has(p.id)){seen.add(p.id);row.classList.add('in')}
    if(s.host&&!p.host)button('Remove',()=>api('remove',{id:p.id}).then(refresh),row);
  });
  if(!s.host){el('p','Waiting for the host to start.');return}
  el('h2','Roles');
  ROLES.forEach(r=>{
    const row=el('div');row.className='row';
    el('span',ICONS[r]+' '+r,row);
    button('−',()=>api('settings',{role:r,delta:-1}).then(refresh),row).ariaLabel='Fewer '+r;
    el('b',s.counts[r],row);
    button('+',()=>api('settings',{role:r,delta:1}).then(refresh),row).ariaLabel='More '+r;
  });
  const need=s.players.length,total=ROLES.reduce((a,r)=>a+s.counts[r],0);
  el('p','Roles chosen: '+total+'. Players needing a role: '+need+'.');
  const go=button('Deal the roles',()=>api('start').then(refresh));go.id='go';go.disabled=total!==need;
}
async function refresh(){
  if(!token)return;
  try{
    const r=await fetch('/api/state?room='+room,{headers:{'x-token':token}});
    const s=await r.json();
    if(s.error){token=null;last='';msg.textContent=s.error;room='';history.replaceState(null,'','/');home();return}
    const text=JSON.stringify(s);
    if(text!==last){last=text;draw(s)}
  }catch(e){msg.textContent='Connection lost. Trying again.'}
}
if(token)refresh();else home();
setInterval(refresh,1500);
</script></body></html>`;

const send = (res, data, type = 'application/json') => {
  res.writeHead(200, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(data) : data);
};
const newPlayer = (name) => ({
  id: crypto.randomUUID(), token: crypto.randomUUID(),
  name: String(name || '').trim().slice(0, 20), role: null
});

// Builds only what this one player is allowed to see
function view(code, room, me) {
  const host = me === room.players[0];
  const s = { room: code, name: me.name, host, started: room.started, round: room.round };
  if (!room.started) {
    s.players = room.players.map((p, i) => ({ id: p.id, name: p.name, host: i === 0 }));
    if (host) { s.counts = room.counts; }
  } else {
    s.role = me.role;
    s.team = me.role === 'mafia' ? room.players.filter(p => p !== me && p.role === 'mafia').map(p => p.name) : [];
  }
  return s;
}

function act(action, body) {
  if (action === 'create' || action === 'join') {
    const p = newPlayer(body.name);
    if (!p.name) return { error: 'Type your name first.' };
    let code = String(body.room || '');
    if (action === 'create') {
      if (rooms.size > 500) return { error: 'Server is full. Try again later.' };
      do code = crypto.randomBytes(3).toString('hex').toUpperCase(); while (rooms.has(code));
      rooms.set(code, { players: [], started: false, round: 0, counts: { mafia: 1, doctor: 1, detective: 1, boy: 1 } });
    }
    const room = rooms.get(code);
    if (!room) return { error: 'That room no longer exists. Create a new game.' };
    if (room.started) return { error: 'A round is running. Join when it ends.' };
    if (room.players.length >= 30) return { error: 'This room is full.' };
    if (room.players.some(x => x.name.toLowerCase() === p.name.toLowerCase())) return { error: 'That name is taken.' };
    room.players.push(p);
    return { room: code, token: p.token };
  }
  const room = rooms.get(body.room);
  if (!room || !room.players.length || room.players[0].token !== body.token) return { error: 'Only the host can do that.' };
  if (action === 'reset') { room.started = false; room.players.forEach(p => p.role = null); }
  else if (room.started) return { error: 'A round is already running.' };
  else if (action === 'remove') room.players = room.players.filter((p, i) => i === 0 || p.id !== body.id);
  else if (action === 'settings') {
    if (ROLES.includes(body.role)) room.counts[body.role] = Math.max(0, Math.min(30, room.counts[body.role] + (body.delta > 0 ? 1 : -1)));
  } else if (action === 'start') {
    const playing = room.players;
    const deck = ROLES.flatMap(r => Array(room.counts[r]).fill(r));
    if (!playing.length || deck.length !== playing.length) return { error: 'The number of roles must match the number of players.' };
    for (let i = deck.length - 1; i > 0; i--) {
      const j = crypto.randomInt(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    playing.forEach((p, i) => p.role = deck[i]);
    room.started = true; room.round++;
  } else return { error: 'Unknown action.' };
  return { ok: true };
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/state') {
    const room = rooms.get(url.searchParams.get('room'));
    const me = room && room.players.find(p => p.token === req.headers['x-token']);
    return send(res, me ? view(url.searchParams.get('room'), room, me) : { error: 'You are no longer in that room.' });
  }
  if (req.method === 'POST' && url.pathname.startsWith('/api/')) {
    let raw = '';
    req.on('data', d => { raw += d; if (raw.length > 2000) req.destroy(); });
    req.on('end', () => {
      try { send(res, act(url.pathname.slice(5), JSON.parse(raw))); }
      catch { send(res, { error: 'Bad request.' }); }
    });
    return;
  }
  send(res, PAGE, 'text/html');
}).listen(process.env.PORT || 3000);
