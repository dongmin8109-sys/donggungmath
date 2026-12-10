import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import JSZip from 'jszip';
import {makeHwpx} from '../src/hwpx.js';
import {generateQuestion} from '../shared/engine.js';

test('HWPX export is a real package with XML question content',async()=>{
 const path=fileURLToPath(new URL('../public/assets/blank.hwpx',import.meta.url));const bytes=fs.readFileSync(path);const original=globalThis.fetch;
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)});
 try{
  const q=generateQuestion({unitId:'5-1-5',seed:'export-test',form:'객관식'});
  const blob=await makeHwpx({title:'동경매쓰 시험',student_name:'테스트',points:[100]},[q],'solutions');
  const result=Buffer.from(await blob.arrayBuffer());assert.equal(result.toString('ascii',0,2),'PK');
  const zip=await JSZip.loadAsync(result);assert.equal(await zip.file('mimetype').async('string'),'application/hwp+zip');
  const xml=await zip.file('Contents/section0.xml').async('string');assert.ok(xml.includes('동경매쓰 시험'));assert.ok(xml.includes('테스트'));assert.ok(xml.includes(q.answer));assert.ok(xml.endsWith('</hs:sec>'));
  assert.ok(zip.file('Contents/header.xml'));assert.ok(zip.file('Contents/content.hpf'));
 }finally{globalThis.fetch=original}
});
