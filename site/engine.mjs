// NFC seeding with the NFL tiebreakers through strength of schedule.
// https://www.nfl.com/standings/tie-breaking-procedures
const RAW='NE<SEA SF>LA CHI>CAR TB<CIN NO<DET BUF>HOU BAL>IND CLE<JAX ATL<PIT NYJ>TEN ARI>LAC MIA<LV GB<MIN WAS<PHI DAL<NYG DEN<KC DET<BUF CAR>ATL NO>BAL MIN>CHI CIN>HOU PIT<NE GB>NYJ CLE>TB PHI>TEN JAX<DEN LV>LAC SEA>ARI WAS<DAL MIA<SF IND<KC NYG<LA ATL>GB LAC<BUF CAR<CLE NYJ<DET HOU<IND NE<JAX KC>MIA TEN<NYG CIN<PIT SEA<WAS ARI<SF MIN>TB BAL>DAL LV>NO LA<DEN PHI<CHI PIT<CLE IND>WAS TEN<BAL NE>BUF NYJ<CHI JAX>CIN DAL>HOU ARI<NYG LA>PHI GB>TB MIA<MIN KC>LV LAC<SEA DEN<SF DET<CAR ATL>NO TB>DAL PHI<JAX CHI<GB CIN>MIA LV<NE MIN>NO CLE<NYJ IND<PIT HOU>TEN NYG=WAS DEN>LAC DET>ARI SF>SEA BAL>ATL BUF>LA SEA<DEN HOU>JAX CHI>ATL BAL<CLE TEN>IND NYJ<NE NO>NYG CAR>PHI PIT>TB ARI>LA LAC<KC BUF>LV DAL<GB WAS<SF NE<CHI PIT>NO SF<ATL CIN>BAL TB>CAR NYG>HOU IND<MIN MIA>NYJ CLE>TEN DEN>ARI GB<DET LA>LV KC<SEA DAL>PHI CAR<GB BAL<BUF TEN<CIN ARI>DAL MIN<DET IND<JAX LV>NYJ CLE<PIT ATL<TB LAC<LA KC<DEN NE>MIA PHI<WAS CHI>SEA JAX>BAL CIN>ATL DEN>CAR DAL>IND NYJ<KC DET>MIA CLE<NO NYG>PHI LA>WAS HOU>LAC GB>NE ARI<SEA LV<SF TB<CHI BUF>MIN WAS>NYG NE<DET KC>ATL HOU<CLE MIN>GB MIA<IND CAR>NO BUF>NYJ JAX>TEN LA>ARI SEA>LV SF>DAL PIT<CIN LAC>BAL IND<HOU MIA<BUF BAL<CAR NO<CHI TEN<DAL TB<DET ARI<KC PIT<PHI NYJ>LAC LV<DEN JAX<NYG MIN<SF CIN<WAS GB<LA CHI>DET PHI>DAL KC<BUF DEN<PIT NO<CIN BAL<HOU NYG>IND TEN<JAX NYJ>MIA ATL<MIN NE>LAC WAS>ARI SEA<SF LV>CLE CAR>TB KC>LA DET>ATL JAX<CHI CIN<CLE GB>NO SF>NYG LAC<TB WAS<TEN PHI<ARI MIA<DEN CAR<MIN BUF<NE HOU<PIT DAL<SEA MIN>NE TB>BAL NO<CAR ATL<CLE TEN<DET CHI>MIA DEN>NYJ IND>PHI HOU<WAS LAC>LV KC<CIN NYG<SEA LA<SF BUF>GB PIT<JAX SF>LAC SEA>PHI CHI<BUF CIN<CAR MIA<GB JAX>HOU CLE<NYG BAL=PIT NO>TB IND<TEN ATL>WAS NYJ>ARI DAL<LA DEN>LV DET>MIN NE>KC HOU>PHI GB<CHI BUF>DEN LA<SEA TB>ATL CLE<BAL CIN>IND LAC>MIA WAS>MIN ARI<NO NE<NYJ CAR>PIT TEN<LV SF<KC JAX>DAL NYG<DET';
const DIV={E:['NYG','WAS','DAL','PHI'],N:['CHI','DET','MIN','GB'],S:['CAR','TB','NO','ATL'],W:['SF','SEA','LA','ARI']};
const NFC=Object.values(DIV).flat(),dv=t=>Object.keys(DIV).find(d=>DIV[d].includes(t));
const BASE=RAW.split(' ').map(s=>{const[,a,r,h]=s.match(/^(\w+)([<>=])(\w+)$/);return[a,h,r==='>'?1:r==='<'?0:.5]});
export const GM=[['SEA','CAR',17],['DET','CHI',17],['MIN','NYJ',17],['HOU','GB',17],['LA','TB',17],['NYG','DAL',17],['WAS','JAX',17],['PHI','SF',17],['SEA','LA',18],['CHI','MIN',18],['DET','GB',18],['ATL','CAR',18],['PHI','NYG',18],['DAL','WAS',18],['SF','ARI',18]];
// K: guesses by game index. FIN: real results by AWAY@HOME (1 away win, 0 home win, 0.5 tie); these win over guesses.
export function seeds(K,FIN={}){
 const L={},add=(t,o,v)=>(L[t]??=[]).push([o,v]);
 for(const[a,h,v]of BASE){add(a,h,v);add(h,a,1-v)}
 for(const k in FIN){const[a,h]=k.split('@');if(!GM.some(g=>g[0]===a&&g[1]===h)){add(a,h,FIN[k]);add(h,a,1-FIN[k])}}
 GM.forEach(([a,h],i)=>{const d=FIN[a+'@'+h];if(d!==undefined||K[i]){const v=d??(K[i]===a?1:0);add(a,h,v);add(h,a,1-v)}});
 const pct=(t,f=()=>1)=>{let n=0,s=0;for(const[o,v]of L[t])if(f(o)){n++;s+=v}return n?s/n:0};
 const cnt=(t,f)=>L[t].filter(g=>f(g[0])).length;
 const P={};for(const t in L)P[t]=pct(t);
 const best=(ts,f)=>{const v=ts.map(f),m=Math.max(...v);return ts.filter((_,i)=>v[i]>m-1e-9)};
 const common=ts=>{const s=ts.map(t=>new Set(L[t].map(g=>g[0])));return o=>s.every(x=>x.has(o))};
 const sov=t=>{let n=0,s=0;for(const[o,v]of L[t])if(v===1){n++;s+=P[o]}return n?s/n:0};
 const sos=t=>L[t].reduce((s,g)=>s+P[g[0]],0)/L[t].length;
 function top(ts,div){
  if(ts.length===1)return ts[0];
  const inT=o=>ts.includes(o),conf=t=>pct(t,o=>NFC.includes(o)),cg=common(ts);
  const h2h=()=>{
   if(div||ts.length===2)return ts.every(t=>cnt(t,inT))?best(ts,t=>pct(t,inT)):ts;
   const met=t=>ts.every(o=>o===t||L[t].some(g=>g[0]===o));
   const w=ts.filter(t=>met(t)&&pct(t,inT)===1);if(w.length)return w;
   const r=ts.filter(t=>!(met(t)&&pct(t,inT)===0));return r.length?r:ts};
  const cm=()=>div||ts.every(t=>cnt(t,cg)>=4)?best(ts,t=>pct(t,cg)):ts;
  const steps=div?[h2h,()=>best(ts,t=>pct(t,o=>DIV[dv(t)].includes(o))),cm,()=>best(ts,conf)]:[h2h,()=>best(ts,conf),cm];
  for(const s of steps){const r=s();if(r.length<ts.length)return top(r,div)}
  for(const f of[sov,sos]){const r=best(ts,f);if(r.length<ts.length)return top(r,div)}
  return ts[0]}
 const order=(ts,div)=>{const out=[];ts=[...ts];while(ts.length){
   let c=best(ts,t=>P[t]);
   if(!div){const g={};c.forEach(t=>(g[dv(t)]??=[]).push(t));c=Object.values(g).map(x=>top(x,true))}
   const w=top(c,div);out.push(w);ts=ts.filter(t=>t!==w)}return out};
 const win=Object.values(DIV).map(d=>order(d,true)[0]);
 const all=[...order(win,false),...order(NFC.filter(t=>!win.includes(t)),false)];
 const rec=t=>{let w=0,l=0,d=0;for(const[,v]of L[t])v===1?w++:v===0?l++:d++;return w+'-'+l+(d?'-'+d:'')};
 return{all,rec}}

export function finals(games){const F={};for(const k in games){const r=games[k];if(r.status==='final'&&Number.isInteger(r.away)&&Number.isInteger(r.home))F[k]=r.away>r.home?1:r.away<r.home?0:.5}return F}

// Playoff matchups [id, home, away] for seeds f and picks W. Drops picks that no longer fit.
export function rounds(f,W){
 const sd=t=>f.indexOf(t),by=(a,b)=>sd(a)-sd(b),out=[];
 const ask=(id,h,a)=>{out.push([id,h,a]);if(W[id]!==h&&W[id]!==a)delete W[id];return W[id]};
 const w=[ask('wc0',f[1],f[6]),ask('wc1',f[2],f[5]),ask('wc2',f[3],f[4])];
 if(!w.every(Boolean)){for(const k of['dv0','dv1','ch'])delete W[k];return out}
 w.sort(by);const d=[ask('dv0',f[0],w[2]),ask('dv1',w[0],w[1])];
 if(!d.every(Boolean)){delete W.ch;return out}
 d.sort(by);ask('ch',d[0],d[1]);return out}
