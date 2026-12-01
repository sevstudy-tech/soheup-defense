const ISS=new Set(["https://accounts.google.com","accounts.google.com"]);
let cached={keys:[],until:0};
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),x=>x.charCodeAt(0));
const decode=s=>JSON.parse(new TextDecoder().decode(bytes(s)));
async function keys(fetcher=fetch,force=false){
 if(!force&&cached.until>Date.now())return cached.keys;
 const r=await fetcher("https://www.googleapis.com/oauth2/v3/certs");
 if(!r.ok)throw Error("Google JWKS unavailable");
 const a=await r.json(),max=Number(/max-age=(\d+)/.exec(r.headers.get("Cache-Control")??"")?.[1]??300);
 if(!Array.isArray(a.keys))throw Error("Google JWKS invalid");
 cached={keys:a.keys,until:Date.now()+Math.max(30,Math.min(3600,max))*1000};return cached.keys;
}
export async function verifyGoogle(token,client,fetcher){
 if(typeof token!=="string"||token.length>5200||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)||!client)return null;
 const [a,b,c]=token.split(".");
 try {
  const header=decode(a),v=decode(b),now=Math.floor(Date.now()/1000);
  if(header.alg!=="RS256"||typeof header.kid!=="string"||!ISS.has(v.iss)||v.aud!==client||v.azp&&v.azp!==client||!Number.isInteger(v.exp)||v.exp<=now||!Number.isInteger(v.iat)||v.iat>now+60||now-v.iat>4*3600||typeof v.sub!=="string"||!/^\d{6,64}$/.test(v.sub))return null;
  const list=await keys(fetcher);let jwk=list.find(x=>x.kid===header.kid&&x.kty==="RSA"&&x.alg==="RS256");
  // A rotation may make the key briefly absent; do not force-fetch on every unknown key.
  if(!jwk&&!list.length)jwk=(await keys(fetcher,true)).find(x=>x.kid===header.kid&&x.alg==="RS256"&&x.kty==="RSA");
  if(!jwk)return null;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,bytes(c),new TextEncoder().encode(a+"."+b))?{sub:v.sub,exp:v.exp}:null;
 }catch{return null;}
}
