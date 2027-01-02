/* 설정: 학급, 안내 문구, 백업 */
function settings(){
 const b=S.settings.lastBackup;
 return`<div class="head"><h1>${em('⚙️')}설정</h1><div class="acts"><span class="muted">${esc(Store.email)}</span><button class="btn" data-act="logout">로그아웃</button></div></div><div class="two"><div class="stack">
 <section class="panel"><h2>${em('🧑‍🏫')}학급</h2><ul class="rows">${S.classes.map(c=>`<li><div><b>${CLASSES[c].name}</b></div><button class="btn red" data-act="clsDel" data-id="${c}" aria-label="${CLASSES[c].name} 삭제">삭제</button></li>`).join('')||`<li>${empty('가르치는 학급을 추가하세요.')}</li>`}</ul>
 <form data-form="cls" class="fields" style="margin-top:16px;align-items:end"><div><label for="cg">학년</label><select id="cg" name="g">${[1,2,3].map(g=>opt(String(g),g+'학년','2')).join('')}</select></div><div><label for="cn">반</label><input id="cn" name="n" type="text" placeholder="예: 1-9 또는 3, 5" required></div><p class="err wide" role="alert"></p><div class="wide"><button class="btn main">학급 추가</button></div></form></section>
 <section class="panel"><h2>${em('💡')}진도표 안내 문구</h2><form data-form="note" class="stack" style="gap:10px"><div><label for="pn">진도표 제목 아래에 보일 글</label><input id="pn" name="note" type="text" maxlength="80" value="${esc(S.settings.planNote)}"></div><div><button class="btn">문구 저장</button></div></form></section></div>
 <section class="panel"><h2>${em('💾')}백업</h2><p>시간표, 진도, 자료, 수업을 파일 하나로 내려받습니다.</p><p class="muted" style="margin:6px 0 12px">${b?`마지막 백업: ${day(b)}`:'아직 백업하지 않았습니다.'}</p><button class="btn main" data-act="backup">백업 내려받기</button>
 <form data-form="restore" class="stack" style="gap:10px;margin-top:24px"><div><label for="rf">백업 파일로 되돌리기</label><input id="rf" name="file" type="file" accept=".json,application/json" required></div><p class="muted">지금 앱에 있는 내용은 백업 파일의 내용으로 바뀝니다.</p><p class="err" role="alert"></p><div><button class="btn">되돌리기</button></div></form>
 <p class="muted" style="margin-top:24px">이 앱에는 학생 이름, 성적 같은 개인정보를 적지 마세요.</p></section></div>`;
}
const SET_ACT={
 clsDel(d){const c=d.id,p=Object.keys(S.prog).filter(k=>k.startsWith(c+'|')),t=Object.keys(S.tt).filter(k=>S.tt[k]===c),x=Object.keys(S.ttx).filter(k=>S.ttx[k]===c);
  if(!confirm(`${CLASSES[c].name}을 삭제할까요? 진도 기록 ${p.length}개와 시간표 ${t.length+x.length}칸도 지워집니다. 되돌릴 수 없습니다.`))return;
  p.forEach(k=>delete S.prog[k]);t.forEach(k=>delete S.tt[k]);x.forEach(k=>delete S.ttx[k]);S.lessons.forEach(l=>l.cls=l.cls.filter(v=>v!==c));S.classes=S.classes.filter(v=>v!==c);syncClasses();render();toast('학급을 삭제했습니다.')},
 backup(){S.settings.lastBackup=iso(Date.now());const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Store.data(),null,1)],{type:'application/json'}));a.download=`국어수업-백업-${S.settings.lastBackup}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);render();toast('백업 파일을 내려받았습니다.')}
};
const SET_FORM={
 cls(f,d,err){const g=d.get('g'),t=d.get('n').replace(/반/g,'').trim(),ns=[];
  for(const p of t.split(',')){const m=p.trim().match(/^(\d{1,2})(?:\s*[-~]\s*(\d{1,2}))?$/);if(!m||+m[1]<1||(m[2]&&+m[2]<+m[1])||+(m[2]||m[1])>30)return err('반을 1-9 또는 3, 5처럼 적어 주세요.');for(let i=+m[1];i<=+(m[2]||m[1]);i++)ns.push(g+'-'+i)}
  const add=[...new Set(ns)].filter(c=>!S.classes.includes(c));if(!add.length)return err('이미 있는 학급입니다.');
  S.classes=[...S.classes,...add].sort((a,b)=>{const[x,y]=a.split('-'),[z,w]=b.split('-');return x-z||y-w});syncClasses();render();toast(`${add.length}개 반을 추가했습니다.`)},
 note(f,d){S.settings.planNote=d.get('note').trim();render();toast('문구를 저장했습니다.')},
 async restore(f,d,err){let n;try{n=Store.validate(JSON.parse(await d.get('file').text()))}catch(e){return err('백업 파일을 읽지 못했습니다. '+(e instanceof SyntaxError?'파일이 손상되었을 수 있습니다.':e.message))}
  if(!confirm(`학급 ${n.classes.length}개, 자료 ${n.mats.length}개, 수업 ${n.lessons.length}개, 진도 기록 ${Object.keys(n.prog).length}개로 바꿀까요? 지금 내용은 사라집니다.`))return;
  S={...n,view:'home',q:'',fa:'',wo:0};syncClasses();render(true);toast('백업 내용으로 되돌렸습니다.')}
};
