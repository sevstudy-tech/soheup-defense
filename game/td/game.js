"use strict";
(()=>{
const R=TD,OPS=TDOperations,$=id=>document.getElementById(id),modal=$("modal"),canvas=$("board"),c=canvas.getContext("2d");
let radialOpen=false, ledgerGroup="all",ledgerSort="count", itemsOpen=false, dailyModule=null,dailyView=null,dailyRevealed=false,dailyToken=0;
let previousHearts=null,codexScope=null;
const saveKey="soheup-td-world-v1",legacyKey="soheup-td-v1",h=t=>String(t??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
const exam=globalThis.EXAM??[], courseBank=globalThis.TD_COURSE_BANK??[], bank=courseBank.length?courseBank:exam.length?exam:STUDY,
 dmhBank=globalThis.TD_DMH_BANK??[],byID=new Map([...STUDY,...exam,...courseBank,...dmhBank].map(q=>[q.id,q]));
const dmhLessons=globalThis.TD_DMH_LESSONS??[], dmhByKey=new Map(dmhLessons.map(l=>["dmh-"+l.key,l]));
const isDMH=g=>g==="dmh"||dmhByKey.has(g);
const validDMH=g=>dmhBank.length>0&&isDMH(g);
const courseCoverage=globalThis.TD_COURSE_COVERAGE??{report:[],missing:[],target:0};
const courseByKey=new Map(courseCoverage.report.map(l=>["lesson-"+l.date+"-"+l.period,l]));
const lessonMode=g=>typeof g==="string"&&g.startsWith("lesson-");
const matchesScope=(q,g)=>isDMH(g)?q.subject==="dmh"&&(g==="dmh"||q.lessonKey===dmhByKey.get(g)?.key):q.subject!=="dmh"&&(g==="auto"||g==="random"||!g|| (lessonMode(g)?q.lessonKey===g.slice(7):q.group===g));
const poolFor=g=>isDMH(g)?dmhBank.filter(q=>matchesScope(q,g)):(lessonMode(g)?bank.filter(q=>matchesScope(q,g)):bank);
const unseenMode=g=>g==="random"||isDMH(g);
let book={stars:Array(R.maps.length).fill(0),mistakes:{},run:null};
try{const old=JSON.parse(localStorage.getItem(saveKey));if(old&&Array.isArray(old.stars)&&old.stars.length===R.maps.length)book=old;
 else if(old?.stars?.length===40&&R.maps.length===50){
  const shift=i=>i>=20?i+10:i;
  book={...old,stars:[...old.stars.slice(0,20),...Array(10).fill(0),...old.stars.slice(20)],stageTopics:Object.fromEntries(Object.entries(old.stageTopics??{}).map(([i,v])=>[shift(Number(i)),v]))};
  if(book.run){book.run={...book.run,map:shift(book.run.map)};if(old.run.map>=20){book.previousCampaignRun=old.run;book.run={...R.newRun(shift(old.run.map)),phase:"lost"};}}
 }else{const prev=JSON.parse(localStorage.getItem(legacyKey));if(prev){book.mistakes=prev.mistakes??{};book.sound=prev.sound;}}}catch{}
let s=R.migrate(book.run??R.newRun()),selection=0, mapOpen=true, mode="",last=0,speed=1,fx=[],alertUntil=0,autosave=0,clock=0,staticMap=null,dockKey="",statusKey="",lastItems="";
book.mistakes??={};book.progress??={};book.stageTopics??={};
const normalizeDMHScope=g=>typeof g==="string"&&g.startsWith("dmh-")&&!dmhByKey.has(g)?"dmh":g;
s.topic=normalizeDMHScope(s.topic);
for(const [stage,scope] of Object.entries(book.stageTopics))book.stageTopics[stage]=normalizeDMHScope(scope);
if(!OPS.layouts.includes(book.layout))book.layout="auto";
for(const [id,m] of Object.entries(book.mistakes))if(m===true)book.mistakes[id]={wrong:1,retries:0,cleared:false,at:0};
for(const [id,m] of Object.entries(book.mistakes))if(!book.progress[id])book.progress[id]={attempts:Math.max(1,m.wrong??1),correct:m.cleared?1:0};
let reviewRun=null,ledgerTab="pending";
let audioOn=book.sound!==false, audioCtx, impactAt=-10, defeatAt=0, hitSoundAt=-10;
const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const ART=TDArt;
function prepareAudio(){
 if(!audioOn)return false;
 try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{});return true;}catch{return false;}
}
function sound(kind){
 if(!prepareAudio())return;
 try{
  const now=audioCtx.currentTime;
  if(kind==="impact"||kind==="ultimate"){
   const heavy=kind==="impact", len=heavy?.33:.59, buf=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*len),audioCtx.sampleRate), data=buf.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,heavy?3:1.4);
   const n=audioCtx.createBufferSource(),lp=audioCtx.createBiquadFilter(),g=audioCtx.createGain(),o=audioCtx.createOscillator(),bass=audioCtx.createGain();
   n.buffer=buf;lp.type=heavy?"lowpass":"bandpass";lp.frequency.value=heavy?670:1500;g.gain.value=heavy?.28:.19;n.connect(lp);lp.connect(g);g.connect(audioCtx.destination);n.start(now);
   o.type=heavy?"triangle":"sine";o.frequency.setValueAtTime(heavy?87:190,now);o.frequency.exponentialRampToValueAtTime(heavy?36:52,now+len);
   bass.gain.setValueAtTime(heavy?.23:.13,now);bass.gain.exponentialRampToValueAtTime(.0001,now+len);o.connect(bass);bass.connect(audioCtx.destination);o.start(now);o.stop(now+len);
  }
  const notes={menu:[698,1047],right:[523,659,784],wrong:[330,221],build:[330,440],upgrade:[330,494,659],wave:[165,220],clear:[392,523,659],push:[180,110],charged:[523,659,784,1047],ultimate:[250,390,585,780,1170]}[kind];if(!notes)return;
  notes.forEach((f,i)=>{const t=now+i*.067,g=audioCtx.createGain(),o=audioCtx.createOscillator();o.type=kind==="wrong"?"triangle":"sine";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.19);});
 }catch{}
}
function save(){book.run=s;stored();}
function toast(msg){$("alert").textContent=msg;alertUntil=clock+2.8;}
function button(txt,action,cls="ghost"){return '<button type="button" class="'+cls+'" data-go="'+action+'">'+h(txt)+'</button>';}
function show(tag,body,type){shutRadial();mode=type;$("tag").textContent=tag;$("content").innerHTML=body;if(!modal.open)modal.showModal();if(type==="codex")TDArt.stylePortraits?.($("content"));}
function close(){mode="";if(modal.open)modal.close();}
function view(name){
 setItems(false);if(name!=="battle")void globalThis.TDDaily?.flush();
 mapOpen=name!=="battle";$("arena").hidden=name!=="battle";$("campaign").hidden=name!=="chapters"&&name!=="chart";
 $("titleScreen").hidden=name!=="title";$("titleResume").hidden=!hasBattle();shutRadial();
 $("titleScreen").parentElement?.setAttribute("data-view",name);
}
function hasBattle(){return Boolean(book.run&&s.map<=OPS.frontier(book.stars)&&!["won","lost"].includes(s.phase));}
let region=0,stageChoice=-1,chapterIndex=0;
function scrollTop(){try{window.scrollTo({top:0,behavior:"instant"});}catch{}}
function title(){close();view("title");scrollTop();}
function setChapterIndex(index){
 chapterIndex=Math.max(0,Math.min(R.regions.length-1,index));
 $("chapterPrev").disabled=chapterIndex===0;$("chapterNext").disabled=chapterIndex===R.regions.length-1;
 $("chapterPosition").textContent="제 "+(chapterIndex+1)+"장 / "+R.regions.length+" · 옆으로 넘겨 지역 보기";
 $("campaign").querySelectorAll?.(".chapter-dot").forEach((dot,i)=>dot.setAttribute("aria-current",String(i===chapterIndex)));
}
function moveChapter(index,animate=true){
 if(!Number.isInteger(index))return;
 setChapterIndex(index);const track=$("chapterTrack");
 track?.scrollTo?.({left:track.clientWidth*chapterIndex,behavior:animate&&!reduced?"smooth":"instant"});
}
function chapters(reset=false){
 close();view("chapters");if(reset)chapterIndex=0;
 $("campaign").innerHTML=TDJourney.chapters(R,book.stars,hasBattle(),OPS.frontier(book.stars),chapterIndex);scrollTop();
 const track=$("chapterTrack");
 moveChapter(chapterIndex,false);
 track?.addEventListener("scroll",()=>{if(track.clientWidth)setChapterIndex(Math.round(track.scrollLeft/track.clientWidth));},{passive:true});
 track?.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();moveChapter(chapterIndex+(e.key==="ArrowRight"?1:-1));}});
 $("campaignTitle").focus?.();
}
function maps(j=R.maps[s.map].chapter){
 if(!R.regions[j])return;
 if(j*10>OPS.frontier(book.stars)){
  const p=R.maps[OPS.frontier(book.stars)];
  return show("지역 잠김",'<h2>아직 열리지 않은 지역이야</h2><p>제 '+j+'장의 마지막 스테이지까지 클리어하면 열려. 지금 도전할 수 있는 곳은 '+h(p.tag.split(" / ")[0])+' '+h(p.name)+'이야.</p>'+button("확인","close","solid"),"info");
 }
 region=j;chapterIndex=j;close();view("chart");$("campaign").innerHTML=TDJourney.chart(R,book.stars,region,hasBattle()?s.map:-1,OPS.frontier(book.stars));scrollTop();
 $("campaignTitle").focus?.();
 if(!book.mapIntroSeen&&!book.run&&!book.stars.some(Boolean)){
  book.mapIntroSeen=true;stored();
  show("첫 방어전 안내",'<h2>문제를 풀어 성을 지켜!</h2><ol><li>전투 중 문제를 풀면 첫 정답마다 <b>+'+R.REWARD+'G</b>를 받아. 오답은 최대 −'+R.PENALTY+'G야.</li><li>길 옆 <b>+</b>를 눌러 골드로 타워를 짓거나 강화해.</li><li>타워로 적을 막아 세 웨이브 동안 성을 지켜. 적이 통과하면 하트가 줄어들어.</li></ol><div class="modal-actions">'+button("알겠어","close","solid")+'</div>',"map-intro");
 }
}
let hubView="materials",rankRequest=0;
function hub(tab){
 hubView=tab??"materials";rankRequest++;
 show("지도 나침반 · 소흡 디펜스",TDDispatch.panel(hubView,bank,waves??[]),"hub");
 if(hubView==="rank")void ranking();
}
function stageRank(n){
 const i=Number(n)-1,m=R.maps[i];
 return !m?"아직 클리어 없음":m.tag.split(" / ")[0]+" "+m.name;
}
async function rankFetch(method="GET",data){
 const r=await fetch("./api/leaderboard",{method,headers:data?{"Content-Type":"application/json"}:undefined,body:data?JSON.stringify(data):undefined,cache:"no-store"});
 if(!r.ok)throw Error(String(r.status));return r.json();
}
let rankSyncBusy=false;
async function flushRankSync(){
 if(!window.TDPublic?.rankEnabled||rankSyncBusy||!book.rankPending)return;
 const pending=book.rankPending;
 rankSyncBusy=true;
 try{
  const data=await rankFetch("PATCH",{stars:pending});
  if(data.autoRank===false)window.TDPublic.rankEnabled=false;
  if(book.rankPending===pending||!window.TDPublic.rankEnabled){delete book.rankPending;stored();}
 }catch{}finally{
  rankSyncBusy=false;
  if(book.rankPending&&book.rankPending!==pending&&window.TDPublic.rankEnabled)void flushRankSync();
 }
}
if(window.TDPublic){window.addEventListener("online",()=>void flushRankSync());void flushRankSync();}
function mineStage(){const i=book.stars.findIndex(s=>!s);return i<0?R.maps.length:i;}
async function ranking(){
 const req=++rankRequest,el=$("hubRows");
 try{
  const data=await rankFetch();if(req!==rankRequest||mode!=="hub"||hubView!=="rank")return;
  const list=Array.isArray(data.players)?data.players:[], online=window.TDPublic;
  if(online)online.rankEnabled=data.autoRank===true;
  const onlineRank=online?'<p class="dispatch-intro">자동 기록: <b>'+(online.rankEnabled?"켜짐":"꺼짐")+'</b></p><p id="rankStatus" role="status" class="scope-hint"></p><div class="modal-actions">'+(online.rankEnabled?button("자동 기록 끄기","rank-remove"):button("자동 기록 켜기","rank-auto-on","solid"))+'</div>':"";
  el.innerHTML='<p class="dispatch-intro">먼저 어디까지 클리어했는지, 그다음 별 개수로 순위를 정해. 닉네임과 스테이지·별만 보여. 자동 기록이 켜져 있으면 다음 클리어부터 반영돼.</p>'+
  '<div class="rank-mine"><b>내 기기 기록</b><span>'+h(stageRank(mineStage()))+'</span><strong>★ '+book.stars.reduce((a,b)=>a+b,0)+' / '+R.maps.length*3+'</strong></div>'+
  (online?onlineRank:'<div class="ledger-filter"><label for="rankNick">랭킹에 표시할 닉네임</label><input id="rankNick" class="scope-select" type="text" maxlength="18" autocomplete="off" value="'+h(data.me?.nickname??'')+'" placeholder="2~18자"></div><p id="rankStatus" role="status" class="scope-hint"></p>'+
  '<div class="modal-actions">'+button(data.me?"내 기록 갱신":"내 기록 등록","rank-publish","solid")+(data.me?button("랭킹에서 나가기","rank-remove"):"")+'</div>')+
  (list.length?'<ol class="rank-list">'+list.map((v,i)=>'<li><strong>'+String(i+1).padStart(2,"0")+'</strong><div><b>'+h(v.nickname)+'</b><small>'+h(stageRank(v.stage))+'</small></div><span>★ '+h(v.stars)+'</span></li>').join("")+'</ol>':'<p class="rank-empty">아직 등록한 플레이어가 없어.</p>');
 }catch(e){
  if(req===rankRequest&&mode==="hub"&&hubView==="rank")el.innerHTML='<p>'+ (e.message==="401"?"게임에 로그인한 계정만 랭킹을 볼 수 있어.":"공용 랭킹에 연결하지 못했어.")+'</p>'+button("다시 불러오기","hub:rank");
 }
}
async function rankSetAuto(enabled){
 if(!window.TDPublic||mode!=="hub"||hubView!=="rank")return;
 const req=++rankRequest,status=$("rankStatus");
 if(!enabled){window.TDPublic.rankEnabled=false;delete book.rankPending;stored();}
 status.textContent="설정을 저장하는 중…";
 try{
  const data=await rankFetch(enabled?"POST":"DELETE",enabled?{autoRank:true}:null);
  window.TDPublic.rankEnabled=data.autoRank===true;
  if(req===rankRequest&&mode==="hub"&&hubView==="rank")await ranking();
 }catch{if(req===rankRequest&&mode==="hub"&&hubView==="rank")status.textContent="서버에 저장하지 못했어. 다시 시도해 줘.";}
}
async function rankWrite(remove=false){
 if(mode!=="hub"||hubView!=="rank")return;
 const status=$("rankStatus"),nick=$("rankNick")?.value?.normalize("NFKC").trim()??"";
 if(!remove&&!/^[\p{L}\p{N}_ -]{2,18}$/u.test(nick)){status.textContent="한글·영문 등 문자와 숫자, 공백, - _로 2~18자를 입력해.";return;}
 const req=++rankRequest;
 status.textContent=remove?"랭킹에서 기록을 빼는 중…":"랭킹에 내 기록을 등록하는 중…";
 try{
  await rankFetch(remove?"DELETE":"POST",remove?null:{nickname:nick,stars:book.stars});
  if(req===rankRequest&&mode==="hub"&&hubView==="rank")await ranking();
 }catch{if(req===rankRequest&&mode==="hub"&&hubView==="rank")status.textContent="기록을 반영하지 못했어. 연결을 확인한 뒤 다시 시도해.";}
}
function resume(){
 if(!hasBattle())return chapters();
 view("battle");close();makePads();drawQuiz();update(true);scrollTop();
}
function loadMap(id,g="auto",daily=null,filter="all"){
 if(!R.maps[id]||id>OPS.frontier(book.stars)||g!=="auto"&&g!=="random"&&!topicByGroup.has(g)&&!courseByKey.has(g)&&!validDMH(g))return;
 const wrongPool=filter==="wrong"||filter==="pending"?poolFor(g).filter(q=>matchesScope(q,g)&&book.mistakes[q.id]&&(filter!=="pending"||!book.mistakes[q.id].cleared)):null;
 if(wrongPool&&!wrongPool.length){$("scopeEmpty").textContent="이 주제에는 조건에 맞는 오답이 없어. 주제를 바꾸거나 ‘전체’를 선택해.";return;}
 book.stageTopics[id]=g;s=R.newRun(id);previousHearts=null;s.topic=g;if(wrongPool){s.practiceIds=wrongPool.map(q=>q.id);s.practiceMode=filter;}if(daily)s.daily=daily;dailyView=null;dailyRevealed=false;selection=0;speed=1;fx=[];impactAt=-10;defeatAt=0;staticMap=null;save();resume();toast("준비 15초 · 문제를 풀고 타워를 세워");
}
function renderRadial(){
 const panel=$("radial"),m=R.maps[s.map],p=m.pads[selection];
 if(!radialOpen||!p||!["ready","fight"].includes(s.phase)||mapOpen){panel.hidden=true;return;}
 const a=$("field"),w=a.clientWidth||360,d=a.clientHeight||264,[ax,ay]=p,existing=s.towers[selection];
 const activeJob=R.job(existing),entries=existing?.lv===3&&!activeJob?[
  ...R.branches[existing.type].map(j=>({key:"job:"+j.id,image:existing.type,icon:j.mark,label:j.name+" · "+j.desc,short:j.name,price:R.JOB_COST+"G",color:j.color,disabled:s.gold<R.JOB_COST})),
  {key:"sell",icon:"×",label:"철거",price:"+"+Math.floor(existing.spent*.55)+"G"}
 ]:existing?[
  {key:"upgrade",icon:"↑",image:existing.type,label:existing.lv===3?(activeJob?.name??"최고 레벨"):"Lv."+(existing.lv+1)+" 강화",price:existing.lv===3?(activeJob?.mark??"완료"):R.price(s,selection,existing.type)+"G",disabled:existing.lv===3||s.gold<R.price(s,selection,existing.type)},
  {key:"sell",icon:"×",label:"철거",price:"+"+Math.floor(existing.spent*.55)+"G"}
 ]:Object.entries(R.towers).map(([id,t])=>({key:"build:"+id,image:id,label:t.name,price:t.cost+"G",disabled:s.gold<t.cost}));
 const pos=OPS.radial(w,d,ax*w/600,ay*d/440,entries.length), pt=([x,y])=>'left:'+x+'px;top:'+y+'px';
 panel.hidden=false;
 panel.innerHTML='<svg class="radial-rods" viewBox="0 0 '+w+' '+d+'" aria-hidden="true">'+
 pos.options.map(([x,y])=>'<path d="M'+pos.x+' '+pos.y+'L'+x+' '+y+'"/>').join("")+'<path class="stem" d="M'+pos.px+' '+pos.py+'L'+pos.x+' '+pos.y+'"/></svg>'+
 '<button class="radial-close" type="button" data-go="dock-close" aria-label="타워 메뉴 닫기" style="'+pt([pos.x,pos.y])+'">×</button>'+
 entries.map((v,i)=>'<button type="button" class="radial-choice" style="'+pt(pos.options[i])+';--d:'+i+';'+(v.color?'--job-color:'+v.color+';':'')+'--origin-x:'+(pos.x-pos.options[i][0])+'px;--origin-y:'+(pos.y-pos.options[i][1])+'px" data-go="'+v.key+'" aria-label="'+h(v.label+" "+v.price)+'" title="'+h(v.label+" "+v.price)+'" '+(v.disabled?'disabled':'')+'>'+
 (v.image?'<img src="./td/towers/'+v.image+'.webp" alt="">':'')+(v.icon?'<i aria-hidden="true">'+v.icon+'</i>':'')+'<b>'+h(v.price)+'</b>'+(v.short?'<span class="job-caption">'+h(v.short)+'</span>':'')+'</button>').join("");
}
function shutRadial(restore=false){
 if(!radialOpen){$("radial").hidden=true;return;}
 radialOpen=false;$("radial").hidden=true;
 const n=$("pads").children[selection];if(n)n.dataset.active=false;
 if(restore)$("pads").children[selection]?.focus?.();
}
function stored(){try{localStorage.setItem(saveKey,JSON.stringify(book));}catch{}}
function syncLayout(){
 const shell=$("titleScreen").parentElement;
 shell?.setAttribute("data-layout",book.layout);
 $("layout").setAttribute("aria-label","화면 모드: "+OPS.labels[book.layout]);
}
function layout(){
 shutRadial();show("같은 게임, 다른 화면 배치",'<h2>화면 모드</h2><p>모바일은 전장 위, 문제 아래. 태블릿은 화면이 넓을 때 전장과 문제를 나란히 놓아.</p><div class="modal-actions">'+OPS.layouts.map(k=>button(OPS.labels[k],"layout-set:"+k,book.layout===k?"solid":"ghost")).join("")+button("닫기","close")+'</div>',"layout");
}
function scopeName(g){if(g==="dmh")return "DMH · 전체";if(dmhByKey.has(g))return "DMH · "+dmhByKey.get(g).title;return g==="random"?"랜덤 · 미풀이 이어서":(courseByKey.get(g)?.title??topicByGroup.get(g)??"웨이브별 기본 주제");}
function openStage(i){
 const m=R.maps[i];if(!m)return;
 if(i>OPS.frontier(book.stars)){
  const p=R.maps[OPS.frontier(book.stars)];return show("잠긴 스테이지",'<h2>아직 열리지 않았어</h2><p>먼저 '+h(p.tag.split(" / ")[0])+' '+h(p.name)+'을 별 1개 이상으로 클리어해.</p>'+button("확인","close","solid"),"info");
 }
 shutRadial();
 const current=hasBattle()&&i===s.map;
 stageChoice=i;const g=book.stageTopics[i]??"auto";
 const courseOptions=courseByKey.size?'<optgroup label="교시별 문제은행">'+[...courseByKey].map(([mode,l])=>{const c=statsFor(mode);return '<option value="'+h(mode)+'"'+(g===mode?" selected":"")+'>'+h(Math.floor(l.date/100)+"/"+(l.date%100)+" "+l.period+"교시 "+l.title+" · "+c.done+"/"+c.total)+'</option>';}).join("")+'</optgroup>':"";
 const dmhOptions=dmhBank.length?'<option value="dmh"'+(g==="dmh"?" selected":"")+'>DMH · 전체 '+dmhLessons.length+'개 강의</option><optgroup label="DMH 강의별">'+[...dmhByKey].map(([mode,l])=>'<option value="'+h(mode)+'"'+(g===mode?" selected":"")+'>'+h(l.title+(l.note?" · 보충":""))+'</option>').join("")+'</optgroup>':"";
 const options=dmhOptions+'<option value="auto"'+(g==="auto"?" selected":"")+'>자동 · 웨이브마다 기본 주제</option><option value="random"'+(g==="random"?" selected":"")+'>랜덤 · 아직 안 푼 문제 이어서</option>'+
 (waves??[]).map((list,k)=>'<optgroup label="'+h(OPS.sections[k]??"기타")+'">'+list.map(([id,name])=>{
  const c=statsFor(id);return '<option value="'+h(id)+'"'+(id===g?" selected":"")+'>'+h(name)+' · '+c.done+'/'+c.total+' 풀이</option>';
 }).join("")+'</optgroup>').join("")+courseOptions;
 show(m.tag,'<h2>'+h(m.name)+'</h2><p>'+m.paths.length+'개 침공로 · 준비 15초 · 3웨이브</p><p class="scope-hint">'+h(m.tactics)+'</p>'+(m.tacticNote?'<p class="stage-tactic">'+h(m.tacticNote)+'</p>':'')+
 '<label class="scope-pick" for="scopeChoice">이번 전투 문제 주제</label><select class="scope-select" id="scopeChoice">'+options+'</select><label class="scope-pick da-filter" for="scopeFilter">출제 범위</label><select class="scope-select" id="scopeFilter"><option value="all">전체 문제</option><option value="wrong">틀린 적 있는 문제만</option><option value="pending">아직 다시 맞히지 못한 오답만</option></select><p id="scopeEmpty" class="da-warning" role="status"></p><p class="scope-hint">DMH에서는 DMH 문제만, 랜덤에서는 소화와 흡수 미풀이 문제만 나와. 강의를 고르면 그 강의에서만 나와.'+(hasBattle()?' 새로 시작하면 진행 중인 전투를 대체해. 별과 학습 기록은 그대로 남아.':'')+'</p>'+
 '<div class="modal-actions">'+(current?button("현재 전투 이어하기","resume","solid"):"")+button(current?"새로 시작":"전투 시작","load:"+i,current?"ghost":"solid")+button("이 스테이지 적 도감","stage-codex")+button("Daily Anatomy 사진 퀴즈","daily-stage")+button("취소","close")+'</div>',"stage");
}
const statsFor=g=>OPS.coverage(g?poolFor(g).filter(q=>matchesScope(q,g)):bank,book.progress);
function progressDetail(raw="all"){
 shutRadial();const g=topicByGroup.has(raw)||courseByKey.has(raw)||validDMH(raw)?raw:null;
 const row=(label,key,c)=>'<button type="button" class="progress-row" data-go="progress:'+key+'"><div><strong>'+h(label)+'</strong><small>'+c.done+' / '+c.total+'</small></div><progress aria-label="'+h(label)+' 풀이 진도" max="'+Math.max(1,c.total)+'" value="'+c.done+'"></progress><span>정답 경험 '+c.correct+' · 미풀이 '+c.left+'</span></button>';
 const c=statsFor(g);
 const label=l=>Math.floor(l.date/100)+"/"+(l.date%100)+" "+l.period+"교시 "+l.title;
 const coverage=courseByKey.size?'<section class="progress-section"><h3>교시별 범위 · '+courseByKey.size+' / '+(courseByKey.size+courseCoverage.missing.length)+'교시</h3><p>'+bank.length+'문제 작성 · 목표 '+courseCoverage.target+'문제</p>'+[...courseByKey].map(([k,l])=>row(label(l)+" · "+l.sourceType,k,statsFor(k))).join("")+(courseCoverage.missing.length?'<details><summary>아직 문제 없는 교시 '+courseCoverage.missing.length+'개</summary><ul>'+courseCoverage.missing.map(l=>'<li>'+h(label(l))+'</li>').join("")+'</ul></details>':'')+'</section>':'';
 const dmhOverview=dmhBank.length?'<section class="progress-section"><h3>DMH · '+dmhLessons.length+'개 강의</h3>'+row("DMH 전체","dmh",statsFor("dmh"))+[...dmhByKey].map(([k,l])=>row(l.title+(l.note?" · 보충":""),k,statsFor(k))).join("")+'</section>':"";
 const dmhNote=dmhByKey.get(g)?.note;
 const detail=g? (dmhNote?'<p class="scope-hint">'+h(dmhNote)+'</p>':"")+'<ul class="progress-questions">'+poolFor(g).filter(q=>matchesScope(q,g)).map(q=>{
  const p=book.progress[q.id],state=p?.correct?"맞힌 적 있음":p?.attempts?"풀이 · 아직 오답":"미풀이";
  return '<li><span>'+h(q.title)+'</span><b data-correct="'+Boolean(p?.correct)+'">'+state+'</b></li>';
 }).join("")+'</ul><div class="modal-actions">'+button("이 주제 오답","ledger-filter:"+g)+button("전체 진도","progress:all","solid")+'</div>':
 (waves??[]).map((w,i)=>'<section class="progress-section"><h3>'+h(OPS.sections[i])+'</h3>'+w.map(([k,n])=>row(n,k,statsFor(k))).join("")+'</section>').join("");
 show(isDMH(g)?"DMH · 학습 기록":"소화와 흡수 Ⅱ · 학습 기록",'<h2>'+h(g?scopeName(g):"학습 진도")+'</h2><div class="progress-summary"><div><strong>'+c.done+' / '+c.total+'</strong><span>푼 문제</span></div><div><strong>'+c.correct+'</strong><span>맞힌 적 있음</span></div><div><strong>'+c.left+'</strong><span>미풀이</span></div></div><p>답을 낸 서로 다른 문제 수야. 넘긴 문제는 제외하고, 예전 기록은 남아 있던 오답만 합산했어. 새 문제은행의 진도만 집계해. 기존 오답은 오답 노트에 남아 있어. 문족 원문은 넣지 않았어.</p>'+(!g?dmhOverview:"")+detail+(!g?coverage:"")+'<div class="modal-actions">'+button("닫기","close")+'</div>',"progress");
}
function combatMenu(){
 show("전투 패널",'<h2>전투 설정</h2><div class="modal-actions">'+button(audioOn?"음향 끄기":"음향 켜기","sound")+button("화면 모드","layout")+button("방어 교범","help")+button("학습 진도","progress")+button("오답 노트","ledger")+button("전투로 돌아가기","close","solid")+'</div>',"combat-menu");
}
function fullscreen(){
 const method=document.fullscreenElement?()=>document.exitFullscreen():()=>document.documentElement.requestFullscreen?.();
 try{const p=method();if(!p){toast("이 브라우저에서는 전체화면을 직접 열 수 없어.");return;}p.catch(()=>toast("이 브라우저에서는 전체화면을 직접 열 수 없어."));}catch{toast("이 브라우저에서는 전체화면을 직접 열 수 없어.");}
}
function setItems(open){
 itemsOpen=open;$("items").hidden=!open;$("itemsToggle").setAttribute("aria-expanded",String(open));$("itemsToggle").setAttribute("aria-label",open?"아이템 닫기":"아이템 열기");
}
const DA=()=>globalThis.TDDaily;
const daStatus=(quick=false)=>DA()?.status(quick)??{ready:false,loading:false,quizzes:[],queued:0};
function daError(code){
 if(!code)return "";
 if(code==="auth/unauthorized-domain")return "Daily Anatomy 관리자가 이 사이트 도메인을 승인해야 로그인돼.";
 if(code==="auth/popup-closed-by-user")return "로그인 팝업이 닫혔어. 원할 때 다시 눌러줘.";
 if(code==="auth/popup-blocked"||code==="auth/operation-not-supported-in-this-environment")return "팝업이 막혔어. 크롬이나 사파리 같은 브라우저에서 열고 팝업을 허용해.";
 if(code==="permission-denied"||code==="firestore/permission-denied")return "이 계정의 퀴즈 또는 기록 읽기 권한이 없어. Daily Anatomy에서 쓰는 계정인지 확인해.";
 if(code==="daily/backup-revising")return "Daily Anatomy가 기록을 저장 중이야. 잠시 뒤 다시 불러와.";
 return "연결이 끊겼거나 기록을 불러오지 못했어. 연결 상태를 확인하고 다시 시도해.";
}
function ensureDaily(){
 if(DA()){void DA().start().catch(()=>{});return;}
 if(dailyModule)return;
 dailyModule=import("./daily.mjs?v=11").then(m=>DA().start()).catch(()=>{
  dailyModule=null;if(mode==="daily-stage"||mode==="daily-connect")show("Daily Anatomy",'<h2>연결 모듈을 불러오지 못했어</h2>'+button("다시 시도","daily-connect")+button("닫기","close"),"daily-connect");
 });
}
function daCards(q,filter){
 return q.cards.filter(c=>{const r=DA().last(q.id,c.id);return filter==="new"?!r:filter==="wrong"?r==="w":true;});
}
function dailyPanel(play=false){
 const a=daStatus(), prev=$("dailyQuiz")?.value??"", prevFocus=$("dailyFilter")?.value??"all";
 const intro=play?"같은 계정으로 연결하면 이 전투를 이어갈 수 있어.":"내 계정의 사진 퀴즈를 골라 전투에 쓸 수 있어. 빈칸·문족은 아직 지원하지 않아.";
 let body='<h2>Daily Anatomy</h2><p>'+intro+'</p>';
 if(a.error)body+='<p class="da-warning" role="status">'+h(daError(a.error))+'</p>';
 if(a.loading||!a.ready&&!a.error)body+='<p role="status">연결 정보를 불러오는 중…</p>';
 if(!a.uid&&a.ready&&!a.loading)body+=button("Google로 로그인","daily-login","solid");
 if(a.uid){
  if(!play&&!a.loading&&a.quizzes.length){
   body+='<label class="scope-pick" for="dailyQuiz">내 학습·퀴즈</label><select class="scope-select" id="dailyQuiz">'+a.quizzes.map(q=>'<option value="'+h(q.id)+'" '+(q.id===prev?"selected":"")+'>'+h(q.name)+' · '+(q.cards.length-daCards(q,"new").length)+'/'+q.cards.length+' 풀이</option>').join("")+'</select><label class="scope-pick da-filter" for="dailyFilter">출제 범위</label><select class="scope-select" id="dailyFilter">'+[["all","전체"],["new","미풀이만"],["wrong","오답만"]].map(([k,label])=>'<option value="'+k+'" '+(k===prevFocus?"selected":"")+'>'+label+'</option>').join("")+'</select>'+
   (hasBattle()?'<p>새로 시작하면 진행 중인 전투를 대체해. 별과 학습 기록은 남아.</p>':"")+'<div id="dailyStageHint"></div><div class="modal-actions">'+button("이 퀴즈로 전투 시작","daily-play","solid")+'</div>';
  }else if(!play&&!a.loading&&!a.error)body+='<p>지원되는 사진 퀴즈가 없어. 객관식은 사진 카드가 2장 이상이고 서로 다른 정답이 필요해.</p>';
  if(play&&dailyActive())body+=button("전투에 돌아가기","close","solid");
  body+='<div class="modal-actions">'+button("기록 다시 불러오기","daily-refresh")+button("연결 해제","daily-disconnect")+(a.queued?button("대기 기록 보내기 ("+a.queued+")","daily-flush"):"")+'</div>';
 }
 if(a.queued)body+='<p class="da-warning">아직 전송되지 않은 기록 '+a.queued+'개. 같은 브라우저에서 같은 계정으로 연결하면 다시 보내.</p>';
 show("사진 퀴즈 · Google 로그인",body+'<div class="modal-actions">'+(play?"":button("소흡 출제 설정","back-stage"))+button("닫기","close")+'</div>',play?"daily-connect":"daily-stage");
}
function openDaily(play){
 dailyPanel(play);ensureDaily();
}
function dailyActive(){
 if(!s.daily)return true;
 const a=daStatus(true);
 return a.uid===s.daily.uid&&a.quizzes.some(q=>q.id===s.daily.q);
}
function dailyStart(){
 const a=daStatus(),q=a.quizzes.find(v=>v.id===$("dailyQuiz")?.value),filter=$("dailyFilter")?.value;
 if(mode!=="daily-stage"||!q||!a.uid||!["all","new","wrong"].includes(filter))return;
 const eligible=daCards(q,filter).map(c=>c.id);
 if(!eligible.length){$("dailyStageHint").textContent="이 조건에 해당하는 카드가 없어. ‘전체’를 골라봐.";return;}
 loadMap(stageChoice,"auto",{uid:a.uid,q:q.id,eligible,cycle:[],paid:[],card:null,last:null});void DA().flush();
}
function makeDaily(){
 const p=s.daily,q=daStatus().quizzes.find(v=>v.id===p.q);
 if(!q)return null;
 const pool=q.cards.filter(c=>p.eligible.includes(c.id));
 if(!pool.length)return null;
 let card=pool.find(c=>c.id===p.card);
 if(!card){
  let c=pool.filter(x=>!p.cycle.includes(x.id));
  if(!c.length){p.cycle=[];c=pool.filter(x=>x.id!==p.last?.c);if(!c.length)c=pool;}
  card=c[Math.floor(Math.random()*c.length)];p.card=card.id;p.cycle.push(card.id);s.asked++;save();
 }
 if(dailyView?.c.id===card.id&&dailyView.q.id===q.id)return dailyView;
 const options=TDDailyCore.options(q,card);
 return dailyView={q,c:card,p:{id:String(++dailyToken),options},order:shuffle({options}),imageReady:false,error:false};
}
function renderDAHealth(){
 const indicator=$("dailyHealth");indicator.hidden=!s.daily;
 if(!s.daily)return;
 const a=daStatus();
 indicator.innerHTML='<span>'+(!dailyActive()?"Daily Anatomy 연결 필요":a.queued?"동기화 대기 "+a.queued+"개":a.sendError?"전송 오류 · 다시 보내기":"Daily Anatomy 연결됨")+'</span>'+button("연동 상태","daily-status");
}
function drawDaily(){
 const el=$("quizCard"),feedback=$("quizFeedback");renderDAHealth();
 if(["won","lost"].includes(s.phase)){el.innerHTML='<p class="quiz-end">전투가 끝났어.</p>';return;}
 if(!dailyActive()){el.innerHTML='<p class="setup">Daily Anatomy 퀴즈를 다시 연결하면 전투가 이어져.</p>'+button("Daily Anatomy 연결","daily-status","solid");feedback.innerHTML="";ensureDaily();return;}
 const v=makeDaily();
 if(!v){el.innerHTML='<p class="setup">선택했던 사진 카드가 더 이상 이 퀴즈에 없어.</p>'+button("스테이지 지도로","maps");return;}
 v.imageReady=false;
 const b=TDDailyCore.box(v.c.bx),mask=(b&&!dailyRevealed)?'<span class="da-cover" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+b[2]+'%;height:'+b[3]+'%" aria-hidden="true">?</span>':"";
 if(v.c.bx!=null&&!b){v.error=true;}
 const buttons=v.q.type==="ttang"?
  (dailyRevealed?'<p class="da-answer"><strong>'+h(v.c.answer)+'</strong></p><div class="modal-actions">'+button("맞았어","daily-answer:0:"+v.p.id,"solid")+button("틀렸어","daily-answer:1:"+v.p.id)+'</div>':button("정답 보기","daily-reveal","solid")):
  choices(v.p,v.order,"daily-answer");
 el.innerHTML='<div class="quiz-label"><span>Daily Anatomy · '+h(v.q.name)+'</span><span>문제 '+s.asked+'</span></div>'+
 '<p class="prompt">'+(v.q.type==="ttang"?"사진 속 정답을 떠올리고 스스로 채점해.":"사진 속 정답을 골라.")+'</p>'+
 (v.error?'<p class="da-warning">사진 또는 가림 좌표를 불러올 수 없어. 이 카드는 건너뛸 수 있어.</p>':'<figure class="da-photo"><div><img id="dailyImage" src="'+h(v.c.url)+'" alt="Daily Anatomy 사진 문제" referrerpolicy="no-referrer">'+mask+'</div></figure><div id="dailyActions" hidden>'+buttons+'</div><p id="dailyImageError" class="da-warning" hidden>사진을 불러오지 못했어. 건너뛰어도 채점되지 않아.</p>')+
 '<div class="quiz-foot">'+button("건너뛰기","daily-skip")+'</div>';
 const img=$("dailyImage");
 if(img&&img.complete) imageState(img,img.naturalWidth>0);
 const last=s.daily.last;feedback.innerHTML=last?'<p class="da-answer">이전 결과: '+(last.r==="r"?"정답":"오답")+(last.reward?' · '+h(last.reward):' · 골드 변동 없음')+'</p>':"";
}
function imageState(img,ok){
 if(!s.daily||!dailyView||img!==$("dailyImage"))return;
 dailyView.imageReady=ok;
 $("dailyActions").hidden=!ok;$("dailyImageError").hidden=ok;
}
function gradeDaily(i){
 const p=s.daily,v=dailyView;if(!p||!v||mapOpen||modal.open||!dailyActive()||!v.imageReady||!["ready","fight"].includes(s.phase)||!Number.isInteger(i))return;
 if(v.q.type==="ttang"?(!dailyRevealed||i<0||i>1):!v.order.includes(i))return;
 const right=i===0;if(!DA().record(p.uid,p.q,v.c.id,right))return renderDAHealth();
 const fresh=right&&!p.paid.includes(v.c.id),delta=R.pay(s,right?"right":"wrong",fresh);
 if(fresh)p.paid.push(v.c.id);
 const reward=delta>0?"+"+delta+"G":delta<0?delta+"G":"";
 p.last={c:v.c.id,r:right?"r":"w",reward};p.card=null;dailyView=null;dailyRevealed=false;
 sound(right?"right":"wrong");save();drawDaily();quizPulse(right?"right":"wrong",delta);update(true);
}
function skipDaily(){
 if(!s.daily||mapOpen||modal.open||!dailyActive()||!["ready","fight"].includes(s.phase))return;
 R.pay(s,"skip");s.daily.card=null;dailyView=null;dailyRevealed=false;drawDaily();save();update(true);
}
function makePads(){
 const m=R.maps[s.map];$("field").dataset.tone=m.tone;$("mission").textContent=m.name;$("chapter").textContent=m.tag;
 $("pads").innerHTML=m.pads.map(([x,y],i)=>'<button class="pad" type="button" data-go="pad:'+i+'" style="left:'+(x/6)+'%;top:'+(y/4.4)+'%" aria-label="방어 지점 '+(i+1)+'">+</button>').join("");
}
function drawHearts(){
 const tray=$("life"),before=previousHearts;
 if(before===s.life)return;
 tray.setAttribute("aria-label","하트 "+s.life+"개 남음, 최대 "+R.MAX_LIFE+"개");
 tray.innerHTML=Array.from({length:R.MAX_LIFE},(_,i)=>{
  const empty=i>=s.life,fresh=empty&&before!==null&&i<before;
  return '<span aria-hidden="true" class="hud-heart'+(empty?' empty':'')+(fresh?' breaking':'')+'"><svg viewBox="0 0 28 27"><path class="heart-outline" d="M14 24C11 22 2 16 2 9.4A6.5 6.5 0 0 1 14 5.8 6.5 6.5 0 0 1 26 9.4C26 16 17 22 14 24Z"/><path class="heart-light" d="M6 9c.4-2.3 2.5-3.2 4.2-2.4"/><path class="heart-crack" d="M15.6 5.6 12 11.8l4 2.5-3.3 7.4"/></svg></span>';
 }).join("");
 previousHearts=s.life;
}
function update(force=false){
 const state=[s.gold,s.life,s.wave,s.phase,Math.ceil(s.waveAge),Math.ceil(s.rest),Math.ceil(s.cd),s.enemies.length,s.asked,s.right,s.wrong,s.combo,speed,s.streak,s.ultCharges,JSON.stringify(s.items),s.enemies.some(e=>!e.leak&&e.hp>0&&e.x>=0&&e.x<=600)].join("|");
 if(force||state!==statusKey){
  statusKey=state;const m=R.maps[s.map];$("gold").textContent="🪙 "+s.gold+"G";drawHearts();$("wave").textContent=s.wave+" / "+m.waves.length;
  $("timer").textContent=s.right+" / "+(s.right+s.wrong);$("combo").textContent=(s.combo??0)+"개";
  $("streak").textContent=(s.ultCharges?"충전 완료":s.streak+" / "+R.STREAK_MAX);
  $("chargeFill").style.width=(s.ultCharges?100:s.streak/R.STREAK_MAX*100)+"%";
  const u=$("ultBtn");u.disabled=!s.ultCharges||s.phase!=="fight"||!s.enemies.some(e=>!e.leak&&e.hp>0&&e.x>=0&&e.x<=600);u.dataset.charged=!!s.ultCharges;
  u.textContent=s.ultCharges?"⚡ 대격류 발동":"대격류 · 궁극기";
  const wb=$("waveBtn");wb.textContent=s.phase==="ready"?(s.wave?"휴식 ":"준비 ")+Math.max(0,Math.ceil(s.rest))+"초":s.phase==="fight"?(s.waveAge<R.MIN_WAVE?"방어 중 · "+Math.ceil(R.MIN_WAVE-s.waveAge)+"초":"남은 적 방어 중"):s.phase==="won"?"전투 결과":"다시 도전";
  const clock=$("countdown");clock.hidden=!(s.phase==="ready"&&s.wave===0);if(!clock.hidden)clock.innerHTML='<span>전투 준비</span><strong>'+Math.max(1,Math.ceil(s.rest))+'</strong><small>문제 풀이 · 타워 건설</small>';
  wb.disabled=["ready","fight"].includes(s.phase);$("pushBtn").disabled=s.phase!=="fight"||s.cd>0||!s.enemies.some(e=>!e.leak&&e.hp>0);
  $("pushBtn").textContent=s.cd>0?"연동 "+Math.ceil(s.cd)+"초":"연동 밀기";$("speedBtn").textContent=speed+"×";
  const itemKey=[s.phase,s.life,JSON.stringify(s.items),s.enemies.some(e=>!e.leak&&e.hp>0&&e.x>=0&&e.x<=600)].join("|");
  if(itemKey!==lastItems){lastItems=itemKey;
   $("items").innerHTML=Object.entries(R.items).map(([k,it])=>'<button type="button" class="orb-item" aria-label="'+h(it.name)+' '+(s.items[k]??0)+'개" data-go="item:'+k+'" title="'+h(it.hint)+'" '+(!s.items[k]||!["ready","fight"].includes(s.phase)||(k==="elixir"?s.life===R.MAX_LIFE:s.phase!=="fight"||!s.enemies.some(e=>!e.leak&&e.hp>0&&e.x>=0&&e.x<=600))?'disabled':'')+'><span aria-hidden="true">'+it.icon+'</span><b>×'+(s.items[k]??0)+'</b></button>').join("");
  }

 }
 const dk=[s.gold,s.phase,selection,radialOpen,Object.entries(s.towers).map(([i,t])=>i+t.type+t.lv+(t.job??"")).join()].join("|");
 if(!force&&dk===dockKey)return;dockKey=dk;
 [...$("pads").children].forEach((n,i)=>{
  const t=s.towers[i],k=t&&R.towers[t.type],j=R.job(t);n.dataset.active=radialOpen&&i===selection;n.dataset.built=!!t;
  n.setAttribute("aria-label",t?(j?.name??k.name)+" "+t.lv+"레벨, 방어 지점 "+(i+1):"빈 방어 지점 "+(i+1));
  if(t)n.style.setProperty("--tile",j?.color??k.color);n.innerHTML=t?'<em>'+(j?h(j.mark)+' ': '')+'Lv.'+t.lv+'</em>':"+";
 });
 if(radialOpen)renderRadial();
}
const waves=globalThis.EXAM_WAVES, topicByGroup=new Map(waves?.flat()??[]);
function quizWave(){return Math.max(1,Math.min(R.maps[s.map].waves.length,s.wave+(s.phase==="ready"?1:0)));}
function group(){if(unseenMode(s.topic)||lessonMode(s.topic))return null;if(topicByGroup.has(s.topic))return s.topic;return R.maps[s.map].quizGroups?.[quizWave()-1]??null;}
function shuffle(q){
 const o=q.options.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]];}return o;
}
function nextQuestion(){
 const g=group(),scope=poolFor(s.topic),base=s.practiceIds?scope.filter(q=>s.practiceIds.includes(q.id)):scope;
 const onlyNew=unseenMode(s.topic)&&!s.practiceIds&&!s.randomReview;
 const usable=onlyNew?base.filter(q=>!book.progress[q.id]?.attempts):base,groupBank=usable.filter(q=>!g||q.group===g),pool=groupBank.length?groupBank:usable;
 if(!pool.length){delete s.pending;return;}
 const ids=new Set(pool.map(q=>q.id));
 if(s.quizGroup!==g){s.quizGroup=g;s.seen=[];}
 const seen=new Set(s.seen.filter(id=>ids.has(id)));
 if(seen.size>=pool.length){seen.clear();if(pool.length>1&&ids.has(s.lastQuiz?.id))seen.add(s.lastQuiz.id);}
 const left=pool.filter(q=>!seen.has(q.id));
 const unseen=left.filter(q=>!book.progress[q.id]?.attempts), available=unseen.length?unseen:left;
 const q=available[Math.floor(Math.random()*available.length)];
 s.pending={id:q.id,o:shuffle(q),wave:quizWave()};s.asked++;s.seen=[...seen,q.id];
}
function figure(q){return q.figure?'<figure class="exam-fig"><img src="./td/figures/'+h(q.figure)+'.svg" alt="'+h(q.alt)+'"><figcaption>문제용 도식 · 실제 영상 아님</figcaption></figure>':"";}
function choices(q,o,kind,selected){
 return '<div class="choices">'+o.map((i,j)=>{
  const typed=Number.isInteger(selected),result=typed?(i===0?' class="correct"':i===selected?' class="incorrect"':''):'';
  return '<button type="button"'+result+(typed?' disabled':' data-go="'+kind+':'+i+':'+h(q.id)+'"')+'><b>'+(j+1)+'</b><span>'+h(q.options[i])+'</span></button>';
 }).join("")+'</div>';
}
function itemExplanation(q,selected,full=false){
 const trap=Number.isInteger(selected)&&selected>0&&q.why?.[selected]?'<p><strong>고른 선지:</strong> '+h(q.why[selected])+'</p>':"";
 const all=full&&q.why?'<details class="option-rationale"><summary>선지별 해설</summary><ol>'+q.why.map((a,i)=>'<li><strong>'+h(q.options[i])+'</strong><br>'+h(a)+'</li>').join("")+'</ol></details>':"";
 let source=(q.ref?'<p class="provenance">수업 참고: '+h(q.ref)+'</p>':"")+(q.source?'<p><a href="'+h(q.source[1])+'" target="_blank" rel="noopener">'+h(q.source[0])+'</a></p>':"");
 return '<p><b>정답: '+h(q.options[0])+'</b></p><p>'+h(q.explain)+'</p>'+trap+all+source;
}
function mark(id,i,retry){
 OPS.log(book.progress,id,i);
 const old=book.mistakes[id];
 if(i!==0){const m=old??{wrong:0,retries:0};m.wrong++;m.retries+=retry?1:0;m.cleared=false;m.pick=i;m.at=Date.now();book.mistakes[id]=m;}
 else if(old){old.cleared=true;old.retries+=retry?1:0;old.at=Date.now();}
}
function drawQuiz(){
 if(s.daily){hadDA=dailyActive();return drawDaily();}$("dailyHealth").hidden=true;
 if(s.pending?.done){s.lastQuiz=s.pending;delete s.pending;}
 const strict=unseenMode(s.topic)&&!s.practiceIds&&!s.randomReview;
 if(!byID.has(s.pending?.id)||isDMH(s.topic)&&!matchesScope(byID.get(s.pending.id),s.topic)||strict&&book.progress[s.pending.id]?.attempts||s.pending.wave!==quizWave()&&group()&&byID.get(s.pending?.id)?.group!==group()){nextQuestion();save();}
 const p=s.pending,q=byID.get(p?.id), f=$("quizFeedback");
 if(["won","lost"].includes(s.phase)){$("quizCard").innerHTML='<p class="quiz-end">전투가 끝났어. 다음 방어전에서 다시 골드를 모을 수 있어.</p>';}
 else if(!q)$("quizCard").innerHTML=strict?'<p class="quiz-end">안 푼 문제를 모두 풀었어. 원하면 이전 문제를 복습할 수 있어.</p>'+button("복습 문제 켜기","random-review","ghost"):'<p>이 전투에 쓸 문제가 없어. 지도에서 출제 범위를 다시 골라줘.</p>';
 else $("quizCard").innerHTML='<div class="quiz-label"><span>'+(q.exam?'웨이브 '+quizWave()+' · ':'')+h(q.topic)+(q.bankSource?' · '+h(q.bankSource):'')+(s.practiceIds?' · 오답만':'')+'</span><span>문제 '+s.asked+'</span></div>'+(q.exam?'':'<h3>'+h(q.title)+'</h3>')+'<p class="setup">'+h(q.setup)+'</p>'+figure(q)+'<p class="prompt">'+h(q.question)+'</p>'+choices(q,p.o,"answer")+'<div class="quiz-foot">'+button("건너뛰기","answer:skip:"+q.id)+"</div>";
 if(!s.lastQuiz||!byID.has(s.lastQuiz.id)){f.innerHTML="";return;}
 const prev=s.lastQuiz,k=byID.get(prev.id),ok=prev.result==="right",skip=prev.result==="skip";
 f.innerHTML='<details class="review '+(ok?'right':skip?'neutral':'wrong')+'"><summary><strong>'+(ok?(prev.delta?'정답 +'+prev.delta+'G':'정답 · 반복 풀이 0G'):skip?'건너뜀 · 0G':'오답 '+prev.delta+'G')+'</strong><span>이전 문제 해설</span></summary>'+itemExplanation(k,prev.pick,true)+'</details>';
}
function quizPulse(result,delta){
 const el=$("quizPulse");if(!el||result==="skip")return;
 const ok=result==="right";el.textContent=(ok?"✓ 정답":"✕ 오답")+"  "+(delta>0?"+"+delta+"G":delta<0?"−"+(-delta)+"G":"0G");
 el.className="";void el.offsetWidth;el.className=ok?"pulse-right":"pulse-wrong";
}
function answer(i,id){
 const p=s.pending;if(!p||p.done||id!==p.id||mapOpen||modal.open||!["ready","fight"].includes(s.phase)||i!=="skip"&&!p.o.includes(Number(i)))return;
 const code=i==="skip"?"skip":i==="0"?"right":"wrong",primed=s.ultCharges;
 s.rewarded??=[];
 const fresh=code==="right"&&!s.rewarded.includes(id);
 if(fresh)s.rewarded.push(id);
 const delta=R.pay(s,code,fresh);
 if(code!=="skip")mark(p.id,Number(i),false);
 s.lastQuiz={id:p.id,result:code,delta,pick:i==="skip"?null:Number(i)};delete s.pending;nextQuestion();save();
 $("quizNotify").textContent=(code==="right"?(delta?"정답, "+delta+"골드 획득. ":"정답, 이미 보상받은 문제. "):code==="wrong"?"오답, "+Math.abs(delta)+"골드 차감. ":"건너뜀. ")+"다음 문제 "+s.asked;
 if(!primed&&s.ultCharges){sound("charged");toast("연속 10정답 · 궁극기 충전!");}else sound(code);drawQuiz();quizPulse(code,delta);update();
}
function result(){
 void globalThis.TDDaily?.flush();
 shutRadial();
 const win=s.phase==="won",stars=win?R.stars(s.life):0;
 if(win&&stars>(book.stars[s.map]||0)){
  book.stars[s.map]=stars;
  if(!window.TDPublic)void rankFetch().then(x=>x.me?rankFetch("PATCH",{stars:book.stars}):null).catch(()=>{});
 }
 if(win&&window.TDPublic?.rankEnabled)book.rankPending=[...book.stars];
 save();if(win&&window.TDPublic?.rankEnabled)void flushRankSync();drawQuiz();
 show(R.maps[s.map].tag,'<h2>'+(win?'방어 성공!':'방어 실패')+'</h2>'+
  (win?'<div class="pill">'+('★'.repeat(stars)+'☆'.repeat(3-stars))+'</div>':'')+
  '<p>남은 하트 '+s.life+'/'+R.MAX_LIFE+' · 적 '+s.kills+' 격파<br>정답 '+s.right+' · 오답 '+s.wrong+'<br>복습으로 번 금화 '+s.earned+'G · 잃은 금화 '+s.lost+'G</p>'+
  '<div class="modal-actions">'+(win&&s.map<R.maps.length-1&&s.map+1<=OPS.frontier(book.stars)?button('다음 전선','next','solid'):'')+button('다시 도전','retry',win?'ghost':'solid')+button('스테이지 지도','maps')+'</div>',"result");
}
function ledger(){
 reviewRun=null;
 const all=Object.keys(book.mistakes).map(id=>byID.get(id)).filter(Boolean).sort((a,b)=>(book.mistakes[b.id].at??0)-(book.mistakes[a.id].at??0));
 const filtered=ledgerGroup==="all"?all:all.filter(q=>matchesScope(q,ledgerGroup));
 const pending=filtered.filter(q=>!book.mistakes[q.id].cleared), qs=TDSchedule.sort(ledgerTab==="all"?filtered:pending,book.mistakes,ledgerSort);
 const filter='<div class="ledger-filter"><label for="ledgerCategory">문제 주제</label><select id="ledgerCategory" class="scope-select"><option value="all">전체</option>'+[...(dmhBank.length?[["dmh","DMH 전체"],...[...dmhByKey].map(([k,l])=>[k,"DMH · "+l.title])]:[]),...topicByGroup].map(([k,v])=>'<option value="'+h(k)+'" '+(ledgerGroup===k?"selected":"")+'>'+h(v)+'</option>').join("")+'</select></div>';
 const tabs='<div class="review-tabs">'+button("다시 풀 문제 "+pending.length,"ledger-tab:pending",ledgerTab==="pending"?"solid":"ghost")+button("전체 오답 기록 "+all.length,"ledger-tab:all",ledgerTab==="all"?"solid":"ghost")+'</div>';
 const sortLabel=[["count","틀린 횟수 많은 순"],["schedule","시간표 순서"],["teacher","교수님 성함 가나다순"]];
 const order='<div class="ledger-filter"><label for="ledgerSort">정렬</label><select id="ledgerSort" class="scope-select">'+sortLabel.map(([k,v])=>'<option value="'+k+'" '+(ledgerSort===k?"selected":"")+'>'+v+'</option>').join("")+'</select></div>';
 const list=qs.map(q=>{const m=book.mistakes[q.id],t=TDSchedule.lecture(q);return '<article class="miss-row"><div><span class="kicker">'+h(q.topic)+'</span><b>'+h(q.title)+'</b><small>'+(m.cleared?'다시 맞힘':'복습 필요')+' · '+m.wrong+'회 오답</small><small class="lecture-slot">'+(t?h(t.when+' · '+(t.teacher||'교수 확인 필요')+' · '+t.title):'시간표·교수 연결 미확인')+'</small></div>'+button("다시 풀기","review-start:"+q.id)+'</article>';}).join("");
 show("전투와 별개인 복습 모드",'<h2>오답 노트</h2><p>틀렸던 문제를 다시 풀고 선지별 해설을 확인해. 여기서는 골드나 전투 점수가 바뀌지 않아. 수업 표시는 해당 문항과 관련된 시간표 기준이야.</p>'+filter+order+tabs+(list||'<p>'+(all.length?'다시 풀 문제가 없어. 지난 오답은 전체 기록에 남아 있어.':'아직 저장된 오답이 없어.')+'</p>')+button("닫기","close"),"ledger");
}
function reviewStart(id){const q=byID.get(id);if(!modal.open||!["ledger","retry-quiz"].includes(mode)||!q||!book.mistakes[id])return;reviewRun={id,o:shuffle(q),pick:null};renderRetry();}
function renderRetry(){
 const r=reviewRun,q=byID.get(r.id),done=Number.isInteger(r.pick),ok=r.pick===0;
 show("오답 다시 풀기 · "+q.topic,'<h2>'+h(q.title)+'</h2><p class="setup">'+h(q.setup)+'</p>'+figure(q)+'<p class="prompt"><strong>'+h(q.question)+'</strong></p>'+choices(q,r.o,"retry-answer",r.pick)+(done?'<div class="retry-feedback '+(ok?'right':'wrong')+'"><strong role="status">'+(ok?'정답 · 복습 완료':'오답 · 다시 풀 목록에 유지')+'</strong>'+itemExplanation(q,r.pick,true)+'</div>':'')+
 '<div class="modal-actions">'+(done&&!ok?button("한 번 더","review-start:"+r.id,"solid"):"")+button("오답 목록","ledger")+button("닫기","close")+'</div>',"retry-quiz");
}
function reviewAnswer(raw,id){
 const r=reviewRun,i=Number(raw);if(!modal.open||mode!=="retry-quiz"||r?.id!==id||Number.isInteger(r.pick)||!r.o.includes(i))return;
 r.pick=i;mark(id,i,true);stored();renderRetry();
}
function bestiary(tab="monsters",preset=null){
 if(preset)codexScope=preset;
 codexScope??={id:s.map,from:"battle",full:false};
 const m=R.maps[codexScope.id]??R.maps[0],towers=tab==="towers",full=codexScope.full;
 const entries=full?Object.keys(R.foes):R.stageFoes(m);
 const stepLabels={walk:"걷기",march:"무거운 걸음",crawl:"기어오기",run:"달리기",hop:"뜀박질",dance:"춤추기",fly:"비행",hover:"부유"};
 const wavesFor=k=>m.beats.map((groups,i)=>groups.some(g=>g.type===k)?i+1:null).filter(Boolean);
 const rank=v=>Math.round((v??0)*100)+"%";const portrait=(k,f)=>f.asset??((f.sprite??k)+".webp");
 const list=towers?Object.entries(R.towers).map(([id,t])=>'<article class="codex-foe codex-render"><img src="./td/towers/'+id+'.webp" alt="'+h(t.name)+' 렌더링"><div><b>'+h(t.name)+'</b> <span class="attack-tag">'+h(t.label)+'</span><p>건설 '+t.cost+'G · '+(id==="poison"?"초당 "+t.damage+" 피해 · 이동 약 18% 감소":"기본 공격력 "+t.damage+" · 사거리 "+t.range)+'<br>'+h(t.desc)+'</p>'+(id==='guard'?'<p class="knight-stats">'+[1,2,3].map(lv=>{const k=R.knightStats(lv);return 'Lv.'+lv+' 체력 '+k.hp+' / 공격력 '+k.attack+' / 방어력 '+k.defense;}).join('<br>')+'</p>':'')+'<p>'+h(t.concept)+'</p><div class="job-list"><small>Lv.3 특수 전직 · '+R.JOB_COST+'G · 하나 선택</small>'+R.branches[id].map(j=>'<p><b style="color:'+j.color+'">'+h(j.mark+' '+j.name)+'</b> '+h(j.desc)+'</p>').join("")+'</div></div></article>' ).join(""):
 entries.map(k=>{const f=R.foes[k],stats=full?f:R.foeStats(k,m),waves=full?[]:wavesFor(k);return'<article class="codex-foe codex-render"><button class="codex-portrait" type="button" data-go="foe:'+h(k)+'" aria-label="'+h(f.name)+' 그림 크게 보기"><img src="./td/battle/'+h(portrait(k,f))+'" data-monster-art="'+h(portrait(k,f))+'" alt="" loading="lazy"></button><div><b>'+h(f.name)+'</b> <span class="attack-tag">'+(f.boss?"최종 보스":f.mini?"중간보스":"일반")+(full?"":waves.length?" · Wave "+waves.join("·"):" · 소환으로 출현")+'</span><p>기본 체력 '+f.hp+' · '+h(stepLabels[f.gait])+ ' '+f.speed+' · 기사 상대 공격력 '+stats.attack+'<br>통과 시 하트 −'+R.leakDamage(f)+' · 물리 방어 '+rank(stats.armor)+' · 마법 저항 '+rank(stats.resist)+' · 독 저항 '+rank(f.poison)+'</p><p>'+h(f.tip)+'</p></div></article>';}).join("");
 const scope=full?"지도 · 전체 도감":m.tag;
 const tabs=full?"":'<div class="review-tabs">'+button("타워 도감","bestiary:towers",towers?"solid":"ghost")+button("이번 스테이지 몬스터","bestiary:monsters",towers?"ghost":"solid")+'</div>';
 const back=codexScope.from==="stage"?button("전투 준비로","codex-back","solid"):full?button("지도 메뉴로","codex-back","solid"):button("닫기","close","solid");
 const tip=full?"":'<p class="scope-hint">'+h(m.tacticNote||m.tactics)+'</p>';
 show(scope,'<h2>'+(full?"전체 몬스터 도감":towers?"타워 도감":"몬스터 도감")+'</h2>'+tip+tabs+list+back,"codex");
}
function help(fromHub=false){
 show("방어 교범",'<h2>길목이 전부야</h2><p>① 준비 15초 동안 타워와 문제를 준비해. 웨이브 1·2의 끝에는 중간보스, 웨이브 3의 끝에는 지역 보스가 나와.<br>② 소흡 같은 문제를 한 판에서 처음 맞히면 +'+R.REWARD+'G, 틀리면 보유금에서 최대 −'+R.PENALTY+'G. 문제를 읽거나 해설을 펼치는 동안에도 적은 계속 움직여.<br>③ 이미 지은 타워를 눌러 Lv.3까지 강화하면 두 특수 전직 중 하나를 고를 수 있어. 위험할 때는 연동 밀기로 적을 잠시 뒤로 보내.</p><p>문제를 풀거나 넘기면 다음 문제로 바로 바뀌어. 같은 웨이브에서는 같은 주제만 나오고, 다 풀면 순서를 바꿔 반복해. 웨이브는 최소 60초이고, 사이 휴식은 10초야. 2×에서도 웨이브 시간은 같아.</p><p><strong>상성:</strong> 결석 골렘은 물리 방어, 문맥 그림자는 마법 저항이 있어. 점막 수비대는 기사를 보내 일반 적을 멈춰 세워. 보스는 멈추지 않고 조금 느려져.</p><p><strong>궁극기:</strong> 전투 문제 10연속 정답으로 한 번 충전. 충전 전 오답·건너뛰기는 연속 기록을 끊지만, 충전한 뒤에는 쓸 때까지 보관돼. 대격류는 전장에 들어온 적에게 큰 피해, 방패 제거, 감속을 줘. 오답 노트는 충전에 포함되지 않아. 타워와 괴물은 공부를 위한 비유야.</p>'+
 Object.values(R.towers).map(t=>'<details><summary>'+h(t.name)+'</summary><p>'+h(t.concept)+'</p></details>').join("")+
 (fromHub?button("자료실로","hub:materials","solid"):button("닫기","close","solid")),"info");
}
function event(kind,o){
 if(kind==="clear"){sound("clear");toast("웨이브 방어 성공 · 10초 휴식 · 보급 +14G");drawQuiz();save();update(true);}
 if(kind==="won"){result();return;}
 if(kind==="lost"){save();defeatAt=clock+.95;return;}
 if(kind==="leak"){impactAt=clock;const n=$("gateHit");n.textContent="";n.classList.remove("impact");void n.offsetWidth;n.classList.add("impact");toast("쿠궁! 하트 −"+o.damage);if(clock-hitSoundAt>.14){sound("impact");hitSoundAt=clock;}save();}
 if(kind==="ultimate")sound("ultimate");
 if(kind==="bossRage"){sound("impact");toast("타락 동재 · 폭주! 방패 재생");fx.push({kind:"ring",...o,born:clock,ttl:1.05});}
 if(kind==="arrival")toast((R.foes[o.type].boss?"최종 보스 · ":"중간보스 · ")+R.foes[o.type].name);
 if(kind==="item")o.gateY=R.maps[s.map].paths[0].at(-1)[1];
 if(kind==="loot")toast("중간보스 격파 · "+R.items[o.item].name+" 획득");
 if(kind==="item"){sound(o.key==="elixir"?"charged":"push");toast(R.items[o.key].name+" 사용");}
 const ttl={shot:.28,ring:.52,dead:.63,jump:.48,push:.66,leak:1.02,blade:.28,rally:.45,ultimate:1.16,item:.9,loot:.65}[kind];if(ttl)fx.push({kind,...o,born:clock,ttl});
}
function action(id){
 const [k,x,y]=id.split(":");
 if(k==="close")return close();
 if(k==="resume")return resume();
 if(k==="maps")return maps();
 if(k==="title")return title();
 if(k==="chapters")return chapters($("titleScreen").hidden===false);
 if(k==="slide-prev")return moveChapter(chapterIndex-1);
 if(k==="slide-next")return moveChapter(chapterIndex+1);
 if(k==="slide")return moveChapter(Number(x));
 if(k==="hub")return hub(x);
 if(k==="landmark"){
  const pin=TDAtlas.data[Number(x)]?.pins[Number(y)];
  if(pin)return show("지도 랜드마크",'<div class="landmark-detail">'+TDAtlas.glyph(pin[5])+'</div><h2>'+h(pin[3])+'</h2><p>'+h(pin[4])+'</p>'+button("지도 돌아가기","close","solid"),"landmark");
 }
 if(k==="rank-publish")return void rankWrite();
 if(k==="rank-auto-on")return void rankSetAuto(true);
 if(k==="rank-remove")return void (window.TDPublic?rankSetAuto(false):rankWrite(true));
 if(k==="hub-help")return help(true);
 if(k==="ledger")return ledger();
 if(k==="ledger-sort"&&["count","schedule","teacher"].includes(x)){ledgerSort=x;return ledger();}
 if(k==="ledger-filter"){ledgerGroup=topicByGroup.has(x)||courseByKey.has(x)||validDMH(x)?x:"all";return ledger();}
 if(k==="progress")return progressDetail(x);
 if(k==="layout")return layout();
 if(k==="layout-set"&&mode==="layout"&&OPS.layouts.includes(x)){book.layout=x;syncLayout();stored();return close();}
 if(k==="ledger-tab"){ledgerTab=x==="all"?"all":"pending";return ledger();}
 if(k==="review-start")return reviewStart(x);
 if(k==="retry-answer")return reviewAnswer(x,y);
 if(k==="help")return help();
 if(k==="zone"&&R.regions[Number(x)])return maps(Number(x));
 if(k==="bestiary"&&(mode==="codex"||!mapOpen))return bestiary(x,mode==="codex"?null:{id:s.map,from:"battle",full:false});
 if(k==="stage-codex"&&mode==="stage")return bestiary("monsters",{id:stageChoice,from:"stage",full:false});
 if(k==="world-codex"&&mode==="hub"&&mapOpen)return bestiary("monsters",{id:0,from:"hub",full:true});
 if(k==="codex-back"&&mode==="codex")return codexScope?.from==="stage"?openStage(codexScope.id):hub("materials");
 if(k==="foe"&&mode==="codex"&&Object.hasOwn(R.foes,x)){
  const f=R.foes[x];return show("몬스터 도감",'<h2>'+h(f.name)+'</h2><figure class="foe-portrait"><img alt="'+h(f.name)+' 그림" src="./td/battle/'+h(f.asset??((f.sprite??x)+'.webp'))+'" data-monster-art="'+h(f.asset??'')+'"></figure><p>'+h(f.tip)+'</p>'+button("몬스터 목록","bestiary:monsters","solid"),"codex");
 }
 if(k==="fullscreen")return fullscreen();
 if(k==="combat-menu")return combatMenu();
 if(k==="daily-stage"&&mode==="stage")return openDaily(false);
 if(k==="daily-connect")return openDaily(mode==="daily-connect");
 if(k==="daily-status"&&!mapOpen&&s.daily)return openDaily(true);
 if(k==="daily-login")return void DA()?.connect();
 if(k==="daily-refresh")return void DA()?.reload();
 if(k==="daily-disconnect")return void DA()?.disconnect();
 if(k==="daily-flush")return void DA()?.flush();
 if(k==="back-stage"&&mode==="daily-stage")return openStage(stageChoice);
 if(k==="daily-play")return dailyStart();
 if(k==="daily-answer"&&dailyView?.p.id===y)return gradeDaily(Number(x));
 if(k==="daily-reveal"&&s.daily&&dailyView?.q.type==="ttang"&&dailyView.imageReady&&!mapOpen&&!modal.open){dailyRevealed=true;return drawDaily();}
 if(k==="daily-skip")return skipDaily();
 if(k==="map")return openStage(Number(x));
 if(k==="load"&&mode==="stage"&&Number(x)===stageChoice)return loadMap(Number(x),$("scopeChoice").value||"auto",null,$("scopeFilter")?.value||"all");
 if(k==="retry")return openStage(s.map);
 if(k==="next")return openStage(s.map+1);
 if(k==="answer")return answer(x,y);
 if(k==="random-review"&&!mapOpen&&!modal.open&&["ready","fight"].includes(s.phase)&&unseenMode(s.topic)&&!s.practiceIds&&!s.pending&&poolFor(s.topic).every(q=>book.progress[q.id]?.attempts)){s.randomReview=true;s.seen=[];drawQuiz();return;}
 if(k==="sound"){audioOn=!audioOn;book.sound=audioOn;syncSound();if(book.run)save();else try{localStorage.setItem(saveKey,JSON.stringify(book));}catch{}sound("build");if(mode==="combat-menu")combatMenu();return;}
 if(modal.open||mapOpen)return;
 if(k==="dock-close"){shutRadial(true);update(true);return;}
 if(k==="pad"){
  if(!R.maps[s.map].pads[Number(x)]||!["ready","fight"].includes(s.phase))return;
  if(radialOpen&&selection===Number(x)){shutRadial(true);return;}
  selection=Number(x);radialOpen=true;update(true);sound("menu");return;
 }
 if(k==="items-toggle")return setItems(!itemsOpen);
 if(k==="item"){if(R.useItem(s,x,event)){save();update(true);setItems(false);}return;}
 if((k==="build"||k==="upgrade")&&radialOpen){if(R.buy(s,selection,x)){sound(k);const [x,y]=R.maps[s.map].pads[selection];fx.push({kind:"build",x,y,born:clock,ttl:.65});toast(k==="upgrade"?"타워 강화 완료":"방어탑 배치 완료");shutRadial(true);save();update(true);}return;}
 if(k==="job"&&radialOpen){if(R.specialize(s,selection,x)){const t=s.towers[selection],[a,b]=R.maps[s.map].pads[selection];sound("upgrade");fx.push({kind:"build",x:a,y:b,born:clock,ttl:.85});toast(R.job(t).name+" 전직 완료");shutRadial(true);save();update(true);}return;}
 if(k==="sell"&&radialOpen){if(R.sell(s,selection)){toast("타워 철거");shutRadial(true);save();update(true);}return;}
 if(k==="wave"){if(["won","lost"].includes(s.phase))return result();if(s.rest<=0&&R.start(s)){sound("wave");toast("웨이브 "+s.wave+" 출격 · "+(topicByGroup.get(group())??"시험 복습"));save();update(true);}return;}
 if(k==="ultimate"){if(R.ultimate(s,event)){toast("십이지장 대격류!");save();update(true);}return;}
 if(k==="push"){if(R.push(s,event)){sound("push");toast("연동 밀기로 적을 밀어냈다");save();update();}return;}
 if(k==="speed"){speed=speed===1?2:1;update();}
}
function syncSound(){const n=$("sound");n.setAttribute("aria-pressed",audioOn);n.textContent=audioOn?"음향 켜짐":"음향 꺼짐";}
const menu={ultBtn:"ultimate",waveBtn:"wave",pushBtn:"push",speedBtn:"speed",maps:"maps",help:"help",ledger:"ledger",sound:"sound",bestiary:"bestiary",progress:"progress",layout:"layout",combatSettings:"combat-menu",fullscreen:"fullscreen",itemsToggle:"items-toggle"};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(itemsOpen&&!e.target.closest("#supplyOrb"))setItems(false);if(radialOpen&&!e.target.closest("#radial,[data-go^=pad]"))shutRadial();if(b){if(b.id!=="sound"&&(b.dataset.go||menu[b.id]))prepareAudio();action(b.dataset.go||menu[b.id]||"");}});
document.addEventListener("load",e=>{if(e.target.id==="dailyImage")imageState(e.target,e.target.naturalWidth>0);},true);
document.addEventListener("error",e=>{if(e.target.id==="dailyImage")imageState(e.target,false);},true);
let hadDA=false;
window.addEventListener("td-daily",()=>{
 if(mode==="daily-stage"||mode==="daily-connect")dailyPanel(mode==="daily-connect");
 if(s.daily&&!mapOpen){const ready=dailyActive();if(ready!==hadDA){hadDA=ready;drawDaily();}else renderDAHealth();}
});
document.addEventListener("input",e=>{if(mode==="hub"&&e.target.id==="hubSearch")$("hubEmpty").hidden=TDDispatch.filter($("hubRows"),e.target.value)>0;});
document.addEventListener("change",e=>{if(e.target.id==="ledgerCategory")action("ledger-filter:"+e.target.value);if(e.target.id==="ledgerSort")action("ledger-sort:"+e.target.value);});
window.addEventListener("resize",()=>{if(radialOpen)renderRadial();if($("chapterTrack")?.isConnected)moveChapter(chapterIndex,false);});
document.addEventListener("keydown",e=>{
 if(e.key.toLowerCase()==="u"&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!modal.open&&!mapOpen){prepareAudio();action("ultimate");return;}
 if(e.key==="Escape"&&!modal.open)shutRadial(true);
 if(!/^[1-5]$/.test(e.key)||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 const i=Number(e.key)-1;
 if(!modal.open&&!mapOpen&&s.daily&&dailyView?.q.type!=="ttang"&&dailyView?.order[i]!==undefined){e.preventDefault();return gradeDaily(dailyView.order[i]);}
 if(modal.open&&mode==="retry-quiz"&&reviewRun?.o[i]!==undefined){e.preventDefault();reviewAnswer(reviewRun.o[i],reviewRun.id);}
 else if(!modal.open&&!mapOpen&&s.pending?.o[i]!==undefined){e.preventDefault();answer(String(s.pending.o[i]),s.pending.id);}
});
modal.addEventListener("cancel",e=>{e.preventDefault();close();});
window.addEventListener("pagehide",()=>{if(book.run)save();});document.addEventListener("visibilitychange",()=>{if(document.hidden&&book.run)save();last=0;});
function render(){
 if(mapOpen)return;
 staticMap??=ART.map(R.maps[s.map],R.maps[s.map].chapter);c.drawImage(staticMap,0,0,canvas.width,canvas.height);
 const m=R.maps[s.map],[sx,sy]=m.pads[selection],sel=s.towers[selection];
 c.save();c.scale(canvas.width/600,canvas.height/440);
 ART.water(c,m,clock);ART.poisonGround(c,R.poisonGround(m,s.towers),clock);if(radialOpen&&sel&&sel.type!=="poison")ART.range(c,sx,sy,R.towerRange(sel));
 ART.gateDraw(c,m.paths[0].at(-1)[1],m.chapter,s.life,clock,Math.max(0,1-(clock-impactAt)/.37),reduced);
 const actors=[...Object.values(s.towers).map(t=>({y:m.pads[t.i][1],t})),...s.enemies.filter(e=>!e.leak&&e.hp>0).map(e=>({y:e.y,e})),...Object.values(s.towers).flatMap(t=>(t.guards??[]).map(g=>({y:g.y,g,lv:t.lv,stats:R.knightStats(t.lv,t.job)})))];
 actors.sort((a,b)=>a.y-b.y);for(const a of actors)if(a.t){const t=a.t,[x,y]=m.pads[t.i];const j=R.job(t),base=R.towers[t.type];ART.tower(c,t,x,y,clock,fx.find(f=>f.kind==="shot"&&f.x===x&&f.y===y),j?{...base,color:j.color}:base);if(j){c.save();c.fillStyle=j.color;c.strokeStyle="#2a211f";c.lineWidth=2;c.beginPath();c.arc(x+10,y-29,7,0,Math.PI*2);c.fill();c.stroke();c.fillStyle="#211b22";c.font="bold 10px sans-serif";c.textAlign="center";c.fillText(j.mark,x+10,y-25);c.restore();}}else if(a.g)ART.knight(c,a.g,a.lv,clock,a.stats.hp);else ART.enemy(c,a.e,R.foes[a.e.type],clock,s.map);
 fx=fx.filter(f=>clock-f.born<f.ttl);for(const f of fx)ART.effect(c,f,(clock-f.born)/f.ttl,R.foes[f.type]?.c);
 c.restore();
}
function frame(ms){
 const dt=last?Math.min(.15,Math.max(0,(ms-last)/1000)):0;last=ms;clock+=dt;
 if(!document.hidden&&!modal.open&&!mapOpen&&dailyActive()){
  if(s.phase==="ready"){s.rest=Math.max(0,s.rest-dt);if(s.rest===0)action("wave");}
  if(!modal.open&&s.phase==="fight"){
   let todo=dt*speed;
   while(todo>.000001&&s.phase==="fight"){const d=Math.min(todo,1/30);R.tick(s,d,event,d/speed);todo-=d;}
  }
  if(defeatAt&&clock>=defeatAt){defeatAt=0;result();}
  if(alertUntil&&clock>alertUntil){alertUntil=0;$("alert").textContent="";}
  autosave+=dt;if(autosave>4){autosave=0;save();}
  update();
 }
 render();requestAnimationFrame(frame);
}
syncSound();syncLayout();title();

requestAnimationFrame(frame);
})();
