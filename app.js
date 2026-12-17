{
document.documentElement.classList.add("js");
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,"0");
const CFG=window.FORMING||{};
const API=(CFG.api||"").replace(/\/$/,"");
const SAMPLE=!API&&window.FORMING_SAMPLE;
const esc=v=>String(v??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const usdK=n=>n>=1e6?"$"+(n/1e6).toFixed(2)+"M":n>=1e3?"$"+(n/1e3).toFixed(n>=1e5?0:1)+"K":"$"+Math.round(n);
const ageS=ms=>{const m=ms/6e4;return m<1?"now":m<60?Math.round(m)+"m":Math.floor(m/60)+"h"};
const utc=t=>{const d=new Date(t);return`${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`};
const short=w=>w?w.slice(0,4)+"…"+w.slice(-4):"";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const M=6e4;
const OK='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.4 6.3l2.3 2.3 4.9-5.2"/></svg>',NO='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.3 3.3l5.4 5.4M8.7 3.3l-5.4 5.4"/></svg>';
const DOTS='<svg class="fi" viewBox="0 0 12 12" aria-hidden="true"><circle cx="3.6" cy="4.2" r="1.6"/><circle cx="8.3" cy="3.6" r="1.6"/><circle cx="6.1" cy="8.3" r="1.6"/></svg>';
const CLOCK='<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.3"/><path d="M6 3.9V6l1.4 1"/></svg>';
const EMO=/\p{Extended_Pictographic}/u,EMOG=/\p{Extended_Pictographic}/gu;
// ®, © and ™ read better as plain text than as grey emoji, so drop the emoji selector after them
const clean=t=>String(t??"").replace(/([\u00A9\u00AE\u2122])\uFE0F/g,"$1");
const keyText=g=>g.kind==="word"?`“${g.label}”`:clean(g.label);
const rg=t=>esc(clean(t)).replace(/[\u00AE\u00A9\u2122]/g,m=>`<span class="rg">${m}</span>`);
const keyHTML=g=>g.kind==="word"?`“${esc(g.label)}”`:rg(g.label);
const KIND={emoji:"emoji",word:"word",ticker:"ticker",name:"name"};
const coinUrl=c=>SAMPLE?"#":"https://pump.fun/coin/"+c.mint;
const hue=s=>{let h=0;for(const ch of s)h=(h*31+ch.codePointAt(0))%360;return h};
function avatar(el,c){el.textContent="";el.style.cssText="";if(c.icon){const i=new Image();i.alt="";i.referrerPolicy="no-referrer";i.onerror=()=>{el.textContent=clean(c.sym).slice(0,2)};i.src=c.icon;el.appendChild(i);return}
 const h=hue(c.mint||c.sym),s=clean(c.sym);el.style.background=`hsl(${h} 22% 17%)`;el.style.color=`hsl(${h} 55% 80%)`;el.textContent=EMO.test(s)?[...s][0]:s.slice(0,2)}
const rolls=new WeakMap();
const fmtN=(v,dec)=>dec<0?Math.round(v).toLocaleString("en-US"):v.toFixed(dec);
function roll(el,to,dec=0){if(!el)return;const from=rolls.get(el)??0;rolls.set(el,to);if(reduce||from===to){el.textContent=fmtN(to,dec);return}
 const t0=performance.now(),f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/900)),e=1-Math.pow(1-p,3);el.textContent=fmtN(from+(to-from)*e,dec);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const rollAll=(sel,to,dec)=>$$(sel).forEach(e=>roll(e,to,dec));

// Tabs, header and the active nav link
$$(".tabs button").forEach(b=>b.addEventListener("click",()=>{$$(".tabs button").forEach(x=>x.setAttribute("aria-selected",x===b));$$("[data-view]").forEach(v=>v.hidden=v.dataset.view!==b.dataset.tab)}));
const nav=$("[data-nav]"),NL=$$('.navl a[href^="#"]'),NS=NL.map(a=>$(a.getAttribute("href")));
const onScroll=()=>{nav.classList.toggle("on",scrollY>8);let k=0;NS.forEach((sec,i)=>{if(sec&&sec.getBoundingClientRect().top<innerHeight*.45)k=i});NL.forEach((a,i)=>a.classList.toggle("on",i===k))};
addEventListener("scroll",onScroll,{passive:true});onScroll();
// Sections ease in as they scroll into view
{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});$$(".rv").forEach(s=>io.observe(s))}

