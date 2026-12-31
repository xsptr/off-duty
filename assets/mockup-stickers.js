/* Original interactive mockup artwork supplied by the user. */
export function mockupStickerSvg(pack,item){
 const cat=pack==="cat",panda=pack==="panda",marmut=pack==="marmut";
 const fur=cat?"#edc397":panda?"#fff8ec":"#f4b2c7";
 const shade=cat?"#ce8d69":panda?"#ddd9d4":"#d98ca9";
 const ink=cat?"#59434a":panda?"#303746":"#744b62";
 const ears=cat
  ? `<path d="M30 47 23 18 51 35M90 47l7-29-28 17" fill="${fur}" stroke="${ink}" stroke-width="3"/>`
  : `<circle cx="32" cy="41" r="${panda?14:10}" fill="${panda?ink:shade}"/><circle cx="88" cy="41" r="${panda?14:10}" fill="${panda?ink:shade}"/>`;
 const patches=panda?`<ellipse cx="45" cy="67" rx="11" ry="15" fill="${ink}"/><ellipse cx="75" cy="67" rx="11" ry="15" fill="${ink}"/>`:"";
 let eyes,mouth,prop="";
 if(item.scene==="goodnight"){
  eyes=`<path d="M37 66q8 7 16 0" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="75" cy="66" r="3" fill="${ink}"/>`;
  mouth=`<path d="M53 83q7 7 14 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  prop=`<text x="8" y="30" font-size="25">☾</text><path d="M85 100q14-12 21-31" fill="none" stroke="${fur}" stroke-width="14" stroke-linecap="round"/><circle cx="105" cy="68" r="9" fill="${fur}"/><path d="m96 52 3-10m8 15 8-6" stroke="#ffd46f" stroke-width="3"/>`;
 } else if(item.scene==="sleep"){
  eyes=`<path d="M37 67q8 8 16 0m14 0q8 8 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  mouth=`<path d="M55 84q5 4 10 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<rect x="11" y="94" width="98" height="24" rx="12" fill="#a7a5d0"/><text x="12" y="32" font-size="17">Z z</text>`;
 } else if(item.scene==="morning"){
  eyes=`<path d="M37 66q8 8 16 0m14 0q8 8 16 0" fill="none" stroke="white" stroke-width="3"/>`;
  mouth=`<ellipse cx="60" cy="85" rx="8" ry="10" fill="#ad627a"/>`;
  prop=`<circle cx="99" cy="28" r="12" fill="#ffd360"/><path d="M27 101 13 70m80 31 14-31" stroke="${fur}" stroke-width="14" stroke-linecap="round"/><circle cx="13" cy="69" r="8" fill="${fur}"/><circle cx="107" cy="69" r="8" fill="${fur}"/>`;
 } else if(item.scene==="peek"){
  eyes=`<circle cx="45" cy="65" r="7" fill="white"/><circle cx="75" cy="65" r="7" fill="white"/><circle cx="45" cy="65" r="2.5" fill="${ink}"/><circle cx="75" cy="65" r="2.5" fill="${ink}"/>`;
  mouth=`<circle cx="60" cy="83" r="3" fill="${ink}"/>`;
  prop=`<path d="M13 87h94l-9 31H22Z" fill="#d4a06f" stroke="${ink}" stroke-width="3"/><path d="m13 87-7-12 30 5m71 7 7-12-30 5" fill="#ecc393" stroke="${ink}" stroke-width="2"/>`;
 } else if(item.scene==="hug"){
  eyes=`<path d="M37 66q8-9 16 0m14 0q8-9 16 0" fill="none" stroke="white" stroke-width="3"/>`;
  mouth=`<ellipse cx="60" cy="84" rx="8" ry="10" fill="#ad627a"/>`;
  prop=`<path d="M60 108C31 86 42 72 55 79q4 2 5 7 1-5 5-7c13-7 24 7-5 29Z" fill="#ef6d8d"/><path d="M23 83q37 35 74 0" fill="none" stroke="${fur}" stroke-width="15" stroke-linecap="round"/>`;
 } else if(item.scene==="think"){
  eyes=`<circle cx="45" cy="65" r="3" fill="white"/><circle cx="75" cy="61" r="3" fill="white"/>`;
  mouth=`<path d="M53 86q7-4 14 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<path d="M23 28q6-13 18-5 7-11 19-2 12-8 25 6-4 12-19 12H31Z" fill="#e8ebef" stroke="${ink}" stroke-width="2"/><path d="m40 27 25 3-18-10 25 6" fill="none" stroke="${ink}" stroke-width="2"/>`;
 } else if(item.scene==="shy"){
  eyes=`<path d="M37 65q8-9 16 0m14 0q8-9 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  mouth=`<path d="M55 83q5 4 10 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<circle cx="41" cy="82" r="12" fill="${fur}" stroke="${ink}" stroke-width="2"/><circle cx="79" cy="82" r="12" fill="${fur}" stroke="${ink}" stroke-width="2"/><text x="8" y="35" font-size="20" fill="#ef6d94">♥</text><text x="95" y="35" font-size="20" fill="#ef6d94">♥</text>`;
 } else if(item.scene==="cup"){
  eyes=`<circle cx="45" cy="64" r="6" fill="white"/><circle cx="75" cy="64" r="6" fill="white"/><circle cx="45" cy="64" r="2" fill="${ink}"/><circle cx="75" cy="64" r="2" fill="${ink}"/>`;
  mouth=`<circle cx="60" cy="82" r="3" fill="${ink}"/>`;
  prop=`<path d="M18 84h84l-10 34H28Z" fill="#fff4ec" stroke="${ink}" stroke-width="3"/><path d="M102 89q20 0 13 16-3 5-15 5" fill="none" stroke="${ink}" stroke-width="5"/><path d="M46 95q14-10 28 0" fill="none" stroke="#df8ca9" stroke-width="3"/>`;
 } else if(item.scene==="caught"){
  eyes=`<circle cx="45" cy="65" r="7" fill="white"/><circle cx="75" cy="65" r="7" fill="white"/><circle cx="45" cy="65" r="2.5" fill="${ink}"/><circle cx="75" cy="65" r="2.5" fill="${ink}"/>`;
  mouth=`<ellipse cx="60" cy="85" rx="6" ry="9" fill="#ad627a"/>`;
  prop=`<path d="m12 44 9 8m90-8-9 8" stroke="#ef9268" stroke-width="4"/><text x="91" y="32" font-size="22">!</text>`;
 } else if(item.scene==="coffee"){
  eyes=`<path d="M37 66h16m14 0h16" fill="none" stroke="${ink}" stroke-width="3"/>`;
  mouth=`<path d="M53 84q7 5 14 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<path d="M75 86h28v27H75Z" fill="#fff6eb" stroke="${ink}" stroke-width="3"/><path d="M103 90q16-2 13 12-1 6-12 6M83 80q-4-6 0-11m11 11q-4-6 0-11" fill="none" stroke="${ink}" stroke-width="3"/>`;
 } else if(item.scene==="tease"){
  eyes=`<path d="M37 65q8-8 16 0" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="75" cy="65" r="3" fill="${ink}"/>`;
  mouth=`<path d="M52 83q8 9 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  prop=`<text x="88" y="38" font-size="24" fill="#ef6d94">♥</text><path d="M26 93q-9-10-8-18" fill="none" stroke="${fur}" stroke-width="14" stroke-linecap="round"/>`;
 } else if(item.scene==="reassure"){
  eyes=`<path d="M37 65q8-9 16 0m14 0q8-9 16 0" fill="none" stroke="white" stroke-width="3"/>`;
  mouth=`<path d="M52 83q8 8 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  prop=`<path d="M11 45q48-59 98 0" fill="#8eb8c5" stroke="${ink}" stroke-width="3"/><path d="M60 45v65" stroke="${ink}" stroke-width="3"/><text x="90" y="80" font-size="17">♥</text>`;
 } else if(item.scene==="cheer"){
  eyes=`<path d="M37 65q8-9 16 0m14 0q8-9 16 0" fill="none" stroke="white" stroke-width="3"/>`;
  mouth=`<ellipse cx="60" cy="85" rx="8" ry="10" fill="#ad627a"/>`;
  prop=`<path d="M98 20v91M98 20l19 7-19 8" fill="#f4ac63" stroke="${ink}" stroke-width="2"/><path d="M23 98 11 72" stroke="${fur}" stroke-width="14" stroke-linecap="round"/><text x="8" y="40" font-size="21">✦</text>`;
 } else if(item.scene==="seat"){
  eyes=`<path d="M37 66q8 7 16 0m14 0q8 7 16 0" fill="none" stroke="white" stroke-width="3"/>`;
  mouth=`<path d="M53 83q7 6 14 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<path d="M9 93h103v8H9ZM14 75h7v18h-7m81-18h7v18h-7" fill="#ba9079" stroke="${ink}" stroke-width="2"/>`;
 } else if(item.scene==="letter"){
  eyes=`<path d="M37 65q8-9 16 0m14 0q8-9 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  mouth=`<path d="M53 82q7 8 14 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<rect x="32" y="86" width="56" height="32" rx="3" fill="#fff6ee" stroke="${ink}" stroke-width="2"/><path d="m32 88 28 18 28-18" fill="none" stroke="${ink}" stroke-width="2"/><text x="53" y="104" font-size="18" fill="#ef6d94">♥</text>`;
 } else if(item.scene==="sleepy"){
  eyes=`<path d="M37 66q8 8 16 0m14 0q8 8 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  mouth=`<path d="M55 84q5 4 10 0" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<rect x="10" y="94" width="100" height="24" rx="12" fill="#bba6ca"/><text x="12" y="32" font-size="17">Z z</text><circle cx="99" cy="32" r="12" fill="#fff4dc" stroke="${ink}" stroke-width="2"/><path d="M99 24v8l5 3" fill="none" stroke="${ink}" stroke-width="2"/>`;
 } else if(item.scene==="skeptic"){
  eyes=`<path d="M37 62q8-5 16 0m14 0q8-5 16 0" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="48" cy="67" r="3" fill="${ink}"/><circle cx="78" cy="67" r="3" fill="${ink}"/>`;
  mouth=`<path d="M53 88q7-5 14-2" fill="none" stroke="${ink}" stroke-width="2"/>`;
  prop=`<path d="m91 28 8-5m-5 12 11-2" fill="none" stroke="#be577b" stroke-width="4"/><text x="8" y="36" font-size="19">?</text>`;
 } else {
  eyes=`<path d="M37 65q8-9 16 0m14 0q8-9 16 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
  mouth=`<ellipse cx="60" cy="84" rx="8" ry="10" fill="#ad627a"/>`;
  prop=`<path d="M25 103 11 76m84 27 14-27" stroke="${fur}" stroke-width="14" stroke-linecap="round"/><path d="M12 48q36-34 85-8 13 7 18-4" fill="none" stroke="#e875a6" stroke-width="8"/><text x="9" y="30" font-size="18">✦</text>`;
 }
 return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${item.word}">
  ${cat?`<path d="M88 103q30 7 21-18" fill="none" stroke="${shade}" stroke-width="10" stroke-linecap="round"/>`:""}
  <ellipse cx="60" cy="103" rx="${marmut?45:40}" ry="29" fill="${shade}" stroke="${ink}" stroke-width="2"/>
  ${ears}<ellipse cx="60" cy="66" rx="${marmut?45:41}" ry="40" fill="${fur}" stroke="${ink}" stroke-width="3"/>
  ${patches}
  <ellipse cx="32" cy="79" rx="8" ry="5" fill="#ed86a3" opacity=".75"/>
  <ellipse cx="88" cy="79" rx="8" ry="5" fill="#ed86a3" opacity=".75"/>
  ${eyes}<path d="M56 76q4-3 8 0-4 4-8 0" fill="${ink}"/>${mouth}
  ${prop}
  <rect x="8" y="114" width="104" height="23" rx="10" fill="${cat?"#aa7053":panda?"#52677a":"#c66d93"}"/>
  <text x="60" y="129" text-anchor="middle" fill="white" font-family="system-ui" font-size="12" font-weight="800">${item.word}</text>
 </svg>`;
}
