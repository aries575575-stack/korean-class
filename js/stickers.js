/* 영역 꼬리표(첫 글자를 새긴 네모)와 사이트 도장(고양이) */
const CLOTH={'문학':'#9c3328','읽기':'#1c3d6b','쓰기·말하기':'#85590f','문법':'#25604a'};
const STICKER={'문학':'문','읽기':'읽','쓰기·말하기':'쓰','문법':'법'};
const sticker=a=>`<span class="sticker" style="--c:${CLOTH[a]}" aria-hidden="true">${STICKER[a]}</span>`;
const mark=()=>`<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="1" width="46" height="46" rx="9" fill="#c23a2b"/><path d="M11 11.500c0-1.500 1.600-2.200 2.700-1.200L20 16h8l6.300-5.700c1.100-1 2.700-.3 2.700 1.200V28c0 6.500-5.500 10.500-13 10.500S11 34.500 11 28z" fill="#fff"/><g fill="#c23a2b"><circle cx="18.500" cy="25.500" r="2.100"/><circle cx="29.500" cy="25.500" r="2.100"/><path d="M22 29.500h4l-2 2.400z"/></g></svg>`;
