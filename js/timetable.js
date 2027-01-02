/* 시간표 */
const DOW=['월','화','수','목','금'], PER=[1,2,3,4,5,6,7], TIME=['08:50','09:45','10:40','11:35','13:30','14:25','15:20'];
const TINT=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)'];
const addDay=(t,n)=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d};
/* 주말에는 다음 주를 보여 준다 */
const workday=()=>{const g=new Date().getDay();return addDay(Date.now(),g===6?2:g===0?1:0)};
const monday=()=>{const d=workday();return addDay(d,1-d.getDay()+7*(S.wo||0))};
const slot=(d,p)=>{const k=iso(d)+'|'+p;return Object.hasOwn(S.ttx,k)?S.ttx[k]:S.tt[(d.getDay()-1)+'|'+p]||''};
const slotName=v=>CLASSES[v]?ban(v):v;
function dayList(d){
 const date=iso(d), seen={};
 return PER.map(p=>({p,v:slot(d,p)})).filter(x=>x.v).map(x=>{
  if(!CLASSES[x.v])return x;
  const j=seen[x.v]=(seen[x.v]??-1)+1, rec=S.plan.filter(q=>S.prog[x.v+'|'+q.id]?.date===date), todo=S.plan.filter(q=>S.prog[x.v+'|'+q.id]?.st!=='done'&&!rec.includes(q));
  x.plan=rec[j]||todo[j-rec.length];x.rec=rec[j]&&S.prog[x.v+'|'+rec[j].id];
  /* 같은 반이 하루에 두 번이면 앞 교시부터 완료한다. 앞날의 수업은 완료할 수 없다 */
  x.can=!!x.plan&&j<=rec.length&&date<=iso(Date.now());return x});
}
/* 홈에서 바로 누르는 완료 단추 */
const doneBtn=(x,date)=>!x.can?'':x.rec?.st==='done'?`<button type="button" class="btn" data-act="undone" data-c="${x.v}" data-id="${x.plan.id}" data-date="${date}" data-p="${x.p}" aria-label="${ban(x.v)} ${x.p}교시 완료 취소">완료 취소</button>`:`<button type="button" class="btn main" data-act="done" data-c="${x.v}" data-id="${x.plan.id}" data-date="${date}" data-p="${x.p}" aria-label="${ban(x.v)} ${x.p}교시 수업 완료">수업 완료</button>`;
/* 차시에 맞는 수업 찾기: 차시의 「작품」 이름(없으면 차시 주제)이 수업 제목에 들어 있는지 본다.
   여럿이면 그 반이 듣는 수업, 그날 수업, 준비 완료, 최신 순서로 고른다 */
const plain=t=>t.replace(/[^\p{L}\p{N}]/gu,'');
const workNames=p=>[...p.title.matchAll(/[「『《〈]([^」』》〉]+)[」』》〉]/g)].map(m=>plain(m[1])).filter(Boolean);
function fits(p,l){
 const names=workNames(p), keys=names.length?names:[plain(p.title)].filter(Boolean), t=plain(l.title);
 return!!t&&keys.some(k=>t.includes(k)||!names.length&&k.includes(t));
}
function lessonFor(p,c,date){
 const score=l=>(l.cls.includes(c)?4:0)+(l.cls.includes(c)&&dateOf(l,c)===date?2:0)+(l.ready?1:0);
 return newest().filter(l=>fits(p,l)).sort((a,b)=>score(b)-score(a))[0];
}
/* 홈의 수업 자료: 그날 수업하는 반이 이어서 할 수업만, 교시 순서로. 마친 수업은 뺀다.
   진도표에 없는 수업은 진도로 고를 수 없으므로 수업에 적은 날짜대로 보여 준다 */
