/* Stable IDs remain compatible with existing Firebase chat messages and Rules. */
import { mockupStickerSvg } from './mockup-stickers.js?v=20261231-2';

export const stickers = [
  {id:'cat_wait',pack:'Kucing',label:'Ngintip!',scene:'peek'},
  {id:'cat_sure',pack:'Kucing',label:'Ketahuan!',scene:'caught'},
  {id:'cat_hmm',pack:'Kucing',label:'Oyasumi',scene:'goodnight'},
  {id:'cat_coffee',pack:'Kucing',label:'Ngopi dulu',scene:'coffee'},
  {id:'cat_blush',pack:'Kucing',label:'Hehe...',scene:'tease'},
  {id:'cat_ready',pack:'Kucing',label:'Zzz...',scene:'sleep'},
  {id:'panda_know',pack:'Panda',label:'Mikir...',scene:'think'},
  {id:'panda_wait',pack:'Panda',label:'Ohayoo',scene:'morning'},
  {id:'panda_mau',pack:'Panda',label:'Peluk!',scene:'hug'},
  {id:'panda_gotcha',pack:'Panda',label:'Aman kok',scene:'reassure'},
  {id:'panda_yeay',pack:'Panda',label:'Hore!',scene:'cheer'},
  {id:'panda_late',pack:'Panda',label:'Sini duduk',scene:'seat'},
  {id:'marmut_shy',pack:'Marmut',label:'Salting!',scene:'shy'},
  {id:'marmut_peek',pack:'Marmut',label:'Ngumpet',scene:'cup'},
  {id:'marmut_tea',pack:'Marmut',label:'Nemenin?',scene:'letter'},
  {id:'marmut_sleep',pack:'Marmut',label:'5 menit lagi',scene:'sleepy'},
  {id:'marmut_happy',pack:'Marmut',label:'Hai~',scene:'wave'},
  {id:'marmut_sus',pack:'Marmut',label:'Yakin?',scene:'skeptic'}
];
export const stickerById = id => stickers.find(s => s.id === id);
export const stickerSvg = input => {
  const sticker = stickerById(input?.id);
  if (!sticker) return '';
  const pack = sticker.pack === 'Kucing' ? 'cat' : sticker.pack.toLowerCase();
  return mockupStickerSvg(pack, {word:sticker.label,scene:sticker.scene});
};
