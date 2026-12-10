import test from 'node:test';
import assert from 'node:assert/strict';
import {CURRICULUM,DIFFICULTIES} from '../shared/curriculum.js';
import {R,answersEqual} from '../shared/math.js';
import {generateQuestion,generateSet,gradeAnswer,distributePoints,apportion} from '../shared/engine.js';

test('all 24 curriculum units generate reproducible, gradable questions',()=>{
 assert.equal(CURRICULUM.length,24);
 for(const u of CURRICULUM)for(let i=0;i<60;i++){
  const settings={unitId:u.id,seed:`${u.id}-${i}`,difficulty:DIFFICULTIES[i%4],form:i%3===0?'객관식':i%3===1?'주관식':'서술형',kind:['계산','문장제','도형'][i%3]};
  const q=generateQuestion(settings);
  assert.deepEqual(q,generateQuestion(settings));
  assert.equal(gradeAnswer(q,q.answer),true,`${u.id}: ${q.prompt}`);
  assert.equal(gradeAnswer(q,'-999999'),false);
  assert.ok(q.steps.length>=2);
  if(q.form==='객관식'){assert.equal(q.choices.length,4);assert.ok(q.choices.some(x=>answersEqual(x,q.answer)))}
 }
});
test('exact rational arithmetic and decimal comparison',()=>{
 assert.equal(R(1,3).add(R(1,6)).toString(),'1/2');
 assert.equal(R(2,3).div(R(4,5)).toString(),'5/6');
 assert.equal(answersEqual('0.5','1/2'),true);
 assert.equal(answersEqual('0.1','1/3'),false);
});
test('exam ratios, unique questions, and exact 100-point distribution',()=>{
 const qs=generateSet({units:CURRICULUM.map(x=>x.id),count:25,seed:'repeat-me',difficultyWeights:{기초:20,보통:40,심화:32,최상위:8},formWeights:{객관식:40,주관식:40,서술형:20},kinds:['계산','문장제','도형']});
 assert.equal(qs.length,25);assert.equal(new Set(qs.map(x=>x.prompt)).size,25);
 assert.equal(qs.filter(x=>x.form==='서술형').length,5);
 assert.equal(qs.filter(x=>x.difficulty==='기초').length,5);
 assert.equal(qs.filter(x=>x.difficulty==='최상위').length,2);
 assert.deepEqual(qs,generateSet({units:CURRICULUM.map(x=>x.id),count:25,seed:'repeat-me',difficultyWeights:{기초:20,보통:40,심화:32,최상위:8},formWeights:{객관식:40,주관식:40,서술형:20},kinds:['계산','문장제','도형']}));
 for(const n of [10,20,25,30,50])assert.equal(distributePoints(n).reduce((a,b)=>a+b,0),100);
 assert.deepEqual(apportion({a:50,b:30,c:20},10).sort(),['a','a','a','a','a','b','b','b','c','c']);
 assert.throws(()=>distributePoints(3,[30,30,30]));
});
