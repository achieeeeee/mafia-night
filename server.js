const http = require('http');
const crypto = require('crypto');
const zlib = require('zlib');
const ROLES = ['mafia', 'doctor', 'detective', 'boy'];
const rooms = new Map();

const PAGE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@700;900&display=swap"><title>Mafia Night | ليلة المافيا</title><meta name="description" content="Mafia Night: a free party game for friends. Create a room, send the link and get your secret role. لعبة المافيا مع اصحابك: انشئ غرفة وارسل الرابط."><style>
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
.list{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:.4rem;align-content:start}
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
.splash{position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:1rem;background:#080510ee;font-size:2rem;font-weight:900;pointer-events:none;animation:splash 4s both}.splash{pointer-events:auto}
.splash i{font-size:8rem;font-style:normal;animation:boom .7s cubic-bezier(.2,1.8,.4,1) both}
@keyframes rise{from{opacity:0;transform:translateY(40px) scale(.8)}}
@keyframes sway{to{transform:translateY(-4px)}}
@keyframes fly{to{transform:translateY(-115vh) rotate(360deg)}}
@keyframes splash{0%{opacity:0}6%,92%{opacity:1}100%{opacity:0;visibility:hidden}}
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
@media (min-height:700px){main{padding-bottom:18vh}}
#app{padding:0 .4rem .4rem}.list{min-height:5rem}
.roles{grid-template-columns:repeat(4,1fr);gap:.25rem}
.roles .tile{padding:.25rem .1rem;gap:.1rem}.roles .tile button{padding:0 .4rem}.roles b{min-width:1.1rem}
html,body{overflow:hidden}
.list{flex:1 0 auto;min-height:0;overflow:visible;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
#app.measure *{animation:none!important}
.reveal{position:fixed;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2rem;overflow:hidden;background:radial-gradient(#5c0d1af5,#05040bfa 70%);animation:fadein .4s,shake .5s 1.4s}
.reveal h2{font-size:1.8rem;animation:boom .8s cubic-bezier(.2,1.8,.4,1) both}
.rcard{width:min(65vw,16rem);height:min(55vh,23rem);perspective:900px;animation:drop .9s cubic-bezier(.2,1.3,.4,1) both}
.rin{position:relative;height:100%;transform-style:preserve-3d;animation:turn 1s 1.2s cubic-bezier(.3,1.4,.5,1) both}
.rin .face{font-size:5rem}.rin .back{font-size:2rem;box-shadow:0 0 60px #ff3355}
.reveal>i{position:absolute;top:-5%;width:9px;height:14px;opacity:0;animation:confetti 2.6s linear forwards}
@keyframes fadein{from{opacity:0}}
@keyframes drop{from{transform:translateY(-100vh) rotate(-35deg)}}
@keyframes turn{from{transform:rotateY(0)}to{transform:rotateY(540deg)}}
@keyframes shake{20%,60%{transform:translateX(-12px)}40%,80%{transform:translateX(12px)}}
@keyframes confetti{0%{opacity:1}100%{opacity:1;transform:translateY(115vh) rotate(720deg)}}
h1{color:#dcecff;text-shadow:0 2px 0 #3d6fd6,0 0 18px #4f8dff,0 4px 8px #000}
h1:before{content:"👑";display:block;font-size:1.1rem;line-height:1}
button{background:linear-gradient(#ff2f55,#a8062b);border:2px solid #ff7d95;box-shadow:0 0 12px #ff1f4c99,0 3px 0 #5a0218}
#app .tile{background:#07103ae6;border:2px solid #2f5bd0;box-shadow:0 0 8px #2f6bff55}
#card .flip{transition:transform .35s cubic-bezier(.3,1.5,.5,1);animation:float 3.5s ease-in-out infinite}
#card.burst .flip{animation:pop .5s ease-out,float 3.5s .5s ease-in-out infinite}
#card .face{overflow:hidden;animation:aura 2s ease-in-out infinite alternate}
#card .face:before{content:"";position:absolute;inset:10px;border:2px dashed #e8c97a99;border-radius:14px;animation:blink 1.6s ease-in-out infinite alternate}
#card .face:after{content:"";position:absolute;top:-20%;bottom:-20%;width:35%;left:0;background:linear-gradient(90deg,transparent,#fff6,transparent);translate:-200% 0;rotate:15deg;animation:shine 2.8s ease-in-out infinite;pointer-events:none}
#card .face .icon{animation:bob 2s ease-in-out infinite;filter:drop-shadow(0 0 14px var(--c,#ffd27a))}
#card .back{--c:#ff3355;background:radial-gradient(circle at 50% 40%,#fff8e6,#e9d5a8);box-shadow:inset 0 0 40px var(--c)}
.spk{position:fixed;z-index:11;width:10px;height:10px;border-radius:50%;pointer-events:none}
.ring{position:fixed;z-index:11;width:60px;height:60px;margin:-30px;border:5px solid;border-radius:50%;pointer-events:none}
@keyframes float{50%{translate:0 -9px}}
@keyframes pop{40%{scale:1.12}}
@keyframes aura{to{filter:brightness(1.18)}}
@keyframes blink{from{opacity:.25}}
@keyframes shine{0%{translate:-200% 0}60%,100%{translate:450% 0}}
@keyframes bob{50%{scale:1.15;rotate:-6deg}}
#card.spinning .back{background:repeating-linear-gradient(45deg,#3d0d22 0 12px,#2a0a1a 12px 24px);box-shadow:none}
#card.spinning .back>*{visibility:hidden}
#cams{display:none;position:fixed;top:0;bottom:0;left:0;right:var(--side);z-index:1;gap:6px;padding:6px;background:#02040fee;grid-auto-rows:1fr}
.cam #cams{display:grid}
.cam main{position:fixed;z-index:2;top:0;bottom:0;right:0;width:var(--side);max-width:none;font-size:1.1rem;margin:0;background:#060a26f2;border-left:2px solid #2f5bd0}
@media (max-width:800px){#cams{right:0;bottom:62vh}.cam main{top:38vh;left:0;width:auto;border:0;border-top:2px solid #2f5bd0}}
.vid{position:relative;overflow:hidden;min-height:0;border-radius:12px;background:#0b1236;border:2px solid #2f5bd0}
.vid video{width:100%;height:100%;object-fit:contain;background:#000}
.vid.me video{transform:scaleX(-1)}
.vid b{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:0 .5rem;border-radius:8px;background:#000a}
.vid.dead{filter:grayscale(1) brightness(.5);border-color:#666}
.vid.night video{visibility:hidden}
.vid.night:after{content:"🌙";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:2.5rem}
:root{--side:clamp(23rem,40vw,36rem)}
.cam #bg{display:none}.cam #card .face{animation:none}
.reveal.win{background:radial-gradient(#0d6b42f5,#02130cfa 70%)}
.reveal.lose{background:radial-gradient(#b00018fa,#1c0004fc 75%)}
.reveal .stamp{position:relative;z-index:2;font-size:clamp(1.8rem,7vw,3.5rem);font-weight:900;text-align:center;animation:boom .6s 1.9s cubic-bezier(.2,1.8,.4,1) both}
.reveal.win .stamp{color:#ffe36b;text-shadow:0 0 25px #35ff9a,0 4px 0 #064}
.reveal.lose .stamp{color:#fff;text-shadow:0 0 25px #f00,0 4px 0 #600}
.reveal .rcard{height:min(45vh,20rem)}
.reveal.win .back{box-shadow:0 0 80px #35ff9a}
.reveal>i.wave,.reveal>i.dot,.reveal>i.flash,.reveal>i.cross{animation:none;opacity:0;pointer-events:none}
.reveal>i.wave{top:50%;left:50%;width:100px;height:100px;margin:-50px;border:6px solid;border-radius:50%;background:none}
.reveal>i.dot{width:8px;height:8px;border-radius:50%}
.reveal>i.flash{inset:0;width:auto;height:auto;background:#ff0018}
.reveal>i.cross{top:calc(50% - 9px);left:10%;width:80%;height:18px;border-radius:9px;background:#ff1f35;box-shadow:0 0 20px #000}
.cam.voting main{display:none}.cam.voting #cams{right:0;bottom:0}
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
h1{text-shadow:0 2px 0 #3d6fd6,0 0 8px #4f8dff,0 2px 3px #000}
button{box-shadow:0 0 6px #ff1f4c88,0 3px 0 #5a0218}
.cam #cams{display:flex;flex-wrap:wrap;align-content:center;justify-content:center}
.vid{border-width:0;box-shadow:0 0 0 2px #2f5bd0}
.gone{text-align:center}.gone i{display:block;font-style:normal;font-size:9rem;line-height:1;color:#ff2448;text-shadow:0 0 25px #ff2448}
body,body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
input,textarea{-webkit-user-select:text;user-select:text}
img,video,canvas{-webkit-user-drag:none}
.face .art{flex:1;min-height:0;width:85%;display:flex;justify-content:center;animation:bob2 2.5s ease-in-out infinite}
.art svg{width:100%;height:100%;filter:drop-shadow(0 6px 12px #000a)}
.face .role{font-size:2.2rem;line-height:1.2;text-shadow:0 3px 8px #000}.face .tag{font-size:1rem}
.back:is(.r-mafia,.r-doctor,.r-detective,.r-boy,.r-civilian){padding:1.2rem .8rem;gap:.2rem;color:#fff;overflow:hidden}
#card .back.r-mafia,.rin .back.r-mafia{background:repeating-linear-gradient(90deg,#160308 0 14px,#2b0610 14px 16px);border-color:#d0142c}
#card .back.r-doctor,.rin .back.r-doctor{background:radial-gradient(circle,#14805a,#03261a);border-color:#8dffcb}
#card .back.r-detective,.rin .back.r-detective{background:radial-gradient(circle at 50% 30%,#1d4f9c,#050f2a);border-color:#e8c97a}
#card .back.r-boy,.rin .back.r-boy{background:repeating-conic-gradient(#a84a08 0 15deg,#8a3a05 0 30deg);border-color:#ffd27a}
#card .back.r-civilian,.rin .back.r-civilian{background:radial-gradient(circle,#6f5c30,#241c0c);border-color:#f0dca0}
@keyframes bob2{50%{transform:translateY(-6px) scale(1.03)}}
.endgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:.4rem}
.mini{height:9rem;perspective:600px}.mini.out{filter:brightness(.6)}
.turner{position:relative;height:100%;transform-style:preserve-3d;animation:flipover .8s both}
.side{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px solid #e8c97a;border-radius:10px;background:#2a0919;backface-visibility:hidden;-webkit-backface-visibility:hidden;line-height:1.2;font-size:.8rem;padding:.2rem;text-align:center;overflow:hidden}
.side .art{flex:1;min-height:0;width:100%}.rear{transform:rotateY(180deg)}
.rear.r-mafia{background:#3a0610}.rear.r-doctor{background:#0d5a3f}.rear.r-detective{background:#133a75}.rear.r-boy{background:#96430a}.rear.r-civilian{background:#5a4a26}
#app>.endgrid,#app>.report{flex-shrink:0}
.cam.ended #cams{display:none}.cam.ended main{top:0;left:0;right:0;width:auto;max-width:40rem;margin:auto;border:0}
@keyframes flipover{to{transform:rotateY(180deg)}}
.ended main{max-width:none}
.ended #app{width:100%;max-width:64rem;margin:0 auto}
.endgrid{display:flex;flex-wrap:wrap;justify-content:center;gap:.8rem}
.mini{width:clamp(92px,13vw,150px);height:clamp(9rem,30vh,14rem)}
.cam.ended #bg{display:block}
.cam.ended main{max-width:none;margin:0;background:#060a2699}
.nights{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem}
.nights button{min-width:8rem;opacity:.5}.nights .on{opacity:1;box-shadow:0 0 18px #ffd54a;border-color:#ffd54a}
.story{min-height:6rem;font-size:1.15rem;box-shadow:0 0 25px #e8c97a44}
.story p{padding:.3rem}
#tools{position:fixed;left:.5rem;bottom:.5rem;z-index:8;display:flex;gap:.5rem;direction:ltr}
#tools button{font-size:.85rem;padding:.35rem .8rem}
body:not(.cam) #tools button:first-child,.ended #tools button:first-child{display:none}
.cam #cams{padding-bottom:52px}
.nights.single button{pointer-events:none;cursor:default}
.vid.dead{filter:none;border-color:#ff1f35}
.vid.dead:before{content:"✕";position:absolute;top:4px;right:4px;z-index:2;width:3rem;height:3rem;border-radius:50%;background:#e00020;color:#fff;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:1.9rem;font-weight:900}
.vid .count{position:absolute;top:4px;right:4px;z-index:2;min-width:2.4rem;height:2.4rem;padding:0 .4rem;border-radius:2rem;background:#ffd54a;color:#1b1030;display:flex;align-items:center;justify-content:center;font-size:1.4rem;font-weight:900}
.vid [hidden]{display:none}
.vid b button{margin-inline-start:.5rem;padding:.1rem .8rem;font-size:.9rem}
.vid b button.on{background:#178a52;border-color:#8dffcb}
#cams::before{content:"";order:0;width:100%}
#cams .vid{order:1}
#cams .vid.boss{order:-1;overflow:visible;margin-top:34px;box-shadow:0 0 0 3px #ffd21f,0 0 22px #ffd21f99}
.vid.boss video{border-radius:12px}
.hostbar{position:absolute;bottom:calc(100% + 4px);left:0;right:0;height:28px;border-radius:9px;background:linear-gradient(90deg,#c98a00,#ffe45c,#c98a00);background-size:200% 100%;animation:gold 2.5s linear infinite;color:#2a1b00;font-weight:900;text-align:center;line-height:28px}
@keyframes gold{to{background-position:-200% 0}}
.vid b button,.vid b button:hover{background:#d0142c;border-color:#ff7d95;box-shadow:none}
.vid b button.on,.vid b button.on:hover{background:#178a52;border-color:#8dffcb;box-shadow:none}
#langs{position:fixed;left:.5rem;bottom:3.2rem;z-index:8;display:flex;gap:.3rem;direction:ltr;padding:.3rem;border-radius:14px;background:#07103ae6;border:2px solid #2f5bd0}
#langs button{font-size:.8rem;padding:.2rem .7rem;opacity:.55;box-shadow:none}
#langs button.on{opacity:1;background:#ffd54a;border-color:#ffe9ad;color:#1b1030}
.cam #cams{padding-bottom:94px}
main,.vid b,.hostbar,#tools,.splash,.reveal{transition:opacity .26s ease}
body.fading :is(main,.vid b,.hostbar,#tools,.splash,.reveal){opacity:0}
html[lang=en] .list .tile{flex-wrap:wrap;justify-content:center}
html[lang=en] .list .tile span{flex:1 0 100%;text-align:center}
html[lang=en] .list .tile button{font-size:.75rem}
#asks{position:fixed;top:.5rem;left:.5rem;z-index:8;display:flex;flex-direction:column;gap:.4rem;max-width:calc(100% - 1rem)}
.ask{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;padding:.5rem .8rem;border-radius:14px;background:#07103af5;border:2px solid #ffd54a;box-shadow:0 0 18px #ffd54a77;animation:pop .4s}
.ask button.yes{background:#178a52;border-color:#8dffcb;box-shadow:none}
.turner.done{animation:none!important;transform:rotateY(180deg)}
.reveal{background:#05040b;animation:fadein .4s}
.reveal .rcard{animation:drop .9s cubic-bezier(.2,1.3,.4,1) both,tremble .12s 1s 20 linear;position:relative}
.reveal .rin{animation:turn 1s 3.4s cubic-bezier(.3,1.4,.5,1) both}
.reveal .back{box-shadow:none}
.reveal .stamp.ask{animation:throb .65s infinite;color:#fff}
.reveal .stamp.now{animation:boom .6s cubic-bezier(.2,1.8,.4,1) both}
.reveal.win,.reveal.lose,.reveal.boyout{animation:shake .5s}
.reveal.boyout{background:radial-gradient(#b85a10fa,#1c0a00fc 75%)}
.reveal.boyout .stamp{color:#fff;text-shadow:0 0 25px #ff9a2e,0 4px 0 #7a3500}
.reveal .chain{position:absolute;z-index:3;top:58%;left:-10%;width:120%;height:28px;rotate:-6deg;background:repeating-radial-gradient(ellipse 22px 13px at 22px 14px,transparent 0 55%,#cfd6e4 60% 85%,transparent 90%) 0 0/34px 28px;filter:drop-shadow(0 4px 6px #000);animation:yank 1.4s cubic-bezier(.3,1.4,.5,1) both;pointer-events:none}
.reveal .chain.across{animation-delay:.2s}
.reveal .grab{position:relative;color:#ffe36b}
.spy{background:radial-gradient(#0d2a55,#02040c 75%)}
.spy .rin{animation-delay:3s}
.spy .rcard{animation:drop .9s cubic-bezier(.2,1.3,.4,1) both}
.spy .lens{position:absolute;top:30%;left:30%;width:7rem;height:7rem;border:10px solid #e8c97a;border-radius:50%;background:#bfeaff33;box-shadow:0 0 25px #bfeaff;animation:hunt 3s ease-in-out both}
.spy .scan{position:absolute;left:-10%;right:-10%;top:0;height:6px;background:#4ad2ff;box-shadow:0 0 20px 6px #4ad2ff;animation:sweep .75s 4 alternate both}
.spy.found.bad{background:radial-gradient(#9b0016,#1c0004 75%)}.spy.found.good{background:radial-gradient(#0d6b42,#02130c 75%)}
.seal{padding:.2rem 1.2rem;border:5px double #ffe36b;border-radius:12px;color:#ffe36b;font-size:1.8rem;font-weight:900;rotate:-7deg;animation:slam .45s cubic-bezier(.2,1.6,.4,1) both}
#cams>.go{position:absolute;top:.5rem;right:.5rem;z-index:5;font-size:1rem;padding:.4rem .8rem}
#pull{position:fixed;bottom:.6rem;left:50%;transform:translateX(-50%);z-index:8;padding:.3rem 1.2rem;border-radius:14px;background:#b85a10;border:2px solid #ffd27a;font-weight:900;font-size:1.3rem;white-space:nowrap;animation:throb .8s infinite}
#pull[hidden]{display:none}
.vid.target{box-shadow:0 0 0 5px #ff9a2e,0 0 30px #ff9a2e}
@keyframes tremble{25%{translate:-5px 0}75%{translate:5px 0}}
@keyframes throb{50%{opacity:.6;scale:1.06}}
@keyframes yank{0%{translate:-100% 0}70%{translate:6% 0}100%{translate:0 0}}
@keyframes hunt{0%{translate:-90% -60%}33%{translate:70% 10%}66%{translate:-60% 80%}90%{opacity:1;translate:0 0}100%{opacity:0;scale:2}}
@keyframes sweep{to{top:100%}}
@keyframes slam{from{opacity:0;scale:4}}
.spy .scan{animation:sweep .75s 4 alternate both,gone 0s 3s forwards}
@keyframes gone{to{opacity:0}}
#card.still .flip{transition:none}
#dock{position:fixed;left:.5rem;bottom:.5rem;z-index:8;display:flex;flex-direction:column;align-items:flex-start;gap:.35rem;direction:ltr}
#panel{display:flex;flex-direction:column;align-items:flex-start;gap:.4rem;padding:.4rem;border-radius:14px;background:#07103af2;border:2px solid #2f5bd0;animation:rise .25s both}
#panel[hidden]{display:none}
#dock #langs,#dock #tools{position:static;padding:0;border:0;background:none}
#arrow{width:3rem;height:2.2rem;padding:0;line-height:1}
.cam #cams{padding-bottom:54px}
.reveal>h2,.reveal>.stamp,.reveal>.rcard{position:relative;z-index:2}
.dragbg{position:absolute;inset:0;z-index:0;animation:fadein .7s both;pointer-events:none}
.dragbg svg{width:100%;height:100%}
.dragbg .link{fill:none;stroke:#b9c2d3;stroke-width:16;stroke-linecap:round;stroke-dasharray:14 26;animation:tug 1s linear infinite}
.dragbg .reach{fill:#000;animation:grabup 1.3s ease-in-out infinite alternate}
.dragbg .puller{animation:haul 5s linear both}
@keyframes tug{to{stroke-dashoffset:-80}}
@keyframes grabup{from{transform:translateY(60px) rotate(-6deg)}to{transform:translateY(-25px) rotate(7deg)}}
@keyframes haul{from{transform:translateX(1180px)}to{transform:translateX(-300px)}}
.splash.wake{gap:.6rem;overflow:hidden}
.wbg{position:absolute;inset:0}.wbg i{position:absolute;font-style:normal}
.hero{position:relative;width:min(42vh,70vw);height:min(42vh,70vw);border-radius:50%;animation:rise3 1s cubic-bezier(.2,1.5,.4,1) both}
.hero svg{width:100%;height:100%}
.hero:before,.hero:after{content:"";position:absolute;inset:-14px;border-radius:50%;border:4px solid var(--w);animation:ripple 1.6s ease-out infinite}
.hero:after{animation-delay:.8s}
.wtitle{position:relative;font-size:clamp(2.6rem,9vw,5.5rem);line-height:1.3;color:#fff;text-shadow:0 0 30px var(--w),0 5px 0 #000;animation:slam .6s .5s cubic-bezier(.2,1.6,.4,1) both}
.wsub{position:relative;font-size:1.4rem;color:var(--w);animation:rise .6s 1.1s both}
.w-mafia{--w:#ff2448;background:radial-gradient(#5c0512,#070002 70%)}
.w-doctor{--w:#3dffa8;background:radial-gradient(#0b5c3f,#010f09 70%)}
.w-detective{--w:#5ab8ff;background:radial-gradient(#0e3a75,#020817 70%)}
.skyline{position:absolute;left:0;right:0;bottom:0;height:34%;background:#000;clip-path:polygon(0 50%,8% 50%,8% 15%,17% 15%,17% 62%,27% 62%,27% 0,35% 0,35% 45%,48% 45%,48% 28%,58% 28%,58% 66%,69% 66%,69% 8%,78% 8%,78% 52%,89% 52%,89% 25%,100% 25%,100% 100%,0 100%)}
.eyes{width:9px;height:9px;border-radius:50%;background:#ff1f35;box-shadow:26px 0 0 #ff1f35,0 0 14px 4px #ff1f35,26px 0 14px 4px #ff1f35;animation:peek 1.8s both}
.wbg svg{position:absolute;top:35%;width:100%;height:30%}
.ecg{fill:none;stroke:#3dffa8;stroke-width:5;filter:drop-shadow(0 0 8px #3dffa8);stroke-dasharray:100;animation:trace 1.8s linear infinite}
.plus{bottom:-10%;color:#3dffa8aa;animation:floatup 3s linear both}
.beam{position:absolute;top:-60%;left:50%;width:60vmax;height:170%;margin-left:-30vmax;transform-origin:top;background:linear-gradient(#bfeaff66,transparent);clip-path:polygon(48% 0,52% 0,100% 100%,0 100%);animation:swing 2s ease-in-out infinite alternate}
.step{width:22px;height:34px;border-radius:50%;background:#bfeaffaa;rotate:80deg;animation:peek 3s both}
.vid.prey{cursor:crosshair;box-shadow:0 0 0 3px #ff9a2e,0 0 20px #ff9a2e;transition:scale .2s}
.vid.prey:hover{scale:1.05;z-index:3}
.scope{position:absolute;top:50%;left:50%;width:46%;aspect-ratio:1;translate:-50% -50%;border:4px dashed #ff9a2e;border-radius:50%;pointer-events:none;animation:spin 6s linear infinite}
.scope:before,.scope:after{content:"";position:absolute;background:#ff9a2e}
.scope:before{left:50%;top:-18%;bottom:-18%;width:2px}.scope:after{top:50%;left:-18%;right:-18%;height:2px}
.vid.prey:hover .scope{border-color:#ff2448;width:36%;animation-duration:1.2s}
.vid.target{box-shadow:0 0 0 5px #ff1f35,0 0 40px #ff1f35;animation:throb2 .7s infinite}
.bind{position:absolute;inset:0;z-index:2;pointer-events:none;background:#5c000855}
.bind i{position:absolute;top:50%;left:-15%;width:130%;height:18px;margin-top:-9px;rotate:28deg;background:repeating-radial-gradient(ellipse 15px 9px at 15px 9px,transparent 0 50%,#d5dcea 55% 85%,transparent 90%) 0 0/24px 18px;animation:slam .4s both}
.bind i+i{rotate:-28deg;animation-delay:.15s}
.bind .doom{position:absolute;top:50%;left:50%;translate:-50% -50%;white-space:nowrap;padding:.2rem 1rem;border:4px double #fff;border-radius:10px;background:#c0001a;font-size:1.2rem;animation:slam .4s .3s both}
#pull{bottom:auto;top:.5rem;font-size:1.6rem}
.cam.voting #cams{padding-top:3.6rem}
@keyframes rise3{from{opacity:0;transform:translateY(60vh) scale(.3) rotate(-25deg)}}
@keyframes ripple{from{scale:.9;opacity:1}to{scale:1.7;opacity:0}}
@keyframes peek{0%{opacity:0}25%,80%{opacity:1}100%{opacity:.25}}
@keyframes trace{from{stroke-dashoffset:100}to{stroke-dashoffset:-100}}
@keyframes floatup{to{translate:0 -120vh}}
@keyframes swing{from{rotate:-35deg}to{rotate:35deg}}
@keyframes spin{to{rotate:360deg}}
@keyframes throb2{50%{scale:1.04}}
#card,#card:hover,#card:focus,#card:active{border:0;outline:0;box-shadow:none;background:none;filter:none;-webkit-tap-highlight-color:transparent}
.tile{animation:none}
.vid .rl{margin-inline-start:.4rem;padding:0 .45rem;border-radius:6px;font-size:.85rem}
#card .back.r-civilian,.rin .back.r-civilian{background:linear-gradient(#111c52,#7a3d78,#f0935a,#7a3d78,#111c52);background-size:100% 400%;animation:dusk 8s linear infinite;border-color:#ffe0a0}
.back.r-civilian>:not(.town){position:relative;z-index:1}
.town{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.town:after{content:"";position:absolute;left:0;right:0;bottom:0;height:24%;background:#140d26;clip-path:polygon(0 45%,10% 45%,16% 15%,23% 45%,34% 45%,34% 5%,46% 5%,46% 55%,60% 55%,68% 20%,76% 55%,86% 55%,86% 28%,100% 28%,100% 100%,0 100%)}
.town i{position:absolute;bottom:-8%;width:12px;height:17px;border-radius:6px 6px 4px 4px;background:#ffd066;box-shadow:0 0 14px 5px #ff9a2e99;animation:lantern 5s linear infinite}
.spk{z-index:11}
@keyframes dusk{to{background-position:0 400%}}
@keyframes lantern{0%{bottom:-8%;opacity:0}15%{opacity:1}100%{bottom:100%;opacity:0;translate:22px 0}}
/* one smooth label: name, role, vote */
.vid b{display:flex;align-items:center;gap:.5rem;bottom:8px;padding:.25rem .4rem;padding-inline-start:.9rem;border-radius:999px;background:#060c26d9;border:1px solid #ffffff30;box-shadow:0 4px 14px #0009;line-height:1.5}
.vid b:not(:has(button:not([hidden]))):not(:has(.rl:not([hidden]))){padding-inline-end:.9rem}
.vid .rl{margin:0;padding:.05rem .75rem;border-radius:999px;font-size:.82rem;box-shadow:inset 0 1px 0 #ffffff40;animation:fadein .4s;background:linear-gradient(#8a7440,#62512a)!important}
.vid .rl[data-role=mafia]{background:linear-gradient(#e8293f,#a50d22)!important}
.vid .rl[data-role=doctor]{background:linear-gradient(#1f9b6e,#0f6346)!important}
.vid .rl[data-role=detective]{background:linear-gradient(#2f74e0,#17479a)!important}
.vid .rl[data-role=boy]{background:linear-gradient(#e07a1c,#99470a)!important}
.vid b button{margin:0;border-radius:999px;border-width:1px}
.vid{transition:box-shadow .35s}
.vid.lead{box-shadow:0 0 0 5px #ff1f35,0 0 34px #ff1f35;animation:lead 1s ease-in-out infinite;z-index:2}
@keyframes lead{50%{box-shadow:0 0 0 8px #ff5a6a,0 0 60px 12px #ff1f35}}
/* citizen card: one warm bronze that matches the picture */
#card .back.r-civilian,.rin .back.r-civilian{background:radial-gradient(circle at 50% 38%,#8a7440,#4a3c1c 60%,#2a210e);animation:none;border-color:#f0dca0;box-shadow:inset 0 0 40px #e8c97a66}
.r-civilian .town:before{background:#3a2e1899}.r-civilian .town:after{background:#1c1508}
#peekbtn{position:fixed;left:50%;bottom:.5rem;transform:translateX(-50%);z-index:8;padding:.35rem 1.4rem;border-radius:999px;white-space:nowrap}
.peek{position:fixed;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;background:#04061af2;animation:fadein .25s}
.peek .rin{width:min(75vw,18rem);height:min(65vh,27rem);animation:rise .35s both;position:relative}
.peek .rin .back{transform:none}
.splash[class*=scene-]{gap:1rem;overflow:hidden}
.splash .halo{position:absolute;inset:-50%;background:repeating-conic-gradient(var(--c) 0 6deg,transparent 0 18deg);opacity:.13;animation:spin 18s linear infinite}
.splash .bits{position:absolute;inset:0;pointer-events:none}.bits i{position:absolute;bottom:-3%;width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);animation:drift linear infinite}
.splash .pic{position:relative;width:min(44vh,70vw);height:min(44vh,70vw);animation:rise3 .8s cubic-bezier(.2,1.5,.4,1) both;filter:drop-shadow(0 0 30px var(--c))}
.pic svg{width:100%;height:100%;overflow:visible}
.splash .say{position:relative;max-width:90%;padding:.4rem 1.6rem;border-radius:18px;background:#000a;border:3px solid var(--c);box-shadow:0 0 30px var(--c);font-size:clamp(1.6rem,5vw,3rem);animation:slam .5s .45s cubic-bezier(.2,1.6,.4,1) both}
.scene-morning{--c:#ffb52e;background:linear-gradient(#1b1650,#a3406a 60%,#f08a3c)!important}
.scene-skip{--c:#4aa8ff;background:radial-gradient(#123a75,#030a1c 75%)!important}
.scene-final{--c:#ff2448;background:radial-gradient(#6b0818,#0c0003 75%)!important}
.scene-round{--c:#e8c97a;background:radial-gradient(#4a1440,#0b0312 75%)!important}
.scene-trophy{--c:#ffd54a;background:radial-gradient(#6b4a05,#140c00 75%)!important}
.pic g,.pic circle{transform-box:view-box;transform-origin:100px 100px}
.pic .turn{animation:spin 9s linear infinite}.pic .up{animation:sunup 1.2s cubic-bezier(.2,1.4,.5,1) both}
.pic .drop{animation:ballot 1.6s ease-in-out infinite}
.pic .tilt{transform-origin:100px 50px;animation:tilt 1.4s ease-in-out infinite alternate}
.pic .fan{transform-origin:100px 180px;animation:fan .9s cubic-bezier(.2,1.5,.4,1) both}
.cracks{position:absolute;inset:0;pointer-events:none}.cracks svg{width:100%;height:100%}
.cracks path{fill:none;stroke:#fff;stroke-width:3;opacity:.7;stroke-dasharray:100;animation:crack .5s ease-out both}
.reveal>i.shard{position:absolute;top:0;animation:none;background:linear-gradient(135deg,#fff,#ff9aa8 40%,#ffffff22);clip-path:polygon(50% 0,100% 70%,20% 100%);pointer-events:none}
.laugh{position:absolute;bottom:-2%;width:min(30vw,17rem);z-index:2;animation:laughin .6s cubic-bezier(.2,1.5,.4,1) both,chuckle .22s .6s ease-in-out infinite alternate;filter:drop-shadow(0 0 30px #000)}
.laugh svg{width:100%}
.taunt{position:relative;z-index:3;font-size:clamp(1.2rem,3.5vw,2rem);font-weight:900;color:#ffd0d6;animation:slam .5s .9s both}
.reveal.lose .rcard{filter:grayscale(.7) brightness(.85)}
@keyframes drift{from{transform:translateY(0);opacity:0}20%{opacity:.8}to{transform:translateY(-110vh);opacity:0}}
@keyframes sunup{from{transform:translateY(90px);opacity:0}}
@keyframes ballot{0%{transform:translateY(-35px)}55%,75%{transform:translateY(25px)}100%{transform:translateY(-35px)}}
@keyframes tilt{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}
@keyframes fan{from{transform:rotate(0) translateY(40px);opacity:0}to{transform:rotate(var(--a))}}
@keyframes crack{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes laughin{from{translate:0 100%}}
@keyframes chuckle{to{transform:translateY(-12px) rotate(3deg)}}
.sum{padding:.45rem;border-radius:16px;background:#060c26f2;border:2px solid #e8c97a;display:flex;flex-direction:column;gap:.3rem;flex-shrink:0}
.srow{display:flex;align-items:center;gap:.5rem;padding:.25rem .6rem;border-radius:10px;background:#ffffff10;border-inline-start:5px solid var(--k,#8a93b5);font-size:.95rem}
.srow i{font-style:normal;font-size:1.25rem}.srow .lbl{opacity:.75;white-space:nowrap}
.srow b{margin-inline-start:auto;font-size:1.1rem;overflow-wrap:anywhere}
.srow em{font-style:normal;font-size:.8rem;padding:0 .5rem;border-radius:999px;background:var(--k,#4a5275);white-space:nowrap}
.srow.bad{--k:#d0142c}.srow.good{--k:#178a52}.srow.mute{--k:#b8860b}.srow.spy{--k:#2660c4}
.muted{position:absolute;top:6px;left:6px;z-index:3;display:flex;align-items:center;gap:.3rem;padding:.15rem .7rem;border-radius:999px;background:#b8860b;border:2px solid #ffe9ad;box-shadow:0 0 16px #ffb52e;font-weight:900;animation:pop .4s}
.muted i{font-style:normal;font-size:1.3rem}
.vid .stat{position:absolute;top:50%;left:50%;translate:-50% -50%;white-space:nowrap;padding:.2rem .8rem;border-radius:999px;background:#000b;border:1px solid #ffffff40;font-size:.85rem;font-weight:900}
.tile span.mine{cursor:pointer}.mine em{font-style:normal;color:#ffd54a}
.namebox{position:fixed;inset:0;z-index:11;display:flex;align-items:center;justify-content:center;background:#04061ae6;padding:1rem}
.namebox>div{width:min(100%,20rem);display:flex;flex-direction:column;gap:.6rem;padding:1.2rem;border-radius:18px;background:#07103a;border:2px solid #2f5bd0;animation:rise .25s both}
.namebox input{width:100%}
.reveal.win{animation:none;background:#041b16}
.reveal.win .rcard{animation:zoomcard .8s cubic-bezier(.2,1.6,.4,1)}
.bars{position:absolute;inset:-12px;z-index:3;display:flex;justify-content:space-around;border-block:14px solid #2b303b;border-radius:10px;animation:jail .35s cubic-bezier(.6,0,1,.6) both;pointer-events:none}
.bars i{width:11px;background:linear-gradient(90deg,#20242d,#e3e8f2,#3a404d);box-shadow:0 0 8px #000}
.reveal.clang{animation:quake .45s}
.busted{position:absolute;z-index:5;top:66%;left:50%;translate:-50% -50%;white-space:nowrap;padding:.3rem 1.5rem;border:7px double #fff;border-radius:14px;background:#d0021b;color:#fff;font-size:clamp(2rem,7vw,4.2rem);font-weight:900;rotate:-10deg;box-shadow:0 0 45px #ff1f35;animation:slam .45s cubic-bezier(.2,1.6,.4,1) both}
.reveal.win>.stamp{font-size:clamp(2.2rem,9vw,5.5rem);animation:boom .7s cubic-bezier(.2,1.8,.4,1) both,glowtext .5s .7s ease-in-out infinite alternate}
@keyframes hop{to{translate:0 -22px}}
@keyframes whiteout{to{opacity:0}}
@keyframes zoomcard{0%{scale:2.2;rotate:-12deg}100%{scale:1}}
@keyframes jail{from{translate:0 -110vh}}
@keyframes quake{15%,55%{translate:-22px 10px}35%,75%{translate:22px -10px}}
@keyframes glowtext{to{scale:1.08;text-shadow:0 0 55px #35ff9a,0 0 90px #ffd54a,0 5px 0 #064}}
.reveal.win{background:#060d24}
.reveal.win{background:#12030a}
.crim,.lamp,.laughers,.haha{position:absolute;pointer-events:none}
.crim{inset:0;background:radial-gradient(circle at 50% 55%,#8a1024,#3a0612 45%,#0c0105 80%);animation:fadein .5s}
.lamp{top:0;bottom:0;left:50%;width:min(90vw,34rem);translate:-50% 0;background:linear-gradient(#ffd9a055,#ffd9a008);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%)}
.laughers{bottom:-1vh;display:flex;align-items:flex-end;z-index:1;width:30vw}
.laughers.l{left:0}.laughers.r{right:0;justify-content:flex-end}
.laughers i{width:10vw;max-width:8rem;transform-origin:bottom;animation:lol .32s ease-in-out infinite alternate}.laughers svg{width:100%;display:block}
.laughers.l i{rotate:8deg}.laughers.r i{rotate:-8deg}
.haha{z-index:1;bottom:22vh;color:#ffd9a0;font-weight:900;white-space:nowrap;text-shadow:0 3px 0 #3a0612;opacity:0;animation:haha 2.4s ease-out infinite}
.tear{animation:tear .9s linear infinite}
.reveal.win .back{box-shadow:0 0 50px #ff2448}
.reveal.win>.stamp{color:#ffd9a0;text-shadow:0 0 25px #ff2448,0 5px 0 #3a0612;animation:boom .7s cubic-bezier(.2,1.8,.4,1) both}
.reveal.win .bind{inset:-10px;background:none}
.reveal.win .busted{top:auto;bottom:5vh;translate:-50% 0;font-size:clamp(1.6rem,5vw,2.8rem)}
@keyframes lol{to{translate:0 -14px;scale:1.04 .96}}
@keyframes haha{0%{opacity:0;translate:0 40px;scale:.6}20%{opacity:1}100%{opacity:0;translate:0 -30vh;scale:1.2}}
@keyframes tear{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(55px)}}
.oldnames{display:flex;flex-wrap:wrap;justify-content:center;gap:.4rem}.oldnames button{padding:.25rem .9rem;border-radius:999px;background:#07103a;box-shadow:none}
#card .back.secret,.rin .back.secret{background:#05080d;border-color:#22343d;color:#62828f;box-shadow:none;text-shadow:none;gap:.4rem;padding:1.2rem .8rem;overflow:hidden}
#card .back.secret:after,#card .back.secret:before{border-color:#22343d;background:none}
#card .back.secret{animation:none}
.secret .art{flex:1 1 0;min-height:0;position:relative}.secret .art svg{position:absolute;inset:0;width:100%;height:100%;filter:none}.secret .role{text-shadow:none;font-size:2rem}
.cam main{height:auto;padding-bottom:.6rem}
.cam #card{contain:size;min-height:9rem}
.secret .ink{fill:none;stroke:#62828f;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;animation:ink 3.2s ease-in-out infinite alternate}
.secret .orbit{fill:none;stroke:#2b444f;stroke-width:3;stroke-dasharray:4 16;transform-origin:100px 105px;animation:spin 14s linear infinite}
@keyframes ink{0%{stroke-dashoffset:35}60%,100%{stroke-dashoffset:0}}
.prank{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;overflow:hidden;text-align:center;background:#1a0207;animation:strobe .12s 6,shake .4s 3}
.prank .halo{position:absolute;inset:-60%;background:repeating-conic-gradient(#ff2448 0 8deg,transparent 0 20deg);opacity:.2;animation:spin 8s linear infinite}
.prank svg{width:100%;height:100%;overflow:visible}
.rain{position:absolute;top:-10%;font-style:normal;animation:pour linear infinite;pointer-events:none}
.ptop,.pbig,.pnames,.pboss{position:relative;z-index:2}
.ptop{font-size:clamp(1.4rem,5vw,2.6rem);font-weight:900;color:#ffd54a;text-shadow:0 3px 0 #000;animation:slam .5s both}
.pboss{width:min(32vh,70vw);height:min(32vh,70vw);animation:zoomin .6s cubic-bezier(.2,1.8,.4,1) both,chuckle .2s .6s ease-in-out infinite alternate}
.jaw{transform-origin:100px 100px;animation:chomp .18s ease-in-out infinite alternate}
.shades{animation:shades 1.6s .5s cubic-bezier(.3,1.5,.5,1) both}
.pbig{max-width:94%;padding:.2rem 1.2rem;border-radius:18px;background:#d0021b;border:6px double #fff;font-size:clamp(1.8rem,7vw,4.5rem);font-weight:900;rotate:-4deg}
.psecond,.pmore{position:relative;z-index:2;font-weight:900;text-shadow:0 3px 0 #000}
.psecond{font-size:clamp(1.8rem,6vw,3.6rem);color:#ffd54a;animation:throb .6s infinite}
.pmore{font-size:clamp(1.1rem,3.5vw,1.8rem);color:#fff}
.pmore.hit{animation:slam .35s cubic-bezier(.2,1.6,.4,1)}
.pnames{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem}
.pnames span{padding:.2rem 1rem;border-radius:999px;background:#ffd54a;color:#2a0505;font-weight:900;font-size:1.2rem;animation:throb .5s infinite}
.donkey{position:absolute;bottom:0;left:0;width:min(20vh,32vw);height:min(20vh,32vw);z-index:3;animation:trot 7s linear infinite;pointer-events:none}
.chew{transform-origin:100px 190px;animation:nod .3s ease-in-out infinite alternate}
.pclose{position:absolute;bottom:2vh;z-index:4;transition:translate .25s;animation:fadein .4s}
@keyframes strobe{50%{background:#ff2448}}
@keyframes pour{to{transform:translateY(125vh) rotate(360deg)}}
@keyframes zoomin{from{scale:6;opacity:0}}
@keyframes chomp{to{transform:scaleY(1.25)}}
@keyframes shades{from{transform:translateY(-140px);opacity:0}}
@keyframes trot{from{translate:-110% 0}to{translate:110vw 0}}
@keyframes nod{to{transform:rotate(9deg)}}
.chip{display:inline-flex;align-items:stretch;border-radius:999px;overflow:hidden;border:2px solid #ff7d95}
.oldnames .chip button{border:0;border-radius:0;box-shadow:none}
.oldnames .chip .del{padding:.25rem .7rem;background:#d0142c;color:#fff;font-weight:900}
</style></head><body><div id="bg"></div><main><h1>ليلة المافيا</h1><div id="app"></div><p id="msg" role="alert"></p></main><script>
const ROLES=['mafia','doctor','detective','boy'];
const NAMES={mafia:'مافيا',doctor:'طبيب',detective:'محقق',boy:'ولد',civilian:'مواطن'};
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
let oldToken=null;
function oldNames(){try{return JSON.parse(localStorage.getItem('names'))||[]}catch(e){return[]}}
function saveName(n){n=String(n).trim();if(n)try{localStorage.setItem('names',JSON.stringify([n,...oldNames().filter(x=>x!==n)].slice(0,5)))}catch(e){}}
function forgetName(n){try{localStorage.setItem('names',JSON.stringify(oldNames().filter(x=>x!==n)))}catch(e){}}
async function enter(action,name){
  const j=await api(action,{name,old:oldToken});if(j.error)return;
  saveName(name);room=j.room;token=j.token;
  try{localStorage.setItem('t-'+room,token)}catch(e){}
  history.replaceState(null,'','?room='+room);refresh();
}
function home(){
  app.textContent='';
  el('span','🕴️',app,'icon').style.textAlign='center';
  el('p',room?'ادخل اسمك وانضم للعبة':'انشئ لعبة وارسل الرابط لاصحابك');
  const n=el('input','');n.placeholder='اسمك';n.maxLength=20;
  const old=oldNames();
  if(old.length){el('p','اسماء استعملتها من قبل');const row=el('div','',app,'oldnames');old.forEach(x=>{const chip=el('span','',row,'chip');button(x,()=>{n.value=x},chip);button('✕',()=>{forgetName(x);if(n.value===x)n.value='';chip.remove()},chip,'del').setAttribute('aria-label','احذف')})}
  button(room?'انضم':'انشئ لعبة',()=>enter(room?'join':'create',n.value));
  if(room){el('p','كنت في اللعبة؟ اكتب نفس اسمك');button('ارجع لمقعدي',()=>enter('rejoin',n.value))}
}
// Original theme made in the browser, no audio files
let ac,out,muted=false;
function note(freq,t,len,vol){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=freq;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(1.2,len/3));g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+len)}
function startSound(){
  if(muted)return;
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.connect(ac.destination);out.gain.value=muted?0:.12}
  if(ac.state!=='running')ac.resume();
}
['pointerdown','click','keydown'].forEach(e=>document.addEventListener(e,startSound));
function hit(){if(!ac||ac.state!=='running')return;const t=ac.currentTime;[523.3,659.3,784].forEach((f,i)=>note(f,t+i*.15,1.8,.07))}
// Announcement screens: each has its own animated scene
const sv=x=>'<svg viewBox="0 0 200 200" aria-hidden="true">'+x+'</svg>';
const SCENES={
  '☀️':['morning',sv('<g class="turn">'+Array.from({length:12},(_,i)=>'<path d="M96 4H104L100 40Z" fill="#ffd54a" transform="rotate('+i*30+' 100 100)"/>').join('')+'</g><circle class="up" cx="100" cy="100" r="48" fill="#ffc23a"/><circle class="up" cx="100" cy="100" r="34" fill="#ffe58a"/><path d="M0 200V160H30V135H55V165H85V145H115V170H145V130H175V155H200V200Z" fill="#1a0c22"/>')],
  '🤝':['skip',sv('<g class="drop"><rect x="74" y="28" width="52" height="66" rx="5" fill="#eef4ff"/><text x="100" y="76" font-size="42" font-weight="900" text-anchor="middle" fill="#1c3a75">؟</text></g><path d="M40 108H160L150 182H50Z" fill="#1c55b0" stroke="#8fc4ff" stroke-width="4"/><rect x="30" y="96" width="140" height="18" rx="6" fill="#2f74e0"/><rect x="68" y="101" width="64" height="7" rx="3" fill="#06122a"/>')],
  '⚖️':['final',sv('<path d="M94 40H106V170H94Z" fill="#e8c97a"/><path d="M60 182H140L124 166H76Z" fill="#e8c97a"/><g class="tilt"><rect x="28" y="46" width="144" height="8" rx="4" fill="#ffe9ad"/><g stroke="#ffe9ad" stroke-width="3" fill="none"><path d="M36 52L14 108M36 52L58 108M164 52L142 108M164 52L186 108"/></g><path d="M10 108H62Q56 132 36 132T10 108ZM138 108H190Q184 132 164 132T138 108Z" fill="#ff3355"/></g><circle cx="100" cy="42" r="12" fill="#ff3355" stroke="#ffe9ad" stroke-width="4"/>')],
  '🎴':['round',sv([-28,-14,14,28,0].map((a,i)=>'<g class="fan" style="--a:'+a+'deg;animation-delay:'+i*.08+'s"><rect x="64" y="40" width="72" height="108" rx="9" fill="#3a0d22" stroke="#e8c97a" stroke-width="4"/><circle cx="100" cy="94" r="20" fill="#e8c97a"/><circle cx="109" cy="87" r="18" fill="#3a0d22"/></g>').join(''))],
  '🏆':['trophy',sv('<g class="up"><path d="M60 30H140V70Q140 115 100 120Q60 115 60 70Z" fill="#ffd54a"/><path d="M60 42H34Q34 88 68 92M140 42H166Q166 88 132 92" fill="none" stroke="#ffd54a" stroke-width="10"/><path d="M92 118H108V148H92ZM68 148H132V170H68Z" fill="#c9981a"/><path d="M100 46L108 64L127 66L113 79L117 98L100 88L83 98L87 79L73 66L92 64Z" fill="#fff6c8"/></g>')]
};
function splash(icon,text){
  hit();const [kind,art]=SCENES[icon]||['round',''];
  const d=el('div','',document.body,'splash scene-'+kind);
  el('div','',d,'halo');
  const bits=el('div','',d,'bits');for(let i=0;i<22;i++){const b=el('i','',bits);b.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+(Math.random()*4).toFixed(2)+'s;animation-duration:'+(2.5+Math.random()*2.5).toFixed(2)+'s'}
  el('div','',d,'pic').innerHTML=art;el('span',text,d,'say');setTimeout(()=>d.remove(),4000);
}
// harsh buzzer, a sad slide down and breaking glass for the wrong choice
function wrongSound(){
  if(!ac||muted||ac.state!=='running')return;const t=ac.currentTime;
  const tone=(f1,f2,at,len,vol,type)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t+at);o.frequency.exponentialRampToValueAtTime(f2,t+at+len);g.gain.setValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+len);o.connect(g);g.connect(out);o.start(t+at);o.stop(t+at+len)};
  tone(160,150,0,.3,.6,'sawtooth');tone(120,110,.34,.45,.6,'square');
  [[392,370],[370,349],[349,330],[330,196]].forEach(([a,b],i)=>tone(a,b,1+i*.34,i===3?1.1:.3,.35,'triangle'));
  const n=ac.createBuffer(1,ac.sampleRate*.7,ac.sampleRate),data=n.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3);
  const src=ac.createBufferSource(),hp=ac.createBiquadFilter(),g=ac.createGain();src.buffer=n;hp.type='highpass';hp.frequency.value=2500;g.gain.value=.9;src.connect(hp);hp.connect(g);g.connect(out);src.start(t);
}
// Moonlit mafia town. The still parts are painted once, so each frame stays cheap
const cv=el('canvas','',document.getElementById('bg')),g=cv.getContext('2d'),still=document.createElement('canvas');cv.style.cssText='width:100%;height:100%';
let W,H,D,rain=[],lit=[];
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function disc(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function glow(c,x,y,r,col){const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'transparent');box(c,x-r,y-r,r*2,r*2,q)}
function shape(c,col,p){c.fillStyle=col;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill()}
const clouds=document.createElement('canvas');let glints=[];
const R=(a,b)=>a+Math.random()*(b-a);
function size(){
  D=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=still.width=clouds.width=W*D;cv.height=still.height=clouds.height=H*D;
  const c=still.getContext('2d');c.setTransform(D,0,0,D,0,0);g.setTransform(D,0,0,D,0,0);
  const hz=H*.78,sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#040a24');sky.addColorStop(.55,'#0e2670');sky.addColorStop(1,'#213f8f');box(c,0,0,W,H,sky);
  for(let i=0;i<90;i++)box(c,R(0,W),R(0,hz*.6),1.5,1.5,'#cfe0ff88');
  const k=clouds.getContext('2d');k.setTransform(D,0,0,D,0,0);
  for(let n=0;n<11;n++){const x=R(0,W),y=R(H*.05,H*.42),w=R(60,170);for(let i=0;i<14;i++){const px=x+R(-w,w),py=y+R(-18,18),r=R(22,55);for(const o of [0,-W,W]){glow(k,px+o,py,r,'#4f78d033');glow(k,px+o,py+14,r,'#050c2c2e')}}}
  const mx=W*.18,my=H*.17,mr=Math.max(30,Math.min(W,H)*.075);
  glow(c,mx,my,mr*3.5,'#8fb4ff66');disc(c,mx,my,mr,'#eef4ff');c.save();c.beginPath();c.arc(mx,my,mr,0,7);c.clip();
  for(let i=0;i<22;i++)glow(c,mx+R(-mr,mr),my+R(-mr,mr),R(mr*.08,mr*.26),'#7f94c455');c.restore();
  lit=[];
  [[.2,.36,'#122257',.12],[.1,.3,'#080f2c',.3]].forEach(([lo,hi,col,chance])=>{for(let x=-10;x<W;){const w=R(55,115),h=H*R(lo,hi),y=hz-h;
    box(c,x,y,w,h,col);box(c,x-3,y,w+6,5,col);box(c,x,y,2,h,'#3c5cb044');
    if(Math.random()<.5)box(c,x+R(5,w-25),y-R(8,20),R(10,24),22,col);
    if(Math.random()<.18){const tx=x+w*.3;box(c,tx,y-30,26,20,col);shape(c,col,[[tx-2,y-30],[tx+13,y-42],[tx+28,y-30]]);box(c,tx+3,y-12,3,12,col);box(c,tx+20,y-12,3,12,col)}
    for(let i=x+10;i<x+w-16;i+=19)for(let j=y+16;j<hz-34;j+=29){if(Math.random()<chance){box(c,i,j,11,17,'#ffb94a');box(c,i+5,j,1.5,17,col);box(c,i,j+8,11,1.5,col);glow(c,i+5,j+8,16,'#ff9d2e33');if(lit.length<16&&Math.random()<.12)lit.push([i,j,col,R(0,9)])}else box(c,i,j,11,17,'#1c2f6e55')}
    x+=w+R(0,6)}});
  // Stone wall, then the wet street with reflected light
  box(c,0,hz-16,W,16,'#0b1330');for(let x=0;x<W;x+=34)box(c,x,hz-16,32,4,'#2a3c72');
  const road=c.createLinearGradient(0,hz,0,H);road.addColorStop(0,'#14275c');road.addColorStop(1,'#030716');box(c,0,hz,W,H-hz,road);
  glints=[];for(let i=0;i<W/28;i++){const x=R(0,W),warm=Math.random()<.65,col=warm?'#ffae3d':'#5c8cff';for(let y=hz+4;y<H;y+=R(5,11))glints.push([x+R(-5,5),y,R(5,22),col,R(0,9)])}
  for(let i=0;i<60;i++)box(c,R(0,W),R(hz,H),R(20,70),1,'#000a');
  [0,W].forEach(x=>{for(let i=0;i<45;i++)disc(c,x+R(-70,70),H+R(-55,15),R(7,18),'#02040c')});
  rain=Array.from({length:Math.min(130,W/7|0)},()=>[R(0,W),R(0,H),R(450,800)]);
  // Warm lamp
  const lx=W-Math.max(55,W*.14),q=Math.max(.7,Math.min(1.5,H/750)),top=H-270*q;
  glow(c,lx,top+14,170*q,'#ff9a2e66');shape(c,'#ffb03a1c',[[lx-14,top+28],[lx+14,top+28],[lx+100*q,H],[lx-100*q,H]]);
  box(c,lx-3,top+30,6,H-top,'#02030a');shape(c,'#02030a',[[lx-22,top+4],[lx,top-14],[lx+22,top+4]]);
  shape(c,'#ffd989',[[lx-16,top+4],[lx+16,top+4],[lx+10,top+30],[lx-10,top+30]]);box(c,lx-1,top+4,2,26,'#3a2408');glow(c,lx,top+16,45,'#ffe2a0cc');
}
addEventListener('resize',size);size();
// The mafia boss is painted every frame so the boy passes behind him
function boss(){
  const lx=W-Math.max(55,W*.14),k=Math.max(.7,Math.min(1.5,H/750));
  g.save();g.translate(lx-48*k,H-8);g.scale(k,k);
  shape(g,'#020204',[[-26,0],[-22,-70],[-30,-78],[-20,-104],[20,-104],[30,-78],[22,-70],[26,0]]);
  disc(g,0,-116,13,'#020204');box(g,-28,-129,56,6,'#020204');shape(g,'#020204',[[-17,-128],[-13,-148],[13,-148],[17,-128]]);box(g,-16,-134,32,5,'#8f1029');
  shape(g,'#8f1029',[[-3,-102],[3,-102],[5,-72],[0,-64],[-5,-72]]);g.restore();
}
let prev=0;
function limb(col,w,p){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
// The detective sweeps a magnifying glass over footprints, the doctor treats someone on the ground
function boy(t){
  const k=Math.max(.6,Math.min(1.3,W/750,H/650)),run=W+260*k,x=W+40*k-((t*32*k+W*.55)%run),step=Math.sin(t*5);
  g.save();g.translate(x,H-12-58*k);g.scale(k,k);
  limb('#3b2530',12,[[104,-6],[132,-4+step]]);limb('#7a3b4a',20,[[64,-14],[104,-8]]);disc(g,50,-22,11,'#d9a57c');
  limb('#d9a57c',7,[[60,-20],[40,-30],[20,-40]]);
  limb('#22304a',11,[[-2,-40],[-8+step*15,-20],[-12+step*22,0-Math.max(0,step)*7]]);
  limb('#22304a',11,[[4,-40],[6-step*15,-20],[2-step*22,0-Math.max(0,-step)*7]]);
  shape(g,'#2f8f6b',[[-10,-38],[14,-40],[2,-78],[-20,-74]]);limb('#2f8f6b',8,[[-4,-66],[8,-52],[20,-40]]);
  disc(g,-14,-92,13,'#d9a57c');shape(g,'#d12a42',[[-28,-96],[-24,-108],[-8,-110],[0,-96]]);limb('#d12a42',5,[[-28,-96],[-40,-95]]);
  g.restore();
}
function people(t){
  const k=Math.max(.6,Math.min(1.3,W/750,H/650)),y=H-12,sway=Math.sin(t*1.6);
  g.save();g.translate(Math.max(62*k,W*.09),y);g.scale(k,k);
  limb('#1b1410',13,[[-20,0],[-12,-28],[-22,-50]]);limb('#1b1410',13,[[18,0],[20,-32],[-12,-48]]);
  shape(g,'#8a6a43',[[-42,-42],[4,-40],[14,-92],[-14,-100]]);disc(g,4,-112,13,'#d9a57c');
  box(g,-19,-124,47,6,'#4a3420');shape(g,'#4a3420',[[-8,-122],[-4,-142],[18,-142],[22,-122]]);
  const gx=52+sway*16,gy=-50+Math.cos(t*3.2)*5;
  limb('#8a6a43',10,[[4,-84],[30,-62],[gx-12,gy+10]]);limb('#e8c97a',4,[[gx-12,gy+10],[gx-5,gy+4]]);
  glow(g,gx+4,gy-4,30,'#bfeaff66');limb('#e8c97a',4,Array.from({length:17},(_,i)=>[gx+6+14*Math.cos(i/8*Math.PI),gy-6+14*Math.sin(i/8*Math.PI)]));
  for(let i=0;i<3;i++){g.globalAlpha=.35+.35*Math.max(0,Math.sin(t*2-i));disc(g,48+i*20,-4+(i%2)*6,4,'#e8c97a')}
  g.globalAlpha=1;g.restore();
  const press=Math.max(0,Math.sin(t*5))*6;
  g.save();g.translate(W*.5,y);g.scale(k,k);
  glow(g,0,-30,75,'#5dff9b22');
  limb('#2c3b55',13,[[-62,-6],[-30,-9]]);limb('#3d5578',20,[[-30,-11],[14,-13]]);disc(g,28,-13,11,'#d9a57c');
  limb('#20283a',13,[[55,0],[30,-4],[42,-32]]);shape(g,'#eef1f6',[[28,-28],[56,-28],[42,-80+press*.5],[18,-74+press*.5]]);
  disc(g,24,-92+press*.6,13,'#d9a57c');box(g,11,-106+press*.6,26,8,'#eef1f6');box(g,22,-106+press*.6,4,8,'#d12a42');box(g,19,-104+press*.6,10,4,'#d12a42');
  limb('#eef1f6',9,[[28,-68+press*.5],[10,-48+press],[2,-24+press]]);
  box(g,66,-28,36,28,'#eef1f6');box(g,80,-24,8,20,'#d12a42');box(g,74,-18,20,8,'#d12a42');
  for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;g.globalAlpha=1-q;const x=-28+i*22,u=-55-q*60;box(g,x,u,12,4,'#5dff9b');box(g,x+4,u-4,4,12,'#5dff9b')}
  g.globalAlpha=1;g.restore();
}
function frame(ms){
  if(document.body.classList.contains('cam')&&!document.body.classList.contains('ended'))return requestAnimationFrame(frame);
  if(ms/1000-prev<.031)return requestAnimationFrame(frame);
  const t=ms/1000,dt=Math.min(.05,t-prev);prev=t;
  g.drawImage(still,0,0,W,H);
  const drift=(t*7)%W;g.drawImage(clouds,drift,0,W,H);g.drawImage(clouds,drift-W,0,W,H);
  glints.forEach(([x,y,w,col,p])=>{g.globalAlpha=.16+.16*Math.sin(t*2+p+y);box(g,x-w/2+Math.sin(t*1.5+y*.2)*3,y,w,2,col)});g.globalAlpha=1;
  lit.forEach(([x,y,col,p])=>{if(Math.sin(t*.5+p*3)>.6)box(g,x,y,8,13,col)});
  for(let i=0;i<3;i++)glow(g,W*(.5+.6*Math.sin(t*.07+i*2.1)),H*(.8+i*.06),Math.max(160,W*.25),'#8d90b81c');
  g.strokeStyle='#b9c6ff40';g.lineWidth=1;g.beginPath();
  rain.forEach(r=>{r[1]+=r[2]*dt;r[0]-=r[2]*dt*.15;if(r[1]>H){r[1]=-20;r[0]=Math.random()*(W+100)}g.moveTo(r[0],r[1]);g.lineTo(r[0]-2.5,r[1]+16)});
  g.stroke();boy(t);boss();people(t);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Shrinks a screen that is too tall or wide, so nothing ever scrolls
const over=()=>app.scrollHeight>app.clientHeight+1||app.scrollWidth>app.clientWidth+1;
function fit(){
  const m=app.parentElement;app.style.zoom=1;m.style.paddingBottom='';app.classList.add('measure');
  if(over())m.style.paddingBottom='.4rem';
  for(let z=.96;z>.35&&over();z-=.04)app.style.zoom=z;
  app.scrollTop=app.scrollLeft=0;app.classList.remove('measure');
}
new MutationObserver(fit).observe(app,{childList:true,subtree:true,characterData:true});
addEventListener('resize',fit);document.fonts.ready.then(fit);
// Cameras
const cams=el('div','',document.body);cams.id='cams';
const sid=Math.random().toString(36).slice(2),links={},tiles={};
let stream=null,outbox=[],asked=false,busy=false,tickAgain=false;
const startBtn=button('شغل الكاميرا',camOn,cams,'go big');
const tools=el('div','',document.body);tools.id='tools';
let camOff=false;
const camBtn=button('',async()=>{
  if(!stream){camOff=false;await camOn()}else camOff=!camOff;
  applyCam();
},tools);
button('تحديث',()=>location.reload(),tools);
function applyCam(){
  if(stream)stream.getVideoTracks().forEach(x=>x.enabled=!camOff);
  const on=!!stream&&!camOff;camBtn.textContent=on?'اطفي الكاميرا':'شغل الكاميرا';
  try{sessionStorage.setItem('cam',on?'1':'')}catch(e){}
}
camBtn.textContent='شغل الكاميرا';
async function camOn(){
  try{stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:60},aspectRatio:{ideal:16/9}},audio:false});startBtn.remove();applyCam()}
  catch(e){startBtn.textContent='الكاميرا مرفوضة، اسمح بها ثم اضغط هنا'}
}
function drop(id){if(links[id]){links[id].pc.close();delete links[id]}}
function link(id,theirs){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}),l=links[id]={pc,sid:theirs,at:Date.now()};
  pc.ontrack=e=>{const v=tiles[id]&&tiles[id].querySelector('video');if(v)v.srcObject=new MediaStream([e.track])};
  return l;
}
// wait until the network addresses are collected, then send one message
const ready=pc=>new Promise(done=>{if(pc.iceGatheringState==='complete')return done();pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()};setTimeout(done,2500)});
async function offer(id,theirs){
  const l=link(id,theirs);l.pc.addTransceiver('video',{direction:'sendrecv'});
  await l.pc.setLocalDescription(await l.pc.createOffer());await ready(l.pc);
  outbox.push({to:id,data:{sdp:l.pc.localDescription,for:theirs}});
}
async function mail(m){
  if(!stream||!m.data||m.data.for!==sid)return;
  if(m.data.sdp.type==='offer'){
    drop(m.from);const l=link(m.from,m.sid);await l.pc.setRemoteDescription(m.data.sdp);
    l.pc.getTransceivers()[0].direction='sendrecv';
    await l.pc.setLocalDescription(await l.pc.createAnswer());await ready(l.pc);
    outbox.push({to:m.from,data:{sdp:l.pc.localDescription,for:m.sid}});
  }else if(links[m.from]&&links[m.from].pc.signalingState==='have-local-offer')await links[m.from].pc.setRemoteDescription(m.data.sdp);
}
function showCams(on){
  if(document.body.classList.contains('cam')!==on){document.body.classList.toggle('cam',on);fit()}
  if(!on&&asked){Object.keys(links).forEach(drop);if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;asked=false;cams.prepend(startBtn);camOff=false;camBtn.textContent='شغل الكاميرا'}
}
const fakes={},fails={};
function fake(name){
  const c=document.createElement('canvas');c.width=320;c.height=180;const x=c.getContext('2d'),hue=[...name].reduce((a,ch)=>a+ch.charCodeAt(0)*47,0)%360;
  let n=0;x.scale(.5,.375);const draw=()=>{n+=.15;x.fillStyle='hsl('+hue+',45%,22%)';x.fillRect(0,0,640,480);x.fillStyle='hsl('+hue+',60%,65%)';const y=Math.sin(n)*8;
    x.beginPath();x.arc(320,200+y,80,0,7);x.fill();x.beginPath();x.ellipse(320,430+y,160,120,0,0,7);x.fill();
    x.fillStyle='#111';x.fillRect(290,185+y,14,n%6<.3?3:14);x.fillRect(338,185+y,14,n%6<.3?3:14)};
  draw();setInterval(draw,200);return c.captureStream(5);
}
function layout(){
  const all=Object.values(tiles),n=all.length;if(!n)return;
  const boss=all.some(d=>d.classList.contains('boss'))?1:0,m=n-boss;
  const W=cams.clientWidth-12,H=cams.clientHeight-62-boss*36-(document.body.classList.contains('voting')?52:0);let cols=1,w=0;
  for(let c=1;c<=Math.max(1,m);c++){const rows=Math.ceil(m/c)+boss,t=Math.min((W-(c-1)*6)/c,(H-rows*6)/rows*16/9);if(t>w){w=t;cols=c}}
  for(const d of all){const v=d.querySelector('video'),ratio=v.videoWidth?v.videoWidth/v.videoHeight:16/9,h=w*9/16,tw=Math.min(w,h*ratio);d.style.width=Math.floor(tw)+'px';d.style.height=Math.floor(tw/ratio)+'px'}
}
addEventListener('resize',()=>setTimeout(layout,0));
async function camTick(){
  if(!room||!token)return;if(busy){tickAgain=true;return}busy=true;
  try{
    const send=outbox.splice(0,3);
    const r=await (await fetch('/api/rtc',{method:'POST',body:JSON.stringify({room,token,sid:stream?sid:null,send})})).json();
    showCams(!!r.on);
    if(r.on){
      // after a refresh the camera comes back by itself
      if(!asked){let was='';try{was=sessionStorage.getItem('cam')}catch(e){}if(was&&!stream)camOn()}
      asked=true;
      for(const id in tiles)if(!r.peers.some(p=>p.id===id)){tiles[id].remove();delete tiles[id];drop(id)}
      // pick the number of columns that gives the biggest wide pictures
      
      for(const p of r.peers){
        const self=p.id===r.me;
        let d=tiles[p.id];
        if(!d){d=tiles[p.id]=el('div','',cams,'vid'+(self?' me':''));const v=el('video','',d);v.autoplay=v.muted=v.playsInline=true;el('b',p.name,d);d.dataset.n=p.name}
        if(d.dataset.n!==p.name){d.dataset.n=p.name;d.querySelector(':scope>b').firstChild.data=p.name}
        d.classList.toggle('dead',p.dead);d.classList.toggle('boss',p.boss);
        let mu=d.querySelector('.muted');if(p.quiet&&!mu){mu=el('div','',d,'muted');el('i','🔇',mu);el('span','ساكت',mu)}else if(!p.quiet&&mu)mu.remove();
        const top=Math.max(0,...r.peers.map(x=>x.votes||0));d.classList.toggle('lead',top>0&&p.votes===top);
        const tag=d.querySelector('.hostbar');if(p.boss&&!tag)el('span','المدير',d,'hostbar');else if(!p.boss&&tag)tag.remove();
        const bar=d.querySelector(':scope>b');
        const rl=bar.querySelector('.rl')||el('span','',bar,'rl');rl.hidden=!p.role;
        if(rl.dataset.role!==(p.role||'')){rl.dataset.role=p.role||'';rl.textContent=p.role?NAMES[p.role]:'';rl.style.background=p.role?{mafia:'#c0102a',doctor:'#12764f',detective:'#1c55b0',boy:'#a85410',civilian:'#6f5c30'}[p.role]:''}
        const vb=bar.querySelector('button')||button('صوت',null,bar);
        vb.onclick=e=>{e.stopPropagation();if(!p.pull){vb.classList.toggle('on');vb.textContent=vb.classList.contains('on')?'صوتك':'صوت'}return (p.pull?api('pick',{kind:'drag',id:p.id}):api('suspect',{id:p.id})).then(camTick)};
        d.classList.toggle('target',p.target);d.classList.toggle('prey',p.pull);
        if(p.pull&&!d.querySelector('.scope'))el('div','',d,'scope');
        if(p.target&&!d.querySelector('.bind')){const x=el('div','',d,'bind');el('i','',x);el('i','',x);el('span','سيذهب معك',x,'doom');beat([0,.25,.5])}
        for(const [sel,on] of [['.scope',p.pull],['.bind',p.target]]){const x=d.querySelector(sel);if(x&&!on)x.remove()}
        d.onclick=p.pull?()=>api('pick',{kind:'drag',id:p.id}).then(camTick):null;
        vb.hidden=!p.can&&!p.pull;vb.classList.toggle('on',p.pull?p.target:p.mine);vb.textContent=p.pull?(p.target?'المسحوب':'اسحب'):p.mine?'صوتك':'صوت';
        const num=d.querySelector('.count')||el('span','',d,'count');num.hidden=p.votes===null;num.textContent=p.votes;d.classList.toggle('night',!self&&!p.see);
        if(p.bot){const v=d.querySelector('video');if(!v.srcObject)v.srcObject=fakes[p.id]||(fakes[p.id]=fake(p.name));continue}
        if(self){const v=d.querySelector('video');if(v.srcObject!==stream)v.srcObject=stream;continue}
        let l=links[p.id];
        if(l&&(l.sid!==p.sid||l.pc.connectionState==='failed'||(l.pc.connectionState!=='connected'&&Date.now()-l.at>30000))){if(l.sid===p.sid)fails[p.id]=(fails[p.id]||0)+1;drop(p.id);l=null}
        if(!l&&stream&&p.sid&&r.me<p.id)offer(p.id,p.sid);
        const on=links[p.id]&&links[p.id].pc.connectionState==='connected';if(on)fails[p.id]=0;
        const why=on||!p.see?'':!p.sid?'الكاميرا مطفية':!stream?'شغل كاميرتك حتى تشوفه':fails[p.id]?'تعذر الاتصال':'جاري الاتصال';
        const st=d.querySelector('.stat')||el('span','',d,'stat');if(st.dataset.w!==why){st.dataset.w=why;st.textContent=why}st.hidden=!why;
        // nothing is sent to someone who is not allowed to see
        if(links[p.id]){const t=links[p.id].pc.getTransceivers()[0];const want=p.see&&stream?stream.getVideoTracks()[0]:null;if(t&&t.sender.track!==want)t.sender.replaceTrack(want);
          // share the upload speed between everyone who is watching
          if(t&&want&&links[p.id].pc.connectionState==='connected'&&!links[p.id].tuned){links[p.id].tuned=true;const q=t.sender.getParameters();if(q.encodings&&q.encodings[0]){const n=r.peers.filter(x=>!x.bot).length-1;q.degradationPreference='maintain-framerate';q.encodings[0].maxFramerate=60;q.encodings[0].scaleResolutionDownBy=1;q.encodings[0].maxBitrate=Math.min(2500000,10000000/Math.max(1,n));t.sender.setParameters(q).catch(()=>{})}}}
      }
      layout();
      r.mail.forEach(m=>mail(m).catch(e=>console.error(e)));
    }
  }catch(e){console.error(e)}
  busy=false;if(tickAgain){tickAgain=false;setTimeout(camTick,0)}
}
setInterval(camTick,1000);
['copy','cut','contextmenu','dragstart','selectstart'].forEach(n=>document.addEventListener(n,e=>{if(!e.target.closest||!e.target.closest('input,textarea'))e.preventDefault()}));
// the keyboard cannot press buttons behind an announcement either
document.addEventListener('keydown',e=>{if(document.querySelector('.splash,.reveal'))e.preventDefault()},true);
const peekBtn=button('شوف بطاقتي',()=>{
  if(!S||!S.role)return;
  const o=el('div','',document.body,'peek'),box=el('div','',o,'rin'),b=el('div','',box,'face back');
  secretFace(b,S.role);el('p','اضغط للاغلاق',o);o.onclick=()=>o.remove();
},document.body);peekBtn.id='peekbtn';peekBtn.hidden=true;
const pullbar=el('div','',document.body);pullbar.id='pull';pullbar.hidden=true;
let testOpen=false,botCount=6,scene='',S,tab='card',flipped=false,draft='',lastStep=null;
let dealt=0,shownRound=0;
// Ring and sparks that shoot out of the card when it turns, in the colour of the role
function burst(c,col){
  c.classList.add('burst');
  const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  const add=(cls,css,frames,ms)=>{const e=el('i','',document.body,cls);e.style.cssText='left:'+x+'px;top:'+y+'px;'+css;e.animate(frames,{duration:ms,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}).onfinish=()=>e.remove()};
  add('ring','border-color:'+col,[{scale:.3,opacity:1},{scale:9,opacity:0}],600);
  for(let i=0;i<36;i++){const a=i/36*6.28,d=120+Math.random()*180,k=i%3?col:'#fff';
    add('spk','background:'+k+';box-shadow:0 0 10px '+k,[{translate:'0 0',opacity:1},{translate:Math.cos(a)*d+'px '+Math.sin(a)*d+'px',opacity:0,scale:.3}],500+Math.random()*400)}
}
const ROLE_COLORS={mafia:'#ff2448',doctor:'#27d97c',detective:'#3d8bff',boy:'#ff9a2e',civilian:'#e8c97a'};
// Character drawings for the role cards
const svg=x=>'<svg viewBox="0 0 200 200" aria-hidden="true">'+x+'</svg>';
const c=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
const l=(d,k,w)=>'<path d="'+d+'" fill="none" stroke="'+k+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const head=c(100,82,33,'#e9b88f'),eyes=c(88,86,4,'#1b1030')+c(112,86,4,'#1b1030');
const ART={
  mafia:svg(c(100,100,96,'#5a0712')+p('M35 200Q40 125 100 118Q160 125 165 200Z','#0b0b10')+p('M82 120L100 165L118 120Z','#eee')+p('M95 125H105L110 165L100 178L90 165Z','#d0142c')+head+p('M67 70H133V88Q100 76 67 88Z','#00000066')+eyes+l('M86 101Q104 108 116 96','#5a1a10',4)+l('M119 80L126 108','#a8443a',3)+'<ellipse cx="100" cy="65" rx="62" ry="11" fill="#0b0b10"/>'+p('M66 62L73 22Q100 36 127 22L134 62Z','#0b0b10')+p('M68 50H132L134 62H66Z','#d0142c')+l('M112 103L140 112','#c58a4a',8)+c(142,113,4,'#ff7a1a')+l('M145 104Q136 90 147 78','#ffffff88',3)),
  doctor:svg(c(100,100,96,'#0f6b48')+p('M38 200Q42 125 100 118Q158 125 162 200Z','#f4f7fa')+p('M84 119L100 148L116 119Z','#5cc8c0')+head+eyes+l('M88 101Q100 110 112 101','#7a3a20',4)+p('M66 72Q68 40 100 40Q132 40 134 72Q100 56 66 72Z','#f4f7fa')+p('M95 42H105V49H112V59H105V66H95V59H88V49H95Z','#e0314f')+l('M76 122Q72 170 100 170Q128 170 124 122','#22313f',5)+c(100,171,10,'#c9d2dc')+c(100,171,4,'#22313f')),
  detective:svg(c(100,100,96,'#123a78')+p('M36 200Q40 124 100 118Q160 124 164 200Z','#a5834f')+l('M82 122L100 160L118 122','#5f4525',6)+head+eyes+l('M84 101Q100 93 116 101','#4a2a14',7)+p('M62 66Q66 24 100 24Q134 24 138 66Z','#6b4c28')+p('M50 68Q100 50 150 68Q100 82 50 68Z','#86632f')+l('M70 46H130','#3d2a14',7)+c(138,128,27,'#bfeaff99')+'<circle cx="138" cy="128" r="27" fill="none" stroke="#e8c97a" stroke-width="8"/>'+l('M157 148L178 176','#e8c97a',11)+c(129,119,6,'#fff')),
  boy:svg(c(100,100,96,'#b85a10')+p('M45 200Q50 128 100 122Q150 128 155 200Z','#2f8f6b')+head+eyes+c(78,97,5,'#e5786a')+c(122,97,5,'#e5786a')+l('M86 100Q100 115 116 98','#7a3a20',4)+p('M66 68Q70 34 104 36Q134 40 134 68Z','#d12a42')+l('M70 66L34 72','#d12a42',11)+c(102,36,5,'#fff')+l('M152 195V158L138 132M152 158L170 134','#6b3f1d',9)+l('M138 132Q154 146 170 134','#222',4)),
  civilian:svg(c(100,100,96,'#8a7440')+p('M18 112V70L38 52L58 70V112Z','#3a2e18')+p('M142 112V60L162 42L182 60V112Z','#3a2e18')+c(38,84,6,'#ffd66b')+c(162,76,6,'#ffd66b')+p('M42 200Q46 126 100 120Q154 126 158 200Z','#d9c79a')+l('M100 124V195','#8a6a43',4)+head+eyes+l('M88 101Q100 109 112 101','#7a3a20',4)+p('M66 76Q62 42 100 44Q138 42 134 76Q122 56 100 60Q78 56 66 76Z','#4a2e18'))
};
const TAG={mafia:'القتل في الظلام',doctor:'انقذ الارواح',detective:'اكشف الحقيقة',boy:'اذا خرجت، تسحب معك',civilian:'ابحث عن المافيا'};
function face(back,role){
  back.classList.add('r-'+role);
  el('span','',back,'art').innerHTML=ART[role];
  if(role==='civilian'){const t=el('div','',back,'town');
    for(let i=0;i<9;i++){const x=el('i','',t);x.style.cssText='left:'+(6+i*11)%92+'%;animation-delay:-'+(i*.7)+'s;animation-duration:'+(4+i%3)+'s'}}
  el('b',NAMES[role],back,'role');el('span',TAG[role],back,'tag');
}
const LINES={
  mafia:'M50 78H150M66 78L74 40Q100 54 126 40L134 78M70 96Q70 140 100 140T130 96M84 150L100 176L116 150M100 158V190',
  doctor:'M84 40H116V72H148V104H116V136H84V104H52V72H84ZM70 150Q70 186 108 182Q140 178 140 154M140 154a8 8 0 1 0 .1 0',
  detective:'M86 38a50 50 0 1 0 .1 0M122 124L166 172M62 82Q66 62 86 58',
  boy:'M56 92Q58 44 104 46Q146 48 146 92ZM56 92L26 98M72 110Q76 152 104 152T136 110M102 46V36',
  civilian:'M100 42a32 32 0 1 0 .1 0M42 176Q46 118 100 116Q154 118 158 176Z'
};
function secretFace(back,role){
  back.classList.add('secret');
  el('span','',back,'art').innerHTML='<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="orbit" cx="100" cy="105" r="94"/><path class="ink" pathLength="100" d="'+LINES[role]+'"/></svg>';
  el('b',NAMES[role],back,'role');
}
function card(s){
  try{if(Number(localStorage.getItem('f-'+room))===s.game)flipped=true}catch(e){}
  const c=button('',()=>{if(flipped)return;flipped=true;c.classList.add('open');try{localStorage.setItem('f-'+room,s.game)}catch(e){}fill();c.classList.add('spinning');const spin=c.querySelector('.flip').animate([{transform:'rotateY(0deg)'},{transform:'rotateY(1260deg)'}],{duration:900,easing:'cubic-bezier(.3,.6,.25,1)'});
    spin.onfinish=()=>{c.classList.remove('spinning');burst(c,'#3d5a66')};if(navigator.vibrate)navigator.vibrate(30)},app);
  c.id='card';if(flipped)c.className='open still';
  // the card stays in its place
  c.style.animation='none';
  const flip=el('span','',c,'flip'),front=el('span','',flip,'face');
  el('span','🌙',front,'icon');el('span','اضغط لقلب البطاقة',front);
  const back=el('span','',flip,'face back');
  function fill(){if(!flipped){setTimeout(()=>{if(!flipped)back.textContent=''},600);return}
    back.textContent='';secretFace(back,s.role);
    el('span',s.team.length?'المافيا معك: '+s.team.join('، '):TAG[s.role],back,'tag')}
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
  const other={kill:'silence',silence:'kill'}[kind];
  s.targets.forEach(p=>{button(p.name+(p.mate?' ('+NAMES[s.role]+')':''),()=>call('pick',{kind,id:p.id}),list,s.picks[kind]===p.id?'sel':'').disabled=!!other&&s.picks[other]===p.id});
}
let voteSel=null;
// Night graveyard: chains pull in from the corners and a figure drags another one away
function dragScene(d){
  const chain=(a)=>'<path class="link" d="'+a+'"/>';
  const hand=(x,k)=>'<g transform="translate('+x+' 700) scale('+k+')"><g class="reach"><path d="M-18 40L-14-50-38-95Q-44-108-32-102L-12-80-20-135Q-20-148-10-136L0-92 6-148Q12-160 18-146L12-90 34-134Q44-142 42-128L22-72 44-92Q56-96 48-82L18-40 20 40Z"/></g></g>';
  const tomb=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')" fill="#150605"><path d="M-40 60V-20Q-40-65 0-65Q40-65 40-20V60Z"/><path d="M-7-40H7V-24H22V-10H7V30H-7V-10H-22V-24H-7Z" fill="#3a140c"/></g>';
  el('div','',d,'dragbg').innerHTML='<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">'+
    '<circle cx="600" cy="300" r="250" fill="#ff7a1a" opacity=".22"/><circle cx="600" cy="300" r="170" fill="#ffb44a" opacity=".2"/>'+
    chain('M-40-40L440 270')+chain('M1240-40L760 270')+chain('M-40 560L430 380')+chain('M1240 560L770 380')+
    '<path d="M0 610Q300 560 600 610T1200 600V700H0Z" fill="#0a0202"/>'+tomb(110,575,1.2)+tomb(280,590,.8)+tomb(930,585,.9)+tomb(1100,570,1.3)+
    hand(200,.9)+hand(360,.6)+hand(850,.7)+hand(1020,1)+
    '<g class="puller"><g fill="#000" stroke="#000" stroke-linecap="round" stroke-width="16"><circle cx="0" cy="545" r="22"/><path d="M-5 565L-22 620M-22 620L-45 660M-22 620L5 660M-5 578L45 610"/><path d="M45 610L120 635" stroke="#cfd6e4" stroke-width="6" stroke-dasharray="4 10"/><path d="M125 637L200 655M200 655L250 648M135 640L150 605M160 646L190 625"/><circle cx="270" cy="646" r="19"/></g></g></svg>';
}
const WAKE={mafia:'اختاروا ضحيتكم',doctor:'من ستنقذ الليلة؟',detective:'من تشك فيه؟'};
function wake(role){
  document.querySelectorAll('.splash').forEach(x=>x.remove());
  const d=el('div','',document.body,'splash wake w-'+role),bg=el('div','',d,'wbg');
  if(role==='doctor'){
    bg.innerHTML='<svg viewBox="0 0 1200 300" preserveAspectRatio="none"><path class="ecg" pathLength="100" d="M0 150H250L280 150 310 60 345 250 380 110 405 150H700L730 150 760 40 795 260 830 120 855 150H1200"/></svg>';
    for(let i=0;i<16;i++){const c=el('i','+',bg,'plus');c.style.cssText='left:'+Math.random()*96+'%;animation-delay:'+Math.random()*1.5+'s;font-size:'+(2+Math.random()*3)+'rem'}
  }else if(role==='mafia'){
    el('div','',bg,'skyline');
    for(let i=0;i<7;i++){const c=el('i','',bg,'eyes');c.style.cssText='left:'+(4+Math.random()*88)+'%;top:'+(8+Math.random()*75)+'%;animation-delay:'+(.4+Math.random()*1.6)+'s'}
  }else{
    el('div','',bg,'beam');
    for(let i=0;i<10;i++){const c=el('i','',bg,'step');c.style.cssText='left:'+(4+i*9.5)+'%;bottom:'+(8+(i%2)*6)+'%;animation-delay:'+(i*.2)+'s'}
  }
  el('div','',d,'hero').innerHTML=ART[role];
  el('div',NAMES[role]+' اصحى',d,'wtitle');el('div',WAKE[role],d,'wsub');
  const notes={mafia:[[98,0],[93,.45],[73,.9]],doctor:[[880,0],[880,.6],[880,1.2],[1320,1.8]],detective:[[392,0],[466,.25],[554,.5],[740,.9]]}[role];
  if(ac&&!muted&&ac.state==='running')notes.forEach(n=>note(n[0],ac.currentTime+n[1],role==='mafia'?1.4:.5,role==='mafia'?.4:.12));
  setTimeout(()=>d.remove(),4000);
}
function beat(times){times.forEach(t=>ac&&!muted&&ac.state==='running'&&note(70,ac.currentTime+t,.35,.5))}
function person(i){
  const shirt=['#c9a46a','#8d6e8f','#5f8a8b','#b5705a','#7d8a5a'][i%5];
  return '<svg viewBox="0 0 80 130"><g stroke="'+shirt+'" stroke-width="10" stroke-linecap="round"><path d="M24 72L8 34M56 72L72 34"/></g><circle cx="8" cy="30" r="7" fill="#e9b88f"/><circle cx="72" cy="30" r="7" fill="#e9b88f"/><path d="M20 130V82Q20 62 40 62Q60 62 60 82V130Z" fill="'+shirt+'"/><circle cx="40" cy="44" r="18" fill="#e9b88f"/><path d="M22 40Q24 20 40 22Q58 20 58 40Q48 30 40 33Q30 30 22 40Z" fill="#3b2312"/><path d="M29 45Q33 38 37 45M43 45Q47 38 51 45" fill="none" stroke="#1b1030" stroke-width="2.5" stroke-linecap="round"/><path d="M28 48H52Q50 64 40 64T28 48Z" fill="#5a0f14"/><path d="M30 48H50L48 52H32Z" fill="#fff"/></svg>';
}
const CRY=svg(c(100,100,96,'#4a0710')+p('M35 200Q40 125 100 118Q160 125 165 200Z','#0b0b10')+p('M82 120L100 165L118 120Z','#eee')+p('M95 125H105L112 160L104 176L92 158Z','#d0142c')+head+
  l('M76 76L94 84M124 76L106 84','#2a1208',5)+l('M80 90q8-7 16 0M104 90q8-7 16 0','#1b1030',4)+'<ellipse cx="100" cy="106" rx="11" ry="8" fill="#5a0f14"/>'+
  '<g transform="rotate(-14 62 52)"><ellipse cx="78" cy="56" rx="54" ry="10" fill="#0b0b10"/>'+p('M50 54L56 18Q80 30 102 18L108 54Z','#0b0b10')+p('M52 42H106L107 52H51Z','#d0142c')+'</g>'+
  [86,114].map((x,i)=>'<path class="tear" style="animation-delay:'+(i*.35)+'s" d="M'+x+' 94q-7 11 0 14q7-3 0-14Z" fill="#7fd0ff"/><path class="tear" style="animation-delay:'+(i*.35+.6)+'s" d="M'+x+' 94q-7 11 0 14q7-3 0-14Z" fill="#7fd0ff"/>').join(''));
function laughSound(){
  if(!ac||muted||ac.state!=='running')return;const t=ac.currentTime;
  for(let r=0;r<4;r++)[520,470,430,390].forEach((f,i)=>note(f+r*25,t+1.6+r*1.1+i*.14,.13,.16));
  [233,220,207,175].forEach((f,i)=>note(f,t+.3+i*.4,i===3?1.2:.4,.3));
}
function arrest(d,card){
  el('div','',d,'crim');el('div','',d,'lamp');
  card.querySelector('.back .art').innerHTML=CRY;
  for(const side of ['l','r']){const g=el('div','',d,'laughers '+side);
    for(let i=0;i<3;i++){const x=el('i','',g);x.innerHTML=person(i+(side==='r'?2:0));x.style.animationDelay='-'+(i*.17).toFixed(2)+'s'}}
  for(let i=0;i<12;i++){const h=el('span','ههههه',d,'haha');h.style.cssText='left:'+(i%2?2+Math.random()*24:70+Math.random()*24)+'%;animation-delay:'+(1+i*.35)+'s;font-size:'+(1.2+Math.random()*1.6)+'rem'}
  laughSound();
  // chains wrap the card, then the stamp
  setTimeout(()=>{if(!d.isConnected)return;const x=el('div','',card,'bind');el('i','',x);el('i','',x);d.classList.add('clang');
    [180,120].forEach(f=>ac&&!muted&&note(f,ac.currentTime,.6,.7));if(navigator.vibrate)navigator.vibrate([120,50,220])},1100);
  setTimeout(()=>{if(!d.isConnected)return;el('div','تم القبض عليه',d,'busted')},2300);
}
const outTime=o=>o.role==='mafia'?12000:9000;
function reveal(o){
  document.querySelectorAll('.reveal').forEach(x=>x.remove());
  const d=el('div','',document.body,'reveal');
  const caught=o.role==='mafia',isBoy=o.role==='boy';
  el('h2',o.name+(o.dragged?' انسحب مع الولد':' خرج من اللعبة'),d);
  const ask=el('div','من هو؟',d,'stamp ask');
  const c=el('div','',d,'rcard'),f=el('div','',c,'rin');
  el('div','؟',f,'face');const back=el('div','',f,'face back');
  face(back,o.role);
  if(o.dragged)dragScene(d);
  beat([.3,.55,1.2,1.45,2,2.2,2.7,2.85,3.2,3.35]);
  setTimeout(()=>{if(!d.isConnected)return;
    d.classList.add(caught?'win':isBoy?'boyout':'lose');ask.className='stamp now';
    ask.textContent=caught?'مسكنا المافيا!':isBoy?'طلع الولد!':'غلط! مو مافيا';
    if(isBoy)dragScene(d);
    for(let i=0;i<0;i++){const p=el('i','',d);p.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()*.8+'s;background:'+['#35ff9a','#ffd54a','#fff'][i%3]}
    const fx=(cls,css,frames,opt)=>{const e=el('i','',d,cls);e.style.cssText=css;e.animate(frames,Object.assign({fill:'both',easing:'cubic-bezier(.1,.7,.3,1)'},opt))};
    if(caught){
      arrest(d,c);
    }else if(isBoy){
      for(let i=0;i<3;i++)fx('wave','border-color:#ff9a2e',[{transform:'scale(.2)',opacity:1},{transform:'scale(14)',opacity:0}],{duration:900,delay:i*200});
      [392,523,392,659].forEach((f,i)=>ac&&!muted&&note(f,ac.currentTime+i*.15,.8,.15));
      // the boy throws his chain
      setTimeout(()=>{if(!d.isConnected)return;el('div','اسحب واحد معك!',d,'stamp now grab');beat([0,.2,.4])},1700);
    }else{
      fx('flash','',[{opacity:.9},{opacity:0}],{duration:500});
      const cr=el('div','',d,'cracks');let paths='';
      for(let i=0;i<14;i++){const a=i/14*6.28+Math.random()*.3;let x=600,y=400,q='M600 400';for(let k=1;k<6;k++){x+=Math.cos(a+(Math.random()-.5)*.7)*140;y+=Math.sin(a+(Math.random()-.5)*.7)*140;q+='L'+(x|0)+' '+(y|0)}paths+='<path pathLength="100" d="'+q+'"/>'}
      cr.innerHTML='<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">'+paths+'</svg>';
      for(let i=0;i<26;i++)fx('shard','left:'+Math.random()*100+'%;width:'+(14+Math.random()*34)+'px;height:'+(18+Math.random()*44)+'px',[{transform:'translateY(-20vh) rotate(0)',opacity:1},{transform:'translateY(120vh) rotate('+(Math.random()*900-450)+'deg)',opacity:.7}],{duration:1600+Math.random()*1600,delay:Math.random()*700,easing:'ease-in'});
      for(const x of ['4%','auto']){const m=el('div','',d,'laugh');if(x==='auto')m.style.right='4%';else m.style.left=x;m.innerHTML=ART.mafia}
      el('div','المافيا تضحك عليكم',d,'taunt');
      wrongSound();
      if(navigator.vibrate)navigator.vibrate([200,80,200]);
    }
  },4300);
  setTimeout(()=>d.remove(),outTime(o));
}
function spy(x){
  document.querySelectorAll('.reveal').forEach(e=>e.remove());
  const d=el('div','',document.body,'reveal spy');
  el('h2','ملف سري',d);el('div',x.name,d,'stamp ask');
  const c=el('div','',d,'rcard'),f=el('div','',c,'rin');
  el('div','؟',f,'face');face(el('div','',f,'face back'),x.role);
  el('div','',c,'lens');el('div','',c,'scan');
  [0,.5,1,1.5,2,2.5].forEach((t,i)=>ac&&!muted&&ac.state==='running'&&note(500+i*90,ac.currentTime+t,.25,.12));
  setTimeout(()=>{if(!d.isConnected)return;d.classList.add('found',x.role==='mafia'?'bad':'good');
    el('div','تم كشف الهوية',d,'seal');[660,880,1100].forEach((f,i)=>ac&&!muted&&note(f,ac.currentTime+i*.1,1,.14));if(navigator.vibrate)navigator.vibrate(120)},4100);
  setTimeout(()=>d.remove(),8500);
}
const TAUNTS=['فكر بجولة ثانية','ابلع يا غبي','كنت مفكر في ليلة جديدة؟','المافيا بتسلم عليك','روح نام احسن لك','حتى البوت اشطر منك'];
const DON=svg('<g class="chew"><path d="M62 80Q30 6 48 4Q72 14 88 66ZM138 80Q170 6 152 4Q128 14 112 66Z" fill="#8d8d99"/><ellipse cx="100" cy="105" rx="52" ry="62" fill="#a4a4b0"/><ellipse cx="100" cy="148" rx="44" ry="34" fill="#e6ddd2"/>'+c(80,88,13,'#fff')+c(120,88,13,'#fff')+c(84,91,6,'#111')+c(116,91,6,'#111')+c(84,140,5,'#4a3a35')+c(116,140,5,'#4a3a35')+p('M76 160Q100 178 124 160Z','#5a0f14')+p('M88 162H99V174H88ZM101 162H112V174H101Z','#fff')+'</g>');
const BOSS=svg(c(100,100,98,'#6d0716')+p('M25 200Q35 130 100 124Q165 130 175 200Z','#0b0b10')+p('M80 126L100 180L120 126Z','#eee')+p('M94 132H106L112 176L100 190L88 176Z','#d0142c')+c(100,88,46,'#e9b88f')+
  '<g class="jaw">'+p('M70 100Q100 108 130 100Q124 142 100 142Q76 142 70 100Z','#3d060c')+p('M73 102Q100 110 127 102L125 112Q100 118 75 112Z','#fff')+p('M84 134Q100 122 116 134Q100 144 84 134Z','#ff5d73')+'</g>'+
  '<g class="shades">'+p('M58 68H96V80Q90 94 76 92Q62 90 58 68ZM104 68H142Q138 90 124 92Q110 94 104 80Z','#05050a')+l('M58 68H142','#05050a',7)+l('M66 73L76 84M112 73L122 84','#ffffffaa',3)+'</g>'+
  '<ellipse cx="100" cy="50" rx="78" ry="12" fill="#0b0b10"/>'+p('M58 48L68 6Q100 22 132 6L142 48Z','#0b0b10')+p('M62 36H138L140 47H60Z','#d0142c'));
function prank(names){
  document.querySelectorAll('.splash,.reveal,.peek,.prank').forEach(x=>x.remove());
  const d=el('div','',document.body,'prank');
  el('div','',d,'halo');
  for(let i=0;i<34;i++){const x=el('i',['😂','🤣','💸','😜','🫵'][i%5],d,'rain');x.style.cssText='left:'+Math.random()*96+'%;font-size:'+(1.4+Math.random()*2.2)+'rem;animation-duration:'+(2+Math.random()*3)+'s;animation-delay:-'+Math.random()*4+'s'}
  el('div','المافيا عم تضحك عليكم',d,'ptop');
  el('div','',d,'pboss').innerHTML=BOSS;
  el('div','يا هبيلي يا حمار خسرت!',d,'pbig');el('div','ابلع يا حمار',d,'psecond');el('div',TAUNTS[0],d,'pmore');
  if(names.length){const row=el('div','',d,'pnames');names.forEach(n=>el('span',n,row))}
  el('div','',d,'donkey').innerHTML=DON;
  const laugh=()=>{if(!ac||muted||ac.state!=='running')return;const t=ac.currentTime;for(let i=0;i<9;i++)note(520-i*25,t+i*.14,.13,.3)};
  wrongSound();if(navigator.vibrate)navigator.vibrate([300,100,300,100,500]);
  let i=0;const big=d.querySelector('.pmore');
  const turn=setInterval(()=>{if(!d.isConnected)return clearInterval(turn);i=(i+1)%TAUNTS.length;
    big.textContent=TAUNTS[i];big.classList.remove('hit');void big.offsetWidth;big.classList.add('hit');laugh()},2200);
  // the close button runs away twice before it gives up
  let dodged=0;
  setTimeout(()=>{if(!d.isConnected)return;const b=button('خلص، سكرها',()=>{
    if(dodged<2){dodged++;b.textContent=dodged===1?'لا لا، مو هلق':'طيب اضغط كمان مرة';b.style.translate=(dodged===1?'30vw':'-30vw')+' -12vh';laugh();return}
    d.remove()},d,'pclose')},3500);
  setTimeout(()=>d.remove(),20000);
}
function summary(s){
  if(!s.report||!s.report.length)return;
  const box=el('div','',app,'sum');el('h2',s.done.length?'هذه الليلة':'الليلة الماضية',box);
  s.report.forEach(r=>{const row=el('div','',box,'srow '+r.kind);el('i',r.icon,row);el('span',r.label,row,'lbl');el('b',r.who,row);if(r.note)el('em',r.note,row)});
}
let freeAt=0;
function inTurn(show,length){return (...args)=>{const now=Date.now(),wait=Math.max(0,freeAt-now);freeAt=now+wait+length(args);if(wait)setTimeout(()=>show(...args),wait);else show(...args)}}
splash=inTurn(splash,()=>4000);wake=inTurn(wake,()=>4000);spy=inTurn(spy,()=>8500);prank=inTurn(prank,()=>20000);reveal=inTurn(reveal,a=>a[0].role==='mafia'?12000:9000);
function tabs(items){
  const bar=el('div','',app,'tabs');
  items.forEach(([k,label])=>button(label,()=>{tab=k;draft='';draw(S)},bar,tab===k?'on':''));
}
function picker(s){
  el('h2','اختر المدير للعبة الجديدة');
  const row=el('div','',app,'nights');
  let pick=(s.people.find(p=>p.me)||{}).id;
  s.people.forEach(p=>{const b=button(p.name+(p.me?' (انت)':''),()=>{pick=p.id;[...row.children].forEach(x=>x.className=x===b?'on':'')},row,p.me?'on':'')});
  button('العب مرة اخرى',()=>call('again',{id:pick}),app,'go big');
}
function endScreen(s){
  el('h2',s.winner,app,'new');
  const grid=el('div','',app,'endgrid'),wait=Math.max(0,endAt-Date.now())/1000;
  s.end.cards.forEach((x,i)=>{
    const m=el('div','',grid,'mini'+(x.dead?' out':'')),f=el('div','',m,'turner');
    f.style.animationDelay=(wait+.4+i*.25)+'s';f.onanimationend=()=>f.classList.add('done');
    if(shownEnd===s.game)f.classList.add('done');
    el('div','؟',f,'side');const b=el('div','',f,'side rear r-'+x.role);
    el('span','',b,'art').innerHTML=ART[x.role];el('b',x.name,b);el('span',NAMES[x.role]+(x.dead?' (خرج)':''),b);
  });
  setTimeout(()=>shownEnd=s.game,(wait+1.4+s.end.cards.length*.25)*1000);
  const nights={};
  s.end.log.forEach(t=>{const k=t.slice(0,t.indexOf(':'));(nights[k]=nights[k]||[]).push(t.slice(t.indexOf(':')+2))});
  const keys=Object.keys(nights);
  if(keys.length){
    const bar=el('div','',app,'nights'),box=el('div','',app,'report story');
    const show=k=>{nightTab=k;box.textContent='';nights[k].forEach(t=>el('p',t,box,'new'));[...bar.children].forEach(b=>b.className=b.dataset.k===k?'on':'')};
    keys.forEach(k=>{button(k,()=>show(k),bar).dataset.k=k});
    if(keys.length===1)bar.classList.add('single');
    show(nights[nightTab]?nightTab:keys[0]);
  }
  if(s.owner){picker(s);button('رجوع للوبي',()=>call('reset'))}
  else el('p','انتظر المدير');
}
let shownEnd=0,endAt=0,nightTab='';
function draw(s){
  if(s.winner&&S&&!S.winner)endAt=Date.now()+(s.out&&s.out.n!==(S.out&&S.out.n)?outTime(s.out):4200);
  if(S&&S.game!==s.game)document.querySelectorAll('.reveal').forEach(x=>x.remove());
  const key=[s.checked&&s.checked.n,s.fake&&s.fake.n,s.result,testOpen,s.started,s.night,s.step,s.news,s.voting,tab].join();
  app.className=key===scene?'':'scene';
  if(S&&key!==scene){
    if(s.role==='detective'&&s.checked&&s.checked.n!==(S.checked&&S.checked.n))spy(s.checked);
    if(s.step&&s.step!==S.step)wake(s.step);
    else if(s.fake&&s.fake.n!==(S.fake&&S.fake.n))wake(s.fake.role);
    else if(s.news&&s.news!==S.news)splash('☀️',s.news);
  }
  if(S&&s.started&&s.out&&s.out.n!==(S.out&&S.out.n))reveal(s.out);
  if(S&&s.winner&&!S.winner&&s.prank){
    // looks exactly like a new night, then the mafia takes over
    splash('🎴','الجولة '+s.night+' بدات');wake('mafia');
    prank(s.end.cards.filter(x=>!x.dead&&x.role!=='mafia').map(x=>x.name));endAt=freeAt;
  }else if(S&&s.winner&&!S.winner)setTimeout(()=>splash('🏆',s.winner),s.out?outTime(s.out):4200);
  if(s.started){
    if(!S||S.game!==s.game){
      let seenCard=0;try{seenCard=Number(localStorage.getItem('f-'+room))}catch(e){}
      flipped=seenCard===s.game;dealt=flipped?s.game:0;shownRound=S?0:s.night;
    }
    // a new round begins once voting and the boy's drag are over
    if(!s.voting&&!s.drag&&!s.winner&&s.night>shownRound){
      shownRound=s.night;const n=s.night,wait=n===1?0:S&&s.out&&s.out.n!==(S.out&&S.out.n)?outTime(s.out):4200;
      setTimeout(()=>splash('🎴','الجولة '+n+' بدات'),wait);
    }
  }
  const full=!!(s.started&&(s.voting||s.drag)&&!s.host&&!s.winner);
  pullbar.hidden=!(s.started&&s.drag&&!s.host);if(s.drag)pullbar.textContent=s.drag.mine?'اسحب واحد معك!':'الولد يختار من يسحب معه';
  if(document.body.classList.contains('voting')!==full){document.body.classList.toggle('voting',full);setTimeout(()=>{fit();dispatchEvent(new Event('resize'))},0)}
  if(S&&s.started&&s.skips>(S.skips||0))splash('🤝','لم يتم اختيار احد');
  if(document.body.classList.contains('ended')!==!!s.end){document.body.classList.toggle('ended',!!s.end);setTimeout(()=>{fit();dispatchEvent(new Event('resize'))},0)}
  peekBtn.hidden=!(s.started&&s.voting&&!s.host&&!s.winner&&s.role&&s.alive);
  if(peekBtn.hidden)document.querySelectorAll('.peek').forEach(x=>x.remove());
  scene=key;S=s;const typing=document.activeElement&&document.activeElement.id==='say';
  app.textContent='';
  if(s.owner){
    if(testOpen){testPanel(s);return}
    button('تجربة',()=>{testOpen=true;draw(S)});
  }
  if(s.started)document.querySelectorAll('.namebox').forEach(x=>x.remove());
  if(!s.started){flipped=false;dealt=0;tab='card';lastStep=null;lobby(s);return}
  if(s.step!==lastStep){lastStep=s.step;draft='';if(s.step&&(s.host||s.step===s.role))tab=s.step;else if(!s.host)tab='card'}
  el('p',s.name+(s.host?' (المدير)':'')+(s.mode==='cards'?'':'، الليلة '+s.night));
  if(s.news&&!(s.host&&s.report&&s.report.length))el('h2',s.news,app,'new');
  const name=id=>(s.all.find(p=>p.id===id)||{}).name||'—';
  if(s.end){endScreen(s);return}
  if(s.drag&&(s.host||s.drag.mine)){
    el('h2',s.host?'الولد يختار من يسحب معه':'اختر من تسحب معك');
    const list=el('div','',app,'list');
    s.drag.targets.forEach(p=>button(p.name,()=>{if(s.drag.mine)call('pick',{kind:'drag',id:p.id})},list,s.drag.pick===p.id?'sel':''));
    if(s.host)button(s.drag.pick?'تاكيد السحب':'تخطى',()=>call('dragOk'),app,'go big');
    else el('p','المدير سيؤكد اختيارك');
    return;
  }
  if(s.host&&s.mode==='cards'){
    const list=el('div','',app,'list');
    s.all.forEach(x=>el('div',x.name+' - '+NAMES[x.role],list,'tile'));
    if(s.owner)picker(s);
    button('انهاء اللعبة',()=>call('reset'));
    return;
  }
  if(s.host&&s.voting){
    summary(s);
    el('h2','وقت التصويت');
    const list=el('div','',app,'list');
    s.all.filter(x=>x.alive).forEach(x=>button(x.name+' - '+NAMES[x.role],()=>{voteSel=voteSel===x.id?null:x.id;draw(S)},list,voteSel===x.id?'sel':''));
    const v=s.all.find(x=>x.id===voteSel&&x.alive);
    button(v?'اخرج '+v.name:'اختر اسم لاخراجه',()=>{voteSel=null;call('vote',{id:v.id})},app,'go big').disabled=!v;
    if(!s.final)button('تخطي، لا احد يخرج',()=>{voteSel=null;call('skip')},app,'big');
    button('انهاء اللعبة',()=>call('reset'));
    return;
  }
  if(s.host){
    const r=s.step,p=s.picks;
    if(r){
      summary(s);
      el('h2','دور '+NAMES[r]);
      el('h2',r==='mafia'?'قتل: '+name(p.kill)+' | اسكات: '+name(p.silence):r==='doctor'?'انقاذ: '+name(p.save):'سؤال: '+name(p.check),app,'new');
      button('تاكيد',()=>call('confirm'),app,'go big');
      chat(r,s.chats[r]);
    }else{
      const next=['mafia','doctor','detective'].find(x=>!s.done.includes(x)&&s.all.some(p=>p.role===x));
      summary(s);
      const list=el('div','',app,'list');
      s.all.forEach(x=>el('div',x.name+' - '+NAMES[x.role]+(x.alive?'':' (ميت)')+(x.quiet?' (ساكت)':''),list,'tile'));
      if(s.winner){}else if(next&&!s.all.some(x=>x.role===next&&x.alive)){
        const box=el('div','',app,'gone');el('i','✕',box);el('h2',NAMES[next]+' خرج من اللعبة',box);
        button('التالي',()=>call('pass',{role:next}),app,'go big');
      }else if(next)button('صحي '+NAMES[next],()=>call('open',{role:next}),app,'go big');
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
  if(s.ghost){
    el('h2','انت الان شبح، شاهد بصمت');
    if(s.voting)el('p','وقت التصويت');
    const list=el('div','',app,'list');
    s.ghost.forEach(x=>el('div',x.name+' - '+NAMES[x.role]+(x.dead?' (خرج)':''),list,'tile'));
    return;
  }
  if(!s.alive)el('h2','خرجت من اللعبة');
  if(s.voting)el('h2','وقت التصويت');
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
// its own box, so the list can update behind it while you type
function rename(old){
  document.querySelectorAll('.namebox').forEach(x=>x.remove());
  const o=el('div','',document.body,'namebox'),box=el('div','',o);
  el('h2','غير اسمك',box);
  const i=el('input','',box);i.value=old;i.maxLength=20;
  const save=()=>api('rename',{name:i.value}).then(j=>{if(!j.error){saveName(i.value);o.remove();refresh()}else el('p',j.error,box)});
  i.onkeydown=e=>{if(e.key==='Enter')save()};
  button('حفظ',save,box);button('الغاء',()=>o.remove(),box);
  i.focus();i.select();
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
    const who=el('span',p.name+(p.host?' (المدير)':''),t);
    if(p.me){who.className='mine';el('em',' ✎',who);who.onclick=()=>rename(p.name)}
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
  el('p',total>need?'الادوار اكثر من اللاعبين ('+total+' / '+need+')':'الباقي يصير مواطن: '+(need-total));
  button('وزع الادوار',()=>call('start'),app,'go').disabled=total>need||need<1;
}
const asks=el('div','',document.body);asks.id='asks';
let asked0='';
function showAsks(list){
  const key=JSON.stringify(list);if(key===asked0)return;asked0=key;asks.textContent='';
  list.forEach(a=>{const row=el('div','',asks,'ask');el('b',a.name,row);el('span','يريد الرجوع لمقعده',row);
    button('وافق',()=>call('answer',{id:a.id,ok:true}),row,'yes');button('ارفض',()=>call('answer',{id:a.id,ok:false}),row)});
  if(list.length)hit();
}
async function refresh(){
  if(!token)return;
  if(refreshing){again=true;return}
  refreshing=true;
  try{
    const r=await fetch('/api/state?room='+room,{headers:{'x-token':token}});
    const s=await r.json();
    if(s.error){oldToken=token;token=null;last='';S=undefined;document.querySelectorAll('.namebox').forEach(x=>x.remove());if(s.gone){room='';history.replaceState(null,'','/')}msg.textContent=s.error;home();return}
    showAsks(s.requests||[]);
    if(s.pending){if(last!=='wait'){last='wait';app.textContent='';el('h2','انتظر موافقة المدير')}return}
    const text=JSON.stringify(s);
    if(text!==last){const typing=document.activeElement&&document.activeElement.id==='say';last=text;draw(s);const i=document.getElementById('say');if(typing&&i)i.focus()}
  }catch(e){msg.textContent='انقطع الاتصال، نحاول مرة اخرى'}
  finally{refreshing=false;if(again){again=false;setTimeout(refresh,0)}}
}
let refreshing=false,again=false;
// a tapped choice lights up before the server answers
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#app .list button');if(b&&!b.disabled){[...b.parentElement.children].forEach(x=>x.classList.remove('sel'));b.classList.add('sel')}},true);
// Language: the site is written in Arabic, English is swapped in on screen
const EN={'المافيا عم تضحك عليكم':'The mafia is laughing at you','يا هبيلي يا حمار خسرت!':'You silly donkey, you lost!','ابلع يا حمار':'Swallow that, donkey','فكر بجولة ثانية':'Try again next round','ابلع يا غبي':'Swallow that, genius','كنت مفكر في ليلة جديدة؟':'You thought there was another night?','المافيا بتسلم عليك':'The mafia says hi','روح نام احسن لك':'Just go to sleep','حتى البوت اشطر منك':'Even a bot is smarter than you','خلص، سكرها':'Enough, close it','لا لا، مو هلق':'No no, not yet','طيب اضغط كمان مرة':'Fine, tap once more','ههههه':'HAHAHA','اسماء استعملتها من قبل':'Names you used before','تم القبض عليه':'Arrested','غير اسمك':'Change your name','حفظ':'Save','الغاء':'Cancel','لا يمكن تغيير الاسم بعد بدء اللعبة':'You cannot change your name after the game starts','اختاروا ضحيتكم':'Choose your victim','من ستنقذ الليلة؟':'Who will you save tonight?','من تشك فيه؟':'Who do you suspect?','سيذهب معك':'Going with you','من هو؟':'Who is it?','طلع الولد!':'It is the boy!','اسحب واحد معك!':'Drag someone with you!','اسحب':'Drag','المسحوب':'Dragging','ملف سري':'Secret file','الكاميرا مطفية':'Camera is off','شغل كاميرتك حتى تشوفه':'Turn on your camera to see them','تعذر الاتصال':'Cannot connect','جاري الاتصال':'Connecting','هذه الليلة':'Tonight','الليلة الماضية':'Last night','رجع للحياة':'Revived','مات':'Died','المستهدف':'Targeted','ساكت':'Muted','الدكتور انقذ':'Doctor saved','المحقق سال عن':'Detective asked about','نفسه ✓':'himself ✓','نفسه ✗':'himself ✗','شخص اخر ✓':'someone else ✓','شخص اخر ✗':'someone else ✗','المافيا تضحك عليكم':'The mafia is laughing at you','شوف بطاقتي':'Peek at my card','اضغط للاغلاق':'Tap to close','تم كشف الهوية':'Identity revealed','كنت في اللعبة؟ اكتب نفس اسمك':'Were you in the game? Type the same name','ارجع لمقعدي':'Return to my seat','انتظر موافقة المدير':'Waiting for the host to approve','يريد الرجوع لمقعده':'wants to return to their seat','وافق':'Approve','ارفض':'Decline','لا يوجد لاعب بهذا الاسم':'No player with that name','؟':'?','ليلة المافيا':'Mafia Night','ادخل اسمك وانضم للعبة':'Enter your name and join','انشئ لعبة وارسل الرابط لاصحابك':'Create a game and send your friends the link','اسمك':'Your name','انضم':'Join','انشئ لعبة':'Create game',
'اطفي الكاميرا':'Camera off','شغل الكاميرا':'Camera on','تحديث':'Refresh','الكاميرا مرفوضة، اسمح بها ثم اضغط هنا':'Camera blocked. Allow it, then tap here','المدير':'Host','مدير':'Make host',
'مافيا':'Mafia','طبيب':'Doctor','محقق':'Detective','ولد':'Boy','مواطن':'Civilian','اضغط لقلب البطاقة':'Tap to flip your card','القتل في الظلام':'Kills in the dark','انقذ الارواح':'Save lives','اكشف الحقيقة':'Uncover the truth','اذا خرجت، تسحب معك':'If you go out, you drag someone','ابحث عن المافيا':'Find the mafia',
'رسالة':'Message','ارسل':'Send','تجربة':'Test','وضع التجربة':'Test mode','ضيف البوتات':'Add bots','امسح البوتات':'Remove bots','البوتات تختار لوحدها. اضغط على بوت لترى شاشته':'Bots choose by themselves. Tap a bot to see its screen','رجوع':'Back',
'انسخ رابط الدعوة':'Copy invite link','تم نسخ الرابط':'Link copied','احذف':'Remove','البطاقات فقط':'Cards only','اللعبة الكاملة':'Full game','نوع اللعبة: البطاقات فقط':'Game type: cards only','نوع اللعبة: كاملة':'Game type: full','انتظر المدير ليبدا اللعبة':'Waiting for the host to start','وزع الادوار':'Deal the roles',
'الولد يختار من يسحب معه':'The boy is choosing who to drag','اختر من تسحب معك':'Choose who to drag with you','تاكيد السحب':'Confirm drag','تخطى':'Skip','المدير سيؤكد اختيارك':'The host will confirm your choice','انهاء اللعبة':'End game','وقت التصويت':'Voting time','التصويت الاخير، لازم تختارون واحد':'Final vote: you must choose someone','اختر اسم لاخراجه':'Pick a name to vote out','تخطي، لا احد يخرج':'Skip, nobody goes out',
'تاكيد':'Confirm','نتيجة الليلة الماضية':'Last night','ملخص الليلة':'Night summary','التالي':'Next','اعلن النتيجة':'Announce result','بطاقتي':'My card','من تقتل؟':'Who do you kill?','من تسكت؟':'Who do you silence?','من تنقذ؟':'Who do you save?','عن من تسال؟':'Who do you check?','خرجت من اللعبة':'You are out','انتظر اللعبة القادمة':'Wait for the next game','انت الان شبح، شاهد بصمت':'You are a ghost now. Watch quietly',
'ماذا حدث':'What happened','انتظر المدير':'Waiting for the host','اختر المدير للعبة الجديدة':'Choose the host for the new game','العب مرة اخرى':'Play again','رجوع للوبي':'Back to lobby','لم يتم اختيار احد':'Nobody was chosen','مسكنا المافيا!':'We caught the mafia!','غلط! مو مافيا':'Wrong! Not mafia','صوت':'Vote','صوتك':'Voted','انقطع الاتصال، نحاول مرة اخرى':'Connection lost, retrying',
'المواطنين فازوا':'The civilians win','المافيا فازت':'The mafia wins','لم يقتل احد':'Nobody was killed','انقذت الشخص الصحيح':'You saved the right person','لم يكن هو المستهدف':'That was not the target','الدكتور انقذ الشخص الصح':'The doctor saved the right person','لم يخرج احد بالتصويت':'Nobody was voted out',
'غير مسموح':'Not allowed','لا يمكن قتل واسكات نفس الشخص':'You cannot kill and silence the same person','اخر مافيا لا يستطيع قتل نفسه':'The last mafia cannot kill himself','لا يمكنك انقاذ نفسك مرتين متتاليتين':'You cannot save yourself twice in a row','اكتب اسمك اولا':'Type your name first','الخادم ممتلئ':'The server is full','هذه الغرفة لم تعد موجودة':'This room no longer exists','الجولة بدات، انتظر حتى تنتهي':'A game is running, wait until it ends','الغرفة ممتلئة':'The room is full','الاسم مستخدم':'That name is taken','المدير فقط يستطيع ذلك':'Only the host can do that','صاحب اللعبة فقط':'Only the game owner','الادوار اكثر من عدد اللاعبين':'More roles than players','لم يتم الاختيار بعد':'No choice made yet','اكمل دور المافيا اولا':'Finish the mafia turn first','الجولة بدات':'A game is running','لم تعد في هذه الغرفة':'You are no longer in this room'};
const ROLE='(مافيا|طبيب|محقق|ولد|مواطن)';
// sentences that contain a name or a number; $1 is kept
const RULES=[['^يا (.*) يا حمار$','$1, you donkey'],['^(.*) انسحب مع الولد$','$1 was dragged out by the boy'],['^دور '+ROLE+'$','$1 turn'],['^صحي '+ROLE+'$','Wake $1'],['^'+ROLE+' اصحى$','$1, wake up'],['^'+ROLE+' خرج من اللعبة$','$1 is out'],['^(.*) خرج من اللعبة$','$1 is out'],
['^الجولة ([0-9]+) بدات$','Round $1 begins'],['^الليلة ([0-9]+)$','Night $1'],['^([0-9]+) بوت$','$1 bots'],['^اللاعبون [(]([0-9]+)[)] ?$','Players ($1)'],['^الادوار اكثر من اللاعبين','More roles than players'],['^الباقي يصير مواطن:','Civilians:'],['، الليلة ([0-9]+)$',', night $1'],
['^المافيا معك: ','Your mafia team: '],['^قتل: (.*) [|] اسكات: (.*)$','Kill: $1 | Silence: $2'],['^انقاذ: ','Save: '],['^سؤال: ','Check: '],['^اخرج ','Vote out '],['^انقتل ورجع للحياة: ','Killed but revived: '],['^مات: ','Died: '],['^الساكت مات: ','Silenced player died: '],['ساكت: ','Silenced: '],['^الدكتور ما انقذ الصح، اختار: ','Wrong save, the doctor chose: '],
['^المافيا [(](.*?)[)] قتلت ','Mafia ($1) killed '],['^المافيا [(](.*?)[)] استهدفت (.*?) والطبيب انقذه','Mafia ($1) targeted $2 and the doctor saved them'],['، واسكتت ',', and silenced '],['^التصويت اخرج ','Voted out: '],['^الولد سحب معه ','The boy dragged '],
[' [(]المدير[)]',' (Host)'],[' [(]ميت[)]',' (dead)'],[' [(]ساكت[)]',' (silenced)'],[' [(]خرج[)]',' (out)'],[' [(]انت[)]',' (you)'],[' [(]'+ROLE+'[)]',' ($1)'],['( - |: )'+ROLE,'$1$2'],['^المدير: ','Host: '],['بوت ([0-9]+)','Bot $1'],['، ',', ']];
const RX=RULES.map(x=>[new RegExp(x[0],'g'),x[1]]);
function toEn(t){
  const k=t.trim();if(EN[k])return EN[k];
  let o=k;for(const [r,v] of RX)o=o.replace(r,v);
  return o.replace(new RegExp(ROLE,'g'),(w,_,i,all)=>{const a=all[i-1],b=all[i+w.length];const edge=c=>!c||' ,():-'.includes(c);return edge(a)&&edge(b)&&o!==k?EN[w]:w});
}
let lang='ar';try{lang=localStorage.getItem('lang')==='en'?'en':'ar'}catch(e){}
const orig=new WeakMap();
function swap(node,key){
  const now=node[key];let m=orig.get(node);
  if(!m||m.shown!==now)m={ar:now};
  m.shown=lang==='en'&&/[؀-ۿ]/.test(m.ar)?toEn(m.ar):m.ar;
  orig.set(node,m);if(now!==m.shown)node[key]=m.shown;
}
function walk(n){
  if(n.nodeType===3){const p=n.parentElement;if(p&&!p.closest('#langs,script,style'))swap(n,'data');return}
  if(n.nodeType!==1||n.id==='langs')return;
  if(n.placeholder)swap(n,'placeholder');
  n.childNodes.forEach(walk);
}
const langs=el('div','',document.body);langs.id='langs';
[['ar','العربية'],['en','English']].forEach(([k,label])=>{button(label,()=>setLang(k),langs).dataset.lang=k});
function paint(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
  [...langs.children].forEach(b=>b.className=b.dataset.lang===lang?'on':'');
  walk(document.body);document.title=lang==='en'?'Mafia Night':'Mafia Night | ليلة المافيا';
}
// old words fade out, new words fade in
function setLang(k){
  if(k===lang)return;
  document.body.classList.add('fading');
  setTimeout(()=>{lang=k;try{localStorage.setItem('lang',k)}catch(e){}paint();fit();document.body.classList.remove('fading')},260);
}
new MutationObserver(list=>list.forEach(m=>m.type==='characterData'?walk(m.target):m.addedNodes.forEach(walk))).observe(document.body,{childList:true,subtree:true,characterData:true});
paint();
const dock=el('div','',document.body);dock.id='dock';
const panel=el('div','',dock);panel.id='panel';panel.append(langs,tools);
const arrow=button('▲',()=>setDock(panel.hidden),dock);arrow.id='arrow';
function setDock(open){panel.hidden=!open;arrow.textContent=open?'▼':'▲';try{localStorage.setItem('dock',open?'1':'')}catch(e){}}
let dockOpen='';try{dockOpen=localStorage.getItem('dock')}catch(e){}
setDock(!!dockOpen);
if(token)refresh();else home();
setInterval(()=>{if(!document.hidden)refresh()},800);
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
  if (host || me.id === room.owner) s.requests = (room.requests || []).map(x => ({ id: x.id, name: x.name }));
  if (!room.started) {
    s.players = room.players.map(p => ({ me: p.id === me.id, id: p.id, name: p.name, host: p.id === room.host, owner: p.id === room.owner }));
    if (host) s.counts = room.counts;
  } else {
    s.night = room.night; s.fake = room.fake; s.step = room.step; s.news = room.news; s.out = room.out; s.voting = room.voting; s.skips = room.skips || 0; s.game = room.game;
    s.winner = winner(room); if (s.owner) s.people = room.players.filter(p => !p.bot).map(p => ({ id: p.id, name: p.name, me: p.id === me.id }));
    s.prank = trapped(room);
    const cards = () => room.players.filter(p => p.role).map(p => ({ name: p.name, role: p.role, dead: !!p.dead }));
    if (s.winner) s.end = { cards: cards(), log: room.log };
    // players who are out watch as ghosts (a voted-out boy only after choosing)
    else if (!host && me.dead && room.mode !== 'cards' && !(room.drag && room.drag.by === me.id)) s.ghost = cards();
    if (room.drag) {
      s.drag = { mine: room.drag.by === me.id };
      if (host || s.drag.mine) {
        s.drag.pick = room.drag.pick;
        s.drag.targets = room.players.filter(p => p.role && !p.dead).map(p => ({ id: p.id, name: p.name }));
      }
    }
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
      if (me.role === 'detective' && room.seen) s.checked = room.seen;
      if (me.role === 'detective' && room.done.includes('detective')) {
        const t = find(room.picks.check);
        const seen = t && (t.role === 'mafia' ? 'mafia' : 'civilian');
        if (t) s.result = t.name + ': ' + (seen === 'mafia' ? 'مافيا' : 'مواطن');
      }
      if (me.role === 'doctor' && room.done.includes('doctor') && room.picks.save)
        s.result = room.picks.save === room.picks.kill ? 'انقذت الشخص الصحيح' : 'لم يكن هو المستهدف';
    }
  }
  return s;
}

// Day voting: the player is out and everyone sees the card. A voted-out boy drags one player with him
function throwOut(room, p, how) {
  room.log.push('الليلة ' + (room.night - 1) + ': ' + (how || 'التصويت اخرج ') + p.name);
  p.dead = true;
  const shown = p.role === 'mafia' || p.role === 'boy' ? p.role : 'civilian';
  room.out = { n: (room.out ? room.out.n : 0) + 1, name: p.name, role: shown, dragged: !!how };
}
function winner(room) {
  if (room.drag || room.mode === 'cards') return null;
  const all = room.players.filter(p => p.role), alive = all.filter(p => !p.dead);
  const mafia = alive.filter(p => p.role === 'mafia').length;
  if (!all.some(p => p.role === 'mafia')) return null;
  if (trapped(room)) return 'المافيا فازت';
  return !mafia ? 'المواطنين فازوا' : mafia >= alive.length - mafia ? 'المافيا فازت' : null;
}

// Three left, one mafia and no doctor: the mafia already won, and the screens play a prank
function trapped(room) {
  const all = room.players.filter(p => p.role), alive = all.filter(p => !p.dead);
  return room.mode !== 'cards' && !room.drag && all.length > alive.length && alive.length === 3 &&
    alive.filter(p => p.role === 'mafia').length === 1 && !alive.some(p => p.role === 'doctor');
}

// Cameras, full version only. The video goes directly between phones
function rtc(body, room, me) {
  // the voted-out boy only after choosing who goes with him
  const knows = me.id === room.host || (!!me.role && !!me.dead && !(room.drag && room.drag.by === me.id));
  if (!room.started || room.mode === 'cards') return { on: false };
  if (body.sid) { me.sid = String(body.sid).slice(0, 20); me.camAt = Date.now(); }
  for (const m of (Array.isArray(body.send) ? body.send.slice(0, 40) : [])) {
    const to = room.players.find(p => p.id === m.to);
    if (to && JSON.stringify(m).length < 20000) (to.inbox = to.inbox || []).push({ from: me.id, sid: me.sid, data: m.data });
  }
  const isHost = p => !p.role, dark = !!room.step || room.done.length > 0;
  // at night only the manager and the role whose turn it is can see each other; ghosts see everyone
  const sees = (a, b) => !dark || (a.role && a.dead) || (b.role && b.dead) || isHost(a) || isHost(b) || (!!room.step && a.role === room.step && b.role === room.step);
  return {
    on: true, me: me.id, mail: (me.inbox || []).splice(0),
    peers: room.players.map(p => ({ pull: !!(room.drag && room.drag.by === me.id && p.role && !p.dead), target: !!(room.drag && room.drag.pick === p.id), votes: room.voting && p.role && !p.dead ? Object.values(room.votes).filter(v => v === p.id).length : null, can: !!(room.voting && me.role && !me.dead && p.role && !p.dead), mine: room.votes[me.id] === p.id, bot: !!p.bot, id: p.id, name: p.name, dead: !!p.dead, see: sees(me, p), role: knows && p.role ? p.role : null, quiet: p.id === room.quiet && !p.dead && !room.step && !room.done.length, boss: p.id === room.host, sid: Date.now() - (p.camAt || 0) < 6000 ? p.sid : null })),
  };
}

// Night summary, sent to the manager only. Only confirmed turns are listed
function report(room) {
  const get = id => room.players.find(p => p.id === id), done = r => room.done.includes(r), rows = [];
  const kill = done('mafia') && get(room.picks.kill), quiet = done('mafia') && get(room.picks.silence);
  const save = done('doctor') && get(room.picks.save), check = done('detective') && get(room.picks.check);
  const settled = done('doctor') || !room.players.some(p => p.role === 'doctor' && !p.dead);
  const saved = kill && save && kill === save;
  const row = (kind, icon, label, who, note) => rows.push({ kind, icon, label, who, note: note || '' });
  if (kill) row(saved ? 'good' : 'bad', saved ? '💚' : '💀', saved ? 'رجع للحياة' : settled ? 'مات' : 'المستهدف', kill.name);
  if (quiet) row('mute', '🔇', 'ساكت', quiet.name);
  if (save) row(saved ? 'good' : 'plain', '🩺', 'الدكتور انقذ', save.name, (save.role === 'doctor' ? 'نفسه' : 'شخص اخر') + (saved ? ' ✓' : ' ✗'));
  if (check) row(check.role === 'mafia' ? 'bad' : 'spy', '🕵️', 'المحقق سال عن', check.name, check.role === 'mafia' ? 'مافيا' : 'مواطن');
  return rows;
}

function newNight(room) { room.step = null; room.done = []; room.picks = {}; }

// Bots choose only when no real player is alive in that role
function botTurn(room) {
  const alive = room.players.filter(p => p.role && !p.dead), team = alive.filter(p => p.role === room.step);
  if (!team.length || team.some(p => !p.bot)) return;
  const any = list => list[crypto.randomInt(list.length)].id;
  if (room.step === 'mafia') {
    const others = alive.filter(p => p.role !== 'mafia');
    room.picks.kill = any(others.length ? others : alive); room.picks.silence = any(alive.filter(p => p.id !== room.picks.kill));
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
  if (kind === 'drag') {
    if (!t || !room.drag || room.drag.by !== me.id) return { error: 'غير مسموح' };
    room.drag.pick = t.id;
    return { ok: true };
  }
  const role = { kill: 'mafia', silence: 'mafia', save: 'doctor', check: 'detective' }[kind];
  if (!t || !role || me.dead || me.role !== role || room.step !== role) return { error: 'غير مسموح' };
  if (kind === 'kill' && t.role === 'mafia' && room.players.filter(p => p.role === 'mafia' && !p.dead).length === 1)
    return { error: 'اخر مافيا لا يستطيع قتل نفسه' };
  if (kind === 'save' && t === me && room.lastSave === me.id) return { error: 'لا يمكنك انقاذ نفسك مرتين متتاليتين' };
  if ((kind === 'kill' && room.picks.silence === t.id) || (kind === 'silence' && room.picks.kill === t.id))
    return { error: 'لا يمكن قتل واسكات نفس الشخص' };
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
    const left = room.left || [];
    const back = left.find(x => x.p.token === body.old) || left.find(x => x.p.name.toLowerCase() === name.toLowerCase());
    const p = back ? Object.assign(back.p, { name, role: null, dead: false, camAt: 0, inbox: [] }) : { id: crypto.randomUUID(), token: crypto.randomUUID(), name, role: null };
    room.players.splice(back ? Math.min(back.at, room.players.length) : room.players.length, 0, p);
    if (back) room.left = left.filter(x => x !== back);
    if (action === 'create') room.owner = room.host = p.id;
    return { room: code, token: p.token };
  }
  if (action === 'rejoin') {
    const r = rooms.get(String(body.room || '')), name = String(body.name || '').trim().toLowerCase();
    if (!r) return { error: 'هذه الغرفة لم تعد موجودة' };
    const seat = r.players.find(p => !p.bot && p.name.toLowerCase() === name);
    if (!seat) return { error: 'لا يوجد لاعب بهذا الاسم' };
    const ask = { id: crypto.randomUUID(), token: crypto.randomUUID(), seat: seat.id, name: seat.name };
    r.requests = [...(r.requests || []).filter(x => x.seat !== seat.id), ask].slice(-10);
    return { room: String(body.room), token: ask.token };
  }
  const room = rooms.get(body.room);
  const me = room && room.players.find(p => p.token === body.token);
  const host = me && me.id === room.host;
  // the manager or the owner lets a player back into their seat
  if (me && action === 'answer') {
    if (!host && me.id !== room.owner) return { error: 'المدير فقط يستطيع ذلك' };
    const ask = (room.requests || []).find(x => x.id === body.id);
    if (!ask) return { error: 'غير مسموح' };
    const seat = room.players.find(p => p.id === ask.seat);
    if (body.ok && seat) { seat.token = ask.token; seat.camAt = 0; seat.inbox = []; }
    room.requests = room.requests.filter(x => x !== ask);
    return { ok: true };
  }
  if (me && action === 'rename') {
    const name = String(body.name || '').trim().slice(0, 20);
    if (room.started) return { error: 'لا يمكن تغيير الاسم بعد بدء اللعبة' };
    if (!name) return { error: 'اكتب اسمك اولا' };
    if (room.players.some(p => p !== me && p.name.toLowerCase() === name.toLowerCase())) return { error: 'الاسم مستخدم' };
    me.name = name;
    return { ok: true };
  }
  if (me && action === 'rtc') return rtc(body, room, me);
  if (me && action === 'suspect') {
    const t = room.players.find(p => p.id === body.id && p.role && !p.dead);
    if (!room.started || !room.voting || !me.role || me.dead || !t) return { error: 'غير مسموح' };
    if (room.votes[me.id] === t.id) delete room.votes[me.id]; else room.votes[me.id] = t.id;
    return { ok: true };
  }
  if (me && room.started && (action === 'say' || action === 'pick')) return play(action, body, room, me, host);
  // The link sender can also pick the manager, but only between rounds
  if (!me || !(host || (['host', 'mode', 'bots', 'again'].includes(action) && me.id === room.owner))) return { error: 'المدير فقط يستطيع ذلك' };
  if (action === 'again') {
    if (!room.started || me.id !== room.owner) return { error: 'غير مسموح' };
    if (room.players.some(p => p.id === body.id && !p.bot)) room.host = body.id;
    room.started = false; room.players.forEach(p => p.role = null); action = 'start';
  }
  if (action === 'reset') { room.started = false; room.host = room.owner; room.players.forEach(p => p.role = null); }
  else if (room.started && action === 'vote') {
    const p = room.players.find(x => x.id === body.id && x.role && !x.dead);
    if (!p || !room.voting) return { error: 'غير مسموح' };
    room.voting = false;
    throwOut(room, p);
    const others = room.players.filter(x => x.role && !x.dead);
    if (p.role === 'boy' && others.length) room.drag = { by: p.id, pick: p.bot ? others[crypto.randomInt(others.length)].id : null };
  } else if (room.started && action === 'skip') {
    if (!room.voting) return { error: 'غير مسموح' };
    room.voting = false; room.skips = (room.skips || 0) + 1;
    room.log.push('الليلة ' + (room.night - 1) + ': لم يخرج احد بالتصويت');
  } else if (room.started && action === 'dragOk') {
    if (!room.drag) return { error: 'غير مسموح' };
    const p = room.players.find(x => x.id === room.drag.pick && !x.dead);
    if (p) throwOut(room, p, 'الولد سحب معه ');
    room.drag = null;
  } else if (room.started && ['open', 'morning'].includes(action) && (room.voting || room.drag || winner(room))) {
    return { error: 'غير مسموح' };
  } else if (room.started && action === 'pass') {
    const r = body.role;
    if (room.step || room.voting || room.done.includes(r) || !['mafia', 'doctor', 'detective'].includes(r) || room.players.some(p => p.role === r && !p.dead)) return { error: 'غير مسموح' };
    room.done.push(r); room.fake = { role: r, n: (room.fake ? room.fake.n : 0) + 1 };
  } else if (room.started && action === 'open') {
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
    const asked = r === 'detective' && room.players.find(p => p.id === k.check);
    if (asked) room.seen = { n: (room.seen ? room.seen.n : 0) + 1, name: asked.name, role: asked.role === 'mafia' ? 'mafia' : 'civilian' };
    room.done.push(r); room.step = null;
  } else if (room.started && action === 'morning') {
    if (room.step || (!room.done.includes('mafia') && room.players.some(p => p.role === 'mafia'))) return { error: 'اكمل دور المافيا اولا' };
    const { kill, silence, save } = room.picks;
    const dead = kill !== save && room.players.find(p => p.id === kill);
    if (dead) dead.dead = true;
    const quiet = room.players.find(p => p.id === silence && !p.dead);
    const target = room.players.find(p => p.id === kill);
    const killers = room.players.filter(p => p.role === 'mafia' && (!p.dead || p === dead)).map(p => p.name).join('، ');
    if (target) room.log.push('الليلة ' + room.night + ': المافيا (' + killers + ') ' + (dead ? 'قتلت ' + target.name : 'استهدفت ' + target.name + ' والطبيب انقذه') + (quiet ? '، واسكتت ' + quiet.name : ''));
    room.quiet = quiet ? quiet.id : null;
    room.news = (dead ? 'مات: ' + dead.name : 'لم يقتل احد') + (quiet ? ' | ساكت: ' + quiet.name : '');
    room.votes = {}; room.report = report(room); room.night++; newNight(room); room.voting = !winner(room);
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
  else if (action === 'remove') {
    const at = room.players.findIndex(p => p.id === body.id && p.id !== room.host && p.id !== room.owner);
    if (at >= 0) { const [gone] = room.players.splice(at, 1); if (!gone.bot) room.left = [...(room.left || []), { p: gone, at }].slice(-30); }
  }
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
    room.started = true; room.game = Date.now(); room.voting = false; room.out = room.drag = null; room.night = 1; room.news = ''; room.report = []; room.quiet = room.lastSave = null;
    room.chats = { mafia: [], doctor: [], detective: [] }; room.log = []; room.votes = {}; room.fake = null; room.seen = null;
    room.players.forEach(p => { p.dead = false; if (p.id === room.host) p.role = null; });
    newNight(room);
  } else return { error: 'Unknown action' };
  if (room.started && ['vote', 'dragOk', 'morning'].includes(action) && winner(room)) room.host = room.owner;
  return { ok: true };
}

const ZIPPED = zlib.gzipSync(PAGE);

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/state') {
    const room = rooms.get(url.searchParams.get('room'));
    const me = room && room.players.find(p => p.token === req.headers['x-token']);
    if (!me && room && (room.requests || []).some(x => x.token === req.headers['x-token'])) return send(res, { pending: true });
    return send(res, me ? view(url.searchParams.get('room'), room, me) : { error: 'لم تعد في هذه الغرفة', gone: !room });
  }
  if (req.method === 'POST' && url.pathname.startsWith('/api/')) {
    let raw = '';
    req.on('data', d => { raw += d; if (raw.length > (req.url === '/api/rtc' ? 60000 : 2000)) req.destroy(); });
    req.on('end', () => {
      try { send(res, act(url.pathname.slice(5), JSON.parse(raw))); }
      catch { send(res, { error: 'Bad request' }); }
    });
    return;
  }
  if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-encoding': 'gzip', 'cache-control': 'no-store', vary: 'accept-encoding' });
    return res.end(ZIPPED);
  }
  send(res, PAGE, 'text/html');
}).listen(process.env.PORT || 3000);
