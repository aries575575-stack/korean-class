/* 수업 만들기: 수업에 띄울 화면을 한 장씩 골라 순서대로 놓는다 */
const blank=()=>({id:null,title:'',area:'문학',date:iso(workday()),cls:[],dates:{},ready:false,mats:[],screens:TEMPLATE()});
function lessons(){
 if(S.edit)return builder();
 return`<div class="head"><h1>${em('✏️')}수업 만들기</h1><button class="btn main" data-act="new">새 수업 만들기</button></div><section class="panel"><ul class="rows">${[...S.lessons].sort((a,b)=>b.date.localeCompare(a.date)).map(l=>`<li style="flex-wrap:wrap"><span class="thumb" style="${art(l.area)}" aria-hidden="true"></span><div style="min-width:220px;flex:1">${area(l.area)}<h2>${esc(l.title)}</h2><p class="muted">${lessonWhen(l)} · ${cnames(l)} · 화면 ${l.screens.filter(x=>!isBlank(x)).length}개</p></div><div class="acts"><span class="st ${l.ready?'done':'none'}">${l.ready?'✅ 준비 완료':'🛠️ 준비 중'}</span><button class="btn main" data-act="show" data-id="${l.id}">수업 시작</button><button class="btn" data-act="copy" data-id="${l.id}">복제</button><button class="btn" data-act="edit" data-id="${l.id}">고치기</button><button class="btn red" data-act="lesDel" data-id="${l.id}">삭제</button></div></li>`).join('')||`<li>${empty('첫 수업을 만들어 보세요.')}</li>`}</ul></section>`;
}
const ASK={
 screens:'중학교 국어 [수업 주제] 수업에서 교실 화면에 띄울 내용을 만들어 줘. 머리글 없이 한 줄에 하나씩 "종류 | 제목 | 내용 | 시간(분)" 형식의 표로만 답해 줘. 종류는 글, 질문, 활동, 글쓰기 가운데 하나야. 질문은 제목에 발문을, 내용에 예시 답을 써 줘. 시간은 활동과 글쓰기에만 숫자로 쓰고 나머지는 비워 줘. 내용 안에서 줄을 바꿀 때는 <br>을 써 줘.',
 rubric:'중학교 국어 [활동 이름] 과제의 채점 기준을 만들어 줘. 머리글 없이 한 줄에 하나씩 "평가 요소 | 설명 | 배점" 형식의 표로만 답해 줘.',
 quiz:'중학교 국어 [학습 내용]을 확인하는 선택형 문항 5개를 만들어 줘. 머리글 없이 한 줄에 하나씩 "문항 | 보기1 | 보기2 | 보기3 | 보기4 | 정답 번호 | 해설" 형식의 표로만 답해 줘. 보기가 2개나 3개면 남는 보기 칸은 비워 줘.'};
