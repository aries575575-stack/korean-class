'use strict';
/* 여러 화면에서 함께 쓰는 도구 */
const DAY=864e5;
const AREA={'문학':'var(--butter)','읽기':'var(--sky)','쓰기·말하기':'var(--peach)','문법':'var(--mint)'};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const iso=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const day=s=>{const[y,m,d]=String(s).split('-');return d?`${+m}월 ${+d}일`:'날짜 미정'};
const sum=a=>a.reduce((x,y)=>x+(+y||0),0);
const clone=x=>JSON.parse(JSON.stringify(x));
const opt=(v,t,c)=>`<option value="${esc(v)}" ${v===c?'selected':''}>${esc(t)}</option>`;
const empty=t=>`<p class="muted">${t}</p>`;
const area=a=>`<span class="area">${sticker(a)}${esc(a)}</span>`;
let tt;
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3500)}

/* S: 저장되는 자료와 화면 상태(UI_KEYS)를 함께 담는다 */
let S, CLASSES={};
function syncClasses(){CLASSES=Object.fromEntries(S.classes.map(c=>[c,{name:`${c.split('-')[0]}학년 ${c.split('-')[1]}반`}]))}
const oneGrade=()=>new Set(S.classes.map(c=>c.split('-')[0])).size<2;
const ban=c=>oneGrade()?c.split('-')[1]+'반':c+'반';
const cnames=l=>!l.cls.length?'학급 미정':l.cls.length===S.classes.length&&l.cls.length>1?'모든 반':S.classes.filter(c=>l.cls.includes(c)).map(ban).join(', ');
/* 수업 날짜. date가 기본이고, 다른 날 하는 반만 dates에 {반: 날짜}로 적는다 */
const dateOf=(l,c)=>l.dates?.[c]||l.date;
const lessonDays=l=>l.cls.length?[...new Set(l.cls.map(c=>dateOf(l,c)))].sort():[l.date];
const clsOn=(l,w)=>S.classes.filter(c=>l.cls.includes(c)&&dateOf(l,c)===w);
const lessonWhen=l=>{const a=lessonDays(l);return day(a[0])+(a.length>1?` 외 ${a.length-1}일`:'')};
const L=id=>S.lessons.find(x=>x.id===id), M=id=>S.mats.find(x=>x.id===id);

/* 표 붙여 넣기: 엑셀(탭)과 Claude가 만든 표(|)를 모두 읽는다 */
function tableRows(txt){
 return txt.split(/\r?\n/).map((l,i)=>({n:i+1,c:(l.includes('\t')?l.split('\t'):l.trim().replace(/^\||\|$/g,'').split('|')).map(x=>x.trim()),blank:!l.trim()}))
  .filter(r=>!r.blank&&!r.c.every(x=>/^:?-+:?$/.test(x)));
}
