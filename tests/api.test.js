import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {generateQuestion} from '../shared/engine.js';

async function freePort(){return await new Promise(resolve=>{const server=net.createServer();server.listen(0,'127.0.0.1',()=>{const port=server.address().port;server.close(()=>resolve(port))})})}
test('auth, administrator protection, persistence, grading, exam and ranking APIs',async(t)=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'donggyeong-test-')),port=await freePort();const root=fileURLToPath(new URL('../',import.meta.url));
 const child=spawn(process.execPath,['server/index.js'],{cwd:root,env:{...process.env,DG_DATA_DIR:dir,PORT:String(port),NODE_ENV:'development'},stdio:['ignore','pipe','pipe']});let childOutput='';child.stdout.on('data',x=>childOutput+=x);child.stderr.on('data',x=>childOutput+=x);
 t.after(()=>{child.kill();fs.rmSync(dir,{recursive:true,force:true})});
 const base=`http://127.0.0.1:${port}/api`;
 let ready=false;for(let i=0;i<100;i++){try{const r=await fetch(base+'/setup/status');if(r.ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,50))}assert.ok(ready,childOutput||'서버가 시작되지 않았습니다.');
 const call=async(path,method='GET',body,token)=>{const r=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Cookie:token}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]}};
 const before=await call('/admin/students');assert.equal(before.status,401);
 const setup=await call('/setup','POST',{username:'관리자',pass:'strong-password',grade:5});assert.equal(setup.status,200);const admin=setup.cookie;
 const created=await call('/admin/students','POST',{username:'학생1',pass:'student-pass',grade:5},admin);assert.equal(created.status,200);
 const login=await call('/login','POST',{username:'학생1',pass:'student-pass'});assert.equal(login.status,200);const student=login.cookie;
 const forbidden=await call('/admin/students','GET',undefined,student);assert.equal(forbidden.status,403);
 const q=generateQuestion({unitId:'5-1-1',seed:'api-score',difficulty:'보통',form:'주관식',kind:'계산'});
 const score=await call('/attempts','POST',{question:q,answer:q.answer,elapsedMs:5000},student);assert.equal(score.data.correct,true);assert.equal(score.data.xp,20);
 const repeat=await call('/attempts','POST',{question:q,answer:q.answer,elapsedMs:5000},student);assert.equal(repeat.data.xp,0);
 const rankings=await call('/rankings?period=day&metric=xp','GET',undefined,student);assert.equal(rankings.data.rankings[0].xp,20);
 const createdExam=await call('/exams','POST',{units:['5-1-1','5-1-2'],count:10,minutes:30,difficultyWeights:{기초:50,보통:50},formWeights:{객관식:50,주관식:50},kinds:['계산'],title:'API 시험',seed:'api-exam'},student);assert.equal(createdExam.status,200);assert.equal(createdExam.data.exam.questions.length,10);assert.equal(createdExam.data.exam.questions[0].answer,undefined);assert.equal(createdExam.data.exam.questions[0].seed,undefined);
 const id=createdExam.data.exam.id;const started=await call(`/exams/${id}/start`,'POST',{},student);assert.ok(started.data.exam.ends_at);
 const answer=await call(`/exams/${id}/answer`,'POST',{index:0,answer:'123'},student);assert.equal(answer.status,200);
 const done=await call(`/exams/${id}/finish`,'POST',{},student);assert.ok(done.data.exam.finished_at);assert.equal(done.data.exam.questions.length,10);
 const backup=await call('/admin/backup','GET',undefined,admin);assert.equal(backup.status,200);assert.ok(backup.data.tables.attempts.length>=12);
});