function kitList(d){
 const ds=iso(d), m=new Map(), put=(l,c)=>{const a=m.get(l)||[];if(c&&!a.includes(c))a.push(c);m.set(l,a)};
 for(const x of dayList(d)){const l=x.plan&&x.rec?.st!=='done'&&lessonFor(x.plan,x.v,ds);if(l)put(l,x.v)}
 for(const l of S.lessons)if(lessonDays(l).includes(ds)&&!S.plan.some(p=>fits(p,l))){const a=clsOn(l,ds);a.length?a.forEach(c=>put(l,c)):put(l)}
 return[...m];
}
/* 시간표 칸을 눌렀을 때의 수업 시작. 맞는 수업을 못 찾으면 직접 고르게 한다 */
function startBox(x,date){
 const l=x.plan&&lessonFor(x.plan,x.v,date), go=`<button type="button" class="btn main" data-act="slotGo" data-c="${x.v}" ${l?`data-id="${l.id}"`:''}>수업 시작</button>`;
 if(l)return`<div class="fin"><div><b>▶️ ${esc(l.title)}</b><p class="muted">${l.ready?'진도에 맞는 수업입니다.':'진도에 맞는 수업이지만 아직 준비 중입니다.'}</p></div>${go}</div>`;
 if(!S.lessons.length)return'';
 return`<div class="fin"><div><label for="sg">${x.plan?'진도에 맞는 수업을 찾지 못했습니다. 직접 고르세요.':'남은 차시가 없습니다. 수업을 직접 고르세요.'}</label><select id="sg">${newest().map(q=>opt(q.id,q.title,'')).join('')}</select></div>${go}</div>`;
}
/* 방금 완료한 칸의 이전 기록. 취소하면 이 값으로 되돌린다 */
const undoProg={};
const afterDone=(d,m)=>{const inDlg=$('#pd').open;if(inDlg)$('#pd').close();render();
 if(inDlg)refSlot(d.date,d.p);else $(`#app [data-act=done][data-p="${d.p}"],#app [data-act=undone][data-p="${d.p}"]`)?.focus();toast(m)};
