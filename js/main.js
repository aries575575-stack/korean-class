/* 화면 그리기와 입력 처리 */
const VIEWS={home:['홈','🏠',home],shelf:['수업','📚',shelf],mats:['수업 자료함','🗂️',mats],lessons:['수업 만들기','✏️',lessons],progress:['수업 진도표','📈',progress],settings:['설정','⚙️',settings]};
function home(){
 const d=workday(), w=iso(d), now=w===iso(Date.now()), ls=kitList(d), list=dayList(d), n=list.length, fin=list.filter(x=>x.rec?.st==='done').length;
 const say=!n?'수업이 없는 날이에요 ☕':!now?`수업 ${n}개가 기다리고 있어요 🗓️`:fin===n?`오늘 수업 ${n}개를 모두 마쳤어요 🎉`:fin?`수업 ${n}개 가운데 ${fin}개를 마쳤어요 👏`:`오늘은 수업이 ${n}개 있어요 💪`;
 return`<div class="home"><div class="mid"><section class="hero"><p class="pill">${now?'☀️ 오늘':'⏭️ 다음 수업일'}</p><h1>${day(w)} ${DOW[d.getDay()-1]}요일</h1><p class="say">${say}</p>${now&&n?`<div class="bar"><i style="width:${fin/n*100}%"></i></div>`:''}<div class="acts"><button class="btn" data-act="new">✏️ 새 수업 만들기</button>${floatBtn()}</div></section>${todayCards(d)}${backupBox()}${timetable()}</div>
 <div class="stack right"><section class="panel kit"><h2>${em('🎒')}${now?'오늘':day(w)} 수업 자료</h2><ul>${ls.map(([l,cs])=>`<li style="${art(l.area)}"><p>${STICKER[l.area]} ${esc(l.area)} · ${cs.length?cs.map(ban).join(', '):cnames(l)}${l.ready?'':' · 준비 중'}</p><h3>${esc(l.title)}</h3><div class="acts"><button class="btn main" data-act="show" data-id="${l.id}" ${cs.length?`data-cs="${cs}"`:''}>수업 시작</button><button class="btn" data-act="edit" data-id="${l.id}">고치기</button></div></li>`).join('')||`<li class="none">${empty(n&&fin===n?'오늘 수업을 모두 마쳤습니다.':'진도에 맞는 수업이 없습니다.')}</li>`}</ul></section></div>
 <div class="stack left">${S.plan.length&&S.classes.length?`<section class="panel pace"><h2>${em('📈')}반별 진도</h2><ul class="mini">${S.classes.map((c,i)=>`<li style="--c:${TINT[i%5]}"><b>${ban(c)}</b><div class="bar"><i style="width:${pdone(c)/S.plan.length*100}%"></i></div><span>${pdone(c)} / ${S.plan.length}</span></li>`).join('')}</ul></section>`:''}${readyBox()}</div></div>`;
}
function render(focus){
 if(S.show&&!showing())S.show=null;
 document.body.classList.toggle('show',!!S.show);
 $('#app').innerHTML=S.show?stage():`<div class="shell"><header class="top"><b class="brand">${mark()}명냥이 국어 연구방</b><nav class="nav" aria-label="메뉴">${Object.entries(VIEWS).map(([v,[t,e]])=>`<button data-act="view" data-v="${v}" ${S.view===v?'aria-current="page"':''}>${em(e)}${t}</button>`).join('')}</nav></header><main>${VIEWS[S.view][2]()}</main></div>`;
 const cur=$('.nav [aria-current]');if(cur)cur.parentNode.scrollLeft=cur.offsetLeft-60; /* 휴대폰에서 지금 메뉴가 잘리지 않게 */
 if(S.show)tmPaint();else if(S.edit)paintPreview();
 save();
 if(focus){scrollTo(0,0);const h=$('#app h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
}
function save(){Store.save()}
Object.assign(ACT,MAT_ACT,LES_ACT,SET_ACT,{
 view(d){if(!leaveOk())return;S.edit=S.medit=null;S.dirty=false;S.view=d.v;render(true)},
 allCls(){S.edit.cls=S.edit.cls.length===S.classes.length?[]:[...S.classes];S.dirty=true;render();$('[data-act=allCls]').focus()}
});
const FORM={mat:MAT_FORM,...SET_FORM};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)ACT[b.dataset.act](b.dataset)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;FORM[f.dataset.form]?.(f,new FormData(f),m=>{f.querySelector('.err').textContent=m})});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){S.q=t.value;S.mp=0;$('#mlist').innerHTML=matList()}
 else if(t.dataset.b&&S.edit){const p=t.dataset.b.split('.'),k=p.pop();p.reduce((o,x)=>o[x],S.edit)[k]='num'in t.dataset?+t.value:t.value;S.dirty=true;if(k==='date')paintDates();paintPreview()}
});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='fa'||t.id==='fg'){S[t.id]=t.value;S.mp=0;$('#mlist').innerHTML=matList()}
 else if(t.dataset.list){const k=t.dataset.list,a=S.edit[k];if(t.checked)a.push(t.value);else a.splice(a.indexOf(t.value),1);S.dirty=true;$('[data-act=allCls]').textContent=allPicked();if(k==='cls')paintDates()}
});
/* 저장 상태 줄 */
function showStatus(){
 const n=$('#notice'), s=Store.status;
 n.className='notice'+(s==='error'||s==='auth'?' bad':'');
 n.innerHTML=s==='saved'?'저장됨':s==='saving'?'저장하는 중…'
  :s==='auth'?'로그인이 끝나 저장하지 못했습니다. 창을 닫지 마세요. <button class="btn" data-act="relogin">다시 로그인</button>'
  :`저장하지 못했습니다. ${Store.msg?esc(Store.msg):'인터넷 연결을 확인하세요.'} 창을 닫지 마세요. <button class="btn" data-act="retry">다시 저장</button>`;
}
/* 아직 저장하지 않은 입력이 있는지 */
const typing=()=>!!S.show||!!S.edit||!!S.medit||$('#pd').open||[...document.querySelectorAll('#app input:not(#q):not([type=file]),#app textarea')].some(e=>e.type==='checkbox'||e.type==='radio'?e.checked!==e.defaultChecked:e.value!==e.defaultValue);

