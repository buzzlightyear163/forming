{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,"0");
const CFG=window.FORMING||{};
const API=(CFG.api||"").replace(/\/$/,"");
const SAMPLE=!API&&window.FORMING_SAMPLE;
const esc=v=>String(v??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const usdK=n=>n>=1e6?"$"+(n/1e6).toFixed(2)+"M":n>=1e3?"$"+(n/1e3).toFixed(n>=1e5?0:1)+"K":"$"+Math.round(n);
const ageS=ms=>{const m=ms/6e4;return m<1?"now":m<60?Math.round(m)+"m":Math.floor(m/60)+"h"};
const short=w=>w?w.slice(0,4)+"…"+w.slice(-4):"";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const M=6e4;
const OK='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.4 6.3l2.3 2.3 4.9-5.2"/></svg>',NO='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.3 3.3l5.4 5.4M8.7 3.3l-5.4 5.4"/></svg>';
const DOTS='<svg class="fi" viewBox="0 0 12 12" aria-hidden="true"><circle cx="3.6" cy="4.2" r="1.6"/><circle cx="8.3" cy="3.6" r="1.6"/><circle cx="6.1" cy="8.3" r="1.6"/></svg>';
const CLOCK='<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.3"/><path d="M6 3.9V6l1.4 1"/></svg>';
const isEmoji=k=>/\p{Extended_Pictographic}/u.test(k);
// ®, © and ™ read better as plain text than as grey emoji, so drop the emoji selector after them
const clean=t=>String(t??"").replace(/([\u00A9\u00AE\u2122])\uFE0F/g,"$1");
const keyText=g=>g.kind==="emoji"?clean(g.label):g.kind==="name"?g.label:`“${g.label}”`;
const glyph=g=>g.kind==="emoji"?clean(g.label):g.label.slice(0,2).toUpperCase();
const KIND={emoji:"Emoji",word:"Word",ticker:"Ticker",name:"Name"};
const coinUrl=c=>SAMPLE?"#":"https://pump.fun/coin/"+c.mint;
const hue=s=>{let h=0;for(const ch of s)h=(h*31+ch.codePointAt(0))%360;return h};
function avatar(el,c){el.textContent="";el.style.cssText="";if(c.icon){const i=new Image();i.alt="";i.referrerPolicy="no-referrer";i.onerror=()=>{el.textContent=c.sym.slice(0,2)};i.src=c.icon;el.appendChild(i);return}
 const h=hue(c.mint||c.sym);el.style.background=`hsl(${h} 22% 17%)`;el.style.color=`hsl(${h} 55% 80%)`;el.textContent=isEmoji(c.sym)?[...c.sym][0]:c.sym.slice(0,2)}
const rolls=new WeakMap();
const fmtN=(v,dec)=>dec<0?Math.round(v).toLocaleString("en-US"):v.toFixed(dec);
function roll(el,to,dec=0){if(!el)return;const from=rolls.get(el)??0;rolls.set(el,to);if(reduce||from===to){el.textContent=fmtN(to,dec);return}
 const t0=performance.now(),f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/900)),e=1-Math.pow(1-p,3);el.textContent=fmtN(from+(to-from)*e,dec);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}

// Tabs and the header underline
$$(".tabs button").forEach(b=>b.addEventListener("click",()=>{$$(".tabs button").forEach(x=>x.setAttribute("aria-selected",x===b));$$("[data-view]").forEach(v=>v.hidden=v.dataset.view!==b.dataset.tab)}));
const nav=$("[data-nav]"),NL=$$('.navl a[href^="#"]'),NS=NL.map(a=>$(a.getAttribute("href")));
const onScroll=()=>{nav.classList.toggle("on",scrollY>8);let k=0;NS.forEach((sec,i)=>{if(sec&&sec.getBoundingClientRect().top<innerHeight*.45)k=i});NL.forEach((a,i)=>a.classList.toggle("on",i===k))};
addEventListener("scroll",onScroll,{passive:true});onScroll();

