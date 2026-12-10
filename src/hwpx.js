import JSZip from 'jszip';

const escapeXml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const plain=s=>String(s).replace(/\[\[(\d+)\/(\d+)\]\]/g,'$1/$2');
const paragraph=(text,id)=>`<hp:p id="${id}" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0"><hp:t>${escapeXml(plain(text))}</hp:t></hp:run></hp:p>`;

/** Patches a real, minimal HWPX template while retaining its package references and paragraph styles. */
export async function makeHwpx(exam,questions,mode){
 const response=await fetch('/assets/blank.hwpx');if(!response.ok)throw Error('HWPX 템플릿을 불러오지 못했습니다.');
 const source=await JSZip.loadAsync(await response.arrayBuffer());
 const xml=await source.file('Contents/section0.xml').async('string');
 const title=mode==='questions'?exam.title:`${exam.title} · ${mode==='answers'?'정답지':'해설지'}`;
 const first=xml.replace(/<hp:t>[^<]*<\/hp:t>/,'<hp:t>'+escapeXml(title)+'</hp:t>');
 const paragraphs=[`이름: ${exam.student_name||'________________'}     학년: _______     날짜: _______     총점: 100점`,''];
 questions.forEach((q,i)=>{
  paragraphs.push(`${i+1}. ${plain(q.prompt)}  [${exam.points[i]}점]`);
  if(mode==='questions'){
   if(q.choices?.length)paragraphs.push(q.choices.map((c,j)=>`${j+1}) ${plain(c)}`).join('     '));
   paragraphs.push('풀이: ___________________________________________________________','');
  }else{
   paragraphs.push(`정답: ${plain(q.answer)}`);
   if(mode==='solutions')q.steps.forEach((s,j)=>paragraphs.push(`  ${j+1}) ${plain(s)}`));
   paragraphs.push('');
  }
 });
 const next=first.replace('</hs:sec>',paragraphs.map((p,i)=>paragraph(p,3121190100+i)).join('')+'</hs:sec>');
 const zip=new JSZip();zip.file('mimetype','application/hwp+zip',{compression:'STORE'});
 for(const name of Object.keys(source.files)){
  if(name==='mimetype'||source.files[name].dir)continue;
  zip.file(name,name==='Contents/section0.xml'?next:await source.files[name].async('uint8array'),{compression:'DEFLATE'});
 }
 return zip.generateAsync({type:'blob',compression:'DEFLATE'});
}
