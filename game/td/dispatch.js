"use strict";
const TDDispatch=(()=>{
 const esc=t=>String(t??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
 const tabs=[["materials","자료실"],["qa","Q&A"],["news","공지사항"],["rank","랭킹"]];
 const folderNames=["장·대장","담도·췌장","간질환"];
 const qna=[
  ["다음 지역은 어떻게 열어?","현재 지역의 마지막 스테이지까지 순서대로 별 1개 이상으로 클리어하면 다음 지역이 열려. 잠긴 지역도 옆으로 넘겨 미리 볼 수 있어."],
  ["별은 어떻게 얻어?","하트를 4~6개 남기면 별 3개, 2~3개면 2개, 1개면 1개야. 0이면 실패야. 다시 도전해서 더 좋은 기록을 내면 그 별로 갱신돼."],
  ["이번 전투에서 원하는 주제만 풀 수 있어?","전투 직전 문제 주제에서 고르면 세 웨이브 모두 그 주제가 나와. 자동으로 두면 웨이브에 맞춰 주제가 바뀌어."],
  ["문제를 넘기거나 오답 노트에서 다시 풀면 진도는?","건너뛴 문제는 미풀이로 남아. 답을 제출한 문제만 풀이에 집계하고, 오답 노트에서 나중에 맞히면 맞힌 적 있음으로 표시해."],
  ["타워는 어떻게 짓고 강화해?","전장의 ＋를 누르고 주변으로 펼쳐진 타워 그림을 골라. 지어진 타워를 다시 누르면 그 주변에서 강화하거나 철거할 수 있어."],
  ["휴대폰에서 푼 기록이 태블릿에도 보여?","지금은 기기 사이에 자동 동기화되지 않아. 별·학습 진도·오답은 플레이한 같은 브라우저에 저장돼."],
  ["자료실 노트는 강의안이나 문족 원본이야?","아니. 현재 게임의 문제 해설과 도식을 주제별로 묶은 복습용 자료야. 강의안 원본과 문족은 아직 연결하지 않았어."]
 ];
 const news=[
  ["독 살포탑 개편","2026.12.01","점막 방벽을 담즙산 독 살포탑에 합쳤어. 독 웅덩이 위를 지나는 적은 지속 피해를 입고 약간 느려져."],
  ["수술실과 전장 도감 추가","2026.12.01","수술실을 세 번째 지역으로 추가했어. 전장은 웨이브당 최소 60초, 사이 휴식은 10초야."],
  ["캠페인 지도와 자료실 개편","2026.12.01","지역 카드를 한 장씩 넘겨 볼 수 있고, 잠긴 지역과 스테이지는 쇠사슬로 표시돼. 지도 오른쪽 위 🧭에서 자료실, Q&A, 공지사항을 열어."],
  ["학습 진도와 전투 주제 선택","2026.12.01","전체 및 주제별 풀이 진도를 볼 수 있어. 전투 전에는 문제 주제를 직접 고르거나 자동 출제로 둘 수 있어."],
  ["문족 연결 안내","2026.12.01","지금은 기존 게임 문제와 해설만 제공해. 문족 원본은 아직 연결하지 않았어."]
 ];
 const list=(title,body,tag)=>'<details class="dispatch-row"><summary><span>'+esc(title)+'</span>'+(tag?'<time>'+esc(tag)+'</time>':'')+'<span class="chevron" aria-hidden="true">›</span></summary><div>'+body+'</div></details>';
 const search=(mode)=>'<label class="sr-only" for="hubSearch">제목과 내용 검색</label><input id="hubSearch" class="dispatch-search" type="search" placeholder="'+(mode==="materials"?"자료 제목이나 주제로 찾기":"제목과 내용으로 찾기")+'" autocomplete="off"><p id="hubEmpty" class="dispatch-empty" hidden>검색 결과가 없어.</p>';
 const notes=(arr)=>arr.map(q=>'<li><strong>'+esc(q.title)+'</strong><p>'+esc(q.explain)+'</p></li>').join("");
 function materials(bank,waves){
  const folders=waves.map((topics,i)=>'<section class="dispatch-folder"><h3>'+esc(folderNames[i])+' <small>'+topics.length+'개 주제</small></h3>'+
   topics.map(([id,label])=>{const a=bank.filter(q=>q.group===id);return list(label,'<ul class="review-notes">'+notes(a)+'</ul>',a.length+'개 요점');}).join("")+'</section>').join("");
  const figures=[...new Map(bank.filter(q=>q.figure).map(q=>[q.figure,q])).values()];
  return '<p class="dispatch-intro">게임 문제의 해설을 자료별로 모았어. 정답 내용이 포함돼 있어.</p>'+folders+
   '<section class="dispatch-folder"><h3>문제 도식</h3>'+figures.map(q=>list(q.alt||q.title,'<figure class="exam-fig"><img loading="lazy" src="./td/figures/'+esc(q.figure)+'.svg" alt="'+esc(q.alt)+'"><figcaption>게임 문제용 도식 · 실제 영상 아님</figcaption></figure>','그림')).join("")+'</section>'+
   '<section class="dispatch-folder"><h3>전투 자료</h3>'+list("방어 교범",'<p>건설, 타워 상성, 궁극기, 보스 전투의 규칙을 확인해.</p><button type="button" class="ghost" data-go="hub-help">교범 열기</button>','안내')+'</section>';
 }
 function panel(which,bank,waves){
  const active=tabs.some(([key])=>key===which)?which:"materials",title=tabs.find(([k])=>k===active)[1];
  const body=active==="materials"?materials(bank,waves):active==="qa"?'<p class="dispatch-intro">게임과 학습에 대해 자주 묻는 질문이야.</p>'+qna.map(([q,a])=>list(q,'<p>'+esc(a)+'</p>','도움말')).join(""):news.map(([n,date,b])=>list(n,'<p>'+esc(b)+'</p>',date)).join("");
  return '<h2>'+title+'</h2><div class="modal-actions"><button class="solid" type="button" data-go="world-codex">전체 몬스터 도감</button></div><nav class="dispatch-tabs" aria-label="나침반 메뉴">'+tabs.map(([key,label])=>'<button type="button" data-go="hub:'+key+'" class="ghost" '+(active===key?'aria-current="page"':'')+'>'+label+'</button>').join("")+'</nav>'+(active==='rank'?'':' '+search(active))+'<div class="dispatch-content" id="hubRows">'+(active==='rank'?'<p role="status">랭킹 불러오는 중…</p>':body)+'</div><div class="modal-actions"><button class="ghost" type="button" data-go="close">지도 돌아가기</button></div>';
 }
 function filter(root,text){
  const q=String(text??"").trim().toLocaleLowerCase();let count=0;
  root.querySelectorAll(".dispatch-row").forEach(row=>{row.hidden=!row.textContent.toLocaleLowerCase().includes(q);if(!row.hidden)count++;});
  root.querySelectorAll(".dispatch-folder").forEach(f=>{f.hidden=!f.querySelector(".dispatch-row:not([hidden])");});
  return count;
 }
 return {panel,filter};
})();