// A group counts as forming at 3+ launches in 15 minutes. Growth weighs the last 10 minutes most.
function stats(g,now){const all=[...g.coins].sort((a,b)=>a.t-b.t),cs=all.filter(c=>now-c.t<=60*M);
 const n=w=>cs.filter(c=>now-c.t<=w*M).length,n10=n(10),n15=n(15),n30=n(30),n60=cs.length;
 const first=all[0],mins=Math.max(1,Math.round((now-first.t)/M));
 const growth=Math.min(99,Math.round(100*(1-Math.exp(-(n10*.9+(n30-n10)*.25)/4.2))));
 const status=n15>=3?"Forming":n60>=5&&n15>=1?"Peaking":"Cooling";
 return{...g,all,cs,n10,n15,n30,n60,first,mins,bonded:cs.filter(c=>c.bonded).length,vol:cs.reduce((a,c)=>a+c.vol,0),growth,status}}

let snap=null,G=[],lanes=[],hIdx=0,hKey=null,seen=new Set();
async function load(){
 if(SAMPLE)snap=SAMPLE.snapshot();
 else{try{const r=await fetch(API+"/api/groups",{cache:"no-store"});if(!r.ok)throw 0;snap=await r.json()}catch(e){return}}
 const now=Date.now();G=snap.groups.map(g=>stats(g,now)).filter(g=>g.n60>=3).sort((a,b)=>b.growth-a.growth||b.n60-a.n60);render()}

function render(){if(!G.length)return;const L=G[0],F=G.filter(g=>g.status==="Forming");
 roll($('[data-f="hour"]'),snap.hour,-1);
 roll($('[data-f="forming"]'),F.length);
 $('[data-f="fast"]').innerHTML=`${esc(clean(L.label))}<span class="x">×${L.n60}</span>`;
 $('[data-f="fasts"]').innerHTML=`fastest group,<br>${L.n60} in ${L.mins} min`;
 headline(false);renderLead(L);renderLanes(G.slice(0,4));renderFeed(L);renderBoard();renderOrig()}

// Headline: cycles through the groups that are forming right now
function headline(step){const F=G.filter(g=>g.status==="Forming");if(!F.length)return;if(step)hIdx=(hIdx+1)%Math.min(3,F.length);if(hIdx>=F.length)hIdx=0;
 const g=F[hIdx],h=$("[data-hh]"),put=()=>{roll($('[data-h="n"]'),g.n60);$('[data-h="k"]').textContent=keyText(g);$('[data-h="m"]').textContent=g.mins;$('[data-h="mu"]').textContent=g.mins===1?"minute":"minutes";fit()};
 if(hKey!==null&&hKey!==g.key&&!reduce){h.classList.add("sw");setTimeout(()=>{put();h.classList.remove("sw")},260)}else put();hKey=g.key}
function fit(){const h=$("[data-hh]");h.style.fontSize="";let fs=parseFloat(getComputedStyle(h).fontSize),max=h.clientWidth,i=0;while(h.scrollWidth>max+1&&fs>32&&i++<24){fs-=2;h.style.fontSize=fs+"px"}}
addEventListener("resize",fit);

function renderLead(g){const el=$("[data-lead]");
 const av=$('[data-l="av"]');av.classList.remove("gl","em");avatar(av,g.first);
 $('[data-l="key"]').textContent=clean(g.label);$('[data-l="tag"]').textContent=g.status;$('[data-l="tag"]').className="tagok "+g.status.toLowerCase();
 $('[data-l="meta"]').textContent=`${KIND[g.kind]} match · original $${g.first.sym} · ${usdK(g.first.mc)} MC`;
 $('[data-l="checks"]').innerHTML=`<span class="ck ok">${DOTS}${g.n60} launches</span><span class="ck ok">${CLOCK}First: ${g.mins} min ago</span><span class="ck ${g.bonded?"ok":"no"}">${g.bonded?OK:NO}${g.bonded} bonded</span>`;
 roll($('[data-l="score"]'),g.growth);$('[data-l="arc"]').style.strokeDasharray=`${g.growth} 100`;
 $('[data-l="vol"]').textContent=usdK(g.vol)}

