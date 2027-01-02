/* 수업 책장: 만든 수업을 책으로 꽂아 최신 날짜부터 보여 준다 */
const newest=()=>[...S.lessons].sort((a,b)=>b.date.localeCompare(a.date));
function shelf(){
 const a=newest(), today=iso(Date.now());
 return`<div class="head"><h1>수업 책장</h1><button class="btn main" data-act="new">새 수업 만들기</button></div>${a.length?`<ul class="shelf">${a.map(l=>`<li><button class="book" style="--cover:${CLOTH[l.area]}" data-act="book" data-id="${l.id}" title="${esc(l.title)}"><span class="bdate">${lessonWhen(l)}${lessonDays(l).includes(today)?' · 오늘':''}</span><b>${esc(l.title)}</b><span class="bfoot">${sticker(l.area)}<span>${cnames(l)}${l.ready?'':'<br>준비 중'}</span></span></button></li>`).join('')}</ul>`:`<section class="panel">${empty('아직 꽂힌 수업이 없습니다. 새 수업을 만들면 여기에 책으로 꽂힙니다.')}</section>`}`;
}
Object.assign(ACT,{
 book(d){const l=L(d.id),go=(v,t,c='')=>`<button class="btn ${c}" data-act="bookGo" data-v="${v}" data-id="${l.id}">${t}</button>`;
  const has=l.screens.filter(s=>!isBlank(s)).map(s=>KIND[s.k]+': '+screenName(s));
  $('#pd').innerHTML=`<div class="stack" style="gap:14px"><div>${area(l.area)}<h2 id="pdt">${esc(l.title)}</h2><p class="muted">${l.date.slice(0,4)}년 ${lessonWhen(l)} · ${cnames(l)} · ${l.ready?'준비 완료':'준비 중'}</p>${lessonDays(l).length>1?`<p class="muted">${lessonDays(l).map(w=>`${day(w)} ${clsOn(l,w).map(ban).join(', ')}`).join(' / ')}</p>`:''}</div>${has.length?`<ul class="inbook">${has.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:empty('아직 내용을 넣은 화면이 없습니다.')}<div class="acts">${go('show','수업 시작','main')}${go('edit','고치기')}${go('copy','복제')}<button class="btn" data-act="progClose">닫기</button></div></div>`;
  $('#pd').showModal()},
 bookGo(d){$('#pd').close();ACT[d.v]({id:d.id})}
});
