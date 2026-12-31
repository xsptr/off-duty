/* Stable IDs are the only sticker data stored in Firebase. */
export const stickers = [
  {id:'cat_wait',pack:'Kucing',label:'Ngintip!',face:'cat',scene:'box',color:'#f6cb9d',accent:'#aa633f'},
  {id:'cat_sure',pack:'Kucing',label:'Ketahuan!',face:'cat',scene:'caught',color:'#f5d6a7',accent:'#ad6938'},
  {id:'cat_hmm',pack:'Kucing',label:'Oyasumi',face:'cat',scene:'night',color:'#b9b9dc',accent:'#665482'},
  {id:'cat_coffee',pack:'Kucing',label:'Ngopi dulu',face:'cat',scene:'coffee',color:'#c9e4ca',accent:'#568769'},
  {id:'cat_blush',pack:'Kucing',label:'Hehe...',face:'cat',scene:'tease',color:'#f6becd',accent:'#ad547b'},
  {id:'cat_ready',pack:'Kucing',label:'Zzz...',face:'cat',scene:'sleep',color:'#d5d0ea',accent:'#8572a2'},
  {id:'panda_know',pack:'Panda',label:'Mikir...',face:'panda',scene:'think',color:'#c9daea',accent:'#557d9d'},
  {id:'panda_wait',pack:'Panda',label:'Ohayoo',face:'panda',scene:'morning',color:'#ffe0aa',accent:'#be7e45'},
  {id:'panda_mau',pack:'Panda',label:'Peluk!',face:'panda',scene:'hug',color:'#f4cbd6',accent:'#ab5f7e'},
  {id:'panda_gotcha',pack:'Panda',label:'Aman kok',face:'panda',scene:'umbrella',color:'#c8d9e5',accent:'#4b7793'},
  {id:'panda_yeay',pack:'Panda',label:'Hore!',face:'panda',scene:'flag',color:'#d1e7b8',accent:'#668b54'},
  {id:'panda_late',pack:'Panda',label:'Sini duduk',face:'panda',scene:'seat',color:'#e9d7c3',accent:'#9e735c'},
  {id:'marmut_shy',pack:'Marmut',label:'Salting!',face:'marmut',scene:'fluster',color:'#ffc7dd',accent:'#bd5a84'},
  {id:'marmut_peek',pack:'Marmut',label:'Ngumpet',face:'marmut',scene:'hide',color:'#f8c3de',accent:'#ae648d'},
  {id:'marmut_tea',pack:'Marmut',label:'Nemenin?',face:'marmut',scene:'tea',color:'#ffd5dd',accent:'#ad6e87'},
  {id:'marmut_sleep',pack:'Marmut',label:'5 menit lagi',face:'marmut',scene:'alarm',color:'#dfc9e5',accent:'#8e6a9d'},
  {id:'marmut_happy',pack:'Marmut',label:'Hai~',face:'marmut',scene:'wave',color:'#ffd1d8',accent:'#ba657d'},
  {id:'marmut_sus',pack:'Marmut',label:'Yakin?',face:'marmut',scene:'sideeye',color:'#f7c6dc',accent:'#aa668e'}
];
export const stickerById = id => stickers.find(s => s.id === id);
const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const palette = {cat:{ink:'#634a43',fur:'#fff0d9'},panda:{ink:'#344455',fur:'#faf9f4'},marmut:{ink:'#71495f',fur:'#ffd2df'}};
const path = (d,c,w=2.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

function sceneBack(s){
  const a=s.accent;
  switch(s.scene){
    case 'night': return `${circle(94,21,12,'#fff0c4')}${circle(99,16,11,s.color)}${circle(18,24,2,'#fff')}${circle(104,47,2,'#fff')}`;
    case 'morning': return `${circle(91,25,14,'#f5a549')}${path('M91 3v5M91 42v5M71 25h5m30 0h5M76 10l4 4m22-4-4 4','#f5a549',2)}`;
    case 'sleep': return `<text x="89" y="32" font-size="19" font-weight="900" fill="${a}">Z</text><text x="103" y="19" font-size="11" font-weight="900" fill="${a}">z</text>`;
    case 'caught': return path('M10 17l7 7M28 9l3 9M102 14l-6 9M109 45l-9 2',a,3);
    case 'tease': case 'fluster': return `<path d="M94 15q-6-7-10 0-2 5 10 13 12-8 10-13-4-7-10 0Z" fill="#da6384"/>${s.scene==='fluster'?'<path d="M20 14q-6-7-10 0-2 5 10 13 12-8 10-13-4-7-10 0Z" fill="#da6384"/>':''}`;
    case 'think': return `${circle(90,23,15,'#fafcff')}${circle(71,38,3,'#fafcff')}${circle(78,34,4,'#fafcff')}${path('M85 21q3-6 7-1-1 4-4 5v2M88 31v1',a,2)}`;
    case 'umbrella': return `<path d="M18 32Q59-9 102 32Z" fill="#79a9be"/>${path('M18 32q10 8 21 0 10 8 20 0 10 8 21 0 10 8 22 0M59 32v65q0 8 8 4',a,2)}`;
    case 'flag': return `${path('M95 14v73',a,3)}<path d="M95 14l20 7-20 8Z" fill="#eda169"/>${circle(20,22,3,'#fff')}`;
    case 'seat': return `<path d="M14 75h36v8H14zM17 55h6v22h-6M22 83v11m22-11v11" fill="#c89476" stroke="${a}" stroke-width="2"/>`;
    case 'hide': return `<path d="M8 10h104v69H8Z" fill="#e4b4a1"/>${path('M8 20h104M8 37h104','#f2d2c3',2)}`;
    case 'alarm': return `${circle(96,27,15,'#fff8ee')}${circle(96,27,11,'#f8e7c2')}${path('M96 18v10l7 4M78 14l-3-4m35 4 3-4',a,2)}`;
    case 'sideeye': return `${circle(95,23,13,'#fff3ed')}${path('M89 20h11M89 26h7',a,2)}`;
    default: return '';
  }
}
function figure(s){
  const {ink,fur}=palette[s.face],m=s.face==='marmut',p=s.face==='panda',cat=s.face==='cat';
  const body=`<ellipse cx="60" cy="76" rx="${m?37:29}" ry="${m?27:25}" fill="${fur}" stroke="${ink}" stroke-width="2.5"/><ellipse cx="38" cy="94" rx="8" ry="4" fill="${fur}" stroke="${ink}" stroke-width="2"/><ellipse cx="81" cy="94" rx="8" ry="4" fill="${fur}" stroke="${ink}" stroke-width="2"/>`;
  const raised=['morning','flag'].includes(s.scene),wave=['night','wave'].includes(s.scene),hug=s.scene==='hug';
  const arms=raised?path('M36 70Q18 51 16 39M84 70q20-18 21-31',ink,8):wave?path('M36 75q-17 8-19 18M84 72q20-10 21-27',ink,8):hug?path('M31 70q-23 13-12 24M88 70q23 13 11 24',ink,8):path(s.scene==='fluster'?'M33 69l14 15M86 69 73 84':'M33 72 22 83M87 72 98 82',ink,7);
  const ears=cat?`<path d="M34 39 29 19l18 11M81 39l6-20-18 11" fill="#f8e4cc" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`:p?`${circle(35,34,12,ink)}${circle(83,34,12,ink)}`:`${circle(39,37,7,'#dd8ea8')}${circle(79,37,7,'#dd8ea8')}${circle(39,37,3,'#ffdce5')}${circle(79,37,3,'#ffdce5')}`;
  const patches=p?`<ellipse cx="48" cy="52" rx="9" ry="11" fill="${ink}" transform="rotate(-17 48 52)"/><ellipse cx="70" cy="52" rx="9" ry="11" fill="${ink}" transform="rotate(17 70 52)"/>`:m?'<path d="M43 32q-17 7-14 25 2 10 10 14-1-19 13-36Z" fill="#fff4e9"/><path d="M69 32q17 5 18 23-9-3-14-12Z" fill="#ecaac0"/>':'';
  const eye=p?'#fff':ink;
  let eyes=`${circle(48,52,3.4,eye)}${circle(70,52,3.4,eye)}`,mouth=path('M54 65q5 6 10 0',ink,2.3);
  switch(s.scene){
    case 'box': case 'hide': eyes=`${circle(48,52,4.3,eye)}${circle(70,52,4.3,eye)}`;mouth=circle(59,65,3,ink);break;
    case 'caught': case 'fluster': eyes=`${circle(48,52,5,eye)}${circle(70,52,5,eye)}`;mouth=`<ellipse cx="59" cy="65" rx="4" ry="6" fill="${ink}"/>`;break;
    case 'night': case 'wave': case 'tease': eyes=`${path('M43 52q6 5 11 0',eye,2.5)}${circle(70,52,3.4,eye)}`;break;
    case 'coffee': eyes=path('M44 52h10M65 52h10',eye,2.6);break;
    case 'sleep': case 'alarm': case 'seat': case 'hug': eyes=path('M43 52q6 5 11 0M65 52q6 5 11 0',eye,2.6);break;
    case 'morning': case 'flag': eyes=path('M43 52q6-6 11 0M65 52q6-6 11 0',eye,2.6);mouth=`<ellipse cx="59" cy="66" rx="5" ry="6" fill="${ink}"/>`;break;
    case 'think': eyes=`${circle(48,54,3.4,eye)}${circle(70,49,3.4,eye)}`;mouth=circle(60,65,2.5,ink);break;
    case 'sideeye': eyes=`${circle(51,52,3.5,eye)}${circle(73,52,3.5,eye)}`;mouth=path('M55 66q5-3 9 0',ink,2);break;
  }
  const cheeks=`<ellipse cx="39" cy="64" rx="${s.scene==='fluster'?8:5}" ry="3" fill="#e994a7" opacity=".8"/><ellipse cx="79" cy="64" rx="${s.scene==='fluster'?8:5}" ry="3" fill="#e994a7" opacity=".8"/>`;
  const nose=m?'<path d="M55 60q4-3 8 0l-4 3Z" fill="#b7758b"/>':circle(59,60,2.3,ink);
  const whiskers=cat?path('M37 63 26 60m11 8-11 3M81 63l11-3m-11 8 11 3',ink,1.4):'';
  const tilt=({caught:-9,tease:8,think:-5,sideeye:7,fluster:-7,hide:5}[s.scene]||0);
  return `${body}${arms}<g transform="rotate(${tilt} 59 54)">${ears}<ellipse cx="59" cy="53" rx="${m?32:30}" ry="29" fill="${fur}" stroke="${ink}" stroke-width="2.5"/>${patches}${eyes}${cheeks}${nose}${mouth}${whiskers}</g>`;
}
function sceneFront(s){
  const c=palette[s.face].ink;
  switch(s.scene){
    case 'box': return `<path d="M10 75h100v23H10Z" fill="#c89562" stroke="${c}" stroke-width="2"/><path d="M10 75l20-14 29 14 30-14 21 14" fill="#e9bd8c" stroke="${c}" stroke-width="2"/>`;
    case 'night': case 'wave': return `<ellipse cx="105" cy="45" rx="6" ry="9" fill="${palette[s.face].fur}" stroke="${c}" stroke-width="2"/>`;
    case 'coffee': case 'tea': return `<path d="M78 73h22v16q-11 9-22 0Z" fill="#fffaf3" stroke="${c}" stroke-width="2"/>${path('M100 78q11 0 4 10h-4M83 68q-3-4 0-7M92 68q-3-4 0-7',c,2)}`;
    case 'sleep': return `<path d="M9 82q46-30 102 0v16H9Z" fill="#c2b9d8" stroke="${c}" stroke-width="2"/><ellipse cx="36" cy="80" rx="21" ry="9" fill="#f7efff"/>`;
    case 'think': return `<path d="M12 79l30 1-2 15-28-2Z" fill="#fff" stroke="${c}" stroke-width="2"/>${path('M17 83l19 1M17 88l14 1',c,1.3)}`;
    case 'hug': return '<path d="M59 80q-10-10-17-2-5 8 17 21 22-13 17-21-7-8-17 2Z" fill="#d67e96"/>';
    case 'umbrella': return path('M15 59l5 9m82-12 4 9','#87b3cc',3);
    case 'hide': return `<path d="M8 72q25 6 51 0 27-6 53 0v26H8Z" fill="#d99d89" stroke="${c}" stroke-width="2"/>${path('M8 82h104','#f4cebc',2)}`;
    case 'alarm': return '<path d="M20 84q39-17 75 3v11H20Z" fill="#f6dce9"/>';
    case 'tease': return '<path d="M94 38q-6-7-10 0-2 5 10 13 12-8 10-13-4-7-10 0Z" fill="#d5597d"/>';
    default: return '';
  }
}
export function stickerSvg(input){
  const s=stickerById(input?.id);
  if(!s) return '';
  return `<svg viewBox="0 0 120 126" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Stiker ${esc(s.pack)}: ${esc(s.label)}"><rect x="3" y="3" width="114" height="115" rx="28" fill="${s.color}"/>${sceneBack(s)}${figure(s)}${sceneFront(s)}<rect x="7" y="98" width="106" height="23" rx="11.5" fill="${s.accent}"/><text x="60" y="114" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="${s.label.length>10?11:13}">${esc(s.label)}</text></svg>`;
}