// Timeline: one lane per group, every launch a dot on the last 30 minutes
const WIN=30*M;
function renderLanes(top){const box=$("[data-lanes]");
 if(top.map(g=>g.key).join()!==lanes.map(l=>l.g.key).join()){box.innerHTML="";lanes=top.map((g,i)=>{const el=document.createElement("div");el.className="lane"+(i===0?" on":"");
  el.innerHTML=`<div class="ll"><span class="t"></span><span class="s"></span></div><div class="lc"><canvas></canvas></div>`;box.appendChild(el);const l={g,el,cv:$("canvas",el)};ro.observe(l.cv);return l})}
 top.forEach((g,i)=>{const l=lanes[i];l.g=g;$(".t",l.el).textContent=clean(g.label);$(".s",l.el).textContent=g.n30})}
const ro=new ResizeObserver(es=>es.forEach(e=>{const l=lanes.find(x=>x.cv===e.target);if(!l)return;const d=Math.min(2,devicePixelRatio||1);l.W=e.contentRect.width;l.H=e.contentRect.height;l.cv.width=Math.round(l.W*d);l.cv.height=Math.round(l.H*d);l.ctx=l.cv.getContext("2d");l.ctx.setTransform(d,0,0,d,0,0)}));
const jit=s=>{let h=7;for(const ch of s)h=(h*33+ch.charCodeAt(0))%1000;return h/1000*2-1};
function frame(){const now=Date.now();
 for(const l of lanes){const x=l.ctx;if(!x||!l.W)continue;const W=l.W,H=l.H,cy=H/2,P=7;x.clearRect(0,0,W,H);
  x.fillStyle="rgba(218,237,242,.05)";for(let s=5*M;s<WIN;s+=5*M)x.fillRect(Math.round(P+(W-2*P)*(1-s/WIN)),0,1,H);
  const orig=l.g.first;
  for(const c of l.g.all){const a=now-c.t;if(a<0||a>WIN)continue;const px=P+(W-2*P)*(1-a/WIN),py=cy+jit(c.mint)*(H/2-7),r=Math.min(5.4,2.1+Math.log10(1+c.vol/400)*1.05);
   x.beginPath();x.arc(px,py,r,0,6.2832);x.fillStyle=c===orig||c.bonded?"#99f2e7":"rgba(236,242,244,.74)";x.fill();
   if(c===orig){x.beginPath();x.arc(px,py,r+3,0,6.2832);x.strokeStyle="rgba(153,242,231,.7)";x.lineWidth=1.2;x.stroke()}
   const age=now-(c.seen||0);if(c.seen&&age<2600&&!reduce){x.beginPath();x.arc(px,py,r+2+age/200,0,6.2832);x.strokeStyle=`rgba(160,235,163,${(.55*(1-age/2600)).toFixed(3)})`;x.lineWidth=1;x.stroke()}}}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);

// The lead group's coins: the original first, then the newest copies
function renderFeed(g){const box=$("[data-feed]"),orig=g.first,rest=g.all.filter(c=>c!==orig).sort((a,b)=>b.t-a.t),rows=[orig,...rest.slice(0,3)];
 const order=new Map(g.all.map((c,i)=>[c,i+1]));box.innerHTML="";
 for(const c of rows){const d=document.createElement("a");d.className="fr"+(c===orig?" orig":"");d.href=coinUrl(c);if(!SAMPLE){d.target="_blank";d.rel="noopener"}
  if(seen.has(c.mint)||c===orig)d.style.animation="none";
  d.innerHTML=`<span class="side ${c===orig?"buy":""}">${c===orig?"Original":"#"+order.get(c)}</span><span class="fw"><span class="av sm"></span><span class="c"></span><span class="w"></span>${c.bonded?'<span class="bd">Bonded</span>':""}</span><span class="fu"></span><span class="ft"></span>`;
  avatar($(".av",d),c);$(".c",d).textContent=clean(c.name);$(".w",d).textContent="$"+clean(c.sym);$(".fu",d).textContent=usdK(c.mc);$(".ft",d).textContent=ageS(Date.now()-c.t);box.appendChild(d)}
 g.all.forEach(c=>seen.add(c.mint));
 const more=g.all.length-rows.length;const f=document.createElement("div");f.className="fmore";f.innerHTML=`<span>${more>0?`+${more} more in this group`:"Every coin in this group"}</span><span>MC · age</span>`;box.appendChild(f)}