// A group counts as forming at 3+ launches in 15 minutes. Growth weighs the last 10 minutes most.
function stats(g,now){const all=[...g.coins].sort((a,b)=>a.t-b.t),cs=all.filter(c=>now-c.t<=60*M);
 const n=w=>cs.filter(c=>now-c.t<=w*M).length,n10=n(10),n15=n(15),n30=n(30),n60=cs.length;
 const first=all[0],mins=Math.max(1,Math.round((now-first.t)/M));
 const growth=Math.min(99,Math.round(100*(1-Math.exp(-(n10*.9+(n30-n10)*.25)/4.2))));
 const status=n15>=3?"Forming":n60>=5&&n15>=1?"Peaking":"Cooling";
 return{...g,all,cs,n10,n15,n30,n60,first,mins,bonded:cs.filter(c=>c.bonded).length,vol:cs.reduce((a,c)=>a+c.vol,0),growth,status}}

let snap=null,G=[],lanes=[],hIdx=0,hKey=null,sel=null,seen=new Set(),loaded=false;
async function load(){
 if(SAMPLE)snap=SAMPLE.snapshot();
 else{try{const r=await fetch(API+"/api/groups",{cache:"no-store"});if(!r.ok)throw 0;snap=await r.json()}catch(e){return}}
 const now=Date.now();G=snap.groups.filter(g=>g.coins.length).map(g=>stats(g,now)).filter(g=>g.n60>=3).sort((a,b)=>b.growth-a.growth||b.n60-a.n60);
 if(sel&&!G.find(g=>g.key===sel))sel=null;render();loaded=true}
const cur=()=>G.find(g=>g.key===sel)||G[0];
function select(key,scroll){sel=key;$$(".tabs button")[0].click();render();if(scroll)$("#scan").scrollIntoView({behavior:reduce?"auto":"smooth"})}

function render(){if(!G.length)return;const L=G[0],F=G.filter(g=>g.status==="Forming"),C=cur();
 roll($('[data-f="hour"]'),snap.hour,-1);roll($('[data-f="forming"]'),F.length);
 $('[data-f="fast"]').innerHTML=`${rg(L.label)}<span class="x">×${L.n60}</span>`;
 $('[data-f="fasts"]').innerHTML=`fastest group,<br>${L.n60} in ${L.mins} min`;
 $$('[data-n="fast"]').forEach(e=>e.innerHTML=`${keyHTML(L)} · ${L.n60} in ${L.mins} min`);
 if(snap.lastRead)$$("[data-last]").forEach(e=>e.textContent=utc(snap.lastRead)+" UTC");
 headline(false);renderLead(C);renderLanes(G.slice(0,4));renderFeed(C);renderBoard();renderOrig();renderTable();renderRule(F);renderLog()}

// Headline: cycles through the groups that are forming right now
function headline(step){const F=G.filter(g=>g.status==="Forming");if(!F.length)return;if(step)hIdx=(hIdx+1)%Math.min(3,F.length);if(hIdx>=F.length)hIdx=0;
 const g=F[hIdx],h=$("[data-hh]"),put=()=>{roll($('[data-h="n"]'),g.n60);$('[data-h="k"]').innerHTML=keyHTML(g);$('[data-h="m"]').textContent=g.mins;$('[data-h="mu"]').textContent=g.mins===1?"minute":"minutes";fit()};
 if(hKey!==null&&hKey!==g.key&&!reduce){h.classList.add("sw");setTimeout(()=>{put();h.classList.remove("sw")},260)}else put();hKey=g.key}
