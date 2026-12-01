"use strict";
(()=>{
const {rooms,foes,weapons,armor,tile,sources}=WORLD;
const {T,TAU,random,pixel,ell,circle,poly,alpha,scenery,layout,player,enemy,prop,glow,fxArc}=PIX;
const $=id=>document.getElementById(id), c=$("canvas").getContext("2d"), dl=$("dialog");
const STORE="lowflow-three-seals-v1";
const CASES=window.STUDY, FIRST_REVIEW=4, REVIEW_EVERY=20;
const regionStudy={camp:"gut",wild:"gut",gut:"gut",bile:"bile",vein:"portal",kids:"kids",end:"pan"};
const opposed=["gut","bile","portal","pan","kids","liver"];
const studyMatch={rat:["q4"],thistle:["q0","q2"],hollow:["q1"],shield:["q0","q2"],spore:["q22","q23","q36"],wisp:["q17","q33"],hound:["q11","q12"],cut:["q0","q2"],sluice:["q16","q17","q18","q20"],pressure:["q11","q12","q13","q34"],hollo:["q25","q35"],last:["q21","q38","q39"]};
const clamp=(a,b,d)=>Math.max(b,Math.min(a,d)), len=(x,y)=>Math.hypot(x,y), distance=(a,b)=>len(a.x-b.x,a.y-b.y), toPoint=(x,y)=>({x:x*T+8,y:y*T+8}), ad=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const bossType=e=>e.data.kind.startsWith("boss")||e.data.kind==="final", lvlNeed=lv=>55+lv*24;
const h=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const fresh=()=>({v:1,r:"camp",pos:[12*T+8,16*T+8],cp:{r:"camp",x:10*T+8,y:16*T+8},lv:1,xp:0,hp:100,st:100,gold:0,pots:3,herbs:0,kills:0,deaths:0,opened:{},levers:{},deadBoss:{},seals:{},known:{camp:true},codex:{},weps:["rust"],armors:["cloth"],w:"rust",a:"cloth",smith:0,ended:false,mute:false,calm:false,study:{seen:[],asked:0,right:0,missed:{},off:false}});
function read(){try{
 const s=JSON.parse(localStorage.getItem(STORE));if(!s||s.v!==1||!rooms[s.r]||!Array.isArray(s.pos))return null;return {...fresh(),...s};
}catch{return null}}
let S=read()||fresh(), hadSave=!!read(), started=false, modal="", roomId="camp", room, map, props=[], exits=[], enemies=[], projectiles=[], effects=[], drops=[], pulses=[], cache={}, toastQ=[], camera={x:0,y:0}, currentNear=null;
let reviewIn=FIRST_REVIEW, currentReview=null;
let t=0, then=0, frameDelta=0, shake=0, freeze=0, zoneTimer=0, uiTimer=0, hitStop=0, autoSave=0, restTick=0, victory=false;
let p={x:S.pos[0],y:S.pos[1],hp:S.hp,st:S.st,face:0,rolling:0,inv:0,attackCd:0,combo:0,comboT:0,sprint:false,moving:false,regen:0,swing:null,dodgeDir:0,potCd:0,focus:0,blockMove:0};
let input={keys:new Set(),ax:0,ay:0,sprint:false,id:null,held:{attack:false,heavy:false},actions:new Set()}, seq=0;
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
let ac=null,sfxOK=false,noise=null,musicT=0,beat=0;
function initAudio(){
 if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)();const n=ac.createBuffer(1,Math.floor(ac.sampleRate*.25),ac.sampleRate),data=n.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);noise=n}catch{}
 if(ac&&ac.state!=="running")ac.resume().catch(()=>{});sfxOK=!!ac;
}
function tone(t0,hz,end,len,v,type="sine"){
 if(!sfxOK||S.mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t0+len);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+len);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+len+.015);
}
function grit(v,hz,span=.17){if(!sfxOK||S.mute||!ac||!noise)return;const n=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();n.buffer=noise;f.type="lowpass";f.frequency.value=hz;g.gain.value=v;n.connect(f).connect(g).connect(ac.destination);n.start();n.stop(ac.currentTime+span)}
function sound(w){if(!ac)return;const now=ac.currentTime;
 if(w==="hit"){tone(now,118,53,.19,.17,"triangle");grit(.19,840)}
 if(w==="whiff"){tone(now,180,69,.16,.04,"triangle");grit(.095,630,.13)}
 if(w==="dodge")grit(.16,590,.14);
 if(w==="hurt"){tone(now,151,44,.27,.15,"triangle");grit(.21,400)}
 if(w==="coin")tone(now,659,880,.13,.058,"sine");
 if(w==="block")tone(now,760,264,.18,.09,"square");
 if(w==="level"||w==="seal"||w==="open")for(const [i,f] of (w==="open"?[294,392]:w==="level"?[297,395,495]:[220,294,415,494]).entries())tone(now+i*.075,f,f*.999,.39,.085,"sine");
 if(w==="heal"){tone(now,530,711,.29,.085,"sine");tone(now+.09,785,900,.23,.046)}
}
function ambient(dt){if(!ac||S.mute||!started||document.hidden)return;musicT-=dt;if(musicT>0)return;const a=ac.currentTime, base={camp:82.4,wild:82.4,gut:73.4,bile:98,vein:87.3,kids:77.8,end:65.4}[roomId];musicT=beat++%3===0?1.73:2.12;tone(a,base,base*.999,2.0,.022,"sine");if(beat%4===2)tone(a+.22,base*2.99,base*3,2.15,.014,"triangle")}
function save(){if(!started)return;S.r=roomId;S.pos=[p.x,p.y];S.hp=p.hp;S.st=p.st;try{localStorage.setItem(STORE,JSON.stringify(S));hadSave=true}catch{}}
function maxHp(){return 100+(S.lv-1)*12}
function maxSt(){return 100+(S.lv-1)*5}
function sealed(){return Object.keys(S.seals).length}
function banner(s){const b=$("zone-banner");b.querySelector("b").textContent=s;b.classList.add("on");zoneTimer=1.64}
function toast(s,cls=""){toastQ.push({s,cls,end:t+3.1});if(toastQ.length>3)toastQ.shift();drawToast()}
function drawToast(){$("toast").innerHTML=toastQ.map(q=>'<div class="'+q.cls+'">'+h(q.s)+'</div>').join("")}
function spend(n){if(S.gold<n){toast("은화가 부족하다.","bad");return false}S.gold-=n;return true}
function getXP(n){S.xp+=n;let ups=0;while(S.xp>=lvlNeed(S.lv)){S.xp-=lvlNeed(S.lv++);ups++} if(ups){p.hp=Math.min(maxHp(),p.hp+28+ups*4);p.st=maxSt();toast("레벨 "+S.lv+" · 체력과 기력 한계 상승");sound("level")}}
function acquire(id){
 if(!id)return;
 if(weapons[id]){if(!S.weps.includes(id)){S.weps.push(id);toast("무기 획득 · "+weapons[id].n);sound("open");if(weapons[S.w].tier<weapons[id].tier){S.w=id;toast("자동 장착 · "+weapons[id].n)}}}
 else if(armor[id]){if(!S.armors.includes(id)){S.armors.push(id);toast("방어구 획득 · "+armor[id].n);if(armor[S.a].red<armor[id].red)S.a=id;sound("open")}}
 else if(id.startsWith("sig-")){const k=id.slice(4);if(!S.seals[k]){S.seals[k]=true;toast(({gut:"장벽",bile:"황동",vein:"문맥"})[k]+" 인장을 손에 넣었다.");sound("seal");if(sealed()===3)toast("회목 초소의 아래문이 열렸다.")}}
 else if(id==="herb"){S.herbs++;sound("coin");toast("은잎 풀 +1 · 초소에서 물약으로 교환 가능")}
}
function enter(id,pos=null,opts={}){
 roomId=id;room=rooms[id];map=cache[id]??(cache[id]=layout(room,id));p.x=pos?.x??toPoint(...(room.start||room.camp)).x;p.y=pos?.y??toPoint(...(room.start||room.camp)).y;
 if(solid(p.x,p.y))nearestFree(p);
 $("interact-line").classList.remove("show");$("interact-label").textContent="";document.querySelector(".touch-use").classList.remove("near");p.face=opts.face??0;p.rolling=0;p.inv=opts.protect??.36;p.swing=null;p.attackCd=0;p.blockMove=0;p.focus=0;p.regen=0;
 enemies=room.enemies.map((e,i)=>{const d=foes[e.type], z=toPoint(e.x,e.y);return {...e,...z,hx:z.x,hy:z.y,tag:roomId+"."+i,data:d,hp:d.hp,face:Math.PI,cd:.2,wind:0,dead:false,flash:0,stun:0,ai:"idle",phase:0,choice:0,weak:0,rock:0,aggro:false,shield:null,gate:null,summoned:false}}).filter(e=>!S.deadBoss[e.tag]);
 enemies.forEach(e=>{if(solid(e.x,e.y)){nearestFree(e);e.hx=e.x;e.hy=e.y}});
 drops=[];projectiles=[];effects=[];pulses=[];currentNear=null;restTick=.33;shake=0;
 props=room.props.map(o=>({...o,...toPoint(o.x,o.y)}));
 props.push({id:"fire-"+id,kind:"fire",title:"회목불에서 쉬기",...toPoint(...room.camp)});
 exits=room.exits.map(o=>({...o,...toPoint(o.x,o.y),kind:"exit",title:o.name}));
 S.known[id]=true;camera.x=p.x-$("canvas").width*.5;camera.y=p.y-$("canvas").height*.53;
 if(started&&!opts.quiet){banner(room.n);save();updateHUD(true)}
}
function resize(){const stage=$("game"), w=stage.clientWidth||innerWidth, h=stage.clientHeight||innerHeight;const scale=clamp(Math.min(w,h)/270,1.25,3);$("canvas").width=Math.ceil(w/scale);$("canvas").height=Math.ceil(h/scale);c.imageSmoothingEnabled=false}
function solid(x,y){if(!map)return false;const a=Math.floor(x/T),b=Math.floor(y/T);return a<0||b<0||a>=map.w||b>=map.h||map.grid[b*map.w+a]>1}
function nearestFree(a){const sx=Math.floor(a.x/T),sy=Math.floor(a.y/T);for(let n=1;n<=6;n++)for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){if(Math.abs(x)!==n&&Math.abs(y)!==n)continue;const z=toPoint(sx+x,sy+y);if(!solid(z.x,z.y)){a.x=z.x;a.y=z.y;return true}}return false}
function canStep(x,y,r){return !solid(x-r,y-r)&&!solid(x+r,y-r)&&!solid(x-r,y+r)&&!solid(x+r,y+r)}
function step(a,x,y,r=4){const px=a.x,py=a.y;if(canStep(px+x,py,r))a.x+=x;if(canStep(a.x,py+y,r))a.y+=y;return len(a.x-px,a.y-py)}
function segmentClear(a,b){const n=Math.ceil(distance(a,b)/5);for(let i=1;i<n;i++)if(solid(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
function pathTo(e){
 const ax=Math.floor(e.x/T),ay=Math.floor(e.y/T),bx=Math.floor(p.x/T),by=Math.floor(p.y/T),w=map.w,h=map.h,n=w*h;
 const a=ay*w+ax,b=by*w+bx;if(a===b)return null;const prec=new Int32Array(n);prec.fill(-1);const q=[a];prec[a]=a;
 for(let i=0;i<q.length&&i<600;i++){const v=q[i];if(v===b){let s=b;while(prec[s]!==a&&prec[s]!==s)s=prec[s];return toPoint(s%w,Math.floor(s/w))}
  const x=v%w;for(const j of [x>0?v-1:-1,x<w-1?v+1:-1,v-w,v+w])if(j>=0&&j<n&&prec[j]===-1&&map.grid[j]<=1){prec[j]=v;q.push(j)}
 }
 return null
}
function dest(e){if(segmentClear(e,p)){e.way=null;return p}
 if(!e.way||distance(e,e.way)<4||e.pathT<t){e.way=pathTo(e);e.pathT=t+.33}
 return e.way||p;
}
function closest(){let best=null,m=Infinity;for(const o of [...props,...exits]){if(o.kind==="pad")continue;if((o.kind==="chest"||o.kind==="herb")&&S.opened[o.id])continue;const n=distance(o,p);const lim=o.kind==="exit"?28:o.kind==="fire"?22:20;if(n<lim&&n<m&&segmentClear(p,o)){m=n;best=o}}return best}
function goExit(o){if(o.need==="three"&&sealed()<3){toast("세 인장을 모아야 아래문이 열린다.","bad");return}enter(o.to,toPoint(...o.at));sound("open")}
function rest(o){
 S.cp={r:roomId,x:o.x,y:o.y};S.pots=Math.max(S.pots,3);p.hp=maxHp();p.st=maxSt();
 enter(roomId,{x:o.x,y:o.y},{quiet:true,protect:1.1});restTick=1.1;toast("회목불 · 저장 완료, 체력과 물약 회복");sound("heal");save();updateHUD(true)
}
function interact(){
 if(!started)return;const o=closest();if(!o){toast("가까이 가서 조사할 수 있다.");return}
 switch(o.kind){
 case "exit":goExit(o);break;
 case "fire":rest(o);break;
 case "shop":showShop();break;
 case "npc":case "lore":if(o.kind==="lore")S.codex[o.id]=true;panel("탐험 기록",o.title,'<p>'+h(o.body)+'</p>'+ref(o.ref));save();break;
 case "chest":case "herb":if(!S.opened[o.id]){S.opened[o.id]=true;acquire(o.loot);save()}break;
 case "lever":case "leverbad":
   if(!S.opened[o.id]){S.opened[o.id]=true;S.codex[o.id]=true;if(o.group){S.levers[o.group]=true;getXP(19);toast("지형 기믹 해제 · +19 XP");sound("open")}save()}
   panel("수문",o.title,'<p>'+h(o.body)+'</p>'+ref(o.ref));break;
 case "ending":if(!S.deadBoss["end.1"]){toast("합류점의 주인이 문을 붙들고 있다.","bad");return}finish();break;
 }
}
function action(k){if(!started||dl.open)return;input.actions.add(k)}
function swing(heavy){
 if(p.rolling||p.swing||p.attackCd>0||p.blockMove>.06)return;
 const w=weapons[S.w], cost=w.cost+(heavy?13:0);
 if(p.st<cost){if(t-(p.stWarning||0)>.8){p.stWarning=t;toast("기력 부족. 잠깐 물러나.","bad")}return}
 p.st-=cost;p.regen=.52;p.combo=!heavy&&p.comboT>0?(p.combo%3)+1:1;p.comboT=1.03;
 let dir=p.face, nearest=null,best=999;
 for(const e of enemies){if(e.dead)continue;const d=distance(p,e),f=Math.atan2(e.y-p.y,e.x-p.x);if(d<w.range+e.data.size*.55+9&&ad(f,dir)<.70&&d<best&&segmentClear(p,e)){best=d;nearest=f}}
 if(nearest!==null)dir=nearest;p.face=dir;
 p.swing={dir,heavy,phase:"wind",left:w.wind+(heavy?.12:0),w:S.w,combo:p.combo,strikeT:0};
}
function sparks(x,y,col,num=9,force=1){for(let i=0;i<num;i++){const a=Math.random()*TAU,s=(14+Math.random()*69)*force;effects.push({kind:"spark",x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-.5,col,t:.21+Math.random()*.3,max:.52})}}
function paintFloat(x,y,txt,col){effects.push({kind:"txt",x,y,txt,col,t:.75,max:.75})}
function findDrop(e){
 if(e.type==="shield"&&roomId==="gut"&&!S.armors.includes("guard"))return "guard";
 if(e.type==="pressure"&&!S.armors.includes("night"))acquire("night");
 return e.loot??null;
}
function kill(e){
 e.dead=true;e.hp=0;e.wind=0;e.deadAt=t;S.kills++;const rare=bossType(e),n=e.data.gold;S.gold+=n;getXP(e.data.xp);paintFloat(e.x,e.y-28,"+"+e.data.xp+" XP","#f3d5a0");sparks(e.x,e.y-12,e.data.col,rare?33:13,rare?1.6:1.1);
 const loot=findDrop(e);
 if(rare){
  S.deadBoss[e.tag]=true;acquire(loot);p.hp=Math.min(maxHp(),p.hp+30);pulses=[];projectiles=[];sound("seal");
  if(e.type==="last"){toast("검은 합류점이 잠잠해졌다. 동쪽 문을 조사하라.");victory=true}
 }else if(loot){acquire(loot)}
 else if(random(e.x|0)+random(e.y|0)>.99)drops.push({x:e.x,y:e.y,kind:"herb",a:t});
 save()
}
function checkHit(e,dmg,sw){
 if(!segmentClear(p,e))return false;
 const from=Math.atan2(p.y-e.y,p.x-e.x),front=ad(from,e.face)<1.13;
 if(e.data.kind==="shield"&&!sw.heavy&&front&&e.stun<=0&&e.wind<=0){sound("block");sparks(e.x,e.y-13,"#d8cb97",8);paintFloat(e.x,e.y-25,"막힘","#e8c795");return false}
 if(e.type==="sluice"&&!S.levers.bile&&e.weak<=0&&!sw.heavy)dmg=Math.max(5,Math.round(dmg*.43));
 if(e.type==="last"&&e.shield){dmg=0;if(t-(e.lastHint||0)>.9){e.lastHint=t;paintFloat(e.x,e.y-54,"보호막","#efd0a4");sound("block")}return false}
 if(sw.heavy&&e.data.kind==="shield")e.stun=.72;
 if(sw.heavy&&bossType(e)){e.rock+=dmg>=45?2:1;if(e.rock>=3){e.rock=0;e.stun=1;e.weak=Math.max(e.weak,1.25);e.wind=0;e.ai="idle";paintFloat(e.x,e.y-37,"자세 붕괴","#f3d497")}}
 if(e.weak>0)dmg=Math.round(dmg*1.27);
 e.hp-=dmg;e.flash=.18;e.aggro=true;
 if(!bossType(e)&&e.data.kind!=="shield"){e.stun=sw.heavy?.47:.21;e.wind=0;const a=Math.atan2(e.y-p.y,e.x-p.x);step(e,Math.cos(a)*(sw.heavy?10:4),Math.sin(a)*(sw.heavy?10:4),3)}
 paintFloat(e.x,e.y-e.data.size*1.8,String(dmg),sw.heavy?"#ffcb94":"#f3e6c4");sparks(e.x,e.y-10,"#ecc584",sw.heavy?13:8);if(e.hp<=0)kill(e);return true
}
function strike(sw){
 const w=weapons[sw.w],rr=w.range+(sw.heavy?6:0), arc=w.arc+(sw.heavy?.3:0),base=w.damage+(S.lv-1)*2+S.smith;
 let did=false;effects.push({kind:"slash",x:p.x,y:p.y-5,dir:sw.dir,rr,arc,col:sw.heavy?"#f4bd82":w.col,t:.19,max:.19});
 for(const e of enemies){if(e.dead)continue;const d=distance(p,e),a=Math.atan2(e.y-p.y,e.x-p.x);if(d>rr+e.data.size*.58||ad(sw.dir,a)>arc+(d<15?.65:0))continue;
  let mult=sw.heavy?1.67:sw.combo===3?(["fang","sealbone"].includes(sw.w)?1.55:1.24):1;did=checkHit(e,Math.round(base*mult),sw)||did;}
 if(did){sound("hit");hitStop=sw.heavy?.066:.029;shake=sw.heavy?3.2:1.5}else sound("whiff");
}
function dodge(dx,dy){
 if(p.rolling||p.st<23||p.swing?.phase==="wind"||p.blockMove>.10)return;
 p.swing=null;p.dodgeDir=len(dx,dy)>.03?Math.atan2(dy,dx):p.face;p.face=p.dodgeDir;p.rolling=.286;p.inv=.34;p.st-=23;p.regen=.72;p.attackCd=.27;sound("dodge");sparks(p.x,p.y,"#a1a493",5,.56)
}
function heal(){if(p.potCd>0||!S.pots||p.hp>=maxHp())return;S.pots--;p.potCd=.7;p.hp=Math.min(maxHp(),p.hp+Math.round(maxHp()*.47));sound("heal");sparks(p.x,p.y-7,"#a4c77c",12);paintFloat(p.x,p.y-32,"회복","#bde598");save()}
function damage(n,from){if(p.inv>0||p.rolling||!started||(victory&&roomId==="end")||modal==="death")return;const val=Math.max(3,Math.round(n*(S.calm?.72:1))-armor[S.a].red);
 p.hp=Math.max(0,p.hp-val);p.inv=.68;p.blockMove=.15;p.swing=null;p.attackCd=.17;shake=4;hitStop=.033;sound("hurt");sparks(p.x,p.y-8,"#ce796c",14);paintFloat(p.x,p.y-26,"−"+val,"#ffaf90");
 if(from){const a=Math.atan2(p.y-from.y,p.x-from.x);step(p,Math.cos(a)*8,Math.sin(a)*8,4)}
 if(p.hp<=0)die()
}
function die(){S.deaths++;const loss=Math.floor(S.gold*.15);S.gold-=loss;save();panel("전투 종료","잿불이 아직 남았다",'<p>회목불에서 다시 시작한다. 무기, 레벨과 인장은 그대로다.'+(loss?' 은화 '+loss+'냥을 잃었다.':'')+'</p><div class="sheet-actions">'+button("회목불에서 일어나기","revive","primary")+'</div>',"death")}
function revive(){const z=S.cp||fresh().cp;p.hp=maxHp();p.st=maxSt();S.pots=Math.max(S.pots,3);closePanel(true);enter(z.r,{x:z.x,y:z.y},{protect:1.3});toast("회목불에서 다시 일어났다.");save()}
const padColors={blue:"#90b6f6",green:"#b2e68a",amber:"#f5cd78"},padNames={blue:"파란 핏길",green:"녹색 담즙길",amber:"황색 췌액길"};
function armBoss(e){
 const ratio=e.hp/e.data.hp;
 if(e.type==="last"){
  const stage=ratio<.38?2:ratio<.72?1:0;
  if(stage>e.phase){e.phase=stage;e.shield=stage===1?"green":"blue";e.weak=0;pulses.push({x:e.x,y:e.y,time:.76,end:.76,rad:53,from:e,damage:e.data.hit});toast("보호막 · "+padNames[e.shield]+" 판을 밟아!", "bad");sound("block")}
  if(e.phase>=2&&ratio<.18&&!e.amber){e.amber=true;e.shield="amber";e.weak=0;toast("보호막 · "+padNames.amber+" 판을 밟아!", "bad")}
 }
 else if(ratio<.5&&e.phase===0){e.phase=1;toast(e.data.n+"의 움직임이 빨라졌다.","bad");sparks(e.x,e.y-12,e.data.col,15)}
 if(e.shield){for(const o of props)if(o.kind==="pad"&&o.group===e.shield&&distance(o,p)<16){e.shield=null;e.weak=3.1;e.stun=1.12;e.wind=0;e.ai="idle";toast("정확한 수문 · 보호막 해제");sound("seal");sparks(o.x,o.y-5,padColors[o.group],22);return}}
}
function enemyMove(e,target,speed,dt){
 const d=distance(target,e);
 if(d<.1)return;
 let ax=(target.x-e.x)/d,ay=(target.y-e.y)/d;
 for(const o of enemies)if(o!==e&&!o.dead&&distance(o,e)<13){const n=Math.max(1,distance(o,e));ax+=(e.x-o.x)/n*.48;ay+=(e.y-o.y)/n*.48}
 if(distance(e,p)<9){ax*=.3;ay*=.3}
 const n=Math.max(.7,len(ax,ay));e.moving=step(e,ax/n*speed*dt,ay/n*speed*dt,3)>0.05;
}
function fireBolt(e,dir,vel=122,damage=e.data.hit){const col=e.type==="wisp"?"#efcb71":e.data.col;projectiles.push({x:e.x+Math.cos(dir)*9,y:e.y+Math.sin(dir)*9,vx:Math.cos(dir)*vel,vy:Math.sin(dir)*vel,damage,col,life:1.95,from:e})}
function windEnemy(e,d,kind){
 e.wind=d;e.windMax=d;e.ai=kind;e.lock=e.face;e.moving=false;
}
function enemyStrike(e){
 const k=e.ai,d=distance(e,p),face=Math.atan2(p.y-e.y,p.x-e.x),rel=ad(face,e.lock);
 e.ai="idle";e.choice++;const f=e.data, fast=e.phase?.83:1;
 if(k==="cast"){fireBolt(e,e.lock,136);if(e.type==="spore"){fireBolt(e,e.lock-.26,106,Math.round(f.hit*.72));fireBolt(e,e.lock+.26,106,Math.round(f.hit*.72))}
  else if(e.phase||e.type==="wisp")fireBolt(e,e.lock+.22,118);e.cd=.93*fast;return}
 if(k==="charge"){e.ai="rush";e.burst=.29+(e.type==="pressure"?.10:0);e.cd=.71*fast;e.didRush=false;return}
 if(k==="wave"){
  if(e.type==="hollo"){
   pulses.push({x:e.x,y:e.y,rad:27,time:.54,end:.54,from:e,damage:f.hit},
      {x:e.x,y:e.y,inner:27,rad:55,time:.93,end:.93,from:e,damage:Math.round(f.hit*.84)});
   e.weak=S.levers.kids?1.58:0;e.cd=S.levers.kids?1.58:1.12;return
  }
  const r=e.type==="pressure"? (S.levers.vein?48:73):e.type==="last"?64:e.type==="hollo"?53:44;
  pulses.push({x:e.x,y:e.y,rad:r,time:.43,end:.43,from:e,damage:f.hit});e.cd=.82*fast;if(e.type==="hollo"&&S.levers.kids){e.weak=1.26;e.cd=1.28;}
  if(e.type==="last"&&e.phase>0)for(const v of [-.56,0,.56])fireBolt(e,e.lock+v,92,Math.round(f.hit*.65));return;
 }
 if(d<f.range+e.data.size*.28&&rel<(bossType(e)?1.23:1.05)&&segmentClear(e,p))damage(f.hit,e);
 effects.push({kind:"slash",x:e.x,y:e.y-4,dir:e.lock,rr:f.range,arc:1.07,col:"#d98371",t:.16,max:.16});
 if(e.type==="hollow"&&k==="melee"){windEnemy(e,.34,"follow");return}
 if(bossType(e)){e.weak=e.type==="cut"&&S.levers.gut?1.26:.54;e.cd=(e.type==="cut"&&S.levers.gut?1.12:.74)*fast}
 else e.cd=(e.type==="rat"?.53:.74)*fast;
}
function updateEnemy(e,dt){
 if(e.dead)return;
 e.moving=false;e.cd=Math.max(0,e.cd-dt);e.flash=Math.max(0,e.flash-dt);e.weak=Math.max(0,e.weak-dt);
 const d=distance(e,p), f=e.data,k=f.kind,b=bossType(e), speed=f.speed*(e.phase?1.13:1);
 if(b&&e.aggro)armBoss(e);
 if(e.stun>0){e.stun-=dt;return}
 if(e.ai==="rush"){
  const v=e.type==="pressure"?206:174;
  step(e,Math.cos(e.lock)*v*dt,Math.sin(e.lock)*v*dt,3);e.burst-=dt;e.moving=true;
  if(!e.didRush&&distance(e,p)<f.size+7){e.didRush=true;damage(f.hit,e);e.burst=Math.min(e.burst,.07)}
  if(e.burst<=0){e.ai="idle";e.weak=b?.72:0;
   if(e.type==="thistle"){const x=e.x+Math.cos(e.lock)*27,y=e.y+Math.sin(e.lock)*27;if(canStep(x,y,4))pulses.push({x,y,rad:16,time:.56,end:.56,from:e,damage:Math.round(f.hit*.82)})}
  }
  return
 }
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.wind=0;enemyStrike(e)}return}
 if(!e.aggro&&d<(b?136:k==="cast"?137:96)&&segmentClear(e,p)&&restTick<=0)e.aggro=true;
 if(!e.aggro)return;
 if(!b&&d>230&&len(e.x-e.hx,e.y-e.hy)>85){e.aggro=false;e.x=e.hx;e.y=e.hy;e.hp=f.hp;return}
 e.face=Math.atan2(p.y-e.y,p.x-e.x);
 if(e.weak>.12)return;
 const los=segmentClear(e,p);
 if(e.cd<=0&&los){
  if(k==="cast"&&d<f.range){windEnemy(e,f.wind,"cast");return}
  if(k==="charge"&&d<f.range){windEnemy(e,f.wind,"charge");return}
  if(b&&d<Math.min(106,f.range+30)){
   let what="melee";
   if(e.type==="last")what=e.choice%3===0?"wave":e.choice%3===1?"charge":"melee";
   if(e.type==="pressure")what=e.choice%3===0?"charge":"wave";
   if(e.type==="sluice"&&e.choice%3===0)what="wave";
   if(e.type==="hollo")what=e.choice%3===0?"wave":e.choice%3===1?"charge":"melee";
   if(e.type==="cut"&&e.phase&&e.choice%3===2)what="wave";
   if(what!=="melee"||d<f.range){windEnemy(e,f.wind*(e.phase?.92:1),what);return}
  }
  if(!b&&k!=="cast"&&d<f.range){windEnemy(e,f.wind,"melee");return}
 }
 if(k==="cast"&&los&&d<47){enemyMove(e,{x:e.x-(p.x-e.x),y:e.y-(p.y-e.y)},speed*.83,dt);return}
 if(k==="cast"&&los&&d<f.range*.83)return;
 if(b&&d<f.range*.73&&los)return;
 if(!b&&d<f.range*.8&&los&&k!=="charge")return;
 enemyMove(e,dest(e),speed,dt);
}
function handleMove(dt){
 const q=input.keys;
 let x=input.ax+Number(q.has("d")||q.has("arrowright"))-Number(q.has("a")||q.has("arrowleft")), y=input.ay+Number(q.has("s")||q.has("arrowdown"))-Number(q.has("w")||q.has("arrowup"));
 const n=len(x,y);if(n>1){x/=n;y/=n}
 if(input.actions.has("use")){interact();if(dl.open){input.actions.clear();return}}
 if(input.actions.has("heal"))heal();
 if(input.actions.has("dodge"))dodge(x,y);
 if(input.actions.has("heavy")||input.held.heavy)swing(true);
 else if(input.actions.has("attack")||input.held.attack)swing(false);
 input.actions.clear();
 const walk=n>.09;
 p.moving=false;p.inv=Math.max(0,p.inv-dt);p.attackCd=Math.max(0,p.attackCd-dt);p.comboT=Math.max(0,p.comboT-dt);p.regen=Math.max(0,p.regen-dt);p.potCd=Math.max(0,p.potCd-dt);p.blockMove=Math.max(0,p.blockMove-dt);
 if(p.rolling>0){
  p.rolling=Math.max(0,p.rolling-dt);step(p,Math.cos(p.dodgeDir)*212*dt,Math.sin(p.dodgeDir)*212*dt,4);p.moving=true;
  if(Math.floor(t*35)%4===1)effects.push({kind:"trail",x:p.x,y:p.y,t:.138,max:.138,col:"#94aa8b"});
 }else{
  p.sprint=walk&&!p.swing&&p.st>16&&(q.has("shift")||input.sprint);
  if(p.sprint){p.st=Math.max(0,p.st-dt*17);p.regen=.34}
  if(walk&&p.blockMove===0){if(!p.swing)p.face=Math.atan2(y,x);
   const v=(p.sprint?104:76)*(p.swing?.phase==="wind"?.39:p.swing?.phase==="recover"?.63:1);
   p.moving=step(p,x*v*dt,y*v*dt,4)>.05;
  }
 }
 if(!p.regen&&!p.rolling)p.st=Math.min(maxSt(),p.st+dt*(p.swing?9:30));
 if(p.swing){
  const a=p.swing;a.left-=dt;
  if(a.left<=0&&a.phase==="wind"){a.phase="recover";a.strikeT=t;a.left=weapons[a.w].recover+(a.heavy?.14:0);strike(a)}
  else if(a.left<=0){p.swing=null;p.attackCd=.015}
 }
}
function stepWorld(dt,elapsed=dt){
 if(!started||dl.open||document.hidden)return;
 reviewIn=Math.max(0,reviewIn-elapsed);
 if(!S.study.off&&reviewIn<=.00001){openReview();return}
 if(hitStop>0){hitStop-=dt;return}
 t+=dt;ambient(dt);restTick=Math.max(0,restTick-dt);
 handleMove(dt);if(dl.open)return;
 for(const e of enemies){updateEnemy(e,dt);if(dl.open)return}
 for(const b of projectiles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(solid(b.x,b.y))b.life=0;
  if(b.life>0&&distance(b,p)<9){damage(b.damage,b.from);b.life=0;}}
 projectiles=projectiles.filter(b=>b.life>0);
 for(const q of pulses){q.time-=dt;if(q.time<=0&&!q.done){q.done=true;q.fx=.25;if(distance(q,p)<q.rad&&distance(q,p)>=(q.inner??0)&&segmentClear(q,p))damage(q.damage,q.from);sparks(q.x,q.y-6,q.from.data.col,11);}}
 pulses=pulses.filter(q=>q.time>-.26);
 for(const f of effects){f.t-=dt;if(f.kind==="spark"){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-dt*3;f.vy*=1-dt*3}else if(f.kind==="txt")f.y-=dt*13;}
 effects=effects.filter(f=>f.t>0);shake=Math.max(0,shake-dt*12);
 drops=drops.filter(d=>{if(distance(d,p)<15){S.herbs++;sound("coin");paintFloat(d.x,d.y-14,"은잎 +1","#e4dfac");return false}return true});
 let near=closest();if(near!==currentNear){currentNear=near;const hb=$("interact-line");hb.classList.toggle("show",!!near);$("interact-label").textContent=near?.title||"";document.querySelector(".touch-use").classList.toggle("near",!!near)}
 if(toastQ[0]?.end<t){toastQ=toastQ.filter(o=>o.end>=t);drawToast()}
 if(zoneTimer>0){zoneTimer-=dt;if(zoneTimer<=0)$("zone-banner").classList.remove("on")}
 autoSave+=dt;if(autoSave>6){autoSave=0;save()}
 uiTimer-=dt;if(uiTimer<=0){uiTimer=.10;updateHUD()}
}
function colorFor(o){return o.kind==="pad"?padColors[o.group]:o.kind==="lever"?"#e8b06b":o.kind==="exit"?"#d6b982":"#e3c08d"}
function showFX(f,now){
 if(f.kind==="spark"){alpha(c,clamp(f.t/f.max,.1,1),()=>pixel(c,f.col,f.x,f.y,1+Math.floor(f.t*7),1+Math.floor(f.t*5)));return}
 if(f.kind==="trail"){alpha(c,f.t/f.max*.4,()=>ell(c,f.x,f.y,8,4,f.col));return}
 if(f.kind==="slash"){fxArc(c,f.x,f.y,f.dir,f.rr+(1-f.t/f.max)*5,f.arc,f.col,f.t/f.max*.84);return}
 if(f.kind==="txt"){
  c.save();c.globalAlpha=Math.min(1,f.t*3);c.textAlign="center";c.font="800 10px system-ui, sans-serif";c.shadowColor="#0e1414";c.shadowOffsetY=1;c.shadowBlur=2;c.fillStyle=f.col;c.fillText(f.txt,Math.round(f.x),Math.round(f.y));c.restore();
 }
}
function telegraph(e){
 if(!e.wind||e.dead)return;const d=e.data,k=e.ai,q=1-e.wind/e.windMax,a=e.lock;
 if(k==="charge"||k==="cast"){
  const r=k==="cast"?Math.min(120,d.range):Math.min(82,d.range);const nx=Math.cos(a),ny=Math.sin(a);
  poly(c,[[e.x-ny*6,e.y+nx*6],[e.x+nx*r-ny*6,e.y+ny*r+nx*6],[e.x+nx*r+ny*6,e.y+ny*r-nx*6],[e.x+ny*6,e.y-nx*6]],"rgba(216,94,74,"+(.15+q*.38)+")","#b27469");
 }else if(k==="wave"){
  c.beginPath();c.ellipse(e.x,e.y,33+q*7,28+q*7,0,0,TAU);c.fillStyle="rgba(202,103,90,"+(.13+q*.25)+")";c.fill();c.strokeStyle="#c78273";c.stroke();
 }else fxArc(c,e.x,e.y,a,d.range+.5,1.10,"#e58e74",.30+q*.40)
}
function titlePan(now){const a=toPoint(11,15);p.x=a.x+4;p.y=a.y+20;p.face=-.8;camera.x=a.x-$("canvas").width*.49+Math.sin(now*.13)*14;camera.y=a.y-$("canvas").height*.44}
function render(now,dt){
 const w=$("canvas").width,h=$("canvas").height;if(!map)return;
 if(started){const targetX=p.x-w*.5+Math.cos(p.face)*9,targetY=p.y-h*(w<h?.47:.51);
  camera.x+=(targetX-camera.x)*Math.min(1,dt*10);camera.y+=(targetY-camera.y)*Math.min(1,dt*10);
 }else titlePan(now);
 let cx=Math.round(camera.x),cy=Math.round(camera.y);
 if(shake>0&&!reduce.matches){cx+=Math.round((Math.random()-.5)*shake);cy+=Math.round((Math.random()-.5)*shake)}
 c.fillStyle=tile[room.theme].fog;c.fillRect(0,0,w,h);c.save();c.translate(-cx,-cy);
 c.drawImage(map.canvas,0,0);
 const visible=(x,y,pad=35)=>x>=cx-pad&&x<=cx+w+pad&&y>=cy-pad&&y<=cy+h+pad;
 for(const a of map.water)if(visible(a.x,a.y,12)){
  const vv=(now*.8+a.r*8)%1;alpha(c,.25*vv,()=>pixel(c,tile[room.theme].accent,a.x+(vv*8|0),a.y+6,2+(a.r*4|0),1));
 }
 for(const d of drops)if(visible(d.x,d.y))prop(c,{...d,kind:"herb"},now,false);
 for(const e of enemies)if(visible(e.x,e.y))telegraph(e);
 for(const q of pulses)if(visible(q.x,q.y,80)){
  const fade=q.time>0?.20+(1-q.time/q.end)*.19:.31*(1+q.time/.26);
  alpha(c,fade,()=>{
   if(q.inner){c.beginPath();c.ellipse(q.x,q.y,q.rad,q.rad*.92,0,0,TAU);c.ellipse(q.x,q.y,q.inner,q.inner*.92,0,0,TAU,true);c.fillStyle=q.time>0?"#d97063":"#efab8b";c.fill("evenodd")}
   else ell(c,q.x,q.y,q.rad,q.rad*.92,q.time>0?"#d97063":"#efab8b");c.beginPath();c.ellipse(q.x,q.y,q.rad,q.rad*.92,0,0,TAU);c.strokeStyle="#ffcfac";c.lineWidth=2;c.stroke();c.lineWidth=1});
 }
 const boss=enemies.find(e=>!e.dead&&bossType(e));
 const actors=[{kind:"pc",x:p.x,y:p.y},...props,...exits,...map.deco,...enemies.map(o=>({...o,kind:"enemy"}))].filter(o=>visible(o.x,o.y,65)).sort((a,b)=>a.y-b.y);
 for(const o of actors){
  if(o.kind==="pc"){player(c,p,weapons[S.w],armor[S.a],now);continue}
  if(o.kind==="enemy"){
   if(!o.dead||t-o.deadAt<9){
    if(o.shield){const col=padColors[o.shield];glow(c,o.x,o.y-24,42,col,.45);c.beginPath();c.ellipse(o.x,o.y-11,28,19,0,0,TAU);c.strokeStyle=col;c.stroke()}
    enemy(c,o,now);
    if(!o.dead&&o.aggro&&!bossType(o)){pixel(c,"#16161d",o.x-10,o.y-o.data.size*2.28-3,20,3);pixel(c,"#ca8176",o.x-9,o.y-o.data.size*2.28-2,18*o.hp/o.data.hp,1)}
    if(o.weak>0&&!o.dead){const dx=Math.sin(now*8)*7;pixel(c,"#f5d39e",o.x+dx,o.y-o.data.size*2.49,2,2)}
   }continue
  }
  if(o.kind==="bonfire"){glow(c,o.x,o.y-8,48,"#e88348",.44+Math.sin(now*6+o.x)*.095);scenery(c,o,now);continue}
  if(o.kind==="fire")continue;
  if(o.theme){scenery(c,o,now);continue}
  if((o.kind==="herb")&&S.opened[o.id])continue;
  const active=o.kind==="ending"?!!S.deadBoss["end.1"]:o.kind==="exit"?(o.need==="three"&&sealed()<3):o.kind==="pad"?false:!!S.opened[o.id];
  if(o.kind==="pad")glow(c,o.x,o.y,23,colorFor(o),boss?.shield===o.group?.50:.15);
  if(o===currentNear)glow(c,o.x,o.y-7,23,colorFor(o),.29);
  prop(c,o,now,active,boss?.shield===o.group);
 }
 for(const b of projectiles)if(visible(b.x,b.y)){alpha(c,.5,()=>ell(c,b.x-b.vx*.039,b.y-b.vy*.039-6,6,3,b.col));pixel(c,b.col,b.x-2,b.y-8,4,4);glow(c,b.x,b.y-6,15,b.col,.26)}
 for(const f of effects)if(visible(f.x,f.y,65))showFX(f,now);
 for(let i=0;i<(roomId==="end"?33:21);i++){const x=cx+(random(i*773+11)*w+(now*(.8+i%5))%w)%w,y=cy+(random(i*347+17)*h+(Math.sin(now*.33+i)*9+h)%h)%h;alpha(c,.25+Math.sin(now+i)*.14,()=>pixel(c,tile[room.theme].accent,x,y,1,1))}
 c.restore();
 if(started&&p.hp/maxHp()<.25&&!reduce.matches){const f=.07+Math.sin(now*5)*.045;c.fillStyle="rgba(159,38,35,"+f+")";c.fillRect(0,0,w,h)}
}
function updateHUD(force=false){
 const pct=(curr,max)=>clamp(curr/max*100,0,100)+"%";
 $("lv").textContent="Lv. "+S.lv;$("zone").textContent=room.n;$("hpbar").style.width=pct(p.hp,maxHp());$("hptext").textContent=Math.ceil(p.hp)+" / "+maxHp();$("stbar").style.width=pct(p.st,maxSt());$("xpbar").style.width=pct(S.xp,lvlNeed(S.lv));$("xptext").textContent="XP "+S.xp+" / "+lvlNeed(S.lv);$("coin").textContent="◈ "+S.gold;$("potions").textContent=S.pots;$("equip-label").textContent=weapons[S.w].n+" · 물약 "+S.pots;
 const nearFoe=studyEnemy();
 $("study-clock").textContent=S.study.off?"복습 끔 · 메뉴에서 켜기":"소흡 복습 "+Math.max(0,Math.ceil(reviewIn))+"초 · "+S.study.right+" 정답";
 $("study-foe").hidden=!nearFoe;$("study-foe").textContent=nearFoe?"적: "+nearFoe.data.n:"";
 $("seal-row").innerHTML=["gut","bile","vein"].map(k=>S.seals[k]?"<i>◆</i>":"◇").join("");
 $("objective").textContent=S.ended?"세 물길에 새벽이 돌아왔다":sealed()<3?"세 인장 찾기 "+sealed()+"/3":roomId==="end"?(victory?"동쪽의 새벽문 조사":"검은 합류점의 주인을 쓰러뜨려라"):"회목 초소 아래문에서 합류점으로";
 const e=enemies.find(o=>!o.dead&&bossType(o)&&o.aggro);
 $("boss").hidden=!e;
 if(e){$("bossname").textContent=e.data.n;$("bossbar").style.width=pct(e.hp,e.data.hp);$("bosstip").textContent=e.shield?padNames[e.shield]+" 판을 밟아 보호막 해제":e.weak>0?"자세가 무너졌다 · 공격 기회":e.type==="sluice"&&!S.levers.bile?"닫힌 총담관의 보호막 · 본관 밸브 또는 강공격":e.type==="pressure"&&!S.levers.vein?"우회 수문을 열면 압력 파동이 작아진다":""}
}
const button=(txt,act,cls="chip",disabled=false)=>'<button type="button" class="'+cls+'" data-do="'+act+'"'+(disabled?" disabled":"")+'>'+h(txt)+'</button>';
function ref(k){const r=sources[k];return r?'<p class="ref"><a href="'+r[1]+'" target="_blank" rel="noopener">'+h(r[0])+' ↗</a></p>':""}
function studyEnemy(){
 let chosen=null, best=116;
 for(const e of enemies){if(e.dead||!e.aggro)continue;const d=distance(e,p);if(d<best){chosen=e;best=d}}
 return chosen;
}
function reviewNext(e){
 const memo=S.study;
 if(memo.seen.length>=CASES.length)memo.seen=[];
 const left=CASES.filter(q=>!memo.seen.includes(q.id));
 const shift=Math.floor(memo.asked/2)%opposed.length;
 const area=memo.asked%2===0?(e?.data.area??regionStudy[roomId]):opposed[shift];
 const exact=new Set(studyMatch[e?.type]??[]);
 return (memo.asked%2===0?left.find(q=>exact.has(q.id)):null)??left.find(q=>q.area===area)??left[0];
}
function openReview(){
 if(!started||dl.open||S.study.off)return;
 const e=studyEnemy(),q=reviewNext(e); if(!q)return;
 const order=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 currentReview={q,e,order,answered:false};reviewIn=REVIEW_EVERY;
 S.study.seen.push(q.id);S.study.asked++;save();
 const note=e?'<p class="study-foe-note"><strong>'+h(e.data.n)+'</strong> · '+h(e.data.concept)+'</p>':'';
 panel("전투 일시정지 | "+q.topic,q.title,note+'<p>'+h(q.setup)+'</p><h3 class="study-question">'+h(q.question)+'</h3>'+
 '<div class="study-options">'+order.map((id,j)=>'<button type="button" data-do="study:'+id+'"><b>'+(j+1)+'</b><span>'+h(q.options[id])+'</span></button>').join("")+
 '</div><div class="sheet-actions">'+button("넘기기","study:skip")+'</div>',"study");
}
function resolveReview(id){
 const r=currentReview;if(!r||r.answered||modal!=="study")return;
 const skip=id==="skip";if(!skip&&!/^[012]$/.test(id))return;
 r.answered=true;const ok=id==="0",q=r.q;
 let reward="";
 if(ok){S.study.right++;delete S.study.missed[q.id];getXP(8);p.st=Math.min(maxSt(),p.st+22);
  if(r.e&&!r.e.dead){r.e.wind=0;r.e.ai="idle";r.e.stun=Math.max(r.e.stun,1);r.e.weak=Math.max(r.e.weak,1.35);reward=" · 가까운 적이 잠시 빈틈을 보인다";}
  reward="XP +8 · 기력 회복"+reward;sound("seal");
 }else if(!skip)S.study.missed[q.id]=true;
 panel("전투 일시정지 | "+q.topic,ok?"정답":skip?"이번 문제 해설":"정답은 이쪽",
 '<div class="study-feedback'+(ok?"":" miss")+'"><strong>'+h(q.options[0])+'</strong><p>'+h(q.explain)+'</p></div>'+
 (r.e?'<p class="study-foe-note"><strong>'+h(r.e.data.n)+'</strong><br>'+h(r.e.data.hint)+'</p>':'')+
 (reward?'<p>'+h(reward)+'</p>':'<p>전투 페널티는 없어.</p>')+
 (q.source?'<p class="ref"><a target="_blank" rel="noopener" href="'+q.source[1]+'">'+h(q.source[0])+'</a></p>':'')+
 '<div class="sheet-actions">'+button("전투로 돌아가기","close","primary")+'</div>',"study-feedback");
 save();updateHUD();
}
function clearInput(){input.keys.clear();input.actions.clear();input.held.attack=false;input.held.heavy=false;input.ax=0;input.ay=0;input.id=null;input.sprint=false;$("stick-core").style.transform=""}
function panel(label,title,html,mode="normal"){
 modal=mode;dl.dataset.mode=mode;$("panel-tag").textContent=label;$("panel-body").innerHTML="<h2>"+h(title)+"</h2>"+html;$("close").hidden=mode==="death"||mode==="study";
 clearInput();if(!dl.open)dl.showModal()
}
function closePanel(force=false){if(modal==="death"&&!force)return;if(modal==="study"&&!force)return resolveReview("skip");dl.close();modal="";currentReview=null;clearInput()}
function showHelp(){
 panel("훈련 교범","사냥꾼의 조작법",
 '<div class="manual"><div><b>방향키 / WASD</b><br>이동 · Shift 질주</div><div><b>왼쪽 조이스틱</b><br>이동 · 끝까지 밀어 질주</div><div><b>J 또는 왼쪽 클릭</b><br>공격 · 길게 눌러 연격</div><div><b>K 또는 오른쪽 클릭</b><br>강공격 · 방패에 유리</div><div><b>Space</b><br>이동 중인 방향으로 회피</div><div><b>E / Q</b><br>조사 / 회복 물약</div></div><h3>살아서 돌아오는 법</h3><p>붉은 예고가 뜨면 옆으로 굴러. 기력이 모자라면 다시 공격하기 전에 잠깐 쉬어. 회목불과 상자, 표지판 옆에서 조사 버튼을 눌러.</p><p>순찰 시작 직후 첫 문제가 나오고, 이후 플레이 시간 20초마다 소흡 문제를 만나. 전투는 잠시 멈추고, 맞히면 XP와 기력을 얻어. 넘겨도 해설은 볼 수 있어.</p><p>부활하면 레벨·무기·인장은 남고 은화 일부만 잃어. 전투가 계속 어려우면 메뉴의 탐험 모드를 켜면 받는 피해가 줄어.</p>')
}
function showMenu(){
 panel("일시정지","회목 일지",
 '<p>현재 지역까지 저장했어. 이어하기는 같은 브라우저에서 할 수 있어.</p><div class="rows">'+
 '<button class="item" data-do="mute"><b>배경음과 효과음</b><em>'+(S.mute?"끔":"켬")+'</em></button>'+
 '<button class="item" data-do="calm"><b>탐험 모드</b><em>'+(S.calm?"켜짐":"꺼짐")+'</em></button>'+
 '<button class="item" data-do="study-toggle"><b>20초 소흡 복습</b><em>'+(S.study.off?"꺼짐":"켜짐")+'</em></button>'+
 '<button class="item" data-do="help"><b>조작법</b><em>열기</em></button><button class="item" data-do="journal"><b>찾은 탐험 기록</b><em>'+Object.keys(S.codex).length+'장</em></button>'+
 '</div><div class="sheet-actions">'+button("계속하기","close","primary")+button("타이틀로","title")+'</div>');save()
}
function showBag(){
 let weps=S.weps.filter(id=>weapons[id]).map(id=>{const w=weapons[id];return '<button class="item '+(S.w===id?"current":"")+'" data-do="equip:'+id+'"><span><b>'+h(w.n)+'</b><small>'+h(w.desc)+'</small></span><em>'+(S.w===id?"장착 · ":"")+'공격 '+(w.damage+S.smith+(S.lv-1)*2)+'</em></button>'}).join("");
 let ar=S.armors.filter(id=>armor[id]).map(id=>'<button class="item '+(S.a===id?"current":"")+'" data-do="armor:'+id+'"><b>'+h(armor[id].n)+'</b><em>'+(S.a===id?"장착 · ":"")+'피해 −'+armor[id].red+'</em></button>').join("");
 panel("장비함","순찰자의 배낭",'<p>물약 '+S.pots+'병 · 은잎 풀 '+S.herbs+'개 · 은화 '+S.gold+'냥</p><h3>무기 · 눌러서 장착</h3><div class="rows">'+weps+'</div><h3>방어구</h3><div class="rows">'+ar+'</div>');
}
function showMap(){
 const row=(id,pos)=>{const r=rooms[id];return '<div class="item '+(roomId===id?"current":"")+'" style="grid-area:'+pos+'"><b>'+(id==="kids"&&!S.known.kids?"미지의 수로":r.n)+'</b><small>'+(roomId===id?"현재 위치":id==="end"&&sealed()<3?"인장 셋 필요":S.known[id]?"발견":"미탐험")+'</small></div>'}
 const schema={camp:"2 / 1",wild:"2 / 2",gut:"1 / 2",bile:"2 / 3",vein:"3 / 2",kids:"3 / 3",end:"3 / 1"};
 const seals=["gut","bile","vein"].map((k,i)=>'<li>'+(S.seals[k]?'◆ ':'◇ ')+["장벽","황동","문맥"][i]+' 인장 · '+rooms[k].n+'</li>').join("");
 const coord=(x,y)=>[Math.floor(x/T),Math.floor(y/T)];
 const [x,y]=coord(p.x,p.y), mark=(u,v,col)=>'<circle cx="'+(u+.5)+'" cy="'+(v+.5)+'" r=".82" fill="'+col+'"/>';
 const desk='<svg class="roommap" role="img" aria-label="현재 지역 지도. 노란 점은 현재 위치, 보라색은 출구다." viewBox="0 0 '+room.w+' '+room.h+'" shape-rendering="crispEdges"><rect width="'+room.w+'" height="'+room.h+'" fill="#17201d"/>'+Array.from(map.grid.entries()).filter(([,v])=>v===1||v===2||v===3).map(([i,v])=>'<rect x="'+(i%room.w)+'" y="'+Math.floor(i/room.w)+'" width="1" height="1" fill="'+["","#655644","#25434c","#29283a"][v]+'"/>').join("")+room.exits.map(e=>mark(e.x,e.y,"#c5a5ee")).join("")+mark(...room.camp,"#f08961")+mark(x,y,"#ffe094")+'</svg>';
 panel("세계 지도",room.n,
  desk+'<p class="mapkey"><i>●</i> 나 <strong>●</strong> 출구 <em>●</em> 회목불</p><div class="compass">'+Object.entries(schema).map(([k,v])=>row(k,v)).join("")+'</div><ul>'+seals+'</ul><p>북쪽 장벽, 동쪽 황동, 남쪽 문맥. 세 길은 어느 순서로 가도 돼. 숨은 골짜기는 인장 없이도 탐험할 수 있어.</p>');
}
function showShop(){
 panel("회목 초소","대장장이 모라",'<p>“은잎이 있으면 물약을 만들지. 무기는 날을 벼려 두면 던전에서 도움이 될 거다.”</p><div class="rows"><button class="item" data-do="shop:brew"><span><b>회복 물약 1병</b><small>보유 은잎 '+S.herbs+'</small></span><em>은잎 1</em></button><button class="item" data-do="shop:buy"><span><b>회복 물약 1병</b><small>최대 8병 휴대</small></span><em>은화 12</em></button><button class="item" data-do="shop:upgrade" '+(S.smith>=6?"disabled":"")+'><span><b>모든 무기 절삭력 +2</b><small>현재 강화 +'+S.smith+' / +6</small></span><em>은화 '+(18+S.smith*3)+'</em></button><button class="item" data-do="shop:armor" '+(S.armors.includes("hide")?"disabled":"")+'><span><b>습지를 꿰맨 외투</b><small>받는 피해 −2</small></span><em>은화 22</em></button></div><p>은화 '+S.gold+'냥 · 물약 '+S.pots+'병</p>')
}
function showJournal(){
 const keys=Object.keys(S.codex), seen=Object.values(rooms).flatMap(r=>r.props).filter(o=>keys.includes(o.id)&&o.body);
 const mistakes=CASES.filter(q=>S.study.missed[q.id]);
 const learn='<h3>소흡 복습</h3><p>'+S.study.asked+'문제 만남 · '+S.study.right+' 정답</p>'+mistakes.map(q=>'<details class="journal"><summary>'+h(q.question)+'</summary><p><strong>'+h(q.options[0])+'</strong><br>'+h(q.explain)+'</p></details>').join("");
 panel("탐험 수첩","발견한 기록",learn+'<h3>탐험 기록</h3>'+(seen.length?seen.map(o=>'<details class="journal"><summary>'+h(o.title)+'</summary><p>'+h(o.body)+'</p>'+ref(o.ref)+'</details>').join(""):'<p>표지판, 장부, 밸브를 조사하면 여기에 남는다.</p>'));
}
function finish(){
 S.ended=true;save();sound("seal");
 panel("새벽의 문","세 물길에 새벽이 돌아왔다",'<p>부서진 수문 아래로 물이 다시 지나갔다. 베라가 먼 초소에서 등불을 높이 들어 올렸다.</p><h3>순찰 기록</h3><p>레벨 '+S.lv+' · 적 '+S.kills+'체 격파 · 무기 '+S.weps.length+'/'+Object.keys(weapons).length+' · 쓰러짐 '+S.deaths+'회</p><h3>오늘 다시 열린 길</h3><p>장벽의 깊이, 담즙의 배수로, 그리고 문맥의 우회. 같은 장소에 가까이 있어도 세 길이 막히는 이유와 빠져나가는 방향은 서로 달랐다.</p><div class="sheet-actions">'+button("계속 탐험","close","primary")+button("찾은 기록 읽기","journal")+button("초소로 돌아가기","returncamp")+'</div>',"ending");
}
function startGame(){
 initAudio();started=true;reviewIn=FIRST_REVIEW;currentReview=null;victory=false;toastQ=[];drawToast();$("title").hidden=true;$("hud").hidden=false;clearInput();
 if(S.hp<=0){const o=S.cp;p.hp=maxHp();p.st=maxSt();S.pots=Math.max(3,S.pots);enter(o.r,{x:o.x,y:o.y},{protect:1.25})}
 else{p.hp=clamp(S.hp,1,maxHp());p.st=clamp(S.st,1,maxSt());enter(S.r,{x:S.pos[0],y:S.pos[1]},{protect:.8})}
 victory=!!S.deadBoss["end.1"];
 if(!hadSave||!S.opened["firstStart"]){S.opened["firstStart"]=true;toast("초소장 베라와 대화하거나 오른쪽 동문을 찾아가.");save()}
 requestAnimationFrame(()=>{$("canvas").focus?.()});
}
function titleScreen(){save();closePanel(true);started=false;$("title").hidden=false;$("hud").hidden=true;$("start").textContent="순찰 이어하기";enter("camp",null,{quiet:true});clearInput()}
function doUI(s){
 if(s==="close")return closePanel();
 if(s.startsWith("study:"))return resolveReview(s.slice(6));
 if(s==="study-toggle"){S.study.off=!S.study.off;reviewIn=FIRST_REVIEW;save();return showMenu()}
 if(s==="revive")return revive();
 if(s==="help")return showHelp();
 if(s==="journal")return showJournal();
 if(s==="title")return titleScreen();
 if(s==="returncamp"){closePanel(true);return enter("camp",toPoint(24,27))}
 if(s==="mute"){S.mute=!S.mute;initAudio();return showMenu()}
 if(s==="calm"){S.calm=!S.calm;return showMenu()}
 const [kind,id]=s.split(":");
 if(kind==="equip"&&S.weps.includes(id)){S.w=id;save();updateHUD();return showBag()}
 if(kind==="armor"&&S.armors.includes(id)){S.a=id;save();updateHUD();return showBag()}
 if(kind==="shop"){
  if(id==="brew"&&S.pots<8&&S.herbs>0){S.herbs--;S.pots++}
  else if(id==="buy"&&S.pots<8&&spend(12))S.pots++;
  else if(id==="upgrade"&&S.smith<6&&spend(18+S.smith*3))S.smith+=2;
  else if(id==="armor"&&!S.armors.includes("hide")&&spend(22))acquire("hide");
  else if(id==="brew"&&S.herbs<1)toast("은잎이 없다.","bad");
  save();updateHUD();return showShop();
 }
}
const mapped={"j":"attack","k":"heavy"," ":"dodge","e":"use","q":"heal"};
const uiKeys={"escape":showMenu,"i":showBag,"m":showMap};
document.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if(dl.open){if(!e.repeat&&modal==="study"&&/^[123]$/.test(k)){e.preventDefault();resolveReview(String(currentReview.order[Number(k)-1]))}return}
 if(!started)return;
 if(uiKeys[k]&&!e.repeat){e.preventDefault();uiKeys[k]();return}
 if(mapped[k]||["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright","shift"].includes(k)){
  e.preventDefault();input.keys.add(k);
  if(mapped[k]&&!e.repeat){action(mapped[k]);if(mapped[k] in input.held)input.held[mapped[k]]=true}
 }
});
document.addEventListener("keyup",e=>{const k=e.key.toLowerCase();input.keys.delete(k);if(mapped[k] in input.held)input.held[mapped[k]]=false});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.do){doUI(b.dataset.do);return}
 const byId={start:startGame,titlehelp:showHelp,map:showMap,bag:showBag,menu:showMenu,close:()=>closePanel()};
 if(byId[b.id])byId[b.id]();else if(b.dataset.act&&e.detail===0)action(b.dataset.act)
});
dl.addEventListener("cancel",e=>{e.preventDefault();closePanel()});
dl.addEventListener("close",()=>{if(!dl.open){modal="";currentReview=null;clearInput()}});
const cvs=$("canvas");
cvs.addEventListener("contextmenu",e=>e.preventDefault());
cvs.addEventListener("pointerdown",e=>{
 if(e.pointerType!=="mouse"||!started||dl.open)return;
 if(e.button!==0&&e.button!==2)return;
 const rect=cvs.getBoundingClientRect(),x=(e.clientX-rect.left)*cvs.width/rect.width+camera.x,y=(e.clientY-rect.top)*cvs.height/rect.height+camera.y;
 if(distance({x,y},p)>5)p.face=Math.atan2(y-p.y,x-p.x);
 action(e.button===0?"attack":"heavy");
});
const stick=$("stick");
function moveStick(e){
 if(input.id!==e.pointerId)return;const r=stick.getBoundingClientRect(), max=r.width*.32;
 let dx=e.clientX-r.left-r.width*.5,dy=e.clientY-r.top-r.height*.5;const n=len(dx,dy);
 if(n>max){dx*=max/n;dy*=max/n}
 input.ax=dx/max;input.ay=dy/max;input.sprint=n>max*1.10;$("stick-core").style.transform="translate("+dx+"px,"+dy+"px)"
}
stick.addEventListener("pointerdown",e=>{if(input.id!==null)return;initAudio();input.id=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)});
stick.addEventListener("pointermove",moveStick);
for(const k of ["pointerup","pointercancel","lostpointercapture"])stick.addEventListener(k,e=>{if(e.pointerId===input.id){input.id=null;input.ax=0;input.ay=0;input.sprint=false;$("stick-core").style.transform=""}});
for(const b of document.querySelectorAll("[data-act]")){
 const k=b.dataset.act;
 b.addEventListener("pointerdown",e=>{if(e.button!==0||dl.open)return;initAudio();b.setPointerCapture(e.pointerId);action(k);if(k in input.held)input.held[k]=true});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>{if(k in input.held)input.held[k]=false});
}
window.addEventListener("blur",()=>{if(started&&!dl.open&&!document.hidden){save()}clearInput()});
window.addEventListener("pagehide",save);
document.addEventListener("visibilitychange",()=>{if(document.hidden){save();clearInput()}else then=0});
window.addEventListener("resize",resize);
function update(ms){const n=ms/1000,elapsed=then?Math.min(.25,Math.max(0,n-then)):.016,dt=Math.min(.031,elapsed);then=n;frameDelta=dt;stepWorld(dt,elapsed);render(n,dt);requestAnimationFrame(update)}
resize();enter("camp",null,{quiet:true});if(hadSave)$("start").textContent="순찰 이어하기";
requestAnimationFrame(update);
})();
