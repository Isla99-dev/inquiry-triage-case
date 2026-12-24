/* 三个 demo 共用的内容和立体物件 */
const B="https://isla99-dev.github.io/inquiry-triage-case/";
/* 页面语言：index.html 是英文，zh.html 是中文，me.html 看 ?lang=zh */
const EN=document.documentElement.lang==="en";
const P=EN?[
 {k:["TRI","AGE"],s:"Triage",n:"Inquiry Triage Assistant",q:"~200 inquiries a day. Which one first?",d:"AI sorts and drafts. Anything it isn’t sure about goes to a sales rep.",a:"11 h",b:"2.5 h",l:"Average first reply for inquiries that need a rep",u:B,c:"#6a4be0",c2:"#17122f"},
 {k:["QUO","TES"],s:"Quotes",n:"Quote History Assistant",q:"What did we quote for this last time?",d:"About 2,000 old files, and even a new rep can find the original.",a:"30 min",b:"2 min",l:"For a new rep to look up one past quote",u:B+"quote-history/",c:"#1b5fd9",c2:"#0d3a96"},
 {k:["REP","ORT"],s:"Report",n:"Monday Briefing",q:"When does the boss see last week’s numbers?",d:"Every Monday at 7 a.m., three lines land on the boss’s phone.",a:"3 h",b:"20 min",l:"To build and check the weekly report",u:B+"weekly-briefing/",c:"#e8503b",c2:"#a82a17"}]:[
 {k:"询盘",n:"询盘分级助手",q:"每天约 200 封询盘，先回哪一封？",d:"AI 先分级、起草，拿不准的交给销售。",a:"11 小时",b:"2.5 小时",l:"需人工回复的询盘 · 平均首响",u:B+"zh.html",c:"#6a4be0",c2:"#17122f"},
 {k:"报价",n:"报价历史助手",q:"这个型号，上次报多少钱？",d:"约 2,000 份旧资料，新人也能查到原件。",a:"30 分钟",b:"2 分钟",l:"新人查一次历史报价",u:B+"quote-history/zh.html",c:"#1b5fd9",c2:"#0d3a96"},
 {k:"简报",n:"周一经营简报",q:"上周的生意，老板几点能看到？",d:"每周一早 7 点，三行结论送到老板手机。",a:"3 小时",b:"20 分钟",l:"运营每周制表与核对",u:B+"weekly-briefing/zh.html",c:"#e8503b",c2:"#a82a17"}];
const ME={n:"Isla",t:"AI 解决方案顾问",s:"毕业于 UCL，曾在阿里巴巴国际站，为外贸团队落地 AI Agent。"};
const T=THREE,RM=matchMedia("(prefers-reduced-motion:reduce)").matches,mob=()=>innerWidth<760;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back=t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
const damp=(a,b,k,dt)=>lerp(a,b,RM?1:1-Math.exp(-k*dt));
function mat(c,o={}){return new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.45,metalness:0,envMapIntensity:(o.metalness||0)>.5?1:.62},o))}
const REDO=[];function tex(w,h,f,rep){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;REDO.push(()=>{const x=c.getContext("2d");x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.textAlign="start";x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true});if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
function rr(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
/* 圆角方块：宽 x 高 x 厚 */
function rbox(w,h,d,r=.1,b=.04){b=Math.min(b,d/2-.001);const g=new T.ExtrudeGeometry(rr(w-2*b,h-2*b,Math.max(.001,r-b)),{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:10});g.translate(0,0,-(d-2*b)/2);return g}
function ext(s,d,b=.05,seg=24){const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:seg});return g}
/* 舞台：柔光箱环境 + 主光 */
function stage(cv,{fov=32,exp=1,alpha=true,ortho=0}={}){
  const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=exp;r.outputColorSpace=T.SRGBColorSpace;
  const sc=new T.Scene(),cam=ortho?new T.OrthographicCamera():new T.PerspectiveCamera(fov,1,.1,200);
  const e=new T.Scene();e.background=new T.Color(.32,.33,.36);const lb=(x,y,z,w,h,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
  lb(0,9,2,10,6,7);lb(-9,3,4,3,8,5,0xfff1de);lb(9,3,2,3,8,3.4,0xdfeaff);lb(0,2,10,8,2,1.6);
  const pm=new T.PMREMGenerator(r);sc.environment=pm.fromScene(e,.03).texture;
  const S={r,sc,cam,cv,mx:0,my:0,t:0,upd:null,fit:null,ortho};
  S.size=()=>{const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);if(ortho){const a=w/h,z=S.ortho;cam.left=-z*a;cam.right=z*a;cam.top=z;cam.bottom=-z;cam.near=-100;cam.far=200}else cam.aspect=w/h;S.fit&&S.fit(w,h);cam.updateProjectionMatrix()};
  S.sun=(x,y,z,i=2.4,c=0xffffff,sz=9)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:.5,far:60});l.shadow.radius=7;l.shadow.normalBias=.03;sc.add(l);return l};
  addEventListener("pointermove",ev=>{S.mx=ev.clientX/innerWidth*2-1;S.my=ev.clientY/innerHeight*2-1});
  addEventListener("resize",()=>{S.size();S.draw()});
  S.draw=()=>r.render(sc,cam);
  const ray=new T.Raycaster(),v=new T.Vector2();S.pick=(ev,list)=>{const b=cv.getBoundingClientRect();v.set((ev.clientX-b.left)/b.width*2-1,-(ev.clientY-b.top)/b.height*2+1);ray.setFromCamera(v,cam);const h=ray.intersectObjects(list,true)[0];if(!h)return null;let o=h.object;while(o&&o.userData.i===undefined)o=o.parent;return o?o.userData.i:null};
  S.step=dt=>{S.t+=dt;S.upd&&S.upd(dt,S.t)};
  S.run=()=>{S.size();if(location.hash==="#still"){window.__adv=s=>{for(let i=0;i<s*30;i++)S.step(1/30);S.draw()};S.step(1/30);S.draw();window.__ok=1;return}
    let l=performance.now();const f=n=>{const dt=Math.min(.05,(n-l)/1000);l=n;if(!document.hidden){S.step(dt);S.draw()}requestAnimationFrame(f)};requestAnimationFrame(f)};
  return S}

