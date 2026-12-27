/* 수업 진행 화면: 교실 화면에 띄워 한 장씩 넘긴다. S.show={id,i,c,open,from} */
const SIZES=[22,26,30,36,42,50,60];
let size=2;try{const n=parseInt(localStorage.getItem('korean-teacher-size'));if(SIZES[n])size=n}catch{}
/* 지금 시각에 맞는 반: 이 수업을 듣는 반 가운데 10분 안에 시작했거나 이미 시작한 마지막 교시 */
function nowClass(cs){
 const t=new Date(Date.now()+6e5), hm=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'), g=new Date().getDay();
 if(!g||g===6)return cs[0]||'';
 const a=PER.map(p=>({p,v:slot(new Date(),p)})).filter(x=>cs.includes(x.v));
 return(a.filter(x=>TIME[x.p-1]<=hm).pop()||a[0]||{v:cs[0]||''}).v;
}
const showClasses=l=>l.cls.length?S.classes.filter(c=>l.cls.includes(c)):S.classes;
const slides=l=>[{k:'cover'},...l.mats.map(M).filter(Boolean).map(m=>({k:'mat',m})),...(l.task.on?[{k:'task'}]:[]),...l.quiz.map((q,n)=>({k:'quiz',q,n})),{k:'end'}];
const SLIDE={
 cover(l){
  const todo=[...l.mats.map(M).filter(Boolean).map(m=>m.title),...(l.task.on?[l.task.title||'글쓰기']:[]),...(l.quiz.length?[`퀴즈 ${l.quiz.length}문항`]:[])];
  return`<div class="cover" style="background:${AREA[l.area]}">${area(l.area)}<h1>${esc(l.title)}</h1>${todo.length?`<ol>${todo.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:''}</div>`;
 },
 mat:(l,{m})=>`<h1>${esc(m.title)}</h1>${m.link?`<p><a class="btn big" href="${esc(m.link)}" target="_blank" rel="noopener noreferrer">${{'영상':'영상','캔바':'캔바 자료','드라이브':'드라이브 자료'}[matKind({link:m.link})]||'링크'} 열기</a></p>`:''}${m.body?`<div class="poem">${esc(m.body)}</div>`:''}`,
 task:l=>`<h1>${esc(l.task.title||'글쓰기')}</h1><div class="timer"><output class="tm" role="timer"></output><div class="acts">${[5,10,15,20].map(n=>`<button class="btn" data-act="tmSet" data-n="${n}">${n}분</button>`).join('')}<button class="btn" data-act="tmAdd">1분 더</button><button class="btn main tmgo" data-act="tmGo"></button></div></div>${l.task.prompt?`<div class="pre">${esc(l.task.prompt)}</div>`:''}${l.task.rubric.length?`<h2>채점 기준</h2><ul class="rubric">${l.task.rubric.map(r=>`<li><b>${esc(r.name)}</b><span>${esc(r.desc)}</span><b>${r.max}점</b></li>`).join('')}</ul>`:''}`,
 quiz(l,{q,n}){const on=!!S.show.open[n];
  return`<p class="qn">퀴즈 ${n+1} / ${l.quiz.length}</p><h1 class="q">${esc(q.q)}</h1><ol class="opts">${q.opts.map((o,j)=>`<li class="${on?j===q.ans?'right':'dim':''}"><span>${'①②③④'[j]}</span><span>${esc(o)}${on&&j===q.ans?' <b>정답</b>':''}</span></li>`).join('')}</ol><p><button class="btn big" data-act="answer" data-n="${n}" aria-expanded="${on}">${on?'정답 가리기':'정답 보기'}</button></p>${on&&q.why?`<p class="why">${esc(q.why)}</p>`:''}`},
 end(l){
  const cs=showClasses(l), c=S.show.c, today=iso(Date.now());
  if(!cs.length)return`<h1>수업 마무리</h1><p>설정에서 학급을 추가하면 여기서 진도를 적을 수 있습니다.</p>`;
  const st=p=>S.prog[c+'|'+p.id], rec=S.plan.filter(p=>st(p)?.date===today), next=S.plan.find(p=>st(p)?.st!=='done'&&!rec.includes(p));
  const row=(p,t,b,main)=>`<li><div><p class="muted">${t}</p><b>${esc(p.title)}</b></div><button class="btn ${main?'main':''}" data-act="cell" data-c="${c}" data-id="${p.id}" data-date="${today}">${b}</button></li>`;
  return`<h1>수업 마무리</h1><div class="acts" role="group" aria-label="진도를 적을 반">${cs.map(x=>`<button class="btn ${x===c?'main':''}" data-act="showCls" data-c="${x}" aria-pressed="${x===c}">${ban(x)}</button>`).join('')}</div><ul class="rows endrows">${rec.map(p=>row(p,`오늘 기록함 · ${st(p).st==='done'?'완료':'진행 중'}${st(p).note?' · '+esc(st(p).note):''}`,'고치기')).join('')}${next?row(next,rec.length?'다음 차시':'이어서 할 차시','진도 적기',!rec.length):`<li><p>${S.plan.length?'남은 차시가 없습니다.':'진도표에 차시를 추가하면 여기서 진도를 적을 수 있습니다.'}</p></li>`}</ul>`;
 }
};
function stage(){
 const l=L(S.show.id), a=slides(l), i=S.show.i=Math.min(S.show.i,a.length-1);
 return`<div class="stage" style="--fs:${SIZES[size]}px"><header><span class="stitle">${i?esc(l.title):''}</span><output class="tm mini" ${a[i].k==='task'?'hidden':''}></output><div class="acts"><button class="btn" data-act="size" data-n="-1" aria-label="글자 작게" ${size?'':'disabled'}>가−</button><button class="btn" data-act="size" data-n="1" aria-label="글자 크게" ${size<SIZES.length-1?'':'disabled'}>가+</button>${document.fullscreenEnabled?`<button class="btn" data-act="full">${document.fullscreenElement?'전체 화면 끄기':'전체 화면'}</button>`:''}<button class="btn" data-act="showEnd">수업 화면 닫기</button></div></header>
 <main class="slide s-${a[i].k}">${SLIDE[a[i].k](l,a[i])}</main>
 <footer><button class="btn" data-act="turn" data-n="-1" ${i?'':'disabled'}>이전</button><span>${i+1} / ${a.length}</span><button class="btn main" data-act="turn" data-n="1" ${i<a.length-1?'':'disabled'}>다음</button></footer></div>`;
}
/* 타이머: 화면을 다시 그리지 않고 숫자만 바꾼다. 장을 넘겨도 계속 간다 */
const TM={left:6e5,end:0,id:0};
const tmLeft=()=>TM.end?Math.max(0,TM.end-Date.now()):TM.left;
function tmPaint(){
 const s=Math.ceil(tmLeft()/1000), t=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 document.querySelectorAll('.tm').forEach(e=>{const mini=e.classList.contains('mini');e.textContent=mini&&!TM.end&&s?'':s?t:'시간 끝';e.classList.toggle('over',!s)});
 const b=$('.tmgo');if(b){b.textContent=TM.end?'잠깐 멈춤':'시작';b.disabled=!s}
}
function tmStop(){TM.left=tmLeft();TM.end=0;clearInterval(TM.id)}
function tmRun(){clearInterval(TM.id);TM.end=Date.now()+TM.left;TM.id=setInterval(()=>{if(!tmLeft()){tmStop();beep()}tmPaint()},250)}
let audio;
function beep(){try{[0,.35,.7].forEach(d=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+d;o.frequency.value=880;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.3)})}catch{}}
Object.assign(ACT,{
 show(d){const l=L(d.id);tmStop();TM.left=6e5;S.show={id:l.id,i:0,c:nowClass(showClasses(l)),open:{},from:S.view};render(true)},
 showEnd(){tmStop();if(document.fullscreenElement)document.exitFullscreen();S.view=S.show.from;S.show=null;render(true)},
 turn(d){const n=S.show.i+(+d.n);if(n<0||n>=slides(L(S.show.id)).length)return;S.show.i=n;render(true)},
 answer(d){S.show.open[d.n]=!S.show.open[d.n];render();$('[data-act=answer]').focus()},
 showCls(d){S.show.c=d.c;render();$(`[data-act=showCls][data-c="${d.c}"]`).focus()},
 size(d){size=Math.min(SIZES.length-1,Math.max(0,size+(+d.n)));try{localStorage.setItem('korean-teacher-size',size)}catch{}render();$(`[data-act=size][data-n="${d.n}"]`).focus()},
 full(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('전체 화면으로 바꾸지 못했습니다. F11 키를 눌러 보세요.'))},
 tmSet(d){tmStop();TM.left=d.n*6e4;tmPaint()},
 tmAdd(){if(TM.end)TM.end+=6e4;else TM.left+=6e4;tmPaint()},
 tmGo(){if(TM.end)tmStop();else{try{audio??=new AudioContext();audio.resume()}catch{}tmRun()}tmPaint()}
});
document.addEventListener('fullscreenchange',()=>{const b=$('[data-act=full]');if(b)b.textContent=document.fullscreenElement?'전체 화면 끄기':'전체 화면'});
/* 화살표로 넘기고, 발표용 리모컨(PageUp·PageDown)은 긴 글을 끝까지 내린 뒤에 넘긴다 */
document.addEventListener('keydown',e=>{
 if(!S?.show||$('#pd').open||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 const r=document.documentElement, bottom=scrollY+innerHeight>=r.scrollHeight-4;
 const n=e.key==='ArrowRight'||e.key==='PageDown'&&bottom?1:e.key==='ArrowLeft'||e.key==='PageUp'&&scrollY<4?-1:0;
 if(n){e.preventDefault();ACT.turn({n})}
});
