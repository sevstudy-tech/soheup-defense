// Daily Anatomy uses its own Auth and Firestore instances. No backup writes.
const config={
 apiKey:"AIzaSyD1dC8HdBX0dwFErKEI9VBUQk8JkuUlX5E",
 appId:"1:198192584485:web:aef7a9b79d7de143a52ccc",messagingSenderId:"198192584485",
 projectId:"daily-anatomy-3c048",authDomain:"daily-anatomy-3c048.firebaseapp.com",
 storageBucket:"daily-anatomy-3c048.firebasestorage.app"
};
const build="https://www.gstatic.com/firebasejs/11.10.0/";
const core=globalThis.TDDailyCore, ev=()=>window.dispatchEvent(new Event("td-daily"));
let api,auth,db,boot,user,loading=false,error="",catalog=[],mark=null,fetchSeq=0,writing=null,sendError="";
const volatile=new Map();
const key=uid=>"soheup-daily-outbox-v1:"+uid;
function pending(uid){
 let saved=[];try{saved=JSON.parse(localStorage.getItem(key(uid)))??[];}catch{}
 const entries=new Map([...((Array.isArray(saved)?saved:[])),...(volatile.get(uid)??[])].filter(x=>x?.id&&core.valid(x.item)).map(x=>[x.id,x]));
 return [...entries.values()];
}
function keep(uid,entries){
 try{localStorage.setItem(key(uid),JSON.stringify(entries));volatile.delete(uid);}
 catch{volatile.set(uid,entries);}
}
function status(quick=false){return {ready:!!auth,loading,error,sendError,uid:user?.uid??null,quizzes:catalog,queued:!quick&&user?pending(user.uid).length:0};}
async function start(){
 if(boot)return boot;
 error="";loading=true;ev();
 boot=(async()=>{
  const [a,u,d]=await Promise.all([import(build+"firebase-app.js"),import(build+"firebase-auth.js"),import(build+"firebase-firestore.js")]);
  const app=a.getApps().find(a=>a.name==="daily-anatomy")??a.initializeApp(config,"daily-anatomy");
  auth=u.initializeAuth(app,{persistence:u.browserSessionPersistence,popupRedirectResolver:u.browserPopupRedirectResolver});
  db=d.getFirestore(app);api={...u,...d};await auth.authStateReady();
  u.onAuthStateChanged(auth,observe);
 })().catch(e=>{error=e.code??e.message;loading=false;boot=null;ev();throw e;});
 return boot;
}
function observe(next){
 const changed=next?.uid!==user?.uid;user=next;
 if(changed){catalog=[];mark=null;sendError="";fetchSeq++;}
 if(next){void reload();}
 else{loading=false;ev();}
}
async function connect(){
 try{
  if(!auth){await start();if(!auth)return;}
  error="";ev();await api.signInWithPopup(auth,new api.GoogleAuthProvider());
 }catch(e){error=e.code??e.message;loading=false;ev();}
}
async function reload(){
 const uid=user?.uid;if(!uid)return;
 const seq=++fetchSeq;loading=true;error="";ev();
 try{
  const get=async name=>{const snap=await api.getDocFromServer(api.doc(db,"users",uid,"backup",name));return snap.exists()?snap.data():null;};
  const [backup,logs]=await Promise.all([core.readBackup(get),api.getDocsFromServer(api.collection(db,"users",uid,"gamelog"))]);
  if(seq!==fetchSeq||user?.uid!==uid)return;
  catalog=core.quizzes(backup.deck);
  mark=core.marks(backup.prog,[...logs.docs.flatMap(d=>Array.isArray(d.data().items)?d.data().items:[]),...pending(uid).map(x=>x.item)]);
  if(pending(uid).length)void flush();
 }catch(e){if(seq===fetchSeq){error=e.code??e.message;catalog=[];mark=null;}}
 finally{if(seq===fetchSeq){loading=false;ev();}}
}
async function flush(){
 if(writing||!user||!api)return writing;
 const uid=user.uid, batch=pending(uid).slice(0,300);
 if(!batch.length)return;
 const ids=new Set(batch.map(b=>b.id));
 writing=(async()=>{
  try{
   if(auth.currentUser?.uid!==uid)return;
   await api.addDoc(api.collection(db,"users",uid,"gamelog"),{items:batch.map(b=>b.item),at:api.serverTimestamp()});
   keep(uid,pending(uid).filter(b=>!ids.has(b.id)));sendError="";
  }catch(e){sendError=e.code??e.message;}
  finally{writing=null;ev();if(!sendError&&user?.uid===uid&&pending(uid).length>=10)void flush();}
 })();
 return writing;
}
function record(uid,q,c,right){
 if(uid!==user?.uid||!catalog.find(x=>x.id===q)?.cards.some(x=>x.id===c)||!mark)return false;
 const item={q,c,r:right?"r":"w",t:Date.now()};
 const list=pending(uid);list.push({id:crypto.randomUUID(),item});keep(uid,list);mark.add(item);
 if(list.length>=10)void flush();
 return true;
}
async function disconnect(){
 if(writing)await Promise.race([writing,new Promise(resolve=>setTimeout(resolve,1400))]);
 else if(user&&pending(user.uid).length)await Promise.race([flush(),new Promise(resolve=>setTimeout(resolve,1400))]);
 if(auth)await api.signOut(auth);
}
function install(){
 window.addEventListener("pagehide",()=>{void flush();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)void flush();});
 window.addEventListener("online",()=>{void flush();});
 setInterval(()=>{void flush();},20000);
}
install();
globalThis.TDDaily={start,connect,disconnect,reload,flush,record,status,last:(q,c)=>mark?.get(q,c)?.last};
ev();
