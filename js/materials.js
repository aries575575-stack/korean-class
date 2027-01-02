/* 수업 자료함 */
const matKind=m=>m.body?'본문':!m.link?'자료':/canva\.com/i.test(m.link)?'캔바':/(drive|docs)\.google\.com/i.test(m.link)?'드라이브':/youtu/i.test(m.link)?'영상':'링크';
function mats(){
 const e=S.medit?M(S.medit):null;
 return`<div class="head"><h1>${em('🗂️')}수업 자료함</h1><div class="filters"><div><label for="q">검색</label><input id="q" type="search" placeholder="작품, 단원, 태그" value="${esc(S.q)}"></div><div><label for="fa">영역</label><select id="fa">${opt('','전체',S.fa)}${Object.keys(AREA).map(a=>opt(a,a,S.fa)).join('')}</select></div><div><label for="fg">작품·단원</label><select id="fg">${opt('','전체',S.fg)}${[...new Set(S.mats.map(matGroup))].sort((a,b)=>a.localeCompare(b)).map(x=>opt(x,x,S.fg)).join('')}</select></div></div></div>
 <div class="two"><section class="panel" id="mlist">${matList()}</section>
 <section class="panel"><h2>${e?'자료 고치기':'자료 등록'}</h2><form data-form="mat" class="stack" style="gap:14px">
 <div><label for="mt">제목</label><input id="mt" name="title" type="text" required maxlength="80" value="${esc(e?.title)}"></div>
 <div class="fields"><div><label for="ma">영역</label><select id="ma" name="area">${Object.keys(AREA).map(a=>opt(a,a,e?.area)).join('')}</select></div><div><label for="mu">단원</label><input id="mu" name="unit" type="text" maxlength="40" value="${esc(e?.unit)}"></div></div>
 <div><label for="mg">태그</label><input id="mg" name="tags" type="text" placeholder="쉼표로 구분" maxlength="80" value="${esc(e?.tags)}"></div>
 <div><label for="ml">링크</label><input id="ml" name="link" type="url" placeholder="드라이브·캔바·영상 주소" value="${esc(e?.link)}"><p class="muted">PDF·PPT는 드라이브에 올리고 링크를 넣어 주세요.</p></div>
 <div><label for="mb">본문</label><textarea id="mb" name="body" maxlength="50000" placeholder="글 자료는 여기에 바로 붙여 넣을 수 있습니다.">${esc(e?.body)}</textarea></div>
 <p class="err" role="alert"></p><div class="acts"><button class="btn main">${e?'고친 내용 저장':'자료 등록'}</button>${e?'<button type="button" class="btn" data-act="matCancel">취소</button>':''}</div></form></section></div>`;
}
/* 자료가 어느 작품의 것인지: 진도표의 작품 이름이 제목에 있으면 그 작품, 없으면 단원 */
function matGroup(m){
 const t=plain(m.title);
 for(const p of S.plan){const w=[...p.title.matchAll(/[「『《〈]([^」』》〉]+)[」』》〉]/g)].map(x=>x[1].trim()), n=(w.length?w:[p.title]).find(x=>plain(x)&&t.includes(plain(x)));if(n)return n}
 return m.unit||'기타';
}
/* 한 줄짜리 목록을 화면 높이에 맞는 개수만큼 쪽으로 나눈다 */
const matRows=()=>Math.max(6,Math.min(14,Math.floor((innerHeight-450)/53)));
function matList(){
 const q=S.q.trim().toLowerCase(), g=new Map(S.mats.map(m=>[m,matGroup(m)]));
 if(S.fg&&![...g.values()].includes(S.fg))S.fg='';
 const last={};for(const m of S.mats)last[g.get(m)]=Math.max(last[g.get(m)]||0,m.at);
 /* 같은 작품끼리 붙이고, 최근에 등록한 작품부터 */
 const a=S.mats.filter(m=>(!S.fa||m.area===S.fa)&&(!S.fg||g.get(m)===S.fg)&&(!q||[m.title,m.unit,m.tags,m.body].join(' ').toLowerCase().includes(q))).sort((x,y)=>last[g.get(y)]-last[g.get(x)]||g.get(x).localeCompare(g.get(y))||y.at-x.at);
 const n=matRows(), pages=Math.max(1,Math.ceil(a.length/n)), p=S.mp=Math.max(0,Math.min(S.mp||0,pages-1));
 return`<div class="mhead"><h2>자료 ${a.length}개</h2>${pages>1?`<div class="acts"><button class="btn" data-act="matPage" data-n="-1" aria-label="이전 쪽" ${p?'':'disabled'}>‹</button><span aria-live="polite">${p+1} / ${pages}</span><button class="btn" data-act="matPage" data-n="1" aria-label="다음 쪽" ${p<pages-1?'':'disabled'}>›</button></div>`:''}</div>
 <ul class="mrows" ${pages>1?`style="min-height:${n*53}px"`:''}>${a.slice(p*n,p*n+n).map(m=>`<li><details name="mat"><summary><span class="sticker" style="--c:${CLOTH[m.area]}" aria-hidden="true">${g.get(m)===m.unit||g.get(m)==='기타'?STICKER[m.area]:workEmo(g.get(m))}</span><b>${esc(m.title)}</b><span class="muted">${matKind(m)}</span></summary><div class="more"><p class="muted">${[m.area,m.unit,m.tags].filter(Boolean).map(esc).join(' · ')}</p>${S.lessons.filter(l=>l.mats.includes(m.id)).map(l=>`<p class="muted">쓴 수업: <button class="linkbtn" data-act="edit" data-id="${l.id}">${esc(l.title)}</button></p>`).join('')}${m.body?`<div class="poem">${esc(m.body)}</div>`:''}<div class="acts"><button class="btn" data-act="useMat" data-id="${m.id}">새 수업에 쓰기</button><button class="btn" data-act="matEdit" data-id="${m.id}">고치기</button><button class="btn red" data-act="matDel" data-id="${m.id}">삭제</button></div></div></details>${m.link?`<a class="btn" href="${esc(m.link)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(m.title)} 열기">열기</a>`:''}</li>`).join('')||`<li>${empty(S.mats.length?'조건에 맞는 자료가 없습니다. 검색어나 영역, 작품을 바꿔 보세요.':'첫 자료를 등록해 보세요.')}</li>`}</ul>`;
}
const MAT_ACT={
 matPage(d){S.mp+=+d.n;$('#mlist').innerHTML=matList();($(`[data-act=matPage][data-n="${d.n}"]:enabled`)||$('[data-act=matPage]:enabled')).focus()},
 matEdit(d){S.medit=d.id;render();$('#mt').focus();$('#mt').scrollIntoView({block:'center'})},
 matCancel(){S.medit=null;render()},
 matDel(d){const m=M(d.id),n=S.lessons.filter(l=>l.mats.includes(d.id)).length;if(!confirm(`‘${m.title}’ 자료를 삭제할까요?${n?` 이 자료를 쓰는 수업 ${n}개에서도 빠집니다.`:''} 되돌릴 수 없습니다.`))return;S.mats=S.mats.filter(x=>x!==m);S.lessons.forEach(l=>{l.screens=l.screens.filter(s=>s.mid!==d.id);l.mats=screenMats(l)});if(S.medit===d.id)S.medit=null;render();toast('자료를 삭제했습니다.')},
 useMat(d){const l=blank();l.area=M(d.id).area;l.screens.find(s=>s.k==='mat').mid=d.id;openEdit(l);S.dirty=true}
};
const MAT_FORM=(f,d,err)=>{const g=k=>String(d.get(k)||'').trim(),v={title:g('title'),area:g('area'),unit:g('unit'),tags:g('tags'),link:g('link'),body:g('body')};
 if(!v.title)return err('제목을 입력하세요.');
 if(!v.link&&!v.body)return err('링크나 본문 가운데 하나를 넣어 주세요.');
 if(v.link&&!/^https?:\/\//i.test(v.link))return err('https://로 시작하는 링크를 입력하세요.');
 if(S.medit){Object.assign(M(S.medit),v);S.medit=null}else{S.mats.push({id:'M'+uid(),...v,at:Date.now()});S.q=S.fa=S.fg='';S.mp=0}
 render();toast('자료를 저장했습니다.')};
