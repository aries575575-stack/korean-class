/* 떠 있는 타이머: 크롬·엣지의 작은 창(Document Picture-in-Picture)에 띄운다. 캔바, 유튜브 등 다른 창 위에 계속 보인다.
   시간은 수업 화면의 타이머(TM)와 같은 것을 쓴다. 연구방 탭을 닫으면 함께 닫힌다 */
const FT={win:null};
const FT_CSS=`*{box-sizing:border-box}html,body{height:100%;margin:0}body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh;padding:3vh 3vw;overflow:hidden;background:#23302f;color:#fff;font-family:"IBM Plex Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif;word-break:keep-all}
.tm{font-weight:700;font-size:min(34vw,50vh);line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums;white-space:nowrap}
.row{display:flex;justify-content:center;gap:2vw;width:100%}button{flex:1 1 0;min-width:0;font-family:inherit;font-weight:500;font-size:min(5.2vw,9vh);line-height:1;color:#fff;background:#3b4b49;border:0;border-radius:10px;padding:2.6vh 0;white-space:nowrap;cursor:pointer}
button:hover{background:#50625f}button:disabled{opacity:.45;cursor:default}button:focus-visible{outline:3px solid #6f9fd6;outline-offset:1px}.tmgo{background:#a65a40;font-weight:700}.tmgo:hover{background:#bb6a4e}
body.over{background:#9c4030}body.over .tm{font-size:min(24vw,46vh)}body.over button{background:#7d3023}
@media(prefers-reduced-motion:no-preference){body.over{animation:f .6s 6 alternate}@keyframes f{to{background:#d9654c}}}
@media(max-height:130px){.pre{display:none}.tm{font-size:min(30vw,52vh)}button{font-size:min(5.2vw,15vh)}}`;
const floatLabel=()=>FT.win?'⏱️ 띄운 타이머 닫기':'⏱️ 타이머 띄우기';
/* 작은 창을 못 쓰는 휴대폰에서는 단추를 보이지 않는다 */
const floatBtn=()=>!window.documentPictureInPicture&&matchMedia('(pointer:coarse)').matches?'':`<button type="button" class="btn" data-act="float">${floatLabel()}</button>`;
const floatSync=()=>document.querySelectorAll('[data-act=float]').forEach(b=>b.textContent=floatLabel());
/* 수업 화면을 열고 닫을 때, 띄워 둔 타이머가 가고 있으면 그대로 둔다 */
function tmReset(){if(FT.win&&TM.end)return;tmStop();TM.of='';TM.left=6e5;tmPaint()}
Object.assign(ACT,{
 async float(){
  if(FT.win)return FT.win.close();
  if(!window.documentPictureInPicture)return toast('이 브라우저에서는 타이머를 띄울 수 없습니다. 컴퓨터의 크롬이나 엣지에서 열어 주세요.');
  tmSound();
  let w;try{w=await documentPictureInPicture.requestWindow({width:340,height:230,disallowReturnToOpener:true})}catch{return toast('타이머 창을 띄우지 못했습니다. 다시 눌러 주세요.')}
  FT.win=w;
  const d=w.document;d.documentElement.lang='ko';d.title='수업 타이머';
  d.head.appendChild(Object.assign(d.createElement('style'),{textContent:FT_CSS}));
  d.body.innerHTML=`<output class="tm" role="timer"></output><div class="row pre">${[1,3,5,10].map(n=>`<button data-act="floatSet" data-n="${n}">${n}분</button>`).join('')}</div><div class="row"><button data-act="tmAdd">1분 더</button><button class="tmgo" data-act="tmGo"></button></div>`;
  d.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)ACT[b.dataset.act](b.dataset)});
  w.addEventListener('pagehide',()=>{FT.win=null;if(!S?.show)tmStop();floatSync()});
  floatSync();tmPaint();
 },
 /* 작은 창에서는 시간을 누르면 바로 시작한다 */
 floatSet(d){ACT.tmSet(d);ACT.tmGo()}
});