function renderBoard(){const box=$("[data-lb]");box.innerHTML="";
 G.slice(0,7).forEach((g,i)=>{const d=document.createElement("div");d.className="lbr"+(g.status==="Cooling"?" no":"");
  d.innerHTML=`<span class="n">${pad(i+1)}</span><span class="coin"><span class="t">${esc(clean(g.label))}</span><small class="kd">${KIND[g.kind].toLowerCase()}</small></span><span class="cts">${g.n10} · ${g.n30} · ${g.n60}</span><span class="gr"><span class="track"><i style="width:${Math.max(3,g.growth)}%"></i></span><b>${g.growth}</b></span><span class="st ${g.status.toLowerCase()}">${g.status}</span>`;box.appendChild(d)})}

function renderOrig(){const box=$("[data-ob]");box.innerHTML="";
 G.slice(0,6).forEach(g=>{const c=g.first,d=document.createElement("a");d.className="obr";d.href=coinUrl(c);if(!SAMPLE){d.target="_blank";d.rel="noopener"}
  d.innerHTML=`<span class="av"></span><span class="on"><b></b><small></small></span><span class="og">${esc(clean(g.label))} <i>×${g.n60}</i></span><span class="oa">${ageS(Date.now()-c.t)}<small>${usdK(c.mc)}</small></span>`;
  avatar($(".av",d),c);$(".on b",d).textContent=clean(c.name);$(".on small",d).textContent=`$${clean(c.sym)} · ${short(c.mint)}`;box.appendChild(d)})}

// Search a word, ticker or emoji across the groups
{const f=$("[data-hck]"),out=$("[data-hres]");
 const norm=s=>s.toLowerCase().replace(/^\$/,"").trim();
 f.addEventListener("submit",e=>{e.preventDefault();const q=norm(f.q.value);if(!q)return;out.hidden=false;
  const g=G.find(x=>norm(x.key)===q||norm(x.label)===q)||G.find(x=>x.all.some(c=>norm(c.name).includes(q)||norm(c.sym)===q));
  if(!g){out.innerHTML=`<div class="hm">No group for “${esc(q)}” in the last hour. A group starts at 3 launches in 15 minutes.</div>`;return}
  out.innerHTML=`<div class="hr1"><b>${esc(clean(g.label))}</b><small class="kd">${KIND[g.kind].toLowerCase()} group</small><span class="chip ${g.status==="Forming"?"top":"ok"}">${g.status}</span></div>
   <div class="hr2"><span class="ok">${OK}${g.n60} launches in ${g.mins} min</span><span class="${g.bonded?"ok":"no"}">${g.bonded?OK:NO}${g.bonded} bonded</span><span class="ok">${OK}${usdK(g.vol)} volume</span></div>
   <div class="hr3">Original: <b>${esc(clean(g.first.name))}</b> ($${esc(clean(g.first.sym))}), ${ageS(Date.now()-g.first.t)} ago<a href="${coinUrl(g.first)}">Open ↗</a></div>`})}

// Clock, next read and the 30 s reads
function tick(){const n=new Date();const c=$("[data-clock]");if(c)c.textContent=`${pad(n.getUTCHours())}:${pad(n.getUTCMinutes())}:${pad(n.getUTCSeconds())} UTC`;
 const left=30-n.getUTCSeconds()%30;$$("[data-next]").forEach(e=>e.textContent=`0:${pad(left%30===0?30:left)}`);
 if(n.getUTCSeconds()%30===0&&tick.s!==n.getUTCSeconds()+":"+n.getUTCMinutes()){tick.s=n.getUTCSeconds()+":"+n.getUTCMinutes();if(SAMPLE)SAMPLE.read();load()}
 if(n.getUTCSeconds()%7===0&&tick.h!==n.getUTCSeconds()){tick.h=n.getUTCSeconds();headline(true)}}