/* 홈의 오늘 수업 카드. 아직 마치지 않은 첫 수업을 짙게 보여 준다 */
function todayCards(d){
 const ds=iso(d), list=dayList(d), next=list.find(x=>x.plan&&x.rec?.st!=='done');
 return!list.length?'':`<ol class="today">${list.map(x=>{const fin=x.rec?.st==='done',note=x.plan&&(x.rec?.note||S.prog[x.v+'|'+x.plan.id]?.note),n=Object.keys(CLASSES).indexOf(x.v);return`<li class="${fin?'past':x===next?'next':''}" style="--c:${n<0?'var(--muted)':TINT[n%5]}"><p class="per"><b>${x.p}교시</b> ${TIME[x.p-1]}</p><span class="emo" aria-hidden="true">${fin?'✅':x.plan?workEmo(x.plan.title):'📌'}</span><p class="cls">${esc(slotName(x.v))}</p>${x.plan?`<p class="ttl">${esc(x.plan.title)}</p><p class="memo">${fin?'완료':x.rec?'진행 중':note?'지난 시간':'이어서 할 차시'}${note?': '+esc(note):''}</p><div class="acts">${doneBtn(x,ds)}<button class="btn" data-act="cell" data-c="${x.v}" data-id="${x.plan.id}" data-date="${ds}" aria-label="${ban(x.v)} 진도 적기">진도 적기</button></div>`:CLASSES[x.v]?'<p class="memo">남은 차시가 없습니다.</p>':''}</li>`}).join('')}</ol>`;
}
function timetable(){
 const m=monday(), days=DOW.map((_,i)=>addDay(m,i)), today=iso(Date.now()), fin=days.map(d=>new Set(dayList(d).filter(x=>x.rec?.st==='done').map(x=>x.p)));
 return`<section class="panel week"><div class="head" style="margin-bottom:8px"><h2>${em('🗓️')}내 시간표 <span class="muted" style="font-family:var(--sans);font-weight:400">${day(iso(days[0]))}~${day(iso(days[4]))}</span></h2><div class="acts"><button class="btn" data-act="week" data-n="-1" aria-label="이전 주">‹</button><button class="btn" data-act="week" data-n="0">이번 주</button><button class="btn" data-act="week" data-n="1" aria-label="다음 주">›</button></div></div>
 <table class="tt"><thead><tr><th scope="col"><span class="muted">교시</span></th>${days.map((d,i)=>`<th scope="col" class="${iso(d)===today?'now':''}">${DOW[i]} ${d.getDate()}</th>`).join('')}</tr></thead><tbody>${PER.map(p=>`<tr><th scope="row">${p}<small>${TIME[p-1]}</small></th>${days.map((d,i)=>{const v=slot(d,p),x=Object.hasOwn(S.ttx,iso(d)+'|'+p),n=Object.keys(CLASSES).indexOf(v),ok=fin[i].has(p);return`<td><button class="slot ${v?'on':''} ${x?'chg':''} ${ok?'fined':''}" ${v?`style="background:${ok?'var(--gone)':n<0?'var(--etc);color:var(--ink)':TINT[n%5]}"`:''} data-act="slot" data-d="${iso(d)}" data-p="${p}" aria-label="${DOW[i]}요일 ${p}교시, ${v?esc(slotName(v)):'비어 있음'}${x?', 이 주만 변경됨':''}${ok?', 수업 완료':''}">${esc(slotName(v))}${ok?'<small class="ok">✅ 완료</small>':''}${x?'<small>변경</small>':''}</button></td>`}).join('')}</tr>`).join('')}</tbody></table>
 ${S.settings.ttSource?`<p class="muted" style="margin-top:8px">${esc(S.settings.ttSource)}</p>`:''}<details style="margin-top:8px"><summary>📋 시간표 붙여 넣기</summary><form data-form="tt" class="stack" style="gap:10px"><p class="muted">컴시간알리미나 엑셀에서 교시와 월~금이 보이게 표를 복사해 붙여 넣으세요. 매주 시간표가 새 표로 바뀝니다.</p><label for="ttp">시간표 표</label><textarea id="ttp" name="text" placeholder="1교시&#9;203&#9;&#9;205&#9;&#9;209"></textarea><p class="err" role="alert"></p><div><button class="btn main">시간표 넣기</button></div></form></details></section>`;
}
/* 붙여 넣은 표: 교시로 시작하는 줄을 한 행으로 보고, 칸 안의 줄바꿈은 이어 붙인다 */
function parseTT(txt){
 const rows=[];
 txt.replace(/"/g,'').split(/\r?\n/).forEach(l=>{const m=l.match(/^\s*([1-9])(?=\s*(교시|\(|\t|$))/);if(m&&+m[1]===rows.length+1)rows.push(l);else if(rows.length)rows[rows.length-1]+=' '+l});
 const tt={},odd=[];
 rows.slice(0,PER.length).forEach((r,i)=>r.split('\t').slice(1,6).forEach((c,j)=>{c=c.replace(/\s+/g,' ').trim();if(!c)return;
  const m=c.match(/(?:^|\D)([1-3])\s*(?:학년|-)\s*(\d{1,2})(?!\d)/)||c.match(/(?:^|\D)([1-3])(\d{2})(?!\d)/), k=m&&m[1]+"-"+(+m[2]);
  if(k&&CLASSES[k])tt[j+'|'+(i+1)]=k;else{tt[j+'|'+(i+1)]=c.slice(0,12);odd.push(c)}}));
 return{tt,odd,n:rows.length};
}
const refSlot=(d,p)=>$(`.slot[data-d="${d}"][data-p="${p}"]`)?.focus();
Object.assign(ACT,{
 done(d){const k=d.c+'|'+d.id,old=S.prog[k],now={st:'done',date:d.date,note:old?.note||''};undoProg[k]={old,now};S.prog[k]=now;afterDone(d,`${ban(d.c)} ‘${S.plan.find(x=>x.id===d.id).title}’ 수업을 완료했습니다.`)},
 undone(d){const k=d.c+'|'+d.id,r=S.prog[k],u=undoProg[k];
  if(u&&JSON.stringify(u.now)===JSON.stringify(r)){if(u.old)S.prog[k]=u.old;else delete S.prog[k]}
  else if(r?.note)S.prog[k]={...r,st:'ing'};else delete S.prog[k];
  delete undoProg[k];afterDone(d,'완료를 취소했습니다.')},
 week(d){S.wo=+d.n?(S.wo||0)+(+d.n):0;render();$(`[data-act=week][data-n="${d.n}"]`).focus()},
 slot(d){const dt=new Date(d.d+'T12:00'),v=slot(dt,d.p),x=Object.hasOwn(S.ttx,d.d+'|'+d.p),known=!v||CLASSES[v],les=dayList(dt).find(q=>q.p===+d.p),fb=les?doneBtn(les,d.d):'',go=les&&CLASSES[v]?startBox(les,d.d):'';
  $('#pd').innerHTML=`<form data-form="slot" data-d="${d.d}" data-p="${d.p}" class="stack" style="gap:14px"><h2 id="pdt">${day(d.d)} ${DOW[dt.getDay()-1]}요일 ${d.p}교시${les&&CLASSES[v]?' · '+ban(v):''}</h2>${les?.plan?`<p>${esc(les.plan.title)}</p>`:''}${go}${fb?`<div class="fin"><div><b>${les.rec?.st==='done'?'✅ 완료':'수업을 마쳤나요?'}</b><p class="muted">${les.rec?.st==='done'?'완료한 수업입니다.':'이 수업을 마쳤으면 눌러 주세요.'}</p></div>${fb}</div>`:''}${go||fb?'<h3>시간표 바꾸기</h3>':''}<div><label for="sc">학급</label><select id="sc" name="c">${opt('','비어 있음',v)}${Object.keys(CLASSES).map(c=>opt(c,CLASSES[c].name,v)).join('')}${opt('*','직접 입력',known?'':'*')}</select></div><div id="scw" ${known?'hidden':''}><label for="sct">표시할 이름</label><input id="sct" name="t" type="text" maxlength="12" value="${known?'':esc(v)}" placeholder="예: 창체, 동아리"></div><div class="acts" style="gap:20px"><label class="check"><input type="radio" name="w" value="once" checked>이 주만 변경</label><label class="check"><input type="radio" name="w" value="all">매주 변경</label></div><p class="err" role="alert"></p><div class="acts"><button class="btn main">시간표 저장</button>${x?`<button type="button" class="btn red" data-act="slotBack" data-d="${d.d}" data-p="${d.p}">원래대로</button>`:''}<button type="button" class="btn" data-act="progClose">닫기</button></div></form>`;$('#pd').showModal()},
 slotGo(d){const id=d.id||$('#sg').value;$('#pd').close();ACT.show({id,c:d.c})},
 slotBack(d){delete S.ttx[d.d+'|'+d.p];$('#pd').close();render();refSlot(d.d,d.p);toast('매주 시간표로 되돌렸습니다.')}
});
document.addEventListener('change',e=>{if(e.target.id==='sc')$('#scw').hidden=e.target.value!=='*'});
document.addEventListener('submit',e=>{const f=e.target,d=new FormData(f);
 if(f.dataset.form==='slot'){let v=d.get('c');if(v==='*'){v=d.get('t').trim();if(!v){f.querySelector('.err').textContent='표시할 이름을 적어 주세요.';return}}
  const k=f.dataset.d+'|'+f.dataset.p,b=(new Date(f.dataset.d+'T12:00').getDay()-1)+'|'+f.dataset.p;
  if(d.get('w')==='all'){if(v)S.tt[b]=v;else delete S.tt[b];delete S.ttx[k]}else if(v===(S.tt[b]||''))delete S.ttx[k];else S.ttx[k]=v;
  $('#pd').close();render();refSlot(f.dataset.d,f.dataset.p);toast('시간표를 저장했습니다.')}
 if(f.dataset.form==='tt'){const r=parseTT(d.get('text'));if(!r.n||!Object.keys(r.tt).length){f.querySelector('.err').textContent='시간표를 읽지 못했습니다. 각 줄이 1, 2, 3… 교시로 시작하고 칸이 나뉘어 있는지 확인하세요.';return}
  if(!confirm(`${r.n}교시까지 수업 ${Object.keys(r.tt).length}칸을 읽었습니다.${r.odd.length?` 학급을 알 수 없는 ${r.odd.length}칸은 적힌 글자 그대로 넣습니다.`:''} 지금 시간표를 바꿀까요?`))return;
  S.tt=r.tt;S.ttx={};S.settings.ttSource='';render();toast('시간표를 넣었습니다. 빠진 칸이 없는지 확인하세요.')}
});