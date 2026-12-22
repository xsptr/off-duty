/* Bundled sticker art; only the ID is stored in chat. */
export const stickers=[
  {id:'cat_wait',pack:'Kucing',label:'Nunggu nih',face:'cat',mood:'look',color:'#f5c7a4',accent:'#d86f68'},
  {id:'cat_sure',pack:'Kucing',label:'Boleh juga',face:'cat',mood:'wink',color:'#f1d49e',accent:'#e29d6d'},
  {id:'cat_hmm',pack:'Kucing',label:'Hmm…',face:'cat',mood:'sleep',color:'#d8cced',accent:'#8f82b6'},
  {id:'cat_coffee',pack:'Kucing',label:'Ngopi dulu',face:'cat',mood:'smile',color:'#cfe2d1',accent:'#7fa888'},
  {id:'cat_blush',pack:'Kucing',label:'Malu dikit',face:'cat',mood:'wink',color:'#f3c6d0',accent:'#d98097'},
  {id:'cat_ready',pack:'Kucing',label:'Siap!',face:'cat',mood:'happy',color:'#e6d6a8',accent:'#be9c52'},
  {id:'panda_know',pack:'Panda',label:'Aku tahu',face:'panda',mood:'look',color:'#c5deef',accent:'#5b89a6'},
  {id:'panda_wait',pack:'Panda',label:'Sebentar',face:'panda',mood:'sleep',color:'#e3d5ee',accent:'#9881b9'},
  {id:'panda_mau',pack:'Panda',label:'Mau?',face:'panda',mood:'wink',color:'#f5ceac',accent:'#d68a61'},
  {id:'panda_gotcha',pack:'Panda',label:'Ketahuan',face:'panda',mood:'look',color:'#efc7d7',accent:'#bb728e'},
  {id:'panda_yeay',pack:'Panda',label:'Hore!',face:'panda',mood:'happy',color:'#cfdfbc',accent:'#84a968'},
  {id:'panda_late',pack:'Panda',label:'Jangan lama',face:'panda',mood:'smile',color:'#f2dda9',accent:'#c2a16a'},
  {id:'marmut_shy',pack:'Marmut',label:'Malu nih',face:'marmut',mood:'wink',color:'#ffd0df',accent:'#d9799e'},
  {id:'marmut_peek',pack:'Marmut',label:'Ngintip 👀',face:'marmut',mood:'look',color:'#f9bfda',accent:'#bf6f9d'},
  {id:'marmut_tea',pack:'Marmut',label:'Nemenin?',face:'marmut',mood:'smile',color:'#ffd9e5',accent:'#da8ba7'},
  {id:'marmut_sleep',pack:'Marmut',label:'5 menit lagi',face:'marmut',mood:'sleep',color:'#edd3ed',accent:'#a885bd'},
  {id:'marmut_happy',pack:'Marmut',label:'Yeay!',face:'marmut',mood:'happy',color:'#ffc9d6',accent:'#dd7594'},
  {id:'marmut_sus',pack:'Marmut',label:'Yakin?',face:'marmut',mood:'look',color:'#f6c4e0',accent:'#b879a3'}
];

const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function marmutSvg(sticker){
  const ink='#744b62';
  const eyes=sticker.mood==='sleep'
    ? `<path d="M30 55q5 5 10 0M60 55q5 5 10 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`
    : sticker.mood==='wink'
      ? `<path d="M30 55q5-5 10 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/><circle cx="65" cy="55" r="3.1" fill="${ink}"/>`
      : `<circle cx="35" cy="55" r="3.2" fill="${ink}"/><circle cx="65" cy="55" r="3.2" fill="${ink}"/><circle cx="36" cy="54" r=".9" fill="#fff"/><circle cx="66" cy="54" r=".9" fill="#fff"/>`;
  const mouth=sticker.mood==='look'
    ? `<circle cx="50" cy="70" r="2.4" fill="${ink}"/>`
    : `<path d="M46 69q4 5 8 0" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stiker marmut: ${esc(sticker.label)}"><path d="M18 20Q28 7 53 11Q82 10 89 34Q96 60 80 81Q56 99 24 84Q5 68 10 45Q10 27 18 20Z" fill="${sticker.color}"/><circle cx="82" cy="21" r="6" fill="${sticker.accent}" opacity=".75"/>
    <path d="M10 62q0-28 26-34 33-7 48 17 9 15 3 29-6 14-37 15-29 0-37-14-3-5-3-13Z" fill="#f2aec5" stroke="${ink}" stroke-width="2.4"/>
    <path d="M11 60q0-25 23-31 10-2 19 0-16 8-19 25-4 21 9 34-25-2-30-17-2-5-2-11Z" fill="#fff2e9"/>
    <path d="M61 30q17 4 23 18 5 10 3 19-11-1-17-12-5-10-9-25Z" fill="#d98fa9"/>
    <ellipse cx="24" cy="41" rx="6" ry="7" fill="#d98fa9" stroke="${ink}" stroke-width="1.8"/><ellipse cx="76" cy="41" rx="6" ry="7" fill="#d98fa9" stroke="${ink}" stroke-width="1.8"/>
    <ellipse cx="24" cy="42" rx="2.5" ry="3" fill="#ffcddd"/><ellipse cx="76" cy="42" rx="2.5" ry="3" fill="#ffcddd"/>
    <ellipse cx="50" cy="57" rx="32" ry="25" fill="#ffd3e0" stroke="${ink}" stroke-width="2"/>
    <path d="M22 54q2-17 17-20 7-1 12 2-10 10-10 22-1 12 5 22-17-1-22-13-3-6-2-13Z" fill="#fff4ec"/>
    <path d="M58 34q16 1 22 15 2 6 1 11-11-2-15-12-3-7-8-14Z" fill="#e89ab4"/>
    <path d="M46 34q4-3 8 0 2 11-1 22l-3 9-3-9q-3-11-1-22Z" fill="#fff9f5"/>
    ${eyes}<ellipse cx="31" cy="64" rx="5" ry="2.6" fill="#ee9bb4" opacity=".7"/><ellipse cx="69" cy="64" rx="5" ry="2.6" fill="#ee9bb4" opacity=".7"/>
    <path d="M46 64q4-3 8 0l-4 4Z" fill="#ba768d"/>${mouth}
    <ellipse cx="26" cy="81" rx="7" ry="4" fill="#ffc8d7" stroke="${ink}" stroke-width="1.3"/><ellipse cx="74" cy="81" rx="7" ry="4" fill="#ffc8d7" stroke="${ink}" stroke-width="1.3"/>
    <rect x="11" y="85" width="78" height="20" rx="10" fill="${sticker.accent}"/><text x="50" y="99" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" font-size="10.5">${esc(sticker.label)}</text></svg>`;
}

