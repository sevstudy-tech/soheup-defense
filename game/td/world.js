"use strict";
((root)=>{
const regions=[
 {name:"연세대학교 의과대학",icon:"Ⅰ",sub:"봄빛 캠퍼스와 연희 숲",tone:"campus",names:["의과대학 정문","백양로 굽이","연희숲 실습로","본관 앞 계단","도서관 정원","연구동 온실","해부학 회랑","의학관 연결로","클리닉 앞 광장","의과대학 대정문"],bank:["motion","ibd","bowel","crc","kids"]},
 {name:"세브란스 병원",icon:"Ⅱ",sub:"눈 덮인 병원과 얼음 수로",tone:"snow",names:["응급실 진입로","눈 덮인 중정","푸른 유리 복도","얼음 수로","외래동 연결교","영상의학 설원","중환자실 경계","빙결 회진로","설원 임시병동","본관의 백야"],bank:["duct","stone","pancreatitis","pancmass","bilemass","rare"]},
 {name:"수술실",icon:"Ⅲ",sub:"푸른 수술등과 무균 회랑",tone:"operating",names:["수술실 전실","스크럽 스테이션","무균 통로","준비실","마취 구역","기구 보관실","영상 유도실","수술대 옆 통로","회복실 연결로","중앙 수술실"],bank:["crc","duct","stone","pancmass","hcc","bilemass"]},
 {name:"지옥",icon:"Ⅳ",sub:"용암과 균열, 세 갈래의 공세",tone:"inferno",names:["잿빛 문턱","산성 협곡","불꽃 다리","흑요석 굴절로","붉은 담도","분화구 전초기지","용암 삼거리","망령의 돌계단","균열의 원형극장","지옥의 봉인"],bank:["livertest","hepatitis","portal","pancreatitis","stone","bilemass"]},
 {name:"의학의 신들이 있는 곳",icon:"Ⅴ",sub:"하늘 정원과 황금 신전",tone:"divine",names:["아스클레피오스의 계단","히기에이아의 샘","파나케이아의 정원","구름 다리","황금 회랑","삼중 심판로","치유의 원형광장","별빛 성좌","신들의 내실","의학의 대전당"],bank:["hcc","portal","rare","livertest","crc","hepatitis"]}
];
// Each layout is a different grid-aligned battlefield; an offset palette further changes geometry per district.
const layouts=[
 {a:[[-24,126],[115,126],[165,169],[165,286],[248,329],[342,281],[342,168],[418,117],[625,117]]},
 {a:[[-24,287],[109,287],[159,239],[159,101],[227,72],[308,72],[358,126],[358,271],[441,320],[625,320]]},
 {a:[[-24,85],[135,85],[196,153],[263,153],[321,219],[424,219],[483,291],[625,291]],b:[[-24,349],[139,349],[189,282],[253,282],[321,219]]},
 {a:[[-24,201],[134,201],[184,261],[250,261],[312,314],[418,314],[467,240],[625,240]],b:[[-24,85],[148,85],[212,130],[267,130],[332,203],[415,203],[467,240]]},
 {a:[[-24,342],[102,342],[160,284],[160,173],[222,119],[315,119],[361,165],[361,279],[435,331],[625,331]],b:[[-24,87],[113,87],[170,118],[222,119]]},
 {a:[[-24,80],[130,80],[190,128],[190,225],[241,271],[330,271],[391,218],[391,149],[456,94],[625,94]],b:[[-24,349],[167,349],[241,271]]},
 {a:[[-24,68],[162,68],[226,129],[226,200],[296,252],[360,252],[429,187],[625,187]],b:[[-24,368],[119,368],[177,326],[230,326],[296,252]],c:[[-24,219],[107,219],[157,181],[192,181],[226,200]]},
 {a:[[-24,171],[118,171],[181,112],[274,112],[329,163],[329,248],[392,294],[484,294],[625,294]],b:[[-24,356],[172,356],[225,306],[269,306],[329,248]]},
 {a:[[-24,88],[125,88],[176,133],[244,133],[296,188],[375,188],[437,129],[625,129]],b:[[-24,341],[149,341],[198,292],[277,292],[337,244],[375,188]],c:[[-24,210],[132,210],[181,182],[244,182],[296,188]]},
 {a:[[-24,69],[148,69],[208,127],[260,127],[314,183],[396,183],[465,242],[625,242]],b:[[-24,357],[146,357],[202,307],[270,307],[321,256],[396,183]],c:[[-24,211],[129,211],[188,211],[255,191],[314,183]]}
];
const rosters=[
 ["acid","wave","chalk","ring","skip","chalk","portal","wave","stone","chalk"],
 ["frost","orderly","frost","spore","ring","orderly","portal","frost","stone","orderly"],
 ["sterile","stone","ring","anesthetic","scrub","spore","anesthetic","sterile","ring","anesthetic"],
 ["ember","stone","portal","spore","acid","stone","ember","spore","portal","ember"],
 ["seraph","portal","stone","seraph","frost","seraph","seraph","ember","portal","seraph"]
];
const newFoes=[
 [["registrar",0],["watchman",2],["loungeKeeper",5],["lockerGhost",8]],
 [["triage",0],["headNurse",2],["thorax",5],["specimen",8]],
 [["scrub",0],["scopeCrawler",2],["coag",5],["anesthesiaChief",8]],
 ["bilirubin","ischemia","ammonia","ascites","necrosis","fibrosis","lipase","cholesterol","varix","fulminant"].map((k,i)=>[k,i]),
 ["pavlov","fleming","hygieia","banting","warren","panacea","marshall","galen","askle","oath"].map((k,i)=>[k,i])
];
const guestFoes=[
 [[1,"goblin",1,3],[3,"monkeyno",1,4],[5,"pigjae",2,3],[7,"dongjae",0,-1]],
 [[1,"busseu",1,3],[3,"tox",1,4],[5,"ikik",0,-1],[7,"defcon",1,-1]],
 [],[],[]
];
const captains=[["professor","warden","professor"],["frostguard","mender","frostguard"],["orwarden","mender","orwarden"],["cinder","warden","hexguard"],["hexguard","frostguard","hexguard"]];
const bosses=["campboss","snowboss","orboss","hellboss","divineboss"];
// Featured enemies replace the scheduled squad or boss, never add an extra leak penalty.
const featuredCaptains={2:[0,"boyfriendNosungi"],3:[0,"boyfriendWooki"],4:[1,"dancingDongjae"],13:[0,"jawJae"],16:[1,"depp"],24:[1,"piccolokkung"],26:[1,"packJaemin"],33:[1,"smokeCat"],35:[1,"tungJae"]};
const featuredFinals={19:"defconAegis",43:"anatomyCat",48:"mifcon",49:"fallenDongjae"};
const featuredSquads={7:[1,3,"foolTrio"],11:[0,0,"boracay"],12:[0,2,"ukwook"],22:[1,4,"aoo"]};
const featuredRematches={
 18:[1,2,"dancingDongjaeRank"],
 25:[0,2,"jawJaeRank"],27:[1,2,"deppRank"],30:[1,3,"piccolokkungRank"],
 37:[0,2,"packJaeminRank"],45:[0,2,"smokeCatRank"],46:[1,2,"tungJaeRank"]
};
function dist(x,y,paths){let m=1e6;for(const l of paths)for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[u,v]=l[i],dx=u-a,dy=v-b,k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a-dx*k,y-b-dy*k));}return m;}
function pads(paths,seed){
 let n=(seed+1)*19243,r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296),pool=[];
 for(let y=47;y<412;y+=26)for(let x=52;x<552;x+=28){const xx=x+(r()-.5)*16,yy=y+(r()-.5)*16,d=dist(xx,yy,paths);if(d>43&&d<101)pool.push({x:xx,y:yy,d});}
 const selected=[];for(const [lo,hi] of [[30,155],[155,265],[265,372],[372,469],[469,545]])for(let i=0;i<2;i++){
  let options=pool.filter(o=>o.x>=lo&&o.x<hi&&selected.every(a=>Math.hypot(a.x-o.x,a.y-o.y)>65));
  options.sort((a,b)=>a.d-b.d);if(options.length)selected.push(options[Math.floor(r()*Math.min(5,options.length))]);
 }
 return selected.map(o=>[Math.round(o.x),Math.round(o.y)]);
}
const maps=regions.flatMap((region,chapter)=>region.names.map((name,i)=>{
 const layout=layouts[chapter===0?i:(i+chapter*2)%10], id=chapter*10+i;
 const mod=([x,y])=>[x<0||x>600?x:Math.round(x+Math.sin((y+id*19)/93)*9),Math.round(220+(y-220)*(1-chapter*.043)+Math.sin((x+id*37)/107)*11)];
 const join=(via)=>{const n=layout.a.findIndex(p=>p.join(",")===via.at(-1).join(","));return [...via,...layout.a.slice(n+1)];};
 const multi=chapter===0?i>=2:true, triple=chapter>=2&&i>=6-(chapter-2)*2;
 const raw=[layout.a];if(multi&&layout.b)raw.push(join(layout.b));else if(multi&&chapter>=1){const p=layout.a[Math.min(4,layout.a.length-3)];raw.push([[-24,p[1]<200?375:65],[105,p[1]<200?366:73],[p[0]-55,p[1]<200?p[1]+54:p[1]-50],p,...layout.a.slice(layout.a.indexOf(p)+1)]);}
 if(triple&&layout.c)raw.push(join(layout.c));else if(triple){const p=layout.a[Math.min(5,layout.a.length-2)];raw.push([[-24,210],[82,210],[151,225],[p[0]-70,p[1]+(p[1]>290?-38:38)],p,...layout.a.slice(layout.a.indexOf(p)+1)]);}
 const paths=raw.map(p=>p.map(mod)), r=rosters[chapter], cap=captains[chapter], t=i%3, density=Math.floor(i/3)+chapter;
 const first=r[i], pick=(start,except)=>Array.from({length:r.length},(_,k)=>r[(start+k)%r.length]).find(v=>v!==except);
 const second=pick(i+3,first),third=pick(i+6,second),fourth=pick(i+8,third);
 const sets=[[first,second,first,second,first,second],[second,first,third,second,third,first],[third,second,fourth,third,fourth,second]];
 const profiles=[
  ["armor","stone","chalk","결석 골렘의 물리 방어를 마법으로 뚫고, 조교는 화살로 마무리해."],
  ["resist","frost","orderly","빙결령의 마법 저항이 높아. 화살과 대포를 배치해."],
  ["surge","skip","wave","돌진·도약이 섞여 와. 첫 굽이와 마지막 길목에 나눠 배치해."],
  ["swarm","ring","wave","장중첩 적은 쓰러지면 둘로 갈라져. 대포를 합류점에 둬."],
  ["suture","sterile","anesthetic","봉합 유령과 마취 가스령은 서로 다른 상성을 요구해. 하나의 타워에 몰아주지 마."],
  ["hazard","spore","ember","포자군은 독을 버티고 불씨는 돌진해. 물리와 마법을 함께 준비해."],
  ["mixed","stone","portal","갑옷 골렘은 마법, 문맥 그림자는 물리 공격에 약해. 두 계열의 사거리를 겹쳐."],
  ["zeal","seraph","frost","천사는 여러 저항을 지녔고 빙결령은 마법을 버텨. 대포와 다른 계열을 섞어."],
  ["bastion","stone","spore","결석 골렘과 독에 강한 포자군이 같이 나와. 골렘에는 마법, 무리에는 대포를 써."]
 ];
 const byRegion=[[0,2,3,0],[1,0,3,1],[4,0,4,3,6],[5,6,2,8,6],[7,6,2,7,6]];
 const [profile,front,back,note]=profiles[byRegion[chapter][i%byRegion[chapter].length]];
 const hasElite=chapter>=2||(chapter===1&&i>=4)||(chapter===0&&i>=6);
 if(hasElite){
  sets[1][4]=front;sets[2][3]=front;sets[2][5]=back;
  if(chapter>=3){sets[2][2]=back;sets[1][2]=front;}
 }
 // Guarantee campaign debuts in order; earlier entrants remain in the rotation.
 const seen=newFoes[chapter].filter(x=>x[1]<=i);
 const latest=seen.at(-1)[0],earlier=seen[Math.floor(i/2)%seen.length][0];
 sets[0][3]=earlier;
 sets[1][3]=latest;
 if(i>=2)sets[2][4]=latest;
 const guests=guestFoes[chapter].filter(x=>x[0]===i);
 for(const [,key,w,k] of guests)if(k>=0)sets[w][k]=key;
 const specialSquad=featuredSquads[id],captain=featuredCaptains[id],rematch=featuredRematches[id];
 for(const pack of [specialSquad,rematch])if(pack)sets[pack[0]][pack[1]]=pack[2];
 const regionBoss=featuredFinals[id]??bosses[chapter];
 const beats=sets.map((types,w)=>{
  const n=[1,4,2,3,4,5];if(i>=4)n[4]++;if(chapter>=3)n[5]++;if(w===2&&i>=7)n[3]++;if(chapter===4&&i>=6)n[2]++;
  const at=[1,7.75,16.1,24.3,33.4,42.6], accent=i%4;
  const nudge=(k)=>k===0?0:(accent-1.5)*[0,.6,.85,1.14,.54,.65][k];
  const groups=types.map((type,k)=>({type,count:n[k],at:at[k]+nudge(k),gap:k===0?0:(k===1?1.02:.83)+(k===2?.42:0)-Math.min(.22,chapter*.035+i*.012),lane:(Math.floor(k/2)+w+Math.floor(i/2))%paths.length,split:paths.length>1&&k>=2&&(accent===2||k===4&&w>0)}));
  for(const g of groups)if(g.type==="foolTrio"){g.count=3;g.gap=.32;g.split=false;}
  if(regionBoss==="defconAegis"&&w===2){groups[5].at=51.2;groups[5].lane=(w+i)%paths.length;groups[5].split=false;}
  const specialCaptain=id===0&&w===1?"numberThree":captain?.[0]===w?captain[1]:null;
  groups.push({type:specialCaptain??(w===2?regionBoss:(guests.find(g=>g[2]===w&&g[3]===-1)?.[1]??cap[(t+w)%3])),count:1,at:54.8+(i%3)*.35,gap:0,lane:(w+i)%paths.length,split:false});
  return groups;
 });
 const waves=beats.map(v=>v.map(o=>o.type+":"+o.count).join(" "));
 const tactics=[
  ["긴 곡선의 중앙을 지켜","바깥을 크게 돌아오는 적을 두 지점에서 잡아","두 길이 합치는 짧은 구간이 중요해","두 입구보다 마지막 굽이에 화력을 겹쳐"],
  ["빙결 수로 너머 두 입구를 나눠 지켜","마법 저항이 높은 적에는 화살과 대포를 섞어","얼음길 양쪽에서 오는 무리를 합류점에서 잡아","차가운 돌다리 뒤쪽에 대비해"],
  ["수술대 사이 직각 통로에서 화력을 겹쳐","기동성 높은 적은 무균 통로의 굽이에서 막아","두 회랑에서 온 무리가 같은 문으로 들어와","짧은 회복실 연결로에는 기사로 시간을 벌어"],
  ["용암 가장자리 갈림길을 모두 살펴","가속하는 적을 좁은 다리에서 감속시켜","산성 방패 무리 앞에 마법탑을 세워","분화구 양쪽 길에서 번갈아 들어와"],
  ["신전 계단에 물리와 마법을 섞어","회복하는 적은 한 구간에서 집중 공격해","여러 저항을 가진 적에는 한 종류만 쓰지 마","세 입구가 만나는 안쪽 회랑을 지켜"]
 ][chapter][i%4];

 return {id,name,tag:`${chapter+1}-${i+1} / ${region.name}`,desc:paths.length+"개 침공로 · "+region.sub,chapter,tone:region.tone,level:i+1,paths,pads:pads(paths,id),waves,beats,tactics,profile:hasElite?profile:"starter",tacticNote:regionBoss==="fallenDongjae"?"타락 동재의 방패를 마법탑으로 깎고, 방어 자세가 바뀔 때마다 물리와 마법 화력을 맞물리게 배치해.":hasElite?note:"",quizGroups:[0,1,2].map(w=>region.bank[(i*2+w)%region.bank.length]),difficulty:Math.round((1.04+chapter*.287+i*.027)*100)/100,speed:1+chapter*.010+i*.001,seed:id};
}));
const out={maps,regions};
if(typeof module!=="undefined") module.exports=out;else root.TDWorld=out;
})(globalThis);
