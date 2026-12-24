/* The labels and case links work even before the 3D renderer has started. */
const $=id=>document.getElementById(id), cv=$('c'), still=$('still'), body=document.body;
const tg=$('tg'), bill=$('bill'), cue=$('cue'), opened=new Set(), done=new Set();
let sel=-1, hov=-1, st=0, litAt=0, ready=false, paused=false, flat=true, portrait=false;
const tgt=()=>P.findIndex((_,i)=>!opened.has(i));
const L=EN?{
  open:'Open',again:'Again',count:n=>`${n} of 3 opened`,all:'All three opened',
  egg:'Want to know more?<br>Try my capsule machine',coin:'Here’s a free token!<br>Twist out a story about me',
  was:'Before AI',take:'Claim your token',next:'Next: ',full:'See the full case',back:'Back to the dock'
}:{
  open:'开箱',again:'再看看',count:n=>`已开 ${n} / 3 箱`,all:'三箱都开完了',
  egg:'想更了解我？<br>来玩玩关于我的扭蛋机吧',coin:'送你一枚扭蛋币！<br>去扭一个关于我的故事',
  was:'以前要花这么久',take:'去领扭蛋币',next:'开下一箱：',full:'直接看完整案例',back:'回到码头'
};
const labels=EN?['About 200 inquiries a day. Which first?','What did we quote for this last time?','When does the boss see the numbers?']:
  ['每天约 200 封询盘，先回哪一封？','这个型号，上次报多少钱？','生意怎样，老板几点能看到？'];
const ACT=EN?[['The inbox is overflowing. Which email can’t wait?','Let AI sort them'],['The old files are full of question marks, and new reps can’t find the last price.','Let AI look it up'],['The numbers aren’t ready, so breakfast can’t be served.','Let AI serve it']]:[['信多到接不住，哪一封最急？','让 AI 来分级'],['老资料里都是问号，新人找不到上次的价格。','让 AI 去翻资料'],['数据还没做完，早餐端不上桌。','让 AI 做完，掀开盖子']];
tg.innerHTML=labels.map((t,i)=>`<button data-i="${i}" aria-controls="bill" style="--c:${P[i].c}"><span>${t}</span><b>${L.open}</b></button>`).join('');

function mark(){
  const n=opened.size;
  [...tg.children].forEach((b,i)=>{b.lastElementChild.textContent=opened.has(i)?L.again:L.open});
  $('pg').innerHTML=P.map((p,i)=>`<i class="${opened.has(i)?'on':''}" style="--c:${p.c}"></i>`).join('')+(n<3?L.count(n):L.all);
  $('eg').innerHTML=n<3?L.egg:L.coin;
  body.classList.toggle('win',n===3);
}
function ignite(){
  if(st)return;
  st=1; litAt=performance.now(); hov=-1;
  body.classList.add('lit'); cue.disabled=true;
  syncStill();
  const reveal=()=>{
    ready=true; mark(); body.classList.add('rdy');
    if(keyboard && !paused)tg.children[0].focus({preventScroll:true});
  };
  if(RM || flat)reveal();else setTimeout(reveal,1000);
}
let keyboard=false;
addEventListener('keydown',e=>{
  keyboard=true;
  if(e.key==='Escape'){if(paused)egg(false);else if(sel>=0)shut()}
});
addEventListener('pointerdown',()=>{keyboard=false});
cue.onclick=ignite;
function paint(){
  const i=sel,p=P[i],ok=done.has(i),n=[1,2].map(d=>(i+d)%3).find(j=>!opened.has(j));
  const h=p.q.replace('，','，<br>').replace('. ','.<br>').replace('约 200 封','约\u00a0200\u00a0封');
  bill.style.setProperty('--c',p.c);
  bill.classList.toggle('ok',ok);
  const text=ok?`<p>${p.d}</p>${facts(p)}`:
    `<p>${ACT[i][0]}</p><div class="was"><b>${p.a}</b><span>${p.l}<br>${L.was}</span></div>`;
  const extra=!ok?`<button class="try" data-a="1">${ACT[i][1]}</button>`:
    n===undefined?`<button data-e="1">${L.take}</button>`:`<button data-s="${n}">${L.next}${P[n].s||P[n].k}</button>`;
  bill.innerHTML=`<small>${p.n}</small><h2 id="question">${h}</h2>${text}
    <a class="act" href="${p.u}" target="_blank" rel="noopener">${L.full}</a>
    <div class="ft">${extra}<button data-s="-1">${L.back}</button></div>`;
  bill.scrollTop=0;
  syncStill();
  if(keyboard)requestAnimationFrame(()=>{if(sel===i)bill.querySelector('.act').focus({preventScroll:true})});
}
let finish;
function show(i){
  if(!ready||paused)return;
  clearTimeout(finish); sel=i; hov=-1; opened.add(i);
  body.classList.add('in'); bill.inert=false;
  tg.inert=true; $('egg').inert=true;
  paint();
}
function solve(){
  if(sel<0||done.has(sel))return;
  done.add(sel); const i=sel;
  const action=bill.querySelector('[data-a]');
  if(action)action.disabled=true;
  finish=setTimeout(()=>{if(sel===i)paint()},RM||flat?0:900);
}
function shut(){
  const i=sel;
  clearTimeout(finish); sel=-1; hov=-1;
  body.classList.remove('in'); bill.inert=true; tg.inert=false; $('egg').inert=false;
  mark(); syncStill();
  if(i>=0 && keyboard)tg.children[i].focus({preventScroll:true});
}
function setH(i){hov=(sel>=0||(!ready&&i!==90))?-1:i}
for(const b of tg.children){
  const i=Number(b.dataset.i);
  b.onclick=()=>show(i);
  b.onpointerenter=e=>{if(e.pointerType==='mouse')setH(i)};
  b.onpointerleave=b.onblur=()=>setH(-1);
  b.onfocus=()=>{if(keyboard)setH(i)};
}
bill.onclick=e=>{
  if(e.target.closest('[data-a]'))return solve();
  if(e.target.closest('[data-e]')){shut();return egg(true)}
  const b=e.target.closest('[data-s]');
  if(b)Number(b.dataset.s)<0?shut():show(Number(b.dataset.s));
};
function egg(on){
  const f=$('mf');
  if(on&&!f.getAttribute('src'))f.src='me.html?v=7'+(EN?'':'&lang=zh');
  $('ov').classList.toggle('on',on); $('ov').inert=!on;
  paused=on; tg.inert=on; $('egg').inert=on;
  (on?$('ox'):$('egg')).focus({preventScroll:true});
}
$('egg').onclick=()=>egg(true);
$('ox').onclick=()=>egg(false);