function fit(){const h=$("[data-hh]");h.style.fontSize="";let fs=parseFloat(getComputedStyle(h).fontSize),max=h.clientWidth,i=0;while(h.scrollWidth>max+1&&fs>32&&i++<24){fs-=2;h.style.fontSize=fs+"px"}}
addEventListener("resize",fit);

function renderLead(g){const av=$('[data-l="av"]');avatar(av,g.first);
 $('[data-l="key"]').innerHTML=rg(g.label);$('[data-l="tag"]').textContent=g.status;$('[data-l="tag"]').className="tagok "+g.status.toLowerCase();
 $('[data-l="meta"]').textContent=`${KIND[g.kind]} match · original $${clean(g.first.sym)} · ${usdK(g.first.mc)} MC`;
 $('[data-l="checks"]').innerHTML=`<span class="ck ok">${DOTS}${g.n60} launches</span><span class="ck ok">${CLOCK}First: ${g.mins} min ago</span><span class="ck ${g.bonded?"ok":"no"}">${g.bonded?OK:NO}${g.bonded} bonded</span>`;
 roll($('[data-l="score"]'),g.growth);$('[data-l="arc"]').style.strokeDasharray=`${g.growth} 100`;
 $('[data-l="vol"]').textContent=usdK(g.vol)}

// Timeline: one lane per group, every launch a dot on the last 30 minutes. Tap a lane to open it.
const WIN=30*M;
const ro=new ResizeObserver(es=>es.forEach(e=>{const l=lanes.find(x=>x.cv===e.target);if(!l)return;const d=Math.min(2,devicePixelRatio||1);l.W=e.contentRect.width;l.H=e.contentRect.height;l.cv.width=Math.round(l.W*d);l.cv.height=Math.round(l.H*d);l.ctx=l.cv.getContext("2d");l.ctx.setTransform(d,0,0,d,0,0)}));
function renderLanes(top){const box=$("[data-lanes]"),C=cur();
 if(top.map(g=>g.key).join()!==lanes.map(l=>l.g.key).join()){lanes.forEach(l=>ro.unobserve(l.cv));box.innerHTML="";lanes=top.map(g=>{const el=document.createElement("button");el.type="button";el.className="lane";
  el.innerHTML=`<div class="ll"><span class="t"></span><span class="s"></span></div><div class="lc"><canvas></canvas></div>`;el.addEventListener("click",()=>select(el._k));box.appendChild(el);const l={g,el,cv:$("canvas",el)};ro.observe(l.cv);return l})}
 top.forEach((g,i)=>{const l=lanes[i];l.g=g;l.el._k=g.key;l.el.classList.toggle("on",g.key===C.key);$(".t",l.el).innerHTML=rg(g.label);$(".s",l.el).textContent=g.n30})}
const jit=s=>{let h=7;for(const ch of s)h=(h*33+ch.charCodeAt(0))%1000;return h/1000*2-1};
function frame(){const now=Date.now();
 for(const l of lanes){const x=l.ctx;if(!x||!l.W)continue;const W=l.W,H=l.H,cy=H/2,P=7;x.clearRect(0,0,W,H);
  x.fillStyle="rgba(218,237,242,.05)";for(let s=5*M;s<WIN;s+=5*M)x.fillRect(Math.round(P+(W-2*P)*(1-s/WIN)),0,1,H);
  const orig=l.g.first;
  for(const c of l.g.all){if(c.seen>now)continue;const a=now-c.t;if(a<0||a>WIN)continue;const px=P+(W-2*P)*(1-a/WIN),py=cy+jit(c.mint)*(H/2-7),r=Math.min(5.4,2.1+Math.log10(1+c.vol/400)*1.05);
   x.beginPath();x.arc(px,py,r,0,6.2832);x.fillStyle=c===orig||c.bonded?"#99f2e7":"rgba(236,242,244,.74)";x.fill();
   if(c===orig){x.beginPath();x.arc(px,py,r+3,0,6.2832);x.strokeStyle="rgba(153,242,231,.7)";x.lineWidth=1.2;x.stroke()}
   const age=now-(c.seen||0);if(c.seen&&age>=0&&age<2600&&!reduce){x.beginPath();x.arc(px,py,r+2+age/200,0,6.2832);x.strokeStyle=`rgba(160,235,163,${(.55*(1-age/2600)).toFixed(3)})`;x.lineWidth=1;x.stroke()}}}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);