setInterval(tick,1000);tick();load();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});

// Launch settings
if(CFG.ca){$$("[data-cav]").forEach(c=>{c.textContent=short(CFG.ca);c.title=CFG.ca});
 $$("[data-copy]").forEach(btn=>{const lab=btn.querySelector("span")||btn,orig=lab.textContent;
  btn.addEventListener("click",async()=>{let ok=true;try{await navigator.clipboard.writeText(CFG.ca)}catch(err){ok=false}
   lab.textContent=ok?"Copied":"Copy failed";btn.classList.toggle("done",ok);clearTimeout(btn._t);btn._t=setTimeout(()=>{lab.textContent=orig;btn.classList.remove("done")},1800)})});
 $$('a[href="https://pump.fun"]').forEach(a=>a.href="https://pump.fun/coin/"+CFG.ca)}
else if(!CFG.preview)$$("[data-hca]").forEach(b=>b.hidden=true);
if(/^https:\/\/(x|twitter)\.com\/\w+/.test(CFG.x||"")){$$("[data-xlink]").forEach(a=>{a.href=CFG.x;a.hidden=false})}

// Particle wave along the bottom of the hero (from the ORGANIC look)
{const cv=$("[data-wave]");if(cv){const x=cv.getContext("2d"),still=reduce;let W=0,H=0,NX=330,vis=true,last=0;
 const size=()=>{const dpr=Math.min(1.5,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;NX=W<700?200:330;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);x.setTransform(dpr,0,0,dpr,0,0)};
 const NZ=70,ZN=3.2,ZF=10,CY=.6,AMP=.5;
 const hgt=(u,Z,t)=>AMP*(.6*Math.sin(11.5*u+.8*Z+t*.22)+.4*Math.sin(5.3*u-1.2*Z+1.7+t*.16)+.15*Math.sin(23*u+1.7*Z-t*.3));
 const light=u=>.25+.9*(Math.exp(-(((u-.23)/.16)**2))+.85*Math.exp(-(((u-.97)/.12)**2)));
 function draw(t){x.clearRect(0,0,W,H);const f=W*.6,y0=H*.73;
  for(let k=0;k<NZ;k++){const Z=ZF-k*(ZF-ZN)/(NZ-1),s=.8+1.1*ZN/Z,spread=1+(ZF/Z-1)*.09,depth=(Z-ZN)/(ZF-ZN);
   for(let i=0;i<NX;i++){const u=(i+(k%2)*.5)/(NX-1),lift=.75*Math.max(0,.3-u)/.3+.38*Math.max(0,u-.78)/.22;
    const Y=hgt(u,Z,t)+lift*depth,sx=W/2+(u-.5)*W*1.05*spread,sy=y0+f*(CY-Y)/Z;
    if(sy<-2||sy>H+2||sx<-2||sx>W+2)continue;const hi=Math.min(1,Math.max(0,(Y/AMP+.45)/1.5));
    const a=(.07+.95*hi*hi*hi)*light(u)*(1-.6*(sy/H)**2)*(.3+.7*depth);if(a<.016)continue;
    x.fillStyle=`rgba(${Math.round(61+102*hi)},${Math.round(169+78*hi)},${Math.round(165+70*hi)},${Math.min(1,a).toFixed(3)})`;x.fillRect(sx,sy,s,s)}}}
 const loop=n=>{if(vis&&n-last>32){last=n;draw(n/1e3)}requestAnimationFrame(loop)};
 size();addEventListener("resize",()=>{size();draw(performance.now()/1e3)});
 if(still)draw(0);else{new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);requestAnimationFrame(loop)}}}
}
