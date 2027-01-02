/* 수업 진도표 */
const ACT={};
const pdone=c=>S.plan.filter(p=>S.prog[c+'|'+p.id]?.st==='done').length;
const md=s=>!s?'':s.slice(5).split('-').map(Number).join('/');
function progress(){
 const cs=Object.keys(CLASSES), top=Math.max(...cs.map(pdone));
 const next=Object.fromEntries(cs.map(c=>[c,S.plan.find(p=>S.prog[c+'|'+p.id]?.st!=='done')]));
 return`<div class="head"><div><h1>${em('📈')}수업 진도표</h1>${S.settings.planNote?`<p>${esc(S.settings.planNote)}</p>`:""}</div><button class="btn" data-act="planEdit" aria-pressed="${!!S.pe}">${S.pe?'편집 마치기':'차시 편집'}</button></div><div class="stack">
 <section class="classes" aria-label="학급별 요약">${cs.map((c,i)=>{const d=pdone(c);return`<div style="--c:${TINT[i%5]};--p:${S.plan.length?d/S.plan.length*100:0}%"><div class="ring"><b>${d}</b></div><div><h2>${ban(c)}</h2><p>${S.plan.length}차시 가운데 ${d}</p><p class="muted">${!top?'아직 기록 없음':d<top?`${top-d}차시 뒤`:'🚀 가장 빠름'}</p></div></div>`}).join('')}</section>
 ${S.pe?`<section class="panel"><h2>차시 추가</h2><form data-form="plan" class="stack" style="gap:10px"><label for="pl">한 줄에 하나씩 “영역 | 단원 | 차시 주제”</label><textarea id="pl" name="text" placeholder="문학 | 고전소설 특강 | 「흥부전」의 해학 찾기"></textarea><p class="muted">영역은 문학, 읽기, 쓰기·말하기, 문법 가운데 하나로 적어 주세요.</p><p class="err" role="alert"></p><div><button class="btn main">차시 추가</button></div></form></section>`:'<p class="muted">칸을 누르면 수업한 날짜와 어디까지 했는지 적을 수 있습니다.</p>'}
 <section class="panel scroll" tabindex="0" aria-label="학급별 진도"><table class="plan"><thead><tr><th scope="col">차시</th>${cs.map(c=>`<th scope="col">${ban(c)}</th>`).join('')}</tr></thead><tbody>${S.plan.map((p,i)=>`<tr><th scope="row">${area(p.area)}<br><b>${workEmo(p.title)} ${i+1}. ${esc(p.title)}</b><br><span class="muted">${esc(p.unit)}</span>${S.pe?`<div class="acts" style="margin-top:6px"><button class="btn" data-act="planUp" data-i="${i}" ${i?'':'disabled'} aria-label="${i+1}차시 위로 옮기기">위로</button><button class="btn red" data-act="planDel" data-i="${i}" aria-label="${i+1}차시 삭제">삭제</button></div>`:''}</th>${cs.map(c=>{const r=S.prog[c+'|'+p.id],nx=!r&&next[c]===p;return`<td><button class="cell ${r?r.st:nx?'next':''}" data-act="cell" data-c="${c}" data-id="${p.id}" aria-label="${CLASSES[c].name} ${i+1}차시, ${r?(r.st==='done'?'완료 ':'진행 중 ')+md(r.date)+(r.note?', '+esc(r.note):''):nx?'다음 차시':'아직'}">${r?`<b>${r.st==='done'?'✅ 완료':'⏳ 진행 중'}<br>${md(r.date)}</b>${esc(r.note)}`:nx?'<b>👉 다음</b>':'아직'}</button></td>`}).join('')}</tr>`).join('')||`<tr><td colspan="${cs.length+1}">${empty('차시 편집을 눌러 수업 계획을 넣어 주세요.')}</td></tr>`}</tbody></table></section></div>`;
}
Object.assign(ACT,{
 allCls(){const a=Object.keys(CLASSES);S.edit.cls=S.edit.cls.length===a.length?[]:a;render();$('[data-act=allCls]').focus()},
 planEdit(){S.pe=!S.pe;render()},
 planUp(d){const i=+d.i;S.plan.splice(i-1,0,S.plan.splice(i,1)[0]);render()},
 planDel(d){const p=S.plan[d.i],k=Object.keys(S.prog).filter(x=>x.endsWith('|'+p.id));if(!confirm(`‘${p.title}’ 차시를 삭제할까요?${k.length?` ${k.length}개 반의 진도 기록도 함께 지워집니다.`:''}`))return;k.forEach(x=>delete S.prog[x]);S.plan.splice(d.i,1);render()},
 cell(d){const k=d.c+'|'+d.id,r=S.prog[k],p=S.plan.find(x=>x.id===d.id),g=$('#pd');
  g.innerHTML=`<form data-form="prog" data-k="${k}" class="stack" style="gap:14px"><div><h2 id="pdt">${CLASSES[d.c].name}</h2><p>${esc(p.title)}</p></div><div class="acts" style="gap:20px"><label class="check"><input type="radio" name="st" value="done" ${r?.st==='ing'?'':'checked'}>완료</label><label class="check"><input type="radio" name="st" value="ing" ${r?.st==='ing'?'checked':''}>진행 중</label></div><div><label for="pdd">수업한 날짜</label><input id="pdd" name="date" type="date" required value="${r&&r.date||d.date||iso(Date.now())}"></div><div><label for="pdn">어디까지 했나요? (선택)</label><input id="pdn" name="note" type="text" maxlength="40" value="${esc(r?.note)}" placeholder="예: 학습지 2번까지"></div>${S.plan.slice(0,S.plan.indexOf(p)).some(x=>S.prog[d.c+'|'+x.id]?.st!=='done')?'<label class="check"><input type="checkbox" name="before">앞 차시도 모두 완료로 표시 (날짜 없이)</label>':''}<div class="acts"><button class="btn main">진도 저장</button>${r?`<button type="button" class="btn red" data-act="progDel" data-k="${k}">기록 지우기</button>`:''}<button type="button" class="btn" data-act="progClose">닫기</button></div></form>`;g.showModal()},
 progClose(){$('#pd').close()},
 progDel(d){delete S.prog[d.k];$('#pd').close();render();refocus(d.k);toast('진도 기록을 지웠습니다.')}
});
const refocus=k=>{const[c,i]=k.split('|');$(`.cell[data-c="${c}"][data-id="${i}"]`)?.focus()};
document.addEventListener('submit',e=>{const f=e.target,d=new FormData(f);
 if(f.dataset.form==='prog'){if(d.get('before')){const[c,id]=f.dataset.k.split('|');for(const x of S.plan){if(x.id===id)break;const r=S.prog[c+'|'+x.id];if(r?.st!=='done')S.prog[c+'|'+x.id]={st:'done',date:r?.date||'',note:''}}}S.prog[f.dataset.k]={st:d.get('st'),date:d.get('date'),note:d.get('note').trim()};$('#pd').close();render();refocus(f.dataset.k);toast('진도를 저장했습니다.')}
 if(f.dataset.form==='plan'){const out=[],bad=[];d.get('text').split(/\r?\n/).forEach((l,i)=>{if(!l.trim())return;const c=(l.includes('\t')?l.split('\t'):l.trim().replace(/^\||\|$/g,'').split('|')).map(x=>x.trim());if(c.every(x=>/^:?-+:?$/.test(x))||c[0]==='영역')return;if(c.length!==3||!Object.hasOwn(AREA,c[0])||!c[1]||!c[2])bad.push(i+1);else out.push({id:'P'+uid(),area:c[0],unit:c[1],title:c[2]})});
  if(bad.length||!out.length){f.querySelector('.err').textContent=bad.length?`${bad.join(', ')}번째 줄의 영역, 단원, 차시 주제를 확인하세요.`:'추가할 차시를 적어 주세요.';return}
  S.plan.push(...out);render();toast(`${out.length}개 차시를 추가했습니다.`)}
});