/* Still frames rendered from this very scene, for browsers without WebGL. */
function syncStill(){
  if(!flat)return;
  const frame=sel<0?(st?'on':'off'):(done.has(sel)?'end':'look')+sel;
  const path='stills/'+(EN?'en-':'')+(portrait?'m-':'d-')+frame+'.webp';
  if(still.getAttribute('src')!==path){
    still.src=path;
    body.style.setProperty("--still","url('"+path+"')");
  }
}
function useStills(){
  flat=true; body.classList.add('flat'); cv.style.cursor='';
  syncStill(); cue.style.transform='';
}
function layout(){
  portrait=(innerWidth<=680 && innerHeight>innerWidth)||innerWidth/innerHeight<=2/3;
  body.classList.toggle('portrait',portrait);
  syncStill();
}
function choose(i){
  if(!st)return ignite();
  if(!ready||paused)return;
  if(sel<0){if(i>=0)show(i)}
  else if(i===sel)done.has(i)?open(i):solve();
  else if(i>=0)show(i);
  else shut();
}
still.onclick=e=>{
  if(!st)return ignite();
  const rect=still.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width, y=(e.clientY-rect.top)/rect.height;
  const centers=portrait?[[.50,.49],[.295,.69],[.705,.69]]:[[.264,.67],[.521,.675],[.787,.68]];
  let i=centers.findIndex(([cx,cy])=>Math.abs(x-cx)<(portrait?.18:.102)&&Math.abs(y-cy)<(portrait?.094:.132));
  if(sel>=0)i=(portrait?y<.50:x<.58)?sel:-1;
  choose(i);
};
layout(); addEventListener('resize',layout);

/* 中英切换：带着进度过去，不用重新点灯 */
$('lang').onclick=()=>{
  try{sessionStorage.setItem('dock',JSON.stringify({st,sel,opened:[...opened],done:[...done]}))}catch(e){}
};
try{
  const was=JSON.parse(sessionStorage.getItem('dock'));
  sessionStorage.removeItem('dock');
  if(was&&was.st){
    was.opened.forEach(i=>opened.add(i)); was.done.forEach(i=>done.add(i));
    ignite(); litAt-=4000;
    if(was.sel>=0)show(was.sel);
  }
}catch(e){}
