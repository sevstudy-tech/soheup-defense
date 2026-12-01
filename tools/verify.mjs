import {DatabaseSync} from "node:sqlite";
import assert from "node:assert/strict";
import fs from "node:fs";
import {verifyGoogle} from "../backend/google.mjs";
import {worker} from "../backend/worker.mjs";
const keys=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
const jwk=await crypto.subtle.exportKey("jwk",keys.publicKey);
Object.assign(jwk,{kid:"test",alg:"RS256"});
const fetcher=async()=>Response.json({keys:[jwk]},{headers:{"Cache-Control":"public, max-age=300"}});
const encode=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
const client="example.apps.googleusercontent.com",origin="https://example.github.io";
const stamp=Math.floor(Date.now()/1000);
async function mint(sub,over={}){
 const head=encode({alg:"RS256",kid:"test"}),part=encode({iss:"https://accounts.google.com",aud:client,sub,iat:stamp,exp:stamp+3600,...over});
 const data=head+"."+part,sign=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",keys.privateKey,new TextEncoder().encode(data));
 return data+"."+Buffer.from(sign).toString("base64url");
}
const t=await mint("123456789"),v=await mint("987654321");
assert.equal((await verifyGoogle(t,client,fetcher)).sub,"123456789");
assert.equal(await verifyGoogle(t,"different",fetcher),null);
assert.equal(await verifyGoogle(await mint("123456789",{exp:stamp-12}),client,fetcher),null);
assert.equal(await verifyGoogle(await mint("123456789",{iss:"https://fake.test"}),client,fetcher),null);
const db=new DatabaseSync(":memory:");db.exec(fs.readFileSync(new URL("../backend/migrations/0001_profiles.sql",import.meta.url),"utf8"));
db.exec(fs.readFileSync(new URL("../backend/migrations/0002_rank_policy.sql",import.meta.url),"utf8"));
const app=worker((token,client)=>verifyGoogle(token,client,fetcher));const env={GOOGLE_CLIENT_ID:client,PUBLIC_ORIGIN:origin,DB:{prepare(sql){const s=db.prepare(sql);const f=args=>({run:async()=>s.run(...args),all:async()=>({results:s.all(...args)}),first:async()=>s.get(...args)});return {...f([]),bind:(...args)=>f(args)};},async batch(commands){db.exec("BEGIN");try{const res=[];for(const c of commands)res.push(await c.run());db.exec("COMMIT");return res;}catch(e){db.exec("ROLLBACK");throw e;}}}};
async function call(route,method="GET",token=t,data,site=origin){
 return app.fetch(new Request("https://backend.test/api/"+route,{method,headers:{Origin:site,...(token?{Authorization:"Bearer "+token}:{}),...(data?{"Content-Type":"application/json"}:{})},body:data?JSON.stringify(data):undefined}),env);
}
assert.equal((await call("account","OPTIONS","")).status,204);
assert.equal((await call("account","GET","")).status,401);
assert.equal((await call("account","GET",t,null,"https://foreign.test")).status,403);
assert.equal((await (await call("account")).json()).nickname,null);
assert.equal((await call("leaderboard")).status,409);
const mine=await (await call("account","POST",t,{nickname:"테스트 1"})).json();
assert.equal(mine.nickname,"테스트 1");assert.match(mine.playerKey,/^[a-f0-9]{40}$/);
assert.equal((await call("account","POST",v,{nickname:"테스트 1"})).status,409);
await call("account","POST",v,{nickname:"테스트 2"});
const stars=Array.from({length:50},(_,i)=>i<5?2:0);
await call("leaderboard","POST",t,{nickname:"위조 별명",stars});
assert.deepEqual((await (await call("leaderboard","GET",v)).json()).players,[{nickname:"테스트 1",stage:5,stars:10}]);
assert.equal((await (await call("leaderboard","GET",v)).json()).me,null);
const firstAuto=await (await call("account","POST",v,{nickname:"테스트 2",autoRank:true})).json();
assert.equal(firstAuto.autoRank,true);
await call("leaderboard","PATCH",v,{stars});
assert.equal((await (await call("leaderboard","GET",v)).json()).me.stage,5);
await call("leaderboard","DELETE",v);
await call("leaderboard","PATCH",v,{stars});
assert.equal((await (await call("leaderboard","GET",v)).json()).me,null);
console.log("PASS: JWT claims and signature, permitted origin, first nickname, uniqueness, private IDs, ranked alias from account");