/* 1 询盘：四张分级卡，L3 抬起来等人处理 */
function mkCards(){const g=new T.Group(),C=[["L1","#8e9bb8",EN?"Catalogue, please":"谢谢，请发目录"],["L2","#59b7c9",EN?"What's your MOQ?":"最小起订量多少？"],["L3","#7c5cff",EN?"Price for 5,000?":"5,000 件怎么报价？"],["L4","#ff9d4d",EN?"Faulty samples":"样品有质量问题"]];
  C.forEach(([l,c,t],i)=>{const o=new T.Group(),body=mesh(rbox(1.9,1.16,.12,.16,.045),mat(c,{roughness:.18,clearcoat:1,clearcoatRoughness:.08,metalness:.1}));o.add(body);
    const f=mesh(new T.PlaneGeometry(1.74,1),new T.MeshBasicMaterial({transparent:true,toneMapped:false,map:tex(870,500,(x,w,h)=>{x.fillStyle="#fff";x.font="900 118px 'Noto Sans SC','Arial'";x.fillText(l,46,140);x.font="700 74px 'Noto Sans SC','PingFang SC',sans-serif";x.fillText(t,46,278);x.fillStyle="#ffffff88";x.beginPath();x.roundRect(46,340,560,22,11);x.roundRect(46,390,380,22,11);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(790,96,26,0,7);x.fill()})}),0,0,.064);f.castShadow=f.receiveShadow=false;o.add(f);
    o.position.set((i-1.5)*.16,(i===2?.42:0)+(1.5-i)*-.02,(i-1.5)*-.34+(i===2?.05:0));if(i<2)o.position.z=(1-i)*.36+.42-(0);o.position.z=[-.62,-.3,.42,.06][i];o.position.x=[-.34,.24,-.04,.36][i];o.position.y=[.34,.2,.02,.1][i];o.rotation.z=[.1,-.07,-.03,-.13][i];g.add(o);if(i===2)g.userData.hero=o});
  return g}
/* 2 报价：带螺纹的螺栓，金色末端 */
function mkBolt(L=2.5,R=.26){const g=new T.Group(),st=mat("#cfd6e0",{metalness:1,roughness:.24}),gd=mat("#ffc02e",{metalness:1,roughness:.22});
  const hx=new T.Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3;hx[i?"lineTo":"moveTo"](Math.cos(a)*R*1.95,Math.sin(a)*R*1.95)}hx.closePath();
  const h=mesh(ext(hx,.3,.05,1),st);h.rotation.y=Math.PI/2;h.position.x=-L/2-.36;g.add(h);
  const th=(x0,x1,m)=>{const pitch=.098,n=Math.round((x1-x0)/pitch*10),k=40,p=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const x=x0+(x1-x0)*i/n,a=j/k*Math.PI*2,f=((x/pitch-j/k)%1+1)%1,tr=1-Math.abs(f*2-1),end=clamp((L/2-x)/.12,0,1),r=(R-.055+.075*tr)*(.8+.2*end);p.push(x,Math.cos(a)*r,Math.sin(a)*r)}
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;ix.push(a,a+1,b,b,a+1,b+1)}const q=new T.BufferGeometry();q.setAttribute("position",new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();return mesh(q,m)};
  st.side=gd.side=T.DoubleSide;g.add(th(-L/2,L/2*.74,st),th(L/2*.74,L/2,gd));const cap=mesh(new T.CircleGeometry(R*.77,32),gd,L/2-.001,0,0);cap.rotation.y=Math.PI/2;g.add(cap);return g}
