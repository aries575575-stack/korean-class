/* 수업 화면의 종류와 모양. 화면은 lessons 표의 task 칸 안(screens)에 함께 저장한다.
   text·ask {title,body}, mat {mid}, act {title,body,min}, write {title,body,min,rubric}, quiz {items} */
const KIND={text:'글',ask:'질문',mat:'자료',act:'활동',write:'글쓰기',quiz:'퀴즈'};
const KEMO={text:'📝',ask:'🤔',mat:'📎',act:'🙌',write:'✍️',quiz:'🎯'};
const newScreen=(k,title)=>({id:'S'+uid(),k,...(k==='mat'?{mid:''}:k==='quiz'?{items:[]}:{title:title??({act:'활동',write:'글쓰기'}[k]||''),body:'',...(k==='act'||k==='write'?{min:10}:{}),...(k==='write'?{rubric:[]}:{})})});
/* 새 수업의 기본 틀 */
const TEMPLATE=()=>[newScreen('text','학습 목표'),newScreen('ask'),newScreen('mat'),newScreen('act'),newScreen('quiz'),newScreen('text','정리')];
/* 기본 제목만 있고 내용이 없는 화면도 빈 화면으로 본다 */
const isBlank=s=>s.k==='mat'?!s.mid||!M(s.mid):s.k==='quiz'?!s.items.some(q=>q.q.trim()):s.k==='ask'?!s.title.trim():!s.body.trim()&&!s.rubric?.length&&['','학습 목표','정리','활동','글쓰기'].includes(s.title.trim());
const screenName=s=>s.k==='mat'?M(s.mid)?.title||'자료 고르기':s.k==='quiz'?`퀴즈 ${s.items.filter(q=>q.q.trim()).length}문항`:s.title.trim()||(s.k==='ask'?'생각 열기':KIND[s.k]);
const screenMats=l=>[...new Set(l.screens.map(s=>s.mid).filter(Boolean))];
/* 화면 기능이 생기기 전에 만든 수업: 자료, 글쓰기, 퀴즈 순서로 화면을 만든다 */
const oldScreens=l=>[...(l.mats||[]).map((mid,i)=>({id:'m'+i,k:'mat',mid})),...(l.task?.on?[{id:'w',k:'write',title:l.task.title,body:l.task.prompt,min:10,rubric:l.task.rubric}]:[]),...(l.quiz?.length?[{id:'q',k:'quiz',items:l.quiz}]:[])];
/* 반마다 다른 날짜(dates)도 task 칸에 함께 저장한다. 없으면 적지 않는다 */
/* 저장할 때 예전 칸(글쓰기, 퀴즈)도 채워 두어 이전 판에서도 읽을 수 있게 한다 */
const screenRow=(a,dates)=>{const w=a.find(s=>s.k==='write');return{task:{on:!!w,title:(w?.title||'').slice(0,60),prompt:w?.body||'',rubric:w?.rubric||[],screens:a,...(Object.keys(dates).length?{dates}:{})},quiz:a.flatMap(s=>s.items||[])}};
