/* 홈의 수업 전 점검과 백업 알림 */
/* 문항 하나에서 잘못된 점. 보기는 2개부터 쓸 수 있고, 빈 보기는 수업 화면에 나오지 않는다 */
const quizErr=q=>!q.q.trim()?'':q.opts.filter(o=>o.trim()).length<2?'보기가 2개보다 적습니다':!q.opts[q.ans].trim()?'정답으로 고른 보기가 비어 있습니다':'';
const quizErrs=l=>l.screens.filter(s=>s.k==='quiz').flatMap(s=>s.items.map((q,i)=>quizErr(q)&&`퀴즈 ${i+1}번: ${quizErr(q)}.`)).filter(Boolean);
/* 자료함에는 있는데 수업에 넣지 않은, 같은 작품의 자료 */
function leftMats(l){
 const keys=S.plan.flatMap(workNames).filter(k=>plain(l.title).includes(k));
 return S.mats.filter(m=>!l.mats.includes(m.id)&&keys.some(k=>plain(m.title).includes(k)));
}
function lessonIssues(l){
 const no=l.screens.filter(isBlank).map(s=>KIND[s.k]), left=leftMats(l);
 return[...(l.ready?[]:[{t:'아직 ‘준비 중’입니다.'}]),
  ...(no.length?[{t:`비어 있는 화면: ${[...new Set(no)].join(', ')}. 수업할 때 나오지 않습니다.`}]:[]),
  ...quizErrs(l).map(t=>({t})),
  ...left.map(m=>({t:`자료함에 있는 ‘${m.title}’ 자료가 빠져 있습니다.`,m:m.id})),
  ...(!l.mats.length&&!left.length?[{t:'PPT나 학습지가 없습니다.'}]:[])];
}
/* 점검할 날: 오늘 수업이 남아 있으면 오늘, 다 마쳤으면 다음 수업일 */
function checkDay(){
 const on=x=>CLASSES[x.v]&&x.rec?.st!=='done';
 for(let i=0,d=workday();i<14;i++,d=addDay(d,1)){const g=d.getDay();if(g&&g<6&&dayList(d).some(on))return d}
 return null;
}
function readyBox(){
 const d=checkDay();if(!d)return'';
 const ds=iso(d), groups=new Map(), none=[], over=[];
 for(const x of dayList(d)){if(!CLASSES[x.v]||x.rec?.st==='done')continue;
  if(!x.plan){over.push(`${ban(x.v)}(${x.p}교시)`);continue}
  const l=lessonFor(x.plan,x.v,ds);if(!l){none.push({x});continue}
  groups.has(l)?groups.get(l).push(x):groups.set(l,[x])}
 const who=a=>a.map(x=>`${ban(x.v)}(${x.p}교시)`).join(', ');
 const rows=[...groups].map(([l,a])=>{const e=lessonIssues(l);return`<li class="${e.length?'warn':'fine'}"><p class="muted">${who(a)}</p><h3>${e.length?'⚠️':'✅'} ${esc(l.title)}</h3>${e.length?`<ul class="lack">${e.map(v=>`<li><span>${esc(v.t)}</span>${v.m?`<button class="btn" data-act="matPut" data-id="${l.id}" data-m="${v.m}" aria-label="${esc(M(v.m).title)} 수업에 넣기">넣기</button>`:''}</li>`).join('')}</ul><button class="btn" data-act="edit" data-id="${l.id}">고치기</button>`:'<p class="muted">빠진 것이 없습니다.</p>'}</li>`});
 return`<section class="panel ready"><h2>${em('🔎')}수업 전 점검 <span class="muted" style="font-weight:400">${day(ds)}</span></h2><ul class="check-list">${rows.join('')}${none.map(({x})=>`<li class="warn"><p class="muted">${who([x])}</p><h3>⚠️ ${esc(x.plan.title)}</h3><p>진도에 맞는 수업이 아직 없습니다.</p></li>`).join('')}${over.length?`<li class="warn"><p class="muted">${over.join(', ')}</p><p>⚠️ 진도표에 남은 차시가 없습니다.</p></li>`:''}</ul></section>`;
}
/* 백업 알림: 이 컴퓨터에서 백업한 지 14일이 지났거나 한 적이 없을 때. ‘나중에’를 누르면 3일 뒤 다시 알린다 */
const BK_DAYS=14, BK_LATER='korean-teacher-backup-later';
function backupBox(){
 const b=S.settings.lastBackup, age=b?Math.round((new Date(iso(Date.now()))-new Date(b))/DAY):null;
 if(!S.lessons.length&&!S.mats.length||age!==null&&age<BK_DAYS)return'';
 try{if(+localStorage.getItem(BK_LATER)>Date.now())return''}catch{}
 return`<section class="panel backup" aria-label="백업 알림"><p><b>💾 ${age===null?'이 컴퓨터에서 아직 백업한 적이 없습니다.':`백업한 지 ${age}일이 지났습니다.`}</b><br><span class="muted">시간표, 진도, 자료, 수업을 파일 하나로 내려받아 두세요.</span></p><div class="acts"><button class="btn main" data-act="backup">백업 내려받기</button><button class="btn" data-act="backupLater">나중에</button></div></section>`;
}
Object.assign(ACT,{
 backupLater(){try{localStorage.setItem(BK_LATER,Date.now()+3*DAY)}catch{}render();toast('3일 뒤에 다시 알려 드리겠습니다.')},
 /* 빠진 자료를 수업의 마지막 자료 화면 뒤에 넣는다. 비어 있는 자료 화면이 있으면 거기에 넣는다 */
 matPut(d){const l=L(d.id),a=l.screens,e=a.find(s=>s.k==='mat'&&isBlank(s));
  if(e)e.mid=d.m;else{const i=a.findLastIndex(s=>s.k==='mat'),j=i<0?a.findLastIndex(s=>s.k==='ask'):i;a.splice(j+1,0,{...newScreen('mat'),mid:d.m})}
  l.mats=screenMats(l);render();toast(`‘${M(d.m).title}’ 자료를 수업에 넣었습니다.`)}
});
