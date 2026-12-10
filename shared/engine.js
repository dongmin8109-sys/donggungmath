import {CURRICULUM,DIFFICULTIES,FORMS,KINDS} from './curriculum.js';
import {R,gcd,answersEqual} from './math.js';

export function hashSeed(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function random(seed){let a=hashSeed(seed);return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296}}
const integer=(rng,min,max)=>min+Math.floor(rng()*(max-min+1));
const choose=(rng,items)=>items[integer(rng,0,items.length-1)];
const tex=(n,d)=>`[[${n}/${d}]]`;
const fmt=(x)=>String(x);
const rect=(w,h,labels=true)=>`<svg viewBox="0 0 220 130" aria-label="가로 ${w}, 세로 ${h}인 직사각형"><rect x="30" y="15" width="160" height="95" fill="#eef3ff" stroke="#344d91" stroke-width="2"/>${labels?`<text x="110" y="125" text-anchor="middle">${w} cm</text><text x="200" y="65">${h} cm</text>`:''}</svg>`;
const circle=(r)=>`<svg viewBox="0 0 180 140" aria-label="반지름 ${r} cm인 원"><circle cx="90" cy="65" r="51" fill="#eef3ff" stroke="#344d91" stroke-width="2"/><line x1="90" y1="65" x2="141" y2="65" stroke="#344d91" stroke-width="2"/><text x="105" y="56">${r} cm</text><circle cx="90" cy="65" r="3" fill="#344d91"/></svg>`;
const bars=(items)=>`<svg viewBox="0 0 240 160" aria-label="막대그래프">${items.map((v,i)=>`<rect x="${27+i*52}" y="${135-v*8}" width="30" height="${v*8}" fill="${['#4976d4','#7565c8','#38a5a3','#b17dd0'][i]}"/><text x="${42+i*52}" y="151" text-anchor="middle">${['가','나','다','라'][i]}</text>`).join('')}<line x1="15" y1="135" x2="225" y2="135" stroke="#333"/></svg>`;
const cubeNet=()=>`<svg viewBox="0 0 240 155" aria-label="정육면체 전개도"><g fill="#eef3ff" stroke="#344d91" stroke-width="2"><path d="M20 55h40v40H20zM60 55h40v40H60zM100 55h40v40h-40zM140 55h40v40h-40zM60 15h40v40H60zM60 95h40v40H60z"/></g></svg>`;

