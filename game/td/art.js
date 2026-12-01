"use strict";
const TDArt=(()=>{
const shade="#201f1b", tau=Math.PI*2;
const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function ellipse(c,x,y,a,b,fill,stroke,w=1){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}}
function line(c,p,color,w){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineJoin="round";c.lineCap="round";c.lineWidth=w;c.strokeStyle=color;c.stroke();}
function shape(c,p,fill,stroke,w=1){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"#ffffff00");ellipse(c,x,y,r,r,g);}
const paintIndex=[0,1,4,2,3];
const themes=[
 {land:["#d9ef87","#9dc855","#719944"],road:["#8d7750","#b2a068","#dec185","#fae8b5","#fff6ca"],leaf:["#42682b","#699b42","#a1bf54","#dcdf82"],rock:["#777b63","#a2a58b","#eee0ba"],water:"#62bdb7",roof:"#926452"},
 {land:["#fbfeff","#d3f1fa","#a6cde6"],road:["#597a97","#8eaac1","#cbdce4","#eff9fc","#ffffff"],leaf:["#4c7898","#6e9dbb","#abe2f1","#f5feff"],rock:["#6d92b4","#a2c5da","#effafe"],water:"#6daed3",roof:"#547eaa"},
 {land:["#f6bf88","#d87d61","#a64d58"],road:["#623c4c","#a96560","#e8aa74","#ffdba2","#fff0bf"],leaf:["#713a46","#9d4e58","#d06e61","#f0ad75"],rock:["#6c3b4c","#9b6472","#e79679"],water:"#ff6b2d",roof:"#7c3443"},
 {land:["#fff8c9","#e9df9b","#b9c990"],road:["#7c8f74","#aac2a3","#cfe2c9","#f1f5d7","#fffae5"],leaf:["#568582","#81ac90","#bad29d","#f7e9a4"],rock:["#9b927a","#ccba88","#fff1ce"],water:"#79c6be",roof:"#c08e5d"},
 {land:["#f7fff4","#d9ebe5","#8baeb3"],road:["#416f70","#83b1aa","#c5e8e1","#f2fffb","#fffefd"],leaf:["#426b68","#66958c","#96baa9","#e2faef"],rock:["#648b92","#adc4c5","#f3fff7"],water:"#7cc3c6",roof:"#497c83"}
];
const pondSites=[[63,252,38,21],[528,335,47,26],[515,70,45,22],[295,376,50,25],[235,35,46,20],[54,375,30,19]];
const pondCache=new Map();
function basins(m){if(!pondCache.has(m.id))pondCache.set(m.id,pondSites.filter(([x,y,a,b])=>dist(x,y,m.paths)>a+30&&!m.pads.some(([u,v])=>Math.hypot(u-x,v-y)<a+21)).slice(0,2));return pondCache.get(m.id);}
function dist(x,y,paths){let d=1e5;for(const p of paths)for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[u,v]=p[i],dx=u-a,dy=v-b,k=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));d=Math.min(d,Math.hypot(x-a-dx*k,y-b-dy*k));}return d;}
function trail(c,p){c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const [a,b]=p[i-1],[x,y]=p[i],[v,w]=p[i+1],u=Math.min(.31,32/Math.hypot(x-a,y-b)),z=Math.min(.31,32/Math.hypot(v-x,w-y));c.lineTo(x+(a-x)*u,y+(b-y)*u);c.quadraticCurveTo(x,y,x+(v-x)*z,y+(w-y)*z);}c.lineTo(...p.at(-1));}
function rock(c,x,y,k,t){const l=t.rock;ellipse(c,x+3*k,y+2*k,10*k,4*k,"#1c211853");shape(c,[[x-10*k,y],[x-8*k,y-6*k],[x-2*k,y-10*k],[x+6*k,y-8*k],[x+10*k,y-2*k],[x+6*k,y+3*k],[x-6*k,y+3*k]],l[0],"#272723",.8);shape(c,[[x-8*k,y-6*k],[x-2*k,y-10*k],[x+6*k,y-8*k],[x+2*k,y-4*k],[x-6*k,y-2*k]],l[2]);shape(c,[[x+2*k,y-4*k],[x+6*k,y-8*k],[x+10*k,y-2*k],[x+5*k,y+2*k],[x-6*k,y+2*k],[x-6*k,y-2*k]],l[1]);}
function foliage(c,x,y,k,t,r,bush=false){
 const l=t.leaf;ellipse(c,x+7*k,y+3*k,(bush?15:18)*k,7*k,"#18281567");
 c.save();c.translate(x,y);c.scale(k,k);
 if(!bush){shape(c,[[-5,3],[-3,-18],[3,-20],[4,-1],[8,3]],"#6e452a","#332b20");line(c,[[-1,1],[0,-14]],"#b9804a",1.5);}
 const blobs=bush?[[-9,-4,8],[7,-6,10],[0,-10,11]]:[[-10,-16,9],[10,-20,12],[-9,-28,12],[6,-32,14],[-1,-41,11]];
 for(const [a,b,z] of blobs){const p=[];for(let j=0;j<13;j++){const q=j*tau/13,v=z*(.75+r()*.33);p.push([a+Math.cos(q)*v,b+Math.sin(q)*v*.84]);}shape(c,p,l[1],l[0],1.4);ellipse(c,a-2,b-3,z*.65,z*.37,l[2]);line(c,[[a-z*.38,b-2],[a-1,b-5],[a+z*.32,b-5]],l[3],1.2);}
 c.restore();
}
function fence(c,x,y,k){c.save();c.translate(x,y);c.scale(k,k);ellipse(c,10,1,23,5,"#34332262");line(c,[[-18,-10],[-3,-8],[16,-9],[31,-13]],"#483622",7);line(c,[[-18,-11],[-3,-10],[16,-11],[31,-15]],"#ab7b48",3);for(const X of [-18,3,22,31]){line(c,[[X,3],[X,-16]],"#423422",6);line(c,[[X-1,2],[X-1,-16]],"#8e6137",3);ellipse(c,X,-17,3,2,"#d5a465");}c.restore();}
function gate(c,y,t,life){
 c.save();c.translate(578,y);ellipse(c,3,7,28,32,"#22251d62");
 shape(c,[[-14,22],[-13,-19],[21,-29],[39,-19],[39,30],[12,38]],t.rock[1],shade,2);
 shape(c,[[-13,-19],[21,-29],[39,-19],[9,-9]],t.rock[2],shade,2);
 shape(c,[[9,-9],[39,-19],[39,30],[12,38]],t.rock[0],shade,2);
 for(const q of [-24,24]){
  ellipse(c,-10,q+10,14,7,"#35332170");
  shape(c,[[-24,q+3],[-24,q-22],[-17,q-26],[-4,q-27],[4,q-22],[5,q+3],[-9,q+11]],t.rock[1],shade,2);
  shape(c,[[-23,q-20],[-16,q-24],[-4,q-25],[3,q-20],[-9,q-15]],t.rock[2],shade,1);
  shape(c,[[-24,q-22],[-28,q-20],[-10,q-43],[1,q-37],[8,q-23],[-10,q-16]],t.roof,shade,2);
  line(c,[[-26,q-20],[-10,q-40],[-11,q-19]],"#d18562",2);
  for(let i=0;i<3;i++)line(c,[[-21,q-12+i*6],[-13,q-10+i*6]],"#5d57487a",1);
 }
 shape(c,[[-21,19],[-21,-4],[-15,-14],[-4,-15],[4,-8],[4,18],[-7,25]],"#231f1d",shade,2);
 for(let x=-17;x<=-3;x+=5)line(c,[[x,-9],[x,19]],"#7c5a3e",2);
 line(c,[[-21,4],[3,-1]],"#b08a51",2);
 if(life<5){line(c,[[-14,-9],[-8,-3],[-13,2],[-6,9],[-10,16]],"#1f1b1b",2.1);line(c,[[-8,-3],[-3,-5],[0,-3]],"#211a19",1.4);}
 if(life<3){line(c,[[1,-17],[6,-10],[1,-5],[8,4],[3,8],[8,21]],"#201919",2.3);line(c,[[-21,20],[-12,21],[-8,26]],"#b47454",1.8);}
 if(life===0){shape(c,[[-22,15],[-12,2],[-3,10],[5,3],[13,15],[14,27],[-22,26]],"#242020",shade,2);}
 c.restore();
}
function landmark(c,m,t,index){
 const spots=[[79,41],[525,55],[78,390],[501,389],[277,35],[318,397],[212,394]];
 const [x,y]=spots.find(([x,y])=>dist(x,y,m.paths)>60&&!m.pads.some(([u,v])=>Math.hypot(x-u,y-v)<40)&&!basins(m).some(([u,v,a])=>Math.hypot(x-u,y-v)<a+27))??[553,58];
 c.save();c.translate(x,y);ellipse(c,3,9,28,12,"#343c2960");
 if(index===2){
  glow(c,0,-3,27,"#ff923bb0");
  for(const [xx,h] of [[-14,22],[0,42],[13,30]]){shape(c,[[xx-8,5],[xx-9,-h*.53],[xx,-h],[xx+8,-h*.52],[xx+9,5]],"#723f55","#4c3545",1.5);shape(c,[[xx,-h],[xx+8,-h*.52],[xx+9,5],[xx+2,0]],"#f79174");}
 }else{
  const wall=index===1?"#e9f3f5":"#e7cd98",roof=t.roof;
  shape(c,[[-26,5],[-26,-25],[-18,-37],[22,-37],[30,-23],[30,4],[13,11],[-17,11]],wall,"#7f7960",1.6);
  shape(c,[[-31,-22],[-25,-32],[0,-46],[27,-31],[33,-22],[0,-19]],roof,"#6b6856",1.4);
  if(index===1){line(c,[[-6,-16],[6,-16]],"#e7686b",4.3);line(c,[[0,-22],[0,-10]],"#e7686b",4.3);}
  else {for(const xx of [-18,0,18])line(c,[[xx,-16],[xx,4]],"#ffebbd",5);}
  shape(c,[[-6,8],[-6,-5],[0,-9],[6,-5],[6,8]],"#506d6c","#776b4f");
  line(c,[[-30,12],[30,12]],"#f2dc9a",2.2);
 }
 c.restore();
}
/* Miniatures use the same three-quarter, inked-and-painted perspective as foliage. */
function facade(c,x,y,w,h,k,kind){
 c.save();c.translate(x,y);c.scale(k,k);
 const hospital=kind==="glass"||kind==="round", [top,main,side,edge]=hospital?
  ["#eff8f0","#f4e3c9","#9daba8","#50646a"]:["#f1e8cc","#e5dfd0","#b3b5ae","#686d59"];
 ellipse(c,w*.15,7,w*.65,13,"#223e3947");
 const left=-w/2,right=w/2,depth=Math.min(23,w*.23);
 shape(c,[[left,1],[left,-h],[right,-h],[right,1]],main,edge,1.7);
 shape(c,[[right,1],[right,-h],[right+depth,-h-10],[right+depth,-9]],side,edge,1.7);
 shape(c,[[left,-h],[left+depth,-h-10],[right+depth,-h-10],[right,-h]],top,edge,1.5);
 line(c,[[left+1,-h+3],[right,-h+3],[right+depth,-h-7]],"#fdf6dd",1.6);
 const floors=hospital?Math.max(3,Math.round(h/7)):Math.max(2,Math.round(h/15));
 for(let row=0;row<floors;row++){
  const yy=-h+7+row*(h-11)/floors, d=hospital?3.8:6;
  if(kind==="round"){
   c.beginPath();c.moveTo(left+4,yy-2);c.quadraticCurveTo(0,yy+4,right-4,yy-2);c.lineWidth=4.4;c.strokeStyle=row%2?"#447c9c":"#568fae";c.stroke();
   c.beginPath();c.moveTo(left+4,yy-3);c.quadraticCurveTo(0,yy+3,right-4,yy-3);c.lineWidth=1;c.strokeStyle="#c8e8ee";c.stroke();
  }else if(hospital){
   shape(c,[[left+5,yy],[right-5,yy],[right-5,yy+d],[left+5,yy+d]],row%2?"#4980a1":"#699bb5");
   for(let j=left+9;j<right-5;j+=9)line(c,[[j,yy],[j,yy+d]],"#c1dce8",.65);
  }else{
   line(c,[[left+1,yy+9],[right-2,yy+9]],"#a2a99e73",.62);
   for(let j=left+7;j<right-4;j+=8){line(c,[[j,-h+4],[j,-1]],"#c0bbad88",.48);
    if(kind!=="blank"||row===0&&j>right-34||j<left+18){c.fillStyle=j%3?"#627f86":"#75969b";c.fillRect(j,yy,4.5,d);line(c,[[j+1,yy+.4],[j+1,yy+d-1]],"#cbd9d9",.65);}
   }
  }
  if(row%2===0||hospital)line(c,[[right+4,yy],[right+depth-2,yy-7]],hospital?"#527689":"#8e958b",hospital?2:.8);
 }
 if(kind==="round"){for(const j of [-.32,-.13,.11,.32])line(c,[[j*w,-h+4],[j*w,-4]],"#d8e9e3b3",1);}
 if(kind==="blank"){c.fillStyle="#80929b";c.fillRect(left+19,-h*.57,17,8);line(c,[[left+21,-h*.51],[left+32,-h*.51]],"#f3ecd3",1.3);}
 c.restore();
}
function pavilion(c,x,y,k,index,variant){
 c.save();c.translate(x,y);c.scale(k,k);
 const med=index===0,hosp=index===1;
 if(med||hosp){
  const mat=hosp?["#bfd3dc","#edf4ef","#83a7b7"]:["#a6aa8a","#ddd7b7","#939b83"];
  shape(c,[[-66,5],[-53,-14],[46,-24],[71,-10],[58,12],[-45,19]],mat[0],"#768475",1.15);
  for(let z=0;z<4;z++)line(c,[[-63+z*3,6+z*2],[60+z*2,2+z*3]],mat[1],1.2);
  if(med){
   facade(c,22,-15,69,variant%2?36:45,1,variant%3===1?"class":"blank");
   facade(c,-21,0,68,variant%2?47:34,1,variant%3===1?"blank":"class");
   shape(c,[[-20,-1],[-20,-13],[-8,-13],[-8,-1]],"#4c6470","#787762");
   line(c,[[-25,-14],[-2,-14]],"#f7ebcf",3.6);
   for(const [xx,yy] of [[-42,5],[35,2],[47,4]]){ellipse(c,xx,yy,5.3,2,"#53633c");ellipse(c,xx-1,yy-1,4,2.1,variant%2?"#95a370":"#de93aa");}
  }else{
   facade(c,21,-9,72,70,1,"glass");
   facade(c,-31,-2,50,51,1,"round");
   facade(c,3,7,50,19,1,"glass");
   shape(c,[[-13,-2],[-7,-10],[25,-10],[34,-4],[27,1],[-6,2]],"#92c7d9","#516f78",1.25);
   for(let xx=-5;xx<28;xx+=7)line(c,[[xx,-7],[xx-2,0]],"#e2f5f3",.9);
   for(const xx of [-9,27])line(c,[[xx,9],[xx,1]],"#f5f0dd",2.1);
   line(c,[[20,12],[45,11]],"#f9ffff",3);
  }
 }else if(index===4){
  shape(c,[[-65,8],[-53,-49],[51,-49],[63,8]],"#cadcd3","#5d8985",1.6);
  for(let x=-48;x<59;x+=14)line(c,[[x,-47],[x,7]],"#edf9ed",.9);
  for(const [dx,dy] of [[-27,-5],[25,-16]]){
   ellipse(c,dx+5,dy+1,27,8,"#3e66634d");
   line(c,[[dx-8,dy+4],[dx-5,dy-10],[dx+15,dy-10],[dx+20,dy+4]],"#71918d",3);
   shape(c,[[dx-24,dy-11],[dx-20,dy-21],[dx+20,dy-21],[dx+24,dy-11]],"#478e92","#3a555e",1.5);
   line(c,[[dx-17,dy-18],[dx+16,dy-18]],"#b8e8dc",1.4);
   line(c,[[dx+14,dy-15],[dx+15,dy-51],[dx-1,dy-52],[dx-7,dy-41]],"#688b87",2.6);
   ellipse(c,dx-8,dy-40,10,5,"#f2ffdc","#578278",1.25);
   for(const l of [-4,0,4])ellipse(c,dx-8+l,dy-39,1.7,1.2,"#e9bd55");
  }
  shape(c,[[42,-38],[55,-38],[55,-25],[42,-25]],"#285960","#5d8886",1.1);line(c,[[44,-31],[48,-31],[49,-34],[50,-29],[53,-31]],"#a5e8b2",1.0);
 }else if(index===2){
  ellipse(c,0,0,65,20,"#65374f76");ellipse(c,-4,-1,52,14,"#ff7a3d","#68414e",2.6);
  ellipse(c,4,-4,35,8,"#ffb25d");line(c,[[-38,-1],[-18,-6],[-7,-3],[11,-8],[29,-8]],"#ffe491",2.5);
  for(const [xx,h,w] of [[-48,35,19],[-22,55,25],[11,27,16],[26,65,29],[48,40,19]]){
   const b=4+(xx%3)*3;shape(c,[[xx-w,b],[xx-w*.56,b-h*.65],[xx,b-h],[xx+w*.26,b-h*.52],[xx+w*.60,b]],"#854453","#4d3042",2);
   shape(c,[[xx,b-h],[xx+w*.26,b-h*.52],[xx+w*.60,b],[xx+1,b-h*.25]],"#e59276");line(c,[[xx,b-h+2],[xx-5,b-h*.61],[xx-4,b-h*.39]],"#ffc390",1.3);
  }
 }else{
  for(let i=0;i<4;i++)shape(c,[[-60+i*4,8-i*4],[46-i*3,8-i*4],[57-i*3,0-i*4],[-49+i*4,0-i*4]],i%2?"#e7cd89":"#fff0b9","#a88e57",.8);
  shape(c,[[-49,-8],[-49,-43],[47,-43],[47,-8]],"#dfc58d","#7c7657",1.6);
  for(const xx of [-40,-22,-4,14,32]){line(c,[[xx,-12],[xx,-43]],"#ac9764",9);line(c,[[xx-1,-12],[xx-1,-43]],"#f9e7ab",6);line(c,[[xx-5,-13],[xx+5,-13]],"#fff1bf",2.4);}
  shape(c,[[-57,-45],[-1,-72],[53,-46],[-1,-41]],"#e9c260","#8c713c",1.8);
  line(c,[[-53,-46],[-1,-68],[47,-46]],"#fff0ad",2.6);
  ellipse(c,-1,-54,5,5,"#fdf1b6","#af7e31",1.5);
 }
 c.restore();
}
function surroundings(c,m,t,index,r,ponds){
 const edge=m.paths[0].at(-1)[1],pool=[];
 const ok=(x,y,k)=>[[x-54*k,y],[x+55*k,y],[x,y],[x-30*k,y-32*k],[x+42*k,y-36*k],[x,y-49*k],[x+47*k,y-57*k]].every(([u,v])=>
   dist(u,v,m.paths)>29&&!m.pads.some(([a,b])=>Math.hypot(u-a,v-b)<23)&&!ponds.some(([a,b,w,h])=>Math.hypot((u-a)/(w+5),(v-b)/(h+5))<1));
 for(const k of [1.02,.84,.68,.53])for(let y=Math.ceil(69*k);y<427;y+=10)for(let x=Math.ceil(61*k);x<545-61*k;x+=10){
  if(ok(x,y,k))pool.push([x,y,k,r()+(y<125?.39:0)+(y>355?.16:0)]);
 }
 pool.sort((a,b)=>b[2]-a[2]||b[3]-a[3]);
 const built=[];
 /* The end of the lane gets a place-specific building too, always offset from the path. */
 const anchorY=edge<218?413:105,anchorScale=index===1?.97:1.03;
 const anchor=[543,anchorY,anchorScale];
 if(ok(...anchor))built.push(anchor);
 for(const spot of pool){
  if(built.some(([a,b,k])=>Math.hypot((spot[0]-a)/1.25,spot[1]-b)<(k+spot[2])*55))continue;
  built.push(spot);if(built.length>=2+(m.level%3===0?1:0))break;
 }
 for(const [x,y,k] of built.sort((a,b)=>a[1]-b[1]))pavilion(c,x,y,k,index,m.seed+x);
 return built.length;
}
function siteSign(c,m,index){
 const title=["의과대학","세브란스","용암 균열","의학 신전","수술실"][index], x=600-12, y=420;
 c.textAlign="right";c.font="900 11px system-ui, sans-serif";const w=c.measureText(title).width;
 shape(c,[[x-w-19,y-13],[x+3,y-13],[x+3,y+5],[x-w-19,y+5]],["#355747","#335168","#773e39","#775e32","#346364"][index],"#fff4cd",.85);
 c.fillStyle="#fffae7";c.fillText(title,x-3,y);
}
function map(m,index){
 index=paintIndex[index];
 const a=document.createElement("canvas");a.width=1200;a.height=880;const c=a.getContext("2d");c.scale(2,2);
 const t=themes[index],r=rng(7521+(m.seed??index)*167), ponds=basins(m);
 const g=c.createRadialGradient(213,106,42,301,205,445);t.land.forEach((col,i)=>g.addColorStop(i*.5,col));c.fillStyle=g;c.fillRect(0,0,600,440);
 if(index===4)for(let x=-514;x<640;x+=32){line(c,[[x,0],[x+512,440]],"#517b7b3b",1);line(c,[[x+500,0],[x-6,440]],"#e2fffcb2",1);}
 for(let i=0;i<900;i++){const x=r()*600,y=r()*440;ellipse(c,x,y,3+r()*21,1+r()*6,["#e3d28613","#b1d76520","#293e2021","#f9d98b09"][i%4]);}
 for(const [x,y,a,b] of ponds){
  ellipse(c,x+2,y+5,a+14,b+14,"#27342e66");ellipse(c,x,y,a+10,b+9,t.rock[0]);
  ellipse(c,x,y-2,a+6,b+6,t.rock[1]);ellipse(c,x,y,a,b,t.water,"#29473d",2.2);ellipse(c,x-5,y-3,a*.68,b*.73,"#b6d7b830");
  for(let i=0;i<15;i++){const q=i*tau/15;rock(c,x+Math.cos(q)*(a+3),y+Math.sin(q)*(b+3),.35+r()*.30,t);}
 }
 for(const [w,k] of [[68,0],[62,1],[56,2],[49,3]]){
  c.beginPath();c.lineJoin="round";c.lineCap="round";c.strokeStyle=t.road[k];c.lineWidth=w;
  for(const p of m.paths){trail(c,p);c.stroke();}
 }
 for(let i=0;i<2100;i++){
  const x=r()*600,y=r()*440,d=dist(x,y,m.paths);
  if(d<22){if(i%6<2)ellipse(c,x,y,1.1+r()*4,.6+r()*1.3,i%2?"#73593d19":"#fff1b87e");
   if(i%149===0)rock(c,x,y,.26,t);continue;}
  if(ponds.some(([a,b,w,h])=>Math.hypot((x-a)/(w+7),(y-b)/(h+7))<1))continue;
  if(d<37||i%7===0){
   const w=.5+r()*2.5;line(c,[[x-w,y],[x,y-2.4*w],[x+w,y]],i%2?t.leaf[1]:t.leaf[2],1+r());if(i%13===0)ellipse(c,x,y-3*w,1.15,.85,"#f4db9b");
  }
 }
 const pieces=[];
 for(let i=0;i<170;i++){const x=4+r()*592,y=12+r()*409;
  if(dist(x,y,m.paths)<37||m.pads.some(([a,b])=>Math.hypot(x-a,y-b)<34)||ponds.some(([a,b,w,h])=>Math.hypot((x-a)/(w+13),(y-b)/(h+16))<1)||x>538&&Math.abs(y-m.paths[0].at(-1)[1])<85)continue;
  pieces.push([x,y,r(),r()]);
 }
 for(const [x,y,k,j] of pieces.sort((a,b)=>a[1]-b[1])){
  if(k<.36){rock(c,x,y,.44+j*.62,t);rock(c,x+9,y+4,.25,t);}
  else if(index!==4)foliage(c,x,y,.37+j*.40,t,r,k<.73);
  else if(k>.88){shape(c,[[x-6,y],[x-6,y-8],[x+6,y-11],[x+9,y-6],[x+9,y]],"#94b7b7","#688285",1);}
 }
 if(index===0)fence(c,60,402,.86);
 const architecture=surroundings(c,m,t,index,r,ponds);
 for(const [x,y] of m.pads){
  ellipse(c,x+3,y+5,20,12,"#25291e77");ellipse(c,x,y+1,18,12,t.rock[0],shade,1.35);
  ellipse(c,x,y-1,17,10,t.rock[1]);ellipse(c,x,y-1,13,7,"#282c285e","#d8c8a884",1);
  for(let j=0;j<8;j++){const q=j*tau/8;ellipse(c,x+Math.cos(q)*15,y-1+Math.sin(q)*8,1.45,1,t.rock[2]);}
 }
 for(const p of m.paths){const e=p[0][1];for(let k=0;k<2;k++)shape(c,[[9+k*13,e-5],[16+k*13,e],[9+k*13,e+5],[12+k*13,e]],"#9b503f","#5f3c2e",.7);}
 const v=c.createRadialGradient(300,199,180,300,215,381);v.addColorStop(0,"#25211a00");v.addColorStop(1,"#15180e36");c.fillStyle=v;c.fillRect(0,0,600,440);
 for(let i=0;i<48;i++){const x=8+r()*584,y=15+r()*411;if(dist(x,y,m.paths)>37&&!m.pads.some(([a,b])=>Math.hypot(x-a,y-b)<18)){
  if(index===0||index===3){ellipse(c,x,y,2.9,1.8,index===0?(i%2?"#fff3a1":"#ffbfd0"):"#fff8d0");ellipse(c,x,y,1.1,.85,"#e3a648");}
  else if(index===1)line(c,[[x-3,y],[x+3,y]],"#ffffffb5",1.4);
  else line(c,[[x-4,y+1],[x-1,y-3],[x+2,y],[x+7,y-4]],"#ffdf9366",1.45);
 }}
 if(!architecture)landmark(c,m,t,index);
 siteSign(c,m,index);
 for(const p of m.paths){const y=p[0][1];ellipse(c,8,y,14,13,index===2?"#bb38357a":"#4e537977");line(c,[[4,y-5],[10,y],[4,y+5]],"#fff6d4bf",2);}

 return a;
}
const ids=["acinar","buffer","bile","acid","wave","stone","skip","ring","bud","portal","boss","shell","guard","knight","poison","professor","orderly","suture","imp","angel","aristotle","dongjae","defcon","goblin","ikik","pigjae","busseu","monkeyno","tox"];
const towerIds=new Set(["acinar","buffer","bile","guard","poison"]);
const sprites=Object.fromEntries(ids.map(id=>{const a=new Image();a.src="./td/"+(towerIds.has(id)?"towers/":"battle/")+id+".webp";return [id,a]}));
const customSprites={}, paintedSprites=new Map();
const paintable=(asset)=>typeof asset==="string"&&asset.endsWith("-photo.webp");
// Render photographic references in the same ink-and-warm-shadow language as the map.
// Work once per monster, at sprite resolution, rather than per animation frame.
function paintedSprite(asset,img){
 if(!paintable(asset))return null;
 if(paintedSprites.has(asset))return paintedSprites.get(asset);
 if(!img?.naturalWidth||typeof document==="undefined"||typeof document.createElement!=="function")return null;
 try{
  const z=Math.min(1,210/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*z),h=Math.round(img.naturalHeight*z),pad=4;
  const canvas=document.createElement("canvas");canvas.width=w+pad*2;canvas.height=h+pad*2;
  const c=canvas.getContext("2d",{willReadFrequently:true});c.drawImage(img,pad,pad,w,h);
  const nw=canvas.width,nh=canvas.height,im=c.getImageData(0,0,nw,nh),src=im.data;
  const out=c.createImageData(nw,nh),dst=out.data;
  const lum=i=>(src[i]*.28+src[i+1]*.58+src[i+2]*.14);
  const directions=[-4,4,-nw*4,nw*4],ring=[[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,1],[1,-1],[-1,-1]].map(([dx,dy])=>(dy*nw+dx)*4);
  const step=27, soften=v=>v*.29+Math.round(v/step)*step*.71,clamp=v=>Math.max(0,Math.min(255,v));
  for(let y=2;y<nh-2;y++)for(let x=2;x<nw-2;x++){
   const i=(y*nw+x)*4,alpha=src[i+3];
   let silhouette=0;
   for(const offset of ring)silhouette=Math.max(silhouette,src[i+offset+3]);
   const a=alpha/255,edgeAlpha=silhouette/255*(1-a)*.93;
   const total=a+edgeAlpha;if(!total)continue;
   let r=src[i]*1.5,g=src[i+1]*1.5,b=src[i+2]*1.5,weight=1.5;
   const value=lum(i);
   let peak=0;
   for(const off of directions){
    const n=i+off;
    if(src[n+3]<175)continue;
    const delta=Math.abs(value-lum(n));peak=Math.max(peak,delta);
    const k=delta<18?1:delta<36?.36:0;
    r+=src[n]*k;g+=src[n+1]*k;b+=src[n+2]*k;weight+=k;
   }
   const ink=Math.max(0,Math.min(.33,(peak-20)/172))*a;
   const tone=.62*(soften(value)-value), shadow=Math.max(0,86-value)/86;
   const rr=clamp((soften(r/weight)*1.02+6+tone)*(1-ink)),gg=clamp((soften(g/weight)*1.02+1+tone)*(1-ink)),bb=clamp((soften(b/weight)*.95+1+tone+shadow*8)*(1-ink*.94));
   dst[i]=(rr*a+46*edgeAlpha)/total;dst[i+1]=(gg*a+33*edgeAlpha)/total;dst[i+2]=(bb*a+44*edgeAlpha)/total;dst[i+3]=255*total;
  }
  c.putImageData(out,0,0);const result={canvas,url:null};paintedSprites.set(asset,result);return result;
 }catch{return null;}
}
function stylePortraits(root){
 for(const img of root?.querySelectorAll?.("img[data-monster-art]")??[]){
  const asset=img.getAttribute("data-monster-art");if(!paintable(asset))continue;
  const finish=()=>{
   const rendered=paintedSprite(asset,img);
   if(!rendered||!img.isConnected)return;
   rendered.url??=rendered.canvas.toDataURL("image/png");img.src=rendered.url;
  };
  if(img.complete&&img.naturalWidth)finish();else img.addEventListener("load",finish,{once:true});
 }
}
function localEnemy(c,f,x,y,w,h){
 if(!f.asset)return false;
 const a=customSprites[f.asset]??=(new Image());
 if(!a.src)a.src="./td/battle/"+f.asset;
 if(!a.naturalWidth)return false;
 const rendered=paintedSprite(f.asset,a)?.canvas,picture=rendered??a,pw=rendered?.width??a.naturalWidth,ph=rendered?.height??a.naturalHeight;
 const z=Math.min(w/pw,h/ph),u=pw*z,v=ph*z;
 c.drawImage(picture,x-u/2,y-v,u,v);return true;
}
function sprite(c,id,x,y,w,h){const a=sprites[id];if(!a?.naturalWidth)return false;const s=Math.min(w/a.naturalWidth,h/a.naturalHeight),u=a.naturalWidth*s,v=a.naturalHeight*s;c.drawImage(a,x-u/2,y-v,u,v);return true;}
function water(c,m,time){
 const index=paintIndex[m.chapter];
 for(const [x,y,a,b] of basins(m))for(let i=0;i<5;i++){const z=(i*23+time*(index===2?11:5))%(a*1.3)-a*.65,sy=y+(i-2)*b*.23;line(c,[[x+z-4,sy],[x+z,sy+.5],[x+z+6,sy]],index===2?"#fff178a2":"#e3ffff92",.9);}
 if(index===1||index===2||index===3){for(let i=0;i<22;i++){const x=(i*41.8+time*(index===1?4:2))%600,y=(i*29.2+time*(index===2?-9:5)+440)%440;ellipse(c,x,y,1.1+i%3*.42,1.1,index===2?"#ffe09191":index===1?"#ffffffc4":"#fff5aa8a");}}
}
function poisonGround(c,patches,time){
 for(const p of patches){
  c.save();c.translate(p.x,p.y);c.rotate(p.angle);
  const r=rng(9235+Math.round(p.x*17+p.y*133)),rim=[];
  for(let i=0;i<30;i++){const f=tau*i/30,z=.89+r()*.15;rim.push([p.rx*Math.cos(f)*z,p.ry*Math.sin(f)*z]);}
  shape(c,rim,"#476d37ac","#4963389e",1.4);
  c.scale(.88,.77);shape(c,rim,"#719f44bf","#a6c64f79",1.15);
  for(const [x,y,a,b] of [[-.42,.05,.30,.52],[.34,-.12,.41,.45],[-.02,.28,.22,.39]]){
   ellipse(c,p.rx*x,p.ry*y,p.rx*a,p.ry*b,"#8bbd49bb");
   ellipse(c,p.rx*x-3,p.ry*y-2,p.rx*a*.62,p.ry*b*.65,"#b8d95563");
  }
  for(let i=0;i<8;i++){
   const x=(r()-.5)*p.rx*1.54,y=(r()-.5)*p.ry*1.26,k=.5+.5*Math.sin(time*2.5+i*2.2+p.x);
   ellipse(c,x,y,1+k*3,1+k*2,"#cde87845","#d3f27976",.6);
   if(k>.68)ellipse(c,x-.8,y-1.2,.7,.56,"#e7faabac");
  }
  c.restore();
 }
}
function gateFire(c,y,time){for(const v of [-12,17]){const t=.7+Math.sin(time*12+v)*.22;glow(c,556,y+v,10*t,"#ffba73a0");ellipse(c,556,y+v,1.5,3,"#ffd47c");}}
function gateDraw(c,y,index,life,time,impact=0,reduced=false){
 const swing=!reduced?Math.sin(impact*27)*impact*5:0;
 c.save();c.translate(swing,impact*2);gate(c,y,themes[paintIndex[index]],life);
 if(life>0)gateFire(c,y,time);
 if(impact>0)glow(c,556,y,39+impact*15,"#ff754e80");
 if(life<3)for(let i=0;i<5;i++){
  const p=(time*.43+i/5)%1;ellipse(c,560+i*3+Math.sin(p*5+i)*8,y-13-p*39,3+p*6,2+p*4,"#49413b"+Math.floor((1-p)*70).toString(16).padStart(2,"0"));
 }
 c.restore();
}
function knight(c,g,level,time,max=25+level*12){
 if(g.hp<=0)return;
 const bob=g.fighting?Math.sin(time*14)*1.2:Math.sin((g.step??0)*21)*1.7, size=26+(level-1)*3;
 ellipse(c,g.x,g.y+2,10,4,"#151e1dc4");
 c.save();c.translate(g.x,g.y+bob);c.scale(g.face<0?1:-1,1);
 if(!sprite(c,"knight",0,3,size,size+7)){ellipse(c,0,-6,9,10,"#729b93","#202525",1.4);ellipse(c,4,-5,5,7,"#ebcc7c","#20443e",1.3);}
 c.restore();
 if(g.hp<max){line(c,[[g.x-8,g.y-size],[g.x+8,g.y-size]],"#1b2321",3);line(c,[[g.x-8,g.y-size],[g.x-8+16*g.hp/max,g.y-size]],"#a5efb4",1.6);}
}
function range(c,x,y,r){ellipse(c,x,y,r,r,"#fff1ad13","#fff0bb9c",1.2);}
function tower(c,t,x,y,time,shot,def){
 const z=1+(t.lv-1)*.13,kick=shot?1.5:0;
 ellipse(c,x+2,y+3,22*z,11*z,"#28251e90");if(t.lv>1)ellipse(c,x,y+1,18*z,10*z,def.color+"30",def.color+"b0",t.lv===3?2:1);
 c.save();c.translate(x,y-kick);c.scale(z,z);
 const wide=t.type==="guard"||t.type==="bile"||t.type==="poison";
 if(t.lv>1)for(const i of [-1,1]){
  const u=i*(wide?25:19);
  shape(c,[[u-5,7],[u-5,-7],[u-2,-11],[u+3,-13],[u+6,-7],[u+6,6],[u,9]],"#776a54",shade,1.2);
  shape(c,[[u-5,-7],[u-3,-11],[u+3,-13],[u+7,-8],[u+2,-3]],"#ecdab3",shade,.9);
  if(t.lv===3){line(c,[[u,-10],[u,-29]],"#594525",2);shape(c,[[u,-28],[u+i*10,-26],[u+i*7,-23],[u+i*10,-20],[u,-21]],def.color,"#543d2c",1);ellipse(c,u,-29,1.8,1.8,"#ffe9ab",shade,.5);}
 }
 if(!sprite(c,t.type,0,7,wide?69:57,wide?59:68)){
  shape(c,[[-18,5],[-21,-15],[-14,-32],[10,-32],[20,-16],[17,5],[0,10]],"#5f5746",shade,1.7);
  shape(c,[[-16,-15],[-12,-26],[8,-26],[15,-15],[0,-10]],def.color,shade,1.6);
  line(c,[[-13,-1],[-15,-15],[-9,-22]],"#e3c697",2);
 }
 if(t.lv>1){for(let i=0;i<t.lv;i++)ellipse(c,(i-(t.lv-1)/2)*6,-2,1.8,1.4,"#ffebad",shade,.5);}
 if(t.type==="buffer"){const yy=-38+(Math.sin(time*4+x)*1.3);glow(c,0,yy,11,def.color+"88");if(shot)ellipse(c,0,yy,3,3,"#f7ffff");}
 if(shot){const dx=Math.sign(shot.x2-x)||1;glow(c,dx*5,-22,12,def.color+"ad");}
 c.restore();
}
function locomotion(e,f,time,size){
 const d=e.p??0,side=(e.lane??0)*1.1,phase=d*.21+side,a=Math.sin(phase),b=Math.cos(phase);
 switch(e.boost?"run":f.gait){
  case "dance":return {x:a*4,y:-Math.abs(b)*size*.22,rotate:a*.15,sx:1+.04*b,sy:1,dust:.25};
  case "crawl":return {x:a*1.7,y:3,rotate:a*.026,sx:1.10+.10*a,sy:.71-.055*a,dust:0};
  case "hop":{const j=Math.max(0,Math.sin(d*.13+side));return {x:0,y:-j*size*.71,rotate:a*.055,sx:1+.16*(1-j),sy:.90+j*.14,dust:0};}
  case "fly":return {x:Math.sin(time*5+side)*1.5,y:-size*.77+Math.sin(time*7+side)*2.8,rotate:a*.035,sx:1+Math.sin(time*8)*.074,sy:1,dust:0};
  case "hover":return {x:Math.sin(time*4+side)*2.2,y:-size*.49+Math.sin(time*4+side)*1.8,rotate:Math.sin(time*3)*.055,sx:1,sy:1,dust:0};
  case "run":return {x:2.8,y:-Math.abs(Math.sin(d*.30+side))*size*.18,rotate:.15+a*.07,sx:1+.095*b,sy:.97+.045*a,dust:1};
  case "march":return {x:a*.80,y:-Math.abs(b)*.7,rotate:a*.047,sx:1,sy:1,dust:.35};
  default:return {x:a*.9,y:-Math.abs(b)*1.12,rotate:a*.066,sx:1+.02*b,sy:1,dust:.2};
 }
}
function enemy(c,e,f,time,map){
 const sz=f.boss||e.type==="boss"?22:f.mini?16:(e.type==="bud"||e.type==="ikikEcho")?7:e.type==="stone"?13:10,x=e.x,y=e.y;
 const gait=locomotion(e,f,time,sz);
 ellipse(c,x+1,y+3,Math.max(sz*.65,sz+2+gait.y*.16),sz*.45,gait.y<-4?"#201b1d56":"#201b1d85");
 if(gait.dust>.19&&(!e.slow||gait.dust===1))for(let n=0;n<3;n++){const q=(time*2.3+n/3)%1;ellipse(c,x-3-q*(4+gait.dust*9),y+1-q*3,1+q*2.5,1+q,"#e4ce8962");}if(e.slow>0)ellipse(c,x,y+4,sz+4,sz*.42,"#b7d5f43d","#f2b8ffb0",1.4);
 if(e.acid>0)ellipse(c,x,y-sz*.60,sz+4,sz*1.13,"#ffb16b36","#ffe5a888",1.45);
 c.save();if(e.flash>0)c.filter="brightness(1.29)";
 if(f.boss||f.mini)glow(c,x,y-sz*.9,sz*1.3,f.stance?(Math.floor((e.age??0)/6)%2?"#9bb8ffb0":"#ffd171b0"):f.c+"70");
 if(e.rage)glow(c,x,y-22,42+Math.sin(time*8)*4,"#ec6bff91");
 if(e.onPoison)ellipse(c,x,y,sz+3,5,"#84bf43aa");
 if(e.boost||e.haste>0)glow(c,x-6,y,sz*1.2,"#ffb962a0");
 c.translate(x+gait.x,y+4+gait.y);c.rotate(gait.rotate);c.scale(gait.sx,gait.sy);
 if(e.type==="mifEcho")c.globalAlpha=.62;
 const actor=f.formation?.[e.formationIndex]?{asset:f.formation[e.formationIndex]}:f;
 if(!localEnemy(c,actor,0,0,sz*3.7,sz*3.47)&&!sprite(c,f.sprite??((map===1&&e.type==="stone")?"shell":e.type),0,0,sz*(f.feature?3.62:3.35),sz*(f.feature?3.49:3.15))){ellipse(c,0,-sz*.73,sz,sz,f.c,shade,1.5);ellipse(c,-3,-sz*.73,1.4,2,shade);ellipse(c,4,-sz*.73,1.4,2,shade);}
 c.restore();
 if(e.hp<e.max||f.boss||f.mini||e.type==="boss"){
  const yy=y-sz*2.55-2;line(c,[[x-sz,yy],[x+sz,yy]],"#282220",4.5);
  if(e.hp>0)line(c,[[x-sz,yy],[x-sz+sz*2*Math.min(1,e.hp/e.max),yy]],f.boss||f.mini?f.c:e.hp/e.max>.45?"#d6e982":"#ffc08b",2.3);
  if(f.boss||f.mini){c.font="bold 11px system-ui";c.textAlign="center";c.strokeStyle="#2d2432";c.lineWidth=3;c.strokeText(f.boss?"보스":"중간",x,yy-6);c.fillStyle="#fff5cf";c.fillText(f.boss?"보스":"중간",x,yy-6);}
 }
}
function effect(c,f,q,col){
 const P=f.c||col||"#ffe3aa",a=1-q;
 c.save();c.globalAlpha=a;
 if(f.kind==="shot"){
  const k=Math.min(q*1.8,1),x=f.x+(f.x2-f.x)*k,y=f.y-27+(f.y2-f.y+16)*k-Math.sin(k*Math.PI)*11;
  const j=Math.max(0,k-.22),bx=f.x+(f.x2-f.x)*j,by=f.y-27+(f.y2-f.y+16)*j-Math.sin(j*Math.PI)*11;
  if(f.style==="acinar"){line(c,[[bx,by],[x,y]],"#e0ae64",2.5);ellipse(c,x,y,2.5,1.5,"#fffcee");}
  else if(f.style==="bile"){glow(c,x,y,16,"#a5d447aa");ellipse(c,x,y,4,4,"#d8e876","#685920",1);}
  else{line(c,[[bx,by],[x,y]],P,3.5);line(c,[[bx,by],[x,y]],"#fff5d9",1);glow(c,x,y,13,P+"b0");ellipse(c,x,y,3,3,"#fffcee");}
  if(k===1)for(let i=0;i<6;i++){const t=i*tau/6;line(c,[[x+Math.cos(t)*4,y+Math.sin(t)*3],[x+Math.cos(t)*(9+q*7),y+Math.sin(t)*(6+q*7)]],P,1.5);}
 }
 if(f.kind==="ring"||f.kind==="build"||f.kind==="jump"){const r=f.kind==="ring"?f.r*(.40+q*.60):8+q*23;ellipse(c,f.x,f.y,r,f.kind==="ring"?r:r*.60,P+"1a",P,2.5);ellipse(c,f.x,f.y,r*.89,r*(f.kind==="ring"?.89:.55),"#ffc77604",P+"80",1);}
 if(f.kind==="dead"||f.kind==="build"||f.kind==="leak"){for(let i=0;i<12;i++){const t=i*2.39,d=(8+i%5*3)*(q+.35),x=f.x+Math.cos(t)*d,y=f.y+Math.sin(t)*d*.66-q*10;ellipse(c,x,y,1.2+a*1.4,1+a*.8,i%3?P:"#fff3ca");}}
 if(f.kind==="blade"){
  c.beginPath();c.ellipse(f.x+(f.x2-f.x)*.45,f.y-8,19,11,0,-1.4+q,1.1+q);c.lineWidth=3.4;c.strokeStyle="#ebfff1";c.stroke();
 }
 if(f.kind==="rally")ellipse(c,f.x,f.y,11+q*15,5+q*5,"#b0e4af22","#d5f7b7",1.5);
 if(f.kind==="leak"){
  glow(c,f.x,f.y,48*(.7+q),"#ff5732a0");ellipse(c,f.x,f.y,8+q*44,5+q*27,"#c138251b","#ffbe8b",2.5);
  for(let i=0;i<17;i++){const angle=i*2.4,d=(7+i%5*7)*(q+.3),xx=f.x+Math.cos(angle)*d,yy=f.y+Math.sin(angle)*d*.8-q*19;shape(c,[[xx-3,yy],[xx+1,yy-4],[xx+4,yy+2]],i%3===0?"#ffa06a":"#a77e66");}
  c.font="900 21px system-ui";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#341715";c.fillStyle="#ffad89";c.strokeText("−"+f.damage,f.x-16,f.y-20-q*26);c.fillText("−"+f.damage,f.x-16,f.y-20-q*26);
 }
 if(f.kind==="ultimate"){
  for(const p of f.pts){
   glow(c,p.x,p.y,35+q*26,"#ffe18ebc");
   ellipse(c,p.x,p.y,7+q*45,4+q*20,"#f4db7729","#fff2a4",2);
   line(c,[[p.x+Math.sin(p.y)*5,Math.max(0,p.y-125*(1-q))],[p.x-5,p.y-22],[p.x,p.y]],"#fff6ba",2+4*(1-q));
  }
 }
 if(f.kind==="item"){
  const color=f.key==="frost"?"#c4efff":"#fce582";
  for(const p of (f.key==="elixir"?[{x:554,y:f.gateY??220}]:f.pts)){glow(c,p.x,p.y,25+q*15,color+"85");ellipse(c,p.x,p.y,12+q*18,7+q*12,color+"36",color,1.8);}
 }
 if(f.kind==="loot"){c.font="bold 13px system-ui";c.fillStyle="#ffebb0";c.textAlign="center";c.fillText("＋ 아이템",f.x,f.y-q*25);}
 if(f.kind==="push"){const x=600-q*620;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+i*12,-10);c.bezierCurveTo(x-68+i*12,132,x+63+i*12,260,x-5+i*12,450);c.strokeStyle=i===0?"#d8ffdb":"#92d4ae";c.lineWidth=6-i;c.stroke();}}
 c.restore();
}
return {map,water,poisonGround,gateFire,gateDraw,knight,range,tower,enemy,locomotion,effect,stylePortraits};
})();
