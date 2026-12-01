"use strict";
window.WORLD=(()=>{
const weapons={
 rust:{n:"녹슨 경비검",icon:"sword",tier:0,damage:15,range:29,arc:1.13,cost:12,wind:.12,recover:.27,col:"#e8ce9d",desc:"짧지만 빈틈이 적은 기본 경비검."},
 fang:{n:"샛길의 쌍날",icon:"dagger",tier:1,damage:14,range:26,arc:.99,cost:8,wind:.07,recover:.15,col:"#b8e1b1",desc:"공격이 빠르고 기력 소모가 적다. 세 번째 연격이 강하다."},
 iron:{n:"초소의 장검",icon:"sword",tier:1,damage:23,range:33,arc:1.25,cost:15,wind:.13,recover:.26,col:"#c9d8e0",desc:"출혈 지하도의 적을 상대하기 좋은 균형형 검."},
 reach:{n:"물길의 창",icon:"spear",tier:2,damage:29,range:58,arc:.63,cost:16,wind:.16,recover:.28,col:"#b6e2c5",desc:"넓게 휘두르지는 못하지만 표적을 멀리서 찌른다."},
 maul:{n:"압력지기의 망치",icon:"hammer",tier:3,damage:43,range:39,arc:1.25,cost:23,wind:.23,recover:.36,col:"#bfa7e4",desc:"느리고 무겁다. 강공격에 방패와 보스의 자세가 쉽게 무너진다."},
 sealbone:{n:"망원경 칼날",icon:"dagger",tier:2,damage:23,range:29,arc:1.02,cost:9,wind:.078,recover:.172,col:"#91d5d7",desc:"겹치는 골짜기에서 얻는 빠른 쌍날. 연타의 박자가 가볍다."},
 light:{n:"새벽의 잔광",icon:"sword",tier:4,damage:38,range:39,arc:1.34,cost:12,wind:.10,recover:.23,col:"#ffe397",desc:"세 물길을 살린 자에게 남은 전리품."}
};
const armor={cloth:{n:"나그네 옷",red:0,col:"#3d625a"},hide:{n:"습지를 꿰맨 외투",red:2,col:"#4c765c"},guard:{n:"쐐기 철갑",red:4,col:"#557589"},night:{n:"밤문 망토",red:6,col:"#725d91"}};
const foes={
 rat:{n:"연동 포자",kind:"bite",hp:31,hit:8,speed:56,range:19,wind:.32,xp:19,gold:4,col:"#c9997b",size:10,concept:"연동·분절운동",hint:"짧게 따라붙어 밀어낸다. 연동운동은 장 내용물을 앞으로 보내고, 분절운동은 내용물을 섞는 데 도움이 돼.",area:"gut"},
 thistle:{n:"구간성 크론 가시",kind:"charge",hp:51,hit:12,speed:44,range:64,wind:.49,xp:30,gold:7,col:"#d39383",size:12,concept:"크론병",hint:"첫 돌진 뒤 한 칸 떨어진 자리에서 전조가 한 번 더 켜져. 정상 구간을 건너뛰는 구간성 병변을 본뜬 공격이야.",area:"gut"},
 hollow:{n:"연속 점막병",kind:"blade",hp:59,hit:13,speed:44,range:24,wind:.43,xp:33,gold:8,col:"#df989e",size:13,concept:"궤양성 대장염",hint:"정면을 연달아 두 번 훑어. 끊기지 않고 이어지는 전형적인 점막 염증의 비유야. 옆에서 돌아가.",area:"gut"},
 shield:{n:"섬유화 협착병",kind:"shield",hp:77,hit:15,speed:37,range:24,wind:.56,xp:46,gold:11,col:"#9ebbc7",size:14,concept:"만성 염증과 협착",hint:"딱딱한 섬유화 방패가 정면을 좁혀. 옆으로 돌아가거나 강공으로 열어.",area:"gut"},
 spore:{n:"췌장효소 분사체",kind:"cast",hp:44,hit:11,speed:31,range:118,wind:.62,xp:32,gold:8,col:"#cf91b6",size:11,concept:"췌장 선방세포",hint:"효소를 부채꼴로 퍼뜨려. 소화효소를 분비하는 곳은 선방세포, 중탄산은 주로 췌관세포야.",area:"pan"},
 wisp:{n:"정체된 담즙 나방",kind:"cast",hp:58,hit:14,speed:44,range:119,wind:.50,xp:41,gold:9,col:"#dbc370",size:11,concept:"담즙정체",hint:"금색 담즙 탄환 두 발을 뿌려. 담도 흐름이 막히는 위치를 생각해 봐.",area:"bile"},
 hound:{n:"측부혈류 사냥개",kind:"charge",hp:79,hit:17,speed:67,range:77,wind:.47,xp:52,gold:12,col:"#a799db",size:13,concept:"문맥압과 측부순환",hint:"가려진 길은 돌아서 접근해. 실제 측부순환은 압력이 높은 문맥계 혈액이 전신정맥 쪽으로 우회하는 현상이야.",area:"portal"},
 cut:{n:"크론의 전층 포식자",kind:"boss1",hp:186,hit:20,speed:49,range:40,wind:.69,xp:110,gold:24,col:"#e28879",size:19,concept:"크론병과 누공",hint:"깊은 장벽을 뚫어 샛길을 만든다. 빗장을 열면 강한 공격 뒤 빈틈이 길어져.",area:"gut"},
 sluice:{n:"총담관 폐쇄 거상",kind:"boss2",hp:236,hit:23,speed:38,range:57,wind:.78,xp:155,gold:33,col:"#dfc85f",size:24,concept:"총담관 폐쇄",hint:"총담관 밸브를 열면 방어막이 약해져. 이 방에서 담낭관 밸브만 열어도 총담관의 돌은 남아.",area:"bile"},
 pressure:{n:"문맥압 항진 기사",kind:"boss3",hp:260,hit:25,speed:60,range:80,wind:.66,xp:190,gold:35,col:"#a3a9f6",size:22,concept:"간경변과 문맥압",hint:"간 안의 저항을 본뜬 넓은 압력 파동. 문맥–간정맥 우회로를 열면 파동이 작아져.",area:"portal"},
 hollo:{n:"장중첩 고리 괴수",kind:"boss4",hp:193,hit:19,speed:57,range:61,wind:.59,xp:131,gold:27,col:"#89d2d0",size:21,concept:"장중첩증",hint:"과녁처럼 겹치는 두 고리 파동을 쏴. 바람길을 열면 공격 후 오래 멈춰.",area:"kids"},
 last:{n:"담·췌관 합류점 수문장",kind:"final",hp:384,hit:28,speed:57,range:70,wind:.69,xp:280,gold:70,col:"#dfa5bf",size:26,concept:"담즙·췌액·혈류",hint:"보호막 색과 같은 판을 밟아. 파랑은 문맥 혈류, 초록은 담즙, 황색은 중탄산이 든 췌액이야.",area:"pan"}
};
const tile={forest:{floor:"#1d3028",road:"#494232",wall:"#111f1b",grass:"#38513a",wet:"#122b32",accent:"#b4d271",fog:"#0d1917"},hub:{floor:"#253a32",road:"#514a3a",wall:"#142720",grass:"#466044",wet:"#1b4144",accent:"#dac18b",fog:"#172824"},crypt:{floor:"#302932",road:"#453744",wall:"#201c2a",grass:"#78505c",wet:"#271e2e",accent:"#db9983",fog:"#211822"},bile:{floor:"#323423",road:"#525039",wall:"#25291e",grass:"#70724a",wet:"#243c2c",accent:"#d9cc77",fog:"#262b1a"},vein:{floor:"#262638",road:"#45415a",wall:"#1c1a2c",grass:"#656789",wet:"#222c48",accent:"#b5a8e6",fog:"#171628"},peds:{floor:"#263b3d",road:"#3c5451",wall:"#172c33",grass:"#547974",wet:"#17353e",accent:"#9adbd1",fog:"#15282d"},final:{floor:"#302234",road:"#50384b",wall:"#23192b",grass:"#80546f",wet:"#30203d",accent:"#ef98b1",fog:"#231322"}};
const G=(x,y,msg)=>({x,y,msg});
const I=(id,kind,x,y,a={})=>({id,kind,x,y,...a});
const E=(type,x,y,loot)=>({type,x,y,loot});
const X=(name,x,y,to,at,need)=>({name,x,y,to,at,need});
const rooms={
 camp:{n:"회목 초소",theme:"hub",w:47,h:33,start:[12,16],camp:[10,16],road:[[4,16,40,4],[22,6,4,22]],pools:[[5,5,10,5],[34,22,7,6]],blocks:[[18,6,4,4],[27,18,4,4],[8,24,7,3]],
  exits:[X("동문 · 낙엽길",44,17,"wild",[4,16]),X("아래문 · 검은 합류점",24,30,"end",[5,15],"three")],
  props:[I("lore-camp","lore",15,19,{title:"순찰대의 장부",body:"세 물길을 회복하라. 겉은 멀쩡한데 벽을 꿰뚫는 흔적, 저장고와 본관의 다른 막힘, 그리고 간 앞에서 바뀌는 혈류를 되짚을 것."}),I("vera","npc",12,13,{title:"초소장 베라",body:"낙엽길 끝에서 갈림길이 셋으로 나뉘어. 북쪽 지하도, 동쪽 수문, 남쪽 탑. 하나씩 다녀와도 돼. 회목불에서 쉬면 상처와 물약은 돌아오지만 쓰러뜨린 일반 적도 다시 일어나."}),I("smith","shop",21,13,{title:"대장장이 모라"}),I("pack","chest",16,12,{loot:"herb",title:"낡은 보급함"}),I("camp-smith","lore",23,12,{title:"대장장이의 메모",body:"방패를 든 자는 정면의 가벼운 공격을 튕겨 낸다. 오래 힘을 모아 강공격을 쓰거나 회피로 옆을 돌아라. 적이 붉게 빛나면 욕심내지 말고 먼저 빠져."})],
  enemies:[],marks:[[10,15,"bonfire"],[12,12,"tent"],[20,12,"forge"],[23,11,"banner"],[42,17,"arch"]]},
 wild:{n:"낙엽 삼거리",theme:"forest",w:66,h:35,camp:[8,16],road:[[3,14,59,5],[28,5,5,28],[49,9,4,17],[10,20,10,7],[36,8,9,5],[57,18,3,12]],pools:[[11,5,10,7],[36,23,9,7],[53,23,9,8]],blocks:[[15,22,4,4],[23,8,3,5],[37,20,3,3],[55,7,4,4],[45,25,4,5],[50,4,3,2]],
 exits:[X("회목 초소",2,16,"camp",[42,17]),X("북쪽 · 장벽 지하도",30,2,"gut",[4,16]),X("동쪽 · 황동 수문",63,16,"bile",[4,16]),X("남쪽 · 문맥의 탑",30,32,"vein",[4,16]),X("숨은 수로 · 겹창 골짜기",57,27,"kids",[4,15])],
 props:[I("trail","lore",11,15,{title:"부러진 표지판",body:"정면 공격은 보이는 적만 맞는다. 적 근처에서 방향을 조금만 맞추고 공격해. 적이 비껴나간다면 공격 전에 원하는 방향으로 한 걸음."}),I("fang-cache","chest",41,10,{loot:"fang",title:"순찰자의 유품"}),I("h-cache","chest",17,25,{loot:"hide",title:"젖은 가죽 꾸러미"}),I("wild-spring","herb",22,16,{loot:"herb",title:"은잎 풀"}),I("trail-hidden","lore",54,16,{title:"물이 마른 비밀 수로",body:"길 저편의 낮은 돌을 지나 남쪽으로 내려가 봐. 인장은 없지만, 돌아온 순찰자의 장부에 공간이 겹친 계곡 이야기가 남아 있다."})],
 enemies:[E("rat",16,16),E("rat",21,18),E("thistle",25,15),E("spore",31,10),E("hollow",35,16),E("rat",43,17),E("thistle",49,15),E("spore",45,9),E("hound",30,25),E("hollow",57,16),E("rat",31,6)],
 marks:[[8,15,"bonfire"],[29,15,"sign"],[42,10,"ruin"],[14,25,"wreck"],[30,4,"arch"],[60,16,"arch"],[30,29,"arch"]]},
 gut:{n:"장벽 지하도",theme:"crypt",w:59,h:34,camp:[7,16],road:[[3,14,53,5],[19,7,4,20],[30,8,5,19],[39,10,16,14],[10,8,11,5]],pools:[[9,21,8,6],[33,23,7,6]],blocks:[[22,19,8,4],[24,7,5,6],[35,8,4,6],[41,23,9,4],[46,8,5,3],[12,12,4,2]],
 exits:[X("낙엽 삼거리",2,16,"wild",[30,4])],
 props:[I("gut-lore","lore",15,11,{title:"벽에 남은 두 발자국",body:"연속해서 표면을 훑은 흔적과, 정상 구간을 건너뛰고 벽 전체를 파고든 흔적이 달랐다. 전자는 전형적인 궤양성 대장염, 후자는 크론병의 그림과 닮았다. 샛길은 깊게 파고든 곳에서 시작한다.",ref:"crohn"}),I("gut-lever","lever",29,16,{group:"gut",title:"장벽 샛길의 빗장",body:"벽을 관통한 샛길을 쓴다. 샛길지기의 측면 환기구가 열렸다. 쓰러질 듯 멈추는 순간을 노려."}),I("gut-chest","chest",32,10,{loot:"iron",title:"지하도 무기함"}),I("gut-herb","herb",20,25,{loot:"herb",title:"돌 틈의 약초"})],
 enemies:[E("rat",13,17),E("hollow",20,15),E("shield",26,16),E("spore",19,23),E("hollow",34,19),E("cut",48,16,"sig-gut")],
 marks:[[7,15,"bonfire"],[18,15,"pillar"],[27,14,"pillar"],[26,18,"pillar"],[40,12,"pillar"],[55,20,"altar"],[44,11,"banner"]]},
 bile:{n:"황동 수문",theme:"bile",w:62,h:35,camp:[7,16],road:[[3,14,55,5],[18,9,4,17],[26,8,4,19],[37,8,20,16]],pools:[[9,5,10,7],[14,22,6,7],[30,4,5,7],[28,21,12,6],[43,25,10,5]],blocks:[[21,10,5,4],[30,17,5,3],[42,9,3,4],[49,23,7,1]],
 exits:[X("낙엽 삼거리",2,16,"wild",[60,16])],
 props:[I("bile-lore","lore",16,13,{title:"수문공의 메모",body:"담낭은 저장고, 담낭관은 저장고 가지, 총담관은 장으로 나가는 본관. 저장고 가지만 막혀도 본관이 열려 있으면 간에서 장으로 담즙이 내려간다.",ref:"gall"}),I("bile-wrong","leverbad",21,24,{title:"담낭관 밸브",body:"저장고 가지가 열렸다. 하지만 본관 압력은 그대로다. 두 배관은 막힌 위치에 따라 결과가 다르다."}),I("bile-lever","lever",30,14,{group:"bile",title:"총담관 본관 밸브",body:"총담관의 막힘을 빼냈다. 더는 보스 몸에 황동 보호막이 생기지 않는다. 췌관도 만나는 끝부분의 막힘은 두 흐름에 함께 영향을 줄 수 있다.",ref:"gall"}),I("bile-chest","chest",26,9,{loot:"reach",title:"수문 창고"}),I("bile-pan","lore",42,20,{title:"두 번째 배관",body:"췌액의 중탄산은 십이지장으로 온 산을 중화한다. 산에 반응하는 세크레틴은 췌관세포에, 지방·단백질 소화산물에 반응하는 CCK는 효소를 내는 선방세포와 담낭 수축에 연결된다."})],
 enemies:[E("wisp",14,16),E("rat",19,19),E("thistle",24,17),E("wisp",28,11),E("shield",36,15),E("wisp",40,18),E("sluice",50,15,"sig-bile")],
 marks:[[7,15,"bonfire"],[19,14,"pillar"],[28,13,"sign"],[39,11,"pillar"],[55,12,"altar"],[48,9,"pillar"]]},
 vein:{n:"문맥의 탑",theme:"vein",w:62,h:35,camp:[7,16],road:[[3,14,55,5],[17,9,5,17],[25,10,15,5],[35,9,4,18],[41,9,17,14]],pools:[[11,5,10,6],[23,20,10,9],[39,22,8,7],[42,5,9,4]],blocks:[[20,17,5,3],[26,6,7,4],[30,16,4,4],[44,18,3,5],[50,25,5,3]],
 exits:[X("낙엽 삼거리",2,16,"wild",[30,29])],
 props:[I("vein-lore","lore",15,13,{title:"간 앞의 길",body:"장에서 나온 혈액은 문맥으로 간에 들어오고, 굴모세혈관과 중심정맥을 거쳐 간정맥·하대정맥으로 나간다. 간경변에서는 간 내부 저항이 높아져 들어오는 쪽 문맥의 압력이 오른다.",ref:"portal"}),I("vein-lever","lever",36,15,{group:"vein",title:"문맥–간정맥 우회 수문",body:"들어오는 문맥과 나가는 간정맥 사이에 우회로를 열었다. 보스 방의 압력 파동이 줄어든다. 실제 TIPS는 문맥압을 낮출 수 있지만 간성뇌증 위험이 커질 수 있다.",ref:"tips"}),I("vein-chest","chest",34,11,{loot:"maul",title:"압력지기의 장비함"}),I("vein-ct","lore",36,23,{title:"서로 다른 시각의 등불",body:"같은 간 결절도 촬영 시기에 따라 주변 간보다 밝다가 상대적으로 어두워질 수 있다. 동맥기 과조영과 이후의 씻김은 간세포암을 시사하지만 크기와 위험군, 영상 기준을 함께 본다.",ref:"hcc"})],
 enemies:[E("hollow",13,16),E("spore",19,13),E("shield",27,12),E("hound",35,18),E("wisp",36,22),E("pressure",50,15,"sig-vein")],
 marks:[[7,15,"bonfire"],[18,12,"pillar"],[35,12,"sign"],[45,10,"pillar"],[54,9,"altar"],[53,21,"banner"]]},
 kids:{n:"겹창 골짜기",theme:"peds",w:51,h:32,camp:[7,15],road:[[3,13,45,6],[16,8,4,17],[31,8,17,16],[20,19,13,4]],pools:[[9,6,5,5],[22,6,9,5],[10,22,6,6],[32,25,11,4]],blocks:[[20,13,4,3],[27,15,3,4],[36,8,3,5],[42,22,3,4]],
 exits:[X("낙엽 삼거리",2,15,"wild",[57,25])],
 props:[I("kids-note","lore",13,15,{title:"접힌 망원경의 그림",body:"장이 망원경처럼 바로 다음 장 속으로 들어가면 장중첩이다. 초음파 횡단면에 겹친 장벽이 과녁처럼 보일 수 있다. 발작적인 통증과 그 사이의 잠깐 멀쩡해 보이는 순간을 같이 보라.",ref:"telesc"}),I("kids-lever","lever",29,20,{group:"kids",title:"거꾸로 미는 바람길",body:"말려 들어간 장의 반대쪽에서 밀어 펴는 공기 관장의 원리를 본뜬 수문. 골짜기의 포식자가 파동을 일으키고 난 뒤 더 오래 멈춘다. 실제로는 쇼크·복막염·천공 등에서는 관장 정복을 그대로 시행하지 않는다.",ref:"telesc"}),I("kids-extra","lore",17,22,{title:"빛이 사라진 장부",body:"몇 주 된 영아의 황달이 계속되고 변이 회백색이라면 담즙 색소가 장에 못 가는 담즙정체를 의심한다. 담도폐쇄증에서는 조기 평가가 중요하다.",ref:"atresia"})],
 enemies:[E("rat",15,16),E("thistle",24,16),E("wisp",29,11),E("hollo",41,15,"sealbone")],
 marks:[[7,14,"bonfire"],[13,14,"sign"],[26,12,"arch"],[30,20,"ruin"],[36,9,"pillar"],[45,13,"altar"]]},
 end:{n:"검은 합류점",theme:"final",w:49,h:31,camp:[7,15],road:[[3,13,39,5],[20,8,23,15]],pools:[[12,5,7,5],[13,21,7,6],[30,25,9,3]],blocks:[[11,10,4,3],[11,18,4,3],[25,20,3,3],[25,8,3,3],[39,8,4,3],[39,20,4,3]],
 exits:[X("회목 초소",2,15,"camp",[24,27])],
 props:[I("end-lore","lore",18,15,{title:"갈라지는 세 물길",body:"핏길, 담즙길, 췌액길은 서로 다르다. 파란 신호는 정맥의 우회, 녹색은 담즙 배출, 황색은 췌액이 장을 만나 산을 중화하는 흐름. 합류점의 갑옷이 켜질 때 같은 색 판을 밟으면 방어를 풀 수 있다."}),I("end-p","pad",25,11,{group:"blue",title:"파란 핏길 판"}),I("end-b","pad",36,10,{group:"green",title:"녹색 담즙길 판"}),I("end-pan","pad",30,21,{group:"amber",title:"황색 췌액길 판"}),I("final-door","ending",43,15,{title:"새벽으로 이어지는 문"})],
 enemies:[E("hound",16,15),E("last",33,15,"light")],
 marks:[[7,14,"bonfire"],[25,8,"pillar"],[25,21,"pillar"],[41,8,"banner"],[41,21,"banner"],[43,15,"altar"]]}
};
const sources={telesc:["Royal Children’s Hospital · 장중첩증","https://www.rch.org.au/clinicalguide/guideline_index/intussusception/"],atresia:["NIDDK · 담도폐쇄증","https://www.niddk.nih.gov/health-information/liver-disease/biliary-atresia/symptoms-causes"],crohn:["NIDDK · 크론병","https://www.niddk.nih.gov/health-information/digestive-diseases/crohns-disease/definition-facts"],gall:["NIDDK · 담석과 담도","https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/definition-facts"],portal:["AASLD · 간경변과 문맥압","https://www.aasld.org/liver-fellow-network/core-series/back-basics/back-basics-outpatient-management-cirrhosis"],tips:["AASLD · TIPS","https://www.aasld.org/liver-fellow-network/core-series/clinical-pearls/tipsing-scales-against-portal-hypertension"],hcc:["AASLD · 간세포암","https://www.aasld.org/hepatocellular-carcinoma-clinical-practice-toolkit"]};
return {rooms,foes,weapons,armor,tile,sources};
})();
