"use strict";
const TDJourney=(()=>{
const esc=t=>String(t).replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
const marks=["캠퍼스 입구","응급 진입로","수술실 전실","균열의 문","신전의 계단"];
const notes=["봄빛 캠퍼스","눈 내린 신촌 본관","무균실의 푸른 조명","용암 협곡","구름 위 황금 신전"];
const trails=[
 [[15,83],[33,75],[54,82],[75,71],[67,56],[46,59],[25,48],[39,31],[62,32],[78,17]],
 [[80,84],[58,78],[34,78],[17,64],[39,55],[65,61],[82,44],[65,31],[41,29],[22,17]],
 [[15,80],[40,83],[68,77],[83,61],[62,55],[37,61],[21,45],[40,31],[67,32],[79,18]],
 [[13,78],[31,85],[60,82],[80,69],[59,58],[35,66],[18,43],[39,34],[63,37],[82,18]],
 [[51,86],[25,78],[18,60],[40,53],[68,64],[83,48],[66,38],[44,38],[23,25],[53,15]]
];
const good=(txt,id)=>'<button class="ghost" type="button" data-go="'+id+'">'+txt+'</button>';
const art=(tone)=>'<div class="zone-art '+tone+'" aria-hidden="true"></div>';
const chain=()=>'<svg class="chain-overlay" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-8 22L108 77M-8 79L108 23" class="chain-shadow"/><path d="M-8 22L108 77M-8 79L108 23" class="chain-metal"/><path d="M-8 22L108 77M-8 79L108 23" class="chain-links"/></svg>';
const header=(title,tag,back,btn)=>'<div class="journey-head">'+good(back,btn)+'<div><p class="kicker">'+tag+'</p><h2 id="campaignTitle" tabindex="-1">'+title+'</h2></div><button type="button" class="compass-button" data-go="hub" aria-label="나침반: 자료실, Q&amp;A, 공지사항, 랭킹, 전체 도감" title="자료실 · Q&amp;A · 공지사항 · 랭킹">🧭</button></div>';
function chapters(R,stars,resume,frontier,active=0){
 const n=stars.reduce((a,b)=>a+b,0);
 return '<section class="operations-scene">'+header("작전 지역 선택","캠페인 · 다섯 지역","‹ 시작 화면","title")+
 '<div class="journey-score"><span>전체 별 <b>★ '+n+' / '+(R.maps.length*3)+'</b></span>'+(resume?good("이어서 전투","resume"):"")+'</div>'+
 '<section class="chapter-carousel" aria-label="지역 선택: 좌우로 넘기기"><div class="chapter-track" id="chapterTrack" tabindex="0" aria-label="지역 카드">'+R.regions.map((r,i)=>{
  const star=stars.slice(i*10,i*10+10).reduce((a,b)=>a+b,0),locked=i*10>frontier;
  return '<article class="chapter-slide'+(locked?' is-locked':'')+'" aria-label="제 '+(i+1)+'장 '+esc(r.name)+(locked?', 잠김':'')+'"><button class="region-card '+r.tone+'" type="button" data-go="zone:'+i+'" '+(locked?'aria-disabled="true" ':'')+'aria-label="'+esc(r.name+(locked?', 잠김':', 지도 열기'))+'">'+art(r.tone)+(locked?chain()+'<span class="case-lock" aria-hidden="true"><span class="lock-mark">잠김</span></span>':'')+'<span class="region-num">제 '+(i+1)+'장</span><span class="region-caption"><small>'+notes[i]+'</small><strong>'+esc(r.name)+'</strong><span>★ '+star+' / 30 <b>'+(locked?i+'-10 클리어 후 열림':'지도 열기 ›')+'</b></span></span></button></article>';
 }).join("")+'</div><div class="chapter-controls"><button class="ghost" type="button" id="chapterPrev" data-go="slide-prev" aria-label="이전 지역">‹</button><div class="chapter-dots">'+R.regions.map((r,i)=>'<button type="button" data-go="slide:'+i+'" aria-label="제 '+(i+1)+'장 미리보기" aria-current="'+(i===active?"true":"false")+'" class="chapter-dot">'+(i+1)+'</button>').join("")+'</div><button class="ghost" type="button" id="chapterNext" data-go="slide-next" aria-label="다음 지역">›</button></div><p class="chapter-instruction" id="chapterPosition" aria-live="polite">제 '+(active+1)+'장 / '+R.regions.length+' · 옆으로 넘겨 지역 보기</p></section></section>';
}
function svg(j){
 const p=trails[j].map(([x,y])=>[x*4,y*5]);
 let line='M '+p[0].join(' ');
 p.slice(1).forEach(([x,y],i)=>{const [a,b]=p[i];line+=' C '+(a+(x-a)*.50)+' '+b+' '+(a+(x-a)*.58)+' '+y+' '+x+' '+y;});
 let inks=''; const glyph=j===0?'trees':j===1?'peaks':j===2?'surgery':j===3?'crags':'clouds';
 const b=new Set();for(let i=0;i<63;i++){
  const x=(i*113+17+j*11)%380+10,y=(i*163+9)%466+17;
  const segDist=([a,d],[c,e])=>{const dx=c-a,dy=e-d,k=Math.max(0,Math.min(1,((x-a)*dx+(y-d)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a-k*dx,y-d-k*dy);};
  const near=p.slice(1).some((v,k)=>segDist(p[k],v)<39);
  if(!near&&!b.has(x)&&Math.hypot(x-351,y-451)>49){b.add(x);inks+='<use href="#'+glyph+'" x="'+x+'" y="'+y+'" transform="rotate('+((i%5-2)*4)+' '+x+' '+y+')" opacity="'+(.29+i%4*.12)+'"/>';}
 }
 return '<svg class="trail-art" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><defs>'+
 '<pattern id="mesh" width="33" height="33" patternUnits="userSpaceOnUse"><path d="M0 0H33V33" fill="none" stroke="#8e6639" opacity=".14" stroke-dasharray="1 3"/></pattern>'+
 '<g id="trees"><path d="M-15 4l8-16 8 16zm12 1l8-18 9 18zm11 1l7-12 7 12M-7 4v4M5 5v4M15 6v3"/></g>'+
 '<g id="peaks"><path d="M-20 8l10-19 12 19m-6 0l13-26 17 26M-14-4l5 2 3-3M4-9l6 3 4-4"/></g>'+
 '<g id="surgery"><path d="M-12-5h23v11h-23zm3 11v4m18-4v4M-4 0h7m-3-3v6M13-9v4m-2-2h4"/></g>'+
 '<g id="crags"><path d="M-20 8L-13-5l6 1 3-11 9 11 7-6 11 18M-10 8l6-9 3 9 6-4 5 4"/></g>'+
 '<g id="clouds"><path d="M-20 4h37c7-1 5-8-1-8-2-6-11-8-16-3-7-3-11 0-12 3-7-1-10 1-8 8zM-11 8h25"/></g>'+
 '</defs><rect width="400" height="500" fill="url(#mesh)"/><g fill="none" stroke="currentColor" stroke-width="1.2">'+inks+'</g>'+
 '<path d="'+line+'" fill="none" stroke="#956a3c" stroke-width="10" opacity=".23" stroke-linecap="round"/><path d="'+line+'" fill="none" stroke="#83572d" stroke-width="2.3" stroke-dasharray="3 7" stroke-linecap="round"/>'+
 '<g transform="translate(350 456)" fill="none" stroke="#855e34" opacity=".67"><circle r="23"/><circle r="18" stroke-dasharray="1 3"/><path d="M0-21L5-5 17 0 5 5 0 21 -5 5 -17 0 -5-5Z" fill="#dba665"/><path d="M0-21L0 0 -5-5Z" fill="#875632"/><text x="0" y="-27" text-anchor="middle" font-size="10" fill="#855e34" stroke="none">N</text></g></svg>';
}
function chart(R,stars,i,active,frontier){
 const r=R.regions[i],area=R.maps.slice(i*10,i*10+10),sum=area.reduce((a,m)=>a+stars[m.id],0),total=stars.reduce((a,n)=>a+n,0);
 return '<div class="parchment map-scene '+r.tone+'">'+TDAtlas.bg(i)+
 '<div class="map-hud">'+header(esc(r.name),'제 '+(i+1)+'장 · 스테이지 지도','‹ 지역 선택','chapters')+
 '<div class="chart-meta"><span>지역 별 ★ '+sum+' / 30</span><span>전체 별 ★ '+total+' / '+(R.maps.length*3)+'</span></div>'+
 '<div class="map-records">'+good("학습 진도","progress")+good("오답 노트","ledger")+'</div></div>'+
 '<div class="chart-route">'+svg(i)+area.map((m,k)=>{
  const [x,y]=trails[i][k],star=stars[m.id]||0,locked=m.id>frontier;
  return '<button type="button" class="trail-node'+(star?' cleared':'')+(m.id===active?' continuing':'')+(k===9?' last':'')+(locked?' locked':'')+'" '+(locked?'aria-disabled="true" ':'')+'data-go="map:'+m.id+'" style="--x:'+x+'%;--y:'+y+'%" aria-label="'+esc(m.tag+" "+m.name+", 별 "+star+"개"+(locked?", 앞 스테이지 클리어 필요":""))+'"><span class="medal">'+(locked?chain()+'<span class="lock-mark" aria-hidden="true">▣</span>':k+1)+'</span><span class="trail-stars" aria-hidden="true">'+('★'.repeat(star)+'☆'.repeat(3-star))+' <small>'+star+'/3</small>'+'</span><span class="trail-name">'+esc(m.name)+'</span></button>';
 }).join("")+TDAtlas.data[i].pins.map(([x,y,short,title,desc,kind],k)=>'<button class="atlas-pin" type="button" data-go="landmark:'+i+':'+k+'" style="--x:'+x+'%;--y:'+y+'%" aria-label="랜드마크 '+esc(title)+'">'+TDAtlas.glyph(kind)+'<span>'+esc(short)+'</span></button>').join("")+'</div><p class="chart-foot">번호는 전투, 건물과 지형 그림은 랜드마크야. 실제 배치를 그대로 옮긴 지도는 아니야.</p></div>';
}
return {chapters,chart};
})();
