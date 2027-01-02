/* 영역마다 쓰는 색, 이모지, 캔바 그림(img 폴더)과 사이트 도장(고양이) */
const CLOTH={'문학':'#76597b','읽기':'#4f647e','쓰기·말하기':'#985a44','문법':'#4f6a56'};
const STICKER={'문학':'🌙','읽기':'🔍','쓰기·말하기':'💬','문법':'🧩'};
const ART={'문학':'lit','읽기':'read','쓰기·말하기':'write','문법':'gram'};
const art=a=>`--c:${CLOTH[a]};--art:url(../img/${ART[a]}.jpg)`;
const em=e=>`<span class="em" aria-hidden="true">${e}</span>`;
const sticker=a=>`<span class="sticker" style="--c:${CLOTH[a]}" aria-hidden="true">${STICKER[a]}</span>`;
/* 차시 이름에 들어 있는 작품에 맞는 이모지. 없으면 책 */
const WORK=[['전우치','🪄'],['옹고집','👥'],['장끼','🐦'],['만복사','🎲'],['구운몽','☁️'],['박씨','🌸'],['양반','📜'],['홍길동','⚡']];
const workEmo=t=>(WORK.find(([k])=>t.includes(k))||[,'📖'])[1];
const mark=()=>`<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="15" fill="#2c4745"/><path d="M11 11.500c0-1.500 1.600-2.200 2.700-1.200L20 16h8l6.300-5.700c1.100-1 2.700-.3 2.700 1.200V28c0 6.500-5.500 10.500-13 10.500S11 34.500 11 28z" fill="#b4b7b6"/><ellipse cx="24" cy="33" rx="6.500" ry="4.600" fill="#e9e8e3"/><path d="M24 15.500v5M20.300 16l.7 3.800M27.700 16l-.7 3.800M11.300 28.500l3.600-.4M12 32l3.500-1.300M36.700 28.500l-3.600-.4M36 32l-3.500-1.300" stroke="#4b5254" stroke-width="1.900" stroke-linecap="round"/><g fill="none" stroke="#2c4745" stroke-width="1.700"><circle cx="18.200" cy="25.500" r="4"/><circle cx="29.800" cy="25.500" r="4"/><path d="M22.200 25h3.600"/></g><g fill="#2c4745"><circle cx="18.200" cy="25.500" r="1.500"/><circle cx="29.800" cy="25.500" r="1.500"/></g><path d="M22.400 31h3.200L24 32.800z" fill="#b8694c"/></svg>`;
