/* 수업 만들기 */
const blank=()=>({id:null,title:'',area:'문학',date:iso(workday()),cls:[],ready:false,mats:[],task:{on:false,title:'',prompt:'',rubric:[]},quiz:[]});
function lessons(){
 if(S.edit)return builder();
 return`<div class="head"><h1>수업 만들기</h1><button class="btn main" data-act="new">새 수업 만들기</button></div><section class="panel"><ul class="rows">${[...S.lessons].sort((a,b)=>b.date.localeCompare(a.date)).map(l=>`<li style="flex-wrap:wrap"><div style="min-width:260px">${area(l.area)}<h2>${esc(l.title)}</h2><p class="muted">${day(l.date)} · ${cnames(l)} · 자료 ${l.mats.length}개${l.task.on?' · 글쓰기':''}${l.quiz.length?` · 퀴즈 ${l.quiz.length}문항`:''}</p></div><div class="acts"><span class="st ${l.ready?'done':'none'}">${l.ready?'준비 완료':'준비 중'}</span><button class="btn main" data-act="show" data-id="${l.id}">수업 시작</button><button class="btn" data-act="copy" data-id="${l.id}">복제</button><button class="btn" data-act="edit" data-id="${l.id}">고치기</button><button class="btn red" data-act="lesDel" data-id="${l.id}">삭제</button></div></li>`).join('')||`<li>${empty('첫 수업을 만들어 보세요.')}</li>`}</ul></section>`;
}
const ASK={rubric:'중학교 국어 [활동 이름] 과제의 채점 기준을 만들어 줘. 머리글 없이 한 줄에 하나씩 "평가 요소 | 설명 | 배점" 형식의 표로만 답해 줘.',quiz:'중학교 국어 [학습 내용]을 확인하는 선택형 문항 5개를 만들어 줘. 머리글 없이 한 줄에 하나씩 "문항 | 보기1 | 보기2 | 보기3 | 보기4 | 정답 번호 | 해설" 형식의 표로만 답해 줘.'};
const allPicked=()=>S.edit.cls.length===S.classes.length?'모두 해제':'모두 선택';
function builder(){
 const l=S.edit;
 const paste=(k,fmt)=>`<details><summary>표로 한꺼번에 넣기</summary><div class="stack" style="gap:10px"><p class="muted">Claude에게 아래 문장으로 요청한 뒤, 받은 표를 검토해서 붙여 넣으세요. 지금 있는 내용은 새 표로 바뀝니다.</p><textarea readonly aria-label="Claude에 보낼 요청 문장" id="ask-${k}">${esc(ASK[k])}</textarea><div><button type="button" class="btn" data-act="ask" data-v="${k}">요청 문장 복사</button></div><label for="p-${k}">표 붙여 넣기</label><textarea id="p-${k}" placeholder="${fmt}"></textarea><p class="err" id="e-${k}" role="alert"></p><div><button type="button" class="btn" data-act="paste" data-v="${k}">표 넣기</button></div></div></details>`;
 return`<div class="head"><h1>${l.id?'수업 편집':'새 수업'}</h1><button class="btn" data-act="cancel">저장하지 않고 나가기</button></div><form data-form="lesson" class="stack">
 <section class="panel"><div class="fields"><div class="wide"><label for="lt">수업 제목</label><input id="lt" type="text" data-b="title" value="${esc(l.title)}" maxlength="80"></div><div><label for="la">영역</label><select id="la" data-b="area">${Object.keys(AREA).map(a=>opt(a,a,l.area)).join('')}</select></div><div><label for="ld">수업 날짜</label><input id="ld" type="date" data-b="date" value="${esc(l.date)}"></div>
 <div class="wide"><span class="lab">학급</span><div class="acts" style="gap:20px">${S.classes.map(c=>`<label class="check"><input type="checkbox" data-list="cls" value="${c}" ${l.cls.includes(c)?'checked':''}>${ban(c)}</label>`).join('')}<button type="button" class="btn" data-act="allCls">${allPicked()}</button></div></div></div></section>
 <section class="panel"><h2>자료</h2>${S.mats.map(m=>`<div><label class="check"><input type="checkbox" data-list="mats" value="${m.id}" ${l.mats.includes(m.id)?'checked':''}><span>${esc(m.title)} <span class="muted">${esc(m.area)} · ${matKind(m)}</span></span></label>${l.mats.includes(m.id)?`<div style="padding-left:28px">${matBody(m)}</div>`:''}</div>`).join('')||empty('자료함에 먼저 자료를 등록하세요.')}</section>
 <section class="panel"><h2>글쓰기 과제</h2><label class="check"><input type="checkbox" id="ton" ${l.task.on?'checked':''}>이 수업에 글쓰기 과제를 넣습니다</label>
 ${l.task.on?`<div class="stack" style="gap:14px;margin-top:10px"><div><label for="tt">과제 이름</label><input id="tt" type="text" data-b="task.title" value="${esc(l.task.title)}" maxlength="60"></div><div><label for="tp">안내</label><textarea id="tp" data-b="task.prompt" maxlength="5000">${esc(l.task.prompt)}</textarea></div><div><h3>채점 기준 (총 ${sum(l.task.rubric.map(r=>r.max))}점)</h3><ul class="rows" style="margin-top:8px">${l.task.rubric.map((r,i)=>`<li><div><b>${esc(r.name)}</b> ${r.max}점<p class="muted">${esc(r.desc)}</p></div><button type="button" class="btn" data-act="delR" data-i="${i}" aria-label="${esc(r.name)} 삭제">삭제</button></li>`).join('')||`<li>${empty('아직 채점 기준이 없습니다.')}</li>`}</ul></div>${paste('rubric','작품 이해 | 인물의 말을 근거로 썼는가 | 10')}</div>`:''}</section>
 <section class="panel"><h2>퀴즈 ${l.quiz.length}문항</h2><ol class="rows">${l.quiz.map((q,i)=>`<li><div><b>${i+1}. ${esc(q.q)}</b><ol>${q.opts.map((o,j)=>`<li class="muted">${'①②③④'[j]} ${j===q.ans?`<b>${esc(o)} (정답)</b>`:esc(o)}</li>`).join('')}</ol><p class="muted">${esc(q.why)}</p></div><button type="button" class="btn" data-act="delQ" data-i="${i}" aria-label="${i+1}번 문항 삭제">삭제</button></li>`).join('')||`<li>${empty('아직 문항이 없습니다.')}</li>`}</ol>${paste('quiz','문항 | 보기1 | 보기2 | 보기3 | 보기4 | 2 | 해설')}</section>
 <p class="err" id="lerr" role="alert"></p><div class="acts"><button type="button" class="btn main" data-act="lesSave" data-v="1">준비 완료로 저장</button><button type="button" class="btn" data-act="lesSave" data-v="">준비 중으로 저장</button></div></form>`;
}
function parse(k,txt){
 const out=[],errs=[];
 for(const{n,c}of tableRows(txt)){
  if(/^(평가 ?요소|문항)$/.test(c[0]))continue;
  if(k==='rubric'){const max=parseInt(c[2]);if(c.length!==3||!c[0]||!(max>0&&max<=100))errs.push(`${n}번째 줄: 평가 요소, 설명, 배점(1~100)이 필요합니다.`);else out.push({name:c[0],desc:c[1],max})}
  else{const a=parseInt(c[5]);if(c.length!==7||c.slice(0,5).some(x=>!x)||!(a>=1&&a<=4))errs.push(`${n}번째 줄: 문항, 보기 4개, 정답 번호(1~4), 해설이 필요합니다.`);else out.push({q:c[0],opts:c.slice(1,5),ans:a-1,why:c[6]})}
 }
 if(!out.length&&!errs.length)errs.push('붙여 넣은 표가 없습니다.');
 return{out,errs};
}
const leaveOk=()=>!S.edit||!S.dirty||confirm('저장하지 않은 수업 내용이 있습니다. 버리고 나갈까요?');
const openEdit=l=>{S.edit=l;S.dirty=false;S.view='lessons';render(true)};
const LES_ACT={
 new(){openEdit(blank())}, edit(d){openEdit(clone(L(d.id)))},
 copy(d){openEdit({...clone(L(d.id)),id:null,title:(L(d.id).title+' (복제)').slice(0,80),ready:false,date:iso(workday())});S.dirty=true;toast('복제했습니다. 고친 뒤 저장하세요.')},
 cancel(){if(!leaveOk())return;S.edit=null;S.dirty=false;render(true)},
 lesDel(d){const l=L(d.id);if(!confirm(`‘${l.title}’ 수업을 삭제할까요? 되돌릴 수 없습니다.`))return;S.lessons=S.lessons.filter(x=>x!==l);render();toast('수업을 삭제했습니다.')},
 lesSave(d){const l=S.edit,ready=!!d.v;let e='';l.title=l.title.trim();
  if(!l.title)e='수업 제목을 입력하세요.';else if(!l.date)e='수업 날짜를 고르세요.';else if(ready&&!l.cls.length)e='수업할 학급을 고르세요.';else if(ready&&l.task.on&&!l.task.title.trim())e='과제 이름을 넣어 주세요.';
  if(e){$('#lerr').textContent=e;return}
  l.ready=ready;if(l.id)S.lessons[S.lessons.findIndex(x=>x.id===l.id)]=l;else{l.id='L'+uid();S.lessons.push(l)}
  S.edit=null;S.dirty=false;render(true);toast('수업을 저장했습니다.')},
 delR(d){S.edit.task.rubric.splice(d.i,1);S.dirty=true;render()}, delQ(d){S.edit.quiz.splice(d.i,1);S.dirty=true;render()},
 ask(d){const e=$('#ask-'+d.v);e.select();let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'요청 문장을 복사했습니다.':'문장을 선택했습니다. Ctrl+C로 복사하세요.')},
 paste(d){const p=parse(d.v,$('#p-'+d.v).value);if(p.errs.length){$('#e-'+d.v).textContent=p.errs.join('\n');return}if(d.v==='quiz')S.edit.quiz=p.out;else S.edit.task.rubric=p.out;S.dirty=true;render();toast(`${p.out.length}개를 넣었습니다.`)}
};