// The selected group's coins: the original first, then the newest copies
function renderFeed(g){const box=$("[data-feed]"),orig=g.first,rest=g.all.filter(c=>c!==orig).sort((a,b)=>b.t-a.t),rows=[orig,...rest.slice(0,3)];
 const order=new Map(g.all.map((c,i)=>[c,i+1]));box.innerHTML="";
 for(const c of rows){const d=document.createElement("a");d.className="fr"+(c===orig?" orig":"");d.href=coinUrl(c);if(!SAMPLE){d.target="_blank";d.rel="noopener"}
  if(seen.has(c.mint)||c===orig||!loaded)d.style.animation="none";
  d.innerHTML=`<span class="side ${c===orig?"buy":""}">${c===orig?"Original":"#"+order.get(c)}</span><span class="fw"><span class="av sm"></span><span class="c"></span><span class="w"></span>${c.bonded?'<span class="bd">Bonded</span>':""}</span><span class="fu"></span><span class="ft"></span>`;
  avatar($(".av",d),c);$(".c",d).textContent=clean(c.name);$(".w",d).textContent="$"+clean(c.sym);$(".fu",d).textContent=usdK(c.mc);$(".ft",d).textContent=ageS(Date.now()-c.t);box.appendChild(d)}
 G.forEach(x=>x.all.forEach(c=>seen.add(c.mint)));
 const more=g.all.length-rows.length;const f=document.createElement("div");f.className="fmore";f.innerHTML=`<span>${more>0?`+${more} more in this group`:"Every coin in this group"}</span><span>MC · age</span>`;box.appendChild(f)}

const stChip=s=>`<span class="st ${s.toLowerCase()}">${s}</span>`;
function renderBoard(){const box=$("[data-lb]");box.innerHTML="";
 G.slice(0,7).forEach((g,i)=>{const d=document.createElement("button");d.type="button";d.className="lbr"+(g.status==="Cooling"?" no":"");d.addEventListener("click",()=>select(g.key));
  d.innerHTML=`<span class="n">${pad(i+1)}</span><span class="coin"><span class="t">${rg(g.label)}</span><small class="kd">${KIND[g.kind]}</small></span><span class="cts">${g.n10} · ${g.n30} · ${g.n60}</span><span class="gr"><span class="track"><i style="width:${Math.max(3,g.growth)}%"></i></span><b>${g.growth}</b></span>${stChip(g.status)}`;box.appendChild(d)})}

function renderOrig(){const box=$("[data-ob]");box.innerHTML="";
 G.slice(0,6).forEach(g=>{const c=g.first,d=document.createElement("a");d.className="obr";d.href=coinUrl(c);if(!SAMPLE){d.target="_blank";d.rel="noopener"}
  d.innerHTML=`<span class="av"></span><span class="on"><b></b><small></small></span><span class="og">${rg(g.label)} <i>×${g.n60}</i></span><span class="oa">${ageS(Date.now()-c.t)}<small>${usdK(c.mc)}</small></span>`;
  avatar($(".av",d),c);$(".on b",d).textContent=clean(c.name);$(".on small",d).textContent=`$${clean(c.sym)} · ${short(c.mint)}`;box.appendChild(d)})}

