const http = require('http');
const crypto = require('crypto');
const ROLES = ['mafia', 'doctor', 'detective', 'boy'];
const rooms = new Map();

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Mafia night</title><style>
body{margin:0;background:#17121f;color:#f3ead8;font:18px/1.5 Georgia,serif}
main{max-width:26rem;margin:auto;padding:1.5rem}
h1{font-size:2.6rem;margin:.5rem 0}
input,button{font:inherit;border-radius:6px;border:1px solid #6b5b80;padding:.6rem .8rem}
input[type=text]{width:100%;box-sizing:border-box;margin-bottom:.8rem}
button{background:#b3263a;color:#fff;cursor:pointer}
button:disabled{opacity:.4}
.row{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin:.4rem 0}
.row span{flex:1;text-transform:capitalize}
#card{width:100%;min-height:15rem;background:#f3ead8;color:#17121f;font-size:1.8rem;user-select:none;-webkit-user-select:none;touch-action:none}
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
function draw(s){
  app.textContent='';
  if(s.started){
    el('p',s.name+', round '+s.round);
    if(s.all){
      el('p','You are the narrator. Keep this screen to yourself.');
      s.all.forEach(p=>el('p',p.name+': '+p.role));
    }else if(s.role){
      const c=button('Hold to see your role',()=>{});c.id='card';
      const hide=()=>c.textContent='Hold to see your role';
      c.onpointerdown=()=>c.textContent='You are: '+s.role.toUpperCase()+(s.team.length?'. Other mafia: '+s.team.join(', '):'');
      c.onpointerup=c.onpointerleave=c.onpointercancel=hide;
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
    el('span',p.name+(p.host?' (host)':''),row);
    if(s.host&&!p.host)button('Remove',()=>api('remove',{id:p.id}).then(refresh),row);
  });
  if(!s.host){el('p','Waiting for the host to start.');return}
  el('h2','Roles');
  ROLES.forEach(r=>{
    const row=el('div');row.className='row';
    el('span',r,row);
    button('−',()=>api('settings',{role:r,delta:-1}).then(refresh),row).ariaLabel='Fewer '+r;
    el('b',s.counts[r],row);
    button('+',()=>api('settings',{role:r,delta:1}).then(refresh),row).ariaLabel='More '+r;
  });
  const label=el('label');const box=el('input','',label);box.type='checkbox';box.checked=s.narrator;
  box.onchange=()=>api('settings',{narrator:box.checked}).then(refresh);
  label.append(' I am the narrator (no role for me)');
  const need=s.players.length-(s.narrator?1:0),total=ROLES.reduce((a,r)=>a+s.counts[r],0);
  el('p','Roles chosen: '+total+'. Players needing a role: '+need+'.');
  button('Give out roles',()=>api('start').then(refresh)).disabled=total!==need||need<1;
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
    if (host) { s.counts = room.counts; s.narrator = room.narrator; }
  } else if (host && room.narrator) {
    s.all = room.players.filter(p => p.role).map(p => ({ name: p.name, role: p.role }));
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
      rooms.set(code, { players: [], started: false, round: 0, narrator: false, counts: { mafia: 1, doctor: 1, detective: 1, boy: 1 } });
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
    if (typeof body.narrator === 'boolean') room.narrator = body.narrator;
  } else if (action === 'start') {
    const playing = room.players.slice(room.narrator ? 1 : 0);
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