/* 로그인 */
const loginForm=again=>`<form data-form="${again?'relogin':'login'}" class="stack" style="gap:16px"><div class="acts">${mark()}<h1 id="pdt">${again?'다시 로그인':'명냥이 국어 연구방'}</h1></div><div><label for="em">이메일</label><input id="em" name="email" type="email" autocomplete="username" required value="${again?esc(Store.email):''}"></div><div><label for="pw">비밀번호</label><input id="pw" name="password" type="password" autocomplete="current-password" required></div><label class="check"><input type="checkbox" name="keep">이 기기에서 로그인 유지</label><p class="muted">함께 쓰는 컴퓨터에서는 선택하지 마세요.</p><p class="err" role="alert"></p><button class="btn main">로그인</button></form>`;
function showLogin(){$('#notice').hidden=true;$('#app').innerHTML=`<main class="login"><section class="panel">${loginForm(false)}</section></main>`}
async function start(){
 $('#notice').hidden=true;$('#app').innerHTML='<main class="login"><p role="status">수업 자료를 불러오는 중입니다…</p></main>';
 try{
  const fresh=await Store.open();Store.email=Api.session.email;
  $('#notice').hidden=false;showStatus();render(true);
  if(fresh)toast('처음 오셨네요. 설정에서 가르치는 학급부터 추가하세요.');
 }catch(e){
  if(e.status===401)return showLogin();
  $('#app').innerHTML=`<main class="login"><section class="panel stack"><h1>자료를 불러오지 못했습니다</h1><p>${e instanceof ApiError&&e.status===0?'인터넷 연결을 확인하세요. 오래 쓰지 않았다면 Supabase에서 프로젝트가 멈췄는지 확인하세요.':esc(e.message)}</p><div class="acts"><button class="btn main" data-act="reopen">다시 불러오기</button><button class="btn" data-act="logout">로그아웃</button></div></section></main>`;
 }
}
async function doLogin(f,d,err,again){
 const b=f.querySelector('button');b.disabled=true;err('');
 try{await Api.login(d.get('email').trim(),d.get('password'),!!d.get('keep'),again?Store.uid:null)}
 catch(e){b.disabled=false;f.querySelector('[type=password]').value='';return err(loginError(e))}
 if(again){$('#pd').close();$('#pd').innerHTML='';Store.set('saving');Store.flush()}else start();
}
Object.assign(FORM,{login:(f,d,err)=>doLogin(f,d,err,false),relogin:(f,d,err)=>doLogin(f,d,err,true)});
Object.assign(ACT,{
 retry(){Store.flush()}, reopen(){start()},
 relogin(){$('#pd').innerHTML=loginForm(true);$('#pd').showModal()},
 async logout(){if(Store.ready){if(Store.pending()||(S.edit&&S.dirty)){if(!confirm('아직 저장하지 않은 내용이 있습니다. 버리고 로그아웃할까요?'))return}Store.ready=false;S.dirty=false}await Api.logout();location.reload()}
});
addEventListener('beforeunload',e=>{if(Store.ready&&(Store.pending()||(S.edit&&S.dirty)))e.preventDefault()});
addEventListener('online',()=>{if(Store.status==='error')Store.flush()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-Store.pulled>30000)Store.pull()});
/* 예상하지 못한 오류로 화면이 멈추지 않게, 수업 화면을 닫고 알린다 */
addEventListener('error',e=>{if(!e.error)return;if(typeof S==='object'&&S?.show){S.view=S.show.from||'home';S.show=null;try{render(true)}catch{}}toast('문제가 생겼습니다. 사이트를 새로 고쳐 주세요. ('+e.message.slice(0,80)+')')});
Api.session=Api.read();
if(Api.session)start();else showLogin();
