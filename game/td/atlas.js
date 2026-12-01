// Hand-drawn, stylized landmarks, not a real-world site plan.
"use strict";
const TDAtlas=(()=>{
const data=[
 {tone:["#d6da98","#719866","#4c8b80","#ede2b1","#735d3c"],pins:[
  [17,34,"구관","의과대학 구관","밝은 석재 외벽과 낮은 강의동을 본뜬 랜드마크. 게임에서는 강의동 둘레가 첫 방어선이야.","school"],
  [55,19,"백양로","백양로","신촌 캠퍼스의 중심 보행로에서 가져온 이름이야. 여기선 완만한 길과 갈라지는 산책로로 그렸어.","gate"],
  [84,48,"연희숲","연희숲","숲 아래 둔덕과 연결로가 만나는 구역. 갈림길에서 오는 적을 한 자리에 모아 막는 게 좋아.","wood"],
  [38,93,"제중학사","제중학사","연세의대 학생들이 지내는 기숙사를 게임용 랜드마크로 옮겼어.","dorm"]]},
 {tone:["#e2f5f9","#a0bdc7","#69b6d5","#edf8f3","#556c75"],pins:[
  [72,18,"본관","세브란스병원 본관","곡면 유리동과 가로 창이 이어지는 본관을 그렸어. 게임 지도는 병원 실제 동선과는 달라.","hospital"],
  [11,37,"응급실","응급진료센터","응급실 표지에서 착안한 두 번째 입구. 빠른 이송 요원이 무리를 이끌고 들어와.","er"],
  [51,67,"유리통로","유리 연결통로","병원 건물 사이를 잇는 통로를 얼음 수로 옆 징검길로 해석했어.","bridge"],
  [87,67,"수로","얼음 수로","전투 맵을 위해 추가한 얼음 지형. 짧은 길과 긴 우회로가 수로 너머에서 만나.","water"]]},
 {tone:["#cbded3","#6f9a98","#6eaec0","#f4ead2","#335f64"],pins:[
  [14,28,"스크럽","스크럽 스테이션","수술실로 들어가기 전 손을 씻는 공간을 모티프로 삼았어. 이 지도는 실제 수술실 배치가 아니야.","wash"],
  [69,18,"수술등","수술등과 수술대","푸른 수술대 위에 둥근 조명이 켜져 있어. 게임에서는 봉합 유령이 이 구역을 지켜.","theater"],
  [51,72,"마취구역","마취 준비 구역","모니터와 기구 카트가 모이는 방. 마취 가스령이 근처 공격을 지연시키는 지역 특수 적으로 등장해.","er"],
  [86,84,"회복실","회복실 연결로","수술실과 다른 구역을 잇는 짧은 복도. 여기서 빠른 적이 옆길로 새기 쉬워.","gate"]]},
 {tone:["#b87962","#7b495b","#ee733d","#fbd691","#633842"],pins:[
  [20,25,"용암","용암 폭포","뜨거운 용암이 절벽을 타고 내려오는 곳. 산성 방패를 두른 불씨 악귀가 여기서 나와.","lava"],
  [57,17,"흑요석","흑요석 첨탑","붉은 대지 위에 솟은 어두운 바위 능선. 좁은 길에서 무리를 모아 대포로 상대해.","rock"],
  [72,62,"돌다리","불꽃 돌다리","용암 수로를 건너는 좁은 통로. 전투에서는 가속하는 적을 감속시킬 자리를 찾아봐.","bridge"],
  [51,88,"분화구","대분화구","세 길이 갈라지는 지옥의 깊은 지형. 입구 숫자만큼 타워 사거리를 나눠야 해.","lava"]]},
 {tone:["#eee7b9","#9daf83","#78bdb4","#fff2c9","#82734e"],pins:[
  [75,16,"대전당","의학의 대전당","아리스토텔레스가 지키는 황금 회랑. 이 보스는 물리 방어와 마법 방어 자세를 번갈아 써.","temple"],
  [19,42,"치유의 샘","히기에이아의 샘","하늘 정원에 흐르는 치유의 샘. 주변의 섬들을 물길과 구름이 나눠.","water"],
  [67,46,"황금회랑","황금 회랑","신전의 황금 방패 천사가 순찰하는 통로. 같은 공격만 반복하기 어려운 적이 나와.","temple"],
  [44,72,"구름다리","구름 다리","공중 정원의 외곽을 잇는 다리. 여러 길에서 온 적이 한쪽 회랑으로 모여들어.","bridge"]]}
];
const yhill=["M-5 90Q13 52 33 63T62 42T102 52V102H-5Z","M-4 72Q18 60 29 75T51 68 68 43 103 41V101H-4Z"];
const lines=[
 "M-4 47Q9 30 20 44T48 38T75 27T105 17","M-4 52Q10 36 21 49T51 44T78 32T105 22",
 "M-3 59Q12 41 25 56T54 51T80 39T105 26","M-4 66Q13 48 28 64T54 56T85 45T105 33",
 "M-3 74Q15 55 32 70T57 63T84 52T105 43","M-2 83Q14 68 29 82T53 75T81 61T106 52",
 "M-2 96Q13 83 26 94T50 89T80 73T105 64"
];
const pipe=["M-4 72Q16 67 30 45T56 42 79 56 106 30","M-5 65Q20 74 34 62T54 43 74 53 105 68","M-4 75H24V44H49V53H73V28H105","M-4 49Q14 59 26 47T53 31 69 55 105 62","M-4 77Q23 72 32 65T51 53 67 55 105 28"];
function bg(i){
 const [land,shade,water,light,ink]=data[i].tone;
 const grid=i===2?'<path d="M0 10H100M0 26H100M0 42H100M0 58H100M0 74H100M0 90H100M12 0V100M28 0V100M44 0V100M60 0V100M76 0V100M92 0V100" stroke="'+ink+'" stroke-width=".23" opacity=".39"/>':'';
 const features=i===2?[[5,12,25,21],[36,20,17,32],[63,5,31,19],[67,68,27,23],[6,73,22,22]].map(([x,y,w,h])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1.2" fill="'+light+'" stroke="'+ink+'" stroke-width=".53" opacity=".53"/>').join(""):yhill.map(p=>'<path d="'+p+'" fill="'+shade+'" opacity=".32"/>').join("");
 const contours=i!==2?lines.map(x=>'<path d="'+x+'" fill="none" stroke="'+ink+'" stroke-width=".23" opacity=".30"/>').join(""):'';
 const formations=Array.from({length:54},(_,k)=>{
  const x=(k*37+5)%99,y=(k*17+13)%100,n=(k%5+3)/3;
  if(i===2)return k%4===0?'<rect x="'+x+'" y="'+y+'" width="1.2" height="2" rx=".3" fill="'+ink+'" opacity=".33"/>':'';
  if(i===4)return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+n*2.6+'" ry="'+n*.57+'" fill="#ffffe6" opacity=".38"/>';
  return '<path d="M'+(x-n)+' '+(y+n)+'l'+n+' '+(-2*n)+' '+n+' '+(2*n)+'Z" fill="'+shade+'" stroke="'+ink+'" stroke-width=".19" opacity=".63"/>';
 }).join("");
 return '<svg class="atlas-ground" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="'+land+'"/>'+features+grid+contours+formations+
 '<path d="'+pipe[i]+'" fill="none" stroke="'+ink+'" stroke-width="9.7" opacity=".53"/><path d="'+pipe[i]+'" fill="none" stroke="'+water+'" stroke-width="8.9"/><path d="'+pipe[i]+'" fill="none" stroke="'+light+'" stroke-width="1.1" stroke-dasharray="2 6" opacity=".66"/>'+
 '<path d="M-3 15Q32 10 55 22T104 8M-2 81Q31 69 59 84T102 91" stroke="'+light+'" stroke-width="1.3" fill="none" stroke-dasharray="2 2" opacity=".9"/></svg>';
}
function glyph(kind){
 const f={
 school:'<path d="M8 39V18L46 13 64 23V43L27 55Z" fill="#e4d8b4"/><path d="M8 18l38-5 18 10-36 10z" fill="#f4e5bc"/><path d="M28 33l36-10v20l-36 12z" fill="#a8a68d"/><path d="M15 31l9 5m-9 1l9 5m13-5v7m8-10v7m9-10v7" stroke="#5d8180"/>',
 hospital:'<path d="M8 44V21q11-9 25 0v22l-16 7zm25 1V12h31v31l-14 9z" fill="#d8e0d6"/><path d="M11 24q9-7 19 0v13q-10-5-19 0Zm26-7h23v25l-23-5Z" fill="#688ca4"/><path d="M12 28q8-6 16 0m9-3h21M37 32h21" stroke="#defaff"/>',
 gate:'<path d="M9 51V20h15v31zm38 0V20h15v31z" fill="#d3b388"/><path d="M12 20q23-28 47 0l-4 10Q35 12 17 30Z" fill="#87a58b"/><path d="M17 27v21m37-21v21" stroke="#f6e1aa"/>',
 dorm:'<path d="M8 46V19l28-10 26 13v23l-23 11z" fill="#c5a576"/><path d="M8 19L36 9l26 13-23 12z" fill="#75877f"/><path d="M16 29l15 7m-15 2l15 7m15-11 9-5m-9 13 9-5" stroke="#e8d7ad"/>',
 wood:'<path d="M20 52v-15m18 10V22m16 29V36" stroke="#7e6345" stroke-width="5"/><path d="M5 42l16-23 13 23zm15-7L38 5l17 30zm23 10L55 20l13 25z" fill="#729052"/>',
 bridge:'<path d="M5 40l54-16 8 9-53 16Z" fill="#c4a979"/><path d="M9 40l53-16m-45 23l-3-10m20 5l-5-10m21 5l-5-9" stroke="#fce2a3"/>',
 water:'<ellipse cx="34" cy="34" rx="29" ry="13" fill="#74b6c4"/><path d="M14 35q8-6 17 0t20-1M24 42q8 3 19 0" stroke="#ecf9df" fill="none"/>',
 er:'<path d="M8 43V20l33-9 20 10v22l-20 8z" fill="#bdcabe"/><path d="M42 23v17m-8-8h16" stroke="#a95143" stroke-width="4"/><path d="M13 24l14-3v13l-14 5z" fill="#54838c"/>',
 wash:'<path d="M10 33l11-12 41 2-12 15z" fill="#d7e2d2"/><path d="M10 33v12l39 6 1-13z" fill="#799d91"/><path d="M27 31v-14q8-7 12 3m4 12V17q8-7 12 3" stroke="#5e7b7e" fill="none"/>',
 theater:'<path d="M9 38l22-14 26 8-22 16z" fill="#609997"/><path d="M20 37l-2 14m28-15l2 13m10-32V10h-18" stroke="#668481" stroke-width="3"/><ellipse cx="38" cy="18" rx="13" ry="6" fill="#fff5bc"/><path d="M32 18h11" stroke="#e6aa68"/>',
 lava:'<path d="M8 47L28 15 42 13 66 49z" fill="#8b5060"/><path d="M29 17l9 2 9-4-5 11 7 7-5 6 10 9H28l6-18z" fill="#e77b4f"/><path d="M28 16q13 8 19-1" stroke="#ffe28b"/>',
 rock:'<path d="M5 49l10-30 11 9L39 7l10 26 13-10 7 26z" fill="#6a4b59"/><path d="M15 19l4 29m20-39l3 39m20-23l1 24" stroke="#ce9a81"/>',
 temple:'<path d="M8 47h54v8H8zm5-29L35 7l25 12z" fill="#ddba68"/><path d="M17 24v22m11-22v22m13-22v22m12-22v22" stroke="#f7e5a6" stroke-width="6"/><path d="M15 47h47" stroke="#98845c"/>'
 };
 return '<svg viewBox="0 0 72 58" aria-hidden="true"><ellipse cx="37" cy="51" rx="32" ry="5" fill="#412e283b"/><g stroke="#655542" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+(f[kind]||f.gate)+'</g></svg>';
}
return {data,bg,glyph};
})();
