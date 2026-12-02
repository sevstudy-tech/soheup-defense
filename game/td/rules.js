"use strict";
(function(root){
const towers={
 acinar:{name:"선방 화살탑",kind:"physical",label:"물리 · 단일",mark:"효",color:"#f3ba83",cost:40,range:108,rate:.57,damage:11,desc:"빠른 단일 공격. 갑옷에는 약함.",concept:"췌장 선방세포는 소화효소를 분비해. 게임에서는 빠른 효소탄으로 표현했어."},
 buffer:{name:"중탄산 마법탑",kind:"magic",label:"마법 · 방패 파괴",mark:"완",color:"#83dfd8",cost:45,range:116,rate:.87,damage:14,desc:"산성 방패를 빠르게 제거.",concept:"세크레틴은 췌관세포의 중탄산이 풍부한 분비를 늘려 십이지장의 산을 중화해."},
 bile:{name:"담즙 대포탑",kind:"physical",pierce:.55,label:"물리 · 범위",mark:"담",color:"#e5dd88",cost:55,range:120,rate:1.14,damage:13,desc:"퍼지는 탄으로 군집에 강함.",concept:"담즙산은 큰 지방 방울이 작게 분산되도록 도와. 지방 자체를 분해하는 건 췌장 리파아제야."},
 guard:{name:"점막 기사탑",kind:"physical",label:"소환 · 길막",mark:"수",color:"#9edbbb",cost:48,range:94,rate:.7,damage:8,desc:"기사가 길 위 적을 막고 근접 공격. 쓰러져도 재출격.",concept:"장 점막은 외부 자극을 막는 장벽이야. 기사 소환과 근접 전투는 게임 속 비유야."},
 poison:{name:"담즙산 독 살포탑",kind:"poison",label:"독 장판 · 약한 감속",mark:"독",color:"#c0e76e",cost:53,range:102,rate:0,damage:11,desc:"주변 길에 지속해서 독 웅덩이를 깐다. 밟는 동안 피해와 약한 감속. 겹쳐도 중첩되지 않는다.",concept:"담즙산의 작용을 빌린 가상 독 공격이야. 실제 치료를 뜻하지 않아."}
};
const branches={
 acinar:[
  {id:"enzymes",name:"연사 효소궁",mark:"⇶",desc:"공격 23% 빨라짐. 두 번째 적에게 42% 피해.",color:"#9fea99"},
  {id:"sniper",name:"췌관 저격대",mark:"◎",desc:"사거리 +30, 방어 45% 관통, 피해 55% 증가. 대신 발사가 느려.",color:"#f7d894"}],
 buffer:[
  {id:"reflux",name:"역류 균열술사",mark:"↶",desc:"6초마다 일반 적을 뒤로 밀어내고, 보스는 잠깐 감속.",color:"#c9a9ff"},
  {id:"secretin",name:"세크레틴 연금술사",mark:"◇",desc:"방패를 더 빨리 깎고, 적 타격 시 3초간 물리 방어를 18%p 낮춰.",color:"#a8f6f2"}],
 bile:[
  {id:"burst",name:"유화 공성포",mark:"✹",desc:"폭발 범위 +11, 피해 26% 증가. 대신 재장전이 느려.",color:"#f8bb75"},
  {id:"chain",name:"전해질 연쇄포",mark:"ϟ",desc:"폭발 대신 최대 4마리에게 연쇄 마법 피해. 물리 방어가 높은 무리에 유리.",color:"#9bdaff"}],
 guard:[
  {id:"sentinel",name:"점막 수호기사",mark:"✚",desc:"기사 체력 +27, 방어 +5. 기사 한 명을 더 배치해.",color:"#b1eaff"},
  {id:"vanguard",name:"연동 돌격대",mark:"⚔",desc:"기사 공격력 +11, 재공격이 빨라져. 체력은 9 낮아져.",color:"#ffa67d"}],
 poison:[
  {id:"corrosive",name:"농축 담즙 웅덩이",mark:"◈",desc:"장판 피해 +67%, 독 저항 일부 관통. 대신 장판이 좁아져.",color:"#dafa89"},
  {id:"sticky",name:"점액 봉쇄지대",mark:"≈",desc:"장판이 더 넓고 적을 최대 43% 감속. 독 피해는 약해져.",color:"#a9edcb"}]
};
const JOB_COST=55;
const job=t=>t?branches[t.type]?.find(a=>a.id===t.job):null;
function specialize(s,i,key){
 const t=s.towers[i];if(!t||t.lv!==3||t.job||!["ready","fight"].includes(s.phase)||s.gold<JOB_COST||!branches[t.type]?.some(a=>a.id===key))return false;
 s.gold-=JOB_COST;t.spent+=JOB_COST;t.job=key;t.cd=0;
 if(t.type==="guard"){const base=knightStats(t.lv),next=knightStats(t.lv,key);for(const g of t.guards??[])if(g.hp>0)g.hp=Math.max(1,Math.min(next.hp,g.hp+next.hp-base.hp));}
 return true;
}
function towerRange(t){return towers[t.type].range+(t.lv-1)*12+(t.job==="sniper"?30:0);}
const foes={
 acid:{name:"산성 덩어리",hp:29,speed:48,acid:16,c:"#ff9974",shape:"flame",tip:"중탄산 포대가 산성 방패에 강해."},
 wave:{name:"연속 점막 군락",hp:23,speed:59,c:"#e3a4ad",shape:"cluster",tip:"연속적으로 몰려와. 담즙 유화포로 여러 마리를 같이 맞혀."},
 stone:{name:"총담관 결석 골렘",hp:58,speed:38,armor:.56,c:"#e4c674",shape:"stone",tip:"물리 피해를 줄여. 마법 공격은 갑옷을 무시하고 유화포는 일부 관통해. 실제로 중탄산이 담석을 녹인다는 뜻은 아니야."},
 skip:{name:"크론 샛길충",hp:45,speed:61,skip:true,c:"#f3ab87",shape:"thorn",tip:"전반부에서 한 번 짧게 도약해. 크론병의 건너뛰는 병변을 본뜬 패턴이야."},
 ring:{name:"장중첩 꼬마 고리",hp:37,speed:54,c:"#a0dfc5",shape:"ring",split:true,tip:"잡히면 작은 고리 둘로 갈라져. 실제 장중첩은 장이 다음 장 속에 들어가며, 초음파에서 과녁처럼 보일 수 있어."},
 bud:{name:"작은 고리",hp:9,speed:72,c:"#a0dfc5",shape:"ring",tip:"작고 빠른 고리."},
 portal:{name:"문맥 측부 그림자",hp:53,speed:64,resist:.42,c:"#bea2fd",shape:"shunt",tip:"갈림길이 있는 곳에서는 다른 쪽에서도 들어와. 마법 저항이 있어 물리 공격이 유리해. 문맥계 혈류가 다른 경로로 우회하는 현상을 빗댔어."},
 boss:{name:"담·췌관 합류 거상",hp:250,speed:24,acid:32,armor:.32,c:"#ffbf7d",shape:"boss",tip:"산성 방패와 높은 체력. 중탄산 포대와 감속의 조합이 좋아.",leak:2},
 frost:{name:"빙결 중탄산령",hp:42,speed:54,resist:.61,c:"#8ce9fc",shape:"ice",sprite:"portal",tip:"마법 저항 61%. 화살이나 대포가 효과적."},
 spore:{name:"위막 포자군",hp:43,speed:47,poison:.86,regen:2.5,c:"#c6e77b",shape:"spore",sprite:"skip",tip:"독 저항 86%, 스스로 회복. 화살 집중 사격 권장."},
 dongjae:{name:"동재 몬스터 · 방패반장",hp:101,speed:33,armor:.53,mini:true,c:"#a8dfff",sprite:"dongjae",tip:"의대 중간보스. 커다란 방패로 물리 피해를 53% 줄여. 마법이나 일부 방어를 무시하는 대포를 써."},
 defcon:{name:"데프콘 · 박자의 마도사",hp:122,speed:37,resist:.32,mini:true,tempo:true,c:"#e5b4ff",sprite:"defcon",tip:"병원 중간보스. 마이크 파동으로 근처 몬스터들의 이동을 잠깐 빠르게 해. 무리에 섞여 있을 때 우선 막아."},
 goblin:{name:"신솔도근",hp:29,speed:59,skip:true,c:"#b8ea99",sprite:"goblin",tip:"의대 길목을 정찰하는 고블린 계열의 빠른 적. 한 번 훌쩍 앞쪽으로 뛰어넘어. 첫 건설 터에만 화력을 몰아두지 마."},
 ikik:{name:"익익 · 메아리 결투가",hp:78,speed:43,resist:.35,mini:true,split:true,splitType:"ikikEcho",c:"#f6d692",sprite:"ikik",tip:"병원 중간보스. 쓰러지면 작은 메아리 둘이 남아 계속 전진해. 대포와 감속으로 둘 다 잡아."},
 ikikEcho:{name:"익익의 작은 메아리",hp:13,speed:67,c:"#ebd8a0",sprite:"ikik",shape:"ring",tip:"결투가가 남긴 작고 빠른 잔상. 넓게 때리는 공격에 약해."},
 busseu:{name:"부스스익",hp:56,speed:51,armor:.27,c:"#abd6ea",sprite:"busseu",asset:"busseu-photo.webp",tip:"부스스한 머리와 둥근 안경의 병원 적. 물리 방어가 있어서 마법을 섞어야 해."},
 monkeyno:{name:"monkey no",hp:39,speed:65,skip:true,dash:true,c:"#ffc374",sprite:"monkeyno",asset:"monkeyno-photo.webp",tip:"크게 웃는 표정이 특징인 캠퍼스의 빠른 적. 방향을 꺾으면서 한 번 도약해."},
 tox:{name:"톡식이",hp:53,speed:54,poison:.84,armor:.14,c:"#a7cf82",sprite:"tox",asset:"tox-photo.webp",tip:"병원에 등장하는 독 저항형 적. 독 피해를 84% 줄이고 장판 감속에도 잘 버텨. 화살이나 대포로 공격해."},
 pigjae:{name:"돼지동재 · 저돌돌격대",hp:44,speed:48,armor:.22,dash:true,c:"#ffc5a5",sprite:"pigjae",asset:"pigjae-photo.webp",tip:"후드 입은 멧돼지 마스코트. 잠깐씩 돌진하니 길을 막는 기사나 감속 타워가 유용해."},
 chalk:{name:"분필을 든 조교",hp:32,speed:54,armor:.15,c:"#e2dec5",sprite:"professor",tip:"의대의 가상 조교. 적당한 물리 방어가 있어 화살과 마법을 섞어."},
 professor:{name:"분필의 해부학 교수",hp:92,speed:34,resist:.36,mini:true,disrupt:.28,c:"#fff2b4",sprite:"professor",tip:"의대의 가상 교수 중간보스. 분필 안개로 가까운 타워의 다음 공격을 잠깐 늦춰."},
 orderly:{name:"빙설 이송 요원",hp:38,speed:56,resist:.38,dash:true,c:"#b6dfff",sprite:"orderly",tip:"병원에서 빠른 이송 동선으로 돌진해. 감속 후 물리 공격이 유리해."},
 anesthetic:{name:"마취 가스령",hp:46,speed:51,resist:.42,disrupt:.16,c:"#aedfc9",sprite:"suture",tip:"수술실에 등장해 가까운 타워의 발사를 짧게 늦춰. 대포나 기사를 함께 써."},
 ember:{name:"산성 불씨 악귀",hp:54,speed:71,dash:true,acid:12,c:"#ffad57",shape:"flame",sprite:"imp",tip:"산성 방패와 짧은 가속. 중탄산·감속 대응."},
 seraph:{name:"신전의 황금 방패 천사",hp:57,speed:62,armor:.29,resist:.28,swift:.6,c:"#f2cbff",shape:"angel",sprite:"angel",tip:"물리 방어 29%, 마법 저항 28%, 감속에 일부 저항."},
 warden:{name:"섬유막 감시자",hp:100,speed:31,armor:.58,mini:true,c:"#ffca97",sprite:"stone",tip:"중간보스 · 물리 방어 58%."},
 mender:{name:"재생 결절 주술사",hp:97,speed:37,regen:6,poison:.35,mini:true,c:"#aff77d",sprite:"ring",tip:"중간보스 · 시간이 지나면 체력 회복."},
 frostguard:{name:"빙결 진료관",hp:112,speed:35,resist:.62,swift:.4,mini:true,c:"#8ce4ff",sprite:"portal",tip:"중간보스 · 마법 저항 62%, 감속 저항."},
 cinder:{name:"용암 췌관지기",hp:130,speed:38,acid:22,dash:true,mini:true,c:"#ff9956",sprite:"boss",tip:"중간보스 · 방패와 주기적 가속."},
 hexguard:{name:"측부의 심판관",hp:134,speed:41,resist:.49,armor:.22,mini:true,c:"#deb0ff",sprite:"portal",tip:"중간보스 · 물리·마법 저항을 함께 보유."},
 sterile:{name:"무균실 봉합 유령",hp:52,speed:57,armor:.24,dash:true,c:"#a5ebe0",sprite:"suture",tip:"가끔 전진 속도가 빨라져. 감속과 범위 공격으로 막아."},
 orwarden:{name:"수술등 파수꾼",hp:119,speed:37,resist:.43,mini:true,c:"#a4edd7",sprite:"suture",tip:"중간보스 · 마법 저항 43%, 물리 타워로 보완."},
 orboss:{name:"무균실 수문장 · 봉합 거상",hp:229,speed:32,armor:.46,resist:.23,regen:2.8,boss:true,c:"#c4ffe0",sprite:"suture",leak:2,tip:"보스 · 물리 방어와 체력 회복. 마법과 범위 공격을 섞어."},
 numberThree:{name:"3번 노숭이",hp:96,speed:35,armor:.14,resist:.36,attack:15,mini:true,dash:true,gait:"run",c:"#ffd34e",asset:"number-three-photo.webp",tip:"Wave 2 중간보스. 3번 깃발을 흔들며 잠깐씩 돌진해. 마법보다는 화살과 대포가 효과적이야. 통과하면 하트 2개를 잃어."},
 dancingDongjae:{name:"춤추는 동재",hp:101,speed:34,armor:.17,resist:.21,attack:16,mini:true,tempo:true,gait:"dance",c:"#f3adff",asset:"dancing-dongjae-photo.webp",tip:"춤추는 박자에 맞춰 근처 몬스터들이 빨라져. 합류점에 대포를 두고 한꺼번에 잡아."},
 defconAegis:{name:"데프콘의 비호",hp:224,speed:28,armor:.29,resist:.38,attack:26,acid:32,aegis:true,boss:true,gait:"march",c:"#c4b3ff",asset:"defcon-aegis-photo.webp",tip:"세브란스 지역 최종 보스. 입장할 때 자신을 보호하고, 가까운 일반 몬스터에게 한 번씩 산성 방패를 씌워. 마법탑으로 방패를 부수고 대포로 무리를 처리해."},
 piccolokkung:{name:"피콜로꿍",hp:118,speed:34,armor:.14,resist:.41,attack:18,mini:true,disrupt:.52,gait:"hover",c:"#abed87",asset:"piccolokkung-photo.webp",tip:"가까운 타워에 초록 파동을 보내 다음 공격을 늦춰. 사거리가 겹치도록 넓게 배치해."},
 anatomyCat:{name:"해부냥이",hp:269,speed:28,armor:.49,resist:.20,attack:26,regen:2.2,boss:true,gait:"march",c:"#ffdda3",asset:"anatomy-ascended-photo.webp",tip:"신전 지역 최종 보스. 대리석 법의와 해부서를 지녔어. 물리 방어가 높고 조금씩 회복하니 같은 구간에 마법 화력을 모아."},
 boyfriendWooki:{name:"남친 욱이",hp:105,speed:31,armor:.13,resist:.26,attack:17,mini:true,disrupt:.38,gait:"hover",c:"#81ddeb",asset:"boyfriend-wooki-painted.webp",tip:"의과대학 1-4 Wave 1 중간보스. 구명조끼를 입고 물결을 타고 다가와. 가까운 타워의 다음 공격을 잠깐 늦추니 화살탑은 떨어뜨려 놓고, 기사는 길목에 배치해. 통과하면 하트 2개를 잃어."},
 boyfriendNosungi:{name:"남친 노숭이",hp:97,speed:30,armor:.11,resist:.28,attack:15,mini:true,disrupt:.32,gait:"hover",c:"#c7b3ef",asset:"boyfriend-nosungi-painted.webp",tip:"의과대학 1-3 Wave 1 중간보스. 턱을 괴고 느릿하게 떠오며 꿈결 파동으로 가까운 타워의 공격을 잠깐 늦춰. 화살과 기사로 막아. 통과하면 하트 2개를 잃어."},
 boracay:{name:"보라카이 괴물",hp:45,speed:43,armor:.13,resist:.13,attack:12,gait:"hover",c:"#77ddd0",asset:"boracay-painted.webp",tip:"눈 덮인 중정에 물결처럼 들어오는 일반 몬스터. 기사로 앞을 막고 뒤에서 화살로 지원해. 통과하면 하트 1개를 잃어."},
 jawJae:{name:"턱재",hp:106,speed:31,armor:.43,resist:.09,attack:17,mini:true,gait:"march",c:"#efbd94",asset:"jaw-jae-photo.webp",tip:"턱 모양의 보호갑으로 화살을 막는 중간보스. 마법과 기사를 함께 배치해."},
 depp:{name:"뎊",hp:104,speed:33,armor:.14,resist:.38,attack:16,mini:true,acid:18,gait:"walk",c:"#acece9",asset:"depp-photo.webp",tip:"청록 보호막으로 처음 들어오는 공격을 막아. 마법탑으로 방패부터 없애면 그 뒤에는 화살이 잘 들어가."},
 aoo:{name:"아오오우",hp:58,speed:53,armor:.13,resist:.17,attack:15,dash:true,gait:"run",c:"#ffab86",asset:"aoo-photo.webp",tip:"수술실에서 무리로 나오는 빠른 일반 적. 잠깐씩 뛰어들어오니 독 장판이나 대포의 범위 공격으로 막아."},
 tungJae:{name:"퉁퉁퉁퉁재",hp:126,speed:30,armor:.42,resist:.12,attack:23,mini:true,tempo:true,gait:"march",c:"#ffd193",asset:"tung-jae-photo.webp",tip:"북을 네 번 두드리는 나무 중간보스. 기사에게 강한 한 방을 주고 근처 적을 재촉해. 마법을 섞어 빠르게 처리해."},
 smokeCat:{name:"담배냥이",hp:111,speed:31,armor:.12,resist:.34,attack:20,mini:true,poison:.67,disrupt:.58,gait:"hover",c:"#acdaef",asset:"smoke-cat-photo.webp",tip:"연막을 뿌려 타워의 공격을 늦추고 독 피해를 잘 버텨. 대포와 화살의 사거리를 서로 겹쳐."},
 campboss:{name:"해부학 대강당의 원로 교수",hp:189,speed:28,armor:.61,boss:true,c:"#ffd087",sprite:"professor",leak:2,tip:"보스 · 강한 물리 방어. 마법으로 공략."},
 snowboss:{name:"세브란스 백야의 회진대장",hp:213,speed:30,resist:.66,swift:.5,boss:true,c:"#97ecff",sprite:"orderly",leak:2,tip:"보스 · 마법 저항과 감속 저항. 물리로 집중 공격."},
 hellboss:{name:"용암 군주 · 담췌의 거룡",hp:241,speed:32,acid:49,dash:true,boss:true,c:"#ff7944",sprite:"boss",leak:2,tip:"보스 · 산성 방패, 주기적 가속. 중탄산으로 방패를 깰 수 있다."},
 mifcon:{name:"미프콘",hp:348,speed:30,armor:.35,resist:.31,attack:33,acid:34,poison:.27,swift:.23,echoes:true,boss:true,gait:"march",c:"#ff9be8",asset:"mifcon-photo.webp",tip:"신전 후반 최종급 보스. 체력 65%와 35%에서 각각 약한 분신을 둘씩 불러. 본체는 마법과 물리를 섞고, 분신은 대포로 한꺼번에 정리해."},
 mifEcho:{name:"미프콘의 잔상",hp:29,speed:47,armor:.07,resist:.08,attack:9,gait:"hover",c:"#d9b2f2",asset:"mifcon-photo.webp",tip:"미프콘이 부르는 잔상. 대포나 독 장판으로 여러 마리를 함께 막아."},
 foolTrio:{name:"얼간이 삼형제",hp:39,speed:43,armor:.09,resist:.10,attack:10,gait:"walk",c:"#ffd599",asset:"fool-trio-photo.webp",formation:["fool-1-photo.webp","fool-2-photo.webp","fool-3-photo.webp"],tip:"한 번에 세 마리가 같은 길에서 바짝 붙어 와. 각각 한 마리로 세고, 넓게 공격하는 대포가 효과적이야."},
 ukwook:{name:"욱우욱",hp:46,speed:49,armor:.12,resist:.14,attack:12,gait:"walk",c:"#cbd7f9",asset:"ukwook-photo.webp",tip:"병원 길목에 나오는 일반 적. 잘 달라붙기 전에 기사로 길을 막고 뒤에서 쏴."},
 packJaemin:{name:"팩재민",hp:116,speed:32,armor:.16,resist:.32,attack:19,gait:"walk",mini:true,disrupt:.65,c:"#95d6ff",asset:"pack-jaemin-photo.webp",tip:"두 손에 든 화면의 파동으로 주변 타워 공격을 늦춰. 타워를 한곳에 너무 몰지 마."},
 fallenDongjae:{name:"타락 동재",hp:460,speed:29,armor:.31,resist:.29,attack:37,acid:42,poison:.36,swift:.26,stance:true,boss:true,gait:"march",c:"#f0a6ff",asset:"fallen-dongjae-photo.webp",tip:"캠페인 최종 보스. 산성 방패를 두르고 6초마다 물리·마법 방어를 바꿔. 체력 절반에 방패를 한 번 다시 두르고 공격력과 방해 파동이 강해져. 마법탑으로 방패를 깎고 기사와 물리 타워를 함께 써."},
 divineboss:{name:"아리스토텔레스 · 논증의 심판자",hp:269,speed:35,armor:.21,resist:.24,regen:4.3,swift:.45,stance:true,boss:true,c:"#ffe9a6",sprite:"aristotle",leak:2,tip:"신전 보스. 6초마다 물리와 마법 방어 자세를 번갈아 바꿔. 한 종류의 공격만 고집하지 마."}
};
const regionalFoes={
 registrar:{name:"행정실의 서류감별관",hp:32,speed:45,armor:0.12,resist:0.12,attack:10,gait:"walk",tip:"서류 방패로 물리 피해를 조금 줄여.",c:"#e7c17e",asset:"registrar.svg"},
 watchman:{name:"의대 순찰 경비원",hp:47,speed:43,armor:0.32,resist:0.05,attack:13,gait:"march",tip:"튼튼한 방패가 화살을 막아. 마법을 섞어.",c:"#9ed4ee",asset:"watchman.svg"},
 loungeKeeper:{name:"학생휴게실 문지기 선배",hp:49,speed:47,armor:0.16,resist:0.29,attack:14,gait:"walk",tip:"마법에 조금 강해. 마주 오는 일반 적은 기사로 막아.",c:"#f9a1af",asset:"loungeKeeper.svg"},
 lockerGhost:{name:"남자 휴게실 사물함 귀신",hp:61,speed:46,armor:0.15,resist:0.4,attack:16,gait:"hover",tip:"사물함 사이를 건너뛰듯 한 번 앞서 나가.",c:"#c0b5fb",asset:"lockerGhost.svg",skip:true},
 triage:{name:"응급실 트리아지 요원",hp:41,speed:48,armor:0.17,resist:0.2,attack:13,gait:"walk",tip:"응급실 입구를 정찰하는 보통 속도의 적.",c:"#b3e7eb",asset:"triage.svg"},
 headNurse:{name:"회진대의 수간호사",hp:51,speed:47,armor:0.19,resist:0.3,attack:15,gait:"walk",tip:"자기 체력을 조금씩 회복해. 화력을 한곳에 모아.",c:"#b2f3da",asset:"headNurse.svg",regen:3.1},
 thorax:{name:"흉부외과 회진 교수",hp:68,speed:42,armor:0.39,resist:0.24,attack:19,gait:"march",tip:"물리 방어가 높고 기사에게 묵직한 피해를 줘.",c:"#8cc9d5",asset:"thorax.svg"},
 specimen:{name:"검체 운반 자동인형",hp:56,speed:55,armor:0.23,resist:0.33,attack:17,gait:"run",tip:"특별히 빠른 이송형. 독 장판과 기사로 지연시켜.",c:"#9fe1fb",asset:"specimen.svg",dash:true},
 scrub:{name:"무균 장갑 집행관",hp:48,speed:43,armor:0.33,resist:0.12,attack:15,gait:"march",tip:"천천히 오지만 물리 방어가 높아.",c:"#adddc6",asset:"scrub.svg"},
 scopeCrawler:{name:"복강경 정찰충",hp:48,speed:52,armor:0.2,resist:0.23,attack:16,gait:"crawl",tip:"바닥을 기어오며 중간에 짧게 돌진해.",c:"#b4e4ce",asset:"scopeCrawler.svg",dash:true},
 coag:{name:"전기소작 갑주",hp:62,speed:43,armor:0.35,resist:0.34,attack:18,gait:"march",tip:"갑주와 마법 저항을 함께 지녔어.",c:"#f7bd74",asset:"coag.svg"},
 anesthesiaChief:{name:"마취 모니터 감시령",hp:62,speed:44,armor:0.19,resist:0.42,attack:19,gait:"hover",tip:"타워 가까이에서 일시적으로 공격을 늦춰.",c:"#a5dbfb",asset:"anesthesiaChief.svg",disrupt:.22},
 ammonia:{name:"암모니아 독무령",hp:56,speed:49,armor:0.13,resist:0.3,attack:17,gait:"hover",tip:"독과 마법을 버텨. 물리 집중 공격이 좋아.",c:"#b0d881",asset:"ammonia.svg",poison:.75},
 fibrosis:{name:"섬유화의 판갑 악귀",hp:76,speed:40,armor:0.44,resist:0.16,attack:22,gait:"march",tip:"느리지만 두꺼운 판갑. 세크레틴 전직과 잘 맞서.",c:"#eba97a",asset:"fibrosis.svg"},
 lipase:{name:"새는 리파아제 화염수",hp:58,speed:58,armor:0.23,resist:0.18,attack:18,gait:"run",tip:"불씨가 튀듯 짧게 가속하는 빠른 적.",c:"#fd9972",asset:"lipase.svg",dash:true},
 varix:{name:"문맥 압력 균열룡",hp:80,speed:45,armor:0.32,resist:0.32,attack:23,gait:"crawl",tip:"양쪽 저항을 갖고 산성 방패로 접근해.",c:"#eaaeaa",asset:"varix.svg",acid:21},
 hygieia:{name:"히기에이아의 약병 수호자",hp:60,speed:45,armor:0.24,resist:0.28,attack:18,gait:"walk",tip:"약병의 기운으로 조금씩 회복하는 신전 수호자.",c:"#baedb6",asset:"hygieia.svg",regen:3.5},
 panacea:{name:"파나케이아의 날개 전령",hp:62,speed:50,armor:0.19,resist:0.35,attack:19,gait:"fly",tip:"마법 저항과 약한 감속 저항이 있어.",c:"#e6d3ff",asset:"panacea.svg",swift:.38},
 askle:{name:"아스클레피오스의 뱀지팡이",hp:80,speed:43,armor:0.36,resist:0.28,attack:22,gait:"walk",tip:"두 저항이 높고 포탄 폭발을 버티며, 가까운 적을 가속해.",c:"#ecc785",asset:"askle.svg",tempo:true},
 oath:{name:"히포크라테스의 서약 감시자",hp:89,speed:43,armor:0.35,resist:0.35,attack:24,gait:"march",tip:"방어 자세를 번갈아 쓰고 포탄 폭발에 강해. 물리와 마법을 섞어.",c:"#fff0bc",asset:"oath.svg",stance:true},
 bilirubin:{name:"황달의 담즙색소 망령",hp:47,speed:46,armor:0.17,resist:0.21,attack:15,gait:"hover",tip:"노란 안개 뒤에서 다가오는 담즙색소 망령.",c:"#dec780",asset:"bilirubin.svg"},
 ischemia:{name:"장허혈 검은 순찰자",hp:52,speed:53,armor:0.19,resist:0.22,attack:16,gait:"run",tip:"검붉은 장벽을 넘어 짧게 돌진해.",c:"#ea8c8b",asset:"ischemia.svg",dash:true},
 necrosis:{name:"괴사성 췌장염의 잿빛 포식자",hp:60,speed:44,armor:0.29,resist:0.21,attack:19,gait:"crawl",tip:"불씨를 품고 기어와. 짧은 구간 화력이 중요해.",c:"#f2b09a",asset:"necrosis.svg",acid:12},
 ascites:{name:"복수 웅덩이의 운반체",hp:59,speed:42,armor:0.24,resist:0.33,attack:17,gait:"march",tip:"마법 저항을 가진 느린 적.",c:"#bca6e0",asset:"ascites.svg"},
 cholesterol:{name:"콜레스테롤 결석의 흑요석 갑주",hp:70,speed:42,armor:0.44,resist:0.15,attack:20,gait:"march",tip:"물리 공격을 버티는 결석 갑주.",c:"#d7b08a",asset:"cholesterol.svg"},
 fulminant:{name:"전격성 간염의 종말령",hp:79,speed:46,armor:0.29,resist:0.36,attack:23,gait:"hover",tip:"체력을 재생해. 여러 타워의 사거리를 겹쳐.",c:"#e6a692",asset:"fulminant.svg",regen:3.7},
 pavlov:{name:"파블로프의 소화 분비 종지기",hp:57,speed:46,armor:0.18,resist:0.26,attack:16,gait:"walk",tip:"1904년 노벨 생리의학상 소화 생리 연구에서 이름을 따온 가상 수호자.",c:"#d7e0a4",asset:"pavlov.svg"},
 fleming:{name:"플레밍의 페니실린 정원사",hp:57,speed:44,armor:0.2,resist:0.32,attack:17,gait:"walk",tip:"페니실린 연구의 역사에서 이름을 딴 가상 수호자. 주기적으로 회복해.",c:"#cae59d",asset:"fleming.svg",regen:2.4},
 banting:{name:"밴팅의 인슐린 등불지기",hp:59,speed:44,armor:0.24,resist:0.22,attack:17,gait:"walk",tip:"인슐린 발견을 기리는 가상 수호자. 등불로 저항을 강화해.",c:"#edcc91",asset:"banting.svg",swift:.27},
 warren:{name:"워런의 위점막 관측자",hp:62,speed:49,armor:0.25,resist:0.3,attack:18,gait:"hover",tip:"헬리코박터 연구에서 모티프를 가져온 가상 캐릭터.",c:"#baaadf",asset:"warren.svg"},
 marshall:{name:"마셜의 나선 나침반 기사",hp:70,speed:47,armor:0.31,resist:0.3,attack:21,gait:"march",tip:"헬리코박터 연구에서 모티프를 가져온 가상 캐릭터.",c:"#e1c68d",asset:"marshall.svg"},
 galen:{name:"갈레노스의 고서 기록관",hp:74,speed:44,armor:0.25,resist:0.36,attack:20,gait:"walk",tip:"고대 의학사를 모티프로 한 가상 수호자. 기록의 안개로 타워를 방해해.",c:"#dad0ab",asset:"galen.svg",disrupt:.18}
};
Object.assign(foes,regionalFoes);
for(const key of ["dancingDongjae","jawJae","depp","piccolokkung","packJaemin","smokeCat","tungJae"]){
 const f=foes[key];
 foes[key+"Rank"]={...f,mini:false,hp:Math.round(f.hp*.54),attack:Math.round(f.attack*.72),acid:f.acid?Math.round(f.acid*.55):0,disrupt:f.disrupt?f.disrupt*.65:0,tip:"이전 스테이지의 중간보스가 일반 적 무리로 다시 등장해. "+f.tip.replace(/비교적 약한 중간보스\. |중간보스\./g,"적.")};
}
const creatureAttack={acid:9,wave:8,stone:16,skip:11,ring:9,bud:6,portal:12,boss:24,frost:10,spore:11,ember:14,seraph:15,
 chalk:10,professor:16,dongjae:17,defcon:19,goblin:10,ikik:15,ikikEcho:7,busseu:13,monkeyno:12,tox:14,pigjae:13,orderly:11,anesthetic:12,
 warden:16,mender:15,frostguard:17,cinder:20,hexguard:20,sterile:13,orwarden:18,orboss:25,campboss:24,snowboss:26,hellboss:29,divineboss:31};
const motion={
 acid:"crawl",wave:"crawl",stone:"march",ring:"hop",bud:"hop",skip:"run",portal:"hover",frost:"hover",spore:"crawl",ember:"run",seraph:"fly",warden:"march",mender:"hover",frostguard:"march",cinder:"run",hexguard:"fly",sterile:"hover",anesthetic:"hover",orwarden:"hover",orboss:"march",campboss:"march",snowboss:"march",hellboss:"run",divineboss:"walk",chalk:"walk",professor:"walk",dongjae:"march",defcon:"walk",goblin:"run",ikik:"walk",ikikEcho:"hover",busseu:"walk",monkeyno:"run",tox:"walk",pigjae:"run"
};
for(const [k,f] of Object.entries(foes)){f.gait=motion[k]??f.gait??"walk";f.attack=creatureAttack[k]??f.attack??10;f.feature=["dongjae","defcon","goblin","ikik","pigjae","busseu","monkeyno","tox"].includes(k);f.attackInterval=f.boss?.83:f.mini?.81:.76;}
function knightStats(lv,job){
 return {hp:25+12*lv+(job==="sentinel"?27:job==="vanguard"?-9:0),attack:Math.round(towers.guard.damage*(1+(lv-1)*.64))+(job==="vanguard"?11:0),defense:2*lv+(job==="sentinel"?5:0)};
}
const W=typeof module!=="undefined"?require("./world.js"):root.TDWorld, {maps,regions}=W;
const leakDamage=f=>f.boss?3:f.mini?2:(f.leak??1);
const MAX_LIFE=6, PREP=15, REST=10, MIN_WAVE=60;
const items={
 elixir:{name:"회복약",icon:"✚",hint:"하트 2개 회복 (최대 6)"},
 frost:{name:"빙결 두루마리",icon:"❄",hint:"전장에 들어온 적을 5초간 감속"},
 bomb:{name:"중화 폭탄",icon:"◈",hint:"전장에 들어온 적의 방패를 깎고 피해 28"}
};
function stars(life){return life>=4?3:life>=2?2:life>=1?1:0;}
const START=85, REWARD=25, PENALTY=10, STIPEND=19, STREAK_MAX=10;
const len=(x,y)=>Math.hypot(x,y), dist=(a,b)=>len(a.x-b.x,a.y-b.y);
for(const m of maps){m.routes=m.paths.map(p=>{let size=0;return {p:p.map(([x,y])=>({x,y})),runs:p.slice(1).map(([x,y],i)=>{const a=p[i],n=len(x-a[0],y-a[1]),o={from:size,n};size+=n;return o}),get size(){return size}}});}
function at(route,n){
 const i=Math.max(0,route.runs.findIndex(r=>n<r.from+r.n)), step=route.runs[n>=route.size?route.runs.length-1:i],j=route.runs.indexOf(step);
 const a=route.p[j],b=route.p[j+1],t=Math.max(0,Math.min(1,(n-step.from)/step.n));return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
}
function stageFoes(m){
 const ids=new Set(m.beats.flat().map(g=>g.type));
 for(const k of [...ids]){
  if(foes[k]?.split)ids.add(foes[k].splitType??"bud");
  if(foes[k]?.echoes)ids.add("mifEcho");
 }
 return [...ids];
}
function newRun(map=0){return {map,gold:START+[0,26,56,113,156][maps[map].chapter]+(maps[map].level-1)*4,life:MAX_LIFE,wave:0,phase:"ready",towers:{},enemies:[],queue:[],waveAge:0,cd:0,seen:[],asked:0,right:0,wrong:0,earned:0,lost:0,kills:0,lastTopic:null,elapsed:0,streak:0,combo:0,ultCharges:0,guardSeq:0,rest:PREP,items:{elixir:1,frost:1,bomb:1}};}
function migrate(s){
 s.streak=Number.isInteger(s.streak)?Math.max(0,Math.min(STREAK_MAX,s.streak)):0;
 s.ultCharges=s.ultCharges===1?1:0;
 if(!Number.isInteger(s.combo))s.combo=s.streak;
 s.guardSeq=Number.isInteger(s.guardSeq)?s.guardSeq:0;
 s.rest=Number.isFinite(s.rest)?Math.max(0,Math.min(s.wave?REST:PREP,s.rest)):PREP;
 s.items??={elixir:1,frost:1,bomb:1};
 // Normalize retired encounter IDs in in-progress saves without resetting the run.
 const map=maps[s.map]??maps[0];
 const replacement=type=>type==="rubberMinseo"?(map.id===2?map.beats[0].at(-1).type:"professor"):type==="rubberMinseoRank"?(map.id===15?map.beats[1][2].type:"wave"):null;
 for(const q of s.queue??[]){const type=replacement(q.type);if(type)q.type=type;}
 for(const e of s.enemies){
  if(e.uid==null)e.uid=++s.guardSeq;
  const type=replacement(e.type);
  if(type){Object.assign(e,foeStats(type,map),{type,acid:Math.min(e.acid??0,foes[type].acid??0),boost:false,jump:false});}
 }
 for(const t of Object.values(s.towers))if(t.type==="mucus"){t.type="poison";t.cd=0;}
 return s;
}
function price(s,i,type){const t=s.towers[i];return t?[0,42,67,0][t.lv]:towers[type]?.cost??Infinity;}
function buy(s,i,type){
 if(!Number.isInteger(i)||!maps[s.map].pads[i]||!["ready","fight"].includes(s.phase))return false;
 const t=s.towers[i];if(t?.lv===3||(!t&&!towers[type]))return false;
 const cost=price(s,i,type);if(s.gold<cost)return false;s.gold-=cost;
 if(t){t.lv++;t.spent+=cost}else s.towers[i]={i,type,lv:1,cd:0,spent:cost};return true;
}
function sell(s,i){const t=s.towers[i];if(!t||!["ready","fight"].includes(s.phase))return 0;const n=Math.floor(t.spent*.55);delete s.towers[i];s.gold+=n;return n;}
function pay(s,result,reward=true){
 const n=result==="right"&&reward?REWARD:result==="wrong"?-Math.min(PENALTY,s.gold):0;s.gold+=n;
 if(result==="right"){s.right++;s.earned+=n;s.combo=(s.combo??0)+1;if(reward&&s.ultCharges!==1){s.streak=Math.min(STREAK_MAX,(s.streak??0)+1);if(s.streak===STREAK_MAX)s.ultCharges=1;}}
 if(result==="wrong"){s.wrong++;s.lost-=n;}
 if(result==="wrong"||result==="skip"){s.combo=0;if(s.ultCharges!==1)s.streak=0;}
 return n;
}
function start(s){
 const m=maps[s.map];if(s.phase!=="ready"||s.wave>=m.waves.length)return false;
 s.phase="fight";s.wave++;s.waveAge=0;
 const q=[];
 for(const g of m.beats[s.wave-1])for(let i=0;i<g.count;i++)q.push({
  type:g.type,at:g.at+i*g.gap,lane:g.split?(g.lane+i)%m.routes.length:g.lane,...(foes[g.type].formation?{formationIndex:i}:null)
 });
 q.sort((a,b)=>a.at-b.at);
 s.queue=q;return true;
}
function spawn(s,type,lane,progress=0){
 const f=foes[type],hp=Math.round(f.hp*(maps[s.map].difficulty+(s.wave-1)*.048));
 const e={uid:(s.guardSeq=(s.guardSeq??0)+1),type,lane,p:progress,hp,max:hp,...foeStats(type,maps[s.map]),acid:f.acid??0,slow:0,jump:false,flash:0,age:0,poisonTime:0,poisonDps:0,...at(maps[s.map].routes[lane],progress)};s.enemies.push(e);return e;
}
function foeStats(key,m){
 const f=foes[key], rank=m.chapter, level=m.level-1;
 // The base defense stays important; regional pressure raises nonzero defenses most.
 const armor=Math.min(.68,(f.armor??0)+rank*((f.armor??0)>=.2?.020:.010)+level*.003);
 const resist=Math.min(.70,(f.resist??0)+rank*((f.resist??0)>=.2?.020:.010)+level*.003);
 return {armor,resist,attack:Math.round(f.attack*(1+rank*.095+level*.027))};
}
function effect(e,d,t){
 const def=towers[t.type],kind=t.job==="chain"?"magic":def.kind,foe=foes[e.type];
 if(e.acid>0){const cut=t.type==="buffer"?Math.round(d*(t.job==="secretin"?3.65:2.3)):Math.ceil(d*.36);e.acid=Math.max(0,e.acid-cut);if(t.type!=="buffer")d*=.48;}
 const ward=foe.stance&&Math.floor((e.age??0)/6)%2===0;
 const armor=Math.max(0,(e.armor??foe.armor??0)+(foe.stance&&ward?.34:0)-((e.brittle??0)>0?.18:0)),resist=(e.resist??foe.resist??0)+(foe.stance&&!ward?.34:0);
 if(t.type==="bile"&&t.job!=="chain"&&["askle","oath","varix","fulminant"].includes(e.type))d*=.87;
 if(kind==="physical")d*=1-Math.min(.87,armor)*(1-(t.job==="sniper"?.45:def.pierce??0));
 else if(kind==="magic")d*=1-Math.min(.87,resist);
 else d*=1-(foe.poison??0);
 e.hp-=d;e.flash=.13;
}
function rally(m,x,y){
 let best={x,y},bc=Infinity;
 for(const route of m.routes)for(let i=0;i<route.runs.length;i++){
  const a=route.p[i],b=route.p[i+1],dx=b.x-a.x,dy=b.y-a.y,k=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
  const point={x:a.x+dx*k,y:a.y+dy*k};const d=dist(point,{x,y});if(d<bc){best=point;bc=d;}
 }
 return best;
}
const terrainCache=new Map();
function poisonPatches(m,t){
 const token=m.id+":"+t.i+":"+t.lv+":"+(t.job??"");
 if(terrainCache.has(token))return terrainCache.get(token);
 const [x,y]=m.pads[t.i],radius=towers.poison.range+(t.lv-1)*12,candidates=[];
 for(const route of m.routes)for(let i=0;i<route.runs.length;i++){
  const a=route.p[i],b=route.p[i+1],dx=b.x-a.x,dy=b.y-a.y,ds=dx*dx+dy*dy;
  if(!ds)continue;
  const k=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/ds)),px=a.x+dx*k,py=a.y+dy*k,d=Math.hypot(px-x,py-y);
  if(d<=radius&&px>4&&px<589)candidates.push({x:px,y:py,d,angle:Math.atan2(dy,dx)});
 }
 candidates.sort((a,b)=>a.d-b.d);
 const patches=[];
 for(const c of candidates){
  if(patches.some(p=>dist(p,c)<54+t.lv*4))continue;
  const {angle}=c;
  patches.push({...c,rx:45+(t.lv-1)*10+(t.job==="sticky"?18:t.job==="corrosive"?-10:0),ry:21+(t.lv-1)*5+(t.job==="sticky"?9:t.job==="corrosive"?-5:0),cos:Math.cos(angle),sin:Math.sin(angle),damage:(towers.poison.damage+5*(t.lv-1))*(t.job==="corrosive"?1.67:t.job==="sticky"?.78:1),slow:t.job==="sticky"?.43:.18+.027*(t.lv-1),pierce:t.job==="corrosive"?.27:0,lv:t.lv});
  if(patches.length>=Math.min(3,t.lv+1))break;
 }
 terrainCache.set(token,patches);return patches;
}
function poisonGround(m,towers){return Object.values(towers).filter(t=>t.type==="poison").flatMap(t=>poisonPatches(m,t));}
function poisonAt(x,y,patches,resist=0){
 let dps=0,slow=0;
 for(const p of patches){
  const dx=x-p.x,dy=y-p.y;
  if(((dx*p.cos+dy*p.sin)/p.rx)**2+((dy*p.cos-dx*p.sin)/p.ry)**2>1)continue;
  dps=Math.max(dps,p.damage*(1-Math.max(0,resist-(p.pierce??0))));slow=Math.max(slow,p.slow);
 }
 return {dps,slow};
}
function guards(s,dt,emit){
 const m=maps[s.map],claimed=new Set(),blocked=new Set();
 for(const t of Object.values(s.towers)){
  if(t.type!=="guard")continue;
  const [x,y]=m.pads[t.i],b=towers.guard;
  const base=t.rally??=rally(m,x,y);
  const stats=knightStats(t.lv,t.job),max=stats.hp,count=t.job==="sentinel"?3:t.lv===1?1:2;
  t.guards??=[];
  while(t.guards.length<count)t.guards.push({x,y,hp:max,cd:0,rest:0,face:1});
  for(let i=0;i<count;i++){
   const g=t.guards[i];
   if(g.hp<=0){g.rest-=dt;if(g.rest<=0){Object.assign(g,{x,y,hp:max,rest:0,cd:0});emit("rally",{x,y});}continue;}
   g.cd=Math.max(0,g.cd-dt);g.fighting=false;
   const target=s.enemies.filter(e=>e.hp>0&&!e.leak&&e.p>0&&!claimed.has(e.uid)&&dist(e,base)<b.range*.52+(t.lv-1)*8).sort((a,b)=>dist(a,g)-dist(b,g))[0];
   if(target)claimed.add(target.uid);
   const slot=target??{x:base.x+(i-.5)*12,y:base.y+4+i*6};
   const d=dist(g,slot);
   if(d>(target?12:2)){const v=Math.min(d-(target?11:0),dt*108);g.face=Math.sign(slot.x-g.x)||g.face;g.x+=(slot.x-g.x)/d*v;g.y+=(slot.y-g.y)/d*v;g.step=(g.step??0)+dt;}
   if(!target||dist(g,target)>18)continue;
   g.fighting=true;g.face=Math.sign(target.x-g.x)||g.face;
   if(!foes[target.type].boss&&!foes[target.type].mini)blocked.add(target.uid);
   else target.slow=Math.max(target.slow,.17);
   if(g.cd<=0){
    effect(target,stats.attack,t);
    g.cd=b.rate*(t.job==="vanguard"?.72:1);
    emit("blade",{x:g.x,y:g.y,x2:target.x,y2:target.y,c:b.color});
   }
   target.hitGuard=Math.max(0,(target.hitGuard??0)-dt);
   if(target.hp>0&&target.hitGuard<=0){
    const foe=foes[target.type];target.hitGuard=foe.attackInterval;
    const raw=target.attack??foeStats(target.type,m).attack;g.hp-=Math.max(1,raw-stats.defense);
    if(g.hp<=0){g.hp=0;g.rest=3.9;emit("rally",{x:g.x,y:g.y});}
   }
  }
 }
 return blocked;
}
function tick(s,dt,emit=()=>{},wall=dt){
 if(s.phase!=="fight")return;
 const m=maps[s.map];s.elapsed+=dt;s.waveAge+=wall;s.cd=Math.max(0,s.cd-dt);
 while(s.queue.length&&s.queue[0].at<=s.waveAge){const q=s.queue.shift(),born=spawn(s,q.type,q.lane);if(q.formationIndex!=null)born.formationIndex=q.formationIndex;if(foes[q.type].mini||foes[q.type].boss)emit("arrival",{type:q.type});}
 const blocked=guards(s,dt,emit), patches=poisonGround(m,s.towers), reinforcement=[];
 for(const e of s.enemies){
  if(e.hp<=0||e.leak)continue;
  const f=foes[e.type],route=m.routes[e.lane];e.slow=Math.max(0,e.slow-dt);e.flash=Math.max(0,e.flash-dt);
  e.age=(e.age??0)+dt;e.haste=Math.max(0,(e.haste??0)-dt);e.brittle=Math.max(0,(e.brittle??0)-dt);
  const resist=f.poison??0,venom=patches.length?poisonAt(e.x,e.y,patches,resist):{dps:0,slow:0};
  e.onPoison=venom.dps>0;
  if(e.onPoison)e.hp-=venom.dps*dt;
  if(e.hp<=0)continue;
  if(f.echoes){
   const next=e.echoPhase??0;
   if(next<2&&e.hp<=e.max*[.65,.35][next]){
    e.echoPhase=next+1;
    for(const gap of [27,51])reinforcement.push({lane:e.lane,p:Math.max(0,e.p-gap)});
    emit("ring",{x:e.x,y:e.y,r:93,c:f.c,style:"echo"});
   }
  }
  if(e.type==="fallenDongjae"&&!e.rage&&e.hp<=e.max*.5){
   e.rage=true;e.acid=Math.max(e.acid,55);e.attack=Math.round(foeStats(e.type,m).attack*1.32);e.nextPulse=e.age+1.8;
   emit("bossRage",{x:e.x,y:e.y,r:108,c:f.c,style:"disrupt"});
  }
  if(f.regen)e.hp=Math.min(e.max,e.hp+f.regen*dt);
  e.boost=!!f.dash&&e.age%4.2>3.42;
  if(!blocked.has(e.uid))e.p+=f.speed*(m.speed??1)*dt*(e.slow?(.46+(f.swift??0)*.42):1)*(e.boost?1.65:1)*(e.haste>0?1.27:1)*(1-venom.slow*(1-resist));
  if(f.skip&&!blocked.has(e.uid)&&!e.jump&&e.p>route.size*.38){e.p+=53;e.jump=true;emit("jump",e);}
  Object.assign(e,at(route,e.p));
  if(f.tempo&&e.age>=(e.nextTempo??3.8)&&e.x>=0&&e.x<=600){
   e.nextTempo=e.age+5.8;let allies=0;
   for(const ally of s.enemies)if(ally!==e&&!ally.leak&&ally.hp>0&&Math.hypot(ally.x-e.x,ally.y-e.y)<105){ally.haste=Math.max(ally.haste??0,2.6);allies++;}
   if(allies)emit("ring",{x:e.x,y:e.y,r:105,c:f.c,style:"tempo"});
  }
  if(f.aegis&&e.age>=(e.nextAegis??1)&&e.x>=0&&e.x<=600){
   e.nextAegis=e.age+4.2;let granted=0;
   for(const ally of s.enemies){
    if((e.aegisGrants??0)>=6)break;
    if(ally!==e&&!ally.leak&&ally.hp>0&&!foes[ally.type].mini&&!foes[ally.type].boss&&!ally.aegisBlessed&&dist(e,ally)<=122){
     ally.aegisBlessed=true;ally.acid=Math.max(ally.acid??0,15);e.aegisGrants=(e.aegisGrants??0)+1;granted++;
    }
   }
   if(granted)emit("ring",{x:e.x,y:e.y,r:122,c:f.c,style:"aegis"});
  }
  const pulse=e.rage?.99:f.disrupt,radius=e.rage?108:87;
  if(pulse&&e.age>=(e.nextPulse??4.2)&&e.x>=0&&e.x<=600){
   e.nextPulse=e.age+(e.rage?4.6:5.4);let hit=0;
   for(const t of Object.values(s.towers)){const [tx,ty]=m.pads[t.i];if(t.type!=="guard"&&Math.hypot(e.x-tx,e.y-ty)<radius){t.cd=Math.max(t.cd,pulse);hit++;}}
   if(hit||e.rage)emit("ring",{x:e.x,y:e.y,r:radius,c:f.c,style:"disrupt"});
  }
  if(e.p>=route.size){e.leak=true;const old=s.life;s.life=Math.max(0,s.life-leakDamage(f));if(old>s.life)emit("leak",{x:556,y:e.y,type:e.type,damage:old-s.life,life:s.life});}
 }
 for(const child of reinforcement)spawn(s,"mifEcho",child.lane,child.p);
 if(s.life<=0){s.phase="lost";emit("lost");return;}
 for(const t of Object.values(s.towers)){
  if(t.type==="guard"||t.type==="poison")continue;
  t.cd=Math.max(0,t.cd-dt);if(t.cd>0)continue;
  const b=towers[t.type],[x,y]=m.pads[t.i],range=towerRange(t),d=b.damage*(1+(t.lv-1)*.58);
  const within=s.enemies.filter(e=>!e.leak&&e.hp>0&&dist(e,{x,y})<=range).sort((a,b)=>b.p/m.routes[b.lane].size-a.p/m.routes[a.lane].size);
  if(!within.length)continue;
  const head=within[0], j=t.job, color=job(t)?.color??b.color;
  t.cd=b.rate*(1-(t.lv-1)*.095)*(j==="enzymes"?.77:j==="sniper"?1.5:j==="burst"?1.29:1);
  const shot=(a,from={x,y})=>emit("shot",{x:from.x,y:from.y,x2:a.x,y2:a.y,style:j==="chain"?"buffer":t.type});
  if(j==="chain"){
   let a=head,from={x,y},hit=new Set();
   for(let k=0;k<4&&a;k++){
    hit.add(a.uid);effect(a,d*1.08*Math.pow(.81,k),t);shot(a,from);from=a;
    a=s.enemies.filter(e=>!e.leak&&e.hp>0&&!hit.has(e.uid)&&dist(e,from)<64).sort((a,b)=>dist(a,from)-dist(b,from))[0];
   }
  }else if(t.type==="bile"){
   const r=37+t.lv*4+(j==="burst"?11:0);
   for(const e of s.enemies.filter(e=>!e.leak&&e.hp>0&&dist(e,head)<r))effect(e,d*(j==="burst"?1.26:1)*(e===head?1:j==="burst"?.84:.76),t);
   emit("ring",{x:head.x,y:head.y,r,c:color,style:"bomb"});shot(head);
  }else{
   effect(head,d*(j==="sniper"?1.55:1),t);shot(head);
   if(j==="enzymes"&&within[1]){effect(within[1],d*.42,t);shot(within[1]);}
   if(j==="secretin")head.brittle=3;
   if(j==="reflux"&&s.elapsed>=(t.nextJob??0)&&head.hp>0){
    t.nextJob=s.elapsed+6;
    if(foes[head.type].boss||foes[head.type].mini)head.slow=Math.max(head.slow,1.35);
    else{head.p=Math.max(0,head.p-53);Object.assign(head,at(m.routes[head.lane],head.p));}
    emit("ring",{x:head.x,y:head.y,r:32,c:color,style:"tempo"});
   }
  }
 }
 const seeds=[];
 s.enemies=s.enemies.filter(e=>{
  if(e.leak)return false;if(e.hp>0)return true;s.kills++;s.gold+=2;emit("dead",e);
  if(foes[e.type].mini){const item=s.wave===1?"frost":"bomb";s.items[item]=Math.min(3,(s.items[item]??0)+1);emit("loot",{x:e.x,y:e.y,item});}
  if(foes[e.type].split)seeds.push(e);return false;
 });
 for(const e of seeds)for(const d of [11,-9])spawn(s,foes[e.type].splitType??"bud",e.lane,Math.max(0,e.p+d));
 if(!s.queue.length&&!s.enemies.length&&s.waveAge>=MIN_WAVE-1e-6){
  if(s.wave>=m.waves.length){s.phase="won";emit("won");}
  else {s.phase="ready";s.rest=REST;s.gold+=STIPEND;emit("clear");}
 }
}
function ultimate(s,emit=()=>{}){
 const hit=s.enemies.filter(e=>!e.leak&&e.hp>0&&e.x>=0&&e.x<=600);
 if(s.phase!=="fight"||s.ultCharges!==1||!hit.length)return false;
 s.ultCharges=0;s.streak=0;const pts=[];
 for(const e of hit){
  pts.push({x:e.x,y:e.y});
  e.acid=0;e.hp-=foes[e.type].boss?68:75;e.flash=.35;
  e.slow=Math.max(e.slow,2.5);
 }
 emit("ultimate",{pts});
 return true;
}
function useItem(s,key,emit=()=>{}){
 if(!items[key]||!["ready","fight"].includes(s.phase)||!s.items?.[key])return false;
 const hit=s.enemies.filter(e=>!e.leak&&e.hp>0&&e.x>=0&&e.x<=600);
 if(key==="elixir"){if(s.life>=MAX_LIFE)return false;s.life=Math.min(MAX_LIFE,s.life+2);}
 else{
  if(s.phase!=="fight"||!hit.length)return false;
  for(const e of hit)if(key==="frost"){e.slow=Math.max(e.slow,5);}else{e.acid=Math.max(0,e.acid-23);e.hp-=28;e.flash=.2;}
 }
 --s.items[key];emit("item",{key,pts:hit.map(e=>({x:e.x,y:e.y}))});return true;
}
function push(s,emit=()=>{}){
 if(s.phase!=="fight"||s.cd>0||!s.enemies.length)return false;
 s.cd=24;for(const e of s.enemies){e.p=Math.max(0,e.p-(foes[e.type].boss?44:87));Object.assign(e,at(maps[s.map].routes[e.lane],e.p));}
 emit("push");return true;
}
const out={towers,branches,JOB_COST,job,towerRange,specialize,foeStats,foes,maps,regions,items,stars,MAX_LIFE,PREP,REST,MIN_WAVE,poisonGround,poisonAt,knightStats,leakDamage,stageFoes,useItem,newRun,migrate,price,buy,sell,pay,start,tick,at,spawn,push,ultimate,STREAK_MAX,START,REWARD,PENALTY,STIPEND};
if(typeof module!=="undefined")module.exports=out;else root.TD=out;
})(globalThis);
