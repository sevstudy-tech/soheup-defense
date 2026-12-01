"use strict";
const TDOperations=(()=>{
const layouts=["auto","mobile","tablet"];
const labels={auto:"자동",mobile:"모바일",tablet:"태블릿"};
const sections=["장·대장","담도·췌장","간질환"];
function frontier(stars){const i=stars.findIndex(v=>!(Number(v)>0));return i<0?stars.length-1:i;}
function coverage(pool,progress){
 let done=0,correct=0;for(const q of pool){const p=progress[q.id];if(p?.attempts>0)done++;if(p?.correct>0)correct++;}
 return {done,correct,left:pool.length-done,total:pool.length,percent:pool.length?Math.round(done*100/pool.length):0};
}
function log(progress,id,index){const r=progress[id]??={attempts:0,correct:0};r.attempts++;if(index===0)r.correct++;}
/* Stable radius and clamped centers keep touch targets on the board at every pad. */
function radial(width,height,px,py,count){
 const size=width<620?48:58,r=width<620?55:67,bound=r+size/2+5,
 clamp=(a,b,v)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v)),x=clamp(bound,width-bound,px),y=clamp(bound,height-bound,py);
 const options=Array.from({length:count},(_,i)=>{
  const angle=count===2?Math.PI+i*Math.PI:(i*Math.PI/3)-Math.PI/2;
  return [x+r*Math.cos(angle),y+r*Math.sin(angle)];
 });
 return {x,y,px,py,options,size};
}
return {frontier,coverage,log,radial,layouts,labels,sections};
})();
