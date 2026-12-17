// Sample data for building the front end. It acts like the live backend: every read (each :00 and :30)
// it returns the grouped launches of the last hour, and a few new copies join the groups.
// When the backend is live, config.js gets an api URL and this file is no longer used.
window.FORMING_SAMPLE=(()=>{
 let seed=20261217;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const B58="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
 const mint=()=>{let m="";for(let i=0;i<40;i++)m+=B58[Math.floor(rnd()*58)];return m+"pump"};
 const T0=Date.now(),M=6e4;
 // [name, ticker, minutes ago, market cap, volume 1 h, bonded]
 const RAW=[
  {key:"®️",kind:"emoji",coins:[["Registered ®️","REG",12.4,412e3,96e3,1],["®️","®️",11.2,38e3,21e3],["Trademark ®️","TM",9.6,121e3,34e3,1],["REGISTERED","REGISTERED",8.1,9.8e3,4.1e3],["®️ Season","RSZN",6.3,14e3,6.2e3],["Registered Dog","RDOG",4.9,7.4e3,3.3e3],["®️coin","R",3.2,6.1e3,2.6e3],["The Registered One","THEONE",1.9,5.2e3,1.8e3],["Officially ®️","OFCL",.35,4.6e3,1.1e3]]},
  {key:"rumors",kind:"word",coins:[["Hearing Rumors","RUMORS",26.2,268e3,61e3,1],["Hearing Rumors","HEARING",24.5,22e3,9.4e3],["heard rumors","HEARD",21,8e3,3.1e3],["Rumors Are True","TRUE",18.3,11e3,4.4e3],["Rumors","RUMOR",14.1,31e3,12e3],["Hearing Rumours","RUMOURS",9.4,11e3,3.9e3],["Just Rumors","JUST",4.2,6.6e3,2.2e3]]},
  {key:"goat",kind:"word",coins:[["Fire Goat","FIREGOAT",38,54e3,18e3],["Year of the Goat","YOTG",30.4,12e3,4.7e3],["Fire Goat 2027","GOAT27",13.2,16e3,6.1e3],["Goat Season","GOATSZN",8,7.9e3,2.9e3],["Lucky Goat","LGOAT",2.3,5.4e3,1.6e3]]},
  {key:"⚠️",kind:"emoji",coins:[["Non-conforming Ticker Alert","⚠️",8.9,9.6e3,4.2e3],["⚠️","WARN",5.1,6.2e3,2.1e3],["Ticker Alert ⚠️","ALERT",1.4,5.1e3,1.3e3]]},
  {key:"quantum",kind:"word",coins:[["Quantum Season","QSZN",58,22e3,7.1e3],["Quantum Dog","QDOG",50,9e3,2.6e3],["quantum","QUANTUM",41,14e3,5.5e3],["Quantum Proof","QPROOF",33,188e3,44e3,1],["Quantum Cat","QCAT",27,8.4e3,2.4e3],["Post-Quantum","PQC",19,19e3,6.6e3],["Quantum Safe","QSAFE",12,7.1e3,2.2e3],["Quantum Bitcoin","QBTC",6,9.9e3,3.8e3]]},
  {key:"twostrangers",kind:"name",label:"TwoStrangers",coins:[["TwoStrangers","TWO",31,146e3,38e3,1],["Two Strangers","STRANGERS",25,18e3,6.4e3],["2 Strangers","2STR",18,7.7e3,2.4e3],["TwoStrangers","TWOSTR",11,9.1e3,3.3e3],["Two Strangers Dog","TSD",5,5.8e3,1.9e3]]},
  {key:"justice",kind:"word",coins:[["Justice For Mitchel Dang","MITCHEL",44,1.8e3,.9e3],["Justice For Mitchel Dang","MITCHEL",43.6,1.7e3,.6e3],["Justice For Mitchel Dang","MITCHEL",43.1,1.7e3,.5e3],["Justice For Miangel","MIANGEL",30,1.7e3,.7e3],["Justice For Michael","MICHAEL",22,1.5e3,.4e3],["Justice For Mimi","MIMI",17,1.3e3,.3e3]]},
  {key:"rune",kind:"word",coins:[["Rune Season","RUNESZN",52,31e3,8.8e3],["RUNE","RUNE",40,12e3,3.9e3],["Bitcoin Rune","BRUNE",29,9.4e3,2.7e3],["Rune Dog","RUNEDOG",20,6.2e3,1.6e3]]},
 ];
 const groups=RAW.map(g=>({key:g.key,kind:g.kind,label:g.label||g.key,coins:g.coins.map(([name,sym,m,mc,vol,b])=>({mint:mint(),name,sym,t:T0-m*M,mc,vol,bonded:!!b,seen:m<.6?T0:0}))}));
 // Copies that land on the next reads, per group, with a weight for how often each group gets one.
 const NEXT={"®️":[["Certified ®️","CERT"],["®️®️®️","RRR"],["Registered Cat","RCAT"],["Trademarked","TMD"],["®️ Inu","RINU"],["Fully Registered","FULL"],["®️ on Solana","RSOL"]],
  rumors:[["Rumor Has It","RUMORHAS"],["Rumors Confirmed","CONFIRMED"],["Rumor Mill","MILL"],["Hearing Rumors 2","RUMORS2"]],
  goat:[["Goat Mode","GOATMODE"],["Fire Goat CTO","FGCTO"],["Goat Year","GOATYR"]],
  "⚠️":[["Alert ⚠️","ALRT"],["⚠️⚠️","WARNWARN"],["Ticker Warning","TWARN"]],
  quantum:[["Quantum Pepe","QPEPE"]],twostrangers:[["Three Strangers","THREE"]]};
 const W={"®️":.42,rumors:.2,goat:.15,"⚠️":.15,quantum:.05,twostrangers:.03};
 let hour=1206;
 function read(){const now=Date.now();hour+=8+Math.floor(rnd()*7);
  for(const g of groups)for(const c of g.coins){const a=(now-c.t)/M;if(a<20){c.vol*=1+rnd()*.06;c.mc*=.985+rnd()*.05}}
  const n=rnd()<.25?2:1;
  for(let i=0;i<n;i++){let r=rnd(),k=null;for(const[key,w]of Object.entries(W)){r-=w;if(r<=0){k=key;break}}k=k||"®️";
   const q=NEXT[k];if(!q||!q.length)continue;const[name,sym]=q.shift();const g=groups.find(x=>x.key===k);
   g.coins.push({mint:mint(),name,sym,t:now-rnd()*2.4e4,mc:4e3+rnd()*2.5e3,vol:500+rnd()*1400,bonded:false,seen:now})}
  // the busiest new coin in the lead group bonds after a few reads
  const lead=groups[0],c=lead.coins.find(x=>x.sym==="®️");if(c&&!c.bonded&&now-T0>9e4){c.bonded=true;c.mc=72e3}
 }
 return{snapshot:()=>({at:Date.now(),hour,groups}),read};
})();
