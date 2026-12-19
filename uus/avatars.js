'use strict';
/* ===== avatarid: 10 tegelast, igaüks eri kunstitehnikas ===== */
const AVS=(()=>{
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const R=(a,b)=>a+(b-a)*rnd();
const wrap=(inner,defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="c"><circle cx="50" cy="50" r="50"/></clipPath>${defs}</defs><g clip-path="url(#c)">${inner}</g></svg>`;
const L={};

/* 1. Rebane – akvarell */
{sd=11;const f=`<filter id="wc" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/><feGaussianBlur stdDeviation="0.45"/></filter><filter id="pp"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.18 0"/></filter>`;
let snow='';for(let i=0;i<14;i++)snow+=`<circle cx="${R(4,96).toFixed(1)}" cy="${R(4,60).toFixed(1)}" r="${R(.8,1.8).toFixed(1)}" fill="#fff" opacity=".9"/>`;
L.rebane=wrap(`<rect width="100" height="100" fill="#f7f1e6"/><rect width="100" height="100" filter="url(#pp)"/>
<g filter="url(#wc)"><circle cx="26" cy="26" r="30" fill="#a9cbe0" opacity=".55"/><circle cx="80" cy="34" r="26" fill="#c4d9e6" opacity=".5"/><circle cx="70" cy="86" r="30" fill="#f1d2bd" opacity=".45"/>
<path d="M25 52 L19 17 L43 36Z" fill="#e07a2f" opacity=".9"/><path d="M75 52 L81 17 L57 36Z" fill="#e07a2f" opacity=".9"/>
<path d="M27 41 L23 24 L36 34Z" fill="#7a3b1a" opacity=".55"/><path d="M73 41 L77 24 L64 34Z" fill="#7a3b1a" opacity=".55"/>
<path d="M50 82 C34 80 21 66 21 50 C21 38 34 32 50 32 C66 32 79 38 79 50 C79 66 66 80 50 82Z" fill="#e8823a" opacity=".88"/>
<ellipse cx="50" cy="42" rx="22" ry="9" fill="#c35e1d" opacity=".35"/><ellipse cx="40" cy="47" rx="8" ry="5" fill="#f5a35d" opacity=".5"/>
<path d="M50 84 C40 82 33 72 32 62 C38 62 44 66 50 66 C56 66 62 62 68 62 C67 72 60 82 50 84Z" fill="#fdf8ef" opacity=".95"/>
<circle cx="34" cy="63" r="4.5" fill="#f08a7a" opacity=".45"/><circle cx="66" cy="63" r="4.5" fill="#f08a7a" opacity=".45"/>
<path d="M18 86 C36 95 64 95 82 86 L86 104 L14 104Z" fill="#c0392b" opacity=".85"/><path d="M30 92 L34 102 M44 95 L46 104 M58 95 L57 104 M71 92 L68 102" stroke="#2e7d4f" stroke-width="3" opacity=".7"/></g>
<path d="M37 54 Q41 57.5 45 54 M55 54 Q59 57.5 63 54" stroke="#3a2416" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<ellipse cx="50" cy="67.5" rx="4" ry="3" fill="#2d1d14"/><path d="M47 72 Q50 74.5 53 72" stroke="#3a2416" stroke-width="1.2" fill="none" stroke-linecap="round"/>${snow}`,f)}

/* 2. Põhjapõder – linoollõige */
{sd=21;const f=`<filter id="rf"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="5"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0.94  0 0 0 0 0.9  0 0 0 0 0.81  0 0 0 -1.2 0.55"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
let gouge='';for(let i=0;i<70;i++){const x=R(0,100),y=R(0,100),a=R(-.6,.6),l=R(3,7);gouge+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(l/2).toFixed(1)} ${(a*3).toFixed(1)} ${l.toFixed(1)} ${(a*1.5).toFixed(1)}" stroke="#efe5cf" stroke-width="${R(.6,1.1).toFixed(2)}" fill="none" stroke-linecap="round"/>`}
const ant=`M44 41 C41 33 37 27 31 19 M38 31 L29 31 M34.5 25.5 L37 16 M31 19 L26 15`;
L.poder=wrap(`<rect width="100" height="100" fill="#efe5cf"/><g filter="url(#rf)"><rect width="100" height="100" fill="#a8232b"/>${gouge}
<path d="M47 6 l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z" fill="#efe5cf" transform="translate(3 0)"/>
<g stroke="#1d1a1a" stroke-width="3.4" fill="none" stroke-linecap="round"><path d="${ant}"/><path d="${ant}" transform="translate(100 0) scale(-1 1)"/></g>
<ellipse cx="35" cy="46" rx="8" ry="3.6" transform="rotate(25 35 46)" fill="#1d1a1a"/><ellipse cx="65" cy="46" rx="8" ry="3.6" transform="rotate(-25 65 46)" fill="#1d1a1a"/>
<path d="M50 38 C59 38 63 47 63 57 C63 70 57 81 50 84 C43 81 37 70 37 57 C37 47 41 38 50 38Z" fill="#1d1a1a"/>
<path d="M26 104 C30 88 40 82 50 84 C60 82 70 88 74 104Z" fill="#1d1a1a"/>
<g stroke="#efe5cf" stroke-width="1.1" fill="none" stroke-linecap="round"><path d="M42 54 q3 -2.4 6 0 M52 54 q3 -2.4 6 0"/><path d="M41 62 q2 4 1 9 M59 62 q-2 4 -1 9"/><path d="M45 44 l2 4 M55 44 l-2 4 M50 42 v5"/><path d="M36 92 q4 -4 8 -2 M56 90 q4 -2 8 2 M44 97 q6 -3 12 0"/></g>
<circle cx="45" cy="55.5" r="1.4" fill="#efe5cf"/><circle cx="55" cy="55.5" r="1.4" fill="#efe5cf"/><ellipse cx="50" cy="78" rx="5" ry="4" fill="#c63a3a"/><path d="M48 76.5 q1.5 -1 3 0" stroke="#efe5cf" stroke-width=".8" fill="none"/></g>
<rect width="100" height="100" fill="#000" filter="url(#ink)" opacity=".5"/>`,f)}

/* 3. Lumememm – paberlõige */
{sd=31;const f=`<filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0.6" dy="1.5" stdDeviation="0.9" flood-color="#0b1a2a" flood-opacity=".45"/></filter><filter id="pt"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.12 0"/></filter>`;
const star=(x,y,s,c)=>`<path d="M${x} ${y-s} L${x+s*.87} ${y+s/2} L${x-s*.87} ${y+s/2}Z M${x} ${y+s} L${x+s*.87} ${y-s/2} L${x-s*.87} ${y-s/2}Z" fill="${c}" filter="url(#ds)"/>`;
let st='';[[14,18,4],[84,14,3.4],[76,34,2.6],[20,44,2.4],[90,52,2.8],[8,62,2.2]].forEach(([x,y,s])=>st+=star(x,y,s,'#f4f7fb'));
L.lumi=wrap(`<rect width="100" height="100" fill="#2c5d87"/><circle cx="50" cy="30" r="44" fill="#386d99" filter="url(#ds)"/>${st}
<path d="M-5 84 C20 72 40 78 55 82 C72 86 88 74 105 78 V105 H-5Z" fill="#dfe8ef" filter="url(#ds)"/><path d="M-5 92 C25 84 60 94 105 86 V105 H-5Z" fill="#fff" filter="url(#ds)"/>
<g filter="url(#ds)"><path d="M33 60 L18 50 M18 50 L14 46 M18 50 L13 52" stroke="#6b4426" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M67 60 L82 50 M82 50 L86 46 M82 50 L87 52" stroke="#6b4426" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>
<circle cx="50" cy="82" r="21" fill="#fff" filter="url(#ds)"/><circle cx="50" cy="58" r="15.5" fill="#fff" filter="url(#ds)"/><circle cx="50" cy="37" r="12" fill="#fff" filter="url(#ds)"/>
<path d="M36 46 C44 50 56 50 64 46 L65 51 C56 55 44 55 35 51Z" fill="#d23b35" filter="url(#ds)"/><path d="M57 50 L60 66 L66 64 L61 49Z" fill="#d23b35" filter="url(#ds)"/><path d="M58.5 55 L64 54 M59.5 60 L65 59" stroke="#f4f7fb" stroke-width="1.2"/>
<rect x="37" y="23" width="26" height="4.5" rx="1" fill="#1f1f22" filter="url(#ds)"/><rect x="41" y="8" width="18" height="16" rx="1.5" fill="#1f1f22" filter="url(#ds)"/><rect x="41" y="19" width="18" height="3.5" fill="#2e7d4f"/><circle cx="55" cy="20.8" r="2" fill="#d23b35"/>
<path d="M49 39 L62 42 L49 42.5Z" fill="#f08a24" filter="url(#ds)"/>
<circle cx="45.5" cy="35" r="1.6" fill="#1f1f22"/><circle cx="54.5" cy="35" r="1.6" fill="#1f1f22"/><circle cx="43" cy="40" r="2.2" fill="#f4a6a0" opacity=".8"/><circle cx="57" cy="40" r="2.2" fill="#f4a6a0" opacity=".8"/>
<circle cx="50" cy="60" r="1.7" fill="#1f1f22"/><circle cx="50" cy="66" r="1.7" fill="#1f1f22"/><circle cx="50" cy="78" r="1.9" fill="#1f1f22"/>
<rect width="100" height="100" filter="url(#pt)"/>`,f)}

/* 4. Päkapikk – vilt */
{const f=`<filter id="ft" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d"/><feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="6" result="m"/><feColorMatrix in="m" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 0.5" result="ma"/><feComposite in="ma" in2="d" operator="in" result="mm"/><feMerge><feMergeNode in="d"/><feMergeNode in="mm"/></feMerge></filter>`;
const sti='stroke="#fff" stroke-opacity=".75" stroke-width=".8" stroke-dasharray="1.7 1.5" fill="none" stroke-linecap="round"';
L.paka=wrap(`<g filter="url(#ft)"><rect width="100" height="100" fill="#2f7f78"/><circle cx="16" cy="20" r="3" fill="#f0c45a"/><circle cx="86" cy="70" r="2.4" fill="#f0c45a"/><circle cx="12" cy="76" r="2" fill="#fff"/>
<path d="M30 62 L17 52 L31 70Z" fill="#f2c6a0"/><path d="M70 62 L83 52 L69 70Z" fill="#f2c6a0"/>
<circle cx="50" cy="63" r="21" fill="#f2c6a0"/>
<path d="M27 54 C32 32 46 15 75 9 C66 22 66 38 73 54Z" fill="#c8312f"/><path d="M48 30 C54 26 60 22 66 20" ${sti}/>
<rect x="25" y="49" width="50" height="11" rx="5.5" fill="#f3efe6"/><circle cx="76" cy="10" r="6.5" fill="#f3efe6"/>
<path d="M22 104 L22 88 L31 82 L40 90 L50 82 L60 90 L69 82 L78 88 L78 104Z" fill="#3f8f3a"/></g>
<rect x="27.5" y="51.5" width="45" height="6" rx="3" ${sti}/><path d="M25 92 L31 86 L40 93 L50 86 L60 93 L69 86 L75 92" ${sti}/><path d="M31 54 C35 36 47 21 70 13" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="1.7 1.5" fill="none" stroke-linecap="round"/>
<ellipse cx="42.5" cy="65" rx="2.2" ry="2.8" fill="#2a1c17"/><ellipse cx="57.5" cy="65" rx="2.2" ry="2.8" fill="#2a1c17"/><circle cx="43.2" cy="64" r=".7" fill="#fff"/><circle cx="58.2" cy="64" r=".7" fill="#fff"/>
<circle cx="37" cy="71" r="4" fill="#e88f8a" opacity=".75"/><circle cx="63" cy="71" r="4" fill="#e88f8a" opacity=".75"/><ellipse cx="50" cy="70" rx="2.6" ry="2.2" fill="#e8a982"/>
<path d="M45 76 Q50 80 55 76" stroke="#7a3b2e" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,f)}

/* 5. Öökull – mosaiik */
{sd=51;const T=3.3,G=.45;let tiles='';
const inE=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const tri=(x,y,a,b,c)=>{const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);const d1=s([x,y],a,b),d2=s([x,y],b,c),d3=s([x,y],c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))};
const col=(x,y)=>{const d1=Math.hypot(x-39,y-48),d2=Math.hypot(x-61,y-48);
  for(const d of [d1,d2]){if(d<3.4)return'#1b1b1b';if(d<6.6)return'#fbf3df';if(d<10)return'#f2a03d'}
  if(tri(x,y,[45,55],[55,55],[50,64]))return'#f2a03d';
  if(tri(x,y,[26,22],[38,34],[26,40])||tri(x,y,[74,22],[62,34],[74,40]))return'#5a361d';
  if(inE(x,y,50,60,27,31)){if(y>76&&y<83)return (Math.floor(x/T)%2?'#c0392b':'#f3efe6');if(inE(x,y,50,72,15,16))return (Math.floor(y/T)%2?'#e3c79c':'#cfae7f');return (Math.floor((x+y)/T)%3?'#7a4e2d':'#8d5d36')}
  if((Math.round(x)===14&&Math.round(y)===16)||(Math.round(x)===86&&Math.round(y)===20)||(Math.round(x)===18&&Math.round(y)===80))return'#f0c45a';
  return ['#1f3354','#22395c','#1b2d4a','#263f66'][Math.floor(rnd()*4)]};
const sh=(h,k)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;r=Math.max(0,Math.min(255,r+k));g=Math.max(0,Math.min(255,g+k));b=Math.max(0,Math.min(255,b+k));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
for(let y=0;y<100;y+=T+G)for(let x=0;x<100;x+=T+G){const cx=x+T/2,cy=y+T/2;const c=sh(col(cx,cy),Math.round(R(-14,14)));tiles+=`<rect x="${(x+R(-.3,.3)).toFixed(2)}" y="${(y+R(-.3,.3)).toFixed(2)}" width="${T}" height="${T}" rx=".5" fill="${c}" transform="rotate(${R(-7,7).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`}
L.kull=wrap(`<rect width="100" height="100" fill="#d9d2c3"/>${tiles}<rect width="100" height="100" fill="url(#gl)"/>`,`<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`)}

/* 6. Kapibaara – pliiatsijoonistus (mandariiniga peas) */
{sd=61;const f=`<pattern id="h1" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="2" stroke="#3a2a1c" stroke-width=".5"/></pattern><pattern id="h2" width="1.5" height="1.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="1.5" stroke="#a5713f" stroke-width=".8"/></pattern><pattern id="h5" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-50)"><line x1="0" y1="0" x2="0" y2="1.4" stroke="#7a4e2a" stroke-width=".8"/></pattern><pattern id="h3" width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><line x1="0" y1="0" x2="0" y2="1.3" stroke="#f08a1c" stroke-width=".85"/></pattern><pattern id="h4" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(60)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#3d7a4a" stroke-width=".8"/></pattern><pattern id="h6" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(10)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#c2413b" stroke-width=".8"/></pattern><filter id="pg"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.48  0 0 0 0 0.44  0 0 0 0.1 0"/></filter><filter id="wb"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>`;
const sk=(d,w=.7,n=3,c='#2b2017')=>{let o='';for(let i=0;i<n;i++)o+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${R(.4,.7).toFixed(2)}" stroke-linecap="round" transform="translate(${R(-.7,.7).toFixed(2)} ${R(-.7,.7).toFixed(2)})"/>`;return o};
const head='M28 46 C28 34 38 30 50 30 C62 30 72 34 72 46 L74 70 C74 82 64 90 50 90 C36 90 26 82 26 70Z';
const snout='M33 66 C33 59 40 57 50 57 C60 57 67 59 67 66 L67 78 C67 85 60 90 50 90 C40 90 33 85 33 78Z';
const earL='M30 38 C26 34 27 28 32 29 C35 30 35 35 33 38Z',earR='M70 38 C74 34 73 28 68 29 C65 30 65 35 67 38Z';
L.kapi=wrap(`<rect width="100" height="100" fill="#fbfaf5"/><rect width="100" height="100" filter="url(#pg)"/>
<g filter="url(#wb)"><path d="M14 104 C18 92 32 88 50 90 C68 88 82 92 86 104Z" fill="url(#h6)" opacity=".75"/>
<path d="${head}" fill="#d9b48a" opacity=".55"/><path d="${head}" fill="url(#h2)" opacity=".9"/><path d="M26 70 C26 82 36 90 50 90 C40 84 34 74 34 60 C34 50 36 40 42 31 C32 33 28 38 28 46Z" fill="url(#h1)" opacity=".45"/>
<path d="${snout}" fill="url(#h5)" opacity=".85"/><path d="${earL}" fill="url(#h5)"/><path d="${earR}" fill="url(#h5)"/>
<circle cx="50" cy="21" r="10" fill="#f7b267" opacity=".6"/><circle cx="50" cy="21" r="10" fill="url(#h3)"/><path d="M50 11 C47 6 42 6 40 8 C43 11 47 11 50 11Z" fill="url(#h4)"/><path d="M50 11 C53 6 58 6 60 9 C57 11 53 11 50 11Z" fill="url(#h4)"/></g>
${sk(head,.75)}${sk(snout,.6)}${sk(earL,.55,2)}${sk(earR,.55,2)}${sk('M40 21 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0',.55,2,'#a04f10')}${sk('M50 11 C47 6 42 6 40 8 C43 11 47 11 50 11 M50 11 C53 6 58 6 60 9 C57 11 53 11 50 11',.45,2,'#2f5a36')}
<circle cx="46" cy="18" r="1" fill="#a04f10" opacity=".5"/><circle cx="54" cy="24" r="1" fill="#a04f10" opacity=".5"/><circle cx="52" cy="16" r=".8" fill="#a04f10" opacity=".5"/>
<ellipse cx="38.5" cy="50" rx="2.6" ry="2.2" fill="#1c1410"/><ellipse cx="61.5" cy="50" rx="2.6" ry="2.2" fill="#1c1410"/><circle cx="39.3" cy="49.2" r=".8" fill="#fff"/><circle cx="62.3" cy="49.2" r=".8" fill="#fff"/>
${sk('M34.5 46.5 q4 -2.2 8 0 M57.5 46.5 q4 -2.2 8 0',.5,2)}
<path d="M42 64 q2 -2.2 4 0 M54 64 q2 -2.2 4 0" stroke="#1c1410" stroke-width="1.6" fill="none" stroke-linecap="round"/>${sk('M50 66 L50 76 M44 79 Q50 82 56 79',.55,2)}
<circle cx="33" cy="60" r="3.5" fill="#e07a6f" opacity=".3"/><circle cx="67" cy="60" r="3.5" fill="#e07a6f" opacity=".3"/>`,f)}

/* 7. Piparkoogimees – retroplakat */
{const f=`<pattern id="ht" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".85" fill="#b2462e"/></pattern><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="hm"><rect width="100" height="100" fill="url(#fd)"/></mask>`;
let rays='';for(let i=0;i<18;i++){const a0=i/18*Math.PI*2,a1=(i+.5)/18*Math.PI*2;rays+=`<path d="M50 56 L${(50+90*Math.cos(a0)).toFixed(1)} ${(56+90*Math.sin(a0)).toFixed(1)} L${(50+90*Math.cos(a1)).toFixed(1)} ${(56+90*Math.sin(a1)).toFixed(1)}Z" fill="#eaa547"/>`}
const body='M38 46 L62 46 C70 46 80 47 83 53 C84 57 79 59 73 58 L64 57 L66 74 L72 85 C74 90 70 94 66 91 L57 81 L50 79 L43 81 L34 91 C30 94 26 90 28 85 L34 74 L36 57 L27 58 C21 59 16 57 17 53 C20 47 30 46 38 46Z';
L.pipar=wrap(`<rect width="100" height="100" fill="#f4e4c1"/>${rays}<rect width="100" height="100" fill="url(#ht)" mask="url(#hm)" opacity=".55"/>
<g transform="translate(1.8 1.8)" fill="#3b1d10"><circle cx="50" cy="33" r="13"/><path d="${body}"/></g>
<circle cx="50" cy="33" r="13" fill="#b8693a"/><path d="${body}" fill="#b8693a"/>
<g stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M21 50 l2.5 3 2.5 -3 2.5 3"/><path d="M71 50 l2.5 3 2.5 -3 2.5 3"/><path d="M29 86 l2 -3 2 3 2 -3"/><path d="M65 86 l2 -3 2 3 2 -3"/><path d="M44 37 Q50 42 56 37"/></g>
<circle cx="45" cy="30" r="1.9" fill="#2a140a"/><circle cx="55" cy="30" r="1.9" fill="#2a140a"/><circle cx="45.6" cy="29.4" r=".6" fill="#fff"/><circle cx="55.6" cy="29.4" r=".6" fill="#fff"/>
<circle cx="41" cy="36" r="2.3" fill="#e2735a" opacity=".7"/><circle cx="59" cy="36" r="2.3" fill="#e2735a" opacity=".7"/>
<path d="M44 46 L50 49 L56 46 L56 52 L50 49 L44 52Z" fill="#2e7d4f"/><circle cx="50" cy="49" r="1.6" fill="#1f5c39"/>
<circle cx="50" cy="58" r="2.6" fill="#d93a3a"/><circle cx="50" cy="66" r="2.6" fill="#f0c45a"/><circle cx="49.3" cy="57.3" r=".7" fill="#fff" opacity=".8"/>
<circle cx="50" cy="50" r="47" fill="none" stroke="#3b1d10" stroke-width="2" stroke-dasharray="1 2.4"/>`,f)}

/* 8. Pingviin – õlimaal */
{sd=81;const f=`<filter id="oil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06 0.22" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter><filter id="lit"><feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="2" result="n"/><feDiffuseLighting in="n" surfaceScale="1.2" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3="0" k4="0"/></filter>
<clipPath id="bd"><ellipse cx="50" cy="64" rx="21" ry="27"/></clipPath><clipPath id="be"><ellipse cx="50" cy="70" rx="13" ry="19"/></clipPath><clipPath id="hd"><circle cx="50" cy="38" r="15.5"/></clipPath><clipPath id="gr"><path d="M-5 86 C25 80 70 84 105 80 V105 H-5Z"/></clipPath>`;
const strokes=(n,box,cols,w=[2.5,4.5],ang=[-.25,.25],len=[4,9])=>{let o='';for(let i=0;i<n;i++){const x=R(box[0],box[2]),y=R(box[1],box[3]),a=R(ang[0],ang[1]),l=R(len[0],len[1]);o+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x+l*Math.cos(a)).toFixed(1)}" y2="${(y+l*Math.sin(a)).toFixed(1)}" stroke="${cols[i%cols.length]}" stroke-width="${R(w[0],w[1]).toFixed(1)}" stroke-linecap="round" opacity="${R(.55,.95).toFixed(2)}"/>`}return o};
L.ping=wrap(`<g filter="url(#oil)"><rect width="100" height="100" fill="#1d3b4f"/>${strokes(120,[-5,-5,100,90],['#244a62','#2f5d78','#16303f','#3c6e86','#20475a','#4a7f96'])}
${[[18,20],[78,14],[86,40],[12,52],[30,8]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="#f6f0d8"/>`).join('')}
<path d="M-5 86 C25 80 70 84 105 80 V105 H-5Z" fill="#dfe9ef"/><g clip-path="url(#gr)">${strokes(60,[-5,78,100,100],['#f4f8fa','#c9d8e2','#e8f0f4','#b4c8d6'],[2,4],[-.1,.1])}</g>
<ellipse cx="42" cy="90" rx="6" ry="2.6" fill="#f0a032"/><ellipse cx="58" cy="90" rx="6" ry="2.6" fill="#f0a032"/>
<ellipse cx="50" cy="64" rx="21" ry="27" fill="#1b1d22"/><g clip-path="url(#bd)">${strokes(70,[26,36,74,92],['#2a2e36','#111317','#353a44','#22262e'],[2,4],[1.2,1.9])}</g>
<ellipse cx="50" cy="70" rx="13" ry="19" fill="#f1ede4"/><g clip-path="url(#be)">${strokes(50,[36,50,64,90],['#ffffff','#e5dfd2','#f7f3ea','#d9d2c2'],[2,3.5],[1.3,1.8])}</g>
<circle cx="50" cy="38" r="15.5" fill="#1b1d22"/><g clip-path="url(#hd)">${strokes(40,[34,22,66,54],['#2a2e36','#111317','#3a404b'],[2,3.5],[-.6,.6])}</g>
<path d="M30 52 C40 57 60 57 70 52 L71 58 C60 63 40 63 29 58Z" fill="#c83a34"/><path d="M60 56 L64 74 L70 72 L65 55Z" fill="#c83a34"/><path d="M34 55 L38 59 M46 57 L49 60 M58 57 L61 60" stroke="#2e7d4f" stroke-width="2.2" stroke-linecap="round"/>
<path d="M45 42 L55 42 L50 48.5Z" fill="#f0a032"/></g>
<circle cx="44" cy="35" r="3" fill="#f6f2ea"/><circle cx="56" cy="35" r="3" fill="#f6f2ea"/><circle cx="44.6" cy="35.4" r="1.5" fill="#111"/><circle cx="56.6" cy="35.4" r="1.5" fill="#111"/>
<path d="M43 68 q3 -6 7 -8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7" fill="none"/><path d="M40 30 q4 -5 9 -6" stroke="#5a6170" stroke-width="2" stroke-linecap="round" opacity=".6" fill="none"/>
<rect width="100" height="100" filter="url(#lit)" opacity=".16"/>`,f)}

/* 9. Jõuluvana – pikslikunst */
{sd=91;const M=["............WW......","...........WWWW.....","........RRRRWW......","......RRRRRRRr......",".....RRRRRRRRRr.....","....WWWWWWWWWWWW....","....WwWWwWWwWWwW....",".....SSSSSSSSSS.....",".....SSKSSSSKSS.....",".....sSSSSSSSSs.....","....WWWWSssSWWWW....","...WWWWWWWWWWWWWW...","...WWWWWrrrrWWWWW...","...WWWWWWWWWWWWWW...","....WWWWWWWWWWWW....","....wWWWWWWWWWWw....",".....WWWWWWWWWW.....","......WWWWWWWW......",".......wWWWWWw......","........WWWW........"];
const P={R:'#d6363a',r:'#a1252b',W:'#f5f3ee',w:'#cfcac0',S:'#f3c19a',s:'#ec8f86',K:'#1d1d1d'};
let px='';M.forEach((row,y)=>[...row].forEach((c,x)=>{if(P[c])px+=`<rect x="${x*5}" y="${y*5}" width="5.05" height="5.05" fill="${P[c]}"/>`;else if(rnd()<.06)px+=`<rect x="${x*5+1.5}" y="${y*5+1.5}" width="2" height="2" fill="#e8f3ec" opacity=".8"/>`}));
let bg='';for(let y=0;y<20;y++)for(let x=0;x<20;x++)bg+=`<rect x="${x*5}" y="${y*5}" width="5.05" height="5.05" fill="${(x+y)%2?'#2e7d4f':'#2a7349'}"/>`;
L.vana=wrap(`<g shape-rendering="crispEdges">${bg}${px}</g>`)}

/* 10. Küünal – vitraaž */
{const lead='stroke="#1c1b22" stroke-width="2.2" stroke-linejoin="round"';const cs=['#1f4e9e','#5b3f9e','#2a8c8c','#2e6fc4','#3d2f7a','#1f7a9e'];
let wed='';for(let i=0;i<12;i++){const a0=i/12*Math.PI*2-Math.PI/2,a1=(i+1)/12*Math.PI*2-Math.PI/2;wed+=`<path d="M50 34 L${(50+90*Math.cos(a0)).toFixed(1)} ${(34+90*Math.sin(a0)).toFixed(1)} L${(50+90*Math.cos(a1)).toFixed(1)} ${(34+90*Math.sin(a1)).toFixed(1)}Z" fill="${cs[i%cs.length]}" ${lead}/>`}
const f=`<radialGradient id="gw" cx="50%" cy="34%" r="60%"><stop offset="0" stop-color="#fff6c8" stop-opacity=".85"/><stop offset=".35" stop-color="#ffe08a" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><filter id="gm"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.35 -0.08"/></filter>`;
L.kynal=wrap(`${wed}<rect width="100" height="100" fill="url(#gw)"/>
<circle cx="50" cy="34" r="15" fill="#fff1b0" ${lead}/><circle cx="50" cy="34" r="15" fill="url(#gw)"/>
<path d="M50 20 C55 28 58 33 58 38 A8 8 0 0 1 42 38 C42 33 45 28 50 20Z" fill="#ffd23f" ${lead}/><path d="M50 29 C52.5 33 54 35.5 54 38 A4 4 0 0 1 46 38 C46 35.5 47.5 33 50 29Z" fill="#ff8c1a" stroke="#1c1b22" stroke-width="1.2"/>
<path d="M40 50 C42 47 46 49 48 47 C50 49 54 47 56 49 C58 47 60 49 60 50 L60 86 L40 86Z" fill="#f3e2b0" ${lead}/><path d="M50 49 L50 86" ${lead}/><path d="M44 50 L44 60 M56 50 L56 57" stroke="#1c1b22" stroke-width="1.6"/>
<path d="M50 47 L50 45" stroke="#1c1b22" stroke-width="1.6"/>
<path d="M26 92 C32 82 40 82 44 86 L56 86 C60 82 68 82 74 92 Z" fill="#b8862e" ${lead}/>
<path d="M30 80 C26 74 30 68 38 70 C36 74 40 78 36 82Z" fill="#2f8f4e" ${lead}/><path d="M70 80 C74 74 70 68 62 70 C64 74 60 78 64 82Z" fill="#2f8f4e" ${lead}/>
<circle cx="38" cy="83" r="3" fill="#d3303a" ${lead}/><circle cx="62" cy="83" r="3" fill="#d3303a" ${lead}/><circle cx="50" cy="91" r="3" fill="#d3303a" ${lead}/>
<rect width="100" height="100" filter="url(#gm)" opacity=".7"/><circle cx="50" cy="50" r="48.5" fill="none" stroke="#1c1b22" stroke-width="3"/>`,f)}

const meta=[['rebane','Rebane','akvarell'],['poder','Põhjapõder','linoollõige'],['lumi','Lumememm','paberlõige'],['paka','Päkapikk','vilt'],['kull','Öökull','mosaiik'],['kapi','Kapibaara','pliiats'],['pipar','Piparkoogimees','retroplakat'],['ping','Pingviin','õlimaal'],['vana','Jõuluvana','pikslikunst'],['kynal','Küünal','vitraaž']];
return meta.map(([k,n,s])=>({k,n,s,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(L[k])}));
})();
const AVU=Object.fromEntries(AVS.map(a=>[a.k,a.url]));