export function stickerSvg(sticker){
  if(sticker.face==='marmut') return marmutSvg(sticker);
  const isCat=sticker.face==='cat',isMarmut=sticker.face==='marmut',ink=isCat?'#644b49':isMarmut?'#744b62':'#34465b';
  const ears=isCat?`<path d="M25 40 24 19 42 31M75 40 76 19 58 31" fill="#f9efe6" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`:isMarmut?`<ellipse cx="26" cy="37" rx="11" ry="12" fill="#e99db8" stroke="${ink}" stroke-width="2"/><ellipse cx="74" cy="37" rx="11" ry="12" fill="#e99db8" stroke="${ink}" stroke-width="2"/><ellipse cx="26" cy="37" rx="5" ry="6" fill="#ffd8e6"/><ellipse cx="74" cy="37" rx="5" ry="6" fill="#ffd8e6"/>`:`<circle cx="30" cy="32" r="12" fill="${ink}"/><circle cx="70" cy="32" r="12" fill="${ink}"/>`;
  const patches=isMarmut?`<path d="M45 26q-7 10-2 18q9 5 17-2q3-11-8-17Z" fill="#fff8f6" opacity=".9"/>`:isCat?'':`<ellipse cx="37" cy="51" rx="10" ry="13" fill="${ink}" transform="rotate(-13 37 51)"/><ellipse cx="63" cy="51" rx="10" ry="13" fill="${ink}" transform="rotate(13 63 51)"/>`;
  const eyeColor=isCat||isMarmut?ink:'#fff';
  const eyes=sticker.mood==='wink'?`<path d="M30 51q7-7 14 0" fill="none" stroke="${eyeColor}" stroke-width="3" stroke-linecap="round"/><circle cx="63" cy="50" r="3.2" fill="${eyeColor}"/>`:sticker.mood==='sleep'?`<path d="M30 51q7 6 14 0M56 51q7 6 14 0" fill="none" stroke="${eyeColor}" stroke-width="3" stroke-linecap="round"/>`:`<circle cx="37" cy="50" r="3.3" fill="${eyeColor}"/><circle cx="63" cy="50" r="3.3" fill="${eyeColor}"/>`;
  const mouth=sticker.mood==='look'?`<circle cx="50" cy="65" r="3.8" fill="${ink}"/>`:`<path d="M44 64q6 7 12 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
  const mouthExtras=isCat?`<path d="M29 63 17 59m12 8-12 3m54-7 12-4m-12 8 12 3" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>`:isMarmut?`<path d="M30 65 21 63m9 5-9 2m49-5 9-2m-9 5 9 2" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/><path d="M47 60q3-3 6 0l-3 3Z" fill="#bd748b"/>`:'';
  const paws=isMarmut?`<ellipse cx="32" cy="80" rx="9" ry="5" fill="#f3adc5" stroke="${ink}" stroke-width="1.3"/><ellipse cx="68" cy="80" rx="9" ry="5" fill="#f3adc5" stroke="${ink}" stroke-width="1.3"/>`:'';
  return `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stiker ${esc(sticker.face)}: ${esc(sticker.label)}"><path d="M18 20Q28 7 53 11Q82 10 89 34Q96 60 80 81Q56 99 24 84Q5 68 10 45Q10 27 18 20Z" fill="${sticker.color}"/><circle cx="82" cy="21" r="6" fill="${sticker.accent}" opacity=".75"/><path d="M16 36Q25 21 43 27" fill="none" stroke="#ffffff88" stroke-width="3" stroke-linecap="round"/>${ears}<ellipse cx="50" cy="54" rx="${isMarmut?35:32}" ry="30" fill="${isMarmut?'#ffd4e1':'#fff7ed'}" stroke="${ink}" stroke-width="2.4"/>${patches}${eyes}<ellipse cx="29" cy="61" rx="5" ry="2.5" fill="#e99aa1" opacity=".75"/><ellipse cx="71" cy="61" rx="5" ry="2.5" fill="#e99aa1" opacity=".75"/>${mouth}${mouthExtras}${paws}<rect x="11" y="85" width="78" height="20" rx="10" fill="${sticker.accent}"/><text x="50" y="99" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" font-size="10.5">${esc(sticker.label)}</text></svg>`;
}

export const stickerById = id => stickers.find(s => s.id === id);
