// Topic-to-lecture links, based on the confirmed 2026 Soheup II timetable.
// An association with a lecture does not mean the lecturer authored the question.
"use strict";
const TDSchedule=(()=>{
 const lectures={
 motion:[1123,7,"김기우","하부 소화관의 운동"],
 ibd:[1124,1,"천재희 / 박수정","염증성 장질환"],
 infection:[1124,2,"박지혜","소화기계 감염질환"],
 crc:[1124,7,"민병소","하부 위장관 악성 종양의 외과적 접근"],
 ibds:[1124,8,"조민수","염증성 장질환에서의 외과적 접근"],
 ischemia:[1125,3,"한소정","허혈성 장질환, 게실 질환, 기타 장염"],
 toxic:[1126,1,"김범경","독성 간염, 전격성간염"],
 acute:[1126,2,"허혁","급성 복증 환자의 외과적 접근과 치료"],
 duct:[1126,5,"임진홍","간, 담도계의 구조"],
 fat:[1127,1,"김승업","알코올성과 비알코올성 지방간염"],
 rare:[1127,2,"이혜원","자가면역간염 및 희귀간질환"],
 hbv:[1130,1,"","바이러스성 간염 · 교수 표기 대조 필요"],
 bilirubin:[1130,2,"이정일","빌리루빈 대사 및 이상"],
 secretions:[1130,3,"김기우","담췌액의 분비"],
 hcc:[1130,4,"김도영","간종양과 육아종성 간질환"],
 portal:[1130,7,"박준용","문맥압 항진증과 합병증"],
 transplant:[1201,1,"김명수","간이식"],
 liverimg:[1201,2,"최진영","간질환의 영상진단"],
 bileimg:[1201,3,"최진영","담도계 질환의 영상진단"],
 pancreatitis:[1201,8,"조재희","급성 및 만성 췌장염"],
 patho:[1202,4,"정택","담도 및 췌장병리"],
 pancimg:[1202,6,"최진영","췌장 및 비장 질환의 영상진단"],
 cancerSurg:[1202,7,"김경식","담도계 악성 종양에서의 외과적 접근"],
 stone:[1203,1,"장성일","담석과 담낭 및 담관 감염"],
 bilemass:[1203,2,"박정엽","담도계 종양"],
 kids:[1203,4,"고홍","소아의 위장관질환"],
 infant:[1203,5,"고홍","소아의 간담도계질환"],
 kidSurg:[1204,2,"호인걸","소아 소화기 질환에서의 외과적 접근"],
 pancmass:[1204,5,"방승민","췌장 종양"]
 };
 const ordered=[
  "motion","motion","motion","ibd","ibd","ibd","ischemia","infection","acute","crc","crc","crc",
  "kids","kidSurg","kidSurg","secretions","duct","secretions","stone","stone","stone",
  "pancreatitis","pancreatitis","pancreatitis","pancimg","pancmass","patho","bileimg","bilemass","cancerSurg",
  "toxic","toxic","bilirubin","fat","fat","hbv","infant","rare","rare","portal","portal","portal","liverimg",
  "hcc","transplant","fat","portal","pancreatitis","ibds","crc","duct"
 ];
 const ko=new Intl.Collator("ko");
 function lecture(q){
  if(q.lecture){const {date,period,teacher,title}=q.lecture;return {date,period,teacher,title,when:Math.floor(date/100)+"/"+(date%100)+" "+period+"교시"};}
  const m=/^e(\d+)$/.exec(q.id),l=m&&lectures[ordered[Number(m[1])-1]];
  if(!l)return null;
  return {date:l[0],period:l[1],teacher:l[2],title:l[3],when:Math.floor(l[0]/100)+"/"+(l[0]%100)+" "+l[1]+"교시"};
 }
 function sort(questions,marks,mode){
  const time=(a,b)=>{
   const x=lecture(a),y=lecture(b);
   return (x?.date??9999)-(y?.date??9999)||(x?.period??99)-(y?.period??99)||ko.compare(a.title,b.title);
  };
  return [...questions].sort((a,b)=>{
   if(mode==="schedule")return time(a,b);
   if(mode==="teacher"){const x=lecture(a)?.teacher||"",y=lecture(b)?.teacher||"";return x&&y?ko.compare(x,y)||time(a,b):Number(!x)-Number(!y)||time(a,b);}
   return (marks[b.id].wrong??0)-(marks[a.id].wrong??0)||(marks[b.id].at??0)-(marks[a.id].at??0)||time(a,b);
  });
 }
 return {lecture,sort};
})();
