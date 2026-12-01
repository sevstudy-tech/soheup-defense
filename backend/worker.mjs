import {verifyGoogle} from "./google.mjs";
const enc=new TextEncoder();
const alias=s=>{const n=typeof s==="string"?s.normalize("NFKC").trim().replace(/ +/g," "):"";return /^[\p{L}\p{N}_ -]{2,18}$/u.test(n)?n:null;};
const playerKey=async sub=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode("soheup-public-v1:"+sub)))).slice(0,20).map(n=>n.toString(16).padStart(2,"0")).join("");
const snapshot=v=>{
 if(!Array.isArray(v)||v.length!==50||v.some(x=>!Number.isInteger(x)||x<0||x>3))return null;
 const f=v.findIndex(x=>x===0);
 return {stage:f<0?50:f,stars:v.reduce((a,b)=>a+b,0)};
};
const read=async r=>{if(!r.headers.get("Content-Type")?.startsWith("application/json"))return null;try{const t=await r.text();return t.length<2200?JSON.parse(t):null;}catch{return null;}};
export function worker(verify=verifyGoogle){
 return {async fetch(req,env){
  const origin=req.headers.get("Origin"),url=new URL(req.url),okOrigin=typeof env.PUBLIC_ORIGIN==="string"&&origin===env.PUBLIC_ORIGIN;
  const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Vary":"Origin","X-Content-Type-Options":"nosniff"};
  if(okOrigin){headers["Access-Control-Allow-Origin"]=origin;headers["Access-Control-Allow-Methods"]="GET, POST, PATCH, DELETE, OPTIONS";headers["Access-Control-Allow-Headers"]="Authorization, Content-Type";headers["Access-Control-Max-Age"]="1800";}
  const reply=(x,status=200)=>new Response(status===204?null:JSON.stringify(x),{status,headers});
  if(url.pathname==="/api/health"&&req.method==="GET")return reply({service:"soheup-defense",loginConfigured:!!env.GOOGLE_CLIENT_ID,storageBound:!!env.DB,autoRankVersion:2});
  if(!["/api/account","/api/leaderboard"].includes(url.pathname))return reply({error:"not-found"},404);
  if(!okOrigin)return reply({error:"origin"},403);
  if(req.method==="OPTIONS")return reply(null,204);
  if(!env.DB||!env.GOOGLE_CLIENT_ID)return reply({error:"setup"},503);
  const auth=req.headers.get("Authorization"),id=auth?.startsWith("Bearer ")?await verify(auth.slice(7),env.GOOGLE_CLIENT_ID):null;
  if(!id)return reply({error:"signin"},401);
  const db=env.DB,uid=await playerKey(id.sub),q=(s,...args)=>db.prepare(s).bind(...args);
  const rankPolicy=()=>q("SELECT enabled FROM rank_policy WHERE user_id=?",uid).first();
  const setPolicy=enabled=>q("INSERT INTO rank_policy (user_id,enabled) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled",uid,enabled?1:0);
  const pushScore=(s,now)=>q("INSERT INTO ranks (user_id,stage,stars,updated_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM rank_policy WHERE user_id=? AND enabled=1) ON CONFLICT (user_id) DO UPDATE SET stage=MAX(ranks.stage,excluded.stage),stars=MAX(ranks.stars,excluded.stars),updated_at=CASE WHEN excluded.stage>ranks.stage OR excluded.stars>ranks.stars THEN excluded.updated_at ELSE ranks.updated_at END",uid,s.stage,s.stars,now,uid);
  try{
   if(url.pathname==="/api/account"){
    if(req.method==="GET"){const r=await q("SELECT nickname FROM profiles WHERE user_id=?",uid).first();const policy=r?await rankPolicy():null;return reply({playerKey:uid,nickname:r?.nickname??null,autoRank:policy?.enabled===1,hasRankPreference:!!policy});}
    if(req.method!=="POST")return reply({error:"method"},405);
    const payload=await read(req),name=alias(payload?.nickname);if(!name)return reply({error:"nickname"},400);
    try{
     const profile=q("INSERT INTO profiles (user_id,nickname,nickname_key) VALUES (?,?,?) ON CONFLICT (user_id) DO UPDATE SET nickname=excluded.nickname,nickname_key=excluded.nickname_key",uid,name,name.toLocaleLowerCase("en"));
     if(typeof payload.autoRank==="boolean")await db.batch([profile,q("INSERT INTO rank_policy(user_id,enabled) VALUES(?,?) ON CONFLICT(user_id) DO NOTHING",uid,payload.autoRank?1:0)]);
     else await profile.run();
    }
    catch(e){if(String(e).includes("UNIQUE"))return reply({error:"nickname-taken"},409);throw e;}
    const policy=await rankPolicy();return reply({nickname:name,playerKey:uid,autoRank:policy?.enabled===1,hasRankPreference:!!policy});
   }
   const profile=await q("SELECT nickname FROM profiles WHERE user_id=?",uid).first();
   if(!profile)return reply({error:"nickname-required"},409);
   if(req.method==="GET"){
    const r=await db.prepare("SELECT p.nickname, r.stage, r.stars FROM ranks r JOIN profiles p ON r.user_id=p.user_id ORDER BY r.stage DESC,r.stars DESC,r.updated_at ASC LIMIT 100").all();
    const mine=await q("SELECT p.nickname,r.stage,r.stars FROM ranks r JOIN profiles p ON r.user_id=p.user_id WHERE r.user_id=?",uid).first();
    const policy=await rankPolicy();return reply({players:r.results??[],me:mine??null,autoRank:policy?.enabled===1,hasRankPreference:!!policy});
   }
   if(req.method==="DELETE"){
    await db.batch([setPolicy(false),q("DELETE FROM ranks WHERE user_id=?",uid)]);return reply({ok:true,autoRank:false});
   }
   if(!["POST","PATCH"].includes(req.method))return reply({error:"method"},405);
   const payload=await read(req);
   if(req.method==="POST"&&payload?.autoRank===true){await setPolicy(true).run();return reply({ok:true,autoRank:true});}
   const s=snapshot(payload?.stars);if(!s)return reply({error:"progress"},400);
   const now=Date.now();
   if(req.method==="POST"){await db.batch([setPolicy(true),pushScore(s,now)]);}
   else await pushScore(s,now).run();
   const policy=await rankPolicy();return reply({ok:true,autoRank:policy?.enabled===1});

  }catch{return reply({error:"database"},503);}
 }};
}
export default worker();
