/* Supabase 로그인과 자료 요청 */
class ApiError extends Error{constructor(status,code,msg){super(msg||code||'요청 실패');this.status=status;this.code=code}}
const Api={
 SKEY:'korean-teacher-session', session:null,
 box(){try{return localStorage.getItem(this.SKEY)?localStorage:sessionStorage}catch{return null}},
 read(){try{return JSON.parse(this.box().getItem(this.SKEY))}catch{return null}},
 write(s,keep){this.session=s;try{localStorage.removeItem(this.SKEY);sessionStorage.removeItem(this.SKEY);if(s)(keep?localStorage:sessionStorage).setItem(this.SKEY,JSON.stringify(s))}catch{}},
 async call(path,o={},token){
  let r;const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);
  try{
   try{r=await fetch(CONFIG.url+path,{...o,signal:ctl.signal,headers:{apikey:CONFIG.key,...(token?{Authorization:'Bearer '+token}:{}),...(o.body?{'Content-Type':'application/json'}:{}),...o.headers}})}
   catch{throw new ApiError(0,'network')}
   let b=null;try{const t=await r.text();b=t?JSON.parse(t):null}catch{if(r.ok)throw new ApiError(0,'network')}
   if(!r.ok)throw new ApiError(r.status,b?.error_code||b?.code,b?.msg||b?.message);
   return b;
  }finally{clearTimeout(tm)}
 },
 pack(b,keep){return{token:b.access_token,refresh:b.refresh_token,exp:Date.now()+b.expires_in*1000,uid:b.user.id,email:b.user.email,keep}},
 async login(email,password,keep,mustBe){
  const s=this.pack(await this.call('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})}),keep);
  if(mustBe&&s.uid!==mustBe)throw new ApiError(400,'other_user');
  this.write(s,keep);
 },
 /* 탭이 여러 개여도 갱신은 한 번에 하나만 */
 async refresh(old){
  const run=async()=>{
   const cur=this.read()||this.session;if(!cur)throw new ApiError(401,'no_session');
   if(cur.token!==old&&cur.exp>Date.now()+60000){this.session=cur;return}
   try{this.write(this.pack(await this.call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:cur.refresh})}),cur.keep),cur.keep)}
   catch(e){if(e.status>=400&&e.status<500&&e.status!==429){this.write(null);throw new ApiError(401,'no_session')}throw e}
  };
  return navigator.locks?navigator.locks.request('korean-teacher-refresh',run):run();
 },
 async rest(path,o){
  if(!this.session)throw new ApiError(401,'no_session');
  if(this.session.exp<Date.now()+60000)await this.refresh(this.session.token);
  const t=this.session.token;
  try{return await this.call('/rest/v1/'+path,o,t)}
  catch(e){if(e.status!==401)throw e;await this.refresh(t);return this.call('/rest/v1/'+path,o,this.session.token)}
 },
 async logout(){const t=this.session?.token;this.write(null);if(t)try{await this.call('/auth/v1/logout?scope=local',{method:'POST'},t)}catch{}}
};
const loginError=e=>e.code==='invalid_credentials'?'이메일이나 비밀번호가 맞지 않습니다.':e.code==='email_not_confirmed'?'아직 확인되지 않은 계정입니다. Supabase에서 이 사용자를 확인(Confirm)해 주세요.':e.code==='other_user'?'지금 열린 내용과 다른 계정입니다. 같은 계정으로 로그인하세요.':e.status===429?'시도가 너무 많았습니다. 잠시 뒤 다시 해 주세요.':e.status===0||e.status>=500?'서버에 연결하지 못했습니다. 인터넷을 확인하고, 오래 쓰지 않았다면 Supabase에서 프로젝트가 멈췄는지 확인하세요.':'로그인하지 못했습니다. '+e.message;
