(function(root){
'use strict';
const cache=new Map();
function merge(a,i){
 if(!Number.isInteger(i)||i<0||i>=a.length-1)throw new RangeError('Adjacent pair required');
 const d=Math.abs(a[i]-a[i+1]);
 return [...a.slice(0,i),...(d?[d]:[]),...a.slice(i+2)];
}
function solve(a){
 if(!a.length)return {min:0,max:0,move:-1,good:0};
 if(a.length===1 || a.reduce((s,x)=>s+x,0)%2)return null;
 const k=a.join(',');if(cache.has(k))return cache.get(k);
 let result=null;
 for(let i=0;i<a.length-1;i++){
  const r=solve(merge(a,i));if(!r)continue;
  if(!result)result={min:r.min+1,max:r.max+1,move:i,good:1};
  else {result.good++;if(r.min+1<result.min){result.min=r.min+1;result.move=i;}result.max=Math.max(result.max,r.max+1);}
 }
 if(cache.size>125000)cache.clear();
 cache.set(k,result);return result;
}
function random(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function generate(seed,n=6,cap=9,hard=0){
 const rand=random(seed); let best=null,score=-Infinity;
 for(let j=0;j<(n>8?32:80);j++){
  const a=Array.from({length:n},()=>1+Math.floor(rand()*cap));
  if(new Set(a).size<2)continue;
  const r=solve(a);if(!r)continue;
  const danger=1-r.good/(n-1), spread=r.max-r.min, eq=a.slice(1).filter((x,i)=>x===a[i]).length;
  const rank=hard*(danger*3+spread*.3)+(1-hard)*(eq*.6-danger*2)+new Set(a).size*.05+rand()*.12;
  if(rank>score){score=rank;best=a;}
 }
 if(best)return best;
 // Guaranteed solution by inserting equal adjacent pairs into a known solution.
 let a=n%2?[1,1,2,2,2]:[2,2];
 if(n%2)a=[1,2,1];
 while(a.length<n){let v=1+Math.floor(rand()*cap), i=Math.floor(rand()*(a.length+1));a.splice(i,0,v,v);}
 return a;
}
const first=[[2,2,3,3,1,1],[1,3,2,4,4,2],[2,4,2,3,3,2]];
// Replace any example that is not solvable; generate all other levels deterministically.
const legacyLevels=Array.from({length:20},(_,i)=>{
 const prev=first[i];return prev&&solve(prev)?prev:generate(17501+i*8191,6,Math.min(9,4+Math.floor(i/4)),i/19);
});
function stars(a,moves,hints){const r=solve(a);return hints===0&&moves<=r.min?3:moves<=r.min+1&&hints<=1?2:1;}
function dateSeed(date){return parseInt(date.replace(/-/g,''),10)*31+731;}
// Every "one chance" chain has exactly one winning adjacent opening.
function oneChance(seed,previous=[]){
 const rand=random(seed),seen=previous.join(',');
 for(let attempt=0;attempt<800;attempt++){
  const n=6, a=Array.from({length:n},()=>1+Math.floor(rand()*9));
  if(a.join(',')===seen||new Set(a).size<3)continue;
  const r=solve(a);if(r&&r.good===1)return a;
 }
 const fallback=[[5,4,5,1,7,6],[2,8,3,3,1,3],[4,5,5,2,8,8]];
 return [...fallback.filter(a=>a.join(',')!==seen)[seed%2]];
}
function parseChain(text){
 if(typeof text!=='string'||text.length>120||!/^\s*\d+(?:[\s,;–—-]+\d+)*\s*$/.test(text))return null;
 const a=text.trim().split(/[\s,;–—-]+/).map(Number);
 if(a.length<4||a.length>10||a.some(x=>!Number.isInteger(x)||x<1||x>12))return null;
 return a;
}
function dailyStreak(data,today){
 const day=86400000, start=Date.parse(today+'T00:00:00Z');
 if(!Number.isFinite(start))return 0;
 let t=start; const date=x=>new Date(x).toISOString().slice(0,10);
 if(!Object.hasOwn(data,date(t)))t-=day;
 let count=0;while(Object.hasOwn(data,date(t))){count++;t-=day;}return count;
}
const campaign=typeof module!=='undefined'?require('./levels.js'):root.EchoCampaign;
const levels=campaign.levels;
const api={merge,solve,generate,levels,legacyLevels,campaign,stars,dateSeed,oneChance,parseChain,dailyStreak};
if(typeof module!=='undefined')module.exports=api;else root.Echo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