/* 3 简报：早餐托盘 */
function mkPlate(r=.52){const p=[[0,0],[r*.58,0],[r*.66,.02],[r*.97,.085],[r,.1],[r*.985,.115],[r*.66,.055],[r*.56,.035],[0,.035]].map(a=>new T.Vector2(...a));return mesh(new T.LatheGeometry(p,56),mat("#fffdf7",{roughness:.16,clearcoat:1,side:T.DoubleSide}))}
function mkEgg(){const g=new T.Group(),s=new T.Shape(),n=60;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,r=.29+.035*Math.sin(a*3+.5)+.022*Math.sin(a*5);s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}const w=mesh(ext(s,.02,.03),mat("#fffefa",{roughness:.22,clearcoat:.8}));w.rotation.x=-Math.PI/2;const y=mesh(new T.SphereGeometry(.135,32,20),mat("#ffad0d",{roughness:.12,clearcoat:1}),.02,.05,0);y.scale.y=.62;g.add(w,y);return g}
function mkToast(){const f=k=>{const s=new T.Shape();s.moveTo(-.24*k,-.27*k);s.lineTo(.24*k,-.27*k);s.lineTo(.24*k,.08*k);s.bezierCurveTo(.4*k,.16*k,.32*k,.36*k,.1*k,.31*k);s.lineTo(-.1*k,.31*k);s.bezierCurveTo(-.32*k,.36*k,-.4*k,.16*k,-.24*k,.08*k);s.closePath();return s};const g=new T.Group(),a=mesh(ext(f(1),.075,.025),mat("#a4561d",{roughness:.8})),b=mesh(ext(f(.84),.02,.012),mat("#f3bf74",{roughness:.9}),0,.012,.09);const u=mesh(rbox(.17,.13,.05,.03,.02),mat("#ffe07a",{roughness:.25,clearcoat:.6}),.03,.02,.15);u.rotation.z=.3;const q=new T.Group();q.add(a,b,u);q.rotation.x=-Math.PI/2;g.add(q);return g}
function mkCup(){const g=new T.Group(),m=mat("#ffc21f",{roughness:.2,clearcoat:1,side:T.DoubleSide}),pr=[[0,0],[.17,0],[.2,.02],[.255,.3],[.262,.32],[.245,.325],[.232,.3],[.18,.04],[0,.035]].map(a=>new T.Vector2(...a));g.add(mesh(new T.LatheGeometry(pr,48),m));const c=mesh(new T.CircleGeometry(.237,40),mat("#43200f",{roughness:.1,clearcoat:1}),0,.275,0);c.rotation.x=-Math.PI/2;g.add(c);const h=mesh(new T.TorusGeometry(.105,.032,14,36),m,.285,.17,0);h.scale.y=1.05;g.add(h);return g}
function mkTray(){const g=new T.Group(),t=mesh(rbox(3.5,1.42,.1,.3,.045),mat("#1f8a7d",{roughness:.32,clearcoat:.5}));t.rotation.x=-Math.PI/2;g.add(t);
  const s=rr(3.5,1.42,.3);s.holes.push(new T.Path(rr(3.26,1.18,.2).getPoints(12)));const rim=mesh(ext(s,.1,.02),mat("#17695f",{roughness:.32,clearcoat:.5}));rim.rotation.x=-Math.PI/2;rim.position.y=.03;g.add(rim);
  [-1.08,0,1.08].forEach((x,i)=>{const p=mkPlate(.5);p.position.set(x,.055,0);g.add(p);const o=[mkEgg,mkToast,mkCup][i]();o.position.set(x,i===1?.12:.1,i===1?.02:0);if(i===1)o.rotation.y=-.18;if(i===2)o.rotation.y=.5;if(i<2)o.scale.setScalar(1.08);g.add(o)});return g}
const mkObj=i=>{const g=new T.Group(),o=[mkCards,mkBolt,mkTray][i]();if(i===1)o.rotation.set(0,0,.32);if(i===2)o.rotation.x=.7;g.add(o);g.userData.o=o;return g};
const blob=(w,h,a=.4)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,256,256)})}));m.rotation.x=-Math.PI/2;return m};
/* 结果数字、链接 */
const facts=p=>`<div class="num"><s>${p.a}</s><i>→</i><b>${p.b}</b></div><small class="nl">${p.l}</small>`;
const open=i=>{const a=document.createElement("a");a.href=P[i].u;a.target="_blank";a.rel="noopener";document.body.append(a);a.click();a.remove()};
/* 先等字体样式表到位再画贴图；慢网 2.5 秒先用备用字体开场，字体到了再补画 */
const sheet=()=>new Promise(r=>{const l=document.querySelector('link[rel=stylesheet][href*="fonts.googleapis"]');if(!l||l.media!=="print")r();else l.addEventListener("load",()=>setTimeout(r))});
const redo=()=>REDO.forEach(f=>f());
const fonts=(...f)=>{let late=false;const got=sheet().then(()=>Promise.all(f.map(x=>document.fonts.load(x,EN?"Isla TRIAGE QUOTES REPORT 0123?":"询盘报价简报老板上次多少钱件怎么样品有质量问题谢谢请发目录最小起订量IslaL1234567890你好扭蛋机的外贸人三个早上一本关于怎么帮忙立体书第章先回哪封询这型号老板几点看到生意翻开下页→读完整案例约份旧资料新"))));got.then(()=>{if(late)redo()}).catch(()=>{});return Promise.race([got,new Promise(r=>setTimeout(()=>{late=true;r()},2500))]).then(redo).catch(()=>{})};
