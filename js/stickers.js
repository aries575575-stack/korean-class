const face=(y,x=24)=>`<g fill="#4a3f66"><circle cx="${x-5}" cy="${y}" r="1.8"/><circle cx="${x+5}" cy="${y}" r="1.8"/></g><path d="M${x-2.5} ${y+3}q2.5 3 5 0" fill="none" stroke="#4a3f66" stroke-width="1.6" stroke-linecap="round"/><g fill="#ff9db5" opacity=".75"><circle cx="${x-9}" cy="${y+3}" r="2"/><circle cx="${x+9}" cy="${y+3}" r="2"/></g>`;
const STICKER={
 '문학':`<path d="M24 6l5.4 11.4 12.4 1.6-9.1 8.6 2.3 12.3L24 33.900l-11 6 2.300-12.300-9.100-8.600 12.400-1.600z" fill="#ffd66b" stroke="#ffd66b" stroke-width="6" stroke-linejoin="round"/>${face(23)}`,
 '읽기':`<rect x="4" y="9" width="40" height="32" rx="7" fill="#7fb8e6"/><path d="M24 14c-5-4-11-4-16-2v23c5-2 11-2 16 2 5-4 11-4 16-2V12c-5-2-11-2-16 2z" fill="#fff"/><path d="M24 14v4M24 31v6" stroke="#b9d8f0" stroke-width="2"/>${face(23)}`,
 '쓰기·말하기':`<path d="M12 17L24 3l12 14z" fill="#ffe2bd"/><path d="M20 8l4-5 4 5z" fill="#4a3f66"/><rect x="12" y="16" width="24" height="22" fill="#ffab7a"/><path d="M12 37h24v4a5 5 0 01-5 5H17a5 5 0 01-5-5z" fill="#ff9db5"/>${face(26)}`,
 '문법':`<path d="M13 6h22a9 9 0 019 9v12a9 9 0 01-9 9H24l-9 8v-8h-2a9 9 0 01-9-9V15a9 9 0 019-9z" fill="#8fd3ae"/>${face(20)}`
};
const sticker=a=>`<svg class="sticker" viewBox="0 0 48 48" aria-hidden="true">${STICKER[a]}</svg>`;