function raw(unit,rng,difficulty,kind){
 const level=DIFFICULTIES.indexOf(difficulty), boost=1+level;
 const n=(a,b)=>integer(rng,a,b+level*2);
 const word=kind==='문장제';
 let a,b,c,d,answer,prompt,steps,hint,svg='',key='';
 const make=(p,x,s,h)=>({prompt:p,answer:fmt(x),steps:s,hint:h,svg,key});
 switch(unit){
 case '5-1-1':
  a=n(10,30);b=n(2,8);c=n(2,7);answer=a+b*c;key='mixed-add-mul';
  return make(word?`사탕이 ${a}개 있고 ${b}개씩 든 봉지 ${c}개를 더 샀습니다. 모두 몇 개인가요?`:`${a} + ${b} × ${c} = ?`,answer,[`곱셈을 먼저 계산합니다: ${b} × ${c} = ${b*c}`,`${a} + ${b*c} = ${answer}`],'곱셈을 덧셈보다 먼저 계산해요.');
 case '5-1-2':
  a=n(3,8);b=n(2,7);answer=a*b;key='lcm';
  return make(word?`빨간 불은 ${a}분마다, 파란 불은 ${b}분마다 켜집니다. 지금 함께 켜졌다면 다시 함께 켜질 때까지 몇 분인가요?`:`${a}와 ${b}의 최소공배수를 구하세요.`,Number(BigInt(a*b)/gcd(a,b)),[`두 수의 곱 ${a*b}를 최대공약수 ${gcd(a,b)}로 나눕니다.`,`최소공배수는 ${Number(BigInt(a*b)/gcd(a,b))}입니다.`],'두 수가 함께 나누어떨어지는 가장 작은 수를 찾아요.');
 case '5-1-3':
  a=n(2,7);b=n(1,6);c=n(2,9);answer=a*c+b;key='correspondence';
  return make(`입력값에 ${a}를 곱하고 ${b}를 더하는 규칙입니다. 입력값이 ${c}일 때 출력값은?`,answer,[`${c} × ${a} = ${a*c}`,`${a*c} + ${b} = ${answer}`],'규칙을 식으로 써 보세요.');
 case '5-1-4':
  a=n(1,5);b=n(a+2,9);c=n(2,5);answer=R(a,b).toString();key='reduce';
  return make(`${tex(a*c,b*c)}을 기약분수로 나타내세요.`,answer,[`분자와 분모를 공약수 ${c}로 나눕니다.`,`약분하면 ${answer}입니다.`],'분자와 분모를 같은 수로 나누어 보세요.');
 case '5-1-5':
  a=n(1,4);b=n(a+2,8);c=n(1,4);d=n(c+2,9);answer=R(a,b).add(R(c,d)).toString();key='fraction-add';
  return make(word?`리본 ${tex(a,b)} m와 ${tex(c,d)} m를 이어 붙였습니다. 모두 몇 m인가요?`:`${tex(a,b)} + ${tex(c,d)} = ?`,answer,[`분모를 ${b*d}로 통분하면 ${tex(a*d,b*d)} + ${tex(c*b,b*d)}입니다.`,`더한 뒤 약분하면 ${answer}입니다.`],'분모를 같게 만든 뒤 분자를 더해요.');
 case '5-1-6':
  a=n(4,13);b=n(3,10);answer=a*b;key='rectangle-area';svg=rect(a,b);
  return make(`그림의 직사각형의 넓이는 몇 cm²인가요?`,answer,[`직사각형 넓이 = 가로 × 세로`,`따라서 ${a} × ${b} = ${answer} cm²입니다.`],'가로와 세로를 곱해요.');
 case '5-2-1':
  a=n(12,90)*10+n(1,9);answer=Math.round(a/10)*10;key='round-ten';
  return make(`${a}를 십의 자리까지 반올림한 수는?`,answer,[`일의 자리 숫자 ${a%10}을 확인합니다.`,`${a%10>=5?'올림':'버림'}하여 ${answer}입니다.`],'일의 자리 숫자가 5 이상인지 확인해요.');
 case '5-2-2':
  a=n(1,5);b=n(a+2,9);c=n(1,5);d=n(c+2,9);answer=R(a,b).mul(R(c,d)).toString();key='fraction-mul';
  return make(word?`끈 ${tex(a,b)} m의 ${tex(c,d)}만큼은 몇 m인가요?`:`${tex(a,b)} × ${tex(c,d)} = ?`,answer,[`분자끼리, 분모끼리 곱합니다: ${tex(a*c,b*d)}`,`약분하면 ${answer}입니다.`],'분자는 분자끼리, 분모는 분모끼리 곱해요.');
 case '5-2-3':
  a=choose(rng,[2,4]);answer=a;key='symmetry';svg=a===2?rect(8,5,false):`<svg viewBox="0 0 160 130" aria-label="정사각형"><rect x="35" y="15" width="100" height="100" fill="#eef3ff" stroke="#344d91" stroke-width="2"/></svg>`;
  return make(`그림처럼 생긴 ${a===2?'직사각형':'정사각형'}의 대칭축은 몇 개인가요?`,answer,[`${a===2?'가로와 세로 방향':'가로, 세로, 두 대각선 방향'}으로 접으면 겹칩니다.`,`대칭축은 ${answer}개입니다.`],'접었을 때 완전히 겹치는 선을 세어요.');
 case '5-2-4':
  a=n(12,49);b=n(11,38);answer=R(a*b,100).toString();key='decimal-mul';
  return make(word?`가로 ${(a/10).toFixed(1)} m, 세로 ${(b/10).toFixed(1)} m인 직사각형의 넓이는 몇 m²인가요?`:`${(a/10).toFixed(1)} × ${(b/10).toFixed(1)} = ?`,answer,[`정수처럼 ${a} × ${b} = ${a*b}를 계산합니다.`,`소수 두 자리만큼 왼쪽으로 옮기면 ${a*b/100}입니다.`],'소수점을 잠시 빼고 곱한 뒤 다시 찍어요.');
 case '5-2-5':
  a=n(3,9);b=n(2,8);c=n(2,7);answer=4*(a+b+c);key='cuboid-edges';svg=cubeNet();
  return make(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 모든 모서리 길이의 합은 몇 cm인가요?`,answer,[`가로, 세로, 높이 모서리는 각각 4개입니다.`,`4 × (${a}+${b}+${c}) = ${answer} cm입니다.`],'같은 길이의 모서리가 각각 4개씩 있어요.');
 case '5-2-6':
  a=n(5,15);b=n(5,15);c=n(5,15);d=n(5,15);answer=R(a+b+c+d,4).toString();key='average';
  return make(`네 번의 점수가 ${a}, ${b}, ${c}, ${d}점입니다. 평균은 몇 점인가요?`,answer,[`점수의 합은 ${a+b+c+d}점입니다.`,`${a+b+c+d} ÷ 4 = ${answer}점입니다.`],'전체 합을 자료의 개수로 나눠요.');
 case '6-1-1':
  a=n(2,7);b=n(a+2,10);c=n(2,6);answer=R(a,b).div(R(c)).toString();key='fraction-div-natural';
  return make(word?`${tex(a,b)} L의 물을 ${c}명에게 똑같이 나누면 한 명당 몇 L인가요?`:`${tex(a,b)} ÷ ${c} = ?`,answer,[`자연수로 나누기는 그 역수를 곱하기입니다.`,` ${tex(a,b)} × ${tex(1,c)} = ${answer}`],'나누는 수의 역수를 곱해요.');
 case '6-1-2':
  a=n(3,8);answer=3*a;key='prism-edges';
  return make(`${a}각기둥의 모서리는 모두 몇 개인가요?`,answer,[`위아래 밑면에 각각 ${a}개, 옆으로 ${a}개 있습니다.`,`모두 3 × ${a} = ${answer}개입니다.`],'각기둥의 모서리 수는 밑면 변의 수의 3배예요.');
 case '6-1-3':
  b=n(2,8);c=n(2,12);a=b*c;answer=R(a,10*b).toString();key='decimal-div-natural';
  return make(word?`${(a/10).toFixed(1)} L를 ${b}개 병에 똑같이 담으면 한 병에 몇 L인가요?`:`${(a/10).toFixed(1)} ÷ ${b} = ?`,answer,[`${a} ÷ ${b} = ${c}를 먼저 계산합니다.`,`원래 소수 한 자리이므로 ${c/10}입니다.`],'자연수처럼 계산하고 소수점을 맞춰요.');
 case '6-1-4':
  a=n(2,8);b=n(a+2,13);answer=R(a*100,b).toString();key='percentage';
  return make(`전체 ${b}명 중 ${a}명이 참가했습니다. 참가율은 몇 %인가요?`,answer,[`비율은 ${tex(a,b)}입니다.`,`100을 곱하면 ${answer}%입니다.`],'부분 ÷ 전체 × 100으로 계산해요.');
 case '6-1-5':
  a=n(3,8);b=n(3,8);c=n(3,8);d=n(3,8);answer=a+b+c+d;key='bar-chart';svg=bars([a,b,c,d]);
  return make(`막대그래프에서 가, 나, 다, 라의 자료 수를 모두 더하면 몇 개인가요? (가 ${a}, 나 ${b}, 다 ${c}, 라 ${d})`,answer,[`네 막대의 높이를 각각 읽습니다.`,`${a}+${b}+${c}+${d}=${answer}개입니다.`],'막대 높이를 모두 더해요.');
 case '6-1-6':
  a=n(3,9);b=n(3,8);c=n(2,7);answer=a*b*c;key='cuboid-volume';
  return make(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 부피는 몇 cm³인가요?`,answer,[`부피 = 가로 × 세로 × 높이`,` ${a} × ${b} × ${c} = ${answer} cm³입니다.`],'세 길이를 모두 곱해요.');
 case '6-2-1':
  a=n(2,7);b=n(a+2,10);c=n(2,7);d=n(c+2,10);answer=R(a,b).div(R(c,d)).toString();key='fraction-div-fraction';
  return make(word?`${tex(a,b)} L씩 있는 주스가 있습니다. 한 컵에 ${tex(c,d)} L를 담으면 몇 컵 분량인가요?`:`${tex(a,b)} ÷ ${tex(c,d)} = ?`,answer,[`나누는 분수의 분자와 분모를 바꿉니다.`,`${tex(a,b)} × ${tex(d,c)} = ${answer}입니다.`],'뒤 분수를 뒤집어 곱해요.');
 case '6-2-2':
  a=n(2,5);b=n(2,5);c=n(1,4);answer=a*b*c;key='stacked-cubes';
  return make(`가로 ${a}개, 세로 ${b}개로 쌓기나무를 한 층 만들고 같은 모양을 ${c}층 쌓았습니다. 쌓기나무는 모두 몇 개인가요?`,answer,[`한 층에 ${a*b}개입니다.`,`${a*b} × ${c} = ${answer}개입니다.`],'한 층의 개수를 구한 뒤 층수를 곱해요.');
 case '6-2-3':
  b=n(2,8);c=n(2,15);a=b*c;answer=R(a,10*b).toString();key='decimal-div-decimal';
  return make(word?`${(a/10).toFixed(1)} m의 끈을 ${(b/10).toFixed(1)} m씩 자르면 몇 조각인가요?`:`${(a/10).toFixed(1)} ÷ ${(b/10).toFixed(1)} = ?`,c,[`나누는 수와 나누어지는 수에 모두 10을 곱합니다.`,`${a} ÷ ${b} = ${c}입니다.`],'두 수의 소수점을 같은 칸만큼 오른쪽으로 옮겨요.');
 case '6-2-4':
  a=n(2,7);b=n(2,8);c=n(2,7);answer=b*c;key='proportion';
  return make(`${a} : ${b} = ${a*c} : □ 일 때 □에 들어갈 수는?`,answer,[`비의 앞 항을 ${c}배 했습니다.`,`뒤 항도 ${c}배 하므로 ${b} × ${c} = ${answer}입니다.`],'두 항에 같은 수를 곱해요.');
 case '6-2-5':
  a=n(2,9);answer=R(314*a*a,100).toString();key='circle-area';svg=circle(a);
  return make(`원주율을 3.14로 할 때, 그림의 원의 넓이는 몇 cm²인가요?`,answer,[`원의 넓이 = 반지름 × 반지름 × 원주율`,` ${a} × ${a} × 3.14 = ${a*a*3.14} cm²입니다.`],'반지름을 두 번 곱해요.');
 case '6-2-6':
  a=n(2,9);answer=R(628*a,100).toString();key='cylinder-circumference';svg=circle(a);
  return make(`밑면의 반지름이 ${a} cm인 원기둥의 밑면 둘레는 몇 cm인가요? (원주율 3.14)`,answer,[`밑면은 원입니다.`,`원주 = 2 × ${a} × 3.14 = ${2*a*3.14} cm입니다.`],'원기둥 밑면의 둘레는 원의 둘레예요.');
 default:throw Error(`지원하지 않는 단원: ${unit}`);
 }
}

