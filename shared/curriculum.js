/** 2022 개정 교육과정, 2026학년도 5·6학년 적용. 출판사마다 명칭/순서에는 차이가 있다. */
export const CURRICULUM = [
  {grade:5,semester:1,names:['자연수의 혼합 계산','약수와 배수','대응 관계','약분과 통분','분수의 덧셈과 뺄셈','다각형의 둘레와 넓이']},
  {grade:5,semester:2,names:['수의 범위와 올림, 버림, 반올림','분수의 곱셈','합동과 대칭','소수의 곱셈','직육면체와 정육면체','평균과 가능성']},
  {grade:6,semester:1,names:['분수의 나눗셈','각기둥과 각뿔','소수의 나눗셈','비와 비율','여러 가지 그래프','직육면체의 겉넓이와 부피']},
  {grade:6,semester:2,names:['분수의 나눗셈','공간과 입체','소수의 나눗셈','비례식과 비례배분','원의 둘레와 넓이','원기둥, 원뿔, 구']},
].flatMap(group=>group.names.map((name,i)=>({id:`${group.grade}-${group.semester}-${i+1}`,grade:group.grade,semester:group.semester,number:i+1,name})));

export const DIFFICULTIES=['기초','보통','심화','최상위'];
export const FORMS=['객관식','주관식','서술형'];
export const KINDS=['계산','문장제','도형'];
