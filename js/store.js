/* 저장소. 화면의 자료(S)를 표의 행으로 바꾸고, 마지막으로 저장한 상태와 달라진 행만 Supabase에 보낸다. */
const TABLES=[ /* 부모 표가 먼저. settings는 첫 올리기가 끝났다는 표시라서 마지막 */
 ['classes',['id']],['materials',['id']],['plan_items',['id']],['lessons',['id']],['lesson_classes',['lesson_id','class_id']],['lesson_materials',['lesson_id','material_id']],
 ['progress',['class_id','plan_id']],['timetable',['weekday','period']],['timetable_changes',['on_date','period']],['settings',[]]];
const Store={
 UI_KEYS:['dirty','view','q','fa','fg','mp','edit','medit','pe','wo','show','sel'],
 status:'saved', base:null, ready:false, busy:false, pulled:0, uid:null,
 data(){return Object.fromEntries(Object.entries(S).filter(([k])=>!this.UI_KEYS.includes(k)))},
 toRows(raw){
  const d=this.validate(raw), who=v=>d.classes.includes(v)?{class_id:v,label:null}:{class_id:null,label:v||null};
  const cell=([k,v],f)=>{const[a,p]=k.split('|');return{...f(a),period:+p,...who(v)}};
  return{
   classes:d.classes.map((id,sort)=>({id,sort})),
   materials:d.mats.map(({at,...m})=>({...m,created_at:new Date(at).toISOString()})),
   plan_items:d.plan.map((p,sort)=>({...p,sort})),
   lessons:d.lessons.map(l=>({id:l.id,area:l.area,title:l.title,lesson_date:l.date||iso(Date.now()),ready:l.ready,...screenRow(l.screens,l.dates)})),
   lesson_classes:d.lessons.flatMap(l=>l.cls.map(class_id=>({lesson_id:l.id,class_id}))),
   lesson_materials:d.lessons.flatMap(l=>l.mats.map((material_id,sort)=>({lesson_id:l.id,material_id,sort}))),
   progress:Object.entries(d.prog).map(([k,v])=>{const[class_id,plan_id]=k.split('|');return{class_id,plan_id,status:v.st,taught_on:v.date||null,note:v.note}}),
   timetable:Object.entries(d.tt).map(e=>cell(e,a=>({weekday:+a}))),
   timetable_changes:Object.entries(d.ttx).map(e=>cell(e,a=>({on_date:a}))),
   settings:[{plan_note:d.settings.planNote,tt_source:d.settings.ttSource}]};
 },
 fromRows(r){
  const by=(a,k)=>[...a].sort((x,y)=>x[k]-y[k]), val=x=>x.class_id??x.label??'', s=r.settings[0]||{};
  let lastBackup='';try{lastBackup=localStorage.getItem('korean-teacher-backup')||''}catch{}
  return this.validate({app:'korean-teacher',version:1,settings:{planNote:s.plan_note,ttSource:s.tt_source,lastBackup},
   classes:by(r.classes,'sort').map(c=>c.id),
   mats:r.materials.map(m=>({...m,at:Date.parse(m.created_at)})),
   plan:by(r.plan_items,'sort'),
   lessons:r.lessons.map(l=>({...l,date:l.lesson_date,cls:r.lesson_classes.filter(x=>x.lesson_id===l.id).map(x=>x.class_id),mats:by(r.lesson_materials.filter(x=>x.lesson_id===l.id),'sort').map(x=>x.material_id)})),
   prog:Object.fromEntries(r.progress.map(p=>[p.class_id+'|'+p.plan_id,{st:p.status,date:p.taught_on||'',note:p.note}])),
   tt:Object.fromEntries(r.timetable.map(t=>[t.weekday+'|'+t.period,val(t)])),
   ttx:Object.fromEntries(r.timetable_changes.map(t=>[t.on_date+'|'+t.period,val(t)]))});
 },
 index(rows){return Object.fromEntries(TABLES.map(([t,k])=>[t,new Map(rows[t].map(r=>[k.map(c=>r[c]).join('|'),r]))]))},
 diff(){
  const now=this.index(this.toRows(this.data())),out=[];
  for(const[t,k]of TABLES){
   const up=[...now[t]].filter(([id,r])=>JSON.stringify(r)!==JSON.stringify(this.base[t].get(id))), del=[...this.base[t]].filter(([id])=>!now[t].has(id));
   if(up.length||del.length)out.push({t,k,up,del});
  }
  return out;
 },
 async fetchAll(){
  const get=async([t,k])=>{const all=[];for(let o=0;;o+=1000){const p=await Api.rest(`${t}?select=*&order=${k.length?k.join(','):'owner'}&limit=1000&offset=${o}`);all.push(...p);if(p.length<1000)return[t,all]}};
  return Object.fromEntries(await Promise.all(TABLES.map(get)));
 },
 /* 로그인 뒤 처음 열 때 */
 async open(){
  const r=await this.fetchAll(), fresh=!r.settings.length;
  this.uid=Api.session.uid;
  /* 이전에 올리다 끊겼으면 이미 올라간 행을 기준으로 이어서 맞춘다 */
  const d=fresh?initialData():this.fromRows(r);
  this.base=this.index(this.toRows(this.fromRows(r)));if(fresh)this.base.settings.clear();
  S={...d,view:'home',q:'',fa:'',wo:0};syncClasses();this.pulled=Date.now();this.ready=true;
  return fresh;
 },
 save(){
  if(!this.ready)return;
  try{if(S.settings.lastBackup)localStorage.setItem('korean-teacher-backup',S.settings.lastBackup)}catch{}
  if(!this.busy&&this.diff().length){this.set('saving');clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),400)}
 },
 set(s,msg=''){this.status=s;this.msg=msg;showStatus()},
 pending(){return this.ready&&(this.busy||this.diff().length>0)},
 async flush(){
  if(this.busy||!this.ready)return;
  this.busy=true;clearTimeout(this.timer);
  try{
   for(let ch;(ch=this.diff()).length;){
    this.set('saving');
    for(const{t,k,up}of ch)for(let i=0;i<up.length;i+=200){
     const part=up.slice(i,i+200);
     await Api.rest(`${t}?on_conflict=${['owner',...k].join(',')}`,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(part.map(x=>x[1]))});
     part.forEach(([id,r])=>this.base[t].set(id,r));
    }
    for(const{t,k,del}of ch.reverse())for(let i=0;i<del.length;i+=40){
     const part=del.slice(i,i+40);
     const f=k.length===1?`${k[0]}=in.(${part.map(([,r])=>r[k[0]]).join(',')})`:`or=(${part.map(([,r])=>`and(${k.map(c=>`${c}.eq.${r[c]}`).join(',')})`).join(',')})`;
     await Api.rest(`${t}?${f}`,{method:'DELETE',headers:{Prefer:'return=minimal'}});
     part.forEach(([id])=>this.base[t].delete(id));
    }
   }
   this.busy=false;this.set('saved');
  }catch(e){
   this.busy=false;
   if(e.status===401)this.set('auth');
   else if(e.code==='23503'){this.set('saving');await this.pull(true)}
   else{this.set('error',e.status===0||e.status>=500||e.status===429?'':e.message);this.timer=setTimeout(()=>this.flush(),15000)}
  }
 },
 /* 다른 기기에서 바뀐 내용을 가져온다. 쓰던 내용이 있으면 건드리지 않는다 */
 async pull(force){
  if(!this.ready||(!force&&(this.pending()||typing())))return;
  const before=JSON.stringify(this.data());
  try{
   const r=await this.fetchAll();
   if(!force&&(this.busy||typing()||JSON.stringify(this.data())!==before))return;
   const d=this.fromRows(r);this.base=this.index(this.toRows(d));this.pulled=Date.now();
   if(force||JSON.stringify(this.toRows(d))!==JSON.stringify(this.toRows(this.data()))){for(const k of Object.keys(this.data()))delete S[k];Object.assign(S,d);syncClasses();if(!S.edit){$('#pd').open&&$('#pd').close();render()}}
   if(force){toast('다른 기기에서 지운 항목이 있어 최신 내용으로 다시 불러왔습니다. 방금 고친 내용을 확인하세요.')}
   this.set('saved');
  }catch(e){if(e.status===401)this.set('auth');else if(force){this.set('error');this.timer=setTimeout(()=>this.pull(true),15000)}}
 },
 /* 백업 파일이나 저장된 값을 화면에 쓰기 전에 형식을 확인한다 */
 validate(d){
  const bad=m=>{throw new Error(m)}, str=(v,n=200)=>String(v??'').slice(0,n), arr=v=>Array.isArray(v)?v:bad('목록 형식이 다릅니다.');
  const id=v=>/^[\w-]{1,40}$/.test(v)?v:bad('식별 값이 올바르지 않습니다.'), dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'', ar=v=>Object.hasOwn(AREA,v)?v:'문학';
  if(!d||d.app!=='korean-teacher'||d.version!==1)bad('이 앱의 백업 파일이 아닙니다.');
  const classes=[...new Set(arr(d.classes))].map(c=>/^[1-3]-\d{1,2}$/.test(c)?c:bad('학급 이름이 올바르지 않습니다.'));
  const uniq=a=>new Set(a.map(x=>x.id)).size===a.length?a:bad('같은 자료가 두 번 들어 있습니다.');
  const mats=uniq(arr(d.mats).map(m=>({id:id(m.id),area:ar(m.area),unit:str(m.unit,40),title:str(m.title,80),tags:str(m.tags,80),link:/^https?:\/\//i.test(m.link)?str(m.link,2000):'',body:str(m.body,50000),at:+m.at||Date.now()})));
  const plan=uniq(arr(d.plan).map(p=>({id:id(p.id),area:ar(p.area),unit:str(p.unit,40),title:str(p.title,80)})));
  const has=(a,v)=>a.some(x=>x.id===v);
  const mins=v=>Math.min(90,Math.max(0,parseInt(v)||0));
  const screen=s=>{const o={id:id(s.id),k:Object.hasOwn(KIND,s.k)?s.k:bad('화면 종류가 올바르지 않습니다.')};
   if(o.k==='mat')return{...o,mid:s.mid?id(s.mid):''};
   if(o.k==='quiz')return{...o,items:arr(s.items||[]).map(q=>({q:str(q.q,1000),opts:arr(q.opts).length===4?q.opts.map(v=>str(v,300)):bad('퀴즈 보기는 4개여야 합니다.'),ans:[0,1,2,3].includes(q.ans)?q.ans:bad('퀴즈 정답이 올바르지 않습니다.'),why:str(q.why,1000)}))};
   Object.assign(o,{title:str(s.title,200),body:str(s.body,5000)});
   if(o.k==='act'||o.k==='write')o.min=mins(s.min);
   if(o.k==='write')o.rubric=arr(s.rubric||[]).map(v=>({name:str(v.name),desc:str(v.desc,500),max:Math.min(100,Math.max(1,parseInt(v.max)||1))}));
   return o};
  const days=(l,cls)=>{const from=l.dates||l.task?.dates||{};return Object.fromEntries(classes.filter(c=>cls.includes(c)&&dt(from[c])&&from[c]!==l.date).map(c=>[c,from[c]]))};
  const lessons=uniq(arr(d.lessons).map(l=>({id:id(l.id),title:str(l.title,80),area:ar(l.area),date:dt(l.date),ready:!!l.ready,cls:[...new Set(arr(l.cls))].filter(c=>classes.includes(c)),screens:uniq(arr(l.screens||l.task?.screens||oldScreens(l)).map(screen).filter(s=>s.k!=='mat'||!s.mid||has(mats,s.mid)))})).map((l,i)=>({...l,mats:screenMats(l),dates:days({...d.lessons[i],date:l.date},l.cls)})));
  const prog={},base={},chg={};
  for(const[k,v]of Object.entries(d.prog||{})){const[c,p]=k.split('|');if(classes.includes(c)&&has(plan,p)&&['done','ing'].includes(v?.st))prog[k]={st:v.st,date:dt(v.date),note:str(v.note,40)}}
  for(const[k,v]of Object.entries(d.tt||{}))if(/^[0-4]\|[1-7]$/.test(k)&&v)base[k]=str(v,12);
  for(const[k,v]of Object.entries(d.ttx||{}))if(/^\d{4}-\d{2}-\d{2}\|[1-7]$/.test(k))chg[k]=str(v,12);
  return{app:'korean-teacher',version:1,settings:{planNote:str(d.settings?.planNote,80),ttSource:str(d.settings?.ttSource),lastBackup:str(d.settings?.lastBackup,30)},classes,mats,lessons,plan,prog,tt:base,ttx:chg};
 }
};