// 01 Live table
function renderTable(){const box=$("[data-table]");if(!box)return;const C=cur();box.innerHTML="";
 G.slice(0,10).forEach((g,i)=>{const tr=document.createElement("tr");tr.className=(g.key===C.key?"lead1":"")+(g.status==="Cooling"?" fail":"");tr.tabIndex=0;
  tr.innerHTML=`<td class="rk">${pad(i+1)}</td><td><div class="cc"><span class="gk">${rg(g.label)}</span><small>${KIND[g.kind]} · original $${esc(clean(g.first.sym))}</small><span class="ms">${g.n60} launches</span></div></td><td class="num cts">${g.n10} · ${g.n30} · ${g.n60}</td><td class="sb"><div class="track"><i style="width:${Math.max(3,g.growth)}%"></i></div><span>${g.growth} growth</span></td><td class="num vol">${usdK(g.vol)}</td><td class="num bdd">${g.bonded} / ${g.n60}</td><td class="vd">${stChip(g.status)}</td>`;
  const go=()=>select(g.key,true);tr.addEventListener("click",go);tr.addEventListener("keydown",e=>{if(e.key==="Enter")go()});box.appendChild(tr)})}

// 02 The rule: the funnel from every launch read to bonded
function renderRule(F){const all=G.length,inF=F.reduce((a,g)=>a+g.n15,0),grouped=G.reduce((a,g)=>a+g.n60,0)+(snap.small||0),bonded=F.reduce((a,g)=>a+g.bonded,0);
 rollAll('[data-big="forming"]',F.length);rollAll('[data-big="groups"]',all);
 const v={read:snap.hour,grouped,forming:inF,bonded};
 for(const[k,n]of Object.entries(v)){roll($(`[data-fv="${k}"]`),n,-1);const b=$(`[data-fn="${k}"]`);if(b)b.style.width=Math.max(1.5,Math.sqrt(n/Math.max(1,snap.hour))*100)+"%"}}

// 03 Originals
function renderLog(){const box=$("[data-olog]");if(!box)return;box.innerHTML="";
 [...G].sort((a,b)=>b.first.t-a.first.t).slice(0,8).forEach(g=>{const c=g.first,d=document.createElement("div");d.className="slot done";
  d.innerHTML=`<span class="t">${utc(c.t)}<small>${ageS(Date.now()-c.t)} ago</small></span><span class="c"><span class="av sm"></span><b></b><small></small></span><span class="g"><span class="gk"></span>${stChip(g.status)}</span><span class="a">${g.n60-1} copies</span><span class="x"><span class="xl">${short(c.mint)}</span><a href="${coinUrl(c)}"${SAMPLE?"":' target="_blank" rel="noopener"'}>Open ↗</a></span>`;
  avatar($(".av",d),c);$(".c b",d).textContent=clean(c.name);$(".c small",d).textContent="$"+clean(c.sym);$(".gk",d).innerHTML=rg(g.label);box.appendChild(d)})}

// Searching and testing names: clean the text the same way the grouping does
const STOP=new Set("the a an of and on in to for my your our is it this that coin token sol solana pump fun meme memes official real ca dev new first just".split(" "));
function read(s){const t=s.trim(),tick=(t.match(/\$([^\s$]+)/)||[])[1]||"",name=t.replace(/\$[^\s$]+/g," ");
 const em=[...new Set([...t.matchAll(EMOG)].map(m=>m[0]))];
 const raw=name.toLowerCase().replace(EMOG,"").replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter(Boolean);
 return{tick:tick.toLowerCase(),raw,words:raw.filter(w=>!STOP.has(w)&&w.length>1),em,name:raw.join(" ")}}
