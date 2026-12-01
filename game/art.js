"use strict";
window.PIX=(()=>{
const T=16,TAU=Math.PI*2,clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const pixel=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)))};
const alpha=(c,n,fn)=>{c.save();c.globalAlpha*=n;fn();c.restore()};
const poly=(c,pts,col,stroke=null)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}};
const ell=(c,x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
const circle=(c,x,y,r,col)=>ell(c,x,y,r,r,col);
function shade(hex,v){const t=parseInt(hex.slice(1),16);return "rgb("+[t>>16,(t>>8)&255,t&255].map(a=>clamp(a+v,0,255)).join(",")+")"}
function random(i){i=Math.imul(i^(i>>>15),2246822519);i=Math.imul(i^(i>>>13),3266489917);return ((i^(i>>>16))>>>0)/4294967296;}
const treePaths=[
 [[-15,-10],[-13,-17],[-10,-23],[-7,-24],[-3,-34],[1,-32],[3,-29],[8,-27],[10,-21],[14,-18],[16,-9],[12,-4],[7,-2],[-8,-2],[-14,-5]],
 [[-17,-10],[-16,-16],[-11,-22],[-6,-22],[-5,-30],[0,-36],[6,-31],[10,-26],[15,-23],[17,-16],[20,-11],[14,-5],[4,-1],[-7,-1],[-14,-5]],
 [[-13,-8],[-15,-15],[-12,-22],[-7,-22],[-5,-27],[1,-27],[4,-25],[7,-27],[15,-22],[17,-17],[17,-10],[14,-7],[8,-6],[3,-3],[-4,-3],[-12,-6]]
];
function scenery(c,o,tick){
 const {kind,x,y,seed,theme}=o, key=WORLD.tile[theme], r=random(seed+9);
 c.save();c.translate(Math.round(x),Math.round(y));const px=(col,a,b,w,h)=>pixel(c,col,a,b,w,h);
 if(kind==="tree"){
  ell(c,2,0,15,6,"#060f127c");
  px("#372b24",-3,-17,6,19);px("#7b5142",-2,-15,2,16);px("#554033",3,-12,2,12);
  const p=treePaths[seed%3], idx=[-12,-7,0,8][seed%4];
  poly(c,p,shade(key.grass,-18+idx),"#0f1919");
  poly(c,p.map(([x,y])=>[x*.81-1,y*.82-6]),shade(key.grass,-6+idx));
  poly(c,[[-12,-11],[-10,-16],[-6,-17],[-4,-22],[-1,-29],[3,-26],[6,-21],[10,-19],[12,-13],[8,-15],[6,-12],[2,-16],[-2,-14],[-6,-15]],shade(key.grass,10+idx));
  for(let i=0;i<14;i++){const a=random(seed+37*i),b=random(seed+73*i);const xx=-11+a*22,yy=-27+b*19;if(Math.abs(xx)<12-(Math.max(0,-yy-21)*.85))px(shade(key.grass,i%3?12+idx:-10),xx,yy,i%3+1,1)}
  if(seed%5===0){px("#a78952",7,-18,1,2);px("#b8a466",-6,-12,2,1)}
 }else if(kind==="stone"||kind==="pillar"){
  const p=kind==="pillar";ell(c,3,1,p?13:9,4,"#0b0c1287");
  poly(c,p?[[-8,0],[-8,-26],[-4,-31],[5,-31],[8,-26],[7,0]]:[[-8,0],[-10,-6],[-5,-12],[3,-13],[8,-7],[7,0]],shade(key.road,9),"#1d2023");
  poly(c,p?[[-7,-26],[-3,-31],[5,-31],[7,-26],[3,-23],[-5,-23]]:[[-8,-5],[-4,-11],[2,-12],[7,-7],[3,-5],[-4,-4]],shade(key.road,30));
  px(shade(key.road,-16),1,p?-23:-4,p?6:5,p?22:4);
  if(p)for(let j=-19;j<1;j+=6){px(shade(key.road,-13),-7,j,14,1);px(shade(key.road,24),-6,j-1,6,1)}
  else px(shade(key.grass,8),-5,-9,5,1);
 }else if(kind==="arch"){
  ell(c,3,1,19,6,"#060c107a");
  poly(c,[[-18,0],[-17,-26],[-10,-34],[10,-34],[17,-26],[18,0],[10,0],[10,-23],[5,-28],[-5,-28],[-10,-22],[-10,0]],shade(key.road,15),"#1c2022");
  for(const k of [-15,12])for(let j=0;j<24;j+=6){px(shade(key.road,33),k,-j-4,3,2);px("#141a1c",k-1,-j,5,1)}
  px(key.accent,-2,-33,4,3);px(shade(key.road,33),-8,-32,5,2);
 }else if(kind==="bonfire"){
  ell(c,0,1,12,4,"#0b1011");for(let i=0;i<8;i++){const a=i*TAU/8;px("#8d7258",Math.cos(a)*10-2,Math.sin(a)*4-1,4,2)}
  poly(c,[[-7,0],[-5,-3],[7,-4],[9,-1],[5,1],[-6,2]],"#57342b");const h=Math.sin(tick*9+x)*2;
  poly(c,[[-5,-2],[-7,-8],[-3,-14],[-3,-7],[0,-13],[1,-21+h],[5,-12],[5,-8],[8,-10],[7,-4],[4,0]],"#c56448");
  poly(c,[[-3,-2],[-4,-7],[0,-11],[2,-15+h],[3,-7],[6,-6],[3,-1]],"#efb462");
  px("#ffe3a0",-1,-7,3,4);for(let i=0;i<3;i++){const f=(tick*(.46+i/10)+i*.32)%1;px(f<.55?"#eeb46b":"#9e8363",(i*5-5)+(f*8),-9-f*29,1,1)}
 }else if(kind==="tent"||kind==="forge"){
  const tent=kind==="tent";
  ell(c,2,0,21,6,"#08101679");
  poly(c,[[-23,-9],[-9,-28],[11,-28],[24,-9],[20,-6],[-22,-6]],tent?"#725447":"#56605a","#322b27");
  poly(c,[[-22,-9],[-9,-26],[5,-26],[0,-11]],tent?"#a27859":"#768176");
  poly(c,[[-16,-6],[-14,2],[19,2],[21,-7]],tent?"#553b32":"#403c34");
  poly(c,[[-1,-7],[7,-23],[14,-8],[13,2],[-1,2]],tent?"#272426":"#242823");
  px("#ac8457",-17,0,32,2);if(!tent){px("#ba644c",8,-7,5,6);px("#e7ab5f",8,-5,3,3)}
 }else if(kind==="banner"||kind==="sign"){
  px("#392f2c",-2,-23,3,24);px("#a38157",-2,-22,1,20);
  if(kind==="banner"){px("#776249",-7,-23,15,2);poly(c,[[-6,-21],[7,-21],[7,-5],[2,-9],[-2,-4],[-6,-6]],shade(key.accent,-31));px("#f5d28e",0,-17,2,6)}
  else{px("#695444",-8,-18,16,8);px("#a38562",-7,-17,14,1);px("#bc9b72",-6,-14,9,1)}
 }else if(kind==="altar"||kind==="ruin"||kind==="wreck"){
  ell(c,1,1,19,6,"#080d1487");
  poly(c,[[-14,-2],[-15,-8],[-10,-18],[10,-18],[15,-8],[13,-1]],shade(key.road,10),"#171c1c");
  poly(c,[[-13,-8],[-9,-16],[9,-16],[13,-8],[6,-6],[-7,-6]],shade(key.road,27));
  px(shade(key.road,-11),-10,-5,20,3);px(key.accent,-4,-12,8,1);
  if(kind==="altar"){px(key.accent,-1,-21,2,9);pixel(c,"#e8d5a8",0,-20,1,6)}
 }
 c.restore();
}
function layout(room,roomId){
 const {w,h,road,pools,blocks,theme}=room,n=w*h,key=WORLD.tile[theme], grid=new Uint8Array(n), canvas=document.createElement("canvas"), deco=[];canvas.width=w*T;canvas.height=h*T;const c=canvas.getContext("2d");c.imageSmoothingEnabled=false;
 const put=(x,y,g)=>{if(x>=0&&y>=0&&x<w&&y<h)grid[y*w+x]=g};
 function rects(rs,g){for(const [a,b,p,q]of rs)for(let y=b;y<b+q;y++)for(let x=a;x<a+p;x++)put(x,y,g)}
 rects(pools,2);rects(blocks,3);rects(road,1);
 for(let x=0;x<w;x++){put(x,0,3);put(x,h-1,3)}for(let y=0;y<h;y++){put(0,y,3);put(w-1,y,3)}
 const near=(x,y)=>room.marks.some(m=>Math.abs(x-m[0])<2&&Math.abs(y-m[1])<2)||room.props.some(p=>Math.abs(x-p.x)<2&&Math.abs(y-p.y)<2)||room.exits.some(e=>Math.abs(x-e.x)<3&&Math.abs(y-e.y)<3)||room.enemies.some(e=>e.x===x&&e.y===y);
 const wideWater=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const seed=x*391+y*2393+roomId.charCodeAt(0)*1327,k=grid[y*w+x],X=x*T,Y=y*T,v=random(seed);
   let fill=[key.floor,key.road,key.wet,key.wall][k];
   pixel(c,shade(fill,Math.round(v*(k===1?8:7))-3),X,Y,T,T);
   if(k===2){
    for(let i=0;i<6;i++){const r=random(seed+i*163+17);pixel(c,shade(fill,i%3===0?14:-8),X+Math.floor(r*12),Y+(i*7%16),2+Math.floor(r*4),1)}
    if(grid[y*w+x-1]!==2)pixel(c,shade(key.grass,-12),X,Y,2,T);
    if(grid[(y-1)*w+x]!==2)pixel(c,shade(key.grass,-9),X,Y,T,2);
    if(v>.83)wideWater.push({x:X,y:Y,r:v});
   }else{
    for(let i=0;i<8;i++){const a=random(seed+i*93+8),b=random(seed+i*53+25);pixel(c,shade(fill,i%4===0?14:i%3===0?-10:6),X+Math.floor(a*15),Y+Math.floor(b*15),1+Math.floor(a*3),1)}
    if(k===1&&["forest","hub"].includes(theme)){
     const under=shade(key.floor,3);
     for(let i=0;i<5;i++){const r=random(seed+44+i*134),v=Math.floor(random(seed+31+i*81)*15);
      if(y>0&&grid[(y-1)*w+x]===0)pixel(c,under,X+v,Y,1+(r*3|0),1+(r*4|0));
      if(y<h-1&&grid[(y+1)*w+x]===0)pixel(c,under,X+v,Y+15-(r*3|0),1+(r*3|0),1+(r*3|0));
      if(x>0&&grid[y*w+x-1]===0)pixel(c,under,X,Y+v,1+(r*3|0),1+(r*3|0));
      if(x<w-1&&grid[y*w+x+1]===0)pixel(c,under,X+15-(r*2|0),Y+v,1+(r*2|0),1+(r*4|0));}
     if(v>.91){pixel(c,shade(fill,20),X+4,Y+9,3,2);pixel(c,shade(fill,10),X+8,Y+7,2,2)}
    }
    if(k===1&&!["forest","hub"].includes(theme)){
     pixel(c,shade(fill,-9),X,Y+12,16,1);pixel(c,shade(fill,13),X+1,Y+2,13,1);pixel(c,shade(fill,-14),X+(y%2?5:11),Y+1,1,10);
    }
    if(k===0&&v>.23){const a=Math.floor(random(seed+6)*12),b=Math.floor(random(seed+29)*12);pixel(c,shade(key.grass,-12),X+a,Y+b,5,1);pixel(c,shade(key.grass,6),X+a+1,Y+b-2,1,3);pixel(c,shade(key.grass,-3),X+a+3,Y+b-1,1,2)}
    if(k===0&&!near(x,y)&&v>.9){
     const trees=["forest","hub"].includes(theme);
     if(trees&&random(seed+79)>.47){put(x,y,3);deco.push({x:X+8,y:Y+12,kind:"tree",seed,theme})}
     else if(random(seed+78)>.44){deco.push({x:X+8,y:Y+12,kind:"stone",seed,theme});put(x,y,3)}
    }
    if(k===3&&((y===0||y===h-1||x===0||x===w-1)?v>.27:v>.65)){
     const kind=["forest","hub"].includes(theme)?"tree":"pillar";
     deco.push({x:X+8,y:Y+13,kind,seed,theme});
    }
   }
 }
 for(const [x,y,kind] of room.marks)deco.push({x:x*T+8,y:y*T+9,kind,seed:x*113+y,theme});
 return {canvas,grid,deco,water:wideWater,w,h};
}
function blade(c,kind,col,x,y,a,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle="#402d2a";c.fillRect(-7,-1,10,3);const p=(co,a,b,w,h)=>pixel(c,co,a,b,w,h);
 if(kind==="spear"){p("#967154",-6,0,26,2);poly(c,[[16,-3],[27,0],[16,4],[19,0]],col,"#344640");p("#eff4d8",19,0,4,1)}
 else if(kind==="hammer"){p("#967154",-6,0,20,2);p("#413843",10,-6,8,14);p(col,11,-5,6,12);p("#f2dbec",12,-5,3,2)}
 else if(kind==="dagger"){poly(c,[[0,-2],[12,-2],[17,0],[12,2],[0,2]],col,"#2c3734");p("#ad9869",-1,-3,2,8)}
 else{poly(c,[[0,-2],[14,-3],[20,0],[14,3],[0,3]],col,"#3b3b3c");p("#d6b77b",-2,-4,2,10);p("#fff7d1",6,-2,9,1)}
 c.restore()
}
function player(c,p,w,a,t){
 const x=Math.round(p.x),y=Math.round(p.y),walking=p.moving&&!p.rolling,step=walking?Math.sin(t*(p.sprint?20:13))*2:0;
 c.save();c.translate(x,y);
 if(p.rolling){c.rotate(Math.sin(p.rolling*8)*.5);c.scale(1.08,.72)}
 if(p.inv>.02&&!p.rolling&&Math.floor(t*19)%2===0)c.globalAlpha=.62;
 ell(c,1,1,12,5,"#040809a7");
 const q=(co,x,y,w,h)=>pixel(c,co,x,y,w,h);
 q("#242327",-5,-5+step,4,6);q("#242327",2,-5-step,4,6);q("#867256",-5,-1+step,4,2);q("#867256",2,-1-step,5,2);
 poly(c,[[-7,-16],[5,-16],[8,-9],[9,-3],[-8,-3],[-7,-10]],shade(a.col,-12),"#172221");
 poly(c,[[-7,-15],[-3,-18],[3,-18],[7,-15],[6,-6],[0,-8],[-7,-6]],a.col);
 q(shade(a.col,26),-6,-13,3,4);q("#cba66e",-5,-7,11,2);q("#e8cc8f",-1,-7,3,2);
 q("#282b2b",-5,-24,10,9);q("#5c5f56",-5,-24,8,2);q("#989583",-6,-22,2,5);q("#1c2424",4,-21,2,5);
 if(Math.sin(p.face)>-.34){q("#a97c62",-3,-20,7,5);q("#d2a589",-3,-20,5,2);q("#262722",Math.cos(p.face)<0?-3:0,-19,2,1)}
 else q("#6e746b",-3,-19,6,2);
 q("#b2926b",-8,-14,3,4);
 const angle=p.swing?p.swing.dir+(p.swing.phase==="wind"?-.75:clamp((t-p.swing.strikeT)*8-.6,-.65,.95)):p.face;
 blade(c,w.icon,w.col,Math.cos(p.face)*7,-10+Math.sin(p.face)*5,angle,.68);
 c.restore()
}
function enemy(c,e,t){
 const s=e.data.size,k=e.data.kind,col=e.data.col,l=e.dead?0:e.flash>0?27:0,walking=e.moving&&!e.wind,step=walking?Math.sin(t*12+e.x)*1.5:0;
 c.save();c.translate(Math.round(e.x),Math.round(e.y));if(e.dead){c.scale(1,.35);c.rotate(.16)}
 ell(c,2,1,s+4,Math.max(4,s*.36),"#090b15a0");
 const q=(co,x,y,w,h)=>pixel(c,co,x,y,w,h);
 const edge=shade(col,-54),light=shade(col,18+l),body=shade(col,-7+l),shine=shade(col,46+l);
 if(k==="bite"||k==="charge"){
  const f=Math.cos(e.face)<0?-1:1;c.scale(f,1);
  poly(c,[[-s,-2],[-s-1,-11],[-s+4,-s-6],[3,-s-3],[s,-11],[s+4,-7],[s+2,0],[2,-1],[-5,2]],edge,"#141821");
  poly(c,[[-s,-5],[-s+4,-s-4],[3,-s-2],[s,-10],[s+3,-6],[s-3,-3],[-7,-3]],body);
  q(light,-s+4,-s,10,2);q("#f0c99d",s-1,-9,2,2);q("#cf7156",s-2,-8,2,1);q(edge,s-8,-3,4,6+step);q(edge,-s+1,-4,4,5-step);
  if(e.type==="thistle")for(let j=-s;j<9;j+=5)poly(c,[[j,-s-1],[j+2,-s-7-(j%3)],[j+5,-s+2]],light);
  if(e.type==="hound")q(shine,s+1,-4,3,2);
 }else if(k==="cast"){
  const bob=Math.sin(t*5+e.x*.09)*2;
  poly(c,[[-s,-8+bob],[-s+2,-18+bob],[-4,-25+bob],[5,-24+bob],[s,-17+bob],[s+3,-7+bob],[3,-9+bob],[0,0+bob],[-4,-8+bob]],edge,"#192426");
  poly(c,[[-s,-10+bob],[-6,-22+bob],[2,-24+bob],[7,-21+bob],[s,-12+bob],[4,-15+bob],[-3,-13+bob]],body);
  q(shine,-4,-20+bob,4,2);q(shine,4,-18+bob,3,2);q("#f7c795",-4,-9+bob,2,2);q("#f7c795",3,-9+bob,2,2);
  for(let i=0;i<4;i++){const b=(t*13+i*7)%15;q(light,Math.sin(t+i*4)*s,-b-2,1,1)}
 }else{
  const big=k.startsWith("boss")||k==="final",tor=big?s-2:s-4;
  q(edge,-tor+2,-9+step,5,12);q(edge,tor-7,-9-step,6,12);q(body,-tor+2,-3+step,6,3);q(body,tor-7,-3-step,7,3);
  poly(c,[[-tor,-17],[-tor+3,-s*1.8],[tor-2,-s*1.8],[tor,-19],[tor+2,-6],[3,-9],[-6,-7],[-tor-3,-5]],edge,"#171721");
  poly(c,[[-tor+1,-17],[-tor+4,-s*1.8],[tor-4,-s*1.8],[tor-1,-18],[tor-3,-10],[0,-13],[-tor+3,-11]],body);
  q(light,-tor+3,-s*1.6,Math.max(6,tor-2),3);q("#be846c",-tor+2,-12,tor*2-4,2);
  poly(c,[[-s*.47,-s*1.65],[-s*.42,-s*2.15],[-s*.17,-s*2.36],[s*.29,-s*2.29],[s*.47,-s*2.1],[s*.44,-s*1.61]],light,edge);
  q(edge,-s*.44,-s*1.92,s*.88,4);q(big?"#ed7e6c":"#e1c391",-s*.29,-s*1.91,s*.58,2);
  if(big){const h=s*2.4;poly(c,[[-s*.52,-h+4],[-s*.81,-h-6],[-s*.40,-h-2],[-s*.20,-h+5]],body);poly(c,[[s*.32,-h+4],[s*.71,-h-7],[s*.61,-h+6]],light);q("#e0b6aa",-1,-s*1.49,3,5)}
  if(big){
   if(e.type==="sluice"){
    poly(c,[[-s,-20],[-s-6,-30],[-s+1,-34],[-s+5,-29]],"#b79767",edge);poly(c,[[s-1,-20],[s+6,-31],[s+1,-35],[s-7,-28]],"#b79767",edge);
    q("#f2d186",-s+6,-s*1.32,5,6);q("#f2d186",s-11,-s*1.32,5,6);
   }
   if(e.type==="pressure"){
    poly(c,[[-s*.43,-47],[0,-58],[s*.42,-46],[s*.3,-40],[0,-44],[-s*.3,-40]],"#807a9d",edge);q("#d5b4e9",-1,-54,3,7);
    q("#64517d",-s+2,-18,s*2-4,7);
   }
   if(e.type==="hollo"){
    c.save();c.strokeStyle="#98d1c4";c.globalAlpha=.64+.12*Math.sin(t*4);c.lineWidth=2;
    for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,-14-i*4,13+i*3,5+i*2,0,0,TAU);c.stroke()}c.restore()
   }
   if(e.type==="last"){
    c.save();c.strokeStyle=e.shield?({blue:"#90b6f6",green:"#b2e68a",amber:"#f5cd78"}[e.shield]):"#b875a0";c.lineWidth=2;
    c.beginPath();c.arc(0,-53,20,0,TAU);c.stroke();c.restore();
    poly(c,[[-s-3,-26],[-s-8,-40],[-s+4,-34],[-s*.4,-24]],"#825875",edge);poly(c,[[s+3,-26],[s+8,-40],[s-4,-34],[s*.4,-24]],"#9f6f87",edge);
    q("#f3a9ba",-2,-37,4,8)
   }
  }
  if(k==="shield"){
   const a=Math.cos(e.face),b=Math.sin(e.face);c.save();c.translate(a*11,-10+b*6);
   poly(c,[[-6,-7],[6,-7],[8,-3],[6,6],[0,10],[-6,6],[-8,-3]],"#46525c","#a6b9b7");q("#c0af84",-1,-5,2,10);q("#c0af84",-4,-2,8,1);c.restore();
  }else blade(c,big?(e.type==="pressure"?"spear":"hammer"):"sword",shine,Math.cos(e.face)*(s-2),-10+Math.sin(e.face)*7,e.face,big?.98:.59);
 }
 if(e.wind>0&&!e.dead){const a=.29+Math.sin(t*22)*.10;alpha(c,a,()=>ell(c,0,-2,s+3,4,"#f99372"))}
 c.restore()
}
function prop(c,o,t,active=false,armed=false){
 c.save();c.translate(o.x,o.y);const p=(co,a,b,w,h)=>pixel(c,co,a,b,w,h);
 if(o.kind==="npc"||o.kind==="shop"){ell(c,0,2,8,4,"#10131799");p("#252724",-5,-13,10,16);p(o.kind==="shop"?"#755746":"#62566e",-4,-13,8,12);p("#b08b70",-3,-19,6,7);p("#57554c",-4,-21,8,4);p("#e1c895",-3,-17,2,1);p("#ada075",-5,-3,10,2)}
 if(o.kind==="chest"){p("#372a21",-8,-8,16,10);p(active?"#463731":"#996a46",-7,-9,14,7);p("#c0945b",-7,-7,12,1);p("#d6b789",-1,-7,3,5);p("#2a2725",-8,0,16,2)}
 if(o.kind==="lore"){p("#292825",-5,-6,10,8);p("#b3a17b",-5,-7,9,5);p("#f2d59b",-5,-7,5,1);p("#584a3f",-3,-5,5,1);p("#786344",1,-4,2,1)}
 if(o.kind==="herb"){p("#385945",-2,-9,2,12);p("#a2b475",-6,-8,4,3);p("#d6d990",0,-13,3,6);p("#ad9d72",2,-6,3,2)}
 if(o.kind==="lever"||o.kind==="leverbad"){ell(c,0,1,10,5,"#342825");p("#85694d",-7,-3,14,4);poly(c,[[-2,-4],[active?7:-6,-15],[active?10:-3,-13],[2,-2]],active?"#8dad66":"#c09b6c");p(active?"#c0ef8e":"#e39b76",active?6:-7,-15,5,3)}
 if(o.kind==="pad"){const colors={blue:"#9fbefa",green:"#b7de83",amber:"#f2c47e"};const col=colors[o.group];ell(c,0,0,15,8,armed?"#f1dbc55a":"#342b44");ell(c,0,0,12,6,armed?col:"#675966");poly(c,[[-5,-1],[0,-4],[5,-1],[0,3]],active?"#fff1cb":col)}
 if(o.kind==="ending"){poly(c,[[0,-25],[12,-13],[8,1],[-8,1],[-12,-13]],active?"#edd1a86f":"#272134","#bb9a71");p(active?"#ffe7a5":"#a17d79",-2,-16,4,13)}
 if(o.kind==="exit"){const col=active?"#9e8671":"#edd098";ell(c,0,0,8,3,"#0c1112b0");poly(c,[[-6,-7],[0,-12],[6,-7],[0,-2]],col);p("#202321",-1,-9,3,3)}
 if(!active&&!["pad","exit"].includes(o.kind)){const yy=-26+Math.sin(t*3+o.x)*2;p("#d7be7e",0,yy,1,2)}
 c.restore()
}
function glow(c,x,y,r,col,opacity=.22){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"#0000");c.save();c.globalCompositeOperation="screen";c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function fxArc(c,x,y,a,range,arc,col,opacity=.7){c.save();c.translate(x,y);c.rotate(a);const corners=[];for(let i=0;i<=11;i++){const d=-arc+i*arc*2/11;corners.push([Math.cos(d)*range,Math.sin(d)*range])}for(let i=11;i>=0;i--){const d=-arc+i*arc*2/11,r=range-4-4*Math.sin(i/11*Math.PI);corners.push([Math.cos(d)*r,Math.sin(d)*r])}alpha(c,opacity,()=>poly(c,corners,col));c.restore()}
return {T,TAU,shade,random,pixel,ell,circle,poly,alpha,scenery,layout,player,enemy,prop,glow,fxArc};
})();
