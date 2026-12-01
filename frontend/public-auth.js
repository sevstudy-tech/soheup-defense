"use strict";
(()=>{
 const cfg=window.SOHEUP_PUBLIC??{},box=document.getElementById("publicGate"),main=document.querySelector("main.shell"),p=document.getElementById("publicMessage");
 const nick=document.getElementById("publicNickname"),form=document.getElementById("publicNickForm"),googleBox=document.getElementById("publicGoogle");
 const sessKey="soheup-public-google-session-v1";
 let api,token="",player=null,loaded=false,expiry;
 try{api=new URL(cfg.apiOrigin);if(api.protocol!=="https:"||api.username||api.password||api.pathname!=="/"||api.search||api.hash)api=null;}catch{}
 function lock(message){clearTimeout(expiry);main.hidden=true;box.hidden=false;p.textContent=message;googleBox.hidden=false;form.hidden=true;}
 function clear(){
  token="";player=null;try{sessionStorage.removeItem(sessKey);}catch{}lock("Google로 로그인해 줘.");
 }
 async function request(path,method="GET",data){
  if(!api||!token)throw Error("signin");
  const r=await fetch(new URL(path,api),{method,credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",headers:{Authorization:"Bearer "+token,...(data?{"Content-Type":"application/json"}:{})},body:data?JSON.stringify(data):undefined});
  const j=await r.json();
  if(r.status===401){if(loaded){clear();location.reload();}throw Error("signin");}
  if(!r.ok)throw Error(j.error??String(r.status));return j;
 }
 function setExpiry(){
  clearTimeout(expiry);
  try{const part=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");const exp=JSON.parse(atob(part)).exp,after=exp*1000-Date.now();expiry=setTimeout(()=>{clear();if(loaded)location.reload();},Math.max(1000,Math.min(after,3700000)));}catch{}
 }
 function play(){
  if(!player?.nickname)return;
  googleBox.hidden=true;form.hidden=true;
  window.TDPublic={playerKey:player.playerKey,nickname:player.nickname,rankEnabled:player.autoRank===true,allowDaily:cfg.dailyEnabled===true,request};
  if(!loaded){
   const game=document.createElement("script");game.src="./td/game.js?v=dmh-rank2";game.async=false;
   game.onload=()=>{box.hidden=true;main.hidden=false;loaded=true;};
   game.onerror=()=>p.textContent="게임을 불러오지 못했어. 새로고침해 줘.";
   document.head.append(game);
   const nav=document.querySelector(".title-tools");
   const out=document.createElement("button");out.type="button";out.className="ghost";out.textContent="로그아웃";out.addEventListener("click",()=>{clear();location.reload();});nav?.append(out);
  }
 }
 async function login(credential){
  token=credential;p.textContent="Google 계정을 확인하는 중…";googleBox.hidden=true;form.hidden=true;
  try{
   player=await request("/api/account");
   try{sessionStorage.setItem(sessKey,token);}catch{}
   setExpiry();
   if(player.nickname){play();return;}
   p.textContent="랭킹에서 쓸 닉네임을 정해 줘. Google 이름이나 이메일은 표시되지 않아.";form.hidden=false;nick.focus();
  }catch(e){clear();p.textContent=e.message==="signin"?"로그인이 만료됐어. Google로 다시 로그인해 줘.":"서버에 연결할 수 없어. 잠시 뒤 다시 시도해 줘.";}
 }
 form.addEventListener("submit",async e=>{
  e.preventDefault();const button=form.querySelector("button");button.disabled=true;
  try{player=await request("/api/account","POST",{nickname:nick.value,autoRank:true});play();}
  catch(er){p.textContent=er.message==="nickname-taken"?"이미 쓰고 있는 닉네임이야. 다른 이름을 골라 줘.":er.message==="nickname"?"닉네임은 문자·숫자·공백·- _로 2~18자야.":"닉네임을 저장하지 못했어. 다시 시도해 줘.";}
  finally{button.disabled=false;}
 });
 if(!api||!/^[\w-]+\.apps\.googleusercontent\.com$/.test(cfg.googleClientId??"")){lock("공개용 Google 로그인 설정이 아직 완료되지 않았어.");return;}
 lock("Google로 로그인하면 전투를 시작할 수 있어.");
 const g=document.createElement("script");g.src="https://accounts.google.com/gsi/client";g.async=true;
 g.onerror=()=>p.textContent="Google 로그인 버튼을 불러오지 못했어. 새로고침해 줘.";
 g.onload=()=>{
  window.google.accounts.id.initialize({client_id:cfg.googleClientId,callback:r=>{if(r.credential)void login(r.credential);},auto_select:false});
  window.google.accounts.id.renderButton(googleBox,{type:"standard",theme:"outline",size:"large",text:"signin_with",width:245});
  let prior="";try{prior=sessionStorage.getItem(sessKey)||"";}catch{}if(prior)void login(prior);
 };
 document.head.append(g);
})();
