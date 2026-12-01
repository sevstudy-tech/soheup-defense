"use strict";
((root)=>{
 const base="https://junoshonen.github.io/Daily_anatomy_web/content/";
 const idok=id=>typeof id==="string"&&id.length>0&&id.length<=512;
 function photo(asset){
  if(typeof asset!=="string"||!asset.startsWith("assets/"))return "";
  const p=asset.slice(7).split("/");
  if(p.some(s=>!s||s==="."||s===".."||/[\\?#\u0000-\u001f]/.test(s))||!/\.(jpe?g|png|webp|gif|avif)$/i.test(p.at(-1)))return "";
  return base+p.map(encodeURIComponent).join("/");
 }
 async function unzip(s){
  if(typeof s!=="string")throw Error("daily/invalid-backup");
  const bytes=Uint8Array.from(atob(s),x=>x.charCodeAt(0));
  return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
 }
 async function readBackup(get,delay=ms=>new Promise(ok=>setTimeout(ok,ms))){
  for(let i=0;i<4;i++){
   const m=await get("main");
   if(!m)return {deck:{},prog:{}};
   if(typeof m.deck==="string")return {deck:await unzip(m.deck),prog:m.prog?await unzip(m.prog):{}};
   if(!Number.isInteger(m.n)||m.n<1||m.n>5000||m.rev==null)throw Error("daily/invalid-backup");
   const shards=[];
   for(let j=0;j<m.n;j+=24)shards.push(...await Promise.all(Array.from({length:Math.min(24,m.n-j)},(_,k)=>get("p"+(j+k)))));
   if(shards.every(s=>s&&s.rev===m.rev&&typeof s.s==="string")){
    const data=JSON.parse(shards.map(s=>s.s).join(""));
    return {deck:data.deck??{},prog:data.prog??{}};
   }
   if(i<3)await delay(300*2**i);
  }
  throw Error("daily/backup-revising");
 }
 function quizzes(deck){
  const cards=new Map(), stack=deck?.root?[deck.root]:[];
  while(stack.length){const folder=stack.pop();if(!folder||typeof folder!=="object")continue;
   if(Array.isArray(folder.folders))stack.push(...folder.folders);
   if(Array.isArray(folder.cards))for(const c of folder.cards){
    if(idok(c?.id)&&typeof c.answer==="string"&&c.answer.trim()&&photo(c.asset)&&!c.cloze)cards.set(c.id,{id:c.id,answer:c.answer.trim(),url:photo(c.asset),bx:c.bx});
   }
  }
  return (Array.isArray(deck?.quizzes)?deck.quizzes:[]).filter(q=>idok(q?.id)&&Array.isArray(q.cardIds)&&["ttang","mcq","short","rtype"].includes(q.type)).map(q=>{
   const photoCards=[...new Set(q.cardIds)].map(id=>cards.get(id)).filter(Boolean);
   const pool=[...new Map(photoCards.map(c=>[c.answer.normalize("NFKC").toLowerCase(),c.answer])).values()];
   return {id:q.id,name:String(q.name||"이름 없는 퀴즈"),type:q.type,cards:photoCards,pool};
  }).filter(q=>q.type==="ttang"?q.cards.length>0:q.cards.length>=2&&q.pool.length>=2);
 }
 const valid=x=>idok(x?.q)&&idok(x?.c)&&["r","w"].includes(x.r)&&Number.isFinite(x.t)&&x.t>0;
 function marks(prog,items=[]){
  const ans=new Map();
  const add=x=>{if(!valid(x))return;let deck=ans.get(x.q);if(!deck)ans.set(x.q,deck=new Map());const cur=deck.get(x.c);if(!cur||cur.t<=x.t)deck.set(x.c,{last:x.r,t:x.t});};
  for(const [q,record] of Object.entries(prog?.qmarks??{}))for(const [c,m] of Object.entries(record??{}))add({q,c,r:m?.last,t:m?.t});
  items.forEach(add);return {get:(q,c)=>ans.get(q)?.get(c),add};
 }
 function options(q,c,random=Math.random){
  const key=c.answer.normalize("NFKC").toLowerCase(),a=q.pool.filter(x=>x.normalize("NFKC").toLowerCase()!==key);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return [c.answer,...a.slice(0,4)];
 }
 function box(b){
  if(!Array.isArray(b)||b.length<4||!b.slice(0,4).every(Number.isFinite))return null;
  if(b.length>=6&&b.slice(0,6).every(Number.isFinite)){
   const [iw,ih,x,y,w,h]=b;
   if(iw>0&&ih>0&&x>=0&&y>=0&&w>0&&h>0&&x<iw&&y<ih)return [x/iw,y/ih,Math.min(w,iw-x)/iw,Math.min(h,ih-y)/ih].map(n=>n*100);
   return null;
  }
  const [x,y,w,h]=b;
  if(x<0||y<0||w<=0||h<=0||x>1||y>1||w>1||h>1)return null;
  return [x,y,Math.min(w,1-x),Math.min(h,1-y)].map(n=>n*100);
 }
 const api={photo,readBackup,quizzes,valid,marks,options,box};
 if(typeof module!=="undefined")module.exports=api;else root.TDDailyCore=api;
})(globalThis);