function optionsFor(answer,rng){
 const value=Number(answer.includes('/')?Number(answer.split('/')[0])/Number(answer.split('/')[1]):answer);
 const candidates=[answer];
 for(let i=1;candidates.length<4&&i<50;i++){
  const delta=choose(rng,[-1,1])*Math.ceil(i/2)*(Number.isInteger(value)?1:0.1);
  const candidate=Number((value+delta).toFixed(3));
  if(candidate>=0&&!candidates.some(x=>answersEqual(x,candidate)))candidates.push(String(candidate));
 }
 return candidates.sort(()=>rng()-.5);
}

export function generateQuestion({unitId,seed,difficulty='보통',form='주관식',kind='계산'}={}){
 if(!CURRICULUM.some(u=>u.id===unitId))throw Error('올바르지 않은 단원');
 if(!DIFFICULTIES.includes(difficulty)||!FORMS.includes(form)||!KINDS.includes(kind))throw Error('올바르지 않은 출제 설정');
 const rng=random(seed);const base=raw(unitId,rng,difficulty,kind);
 const question={id:`q-${hashSeed(`${unitId}:${seed}:${difficulty}:${form}:${kind}`).toString(36)}`,unitId,seed:String(seed),difficulty,form,kind,...base,choices:form==='객관식'?optionsFor(base.answer,rng):[]};
 validateQuestion(question);return question;
}
export function validateQuestion(q){
 if(!q.prompt||!q.answer||!q.hint||!Array.isArray(q.steps)||q.steps.length<2)throw Error('문제 구성 오류');
 if(q.form==='객관식'&&(q.choices.length!==4||!q.choices.some(c=>answersEqual(c,q.answer))||new Set(q.choices).size!==4))throw Error('선택지 오류');
 if(!Number.isFinite(Number(q.answer.includes('/')?q.answer.split('/').reduce((a,b)=>a/Number(b)):q.answer)))throw Error('정답 오류');
 return true;
}
export function gradeAnswer(q,input){return answersEqual(input,q.answer)}
export function apportion(weights,count){
 const entries=Object.entries(weights||{}).filter(([,v])=>Number(v)>0);
 if(!entries.length)throw Error('출제 비율을 설정하세요');
 const sum=entries.reduce((s,[,v])=>s+Number(v),0);
 const parts=entries.map(([key,value])=>{const exact=count*Number(value)/sum;return {key,base:Math.floor(exact),fraction:exact%1}});
 let remaining=count-parts.reduce((s,x)=>s+x.base,0);
 parts.sort((a,b)=>b.fraction-a.fraction||a.key.localeCompare(b.key));
 for(const p of parts){if(!remaining)break;p.base++;remaining--}
 return parts.flatMap(p=>Array(p.base).fill(p.key));
}
export function generateSet({units,difficulties=['보통'],forms=['주관식'],kinds=['계산'],difficultyWeights,formWeights,count=10,seed=Date.now()}={}){
 const ids=units?.length?units:CURRICULUM.map(u=>u.id);if(!ids.length||count<1||count>100)throw Error('출제 범위 또는 문제 수 오류');
 const rng=random(seed),seen=new Set(),result=[];
 const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=integer(rng,0,i);[list[i],list[j]]=[list[j],list[i]]}return list};
 const difficultyPlan=difficultyWeights?shuffle(apportion(difficultyWeights,count)):null;
 const formPlan=formWeights?shuffle(apportion(formWeights,count)):null;
 for(let i=0;i<count;i++){
  let q,attempt=0;
  do { const s=`${seed}-${i}-${attempt++}`;q=generateQuestion({unitId:choose(rng,ids),seed:s,difficulty:difficultyPlan?.[i]||choose(rng,difficulties),form:formPlan?.[i]||choose(rng,forms),kind:choose(rng,kinds)});}
  while(seen.has(q.prompt)&&attempt<50);
  if(seen.has(q.prompt))throw Error('서로 다른 문제를 충분히 만들 수 없습니다');
  seen.add(q.prompt);result.push(q);
 }
 return result;
}
export const xpFor=d=>({기초:10,보통:20,심화:35,최상위:50}[d]||0);
export function distributePoints(count,custom){
 if(custom){if(custom.length!==count||custom.some(x=>!Number.isInteger(x)||x<0)||custom.reduce((a,b)=>a+b,0)!==100)throw Error('배점 합계는 100점이어야 합니다');return custom}
 const base=Math.floor(100/count),rem=100%count;return Array.from({length:count},(_,i)=>base+(i<rem?1:0));
}
