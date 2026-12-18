// Sample data for the front end until the live reader runs. It behaves like the backend: on every
// read (every 30 s, the first a few seconds after the page opens) new copies join the groups, new
// groups start, and busy coins finish their bonding curve. config.js gets an api URL at launch and
// then this file is not used.
window.FORMING_SAMPLE=(()=>{
 let seed=20261217;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const B58="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
 const mint=()=>{let m="";for(let i=0;i<40;i++)m+=B58[Math.floor(rnd()*58)];return m+"pump"};
 const T0=Date.now(),M=6e4,BOND=69e3;
 // [name, ticker, minutes ago, market cap, volume 1 h, bonded]
 const RAW=[
  {key:"cooked",kind:"word",coins:[["We Are So Cooked","COOKED",12.4,412e3,96e3,1],["Cooked","COOK",11.2,38e3,21e3],["Fully Cooked","FULLY",9.6,121e3,34e3,1],["COOKED","COOKEDX",8.1,9.8e3,4.1e3],["Cooked Season","CSZN",6.3,14e3,6.2e3],["Cooked Dog","CDOG",4.9,7.4e3,3.3e3],["Lets Get Cooked","LGC",3.2,6.1e3,2.6e3],["The Cooked One","THEONE",1.9,5.2e3,1.8e3],["Officially Cooked","OFCL",.35,4.6e3,1.1e3]]},
  {key:"rumors",kind:"word",coins:[["Hearing Rumors","RUMORS",26.2,268e3,61e3,1],["Hearing Rumors","HEARING",24.5,22e3,9.4e3],["heard rumors","HEARD",21,8e3,3.1e3],["Rumors Are True","TRUE",18.3,11e3,4.4e3],["Rumors","RUMOR",14.1,31e3,12e3],["Hearing Rumours","RUMOURS",9.4,11e3,3.9e3],["Just Rumors","JUST",4.2,6.6e3,2.2e3]]},
  {key:"goat",kind:"word",coins:[["Fire Goat","FIREGOAT",38,54e3,18e3],["Year of the Goat","YOTG",30.4,12e3,4.7e3],["Fire Goat 2027","GOAT27",13.2,16e3,6.1e3],["Goat Season","GOATSZN",8,7.9e3,2.9e3],["Lucky Goat","LGOAT",2.3,5.4e3,1.6e3]]},
  {key:"unc",kind:"ticker",label:"$UNC",coins:[["Uncle Sam","UNC",8.9,9.6e3,4.2e3],["Unc Status","UNC",5.1,6.2e3,2.1e3],["Old Man Energy","UNC",1.4,5.1e3,1.3e3]]},
  {key:"quantum",kind:"word",coins:[["Quantum Season","QSZN",58,22e3,7.1e3],["Quantum Dog","QDOG",50,9e3,2.6e3],["quantum","QUANTUM",41,14e3,5.5e3],["Quantum Proof","QPROOF",33,188e3,44e3,1],["Quantum Cat","QCAT",27,8.4e3,2.4e3],["Post-Quantum","PQC",19,19e3,6.6e3],["Quantum Safe","QSAFE",12,7.1e3,2.2e3],["Quantum Bitcoin","QBTC",6,9.9e3,3.8e3]]},
  {key:"twostrangers",kind:"name",label:"TwoStrangers",coins:[["TwoStrangers","TWO",31,146e3,38e3,1],["Two Strangers","STRANGERS",25,18e3,6.4e3],["2 Strangers","2STR",18,7.7e3,2.4e3],["TwoStrangers","TWOSTR",11,9.1e3,3.3e3],["Two Strangers Dog","TSD",5,5.8e3,1.9e3]]},
  {key:"justice",kind:"word",coins:[["Justice For Mitchel Dang","MITCHEL",44,1.8e3,.9e3],["Justice For Mitchel Dang","MITCHEL",43.6,1.7e3,.6e3],["Justice For Mitchel Dang","MITCHEL",43.1,1.7e3,.5e3],["Justice For Miangel","MIANGEL",30,1.7e3,.7e3],["Justice For Michael","MICHAEL",22,1.5e3,.4e3],["Justice For Mimi","MIMI",17,1.3e3,.3e3]]},
  {key:"rune",kind:"word",coins:[["Rune Season","RUNESZN",52,31e3,8.8e3],["RUNE","RUNE",40,12e3,3.9e3],["Bitcoin Rune","BRUNE",29,9.4e3,2.7e3],["Rune Dog","RUNEDOG",20,6.2e3,1.6e3]]},
 ];
 const groups=RAW.map(g=>({key:g.key,kind:g.kind,label:g.label||g.key,coins:g.coins.map(([name,sym,m,mc,vol,b])=>({mint:mint(),name,sym,t:T0-m*M,mc,vol,bonded:!!b,seen:m<.6?T0:0}))}));
 // Copies that land on later reads: the first ones by hand, then made up from parts so it never runs dry
 const NEXT={cooked:[["Cooked Cat","CCAT"],["Already Cooked","ALREADY"],["Cooked Inu","CINU"],["Cooked Again","AGAIN"],["Overcooked","OVER"],["Cooked on Solana","CSOL"],["Mega Cooked","MEGA"]],
  rumors:[["Rumor Has It","RUMORHAS"],["Rumors Confirmed","CONFIRMED"],["Rumor Mill","MILL"],["Hearing Rumors 2","RUMORS2"]],
  goat:[["Goat Mode","GOATMODE"],["Fire Goat CTO","FGCTO"],["Goat Year","GOATYR"]],
  unc:[["Big Unc","UNC"],["Unc Mode","UNC"],["Retired Degen","UNC"]],
  quantum:[["Quantum Pepe","QPEPE"]],twostrangers:[["Three Strangers","THREE"]],
  santa:[["Santa","SANTA"],["Degen Santa","DSANTA"],["Santa on Solana","SSOL"],["Secret Santa","SECRET"],["Santa Inu","SINU"],["Santa Pump","SPUMP"]],
  xmas:[["Xmas","XMAS"],["Degen Xmas","DXMAS"],["Xmas Pump","XPUMP"],["Last Xmas","LASTX"]],
  pengu:[["Pengu Santa","PSANTA"],["Baby Pengu","BPENGU"],["Pengu","PENGU2"],["Pengu Christmas","PXMAS"]]};
 const PARTS={cooked:{w:["Cooked"],a:["Real","Fully","Certified","Based","Little","Super","Mega","Baby"]},
  rumors:{w:["Rumors","Rumor","Rumours"],a:["Hearing","Wild","Just","Fresh","Late","Big","Insider"]},
  goat:{w:["Goat","Fire Goat"],a:["Lucky","Golden","Baby","Based","Little","Mad"]},
  unc:{w:["Unc","Uncle"],a:["Big","Old","Wise","Based"],sym:"UNC"},
  santa:{w:["Santa"],a:["Degen","Based","Baby","Drunk","Real","Little"]},
  xmas:{w:["Xmas"],a:["Big","Degen","Golden","Last"]},
  pengu:{w:["Pengu"],a:["Baby","Santa","Party","Little"]}};
 const NEW=[{at:2,key:"santa",kind:"word"},{at:5,key:"xmas",kind:"word"},{at:9,key:"pengu",kind:"word"}];
 const W={cooked:.3,rumors:.16,goat:.1,unc:.1,quantum:.03,twostrangers:.03,santa:.14,xmas:.08,pengu:.06};
 const made=k=>{const p=PARTS[k];if(!p)return null;const w=pick(p.w),a=pick(p.a),n=rnd()<.5?`${a} ${w}`:`${w} ${a}`;
  const s=p.sym||(a+w).replace(/[^A-Za-z]/g,"").toUpperCase().slice(0,7)||"X";return[n,s]};
 let hour=1206,small=168,reads=0,lastRead=0,nextAt=T0+4e3;
 function read(){const now=Date.now();reads++;lastRead=now;nextAt=now+3e4;
  hour+=9+Math.floor(rnd()*8);small=Math.max(120,Math.min(230,small+Math.round((rnd()-.45)*9)));
  for(const s of NEW)if(s.at===reads&&!groups.find(g=>g.key===s.key))groups.push({key:s.key,kind:s.kind,label:s.key,coins:[]});
  // coins that are trading grow a little; some finish the curve
  for(const g of groups)for(const c of g.coins){const a=(now-c.t)/M;if(a<25&&!c.bonded){c.vol*=1+rnd()*.12;c.mc*=.97+rnd()*.12;if(c.mc>BOND){c.bonded=true;c.mc=Math.max(c.mc,BOND)}}}
  const n=2+(rnd()<.45?1:0)+(rnd()<.2?1:0);
  for(let i=0;i<n;i++){let r=rnd(),k=null;for(const[key,w]of Object.entries(W)){r-=w;if(r<=0){k=key;break}}
   const g=groups.find(x=>x.key===(k||"cooked"));if(!g)continue;const q=NEXT[g.key];const nm=(q&&q.length?q.shift():made(g.key));if(!nm)continue;
   const big=rnd()<.12;g.coins.push({mint:mint(),name:nm[0],sym:nm[1],t:now-rnd()*2.6e4,mc:4.2e3+rnd()*(big?40e3:3e3),vol:600+rnd()*(big?14e3:1600),bonded:false,seen:now+i*650})}
 }
 return{snapshot:()=>({at:Date.now(),hour,small,lastRead,groups}),read,next:()=>nextAt,sample:true};
})();