const norm=s=>clean(s).toLowerCase().replace(/^\$/,"").replace(/\uFE0F/g,"").trim();
function matchGroup(q){const r=read(q);const keys=new Set([...r.words,...r.em.map(norm),r.tick,r.name].filter(Boolean));
 return G.find(g=>keys.has(norm(g.key))||keys.has(norm(g.label)))||G.find(g=>g.all.some(c=>(r.tick&&norm(c.sym)===r.tick)||(r.name&&norm(c.name)===r.name)))}
{const f=$("[data-hck]"),out=$("[data-hres]");
 f.addEventListener("submit",e=>{e.preventDefault();const q=f.q.value.trim();if(!q)return;out.hidden=false;const g=matchGroup(q)||matchGroup("$"+q);
  if(!g){out.innerHTML=`<div class="hm">No group for “${esc(q)}” in the last hour. A group shows up at 3 launches.</div>`;return}
  out.innerHTML=`<div class="hr1"><b>${rg(g.label)}</b><small class="kd">${KIND[g.kind]} group</small><span class="chip ${g.status==="Forming"?"top":"ok"}">${g.status}</span></div>
   <div class="hr2"><span class="ok">${OK}${g.n60} launches in ${g.mins} min</span><span class="${g.bonded?"ok":"no"}">${g.bonded?OK:NO}${g.bonded} bonded</span><span class="ok">${OK}${usdK(g.vol)} volume</span></div>
   <div class="hr3">Original: <b>${esc(clean(g.first.name))}</b> ($${esc(clean(g.first.sym))}), ${ageS(Date.now()-g.first.t)} ago<button type="button" class="hgo">Open in radar ↗</button></div>`;
  $(".hgo",out).addEventListener("click",()=>select(g.key))})}
{const f=$("[data-tst]"),out=$("[data-tsr]");if(f)f.addEventListener("submit",e=>{e.preventDefault();const q=f.q.value.trim();if(!q)return;out.hidden=false;const r=read(q),g=matchGroup(q);
  const toks=[...r.raw.map(w=>`<span class="tk${STOP.has(w)||w.length<2?" off":""}">${esc(w)}</span>`),...r.em.map(x=>`<span class="tk em">${esc(clean(x))}</span>`),r.tick?`<span class="tk">$${esc(r.tick)}</span>`:""].join("");
  out.innerHTML=`<div class="tread"><small>FORMING reads</small><div>${toks||'<span class="tk off">nothing to read</span>'}</div></div>`+(g?
   `<div class="tres"><span class="chip ${g.status==="Forming"?"top":"ok"}">${g.status}</span><p>Joins <b>${keyHTML(g)}</b>: ${g.n60} launches in ${g.mins} min, ${g.bonded} bonded. The original is <b>${esc(clean(g.first.name))}</b> ($${esc(clean(g.first.sym))}).</p><button type="button" class="btn sec2" data-open>Open in radar</button></div>`:
   `<div class="tres"><span class="chip">New</span><p>No group yet. This launch would start one, and it counts as forming once 2 more like it land within 15 minutes.</p></div>`);
  const o=$("[data-open]",out);if(o)o.addEventListener("click",()=>select(g.key,true))});
 if(f){const demo=()=>{if(!G.length)return setTimeout(demo,300);if(!f.q.value){f.q.value="Hearing Rumors $RUMORS";f.requestSubmit()}};demo()}}

// Clock, next read and the 30 s reads
const nextAt=()=>SAMPLE?SAMPLE.next():(Math.floor(Date.now()/3e4)+1)*3e4;
function tick(){const n=new Date(),now=n.getTime();const c=$("[data-clock]");if(c)c.textContent=`${utc(now)} UTC`;
 const left=Math.max(0,Math.ceil((nextAt()-now)/1e3));$$("[data-next]").forEach(e=>e.textContent=`0:${pad(Math.min(30,left))}`);
 if(now>=nextAt()-200&&!tick.busy){tick.busy=true;if(SAMPLE)SAMPLE.read();Promise.resolve(load()).finally(()=>{tick.busy=false})}
 if(n.getUTCSeconds()%7===0&&tick.h!==n.getUTCSeconds()){tick.h=n.getUTCSeconds();headline(true)}}
setInterval(tick,1000);tick();load();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});
if(!SAMPLE){$$("[data-src]").forEach(e=>e.textContent="Live from Jupiter and DexScreener");$$("[data-src2]").forEach(e=>e.textContent="Source: Jupiter, DexScreener")}

// Launch settings
if(CFG.ca){$$("[data-cav]").forEach(c=>{c.textContent=short(CFG.ca);c.title=CFG.ca});$$("[data-ca]").forEach(b=>b.hidden=false);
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
