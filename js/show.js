/* 수업 진행 화면: 교실 화면에 띄워 한 장씩 넘긴다. S.show={id,i,c,open,from,draft} draft는 저장 전 미리 보기 */
const SIZES=[22,26,30,36,42,50,60];
let size=2;try{const n=parseInt(localStorage.getItem('korean-teacher-size'));if(SIZES[n])size=n}catch{}
/* 지금 시각에 맞는 반: 이 수업을 듣는 반 가운데 10분 안에 시작했거나 이미 시작한 마지막 교시 */
function nowClass(cs){
 const t=new Date(Date.now()+6e5), hm=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'), g=new Date().getDay();
 if(!g||g===6)return cs[0]||'';
 const a=PER.map(p=>({p,v:slot(new Date(),p)})).filter(x=>cs.includes(x.v));
 return(a.filter(x=>TIME[x.p-1]<=hm).pop()||a[0]||{v:cs[0]||''}).v;
}
/* 시간표에서 연 반은 수업에 적힌 학급이 아니어도 넣는다 */
const showClasses=l=>l.cls.length?S.classes.filter(c=>l.cls.includes(c)||c===S.show?.c):S.classes;
/* 오늘 하기로 한 반이 있으면 그 반 가운데서 고른다 */
const todayClasses=l=>{const a=clsOn(l,iso(Date.now()));return a.length?a:showClasses(l)};
const showing=()=>S.show.draft?S.edit:L(S.show.id);
const slides=l=>[{k:'cover'},...l.screens.filter(x=>!isBlank(x)).flatMap(slidesOf),...(S.show?.draft?[]:[{k:'end'}])];
const slidesOf=x=>x.k==='quiz'?x.items.filter(q=>q.q.trim()).map((q,n,a)=>({k:'quiz',s:x,q,n,of:a.length})):[{k:x.k,s:x}];
const revealed=k=>!!S.show?.open[k];
const answerBtn=(k,t)=>`<p><button class="btn big" data-act="answer" data-k="${k}" aria-expanded="${revealed(k)}">${t} ${revealed(k)?'가리기':'보기'}</button></p>`;
const timerBox=x=>x.min?`<div class="timer"><output class="tm" role="timer"></output><div class="acts">${[5,10,15,20].map(n=>`<button class="btn" data-act="tmSet" data-n="${n}">${n}분</button>`).join('')}<button class="btn" data-act="tmAdd">1분 더</button><button class="btn main tmgo" data-act="tmGo"></button></div></div>`:'';
const bodyBox=x=>x.body.trim()?`<div class="pre">${esc(x.body)}</div>`:'';
const SLIDE={
 cover(l){
  const todo=l.screens.filter(x=>!isBlank(x)&&x.k!=='ask').map(screenName);
  return`<div class="cover" style="${art(l.area)}">${area(l.area)}<h1>${esc(l.title)}</h1>${todo.length?`<ol>${todo.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:''}</div>`;
 },
 text:(l,{s})=>`<h1>${esc(s.title)}</h1>${bodyBox(s)}`,
 ask:(l,{s})=>`<p class="qn">🤔 생각해 봅시다</p><h1 class="q big">${esc(s.title)}</h1>${s.body.trim()?answerBtn(s.id,'예시 답')+(revealed(s.id)?`<div class="why pre">${esc(s.body)}</div>`:''):''}`,
 mat(l,{s}){const m=M(s.mid);return`<h1>${esc(m.title)}</h1>${m.link?`<p><a class="btn big" href="${esc(m.link)}" target="_blank" rel="noopener noreferrer">${{'영상':'영상','캔바':'캔바 자료','드라이브':'드라이브 자료'}[matKind({link:m.link})]||'링크'} 열기</a></p>`:''}${m.body?`<div class="poem">${esc(m.body)}</div>`:''}`},
 act:(l,{s})=>`<h1>${em('🙌')}${esc(s.title||'활동')}</h1>${timerBox(s)}${bodyBox(s)}`,
 write(l,{s}){const r=s.rubric.filter(x=>x.name.trim());return`<h1>${em('✍️')}${esc(s.title||'글쓰기')}</h1>${timerBox(s)}${bodyBox(s)}${r.length?`<h2>채점 기준</h2><ul class="rubric">${r.map(x=>`<li><b>${esc(x.name)}</b><span>${esc(x.desc)}</span><b>${x.max}점</b></li>`).join('')}</ul>`:''}`},
 quiz(l,{s,q,n,of}){const k=s.id+'-'+n,on=revealed(k);
  return`<p class="qn">🎯 퀴즈 ${n+1} / ${of}</p><h1 class="q">${esc(q.q)}</h1><ol class="opts">${q.opts.map((o,j)=>({o,j})).filter(x=>x.o.trim()).map(({o,j},i)=>`<li class="${on?j===q.ans?'right':'dim':''}"><span>${'①②③④'[i]}</span><span>${esc(o)}${on&&j===q.ans?' <b>✅ 정답</b>':''}</span></li>`).join('')}</ol>${answerBtn(k,'정답')}${on&&q.why?`<p class="why">${esc(q.why)}</p>`:''}`},
 end(l){
  const cs=showClasses(l), c=S.show.c, today=iso(Date.now());
  if(!cs.length)return`<h1>${em('🎉')}수업 마무리</h1><p>설정에서 학급을 추가하면 여기서 진도를 적을 수 있습니다.</p>`;
  const st=p=>S.prog[c+'|'+p.id], rec=S.plan.filter(p=>st(p)?.date===today), next=S.plan.find(p=>st(p)?.st!=='done'&&!rec.includes(p));
  const row=(p,t,b,main)=>`<li><div><p class="muted">${t}</p><b>${esc(p.title)}</b></div><button class="btn ${main?'main':''}" data-act="cell" data-c="${c}" data-id="${p.id}" data-date="${today}">${b}</button></li>`;
  return`<h1>${em('🎉')}수업 마무리</h1><div class="acts" role="group" aria-label="진도를 적을 반">${cs.map(x=>`<button class="btn ${x===c?'main':''}" data-act="showCls" data-c="${x}" aria-pressed="${x===c}">${ban(x)}</button>`).join('')}</div><ul class="rows endrows">${rec.map(p=>row(p,`오늘 기록함 · ${st(p).st==='done'?'완료':'진행 중'}${st(p).note?' · '+esc(st(p).note):''}`,'고치기')).join('')}${next?row(next,rec.length?'다음 차시':'이어서 할 차시','진도 적기',!rec.length):`<li><p>${S.plan.length?'남은 차시가 없습니다.':'진도표에 차시를 추가하면 여기서 진도를 적을 수 있습니다.'}</p></li>`}</ul>`;
 }
};
function stage(){
 const l=showing(), a=slides(l), i=S.show.i=Math.min(S.show.i,a.length-1), x=a[i].s;
 /* 다른 활동으로 넘어오면 그 활동에 정해 둔 시간으로 맞춘다. 가고 있는 타이머는 건드리지 않는다 */
 if(x?.min&&!TM.end&&TM.of!==x.id){TM.of=x.id;TM.left=x.min*6e4}
 return`<div class="stage" style="--fs:${SIZES[size]}px"><header><span class="stitle">${i?esc(l.title):''}</span><output class="tm mini" ${x?.min?'hidden':''}></output><div class="acts"><button class="btn" data-act="size" data-n="-1" aria-label="글자 작게" ${size?'':'disabled'}>가−</button><button class="btn" data-act="size" data-n="1" aria-label="글자 크게" ${size<SIZES.length-1?'':'disabled'}>가+</button>${floatBtn()}${document.fullscreenEnabled?`<button class="btn" data-act="full">${document.fullscreenElement?'전체 화면 끄기':'전체 화면'}</button>`:''}<button class="btn" data-act="showEnd">${S.show.draft?'편집으로 돌아가기':'수업 화면 닫기'}</button></div></header>
 <main class="slide s-${a[i].k}">${SLIDE[a[i].k](l,a[i])}</main>
 <footer><button class="btn" data-act="turn" data-n="-1" ${i?'':'disabled'}>이전</button><span>${i+1} / ${a.length}</span><button class="btn main" data-act="turn" data-n="1" ${i<a.length-1?'':'disabled'}>다음</button></footer></div>`;
}
/* 타이머: 화면을 다시 그리지 않고 숫자만 바꾼다. 장을 넘겨도 계속 간다 */
const TM={left:6e5,end:0,id:null,of:''};
/* 다른 탭(캔바, 유튜브)을 보는 동안 브라우저가 이 탭의 시계를 늦추므로 워커에서 잰다 */
const TICK=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'}));
function ticker(f){try{const w=new Worker(TICK);w.onmessage=f;return()=>w.terminate()}catch{const i=setInterval(f,250);return()=>clearInterval(i)}}
function tmSound(){try{audio??=new AudioContext();audio.resume()}catch{}}
const tmLeft=()=>TM.end?Math.max(0,TM.end-Date.now()):TM.left;
function tmPaint(){
 const s=Math.ceil(tmLeft()/1000), t=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const f=FT.win?.document;f?.body.classList.toggle('over',!s);
 [...document.querySelectorAll('.tm:not(.pv .tm)'),...(f?f.querySelectorAll('.tm'):[])].forEach(e=>{const mini=e.classList.contains('mini');e.textContent=mini&&!TM.end&&s?'':s?t:'시간 끝';e.classList.toggle('over',!s)});
 for(const b of[$('.tmgo'),f?.querySelector('.tmgo')])if(b){b.textContent=TM.end?'잠깐 멈춤':'시작';b.disabled=!s}
}
function tmStop(){TM.left=tmLeft();TM.end=0;TM.id?.();TM.id=null}
function tmRun(){TM.id?.();TM.end=Date.now()+TM.left;TM.id=ticker(()=>{if(!TM.end)return;if(!tmLeft()){tmStop();beep()}tmPaint()})}
let audio;
function beep(){try{[0,.35,.7].forEach(d=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+d;o.frequency.value=880;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.3)})}catch{}}
Object.assign(ACT,{
 show(d){const l=L(d.id);tmReset();S.show={id:l.id,i:0,c:d.c||nowClass(d.cs?d.cs.split(','):todayClasses(l)),open:{},from:S.view};render(true)},
 preview(){const x=S.edit.screens.find(s=>s.id===S.sel);tmReset();S.show={id:S.edit.id,draft:true,i:0,c:'',open:{},from:'lessons'};S.show.i=Math.max(0,slides(S.edit).findIndex(a=>a.s&&a.s===x));render(true)},
 showEnd(){if(!FT.win)tmStop();if(document.fullscreenElement)document.exitFullscreen();S.view=S.show.from;S.show=null;render(true)},
 turn(d){const n=S.show.i+(+d.n);if(n<0||n>=slides(showing()).length)return;S.show.i=n;render(true)},
 answer(d){S.show.open[d.k]=!S.show.open[d.k];render();$('[data-act=answer]').focus()},
 showCls(d){S.show.c=d.c;render();$(`[data-act=showCls][data-c="${d.c}"]`).focus()},
 size(d){size=Math.min(SIZES.length-1,Math.max(0,size+(+d.n)));try{localStorage.setItem('korean-teacher-size',size)}catch{}render();$(`[data-act=size][data-n="${d.n}"]`).focus()},
 full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('전체 화면으로 바꾸지 못했습니다. F11 키를 눌러 보세요.'))},
 tmSet(d){tmStop();TM.left=d.n*6e4;tmPaint()},
 tmAdd(){if(TM.end)TM.end+=6e4;else TM.left+=6e4;tmPaint()},
 tmGo(){if(TM.end)tmStop();else{tmSound();tmRun()}tmPaint()}
});
document.addEventListener('fullscreenchange',()=>{const b=$('[data-act=full]');if(b)b.textContent=document.fullscreenElement?'전체 화면 끄기':'전체 화면'});
/* 화살표로 넘기고, 발표용 리모컨(PageUp·PageDown)은 긴 글을 끝까지 내린 뒤에 넘긴다 */
document.addEventListener('keydown',e=>{
 if(!S?.show||$('#pd').open||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 const r=document.documentElement, bottom=scrollY+innerHeight>=r.scrollHeight-4;
 const n=e.key==='ArrowRight'||e.key==='PageDown'&&bottom?1:e.key==='ArrowLeft'||e.key==='PageUp'&&scrollY<4?-1:0;
 if(n){e.preventDefault();ACT.turn({n})}
});