const allPicked=()=>S.edit.cls.length===S.classes.length?'모두 해제':'모두 선택';
const pasteBox=(k,note,fmt)=>`<details><summary>표로 한꺼번에 넣기</summary><div class="stack" style="gap:10px"><p class="muted">Claude에게 아래 문장으로 요청한 뒤, 받은 표를 검토해서 붙여 넣으세요. ${note}</p><textarea readonly aria-label="Claude에 보낼 요청 문장" id="ask-${k}">${esc(ASK[k])}</textarea><div><button type="button" class="btn" data-act="ask" data-v="${k}">요청 문장 복사</button></div><label for="p-${k}">표 붙여 넣기</label><textarea id="p-${k}" placeholder="${fmt}"></textarea><p class="err" id="e-${k}" role="alert"></p><div><button type="button" class="btn" data-act="paste" data-v="${k}">표 넣기</button></div></div></details>`;
const picked=()=>S.edit.screens.find(s=>s.id===S.sel)||S.edit.screens[0];
/* 고른 화면의 입력 칸 */
function screenForm(s,i){
 const p=`screens.${i}.`, line=(k,t,v,max,ph='')=>`<div><label for="s-${k}">${t}</label><input id="s-${k}" type="text" data-b="${p+k}" maxlength="${max}" value="${esc(v)}" placeholder="${ph}"></div>`, text=(k,t,v,ph='')=>`<div><label for="s-${k}">${t}</label><textarea id="s-${k}" class="tall" data-b="${p+k}" maxlength="5000" placeholder="${ph}">${esc(v)}</textarea></div>`;
 const mins=`<div><label for="s-min">타이머</label><select id="s-min" data-num data-b="${p}min">${[...new Set([0,3,5,10,15,20,25,30,40,s.min])].sort((a,b)=>a-b).map(n=>opt(String(n),n?n+'분':'쓰지 않음',String(s.min))).join('')}</select></div>`;
 if(s.k==='text')return line('title','제목',s.title,200)+text('body','내용',s.body);
 if(s.k==='ask')return line('title','질문',s.title,200,'예: 비 오는 날 하면 떠오르는 것은?')+text('body','예시 답 (선택)',s.body,'수업할 때 단추를 눌러야 보입니다.');
 if(s.k==='act')return line('title','활동 이름',s.title,200)+text('body','안내',s.body)+mins;
 if(s.k==='mat')return S.mats.length?`<div><label for="s-mid">자료함에서 고르기</label><select id="s-mid" data-b="${p}mid">${opt('','고르세요',s.mid)}${[...S.mats].sort((a,b)=>b.at-a.at).map(m=>opt(m.id,`${m.title} (${m.area}, ${matKind(m)})`,s.mid)).join('')}</select></div>`:empty('자료함이 비어 있습니다. 이 수업을 저장한 뒤 수업 자료함에서 자료를 등록하세요.');
 if(s.k==='write')return line('title','과제 이름',s.title,200)+text('body','안내',s.body)+mins+`<div><h3>채점 기준 (총 ${sum(s.rubric.map(r=>r.max))}점)</h3><ul class="edits">${s.rubric.map((r,j)=>`<li class="rub"><input type="text" aria-label="${j+1}번째 평가 요소" placeholder="평가 요소" data-b="${p}rubric.${j}.name" maxlength="200" value="${esc(r.name)}"><input type="text" aria-label="${j+1}번째 설명" placeholder="설명" data-b="${p}rubric.${j}.desc" maxlength="500" value="${esc(r.desc)}"><input type="number" aria-label="${j+1}번째 배점" data-num min="1" max="100" data-b="${p}rubric.${j}.max" value="${r.max}"><button type="button" class="btn" data-act="rowDel" data-v="rubric" data-i="${j}" aria-label="${j+1}번째 채점 기준 삭제">삭제</button></li>`).join('')}</ul><button type="button" class="btn" data-act="rowAdd" data-v="rubric">기준 추가</button></div>`+pasteBox('rubric','지금 있는 채점 기준은 새 표로 바뀝니다.','작품 이해 | 인물의 말을 근거로 썼는가 | 10');
 return`<p class="muted">보기는 2개만 써도 됩니다. 비워 둔 보기는 수업 화면에 나오지 않습니다.</p><ol class="edits">${s.items.map((q,j)=>`<li class="stack" style="gap:8px"><div class="head" style="margin:0"><h3>${j+1}번</h3><button type="button" class="btn" data-act="rowDel" data-v="items" data-i="${j}" aria-label="${j+1}번 문항 삭제">삭제</button></div><textarea class="short" aria-label="${j+1}번 문항" placeholder="문항" data-b="${p}items.${j}.q" maxlength="1000">${esc(q.q)}</textarea><div class="fields" style="gap:8px">${q.opts.map((o,n)=>`<input type="text" aria-label="${j+1}번 보기 ${n+1}" placeholder="보기 ${n+1}${n>1?' (선택)':''}" data-b="${p}items.${j}.opts.${n}" maxlength="300" value="${esc(o)}">`).join('')}<select aria-label="${j+1}번 정답" data-num data-b="${p}items.${j}.ans">${[0,1,2,3].map(n=>opt(String(n),`정답 ${'①②③④'[n]}`,String(q.ans))).join('')}</select><input type="text" aria-label="${j+1}번 해설" placeholder="해설 (선택)" data-b="${p}items.${j}.why" maxlength="1000" value="${esc(q.why)}"></div></li>`).join('')}</ol><div><button type="button" class="btn" data-act="rowAdd" data-v="items">문항 추가</button></div>`+pasteBox('quiz','지금 있는 문항은 새 표로 바뀝니다.','문항 | 보기1 | 보기2 | 보기3 | 보기4 | 2 | 해설');
}
const screenLabel=s=>`<small>${KEMO[s.k]} ${KIND[s.k]}${isBlank(s)?' · 비어 있음':''}</small><span>${esc(screenName(s))}</span>`;
/* 반마다 수업하는 날이 다를 때 적는 칸. 비워 둔 반은 위의 수업 날짜를 따른다 */
function dateBox(){
 const l=S.edit, cs=S.classes.filter(c=>l.cls.includes(c));if(cs.length<2)return'';
 return`<span class="lab">반별 수업 날짜</span><p class="muted">다른 날 하는 반만 바꾸세요. 그날 홈에 이 수업이 나옵니다.</p><div class="dates">${cs.map(c=>`<div><label for="d-${c}">${ban(c)}</label><input id="d-${c}" type="date" data-b="dates.${c}" value="${esc(dateOf(l,c))}"></div>`).join('')}</div><div><button type="button" class="btn" data-act="ttDates">시간표대로 채우기</button></div>`;
}
const paintDates=()=>{$('#dates').innerHTML=dateBox()};
/* 시간표에서 그 반의 수업이 있는 첫날(수업 날짜부터 두 주 안). 없으면 빈 값 */
function firstSlot(c,from){
 const t=new Date(from+'T12:00');
 for(let i=0;i<14;i++){const d=addDay(t,i),g=d.getDay();if(g&&g<6&&PER.some(p=>slot(d,p)===c))return iso(d)}
 return'';
}
function builder(){
 const l=S.edit, s=picked(), i=l.screens.indexOf(s);
 return`<div class="head"><h1>${em('✏️')}${l.id?'수업 편집':'새 수업'}</h1><button class="btn" data-act="cancel">${l.id||S.dirty?'저장하지 않고 나가기':'나가기'}</button></div><form data-form="lesson" class="stack">
 <section class="panel"><div class="fields"><div class="wide"><label for="lt">수업 제목</label><input id="lt" type="text" data-b="title" value="${esc(l.title)}" maxlength="80"></div><div><label for="la">영역</label><select id="la" data-b="area">${Object.keys(AREA).map(a=>opt(a,a,l.area)).join('')}</select></div><div><label for="ld">수업 날짜</label><input id="ld" type="date" data-b="date" value="${esc(l.date)}"></div>
 <div class="wide"><span class="lab">학급</span><div class="acts" style="gap:4px 20px">${S.classes.map(c=>`<label class="check"><input type="checkbox" data-list="cls" value="${c}" ${l.cls.includes(c)?'checked':''}>${ban(c)}</label>`).join('')}${S.classes.length?`<button type="button" class="btn" data-act="allCls">${allPicked()}</button>`:empty('설정에서 학급을 추가하세요.')}</div></div><div class="wide" id="dates">${dateBox()}</div></div></section>
 <div class="desk"><section class="panel order"><h2>${em('🧭')}화면 순서</h2><p class="muted">맨 앞에 표지, 맨 뒤에 진도 적기가 저절로 붙습니다. 비어 있는 화면은 수업할 때 나오지 않습니다.</p>
 <ol>${l.screens.map(x=>`<li><button type="button" data-act="scPick" data-id="${x.id}" class="${isBlank(x)?'blank':''}" ${x===s?'aria-current="true"':''}>${screenLabel(x)}</button></li>`).join('')}</ol>
 <h3>화면 추가</h3><div class="acts">${Object.entries(KIND).map(([k,t])=>`<button type="button" class="btn" data-act="scAdd" data-v="${k}">${KEMO[k]} ${t}</button>`).join('')}</div>${pasteBox('screens','지금 있는 화면 뒤에 이어서 들어갑니다.','글 | 학습 목표 | 운율을 찾을 수 있다.')}</section>
 <section class="panel">${s?`<div class="head"><h2>${em(KEMO[s.k])}${KIND[s.k]} 화면</h2><div class="acts"><button type="button" class="btn" data-act="scMove" data-n="-1" ${i?'':'disabled'}>위로</button><button type="button" class="btn" data-act="scMove" data-n="1" ${i<l.screens.length-1?'':'disabled'}>아래로</button><button type="button" class="btn" data-act="scCopy">복사</button><button type="button" class="btn red" data-act="scDel">삭제</button></div></div><div class="stack" style="gap:14px">${screenForm(s,i)}</div><h3 style="margin:20px 0 8px">교실에서 보일 모습</h3><div class="pv" inert></div>`:empty('왼쪽에서 화면을 추가하세요.')}</section></div>
 <div class="savebar"><p class="err" id="lerr" role="alert"></p><div class="acts"><button type="button" class="btn main" data-act="lesSave" data-v="1">준비 완료로 저장</button><button type="button" class="btn" data-act="lesSave" data-v="">준비 중으로 저장</button><button type="button" class="btn" data-act="preview">여기부터 큰 화면으로 보기</button></div></div></form>`;
}
/* 입력하는 동안 미리 보기와 화면 이름만 새로 그린다 */
function paintPreview(){
 const v=$('.pv'), s=S.edit&&picked();if(!v||!s)return;
 const b=$('.order [aria-current]');b.innerHTML=screenLabel(s);b.classList.toggle('blank',isBlank(s));
 const x=isBlank(s)?null:slidesOf(s)[0];
 v.innerHTML=x?`<div class="stage" style="--fs:${SIZES[size]}px"><div class="slide s-${x.k}">${SLIDE[x.k](S.edit,x)}</div></div>`:'<p class="muted">내용을 넣으면 여기에 보입니다.</p>';
 v.classList.toggle('on',!!x);if(!x)return;
 const t=v.querySelector('.tm');if(t){t.textContent=s.min+':00';v.querySelector('.tmgo').textContent='시작'}
 v.firstChild.style.transform=`scale(${v.clientWidth/1280})`;
}
addEventListener('resize',()=>{if(S?.edit&&!S.show)paintPreview()});
function parse(k,txt){
 const out=[],errs=[];
 for(const{n,c}of tableRows(txt)){
  if(/^(평가 ?요소|문항|종류)$/.test(c[0]))continue;
  if(k==='screens'){const kind={'글':'text','질문':'ask','활동':'act','글쓰기':'write'}[c[0]],t=v=>v.replace(/<br\s*\/?>/gi,'\n');
   if(!kind||c.length<3||c.length>4||!c[1])errs.push(`${n}번째 줄: 종류(글, 질문, 활동, 글쓰기), 제목, 내용, 시간(분)이 필요합니다.`);
   else out.push({...newScreen(kind),title:t(c[1]).slice(0,200),body:t(c[2]).slice(0,5000),...(kind==='act'||kind==='write'?{min:Math.min(90,parseInt(c[3])||0)}:{})});continue}
  if(k==='rubric'){const max=parseInt(c[2]);if(c.length!==3||!c[0]||!(max>0&&max<=100))errs.push(`${n}번째 줄: 평가 요소, 설명, 배점(1~100)이 필요합니다.`);else out.push({name:c[0],desc:c[1],max})}
  else{const a=parseInt(c[5]);if(c.length!==7||c.slice(0,3).some(x=>!x)||!(a>=1&&a<=4)||!c[a])errs.push(`${n}번째 줄: 문항, 보기 4칸(2칸은 비워도 됩니다), 정답 번호, 해설이 필요합니다.`);else out.push({q:c[0],opts:c.slice(1,5),ans:a-1,why:c[6]})}
 }
 if(!out.length&&!errs.length)errs.push('붙여 넣은 표가 없습니다.');
 return{out,errs};
}
const leaveOk=()=>!S.edit||!S.dirty||confirm('저장하지 않은 수업 내용이 있습니다. 버리고 나갈까요?');
const openEdit=l=>{S.edit=l;S.sel=l.screens[0]?.id;S.dirty=false;S.view='lessons';render(true)};
const changed=sel=>{S.dirty=true;render();if(sel)$(sel)?.focus()};
const LES_ACT={
 new(){openEdit(blank())}, edit(d){openEdit(clone(L(d.id)))},
 copy(d){openEdit({...clone(L(d.id)),id:null,title:(L(d.id).title+' (복제)').slice(0,80),ready:false,date:iso(workday()),dates:{}});S.dirty=true;toast('복제했습니다. 고친 뒤 저장하세요.')},
 cancel(){if(!leaveOk())return;S.edit=null;S.dirty=false;render(true)},
 lesDel(d){const l=L(d.id);if(!confirm(`‘${l.title}’ 수업을 삭제할까요? 되돌릴 수 없습니다.`))return;S.lessons=S.lessons.filter(x=>x!==l);render();toast('수업을 삭제했습니다.')},
 lesSave(d){const l=S.edit,ready=!!d.v;let e='';l.title=l.title.trim();
  if(!l.title)e='수업 제목을 입력하세요.';else if(!l.date)e='수업 날짜를 고르세요.';else if(ready&&!l.cls.length)e='수업할 학급을 고르세요.';else if(ready&&l.screens.every(isBlank))e='내용이 있는 화면을 하나 이상 만들어 주세요.';else if(ready&&quizErrs(l).length)e=quizErrs(l).join('\n');
  if(e){$('#lerr').textContent=e;return}
  l.ready=ready;l.mats=screenMats(l);if(l.id)S.lessons[S.lessons.findIndex(x=>x.id===l.id)]=l;else{l.id='L'+uid();S.lessons.push(l)}
  S.edit=null;S.dirty=false;render(true);toast('수업을 저장했습니다.')},
 ttDates(){const l=S.edit;if(!l.date)return toast('수업 날짜를 먼저 고르세요.');
  const cs=S.classes.filter(c=>l.cls.includes(c)),no=[];cs.forEach(c=>{const d=firstSlot(c,l.date);if(d)l.dates[c]=d;else no.push(ban(c))});
  S.dirty=true;paintDates();$('[data-act=ttDates]').focus();toast(no.length?`시간표에 없는 반은 그대로 두었습니다: ${no.join(', ')}`:'시간표대로 채웠습니다. 날짜를 확인하세요.')},
 scPick(d){S.sel=d.id;render();$('.order [aria-current]').focus({preventScroll:true})},
 scAdd(d){const a=S.edit.screens,s=newScreen(d.v);a.splice(a.indexOf(picked())+1,0,s);S.sel=s.id;changed('.desk>section:last-child :is(input,textarea,select)')},
 scMove(d){const a=S.edit.screens,i=a.indexOf(picked()),j=i+(+d.n);if(j<0||j>=a.length)return;S.sel=a[i].id;a.splice(j,0,a.splice(i,1)[0]);changed(`[data-act=scMove][data-n="${d.n}"]`)},
 scCopy(){const a=S.edit.screens,i=a.indexOf(picked()),s={...clone(a[i]),id:'S'+uid()};a.splice(i+1,0,s);S.sel=s.id;changed('.order [aria-current]')},
 scDel(){const a=S.edit.screens,i=a.indexOf(picked());if(!isBlank(a[i])&&!confirm(`‘${screenName(a[i])}’ 화면을 삭제할까요?`))return;a.splice(i,1);S.sel=a[Math.min(i,a.length-1)]?.id;changed('.order [aria-current]')},
 rowAdd(d){const a=picked()[d.v];a.push(d.v==='items'?{q:'',opts:['','','',''],ans:0,why:''}:{name:'',desc:'',max:10});changed(`.edits>li:last-child :is(input,textarea)`)},
 rowDel(d){picked()[d.v].splice(d.i,1);changed(`[data-act=rowAdd]`)},
 ask(d){const e=$('#ask-'+d.v);e.select();let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'요청 문장을 복사했습니다.':'문장을 선택했습니다. Ctrl+C로 복사하세요.')},
 paste(d){const p=parse(d.v,$('#p-'+d.v).value);if(p.errs.length){$('#e-'+d.v).textContent=p.errs.join('\n');return}
  if(d.v==='quiz')picked().items=p.out;else if(d.v==='rubric')picked().rubric=p.out;
  else{const l=S.edit;l.screens=l.screens.every(isBlank)?p.out:[...l.screens,...p.out];S.sel=p.out[0].id}
  changed();toast(`${p.out.length}개를 넣었습니다.`)}
};
