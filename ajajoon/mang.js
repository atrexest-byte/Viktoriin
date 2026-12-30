/* Ajajoone mäng – pildid, sündmused, mängu käik, pult ja redaktor. Ühendus on failis yhendus.js. */
'use strict';
{
const SCENES=(()=>{
// Pildid: iga stseen on 320×160, põhiline mahub keskmisse ruutu. Klassid fl, sp, sw, tw liiguvad.
const R=(x,y,w,h,f,r=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`,C=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`,P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`,L=(d,s,w,o='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,G=(c,h)=>`<g class="${c}">${h}</g>`,B=c=>R(0,0,320,160,c),X=(x,y,s,f,t)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-weight="800" font-family="Figtree,Arial,sans-serif">${t}</text>`;
const W=(y,f)=>P(`M-40 ${y}q20-9 40 0${'t40 0'.repeat(9)}V160H-40z`,f),rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const stars=(n,f='#fff')=>rep(n,i=>C((i*71+23)%320,(i*37+11)%92,i%3?1.3:2.2,f,i%4?'':'class="tw"'));
const crowd=(y,f)=>R(0,y+16,320,60,f)+rep(17,i=>C(i*20,y+(i*7)%9,11,f)+R(i*20-12,y+9+(i*7)%9,24,40,f,9));
const kuju=(x,y,s,f,k='#f2c39b')=>`<g transform="translate(${x} ${y}) scale(${s})">${P('M-17 46V22a17 17 0 0 1 34 0v24z',f)+P('M4 5.500a17 17 0 0 1 13 16.500v24H6z','#000','opacity=".15"')+C(0,-6,12,k)+P('M-12-7a12 12 0 0 1 24 0c-6-1-8-5-10-6-3 4-8 6-14 6z','#4a2c18')}</g>`;
const PIC={
laev:()=>B('#9ad6ea')+C(234,36,18,'#fff2c2')+P('M0 118c30-16 60-10 90 0z','#6fb3c4')+G('fl',P('M104 102h112l-16 30h-78z','#7a4524')+P('M104 102h112l-5 9H109z','#a96a35')+R(157,24,5,80,'#4a2a14')+R(126,50,4,54,'#4a2a14')+R(192,54,4,50,'#4a2a14')+P('M162 32c28 6 32 38 22 60h-22z','#fff7e2')+P('M170 35c20 12 20 40 14 57h-8c6-20 6-42-6-57z','#dcc797')+P('M155 40c-18 8-22 34-24 52h24z','#fff7e2')+P('M197 58c18 6 20 26 14 38h-14z','#fff7e2')+P('M126 54c-12 6-16 26-18 40h18z','#f3e5bf')+P('M160 24l22-6-4 7 4 6z','#d7263d'))+W(124,'#2a7fa6')+W(140,'#1c5f80'),
aurik:()=>B('#13234a')+stars(18)+P('M206 124l14-52 16-22 12 26 14-6 24 54z','#e4f3fb')+P('M236 50l12 26-6 48h36l-16-54-14 6z','#a9cfe2')+G('fl',P('M48 100h150l-14 30H66z','#11151f')+P('M48 100h150l-3 7H51z','#c8412f')+R(74,84,96,16,'#f4efe2')+R(86,72,70,13,'#fffaf0')+rep(4,i=>R(90+i*17,44,10,28,'#e08a2c')+R(90+i*17,44,10,8,'#1a1a1f')+R(96+i*17,52,4,20,'#000',0,'opacity=".18"'))+rep(9,i=>R(79+i*10,89,5,5,'#ffd76a')))+W(126,'#1d4470')+W(142,'#153457'),
kindlus:()=>B('#f6c987')+C(96,48,20,'#fff0c8')+P('M0 128c60-34 110-24 160-10s110-20 160-6v48H0z','#a9702f')+P('M104 134V64h10v9h9v-9h10v9h9v-9h10v24h20V44h10v9h9v-9h10v9h9v-9h10v90z','#b9b2a6')+P('M204 44h16v90h-16zM140 73h12v61h-12z','#8b8378')+P('M154 134v-22a10 10 0 0 1 20 0v22z','#3a2a22')+R(192,66,7,14,'#3a2a22',3)+R(122,86,6,12,'#3a2a22',3)+R(194,14,3,30,'#4a2a14')+G('sw',P('M197 15h28l-7 8 7 8h-28z','#d7263d'))+P('M0 140c80-12 200-10 320 0v20H0z','#6f4520'),
vanalinn:a=>B(a?'#4a1420':'#2a3166')+(a?'':stars(16)+C(238,34,15,'#fff3cf'))+P('M0 112h320v48H0z',a?'#1f0c10':'#181d42')+[[84,70,24,'#c9b58e'],[118,54,28,'#e0cda4'],[158,80,30,'#bfa981'],[196,48,26,'#d8c297'],[228,76,24,'#bba47b'],[44,84,28,'#a8946d'],[258,88,30,'#a8946d']].map(([x,y,w,f])=>R(x,y,w,160-y,f)+R(x+w*.65,y,w*.35,160-y,'#000',0,'opacity=".2"')+P(`M${x-4} ${y}L${x+w/2} ${y-38}L${x+w+4} ${y}z`,'#c2452d')+P(`M${x+w/2} ${y-38}L${x+w+4} ${y}H${x+w*.65}z`,'#8f2c1c')+R(x+w/2-3,y+16,6,11,'#ffd76a',3)+R(x+w/2-3,y+40,6,11,'#ffd76a',3)).join('')+(a?[76,146,216].map((x,i)=>G('tw',P(`M${x} 160c-20-30 4-40 8-74 22 26 40 46 24 74z`,'#ff7a1f')+P(`M${x+8} 160c-8-18 4-26 8-44 12 18 18 30 8 44z`,'#ffd23f'))).join(''):''),
raamat:(c='#b3413a')=>B(c)+C(160,74,66,'#fff','opacity=".14"')+P('M78 122c30-14 60-12 82 2 22-14 52-16 82-2l4 12c-32-10-62-10-86 4-24-14-54-14-86-4z','#3a2018')+P('M160 122c-22-16-50-18-78-6V62c28-12 56-10 78 8z','#fff8e6')+P('M160 122c22-16 50-18 78-6V62c-28-12-56-10-78 8z','#f0e0bd')+L('M94 78c18-5 36-4 52 5M94 90c18-5 36-4 52 5M94 102c18-5 36-4 52 5','#b9a27a',3)+L('M174 83c16-9 34-10 52-5M174 95c16-9 34-10 52-5M174 107c10-6 20-8 30-8','#a88f64',3)+G('fl',P('M160 18l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z','#ffd23f'))+G('tw',C(112,38,4,'#fff')+C(212,34,5,'#fff')+C(196,54,3,'#fff')),
ylikool:()=>B('#a9d8ec')+P('M0 60c30-14 50-4 70 0zM240 44c26-16 60-10 80 0z','#fff','opacity=".8"')+R(84,64,152,72,'#fbf3dd')+P('M76 64L160 22l84 42z','#f1dfb4')+P('M160 22l84 42h-40z','#d5bb84')+R(76,62,168,7,'#d9c596')+rep(6,i=>R(90+i*25.500,69,13,58,'#fff')+R(98+i*25.500,69,5,58,'#d9c9a4'))+R(150,88,18,39,'#6a3f22',3)+R(72,127,176,7,'#cdb98c')+R(64,134,192,8,'#b8a272')+R(0,142,320,18,'#6f9a4a')+C(160,48,7,'#c2452d'),
lipp:()=>B('#ffd9a0')+C(160,150,74,'#ffeec8')+R(96,14,6,146,'#8a5a34',2)+C(99,13,6,'#ffc629')+G('sw',P('M102 24c30-12 50 10 78 0s36-6 48 0v26c-12-6-20-10-48 0s-48-12-78 0z','#1f7fd1')+P('M102 50c30-12 50 10 78 0s36-6 48 0v26c-12-6-20-10-48 0s-48-12-78 0z','#17171b')+P('M102 76c30-12 50 10 78 0s36-6 48 0v26c-12-6-20-10-48 0s-48-12-78 0z','#fff')+P('M150 27c12 4 18 1 30-3v78c-12 4-18 7-30 3z','#000','opacity=".12"'))+P('M0 146c90-16 220-14 320 0v14H0z','#5c8f3c'),
leht:()=>B('#7d4b2c')+R(0,118,320,42,'#5f3519')+P('M104 20c30 6 70-6 112 0l6 116c-40-6-78 6-114 0z','#f8e8bf')+P('M200 18l16 2 6 116-18-2z','#dcc48c')+L('M120 42h62M120 56h80M120 70h72M120 84h80M120 98h46','#9a7c4a',4)+C(192,110,14,'#c21f36')+C(192,110,8,'#e5566a')+G('sw',P('M236 20c-26 20-46 50-54 78 24-12 50-44 54-78z','#fff')+L('M234 24c-20 24-38 50-56 84','#6b5546',2.500)),
laulukaar:()=>B('#59b3e0')+P('M52 124C66 40 180 0 268 40l-8 84z','#e9e2d2')+P('M74 124C90 60 178 26 250 52l-6 72z','#7e5a3a')+rep(6,i=>L(`M${96+i*26} 124C${104+i*24} 84 ${130+i*19} 60 ${160+i*14} 48`,'#5f4027',2))+rep(5,j=>rep(11-j,i=>C(100+j*7+i*13,116-j*12,5.500,['#fff','#d7263d','#ffc629','#fff','#2f6fb5'][(i+j)%5])))+G('fl',crowd(132,'#2c1b3d')+rep(5,i=>R(40+i*56,104,2,28,'#2c1b3d')+R(42+i*56,104,18,5,'#1f7fd1')+R(42+i*56,109,18,5,'#17171b')+R(42+i*56,114,18,5,'#fff'))),
lava:()=>B('#1a1440')+P('M60 0h24l70 160H10z','#ff4fa0','opacity=".35"')+P('M236 0h24l50 160H166z','#38c6ff','opacity=".35"')+P('M148 0h24l50 160H98z','#ffe27a','opacity=".4"')+G('tw',[[60,40],[104,24],[222,30],[262,56],[90,70],[236,84]].map(([x,y])=>P(`M${x} ${y-9}l3 6 6 3-6 3-3 6-3-6-6-3 6-3z`,'#fff')).join(''))+R(157,62,6,66,'#c9c6d8')+`<ellipse cx="160" cy="130" rx="30" ry="6" fill="#0c0924"/>`+G('sw',R(146,18,28,46,'#d9d7e6',14)+R(162,18,12,46,'#9c99b3',6)+L('M147 32h26M147 41h26M147 50h26','#6b6884',2)+R(144,56,32,8,'#ffc629',3))+crowd(138,'#0c0924'),
viiul:()=>B('#7b2832')+C(160,80,70,'#96404a')+G('sw',P('M160 60c22-10 38 6 28 24-6 8-6 12 0 20 14 22-6 44-28 44s-42-22-28-44c6-8 6-12 0-20-10-18 6-34 28-24z','#c8702a')+P('M174 57c18 0 22 14 14 27-6 8-6 12 0 20 14 22-6 44-28 44 26-14 24-34 14-44-6-8-4-14 2-20 6-10 4-20-2-27z','#96491a')+R(156,8,8,92,'#2b1610',3)+P('M152 6h16l-3 14h-10z','#5a2c14')+R(148,112,24,4,'#2b1610')+L('M144 92c-5 8 5 14 0 22M176 92c5 8-5 14 0 22','#2b1610',3)+L('M158 20v110M162 20v110','#f6e3b8',1))+G('fl',C(92,64,8,'#ffd9a0')+R(97,26,4,38,'#ffd9a0')+P('M97 26l22 8v9l-22-8z','#ffd9a0')+C(228,96,8,'#ffd9a0')+R(233,58,4,38,'#ffd9a0')+P('M233 58c4 10 16 8 16 22-4-8-10-8-16-8z','#ffd9a0')),
rong:()=>B('#bfe3ea')+P('M0 104c60-30 120-14 180-8s90-18 140-4v70H0z','#7fb36a')+G('fl',C(104,34,15,'#fff')+C(84,24,11,'#fff')+C(64,22,8,'#fff','opacity=".8"')+C(122,42,9,'#fff'))+R(112,50,14,26,'#22252e')+P('M108 46h22l-4 9h-14z','#c21f36')+R(98,74,86,34,'#1f6b52',16)+R(98,94,86,14,'#144a39',7)+R(140,62,16,14,'#ffc629',7)+R(180,46,48,62,'#c21f36',4)+R(176,40,56,9,'#22252e',3)+R(190,58,24,20,'#ffe9b0',3)+R(90,106,142,8,'#22252e')+P('M90 108l-16 20h26z','#8b2230')+[112,144].map(x=>G('sp',C(x,124,13,'#c21f36')+C(x,124,8,'#ffe9b0')+L(`M${x-9} 124h18M${x} 115v18`,'#c21f36',3))).join('')+G('sp',C(204,118,19,'#c21f36')+C(204,118,13,'#ffe9b0')+L('M190 118h28M204 104v28M194 108l20 20M214 108l-20 20','#c21f36',3))+L('M112 126h92','#22252e',4)+R(0,137,320,4,'#4b4f5c')+R(0,141,320,19,'#8a6a48'),
masin:()=>B('#e6b566')+R(0,128,320,32,'#7a4524')+R(88,60,44,70,'#b0532d',4)+R(116,60,16,70,'#823a1c',4)+R(94,24,14,38,'#823a1c')+G('fl',C(100,14,11,'#fff')+C(84,8,8,'#fff'))+G('sw',R(100,42,122,11,'#2d3440',4))+R(150,46,12,84,'#4a5262')+G('sp',C(214,92,36,'#2d3440')+C(214,92,28,'#e6b566')+L('M186 92h56M214 64v56M194 72l40 40M234 72l-40 40','#2d3440',5)+C(214,92,8,'#ffc629'))+C(110,92,9,'#fff')+L('M110 92l5-5','#c21f36',2.500),
teler:()=>B('#e2a93b')+P('M0 126h320v34H0z','#8a4b22')+L('M160 40l-30-28M160 40l34-30','#2a1a10',4)+C(130,12,5,'#2a1a10')+C(194,10,5,'#2a1a10')+R(92,38,136,86,'#7a3f1d',12)+R(214,42,14,80,'#5a2b12',7)+R(102,47,92,68,'#1a1d24',14)+['#fff','#f3e04a','#4ad3e8','#4fcf6a','#e85ac0','#e8453a','#3a5ae8'].map((f,i)=>R(108+i*11.500,53,11.600,56,f)).join('')+G('tw',P('M108 53h30l-20 56h-10z','#fff','opacity=".35"'))+C(210,62,8,'#ffe9b0')+C(210,84,8,'#ffe9b0')+L('M203 100h14M203 107h14','#2a1a10',2)+P('M112 124h12l-6 16h-8zM196 124h12l2 16h-8z','#2a1a10'),
torn:()=>B('#ff9f6b')+P('M0 0h320v70H0z','#e86f6f')+C(218,96,24,'#ffe9b0')+P('M0 128c40-20 80-6 120-14s120 14 200-4v50H0z','#234a4a')+P('M154 160l4-108h8l6 108z','#e8e4dc')+P('M162 52h4l6 108h-10z','#a9a49a')+P('M138 50h48l-7 14h-34z','#fff')+P('M168 50h18l-7 14h-11z','#bdb8ae')+R(136,43,52,8,'#30405a',4)+R(144,36,36,8,'#fff',3)+R(160,4,4,33,'#d7263d')+G('tw',C(162,5,5,'#fff'))+P('M20 160l12-40 12 40zM250 160l14-46 14 46zM282 160l12-38 12 38z','#17363a'),
eiffel:()=>B('#ffc3a0')+C(222,52,20,'#fff0c8')+P('M0 132c60-10 100-4 160-6s110-4 160 4v30H0z','#4f7f4a')+P('M157 12h6l8 56 14 34 22 40h-24c-4-14-12-20-23-20s-19 6-23 20h-24l22-40 14-34z','#6b4a3a')+P('M160 12h3l8 56 14 34 22 40h-24c-4-14-12-20-23-20z','#4a2f26')+R(138,98,44,6,'#8a6450')+R(147,64,26,5,'#8a6450')+L('M151 72l18 24M169 72l-18 24M144 106l-10 18M176 106l10 18','#c59a80',1.500)+R(158.500,2,3,12,'#4a2f26')+G('tw',C(160,3,4,'#fff')),
korrus:()=>B('#263a78')+stars(14)+[[70,72,34,'#3c56a0'],[216,64,36,'#3c56a0'],[30,96,34,'#30478c'],[258,92,40,'#30478c'],[106,56,30,'#4f6cbd'],[186,82,28,'#4f6cbd']].map(([x,y,w,f],k)=>R(x,y,w,160-y,f)+rep(12,i=>(i+k)%3?R(x+5+(i%3)*9,y+8+(i/3|0)*17,5,9,'#ffd76a'):'')).join('')+P('M146 160V60l7-16V22l6-22h3l6 22v22l8 16v100z','#dfe9f7')+P('M162 0l6 22v22l8 16v100h-14z','#93aacb')+rep(7,i=>R(151,66+i*13,20,4,'#4f6cbd')),
kett:()=>B('#ffb35c')+C(160,96,58,'#ffe08a')+P('M0 116c80-22 240-22 320 0v44H0z','#4c7a3a')+L('M0 116c80-14 240-14 320 0','#f6e3b8',4)+rep(9,i=>L(`M${-4+i*41} 116q20-16 41 0`,['#d7263d','#1f7fd1'][i%2],6))+G('fl',rep(9,i=>kuju(-4+i*41,102,.95,['#1f7fd1','#fff','#d7263d','#17171b','#ffc629'][i%5]))),
munt:(s='€')=>B('#2f8f7a')+C(160,78,70,'#48a892')+[[96,4],[222,3]].map(([x,n])=>rep(n,i=>`<ellipse cx="${x}" cy="${142-i*10}" rx="26" ry="9" fill="#c98a12"/><ellipse cx="${x}" cy="${138-i*10}" rx="26" ry="9" fill="#ffcf3f"/>`)).join('')+G('fl',C(163,76,45,'#b97a0a')+C(159,73,45,'#ffcf3f')+C(159,73,36,'#f2b41f')+X(159,73+17,s.length>1?38:50,'#7a4a00',s))+G('tw',C(112,34,4,'#fff')+C(214,44,5,'#fff')),
borss:()=>B('#e9e2d0')+rep(6,i=>R(0,20+i*24,320,1.500,'#c9bfa4'))+rep(9,i=>{const h=[92,104,98,112,84,60,44,28,16][i];return R(70+i*21,142-h,14,h,i<4?'#4a5262':'#c21f36')})+L('M76 44l22-12 21 8 21-14 20 26 22 26 20 16 26 32','#17171b',5)+P('M236 134l-22-6 16-14z','#17171b')+R(0,142,320,18,'#4a5262'),
arvuti:(s='@')=>B('#5a67c9')+C(160,76,72,'#7280dc')+R(0,132,320,28,'#39418f')+R(98,18,124,88,'#efe9d9',8)+R(208,18,14,88,'#c6bda6',7)+R(107,27,94,68,'#142a3a',5)+G('tw',X(154,80,s.length>2?26:52,'#7df0b4',s))+R(146,106,28,12,'#c6bda6')+R(130,116,60,7,'#efe9d9',3)+P('M96 128h128l12 18H84z','#efe9d9')+L('M100 134h120M96 140h128','#a89f88',3,'stroke-dasharray="5 6"')+C(206,101,2.500,'#4fcf6a'),
kone:()=>B('#12a6dd')+C(66,46,40,'#fff','opacity=".16"')+C(262,60,54,'#fff','opacity=".16"')+R(80,16,160,102,'#2b323d',9)+R(86,22,148,88,'#0b4f73',4)+R(89,25,70,82,'#ffd48a',4)+R(161,25,70,82,'#bfe6c4',4)+`<svg x="89" y="25" width="70" height="82">${kuju(35,46,1,'#d7263d')+L('M22 40a13 13 0 0 1 26 0','#17171b',4)+C(22,42,5,'#17171b')+C(48,42,5,'#17171b')+G('tw',`<ellipse cx="35" cy="47" rx="4" ry="3" fill="#7a2a20"/>`)}</svg><svg x="161" y="25" width="70" height="82">${kuju(35,46,1,'#3a4fb0','#c98d63')+C(31,40,1.600,'#17171b')+C(39,40,1.600,'#17171b')+L('M30 45q5 5 10 0','#5a2418',2.500)}</svg>`+R(143,95,34,14,'#d7263d',7)+L('M152 104q8-5 16 0','#fff',3.500)+P('M66 118h188l12 14H54z','#c9ced8')+P('M54 132h212v5H54z','#8d94a3')+G('fl',L('M58 44q-8 14 0 28M46 36q-14 22 0 44','#fff',5)+L('M262 44q8 14 0 28M274 36q14 22 0 44','#fff',5)),
telefon:()=>B('#d98a4a')+C(160,76,70,'#e8a566')+R(0,134,320,26,'#8a4b22')+R(112,42,96,94,'#6d3a1a',6)+R(192,42,16,94,'#4c260f',6)+R(120,50,66,78,'#8a4d25',4)+C(150,82,21,'#2a1a10')+C(150,82,14,'#ffc629')+C(150,82,6,'#2a1a10')+C(134,36,11,'#ffc629')+C(166,36,11,'#ffc629')+G('sw',R(208,64,14,38,'#2a1a10',5)+P('M204 100h22l7 16h-36z','#2a1a10'))+L('M215 66c18-20 30 10 18 40s-30 26-44 22','#2a1a10',3)+G('tw',L('M112 20l-8-8M150 14V4M188 20l8-8','#fff',4)),
mobiil:a=>B('#f06a7a')+C(160,78,68,'#ff8d99')+(a?R(130,46,56,104,'#e8e2d2',8)+R(174,46,12,104,'#bdb49c',6)+R(170,6,8,44,'#2a1a10',4)+R(138,56,32,16,'#2b4a3a',3)+rep(12,i=>R(138+(i%3)*12,80+(i/3|0)*13,8,8,'#4a4438',2)):R(124,8,72,142,'#17171b',13)+R(130,18,60,118,'#8fe0ff',4)+rep(16,i=>R(135+(i%4)*13.500,26+(i/4|0)*17,10,10,['#ffc629','#fff','#d7263d','#3a4fb0','#2f8f7a'][(i*3)%5],3))+C(160,143,4,'#4a4a55'))+G('tw',L('M210 40q12 18 0 36M224 30q20 28 0 56','#fff',5)+L('M110 40q-12 18 0 36M96 30q-20 28 0 56','#fff',5)),
medal:()=>B('#1f7fd1')+`<g opacity=".25">${G('sp',rep(12,i=>P('M160 92L146-90h28z','#fff',`transform="rotate(${i*30} 160 92)"`)))}</g>`+P('M118 0h30l22 52-22 12zM202 0h-30l-22 52 22 12z','#d7263d')+P('M202 0h-14l-26 58 10 6z','#9c1527')+G('fl',C(163,97,42,'#b97a0a')+C(160,94,42,'#ffcf3f')+C(160,94,34,'#f2b41f')+L('M138 112c-14-14-10-34 4-42M182 112c14-14 10-34-4-42','#8f5c00',4)+X(160,109,42,'#8f5c00','1'))+G('tw',C(104,60,4,'#fff')+C(220,82,5,'#fff')+C(208,38,3,'#fff')),
jalgpall:()=>B('#7cc7ee')+R(0,106,320,54,'#4f9a3f')+R(0,124,320,18,'#5fae4c')+rep(13,i=>R(68+i*15,30,1.500,80,'#fff',0,'opacity=".7"'))+rep(6,i=>R(66,34+i*14,188,1.500,'#fff',0,'opacity=".7"'))+L('M64 112V28h192v84','#fff',7)+`<ellipse cx="162" cy="140" rx="34" ry="6" fill="#2f6a28"/>`+G('fl',C(160,102,33,'#fff')+P('M172 72a33 33 0 0 1-18 63c20-10 28-40 18-63z','#cfd6df')+P('M160 90l12 9-5 14h-14l-5-14zM139 77l11 1-2 9-10 5-7-3zM181 77l-11 1 2 9 10 5 7-3zM133 118l8-6 8 8-3 9zM187 118l-8-6-8 8 3 9z','#17171b')),
el:()=>B('#1f3f9b')+C(160,80,72,'#2b50b8')+G('sp',rep(12,i=>`<g transform="rotate(${i*30} 160 80) translate(160 28) rotate(${-i*30})">${P('M0-9l2.600 6 6.400.500-5 4.200 1.600 6.300L0 4.600-5.600 8-4 1.700-9-2.500l6.400-.5z','#ffd23f')}</g>`)),
mast:()=>B('#ffc26b')+C(160,134,60,'#fff0c0')+P('M0 134c100-14 220-14 320 0v26H0z','#3f6b3c')+[[100,1],[222,.8]].map(([x,s])=>`<g transform="translate(${x} 140) scale(${s})">${L('M-18 0L-5-112h10L18 0M-34-84h68M-28-62h56M-14-30L10-62M14-30l-24-32M-10-62L6-92M10-62L-6-92','#2b323d',4)}</g>`).join('')+L('M0 40q40 26 66 16M134 56q32 22 60 17M249 73q36 10 71-10M0 64q42 22 72 14M128 78q38 18 72 12','#2b323d',2)+G('tw',P('M168 14l-26 46h18l-8 36 34-50h-19l11-32z','#fff')+P('M165 22l-18 34h18l-5 24 20-30h-19l8-28z','#ffd23f')),
puramiid:()=>B('#ffcf7a')+C(238,40,20,'#fff4cf')+P('M200 130l44-54 52 54z','#d59a4b')+P('M244 76l52 54h-34z','#b27a33')+P('M66 134l90-114 90 114z','#eab765')+P('M156 20l90 114h-60z','#b9803a')+L('M128 56h40M110 78h62M93 100h84M80 118h100','#cf9648',2)+P('M0 130c80-12 240-8 320 0v30H0z','#e3a553')+P('M0 146c100-12 220-6 320-4v18H0z','#c98a3c')+R(60,124,3,16,'#4a2a14')+P('M52 126c0-10 20-10 20 0z','#4f7f4a'),
tempel:()=>B('#6fc3e8')+C(86,34,15,'#fff4cf')+P('M0 130c60-22 260-22 320 0v30H0z','#c9b073')+P('M86 50l74-32 74 32z','#fff6df')+P('M160 18l74 32h-40z','#d9c696')+R(84,50,152,9,'#efe2bd')+rep(6,i=>R(92+i*25,59,14,66,'#fff8e6')+R(101+i*25,59,5,66,'#d9c696')+R(89+i*25,57,20,5,'#efe2bd'))+R(80,124,160,7,'#efe2bd')+R(72,131,176,8,'#d9c696')+P('M264 160c0-40 4-56 12-74 8 18 12 34 12 74z','#3a6b3c')+P('M36 160c0-34 4-46 10-62 7 16 10 28 10 62z','#3a6b3c'),
hiina:()=>B('#ffb27a')+C(98,42,20,'#fff0c8')+P('M0 104c50-50 90-30 130-54s110-10 190 20v90H0z','#8aa56a')+P('M0 132c70-46 120-18 170-46s100-20 150-22v96H0z','#5f8048')+L('M-10 146c70-40 110-8 160-48s90-8 180-50','#b99a6a',17)+L('M-10 138c70-40 110-8 160-48s90-8 180-50','#e2c898',5,'stroke-dasharray="7 6" style="stroke-linecap:butt"')+P('M134 112V62h8v-8h8v8h8v-8h8v8h8v50z','#d8bb86')+P('M160 62h14v50h-14z','#a98a55')+R(144,78,9,16,'#4a2a14',4)+P('M252 84V48h6v-6h6v6h6v-6h6v6h6v32z','#c9ab75'),
muur:a=>B(a?'#ffc26b':'#7d8a99')+(a?C(160,84,48,'#fff0c0'):P('M0 40c60-20 120 10 180-6s100 4 140-4v50H0z','#66727f'))+R(0,58,124,86,'#c4c4bf')+R(196,58,124,86,'#c4c4bf')+(a?P('M124 58l-10 20 14 18-12 22 12 26h-28V58zM196 58l12 18-14 22 12 20-10 26h28V58z','#a5a59f')+kuju(144,102,.9,'#d7263d')+kuju(176,102,.9,'#1f7fd1')+P('M132 144l10-12 12 12zM168 144l12-9 10 9z','#8d8d86'):R(124,58,72,86,'#c4c4bf')+rep(7,i=>R(20+i*46,58,2,86,'#9a9a94'))+L('M0 46q10-14 20 0'+'t20 0'.repeat(15),'#2b323d',2.500))+R(0,54,a?122:320,9,'#a5a59f',4)+(a?R(198,54,122,9,'#a5a59f',4):'')+C(52,96,18,'#ff5c8a')+P('M18 128c20-20 40 10 66-14v20H18z','#38c6ff')+P('M230 84l12 22 24 2-18 16 6 20-24-12-20 12 4-22-16-16 22-2z','#ffc629')+R(0,144,320,16,'#5d5f66'),
vulkaan:()=>B('#4a2036')+G('fl',C(148,26,24,'#6d5a66')+C(178,20,28,'#7f6a76')+C(122,14,18,'#5c4a56')+C(208,12,20,'#5c4a56'))+P('M52 138l84-88h48l84 88z','#5a3a3a')+P('M168 50h16l84 88h-70z','#3a2228')+P('M136 50h48l-6 9c-6-4-10 4-16 0s-12 6-18 0z','#ff7a1f')+G('tw',P('M148 54c4 24-14 34-10 60 8-8 6-24 16-32 0 18 8 26 6 50 12-20 2-50 10-78z','#ff7a1f')+P('M152 54c2 20-4 30-4 40 8-10 10-24 12-40z','#ffd23f')+C(120,44,4,'#ffd23f')+C(200,38,5,'#ffd23f')+C(188,58,3,'#ff7a1f'))+R(0,136,320,24,'#251520')+[78,100,206,232].map((x,i)=>R(x,122-i%2*6,18,30,'#e0c79a')+P(`M${x-3} ${122-i%2*6}l12-10 12 10z`,'#c2452d')).join(''),
kroon:()=>B('#7a1f3f')+C(160,78,68,'#94304f')+P('M88 122c40 16 104 16 144 0l8 20c-50 18-110 18-160 0z','#d7263d')+G('fl',P('M98 112L88 46l34 28 38-48 38 48 34-28-10 66z','#ffcf3f')+P('M160 26l38 48 34-28-10 66h-40z','#d99a12')+R(96,106,128,16,'#f2b41f',5)+C(88,44,7,'#fff3c0')+C(160,24,9,'#fff3c0')+C(232,44,7,'#fff3c0')+C(160,92,8,'#d7263d')+C(124,96,6,'#1f7fd1')+C(196,96,6,'#1f7fd1'))+G('tw',C(122,30,4,'#fff')+C(208,28,4,'#fff')),
kahur:()=>B('#d8b98a')+C(226,54,34,'#f3dcb0')+P('M0 122c80-24 240-14 320 0v38H0z','#7d8a4a')+G('fl',C(248,72,17,'#fff')+C(268,60,13,'#fff')+C(270,82,11,'#fff'))+G('sw',P('M102 82l108-22 5 28-106 22c-14 0-18-22-7-28z','#3d4452')+P('M104 98l109-22 2 12-106 22z','#262b36')+R(206,56,10,36,'#262b36',4,'transform="rotate(-12 211 74)"')+C(98,97,7,'#262b36'))+P('M80 134l58-34 20 10-60 34z','#7a4524')+C(148,118,28,'#7a4524')+C(148,118,20,'#d8b98a')+L('M122 118h52M148 92v52M130 100l36 36M166 100l-36 36','#7a4524',5)+C(148,118,7,'#3d4452')+[[206,140],[222,140],[214,127]].map(([x,y])=>C(x,y,9,'#262b36')).join(''),
magi:()=>B('#4aa3df')+P('M-10 160l90-96 80 96z','#6d8fb8')+P('M190 160l70-84 80 84z','#6d8fb8')+P('M56 160L162 18l106 142z','#4b5f86')+P('M162 18l106 142h-70l-24-60z','#33446a')+P('M162 18l38 51-14 6-10-10-12 16-14-14-12 12-12-8z','#fff')+P('M162 18l38 51-14 6-10-10-8 6z','#c5dcf0')+R(161,0,2.500,20,'#4a2a14')+G('sw',P('M163 1l20 5-20 7z','#d7263d'))+C(152,28,4,'#ffc629')+R(148,31,8,11,'#d7263d',3)+C(171,34,4,'#ffc629')+R(167,37,8,11,'#ff7a1f',3)+P('M0 146c100-14 220-10 320 0v14H0z','#e8f2fa'),
gloobus:a=>B(a?'#7b2832':'#1d2f66')+(a?'':stars(16))+C(164,82,56,'#000','opacity=".2"')+C(160,78,56,'#3a9bdc')+P('M118 50c16-20 36-24 48-20-2 14-20 10-22 24s10 10 6 24-14 18-20 30c-18-12-26-36-12-58zM174 62c14-10 30-4 38 4 6 18 2 34-10 48-10-4-6-18-16-22s-24-16-12-30z','#6cc06a')+P('M184 27a56 56 0 0 1-40 105c50-8 66-66 40-105z','#000','opacity=".18"')+(a?G('fl',[[92,50,15],[232,58,18],[216,128,12],[98,124,13]].map(([x,y,r])=>rep(8,i=>`<g transform="rotate(${i*45} ${x} ${y})">${R(x-1.500,y-r-6,3,8,'#8fe06a')+C(x,y-r-6,2.800,'#8fe06a')}</g>`)+C(x,y,r,'#5fbf3f')+C(x-r*.3,y-r*.3,r*.25,'#c9f5b0')).join('')):G('sw',L('M92 78a68 30 0 0 0 136 0','#ffc629',4))),
tuvi:()=>B('#ffcf8a')+C(160,86,58,'#fff0c8')+P('M0 134c30-18 60-14 80-4s60-16 100-4 90-14 140 0v34H0z','#fff','opacity=".75"')+G('fl',P('M92 92c20 26 64 32 92 8 12-12 14-28 24-32l14 0-12-9c-14-8-28 2-32 14-22 14-60 22-86 19z','#fff')+P('M150 88c-16-26-40-44-62-52 2 26 18 48 44 60zM162 86c0-28 14-50 34-66 8 26 0 50-20 68z','#eaf1f8')+P('M150 88c-10-18-24-32-38-42 4 20 14 36 28 46zM168 84c2-20 10-36 20-48 2 18-4 34-14 46z','#c9d8e6')+C(202,64,2,'#17171b')+L('M218 70q14 2 20 12M226 72l4-8M234 78l8-4','#4f9a3f',3)),
planeedid:()=>B('#120f33')+stars(26)+C(160,80,24,'#ffcf3f')+C(155,75,16,'#ffe58f')+[44,66,92].map(r=>`<ellipse cx="160" cy="80" rx="${r+8}" ry="${r*.55}" fill="none" stroke="#5a55a0" stroke-width="1.500"/>`).join('')+G('fl',C(110,64,7,'#e07a4a')+C(214,104,11,'#4aa3df')+P('M218 94a11 11 0 0 1-6 21c8-4 10-14 6-21z','#000','opacity=".25"')+C(92,110,13,'#d8a86a')+`<ellipse cx="92" cy="110" rx="23" ry="5" fill="none" stroke="#f0d6a6" stroke-width="3"/>`+C(232,48,8,'#7ad0d8')),
auk:()=>B('#07060f')+stars(24)+`<ellipse cx="160" cy="80" rx="72" ry="66" fill="#6a1d0a" opacity=".6"/>`+G('sp',C(160,80,52,'#ff7a1f')+P('M108 80a52 52 0 0 0 104 0c0 24-22 38-52 38s-52-14-52-38z','#ffd23f')+C(160,76,34,'#07060f')),
pall:()=>B('#7fcbee')+P('M20 46c10-16 30-14 38-2 14-4 20 8 14 14H20c-10-2-8-12 0-12zM236 86c8-14 26-14 34-2 14-2 18 10 10 16h-42c-10-2-10-12-2-14z','#fff')+P('M0 142c70-22 120-6 180-14s100-6 140 6v26H0z','#5c9a4a')+G('fl',P('M112 58a48 48 0 0 1 96 0c0 26-24 40-34 56h-28c-10-16-34-30-34-56z','#1f5fb5')+P('M144 114c-8-20-20-34-14-72 4-18 14-30 30-32 16 2 26 14 30 32 6 38-6 52-14 72z','#ffc629')+P('M154 114c-4-24-8-40-6-68 2-18 6-32 12-36 6 4 10 18 12 36 2 28-2 44-6 68z','#1f5fb5')+P('M176 12c22 8 32 26 32 46 0 26-24 40-34 56h-8c16-30 24-70 10-102z','#000','opacity=".15"')+L('M146 114l4 14M174 114l-4 14','#4a2a14',2)+R(146,127,28,17,'#8a5a34',4)+C(153,124,4,'#f2c39b')+C(166,124,4,'#f2c39b')),
kolb:()=>B('#3fb0a0')+C(160,80,70,'#5cc4b4')+R(0,136,320,24,'#1f6b62')+P('M146 16h28v44l34 62c6 12-2 18-10 18h-76c-8 0-16-6-10-18l34-62z','#fff','opacity=".55"')+P('M130 90h60l18 32c6 12-2 18-10 18h-76c-8 0-16-6-10-18z','#ff5c8a')+P('M176 90h14l18 32c6 12-2 18-10 18h-20c10-14 8-32-2-50z','#c93565')+R(140,10,40,9,'#fff',4)+G('fl',C(148,112,6,'#ffc0d2')+C(170,122,8,'#ffc0d2')+C(158,78,5,'#ffc0d2')+C(163,58,3.500,'#ffc0d2'))+R(222,70,18,66,'#fff',9,'opacity=".55"')+R(222,100,18,36,'#ffc629',9)+R(80,60,18,76,'#fff',9,'opacity=".55"')+R(80,92,18,44,'#3a4fb0',9),
aatom:()=>B('#2c2a72')+stars(12)+G('sp',[0,60,120].map((a,i)=>`<g transform="rotate(${a} 160 80)"><ellipse cx="160" cy="80" rx="70" ry="24" fill="none" stroke="#7de0ff" stroke-width="3.500"/>${C(i%2?92:228,80,7,'#fff')}</g>`).join(''))+[[152,74,'#ff5c8a'],[168,74,'#ffc629'],[153,89,'#ffc629'],[168,88,'#ff5c8a'],[160,81,'#ff8dac']].map(([x,y,f])=>C(x,y,10,f)).join(''),
auto:()=>B('#f0cf8a')+P('M0 108c80-26 230-20 320-6v58H0z','#b98a4a')+R(0,136,320,24,'#8a6232')+G('fl',P('M120 104h96l-6-12h-70z','#2b323d')+R(168,66,40,14,'#a02a2a',5)+R(200,42,10,42,'#a02a2a',5)+R(164,80,48,14,'#7a1c1c',3)+L('M140 94l-6-36M124 58h22','#2b323d',4)+R(206,84,28,18,'#4a5262',4)+kuju(184,46,.72,'#3a4fb0'))+[[198,114,25],[116,120,18]].map(([x,y,r])=>G('sp',C(x,y,r,'#2b323d')+C(x,y,r-4,'#f0cf8a')+rep(4,i=>L(`M${x-r+4} ${y}h${2*r-8}`,'#2b323d',2,`transform="rotate(${i*45} ${x} ${y})"`))+C(x,y,4,'#ffc629'))).join(''),
lennuk:()=>B('#9fd6ea')+C(90,38,16,'#fff4cf')+P('M220 40c8-14 26-14 34-2 14-2 18 10 10 16h-42c-10-2-10-12-2-14z','#fff')+P('M0 134c80-14 230-14 320 0v26H0z','#e0c07a')+G('fl',R(82,44,156,8,'#fff6df',4)+R(82,86,156,8,'#fff6df',4)+R(82,49,156,3,'#d3bd8a')+R(82,91,156,3,'#d3bd8a')+L('M96 52v34M126 52v34M160 52v34M194 52v34M224 52v34','#7a4524',3)+L('M96 52l30 34M126 52L96 86M194 52l30 34M224 52l-30 34','#7a4524',1)+R(136,78,46,8,'#7a4524',4)+C(148,74,6,'#f2c39b')+P('M142 72a6 6 0 0 1 12 0z','#2a1a10')+R(150,78,24,7,'#3a4fb0',3)+R(116,58,3,26,'#7a4524')+R(202,58,3,26,'#7a4524')+L('M110 102h100','#7a4524',4)+L('M126 94v8M194 94v8','#7a4524',3)),
satelliit:()=>B('#0f1a45')+stars(24)+C(160,238,128,'#3a9bdc')+P('M90 134c20-14 50-10 70-14s40 6 60 4c10 10-20 20-40 22s-60 6-90-12z','#6cc06a')+G('fl',`<g transform="rotate(-18 160 68)">${R(140,50,40,38,'#dfe5ee',6)+R(168,50,12,38,'#9ba6b8',5)+R(66,56,66,26,'#3556c4',3)+R(188,56,66,26,'#3556c4',3)+rep(5,i=>R(76+i*12,56,2,26,'#8fb0ff')+R(198+i*12,56,2,26,'#8fb0ff'))+R(130,66,60,5,'#ffc629')+P('M144 50a16 12 0 0 1 32 0z','#fff')+R(158.500,26,3,14,'#fff')+C(160,25,4,'#d7263d')}</g>`)+G('tw',L('M186 20q14 4 18 18M192 8q22 6 28 28','#ffd23f',3)),
rakett:()=>B('#1d2560')+stars(22)+C(226,42,20,'#f3ecd2')+C(219,38,4,'#d9cfa8')+C(232,49,3,'#d9cfa8')+G('fl',P('M160 8c20 18 24 46 22 82h-44c-2-36 2-64 22-82z','#f4f1ea')+P('M160 8c20 18 24 46 22 82h-14c2-34 2-60-8-82z','#bfbac8')+P('M160 8c8 7 13 15 16 25h-32c3-10 8-18 16-25z','#d7263d')+C(160,54,10,'#2b323d')+C(160,54,7,'#7de0ff')+P('M138 66l-18 32h20zM182 66l18 32h-20z','#d7263d')+R(148,90,24,7,'#2b323d')+G('tw',P('M146 97h28c2 20-8 30-14 46-6-16-16-26-14-46z','#ff7a1f')+P('M152 97h16c1 12-4 20-8 30-4-10-9-18-8-30z','#ffd23f')))+C(100,158,22,'#fff')+C(134,152,18,'#e4e2ee')+C(166,158,22,'#fff')+C(200,154,20,'#e4e2ee')+C(228,160,20,'#fff'),
kuu:()=>B('#0a0c1f')+stars(26)+C(88,38,20,'#3a9bdc')+P('M76 28c10-6 18-2 20 6s-10 10-14 16c-8-4-12-14-6-22z','#6cc06a')+P('M0 122c60-18 120-8 180-12s100-6 140 4v46H0z','#c9c7cf')+`<ellipse cx="96" cy="142" rx="24" ry="6" fill="#a5a3ae"/><ellipse cx="240" cy="148" rx="30" ry="6" fill="#a5a3ae"/>`+R(210,50,3,72,'#e6e6ee')+R(213,52,38,24,'#ff5c8a',1)+R(213,60,38,8,'#fff')+G('fl',R(138,74,46,42,'#dfe3ec',11)+R(134,72,54,30,'#bcc3d2',8)+R(142,66,36,46,'#fff',12)+C(160,54,22,'#fff')+R(144,44,32,22,'#e0962a',10)+R(147,46,16,7,'#ffd68a',3)+R(144,104,14,24,'#fff',5)+R(163,104,14,24,'#e1e5ee',5)+R(180,72,24,11,'#fff',5)+R(128,76,14,28,'#fff',6)+R(150,84,20,10,'#d7263d',2)),
kasi:()=>B('#0b1d2b')+R(92,6,136,148,'#12374d',6)+P('M124 150c-4-30-14-40-22-62l10-6 14 20-4-62 11-2 8 50 2-66h12l4 66 10-60 11 3-5 62 12-34 10 4c-6 30-14 50-18 87z','#2f7fa0','opacity=".55"')+G('tw',L('M130 146v-22M142 146v-26M154 146v-26M165 146v-22','#e4fbff',6)+L('M128 112l-3-22M125 82l-2-18M123 56l-1-12M142 110l-1-26M141 76v-20M141 48V36M155 110l2-26M158 76l2-20M161 48l1-12M168 112l8-22M179 82l6-16M187 58l4-10M118 104l-6-12','#e4fbff',5)),
suda:()=>B('#ffb3bd')+C(160,78,68,'#ffcfd5')+G('fl',P('M160 140C90 96 96 34 132 32c16 0 24 10 28 20 4-10 12-20 28-20 36 2 42 64-28 108z','#d7263d')+P('M190 32c34 4 38 66-30 108 30-34 44-70 30-108z','#9c1527')+P('M112 58c2-10 10-16 18-16','none','stroke="#ff9aa8" stroke-width="6" stroke-linecap="round"'))+L('M84 84h42l8-22 14 44 12-34 7 12h70','#fff',5),
lammas:()=>B('#a8dcf0')+P('M0 118c80-24 240-20 320 0v42H0z','#6fae4a')+rep(3,i=>R([124,146,184][i],116,8,26,'#2b2320',3))+R(200,114,8,26,'#2b2320',3)+G('fl',[[128,92,18],[148,78,20],[172,76,20],[196,88,19],[190,106,18],[164,110,19],[138,108,18],[162,92,26]].map(([x,y,r])=>C(x,y,r,'#fffaf0')).join('')+P('M128 112c20 18 58 20 80-4-4 22-66 28-80 4z','#d9cfbd')+`<ellipse cx="112" cy="78" rx="15" ry="19" fill="#3a2f2b"/>`+P('M96 68l-12 2 10 8zM126 68l12 0-8 9z','#3a2f2b')+C(107,74,3,'#fff')+C(118,74,3,'#fff')+C(107,75,1.500,'#000')+C(118,75,1.500,'#000')+C(112,58,9,'#fffaf0')),
maal:()=>B('#7d2f3a')+R(0,136,320,24,'#4a2a22')+P('M130 0h60l66 136H64z','#fff','opacity=".12"')+R(98,18,124,104,'#d99a12',3)+R(98,18,124,8,'#ffd66b')+R(214,18,8,104,'#a56e06')+R(108,28,104,84,'#f1dfb4')+`<svg x="108" y="28" width="104" height="84">${R(0,0,104,84,'#9cc7c4')+C(74,22,9,'#fff0c0')+P('M0 54c20-20 34-6 52-16s34-6 52 6v40H0z','#5f8a6a')+P('M0 66c30-14 60 2 104-10v28H0z','#38604a')+L('M52 84c-10-12 18-18 4-32','#e6d6a4',4)}</svg>`+R(142,126,36,7,'#ffd66b',2),
kino:()=>B('#1b1130')+R(78,14,164,86,'#fff6dc',4)+G('tw',R(84,20,152,74,'#ffe9a8',3)+P('M144 38v38l34-19z','#d7263d'))+P('M160 160L84 100h152z','#fff6dc','opacity=".18"')+R(0,0,58,118,'#a01c35')+R(262,0,58,118,'#a01c35')+rep(3,i=>R(10+i*18,0,7,118,'#6f0f22')+R(272+i*18,0,7,118,'#6f0f22'))+R(0,0,320,10,'#c9283f')+rep(9,i=>C(i*40,152,17,'#4a1626')+R(i*40-20,150,40,20,'#4a1626',5))+rep(8,i=>C(20+i*40,130,10,'#0e081b')+R(6+i*40,138,28,26,'#0e081b',9)),
mang:()=>B('#2a1a5e')+C(160,78,72,'#3d2a80')+P('M112 8h96l6 34-8 12 10 34v72H104V88l10-34-8-12z','#e23e6d')+P('M196 8h12l6 34-8 12 10 34v72h-16V88l-10-34 8-12z','#a61f49')+R(116,12,84,18,'#ffd23f',3)+X(156,27,15,'#7a1030','MÄNG')+R(118,38,78,50,'#0d0a24',4)+G('tw',[[124,76,'#38c6ff'],[134,76,'#38c6ff'],[134,66,'#38c6ff'],[150,76,'#ffd23f'],[160,76,'#ffd23f'],[176,76,'#5fe08a'],[176,66,'#5fe08a'],[166,46,'#ff7a1f'],[176,46,'#ff7a1f'],[156,46,'#ff7a1f']].map(([x,y,f])=>R(x,y,9,9,f,1.500)).join(''))+P('M108 94h92l10 16H102z','#2b1a55')+R(125,88,4,14,'#dfe3ec')+C(127,87,6,'#ffd23f')+C(160,101,5,'#38c6ff')+C(176,101,5,'#5fe08a')+C(190,103,5,'#ffd23f')+R(140,122,34,22,'#7a1030',3),
klotsid:()=>B('#8fd8f0')+R(0,134,320,26,'#e8b56a')+[[96,100,'#d7263d','A'],[132,100,'#ffc629','B'],[168,100,'#1f7fd1','C'],[204,100,'#4fae4a','D'],[114,66,'#1f7fd1','E'],[150,66,'#4fae4a','F'],[186,66,'#d7263d','G']].map(([x,y,f,t])=>R(x,y,34,34,f,4)+R(x+25,y,9,34,'#000',3,'opacity=".2"')+X(x+14,y+25,22,'#fff',t)).join('')+G('fl',`<g transform="rotate(-9 158 42)">${R(140,26,34,34,'#ffc629',4)+R(165,26,9,34,'#000',3,'opacity=".2"')+X(154,51,22,'#fff','H')}</g>`),
kirik:()=>B('#f7b98a')+C(160,58,46,'#ffe6b8')+P('M0 136h320v24H0z','#7a8a94')+R(98,34,40,104,'#e9dcc0')+R(182,34,40,104,'#e9dcc0')+R(138,58,44,80,'#dccba8')+R(126,34,12,104,'#c2ae86')+R(210,34,12,104,'#c2ae86')+R(94,30,48,6,'#c2ae86')+R(178,30,48,6,'#c2ae86')+R(158.500,8,3,50,'#5a6a74')+P('M152 58l8-34 8 34z','#5a6a74')+C(160,78,14,'#3a4fb0')+G('sp',rep(6,i=>L('M160 66v24','#ffd23f',2,`transform="rotate(${i*30} 160 78)"`)))+[110,194].map(x=>P(`M${x} 74V54a7 9 0 0 1 14 0v20z`,'#4a3a3a')).join('')+[108,152,192].map(x=>P(`M${x} 138v-22c0-12 18-12 18 0v22z`,'#6a3f22')).join(''),
kyynal:()=>B('#141a2e')+C(160,58,52,'#ffb84a','opacity=".16"')+C(160,58,32,'#ffb84a','opacity=".22"')+R(0,130,320,30,'#0c1020')+`<ellipse cx="160" cy="132" rx="44" ry="8" fill="#5a4a3a"/>`+R(146,76,28,56,'#f6ead2',5)+R(164,76,10,56,'#cdbd9c',5)+R(159,66,2.500,12,'#2a1a10')+G('tw',P('M160 28c14 18 14 26 10 34-4 8-16 8-20 0-4-8 0-18 10-34z','#ffb12e')+P('M160 44c6 9 6 13 4 17s-7 4-9 0 0-9 5-17z','#fff3c0'))
};
const MAP={};
`kindlus:E1219 E1227 E1343 M1066 M1789|vanalinn:E1248 E1710 E2007|vanalinn,1:M1666|kahur:E1558 M1815|ylikool:E1632 E1802 E1865 E1913 E2006 E2016 M1703 M1917 K1599 K1973|raamat,#8a5a2c:E1739 T1455 K1605|raamat,#2f7f9a:E1857 T1859 K1943|raamat,#4f8a4a:E1912 K1812|raamat,#5a4a9a:E1926 T1687 K1997|raamat,#e08a2c:K1945 K1865|leht:E1816 E1920 M1215 M1517 M1776|laulukaar:E1869 E1960 E1988|rong:E1870 T1825|lipp:E1884 E1918 E1938 E1991|kyynal:E1941 E1944 E1949 E1994 M2001 M1963 M1914 M1939 M1986|teler:E1955|korrus:E1972 M2010|torn:E1980|kett:E1989|munt,kr:E1992|munt,€:E2011|munt,B:T2009|borss:M1929|arvuti,www:E1996 T1998|arvuti,ID:E2002|arvuti,✓:E2005|arvuti,e:E2014|arvuti,@:T1971|arvuti,C:T1981|arvuti,☺:T2004|arvuti,▶:T2005|arvuti,?:T2022|medal:E2000 E2008 E2021 K1896 K2009|lava:E2001 K1956 K1974 K1985 K1982|kone:E2003|el:E2004|mast:E2025|puramiid:M-2560|tempel:M-490 M-44 M476 K-776|hiina:M-221|vulkaan:M79|kroon:M800 M1804|laev:M1271 M1347 M1492 M1522|aurik:M1912|kindlus:M1453|gloobus:M1945 T-240|gloobus,1:M2020|magi:M1953|muur:M1961|muur,1:M1989|tuvi:M1990|planeedid:T1543 T1610 T1846 T2015|masin:T1712 T1769|pall:T1783|kolb:T1796 T1928|aatom:T1869 T1905 T2012|telefon:T1876|mobiil,1:T1973|mobiil:T2007|auto:T1886|kasi:T1895|lennuk:T1903|satelliit:T1957 T1977 T1990 T2021|rakett:T1961|suda:T1967|kuu:T1969|lammas:T1996|auk:T2019|maal:K1503 K1512 K1911 K1937|viiul:K1725 K1791 K1824|eiffel:K1889|kino:K1895 K1928 K1962 K1977 K1993 K1995 K1999 K2013|jalgpall:K1930 K2018|klotsid:K1958|mang:K1980 K1984 K2011|kirik:K2024`.split('|').forEach(s=>{const [k,v]=s.split(':'),[m,a]=k.split(',');v.split(' ').forEach(x=>MAP[x]=[m,a])});
return {PIC,MAP}})();
const EV=[
[1219,'E','Lindanise lahing Tallinna all','Legendi järgi langes lahingu ajal taevast Taani lipp.'],
[1227,'E','Saarlased alistuvad ristisõdijatele','Muhu linnuse langemisega lõppes muistne vabadusvõitlus.'],
[1248,'E','Tallinn saab Lübecki linnaõiguse','Õiguse andis Taani kuningas Erik IV.'],
[1343,'E','Algab Jüriöö ülestõus','Harjumaal alanud ülestõus levis Läänemaale ja Saaremaale.'],
[1558,'E','Algab Liivi sõda','Vene väed tungisid Vana-Liivimaale.'],
[1632,'E','Asutatakse Tartu ülikool','Asutamisürikule kirjutas alla Rootsi kuningas Gustav II Adolf.'],
[1710,'E','Tallinn alistub Põhjasõjas Vene vägedele','Sõja ajal laastas linna ka katk.'],
[1739,'E','Ilmub esimene täielik eestikeelne Piibel','Tõlketööd juhtis Jüri pastor Anton thor Helle.'],
[1802,'E','Tartu ülikool avatakse uuesti','Ülikool oli olnud suletud Põhjasõjast saadik.'],
[1816,'E','Eestimaa kubermangus kaotatakse pärisorjus','Liivimaa kubermang järgnes kolm aastat hiljem.'],
[1857,'E','Hakkab ilmuma Perno Postimees','Lehte toimetas Johann Voldemar Jannsen.'],
[1865,'E','Tartus asutatakse Vanemuise selts','Lauluseltsist kasvas hiljem välja teater.'],
[1869,'E','Peetakse esimene üldlaulupidu','Pidu toimus Tartus ja laulsid ainult meeskoorid.'],
[1870,'E','Tallinn saab raudteeühenduse Peterburiga','Balti raudtee algas Paldiskist.'],
[1884,'E','Otepääl õnnistatakse sinimustvalge lipp','See oli Eesti Üliõpilaste Seltsi lipp.'],
[1912,'E','Ilmub Oskar Lutsu „Kevade“ esimene osa','Lugu Paunvere koolist algab Arno ja Teelega.'],
[1913,'E','Tallinnas avatakse Estonia teatrimaja','Hoone projekteerisid Soome arhitektid.'],
[1918,'E','Kuulutatakse välja Eesti Vabariik','Manifest loeti esimesena ette Pärnus.'],
[1920,'E','Sõlmitakse Tartu rahu','Nõukogude Venemaa tunnustas Eesti iseseisvust.'],
[1926,'E','Ilmub „Tõe ja õiguse“ esimene köide','A. H. Tammsaare kirjutas kokku viis köidet.'],
[1938,'E','Konstantin Päts saab Eesti esimeseks presidendiks','Enne seda oli riigipea nimetus riigivanem.'],
[1941,'E','Juuniküüditamine','Eestist viidi Siberisse umbes kümme tuhat inimest.'],
[1944,'E','Märtsipommitamine Tallinnas','Hävis ka Estonia teatrimaja.'],
[1949,'E','Märtsiküüditamine','Mõne päevaga viidi ära üle kahekümne tuhande inimese.'],
[1955,'E','Eesti Televisioon alustab saadetega','Esimene saade läks eetrisse juulis.'],
[1960,'E','Tallinna lauluväljak saab kaarega laululava','Selle autor on arhitekt Alar Kotli.'],
[1972,'E','Tallinnas avatakse Viru hotell','Hotelli ehitasid soomlased.'],
[1980,'E','Avatakse Tallinna teletorn','Torn valmis olümpiaregati ajaks.'],
[1988,'E','Öölaulupeod Tallinna lauluväljakul','Neist sai laulva revolutsiooni sümbol.'],
[1989,'E','Balti kett','Umbes kaks miljonit inimest seisis käsikäes Tallinnast Vilniuseni.'],
[1991,'E','Eesti taastab iseseisvuse','Otsus võeti vastu 20. augusti hilisõhtul.'],
[1992,'E','Rubla asemele tuleb Eesti kroon','Üks kroon maksis kümme rubla.'],
[1994,'E','Hukkub parvlaev Estonia','Läänemerel kaotas elu 852 inimest.'],
[1996,'E','Kuulutatakse välja Tiigrihüpe','Programm tõi koolidesse arvutid ja interneti.'],
[2000,'E','Erki Nool võidab olümpiakulla','Kümnevõistluse kuld tuli Sydneys.'],
[2001,'E','Eesti võidab Eurovisiooni','Võitsid Tanel Padar, Dave Benton ja 2XL.'],
[2002,'E','Antakse välja esimesed Eesti ID-kaardid','Kaardiga sai hakata ka digitaalselt allkirjastama.'],
[2003,'E','Avalikkuse ette jõuab Skype','Tarkvara kirjutasid Eesti programmeerijad.'],
[2004,'E','Eesti astub Euroopa Liitu','Sama aasta kevadel sai Eestist ka NATO liige.'],
[2005,'E','Eestis saab esimest korda valida internetis','See juhtus kohalikel valimistel.'],
[2006,'E','Avatakse Kumu kunstimuuseum','Hoone projekteeris soomlane Pekka Vapaavuori.'],
[2007,'E','Pronksiöö','Rahutused puhkesid Tõnismäe monumendi teisaldamise pärast.'],
[2008,'E','Gerd Kanter võidab kettaheites olümpiakulla','Võistlus peeti Pekingis.'],
[2011,'E','Eestis võetakse kasutusele euro','Kroon käibis eurole lisaks veel kaks nädalat.'],
[2014,'E','Eesti hakkab andma e-residentsust','E-resident saab Eesti ettevõtet juhtida ka välismaalt.'],
[2016,'E','Avatakse Eesti Rahva Muuseumi uus hoone','Maja seisab Tartus endise Raadi lennuvälja otsas.'],
[2021,'E','Epeenaiskond võidab olümpiakulla','Finaalis alistati Tokyos Lõuna-Korea.'],
[2025,'E','Eesti lahkub Venemaa elektrisüsteemist','Balti riigid ühendati Mandri-Euroopa võrguga.'],

[-2560,'M','Valmib Cheopsi püramiid','See oli ligi neli tuhat aastat maailma kõrgeim ehitis.',1],
[-490,'M','Maratoni lahing','Ateenlased lõid tagasi Pärsia väe.'],
[-221,'M','Hiina ühendatakse üheks keisririigiks','Esimene keiser oli Qin Shi Huang.'],
[-44,'M','Mõrvatakse Julius Caesar','Vandenõulased ründasid teda senati istungil.'],
[79,'M','Vesuuv matab Pompei','Tuhk säilitas linna peaaegu puutumatuna.'],
[476,'M','Langeb Lääne-Rooma riik','Troonilt tõugati Romulus Augustulus.'],
[800,'M','Karl Suur kroonitakse keisriks','Krooni pani talle Roomas pähe paavst Leo III.'],
[1066,'M','Hastingsi lahing','Normannid vallutasid Inglismaa.'],
[1215,'M','Inglise kuningas kinnitab Magna Carta','Dokument piiras kuninga võimu.'],
[1271,'M','Marco Polo asub teele Aasiasse','Koju Veneetsiasse jõudis ta alles 24 aasta pärast.'],
[1347,'M','Must surm jõuab Euroopasse','Katk tuli Sitsiiliasse kaubalaevadega.'],
[1453,'M','Türklased vallutavad Konstantinoopoli','Sellega lõppes Bütsantsi keisririik.'],
[1492,'M','Kolumbus jõuab Ameerikasse','Ta ise uskus, et jõudis Aasiasse.'],
[1517,'M','Martin Luther avaldab oma 95 teesi','Teesid panid aluse reformatsioonile.'],
[1522,'M','Lõpeb esimene ümbermaailmareis','Magalhães ise hukkus teel, koju jõudis üks laev viiest.'],
[1666,'M','Londoni suur tulekahju','Tuli sai alguse pagaritöökojast.'],
[1703,'M','Asutatakse Peterburi','Linna rajas Peeter I Neeva suudmesse.'],
[1776,'M','Ameerika Ühendriigid kuulutavad end iseseisvaks','Deklaratsiooni põhiautor oli Thomas Jefferson.'],
[1789,'M','Vallutatakse Bastille','Sellest sai Prantsuse revolutsiooni algus.'],
[1804,'M','Napoleon kroonib end keisriks','Tseremoonia peeti Pariisi Jumalaema kirikus.'],
[1815,'M','Waterloo lahing','Napoleon sai lõplikult lüüa.'],
[1912,'M','Upub Titanic','Laev põrkas oma esimesel reisil jäämäega.'],
[1914,'M','Algab Esimene maailmasõda','Ajendiks oli Franz Ferdinandi mõrv Sarajevos.'],
[1917,'M','Bolševikud haaravad Venemaal võimu','Pööre algas Petrogradis.'],
[1929,'M','New Yorgi börsikrahh','Sellele järgnes suur majanduskriis.'],
[1939,'M','Algab Teine maailmasõda','Saksamaa ründas Poolat.'],
[1945,'M','Asutatakse ÜRO','Asutajaliikmeid oli 51.'],
[1953,'M','Inimene jõuab esimest korda Everesti tippu','Tipus olid Edmund Hillary ja Tenzing Norgay.'],
[1961,'M','Ehitatakse Berliini müür','Ehitust alustati augustis öösel.'],
[1963,'M','Dallases mõrvatakse president Kennedy','Ametisse astus asepresident Lyndon Johnson.'],
[1986,'M','Tšornobõli tuumakatastroof','Plahvatas jaama neljas reaktor.'],
[1989,'M','Langeb Berliini müür','Piir avati novembriõhtul ootamatult.'],
[1990,'M','Nelson Mandela vabaneb vanglast','Ta oli vangis olnud 27 aastat.'],
[2001,'M','Terrorirünnak New Yorgi kaksiktornidele','Hukkus ligi kolm tuhat inimest.'],
[2010,'M','Dubais avatakse Burj Khalifa','Torn on 828 meetrit kõrge.'],
[2020,'M','Kuulutatakse välja koroonapandeemia','Maailma Terviseorganisatsioon tegi seda märtsis.'],

[-240,'T','Eratosthenes arvutab välja Maa ümbermõõdu','Tal läks vaja vaid varju pikkust ja kahe linna vahemaad.',1],
[1455,'T','Valmib Gutenbergi trükitud Piibel','See oli Euroopa esimene suur liikuvate tüüpidega trükitud raamat.',1],
[1543,'T','Kopernik paneb Päikese maailma keskmesse','Tema peateos ilmus samal aastal, kui ta suri.'],
[1610,'T','Galilei avastab Jupiteri kuud','Ta nägi teleskoobis nelja suurimat.'],
[1687,'T','Newton avaldab gravitatsiooniseaduse','See ilmus raamatus „Principia“.'],
[1712,'T','Newcomen ehitab aurumasina','Masin pumpas kaevandusest vett.'],
[1769,'T','James Watt patenteerib täiustatud aurumasina','Eraldi kondensaator säästis palju kütust.'],
[1783,'T','Inimene lendab esimest korda kuumaõhupalliga','Palli ehitasid vennad Montgolfier’d.'],
[1796,'T','Edward Jenner teeb esimese rõugevaktsiini','Abiks olid lehmarõuged.'],
[1825,'T','Avatakse esimene auruveduritega avalik raudtee','Liin ühendas Inglismaal Stocktonit ja Darlingtoni.'],
[1846,'T','Avastatakse planeet Neptuun','Selle asukoht arvutati enne vaatlust välja.'],
[1859,'T','Darwin avaldab „Liikide tekkimise“','Esimene trükk telliti kohe läbi.'],
[1869,'T','Mendelejev koostab perioodilisustabeli','Ta jättis tühjad kohad veel avastamata elementidele.'],
[1876,'T','Bell patenteerib telefoni','Esimese kõne sai tema abiline Watson.'],
[1886,'T','Karl Benz patenteerib auto','Sellel oli kolm ratast.'],
[1895,'T','Avastatakse röntgenikiired','Üks esimesi pilte oli Röntgeni abikaasa käest.'],
[1903,'T','Vennad Wrightid tõusevad lennukiga õhku','Esimene lend kestis 12 sekundit.'],
[1905,'T','Einstein avaldab erirelatiivsusteooria','Ta töötas siis Berni patendiametis.'],
[1928,'T','Fleming avastab penitsilliini','Hallitus sattus katseklaasi juurde juhuslikult.'],
[1957,'T','Orbiidile jõuab Sputnik','See oli Maa esimene tehiskaaslane.'],
[1961,'T','Gagarin lendab kosmosesse','Üks tiir ümber Maa kestis 108 minutit.'],
[1967,'T','Tehakse esimene südame siirdamine inimeselt inimesele','Operatsiooni juhtis Kaplinnas Christiaan Barnard.'],
[1969,'T','Inimene astub Kuu pinnale','Esimesena väljus Neil Armstrong.'],
[1971,'T','Saadetakse esimene e-kiri kahe arvuti vahel','Ray Tomlinson võttis aadressis kasutusele märgi @.'],
[1973,'T','Tehakse esimene kõne käes hoitava mobiiltelefoniga','Telefon kaalus üle kilo.'],
[1977,'T','Teele saadetakse Voyager 1','Nüüd on see Maast kõige kaugem inimese tehtud ese.'],
[1981,'T','IBM toob müüki oma personaalarvuti','Sellest sai järgmiste aastate arvutite eeskuju.'],
[1990,'T','Orbiidile viiakse Hubble’i kosmoseteleskoop','Algul olid pildid udused, sest peegel oli valesti lihvitud.'],
[1996,'T','Sünnib kloonitud lammas Dolly','Nime sai ta laulja Dolly Partoni järgi.'],
[1998,'T','Asutatakse Google','Ettevõte alustas garaažis.'],
[2004,'T','Avatakse Facebook','Algul pääsesid sinna ainult Harvardi tudengid.'],
[2005,'T','Avatakse YouTube','Esimene video näitab loomaaia elevante.'],
[2007,'T','Apple esitleb esimest iPhone’i','Seda tegi Steve Jobs San Franciscos.'],
[2009,'T','Käivitub Bitcoini võrk','Looja Satoshi Nakamoto isik on seni teadmata.'],
[2012,'T','CERN teatab Higgsi bosoni avastamisest','Osakest oli ennustatud juba 1960. aastatel.'],
[2015,'T','Kosmosesond möödub esimest korda Pluutost','New Horizons lendas kohale üle üheksa aasta.'],
[2019,'T','Avaldatakse esimene foto mustast august','Auk asub galaktikas M87.'],
[2021,'T','Teele saadetakse James Webbi kosmoseteleskoop','Start oli esimesel jõulupühal.'],
[2022,'T','Avalikuks saab ChatGPT','Viie päevaga proovis seda miljon inimest.'],

[-776,'K','Peetakse esimesed teadaolevad antiikolümpiamängud','Kavas oli algul ainult üks jooks.'],
[1503,'K','Leonardo alustab „Mona Lisa“ maalimist','Töö jäi talle pikaks ajaks pooleli.',1],
[1512,'K','Valmib Sixtuse kabeli laemaal','Michelangelo maalis seda neli aastat.'],
[1599,'K','Londonis ehitatakse Globe’i teater','Seal mängiti Shakespeare’i näidendeid.'],
[1605,'K','Ilmub „Don Quijote“ esimene osa','Teist osa tuli oodata kümme aastat.'],
[1725,'K','Trükist ilmub Vivaldi „Aastaajad“','Iga kontserdi juurde käib sonett.'],
[1791,'K','Esietendub Mozarti „Võluflööt“','Helilooja suri kaks kuud hiljem.'],
[1812,'K','Ilmub vendade Grimmide muinasjuturaamat','See oli kogumiku esimene köide.'],
[1824,'K','Esmaettekandele tuleb Beethoveni 9. sümfoonia','Helilooja oli selleks ajaks peaaegu kurt.'],
[1865,'K','Ilmub „Alice Imedemaal“','Lugu sündis paadisõidul laste lõbustamiseks.'],
[1889,'K','Pariisis avatakse Eiffeli torn','Torn pidi alles jääma vaid kahekümneks aastaks.'],
[1895,'K','Vennad Lumière’id korraldavad tasulise filmiseansi','Seda peetakse kino sünniks.'],
[1896,'K','Peetakse esimesed nüüdisaegsed olümpiamängud','Võisteldi Ateenas.'],
[1911,'K','Louvre’ist varastatakse „Mona Lisa“','Maal leiti Itaaliast kahe aasta pärast.'],
[1928,'K','Miki-Hiir debüteerib helifilmis','Film oli „Aurulaev Willie“.'],
[1930,'K','Peetakse esimene jalgpalli MM','Võitis korraldaja Uruguay.'],
[1937,'K','Picasso maalib „Guernica“','Maal räägib pommitatud Baski linnast.'],
[1943,'K','Ilmub „Väike prints“','Autor Saint-Exupéry oli elukutselt lendur.'],
[1945,'K','Ilmub „Pipi Pikksukk“','Nime mõtles välja Astrid Lindgreni tütar.'],
[1956,'K','Peetakse esimene Eurovisioon','Võitis korraldaja Šveits.'],
[1958,'K','Lego patenteerib oma klotsi','Tolleaegsed klotsid sobivad tänastega kokku.'],
[1962,'K','Kinno jõuab esimene James Bondi film','Filmis „Dr. No“ mängis Bondi Sean Connery.'],
[1973,'K','Avatakse Sydney ooperimaja','Ehitus venis kavandatust kümme aastat pikemaks.'],
[1974,'K','ABBA võidab Eurovisiooni','Võidulugu oli „Waterloo“.'],
[1977,'K','Kinno jõuab esimene „Tähesõdade“ film','George Lucas ise kartis, et film kukub läbi.'],
[1980,'K','Mänguautomaatidesse ilmub Pac-Man','Mängu autor on jaapanlane Toru Iwatani.'],
[1982,'K','Ilmub Michael Jacksoni „Thriller“','Seda peetakse maailma enim müüdud albumiks.'],
[1984,'K','Moskvas valmib Tetris','Mängu kirjutas Aleksei Pažitnov.'],
[1985,'K','Toimub Live Aid','Kontsert käis korraga Londonis ja Philadelphias.'],
[1993,'K','Kinno jõuab „Jurassic Park“','Režissöör oli Steven Spielberg.'],
[1995,'K','Esilinastub „Lelulugu“','See oli esimene täispikk arvutianimatsioon.'],
[1997,'K','Ilmub esimene Harry Potteri raamat','Esimene trükk oli vaid 500 eksemplari.'],
[1999,'K','Kinno jõuab „Matrix“','Neod mängis Keanu Reeves.'],
[2009,'K','Usain Bolt jookseb 100 meetrit ajaga 9,58','Rekord sündis Berliini MMil.'],
[2011,'K','Ilmub Minecrafti täisversioon','Mängu alustas rootslane Markus Persson üksinda.'],
[2013,'K','Kinno jõuab „Lumekuninganna ja igavene talv“','Filmi lõi laineid laul „Let It Go“.'],
[2018,'K','Prantsusmaa võidab Venemaal peetud jalgpalli MMi','Finaalis alistati Horvaatia.'],
[2024,'K','Pariisi Jumalaema kirik avatakse pärast põlengut','Taastamine kestis viis aastat.']
];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)'),rid=()=>Math.random().toString(36).slice(2,10),now=()=>Date.now();
const shuf=a=>{a=[...a];for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ls={get(k){try{return JSON.parse(localStorage.getItem('ajajoon-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('ajajoon-'+k,JSON.stringify(v))}catch{}}};
const {PIC,MAP}=SCENES;
const BANK=EV.map((e,i)=>({i:'b'+i,y:e[0],c:e[1],t:e[2],n:e[3],u:e[4]||0,p:MAP[e[1]+e[0]].filter(Boolean).join(','),x:(KOKKU[e[1]+e[0]]||'').split('|').join('\n')}));
const VARS=[...new Set(BANK.map(e=>e.p))];
const DESC={kindlus:'kindlus, lahing',vanalinn:'keskaegne linn','vanalinn,1':'põlev linn',kahur:'kahur, sõda',ylikool:'ülikool, teater, loss','raamat,#8a5a2c':'raamat',leht:'leping, seadus',laulukaar:'laulupidu',rong:'rong',lipp:'Eesti lipp',kyynal:'mälestus, tragöödia',teler:'televisioon',korrus:'pilvelõhkujad',torn:'teletorn',kett:'inimkett','munt,€':'raha',borss:'majanduskriis','arvuti,www':'arvuti, internet',medal:'spordivõit, olümpia',lava:'kontsert, laul',kone:'videokõne',el:'Euroopa Liit',mast:'elekter',puramiid:'püramiid',tempel:'antiikaeg',hiina:'Hiina müür',vulkaan:'vulkaan',kroon:'kuningas, keiser',laev:'purjelaev, meresõit',aurik:'aurulaev',gloobus:'maailm','gloobus,1':'pandeemia',magi:'mäetipp',muur:'Berliini müür','muur,1':'müüri langemine',tuvi:'rahu, vabadus',planeedid:'planeedid',masin:'aurumasin',pall:'kuumaõhupall',kolb:'ravim, keemia',aatom:'füüsika',telefon:'vana telefon',mobiil:'nutitelefon',auto:'vana auto',kasi:'röntgen',lennuk:'esimene lennuk',satelliit:'satelliit',rakett:'kosmoselend',suda:'meditsiin',kuu:'Kuu',lammas:'lammas',auk:'must auk',maal:'maalikunst',viiul:'klassikaline muusika',eiffel:'Eiffeli torn',kino:'film',jalgpall:'jalgpall',klotsid:'mänguasjad',mang:'arvutimäng',kirik:'kirik'};
const TOP={E:['Eesti','lipp'],M:['Maailma ajalugu','kroon'],T:['Teadus ja tehnika','rakett'],K:['Kultuur ja sport','lava']};
const pilt=p=>{if(!VARS.includes(p)&&!DESC[p])p='gloobus';const [m,a]=p.split(',');return `<svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PIC[m](a)}</svg>`};
const aid=a=>/^[\w-]{6,80}$/.test(a||'')?a:'';
/* oma pildid tulevad andmebaasist: kuni pilt pole kohal, jääb koht tühjaks ja täidetakse hiljem */
const src=id=>{if(YH.BLOB[id])return `src="${YH.BLOB[id]}"`;YH.pilt(id).then(u=>{if(u)for(const x of $$(`[data-blob="${id}"]`)){x.removeAttribute('data-blob');x.src=u}});return `data-blob="${id}"`};
const media=(e,go)=>{const id=aid(e.a);return `<div class="m${go?' go':''}">${id?(/^video/.test(e.k||'')?`<video ${src(id)} muted loop playsinline ${go?'autoplay':''}></video>`:`<img ${src(id)} alt="">`):pilt(e.p||'gloobus')}</div>`};
const fmt=y=>y<0?-y+' eKr':y<1000?y+' pKr':''+y,fy=e=>(e.u?'u ':'')+fmt(e.y);
const COL=['#d7263d','#1f7fd1','#2f8f4f','#ffc629','#8a4fd0','#e8620c','#0f8a99','#d63fa8','#7a4524','#5d6b16','#3a4fb0','#17171b'],on=c=>c%12===3?'#2a1a10':'#fff',col=c=>COL[Math.abs(c|0)%12];
const ini=n=>[...String(n).replace(/^Proov: /,'')].slice(0,2).join('');
const pack=o=>btoa(encodeURIComponent(JSON.stringify(o))),unpack=s=>{try{return JSON.parse(decodeURIComponent(atob(s)))}catch{return {}}};
const wiki=t=>'https://et.wikipedia.org/w/index.php?search='+encodeURIComponent(t);
const LINK=location.origin+location.pathname;
let view='menu',db=null,room=null,assets=YH.assets,canEdit=YH.luba(),pinThen=null,appP=null,deck=ls.get('deck')||'n';

/* ---------- seaded ---------- */
const DEF={title:'Ajajoone mäng',sub:'',bg:'aas',bga:'',ic:'kell',ica:'',time:45,j2:1,jh:1,pub:100,snd:true,vote:true,auto:true};
let ST={...DEF};
const BGS={aas:['Aas','#58b7e6,#ffe9b8 60%,#7bb83f 62%,#5a9a35'],talv:['Talveöö','#0a1730,#35598c 62%,#e4eef6 64%,#c3d6e5'],joul:['Jõuluöö','#0b1f19,#1f5a46 62%,#dfece6 64%,#b9d2c7'],jaan:['Jaaniõhtu','#2b1a4d,#ff9a52 62%,#3f5a2e 64%,#2c4423'],meri:['Meri','#3aa6d8,#d9f2f6 60%,#1d7a99 62%,#12607d']};
const IW='#fff',ICO={kell:['Kell',`<circle cx="24" cy="24" r="18" fill="${IW}"/><path d="M24 12v12l8 6" fill="none" stroke="#c81e3a" stroke-width="4" stroke-linecap="round"/>`],taht:['Täht',`<path d="M24 5l5.600 11.600 12.800 1.800-9.300 9 2.300 12.700L24 34.100 12.600 40.100l2.300-12.700-9.300-9 12.800-1.800z" fill="${IW}"/>`],helves:['Lumehelves',`<g stroke="${IW}" stroke-width="3.500" stroke-linecap="round" fill="none"><path d="M24 6v36M8.400 15l31.200 18M8.400 33l31.200-18M19 9l5 5 5-5M19 39l5-5 5 5"/></g>`],kuusk:['Kuusk',`<path d="M24 5L12 20h6L9 32h11v9h8v-9h11L30 20h6z" fill="${IW}"/>`],tuli:['Jaanituli',`<path d="M24 5c2 7 11 11 11 22a11 11 0 0 1-22 0c0-6 4-9 5-14 2 3 2 6 4 7 1-5 0-10 2-15z" fill="${IW}"/>`],lill:['Lill',`<g fill="${IW}"><circle cx="24" cy="13" r="7.500"/><circle cx="35" cy="24" r="7.500"/><circle cx="24" cy="35" r="7.500"/><circle cx="13" cy="24" r="7.500"/></g><circle cx="24" cy="24" r="5.500" fill="#ffc629"/>`],kysi:['Küsimärk',`<path d="M16 17a8 8 0 1 1 11 8c-3 1-3 3-3 6" fill="none" stroke="${IW}" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="39" r="3.200" fill="${IW}"/>`],raamat:['Raamat',`<path d="M7 12c6.500-2 11.500-1 16 2v24c-4.500-3-9.500-4-16-2zM41 12c-6.500-2-11.500-1-16 2v24c4.500-3 9.500-4 16-2z" fill="${IW}"/>`]};
const icon=(k,a)=>k==='oma'&&aid(a)?`<img ${src(aid(a))} alt="">`:`<svg viewBox="0 0 48 48" aria-hidden="true">${(ICO[k]||ICO.kell)[1]}</svg>`;
function applySet(s=ST){document.body.dataset.bg=s.bg==='oma'&&aid(s.bga)?'oma':BGS[s.bg]?s.bg:'aas';const o=$('#own');if(s.bg==='oma'&&aid(s.bga)){o.hidden=false;if(o.dataset.id!==s.bga){o.dataset.id=s.bga;o.removeAttribute('src');YH.pilt(aid(s.bga)).then(u=>{if(u&&o.dataset.id===s.bga)o.src=u})}}else o.hidden=true;$('#ttl').textContent=s.title||DEF.title;const i=icon(s.ic,s.ica);if($('#ico').dataset.k!==s.ic+s.ica){$('#ico').innerHTML=i;$('#ico').dataset.k=s.ic+s.ica}}
const cleanSet=d=>{const o={...DEF};for(const k in DEF)if(typeof d?.[k]===typeof DEF[k])o[k]=typeof d[k]==='string'?d[k].slice(0,80):d[k];o.j2=clamp(o.j2|0,0,5);o.jh=clamp(o.jh|0,0,5);o.pub=clamp(o.pub|0,50,100);return o};
let stT=0;function setS(p){ST=cleanSet({...ST,...p});applySet();drawSets();clearTimeout(stT);stT=setTimeout(async()=>{if(!db)return;try{await db.doc('settings/main').set(ST)}catch{eMsg('Seadete salvestamine ei õnnestunud.',1)}},400)}

/* ---------- helid ---------- */
let AC=null;
function snd(k){if(!ST.snd||view==='phone')return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  const T=(f,t,d,v=.16,ty='sine')=>{const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+d+.05)};
  ({q:()=>[523,784].forEach((f,i)=>T(f,i*.12,.5)),ok:()=>[659,784,1047].forEach((f,i)=>T(f,i*.1,.6)),no:()=>[311,233].forEach((f,i)=>T(f,i*.18,.45,.13,'triangle')),pin:()=>T(880,0,.12,.1),tik:()=>T(1200,0,.05,.05,'square'),vote:()=>[587,740,880].forEach((f,i)=>T(f,i*.09,.4)),win:()=>[523,659,784,1047,1319].forEach((f,i)=>T(f,i*.13,.9))})[k]?.()}catch{}}

/* ---------- nöör ---------- */
const strip=$('#strip'),slot=$('#slot'),nodes=new Map();
let L={items:[],gap:null,focus:null,marks:[],hide:null},C=[];
const sag=W=>Math.min(20,W*.03),ropeY=(x,W)=>12+4*sag(W)*(x/W)*(1-x/W);
function lay(o={}){
  Object.assign(L,{gap:null,focus:null,px:null},o);
  const W=strip.clientWidth,H=strip.clientHeight,n=L.items.length,ph=W<700,pad=8,s=ph?4:10;if(!W)return;
  const byG={};for(const m of L.marks||[])byG[m.g]=(byG[m.g]||0)+1;const mfs=parseFloat(getComputedStyle(strip).fontSize)*1.5,mmax=Math.max(0,...Object.values(byG)),per=mmax>9?Math.ceil(mmax/3):3,room4=mmax?Math.ceil(mmax/per)*mfs+4:0;
  const full=clamp((W-2*pad)/Math.max(n,1)-s,24,ph?112:Math.min(W*.15,Math.max(90,(H-90)/1.05))),big=Math.min(ph?W*.34:W*.22,(H-90-room4)/1.05),w=[];
  const g=L.gap,f=L.focus,gw=g==null?0:Math.min(ph?W*.25:190,big);
  for(let i=0;i<n;i++){const d=g!=null?(i<g?g-1-i:i-g):f!=null?Math.abs(i-f)-1:9;w[i]=g==null&&f==null?full:d<1?big*(f!=null&&d===0?.82:1):0}
  const used=w.reduce((a,b)=>a+(b?b+s:0),0)+gw,small=w.filter(x=>!x).length;
  for(let i=0;i<n;i++)if(!w[i])w[i]=clamp((W-2*pad-used)/small-s,26,full);
  const x=[];let c=0,gc=0;
  for(let i=0;i<=n;i++){if(i===g){gc=c+gw/2;c+=gw+s}if(i<n){x[i]=c;c+=w[i]+s}}
  c-=s;let off=(W-c)/2;
  if(c>W-2*pad){
    if(g!=null)off=clamp(clamp(L.px??W/2,Math.min(W/2,pad+big+gw/2),Math.max(W/2,W-pad-big-gw/2))-gc,W-pad-c,pad);
    else if(f!=null)off=clamp(W/2-x[f]-w[f]/2,W-pad-c,pad);
  }else if(g!=null&&L.px!=null)off=clamp(L.px-gc,pad,W-pad-c);
  C=[];for(let i=0;i<=n;i++)C[i]=off+(i===g?gc:i<n?x[i]-s/2:n?x[n-1]+w[n-1]+s/2:0);
  const seen=new Set();
  L.items.forEach((e,i)=>{
    seen.add(e.i);let d=nodes.get(e.i);const fresh=!d;
    if(fresh){d=document.createElement('div');d.className='ph';d.innerHTML=media(e)+'<div class="y"></div><div class="t"></div>';d.dataset.i=e.i;d.lastChild.textContent=e.t;nodes.set(e.i,d);strip.append(d)}
    const unk=e.i===L.hide,wide=w[i]>=88,h=Math.min(H-44-room4,wide?w[i]*1.05+(ph?58:62):Math.max(w[i]*1.8,ph?128:150));
    d.children[1].textContent=unk?'?':wide?fy(e):e.y<0?'−'+-e.y:e.y;
    d.classList.toggle('wide',wide);d.classList.toggle('badp',unk);d.classList.toggle('good',!unk&&e.i===L.good);d.classList.toggle('dim',!!L.dim&&(L.dim.d<0?i>=L.dim.k:i<=L.dim.k));
    const X=off+x[i],Y=ropeY(clamp(X+w[i]/2,0,W),W),T=`translate(${X}px,${Y}px) rotate(${((e.t.length*7)%5-2)*(wide?.9:.4)}deg)`;
    if(fresh&&L.from&&!calm.matches){d.style.width=L.from.w+'px';d.style.height=h+'px';d.style.transform=`translate(${L.from.x}px,${L.from.y}px)`;d.getBoundingClientRect()}
    d.style.width=w[i]+'px';d.style.height=h+'px';d.style.transform=T;
  });
  L.from=null;
  for(const [k,d] of nodes)if(!seen.has(k)){d.remove();nodes.delete(k)}
  slot.hidden=g==null;
  if(g!=null){const X=C[g];slot.style.width=gw-6+'px';slot.style.height=Math.min(H-54,big*1.05+30)+'px';slot.style.transform=`translate(${X-gw/2+3}px,${ropeY(clamp(X,0,W),W)+4}px)`}
  $$('.mk').forEach(m=>m.remove());
  const st={},mh=mfs,k=L.good?L.items.findIndex(e=>e.i===L.good):-1;
  for(const m of L.marks||[]){let X=m.g===k?C[k]+(w[k]||0)/2+s/2:m.g>k&&k>=0?C[m.g+1]:C[m.g];const key=m.g,r=st[key]=(st[key]||0)+1,rw=(r-1)/per|0,inr=Math.min(per,byG[key]-rw*per);X=clamp(X+((r-1)%per-(inr-1)/2)*mh,mh/2+3,W-mh/2-3);
    const q=document.createElement('span');q.className='mk';q.style.cssText=`background:${col(m.c)};color:${on(m.c|0)};transform:translate(${X}px,${H-room4+mh*(.55+rw)}px)`;q.textContent=ini(m.n);strip.append(q)}
  $('#rope').setAttribute('viewBox',`0 0 ${W} ${H}`);$('#rope path').setAttribute('d',`M-4 12Q${W/2} ${12+2*sag(W)} ${W+4} 12`);
}
const near=(x,c=C)=>c.reduce((b,v,i)=>Math.abs(v-x)<Math.abs(c[b]-x)?i:b,0);
let ow='';const ro=new ResizeObserver(()=>{const k=strip.clientWidth+'x'+strip.clientHeight;if(k===ow||!strip.clientWidth)return;ow=k;strip.classList.add('nomo');lay({gap:L.gap,focus:L.focus});requestAnimationFrame(()=>strip.classList.remove('nomo'))});ro.observe(strip);

/* ---------- mängu mootor (üksi või teler) ---------- */
let G=null,P=null,mine=null,sel=null,hkey='',U={};
const minuVoorud=()=>{const m={};for(const e of EVS.values())(m[e.lvl]=m[e.lvl]||[]).push(e);return Object.keys(m).map(Number).sort((a,b)=>a-b).filter(k=>m[k].length>2).map(k=>m[k])};
const NCFG=[[30,-800],[12,1000],[5,1800],[3,1900],[2,1940]];
function naidis(){
  const used=new Set(),out=[];
  for(const [gap,from] of NCFG){
    const c=[];for(const e of shuf(BANK.filter(e=>e.y>=from&&!used.has(e.i)))){if(c.every(x=>Math.abs(x.y-e.y)>=gap))c.push(e);if(c.length===10)break}
    if(c.length===10){c.forEach(e=>used.add(e.i));out.push(c)}
  }
  return out;
}
const slim=e=>({i:e.i,y:e.y,u:e.u||0,c:e.c||'M',t:e.t,n:e.n||'',x:e.x||'',p:e.p||'',a:e.a||'',k:e.k||''});
const team=(id,n,c,kind)=>({id,n,c,kind,pts:0,ok:0,tm:0,g:null,all:0,j2:ST.j2,jh:ST.jh,m:kind==='net'?1:0,here:1});
function newGame(party,only){
  const own=!!only||deck==='m',lv=only?[only]:own?minuVoorud():naidis();
  G={v:rid(),party,own,levels:lv.map(l=>l.map(slim)),li:0,q:0,ph:party?'lobby':'ask',line:[],rest:[],cur:null,teams:party?[]:[team('me','Sina',1,'solo')],dur:party?ST.time:0,seen:[],topic:'',tn:0,vote:ST.vote,pub:ST.pub};
  G.N=G.levels.reduce((a,l)=>a+l.length-1,0);mine=null;view='play';
  if(party){room?.presence({host:G.v,tm:null,a:null,pult:null});push();readPeers()}else startLevel();
}
function startLevel(){const l=shuf(G.levels[G.li]);G.line=[l.pop()];G.seen.push(G.line[0].i);G.rest=l;G.tot=l.length+1;G.topic='';view='play';clock(0);nextQ()}
const clock=u=>{G.used=u;G.t0=now();G.pz=false;G.ext=0};
const gone=()=>G.used+(G.pz?0:now()-G.t0);
const opts=()=>Object.keys(TOP).filter(c=>G.rest.some(e=>e.c===c)||!G.own&&cand(c).length);
const cand=c=>{const [gap,from]=NCFG[G.li]||NCFG[4],bad=new Set([...G.seen,...G.levels.flat().map(e=>e.i)]);return BANK.filter(e=>e.c===c&&e.y>=from&&!bad.has(e.i)&&G.line.every(x=>Math.abs(x.y-e.y)>=gap))};
function draw1(){
  if(G.topic&&G.tn>0){G.tn--;const k=G.rest.findIndex(e=>e.c===G.topic);if(k>=0)return G.rest.splice(k,1)[0];
    if(!G.own){const c=cand(G.topic);if(c.length){G.rest.pop();return slim(c[Math.random()*c.length|0])}}}
  return G.rest.pop();
}
function nextQ(voted){
  if(!G.rest.length){G.ph=G.li+1<G.levels.length?'level':'end';if(!G.party){const b=ls.get('best')||0,s=G.teams[0].pts;G.rec=s>b;if(s>b)ls.set('best',s)}clock(0);snd('win');push();return}
  if(!voted&&G.vote&&G.line.length%3===1){const o=opts();if(o.length>1){G.ph='vote';G.vt={o,win:''};for(const t of G.teams){t.v='';if(t.kind==='bot')t.when=now()+800+Math.random()*4500}clock(0);sel=null;snd('vote');push();return}}
  G.cur=draw1();G.seen.push(G.cur.i);G.q++;G.ph='ask';G.ci=null;sel=null;U={};clock(0);
  for(const t of G.teams){t.g=null;t.add=0;t.at=null;t.x2=0;t.h=0;if(t.kind==='bot')t.when=now()+(2+Math.random()*Math.min(16,(G.dur||20)*.5))*1000}
  snd('q');push();
}
const okGap=(l,y,g)=>(g===0||l[g-1].y<=y)&&(g===l.length||y<=l[g].y);
function check(){
  if(!G.teams.length)return false;const act=G.teams.filter(t=>t.kind!=='net'||t.here);if(!act.length)return false;
  if(G.ph==='ask'&&act.every(t=>t.g!=null)){reveal();return true}
  if(G.ph==='vote'&&!G.vt.win&&act.every(t=>t.v)){tally();return true}
  return false}
function tally(){const n={};G.teams.forEach(t=>{if(t.v)n[t.v]=(n[t.v]||0)+1});const w=shuf(G.vt.o).sort((a,b)=>(n[b]||0)-(n[a]||0))[0];G.vt.win=w;G.topic=w;G.tn=3;clock(0);snd('ok');push()}
function reveal(){
  const l=G.line,y=G.cur.y,good=[];for(let g=0;g<=l.length;g++)if(okGap(l,y,g))good.push(g);
  const lim=(G.dur+G.ext)*1000;
  for(const t of G.teams){
    const d=t.g==null?99:Math.min(...good.map(k=>Math.abs(k-t.g)));t.all++;
    t.add=d===0?100+(G.dur?Math.round(50*clamp(1-t.at/lim,0,1)):0):d===1&&l.length>=4?40:0;
    if(t.x2&&t.g!=null&&t.j2>0){t.j2--;t.add*=2}else t.x2=0;if(t.h&&t.jh>0)t.jh--;
    t.hit=d===0;t.pts+=t.add;if(!d)t.ok++;t.tm+=t.at??lim;
  }
  const hit=G.teams.find(t=>t.hit);G.ci=hit?hit.g:good[0];l.splice(G.ci,0,G.cur);G.ph='reveal';clock(0);
  snd(G.party?'ok':hit?'ok':'no');push();
}
const order=a=>[...a].sort((x,y)=>y.pts-x.pts||y.ok-x.ok||x.tm-y.tm);
const secret=()=>G.party&&G.pub<100&&G.q>G.N*G.pub/100&&G.ph!=='end';
function pub(){const c=G.cur&&{...G.cur};if(c){c.z=pack({y:c.y,u:c.u,n:c.n,x:c.x});delete c.x;if(G.ph==='ask'){delete c.y;delete c.n;delete c.u}}
  return{v:G.v,ph:G.ph,q:G.q,lv:G.li+1,nl:G.levels.length,tot:G.tot||10,party:G.party,line:G.line.map(({x,...e})=>e),cur:c,ci:G.ci??null,dur:G.dur?G.dur+(G.ext||0):0,el:gone()/1000||0,pz:!!G.pz,rec:!!G.rec,sec:!!secret(),vt:G.ph==='vote'?{o:G.vt.o,win:G.vt.win}:null,topic:G.tn>=0&&G.topic||'',set:{title:ST.title,bg:ST.bg,bga:ST.bga,ic:ST.ic,ica:ST.ica},
    teams:order(G.teams).map(t=>({id:t.id,n:t.n,c:t.c,k:t.kind,pts:t.pts,ok:t.ok,all:t.all,add:t.add||0,hit:!!t.hit,done:G.ph==='vote'?!!t.v:t.g!=null,g:G.ph==='reveal'?t.g:null,m:t.kind==='net'&&!t.here?0:t.m||0,j2:t.j2,jh:t.jh,x2:G.ph==='reveal'?t.x2||0:0,vv:t.v||''}))}}
let sending=0,queued=null;
async function sync(p){if(!db||!canEdit||!G?.party)return;queued=JSON.parse(JSON.stringify(p));if(sending)return;sending=1;while(queued){const d=queued;queued=null;try{await db.doc('live/state').set(d)}catch(e){console.log('live',e?.code)}}sending=0}
function push(){P=pub();P.got=now();render();sync(P);if(G.party)ls.set('pooleli',G.ph==='lobby'||G.ph==='end'?null:{...G,ts:now()})}
const vana=()=>{const o=ls.get('pooleli');return o&&o.teams?.length&&now()-o.ts<216e5?o:null};
function resume(){const o=vana();if(!o)return;G=o;for(const t of G.teams)if(t.kind==='net')t.here=0;if(G.ph==='vote'&&G.vt.win)G.vt.win='';clock(0);sel=null;U={};view='play';room?.presence({host:G.v,tm:null,a:null,pult:null});push();readPeers()}
function nextStep(){if(!G)return;if(G.ph==='reveal')nextQ();else if(G.ph==='vote'){if(!G.vt.win)tally()}else if(G.ph==='level'){G.li++;startLevel()}else if(G.ph==='end')quit();else if(G.ph==='lobby'&&G.teams.length)startLevel()}
function quit(){if(G?.party){ls.set('pooleli',null);room?.presence({host:null});if(db&&canEdit)db.doc('live/state').delete().catch(()=>{})}if(view==='phone')ls.set('mina',null);if(view==='phone'||view==='pult')room?.presence({tm:null,a:null,w:null,pult:null});G=P=mine=null;sel=null;U={};view='menu';applySet();render()}
function command(k){if(!G)return;if(k==='next')nextStep();else if(k==='stop'&&G.ph==='ask')reveal();else if(k==='pause'){if(G.pz){G.pz=false;G.t0=now()}else{G.used=gone();G.pz=true}push()}else if(k==='plus'&&G.dur){G.ext+=30;push()}else if(k==='quit')quit()}
const pultOn=()=>!!(G&&room?.peers().some(p=>p.presence?.pult===G.v));
let lastS=0;
setInterval(()=>{
  if(!P)return;
  if(G&&!G.pz){let ch=0;
    if(G.ph==='ask'){for(const t of G.teams)if(t.kind==='bot'&&t.g==null&&now()>t.when){const n=G.line.length+1,good=[...Array(n).keys()].filter(g=>okGap(G.line,G.cur.y,g));t.g=Math.random()<.58?good[0]:Math.random()*n|0;t.at=gone();t.x2=t.j2>0&&Math.random()<.12?1:0;ch=1}
      if(ch){snd('pin');if(!check())push()}
      if(G&&G.ph==='ask'&&G.dur&&gone()>(G.dur+G.ext)*1000)reveal()}
    else if(G.ph==='vote'){if(G.vt.win){if(gone()>2600)nextQ(true)}else{for(const t of G.teams)if(t.kind==='bot'&&!t.v&&now()>t.when){t.v=G.vt.o[Math.random()*G.vt.o.length|0];ch=1}if(ch&&!check())push();if(G.ph==='vote'&&!G.vt.win&&G.party&&gone()>20000)tally()}}
    else if(G.party&&ST.auto&&!pultOn()&&(G.ph==='reveal'&&gone()>14000||G.ph==='level'&&gone()>12000))nextStep();
  }
  drawTime();
},200);
const leftS=()=>!P||P.ph!=='ask'||!P.dur?null:Math.max(0,Math.ceil(G?G.dur+G.ext-gone()/1000:P.dur-P.el-(P.pz?0:(now()-P.got)/1000)));
function drawTime(){const s=leftS(),t=s==null?'':P.pz?'Paus':s+' s';for(const el of $$('#time,#ptime')){if(el.textContent!==t)el.textContent=t;el.classList.toggle('low',s!=null&&s<=5&&!P.pz)}
  if(G&&s!=null&&s<=5&&s!==lastS&&!P.pz&&s>0)snd('tik');lastS=s}

/* ---------- telefonid ---------- */
function readPeers(){
  if(!room||!G?.party)return;let ch=0;const by=new Map();
  for(const p of room.peers()){if(p.kind!=='viewer')continue;const m=p.presence?.tm;if(!m||typeof m.id!=='string'||typeof m.n!=='string'||m.v!==G.v)continue;(by.get(m.id)||by.set(m.id,[]).get(m.id)).push(p)}
  for(const [id,mem] of by){let t=G.teams.find(t=>t.id===id);const m=mem[0].presence.tm;
    if(!t){if(G.teams.length>=30)continue;t=team(id,m.n.slice(0,18)||'Tiim',Math.abs(m.c|0)%12,'net');t.m=0;G.teams.push(t);ch=1}
    if(t.kind!=='net')continue;
    if(t.m!==mem.length||!t.here){t.m=mem.length;t.here=1;ch=1}
    if(G.ph==='ask'){const a=mem.map(p=>p.presence.a).filter(a=>a&&a.q===G.q&&a.v===G.v&&Number.isInteger(a.g)&&a.g>=0&&a.g<=G.line.length);
      if(a.length===mem.length){const n={};a.forEach(x=>n[x.g]=(n[x.g]||0)+1);const g=+Object.keys(n).sort((x,y)=>n[y]-n[x])[0];t.x2=a.some(x=>x.x2)?1:0;t.h=a.some(x=>x.h)?1:0;if(t.g!==g){if(t.g==null){t.at=gone();snd('pin')}t.g=g;ch=1}}
      else if(t.g!=null&&!a.length){t.g=null;ch=1}}
    if(G.ph==='vote'&&!G.vt.win){const a=mem.map(p=>p.presence.w).filter(w=>w&&w.v===G.v&&w.n===G.line.length&&w.l===G.li+1&&G.vt.o.includes(w.c)).map(w=>w.c);if(a.length){const n={};a.forEach(x=>n[x]=(n[x]||0)+1);const c=Object.keys(n).sort((x,y)=>n[y]-n[x])[0];if(t.v!==c){t.v=c;ch=1}}}
  }
  for(const t of G.teams)if(t.kind==='net'&&!by.has(t.id)&&t.here){t.here=0;ch=1}
  if(!check()&&ch)push();
}
let LIVE=null;
const liveOn=()=>LIVE&&room&&room.peers().some(p=>p.presence?.host===LIVE.v);
function onLive(d){LIVE=d||null;if(view!=='phone'&&view!=='pult')return;if(!d){P=null;mine=null;U={};applySet();render();return}taasta();const q=P?.q,v=P?.v;P={...d,got:now()};if(v&&v!==d.v){mine=null;if(view==='pult')room?.presence({pult:d.v})}if(q!==d.q){sel=null;U={}}if(view==='phone'&&d.set)applySet({...ST,...cleanSet({...ST,...d.set})});render()}
function taasta(){if(view!=='phone'||mine||!liveOn())return;const m=ls.get('mina');if(!m||m.v!==LIVE.v||!LIVE.teams.some(t=>t.id===m.id))return;
  mine=m;const a=m.aq===LIVE.q&&LIVE.ph==='ask'?{v:LIVE.v,q:LIVE.q,g:m.g,x2:m.x2||0,h:m.h||0}:null;if(!a)mine.aq=0;room.presence({tm:{id:m.id,n:m.n,c:m.c,v:m.v},a,host:null,pult:null});P={...LIVE,got:now()}}
function joinTeam(id,n,c){mine={id,n,c,v:LIVE.v};ls.set('mina',mine);ls.set('tiim',{n,c});room.presence({tm:mine,host:null,pult:null});P={...LIVE,got:now()};render()}

/* ---------- ekraan ---------- */
const turn=()=>!P||P.ph!=='ask'||P.pz&&view==='phone'?null:view==='phone'?(mine&&mine.aq!==P.q?mine:null):G?.teams.find(t=>(t.kind==='solo'||t.kind==='local')&&t.g==null)||null;
const stat=t=>P?.teams.find(x=>x.id===t.id)||t;
function commit(g){const t=turn();if(!t||g==null)return;const r=$('.q')?.getBoundingClientRect(),s=strip.getBoundingClientRect();L.from0=r?{x:r.left-s.left,y:Math.min(r.top-s.top,s.height),w:Math.min(r.width,200)}:null;const u=U;L.dim=null;
  if(view==='phone'){mine.aq=P.q;mine.g=g;ls.set('mina',{...mine,x2:u.x2?1:0,h:u.h?1:0});sel=null;room.presence({a:{v:P.v,q:P.q,g,x2:u.x2?1:0,h:u.h?1:0}});render()}
  else{t.g=g;t.at=gone();t.x2=u.x2?1:0;t.h=u.h?1:0;sel=null;U={};if(G.party)snd('pin');if(!check())push()}}
function vote(c){if(P?.ph!=='vote'||P.vt.win)return;if(view==='phone'){if(!mine)return;mine.w=P.v+P.lv+P.line.length+c;room.presence({w:{v:P.v,n:P.line.length,l:P.lv,c}});render();return}
  const t=G?.teams.find(t=>(t.kind==='solo'||t.kind==='local')&&!t.v);if(!t)return;t.v=c;if(!check())push()}
const say=h=>{const s=$('#say');if(s.dataset.h!==h){s.dataset.h=h;s.innerHTML=h}s.hidden=!h};
let rkey='',rt=0;
function render(){
  const e=view==='edit',pu=view==='pult';$('#play').hidden=e||pu;$('#edit').hidden=!e;$('#pult').hidden=!pu;
  $('#nPlay').setAttribute('aria-current',!e);$('#nEdit').setAttribute('aria-current',e);$('#nEdit').hidden=view==='phone'||pu;
  if(e){drawEdit();return}if(pu){drawPult();return}
  const ph=P?.ph,t=turn(),live=P&&ph!=='lobby'&&(view!=='phone'||mine),two=live&&P.party&&view!=='phone'&&ph!=='end';
  $('#play').classList.toggle('tv',!!(P?.party&&view!=='phone'));$('#play').classList.toggle('lopp',!!(P?.party&&view!=='phone'&&(ph==='end'||ph==='lobby')));
  $('#top').hidden=!live;
  if(live){$('#lvl').textContent=`Voor ${P.lv}${P.nl>1?' / '+P.nl:''}${P.topic&&TOP[P.topic]&&ph!=='vote'?' · '+TOP[P.topic][0]:''}`;const pk=P.tot+':'+P.line.length;if($('#pips').dataset.k!==pk){$('#pips').dataset.k=pk;$('#pips').innerHTML=Array.from({length:P.tot},(_,i)=>`<i class="${i<P.line.length?'on':''}"></i>`).join('')}drawTime()}
  $('#ctl').hidden=!t;$('#cOk').disabled=sel==null;drawJk(t);
  $('#low').classList.toggle('two',!!two);$('#teams').hidden=!two;if(two)drawTeams();
  const mole=$('#mole');
  if(!live){clearTimeout(rt);rkey='';L.good=L.hide=L.dim=null;L.marks=[];L.items=MENU;lay()}
  else if(ph==='ask'){rkey='';clearTimeout(rt);L.good=L.hide=null;L.marks=[];L.items=P.line;L.dim=U.side||null;mole.classList.remove('sad','yay');lay(sel!=null?{gap:sel}:{});slot.textContent='Aseta siia';slot.classList.toggle('go',sel!=null)}
  else if(ph==='reveal'){
    const k=P.v+P.q;if(rkey!==k){rkey=k;L.dim=null;const me=view==='phone'?(mine.aq===P.q?mine.g:null):P.party?null:P.teams[0].g,o=P.line.filter(e=>e.i!==P.cur.i);
      const fin=()=>{L.items=P.line;L.hide=null;L.good=P.cur.i;L.marks=P.party&&view!=='phone'?P.teams.filter(x=>x.g!=null):[];lay({focus:P.ci})};
      L.from=L.from0;L.from0=null;sel=null;clearTimeout(rt);
      if(me!=null&&!okGap(o,P.cur.y,me)){o.splice(me,0,P.cur);L.items=o;L.hide=P.cur.i;L.good=null;L.marks=[];lay({focus:me});rt=setTimeout(fin,1300);mole.classList.add('sad')}
      else{fin();if(me!=null||two){mole.classList.remove('yay');void mole.getBoundingClientRect();mole.classList.add('yay')}}
    }
  }else{rkey='';L.items=P.line;L.good=L.hide=L.dim=null;L.marks=[];mole.classList.remove('sad');lay()}
  drawHand(ph,t,live);
}
function drawJk(t){const b=$('#jk');if(!t){b.hidden=true;b.innerHTML='';b.dataset.k='';return}const s=stat(t),k=[s.j2,s.jh,U.x2,U.h,P.q,t.id].join();b.hidden=!s.j2&&!s.jh&&!U.x2&&!U.h;if(b.dataset.k===k)return;b.dataset.k=k;
  b.innerHTML=(s.j2||U.x2?`<button id="j2" aria-pressed="${!!U.x2}">Topeltpunktid · ${s.j2}</button>`:'')+(s.jh||U.h?`<button id="jh" aria-pressed="${!!U.h}" ${U.h?'disabled':''}>${U.h?'Vihje kasutatud':'Vihje · '+s.jh}</button>`:'');
  $('#j2')?.addEventListener('click',()=>{U.x2=!U.x2;render()});$('#jh')?.addEventListener('click',()=>{if(!U.h)hint()})}
function hint(){const y=unpack(P.cur.z).y,it=P.line[Math.random()*P.line.length|0];sel=null;snd('pin');U.h=1;const d=y<it.y?-1:1;U.side={k:L.items.findIndex(e=>e.i===it.i),d};U.txt=`Vihje: see juhtus <b>${y===it.y?'samal aastal':d<0?'enne':'pärast'}</b> ${y===it.y?'kui':'seda'}: ${esc(it.t)} (${esc(fy(it))}).`;if(y===it.y)U.side=null;render()}
/* PIN-i küsitakse ainult seal, kus mängu muudetakse või juhitakse */
function vajaPin(f){if(canEdit)return f();pinThen=f;view='menu';hkey='';render()}
const appK=()=>matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches||navigator.standalone?'':appP?'nupp':/iPhone|iPad/.test(navigator.userAgent)?'ios':'';
function setHand(key,html,wire){if(hkey===key)return;hkey=key;$('#hand').innerHTML=html;wire?.()}
let lastOn=null;const back='<button class="b t" type="button" id="jB">Tagasi</button>';
function drawHand(ph,t,live){
  if(view==='menu'&&pinThen){
    say('See osa on saatejuhile. Mängijatel PIN-i vaja ei ole.');
    setHand('pin','<form class="card pan" id="pF"><h2>Sisesta PIN</h2><p>Sama PIN, mis mälumängus.</p><label for="pin">PIN<input id="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="12" required></label><p id="pE" class="msg v" role="status" style="margin:10px 0 0"></p><div class="row" style="margin-top:12px"><button class="b">Ava</button><button class="b t" type="button" id="jB">Tagasi</button></div></form>',()=>{
      $('#pin').focus();$('#jB').onclick=()=>{pinThen=null;view=G?'play':'menu';hkey='';render()};
      $('#pF').onsubmit=async e=>{e.preventDefault();if(await YH.pin($('#pin').value)){canEdit=true;const f=pinThen;pinThen=null;hkey='';f()}else{$('#pE').textContent='Vale PIN. Proovi uuesti.';$('#pin').value='';$('#pin').focus()}}});return}
  if(view==='menu'){
    const m=minuVoorud(),n=EVS.size;if(deck==='m'&&!m.length&&loaded)deck='n';const lv=!!liveOn(),ap=appK();
    say(ST.sub?esc(ST.sub):'Tere! Riputame sündmused õigesse järjekorda. Vasakul on vanem, paremal uuem.');
    setHand(['menu',deck,m.length,n,!!room,loaded,lv,ap].join(),`<div class="card pan"><h2>Kes mängib?</h2><div class="seg" role="group" aria-label="Sündmused"><button id="dN" aria-pressed="${deck==='n'}">Näidissündmused</button><button id="dM" aria-pressed="${deck==='m'}" ${m.length?'':'disabled'}>Sinu sündmused (${n})</button></div>${m.length?'':'<p>Oma mängu jaoks lisa redaktoris ühte vooru vähemalt kolm sündmust.</p>'}
      <div class="st">${vana()?`<button class="b" id="mRe">Jätka pooleli mängu (${vana().teams.length} tiimi)</button>`:''}<button class="b" id="mSolo">Mängin üksi</button><button class="b" id="mTv">Seltskond: see ekraan on teler</button><button class="b w" id="mPh">Liitu telefoniga</button><button class="b w" id="mPu">Ava saatejuhi pult</button></div>${ap==='nupp'?'<div id="app"><button class="b t" id="mApp">Lisa mäng avakuvale</button></div>':ap==='ios'?'<div id="app"><p>Avakuvale lisamiseks vajuta Safaris jagamise nuppu ja vali „Lisa avakuvale“.</p></div>':''}</div>`,()=>{
      $('#dN').onclick=()=>{deck='n';ls.set('deck',deck);render()};$('#dM').onclick=()=>{deck='m';ls.set('deck',deck);render()};
      $('#mRe')?.addEventListener('click',()=>vajaPin(resume));$('#mApp')?.addEventListener('click',async()=>{const p=appP;appP=null;if(!p)return;p.prompt();await p.userChoice.catch(()=>{});hkey='';render()});$('#mSolo').onclick=()=>newGame(false);$('#mTv').onclick=()=>vajaPin(()=>newGame(true));$('#mPh').onclick=()=>goPhone('phone');$('#mPu').onclick=()=>vajaPin(()=>goPhone('pult'))});return}
  if(view==='phone'&&!mine){
    const ok=liveOn();say(ok?'Mäng ootab sind. Vali tiim või tee uus.':'Kõigepealt pane teleris mäng käima.');
    const me=ls.get('tiim')||{},ts=ok?LIVE.teams.filter(x=>x.k==='net'&&x.m):[];
    setHand('join'+!!ok+ts.map(x=>x.id).join()+!!room,ok?`<div class="card pan"><h2>Liitu mänguga</h2>${ts.length?`<p>Tiimid, kellega saad liituda:</p><div class="row" style="margin-bottom:16px">${ts.map(x=>`<button class="b" data-j="${esc(x.id)}" style="background:${col(x.c)};color:${on(x.c|0)};box-shadow:none">${esc(x.n)}</button>`).join('')}</div>`:''}<form id="jF"><label for="jN">Uue tiimi nimi<input id="jN" maxlength="18" required value="${esc(me.n||'')}"></label><div class="row" style="margin-top:12px"><button class="b">Tee uus tiim</button>${back}</div></form></div>`
      :`<div class="card pan"><h2>${room?'Teler on veel kinni':'Ühendun…'}</h2><p>${room?'Ava sama mäng suurel ekraanil ja vajuta seal „Seltskond“. See leht läheb siis ise edasi.':'Liitumiseks on vaja internetti. See leht läheb ise edasi, kui ühendus on olemas.'}</p>${back}</div>`,()=>{
      $('#jB').onclick=quit;$$('[data-j]').forEach(b=>b.onclick=()=>{const x=LIVE.teams.find(x=>x.id===b.dataset.j);if(x)joinTeam(x.id,x.n,x.c)});
      const f=$('#jF');if(f)f.onsubmit=e=>{e.preventDefault();const n=$('#jN').value.trim();if(n&&LIVE)joinTeam('t'+rid(),n,LIVE.teams.length)}});return}
  if(view==='phone'&&!liveOn()){say('Teleriga kadus ühendus. Punktid on alles, ootan telerit.');setHand('kadus','<div class="card pan"><h2>Ootan telerit</h2><p>Mäng jätkub siin ise, kui teler on tagasi.</p><button class="b w" id="jB">Lahku</button></div>',()=>$('#jB').onclick=quit);return}
  if(ph==='lobby'){
    if(view==='phone'){say('Oled sees! Vaata telerit.');setHand('lob',`<div class="card pan"><h2>${esc(mine.n)}</h2><p>Mäng algab kohe, kui kõik on kohal. Sul on jokkereid: ${stat(mine).j2??ST.j2} topeltpunktide ja ${stat(mine).jh??ST.jh} vihje oma.</p><button class="b w" id="jB">Lahku</button></div>`,()=>$('#jB').onclick=quit);return}
    say(room?'Skänni telefoniga ruutkoodi. Või lisa tiimid siin.':'Internetti veel ei ole, seega telefonid ei liitu. Võid lisada tiimid siin ja vastata kordamööda.');
    const ts=G.teams,keep=$('#aN')?.value||'',foc=document.activeElement?.id==='aN';
    setHand('lobby'+ts.map(x=>x.id+x.m+x.here).join()+!!room,`<div class="card pan lob"><div>${room&&/^http/.test(LINK)?`<div class="qr"><div id="qr"></div><p style="margin:0">Suuna telefoni kaamera siia. Mäng avaneb kohe ja küsib tiimi nime.</p></div>`:''}<form id="aF"><label for="aN">Tiim, kes vastab siin ekraanil<input id="aN" maxlength="18" placeholder="Tiimi nimi"></label><div class="row" style="margin:10px 0 16px"><button class="b w">Lisa tiim</button><button class="b w" type="button" id="aB">Lisa 6 proovitiimi</button></div></form></div>
      <div><h2>Tiimid: ${ts.length}</h2>${ts.length?`<div class="row" style="margin-bottom:18px">${ts.map(x=>`<button class="b" data-x="${esc(x.id)}" ${x.kind==='net'?'':`aria-label="Eemalda ${esc(x.n)}"`} style="background:${col(x.c)};color:${on(x.c)};box-shadow:none;min-height:44px;opacity:${x.here?1:.5}">${esc(x.n)}${x.m>1?' · '+x.m:''}${x.kind==='net'?'':' ×'}</button>`).join('')}</div>`:'<p>Siia ilmuvad kõik, kes liituvad.</p>'}
      <div class="row"><button class="b" id="aGo" ${ts.length?'':'disabled'}>Alusta mängu</button><button class="b w" id="aFs">Täisekraan</button>${back}</div></div></div>`,()=>{
      const q=$('#qr');if(q&&window.QRCode)new QRCode(q,{text:LINK+'#liitu',width:320,height:320,correctLevel:QRCode.CorrectLevel.M});
      const add=(n,kind)=>G.teams.push(team(kind[0]+rid(),n,G.teams.length%12,kind));
      $('#aN').value=keep;if(foc)$('#aN').focus();
      $('#aF').onsubmit=e=>{e.preventDefault();const n=$('#aN').value.trim();if(n&&G.teams.length<30){$('#aN').value='';$('#aN').focus();add(n,'local');push()}};
      $('#aB').onclick=()=>{['Rebased','Kotkad','Hundid','Mesilased','Karud','Siilid'].forEach(n=>{if(!G.teams.some(t=>t.n==='Proov: '+n))add('Proov: '+n,'bot')});push()};
      $$('[data-x]').forEach(b=>b.onclick=()=>{const x=G.teams.find(t=>t.id===b.dataset.x);if(x&&x.kind!=='net'){G.teams=G.teams.filter(t=>t!==x);push()}});
      $('#aGo').onclick=startLevel;$('#jB').onclick=quit;$('#aFs').onclick=()=>tais(true)});return}
  if(ph==='vote'){
    const w=P.vt.win,cnt={};P.teams.forEach(x=>{if(x.vv)cnt[x.vv]=(cnt[x.vv]||0)+1});const my=view==='phone'?P.vt.o.find(c=>mine.w===P.v+P.lv+P.line.length+c):null,lt=G?.party&&G.teams.find(t=>t.kind==='local'&&!t.v),solo=!P.party;
    say(w?`Järgmised kolm: <b class="r">${TOP[w][0]}</b>`:solo?'Vali ise teema järgmisele kolmele pildile.':view==='phone'?(my?'Hääl on kirjas. Võid veel ümber mõelda.':'Vali teema! Kõige rohkem hääli saanud teema võidab.'):lt?`Hääletab <b>${esc(lt.n)}</b>`:`Hääletage telefonis! Hääletas ${P.teams.filter(x=>x.vv).length} / ${P.teams.length}.`);
    setHand(['vote',P.v,P.lv,P.line.length,w,my,solo?'':JSON.stringify(cnt)].join(),`<div class="card pan"><h2>${w?'Teema on valitud':'Mis teema tuleb järgmisena?'}</h2><div class="vt">${P.vt.o.map(c=>`<button data-c="${c}" aria-pressed="${my===c}" class="${w?(w===c?'win':'lose'):''}">${media({p:TOP[c][1]},1)}<span>${TOP[c][0]}</span>${!solo&&(view!=='phone'||w)?`<b>${cnt[c]||0}</b>`:''}</button>`).join('')}</div></div>`,()=>$$('.vt button').forEach(b=>b.onclick=()=>vote(b.dataset.c)));return}
  if(ph==='ask'){
    const local=G&&G.party&&t,done=P.teams.filter(x=>x.done).length;
    say(P.pz&&view==='phone'?'Saatejuht pani aja seisma.':U.txt&&t&&sel==null?U.txt:view==='phone'?(t?(sel!=null?'Kas siia? Vajuta „Aseta siia“.':'Lohista pilt nöörile või vajuta kohta nööril.'):'Vastus on kirjas. Vaata telerit!'):!P.party?(sel!=null?'Kas siia? Vajuta „Aseta siia“.':P.q===1?'Lohista pilt nöörile või vajuta kohta nööril.':'Kas see oli enne või pärast?'):local?`Nüüd vastab <b>${esc(t.n)}</b>. Teised ei piilu!`:`Vastake telefonis! Vastas ${done} / ${P.teams.length}.`);
    setHand('q'+P.v+P.q+!!t+(local?t.id:'')+(view==='phone'&&P.pz),`<div class="card q${t?'':' still'}">${media(P.cur,1)}<h2>${esc(P.cur.t)}</h2></div>`,()=>{if(view==='phone'&&!t&&!P.pz){$('#hand').insertAdjacentHTML('beforeend','<p style="text-align:center;margin-top:12px"><button class="b w" id="re">Muudan vastust</button></p>');$('#re').onclick=()=>{mine.aq=0;U={};room.presence({a:null});render()}}});return}
  if(ph==='reveal'){
    const id=view==='phone'?mine.id:'me',r=P.teams.find(x=>x.id===id),c=P.cur,hits=P.teams.filter(x=>x.hit).length,x2=r?.x2&&r.add?' Joker tegi punktid topelt!':'';
    say(r?(r.hit?`<b class="r">Õige!</b> +${r.add} punkti.${x2}`:r.add?`<b class="v">Peaaegu.</b> +${r.add} punkti, vaid ühe koha võrra mööda.${x2}`:`<b class="v">Vale koht.</b> Vaata nöörilt, kuhu see kuulus.`):`Õigesti vastas <b>${hits} / ${P.teams.length}</b>`);
    setHand('r'+P.v+P.q,`<div class="card q still">${media(c,1)}<h2 style="padding-bottom:2px">${esc(fy(c))}</h2><p style="text-align:center;font-weight:800;padding:0 10px">${esc(c.t)}</p><p style="text-align:center;padding:4px 14px 14px">${esc(c.n)}</p></div>${G?'<p style="text-align:center;margin-top:14px"><button class="b" id="nx">Edasi</button></p>':`<p style="text-align:center;font-weight:800;margin-top:12px;color:var(--head)">${P.sec?'Edetabel on lõpuni salajane':`${P.teams.findIndex(x=>x.id===id)+1}. koht, ${r?.pts??0} punkti`}</p>`}`,()=>{const n=$('#nx');if(n){n.onclick=nextStep;n.focus({preventScroll:true})}});return}
  const end=ph==='end',ts=P.teams,r=ts.find(x=>x.id===(view==='phone'?mine.id:'me'));
  say(end?(P.party&&ts[0]?`Võitis <b>${esc(ts[0].n)}</b>. Palju õnne!`:'Kõik pildid on nööril. Tubli töö!'):'Nöör sai täis! Punktid jäävad alles, uues voorus on aastad lähemal.');
  setHand(ph+P.v+P.lv,`<div class="card pan"><h2>${end?'Mäng läbi':`Voor ${P.lv} läbi`}</h2>${P.party&&end?`<ol class="fin">${ts.map((x,i)=>`<li style="animation-delay:${view==='phone'?0:(ts.length-1-i)*.9+.3}s"><b>${i+1}.</b><span>${esc(x.n)}</span><b>${x.pts}</b></li>`).join('')}</ol>`:''}${r?`<p><b>${view==='phone'&&!P.sec?ts.indexOf(r)+1+'. koht, ':''}${P.sec?'':r.pts+' punkti.'}</b> Õigeid ${r.ok} / ${r.all}.${P.rec&&!P.party?' See on sinu uus rekord.':''}</p>`:''}${G?`<div class="row"><button class="b" id="nx">${end?'Uuesti algusesse':`Voor ${P.lv+1}`}</button>${end?'':'<button class="b t" id="qx">Lõpeta</button>'}</div>`:'<p>Järgmine samm tuleb telerist.</p>'}</div>`,()=>{const n=$('#nx');if(n)n.onclick=nextStep;const x=$('#qx');if(x)x.onclick=quit});
}
function drawTeams(){
  const box=$('#rows'),em=parseFloat(getComputedStyle(box).fontSize),n=P.teams.length,cols=n>10?2:1,per=Math.ceil(n/cols),av=innerWidth<900?999:$('#play').getBoundingClientRect().bottom-box.getBoundingClientRect().top-34,h=clamp(av/per,1.9*em,2.7*em),sec=P.sec,ts=sec?[...P.teams].sort((a,b)=>a.n.localeCompare(b.n,'et')):P.teams,mx=Math.max(1,...ts.map(t=>t.pts));box.style.height=per*h+'px';box.classList.toggle('c2',cols>1);
  $('#teams h2').textContent=sec?'Punktid on nüüd salajased':'Edetabel';
  for(const d of [...box.children])if(!ts.some(t=>t.id===d.dataset.id))d.remove();
  ts.forEach((t,i)=>{let d=[...box.children].find(d=>d.dataset.id===t.id);if(!d){d=document.createElement('div');d.className='tm';d.dataset.id=t.id;d.innerHTML=`<b class="rk y"></b><span class="dot" style="background:${col(t.c)};color:${on(t.c|0)}"><b>${esc(ini(t.n))}</b></span><div class="nm"><u style="background:${col(t.c)};width:0"></u><span>${esc(t.n)}</span></div><div class="pt"></div>`;box.append(d)}
    d.style.height=h+'px';d.style.transform=`translate(${i>=per?'calc(100% + 1.2em)':'0px'},${(i%per)*h}px)`;d.firstChild.textContent=sec?'':i+1;d.querySelector('u').style.width=sec?0:t.pts/mx*100+'%';
    d.lastChild.innerHTML=(P.ph==='ask'||P.ph==='vote'?(t.done?`<small>${P.ph==='vote'?'hääletas':'vastas'}</small>`:''):P.ph==='reveal'&&t.add?`<small>${t.x2?'joker ':''}+${t.add}</small>`:'')+(sec?'':t.pts)});
}

/* ---------- saatejuhi pult ---------- */
function goPhone(v){view=v;hkey='';P=LIVE?{...LIVE,got:now()}:null;taasta();if(v==='pult'){room?.presence({pult:LIVE?.v||'x',host:null,tm:null});}render()}
let pk='';
function drawPult(){
  const box=$('#pult>div'),ok=liveOn()&&P,ph=ok?P.ph:'';
  if(!ok){const k='off'+!!room;if(pk!==k){pk=k;box.innerHTML=`<div class="box"><h2 style="margin-bottom:8px">Saatejuhi pult</h2><p style="margin-bottom:14px">${room?'Ava teleris sama mäng ja vajuta seal „Seltskond“. Pult leiab mängu ise üles.':'Puldi jaoks on vaja internetti. See leht läheb ise edasi, kui ühendus on olemas.'}</p><button class="b w" id="pB">Tagasi</button></div>`;$('#pB').onclick=quit}return}
  if(!room.peers().some(p=>p.sameTab&&p.presence?.pult===P.v))room.presence({pult:P.v});
  const c=P.cur,d=c&&(ph==='ask'||ph==='reveal')?unpack(c.z):null,ts=P.teams;
  const facts=d?(d.x?d.x.split('\n').map(s=>s.trim()).filter(Boolean):null):null,l=ph==='ask'?P.line:P.line.filter(e=>!c||e.i!==c.i);let g=0;if(d)while(g<l.length&&l[g].y<=d.y)g++;
  const wh=d?(g===0?`Enne: ${fy(l[0])}`:g===l.length?`Pärast: ${fy(l[g-1])}`:`Vahele: ${fy(l[g-1])} ja ${fy(l[g])}`):'';
  const NM={lobby:'Tiimid kogunevad',ask:'Tiimid vastavad',reveal:'Vastus on teleris',vote:'Teemahääletus',level:`Voor ${P.lv} läbi`,end:'Mäng läbi'};
  const k=JSON.stringify([ph,P.q,P.pz,P.dur,facts,ts.map(t=>[t.n,t.done,t.pts,t.add,t.m]),P.vt]);if(pk===k)return;pk=k;
  box.innerHTML=`<div class="hd"><span>${NM[ph]} · ${P.line.length} / ${P.tot}</span><span class="y" id="ptime"></span></div>
   ${d?`<section class="box an"><small>${ph==='ask'?'Õige vastus, näed ainult sina':'Õige vastus'}</small><h2>${esc(fy(d))}</h2><p><b>${esc(c.t)}</b><br>${esc(wh)}</p>${facts?.length?`<ul>${facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:`<ul><li>${esc(d.n)}</li></ul>`}<a href="${wiki(c.t)}" target="_blank" rel="noopener">Otsi Vikipeediast lisa</a></section>`:''}
   ${ph==='vote'?`<section class="box"><p>${P.vt.win?`Võitis <b>${TOP[P.vt.win][0]}</b>.`:'Tiimid valivad telefonis teemat. Võitja selgub ise.'}</p></section>`:''}
   <section class="box"><div class="tl">${ts.length?ts.map((t,i)=>`<span class="${ph==='reveal'?(t.hit?'k':'n'):(ph==='ask'||ph==='vote')&&t.done?'k':''}">${ph==='ask'||ph==='vote'||ph==='lobby'?'':i+1+'. '}${esc(t.n)}${ph==='ask'||ph==='vote'?(t.done?' vastas':''):ph==='lobby'?'':' '+t.pts}${ph==='reveal'&&t.add?` (+${t.add})`:''}</span>`).join(''):'Ootan tiime.'}</div></section>
   ${ph==='ask'?`<div class="r2"><button class="b w" data-k="pause">${P.pz?'Aeg jookseb edasi':'Aeg seisma'}</button><button class="b w" data-k="plus" ${P.dur?'':'disabled'}>+30 sekundit</button></div><button class="b" data-k="stop">Näita vastust</button>`:''}
   ${ph==='lobby'||ph==='reveal'||ph==='level'||ph==='end'||ph==='vote'&&!P.vt.win?`<button class="b" data-k="next" ${ph==='lobby'&&!ts.length?'disabled':''}>${{lobby:'Alusta mängu',reveal:'Järgmine',level:'Järgmine voor',end:'Lõpeta mäng',vote:'Lõpeta hääletus'}[ph]}</button>`:''}
   <button class="b t" id="pB">Sulge pult</button>`;
  $$('#pult [data-k]').forEach(b=>b.onclick=()=>room.emit('cmd',{v:P.v,k:b.dataset.k,ph:P.ph,q:P.q}).catch(()=>{}));$('#pB').onclick=quit;drawTime();
}

/* ---------- lohistamine nöörile ---------- */
let D=null;
$('#hand').addEventListener('pointerdown',e=>{const c=e.target.closest('.q');if(!c||!turn()||e.button)return;D={c,x:e.clientX,y:e.clientY,on:false,id:e.pointerId};c.setPointerCapture(e.pointerId)});
$('#hand').addEventListener('pointermove',e=>{
  if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;
  if(!D.on){if(Math.hypot(dx,dy)<7)return;D.on=true;lay();D.base=[...C];const r=D.c.getBoundingClientRect();D.c.style.transformOrigin=`${D.x-r.left}px ${D.y-r.top}px`;D.c.classList.add('drag');$('#play').style.overflow='visible'}
  const s=strip.getBoundingClientRect(),over=e.clientY<s.bottom+26&&e.clientY>s.top-60,g=over?near(e.clientX-s.left,D.base):null;
  D.c.style.transform=`translate(${dx}px,${dy}px) scale(${over?Math.min(.42,150/D.c.offsetWidth):.8})`;
  if(g!==sel){sel=g;slot.textContent='';slot.classList.remove('go');lay(g==null?{}:{gap:g,px:e.clientX-s.left});$('#cOk').disabled=g==null}
});
const drop=e=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;if(!d.on)return;$('#play').style.overflow='';const g=e.type==='pointerup'?sel:null;
  if(g!=null){commit(g);if(d.c.isConnected){d.c.classList.remove('drag');d.c.style.transform=''}}else{d.c.classList.remove('drag');d.c.style.transform='';sel=null;lay();$('#cOk').disabled=true}};
$('#hand').addEventListener('pointerup',drop);$('#hand').addEventListener('pointercancel',drop);
const pickGap=g=>{sel=clamp(g,0,P.line.length);render()};
strip.addEventListener('click',e=>{
  const p=e.target.closest('.ph'),it=p&&L.items.find(x=>x.i===p.dataset.i);
  if(turn()){if(e.target===slot)return commit(sel);pickGap(near(e.clientX-strip.getBoundingClientRect().left));return}
  if(!it||it.i===L.hide)return;lay({focus:L.items.indexOf(it)});say(`<b>${esc(fy(it))}.</b> ${esc(it.t)}. ${esc(it.n)}`);
});
$('#cL').onclick=()=>pickGap(sel==null?0:sel-1);$('#cR').onclick=()=>pickGap(sel==null?P.line.length:sel+1);$('#cOk').onclick=()=>commit(sel);
document.addEventListener('keydown',e=>{if(view==='edit'||!turn()||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowLeft'){e.preventDefault();$('#cL').click()}else if(e.key==='ArrowRight'){e.preventDefault();$('#cR').click()}else if(e.key==='Enter'&&sel!=null&&!e.target.closest('button')){e.preventDefault();commit(sel)}});

/* ---------- redaktor ---------- */
const EVS=new Map();let loaded=false,SUG=[],ed=null,fp='raamat,#8a5a2c',fa=null;
const clean=(id,d)=>{const y=Math.round(+d.y);if(!Number.isFinite(y)||!y||typeof d.t!=='string')return null;const x=Array.isArray(d.x)?d.x.join('\n'):String(d.x||'');return{i:id,y,u:0,t:d.t.slice(0,80),n:String(d.n||'').slice(0,200),x:x.slice(0,480),c:TOP[d.c]?d.c:'M',p:String(d.p||''),a:String(d.a||''),k:String(d.k||''),w:/^https:\/\/([a-z-]+\.)?wikipedia\.org\//.test(d.w||'')?d.w:'',lvl:clamp(Math.round(+d.lvl)||1,1,30)}};
const cnt=l=>[...EVS.values()].filter(e=>e.lvl===l).length,maxL=()=>Math.min(30,Math.max(0,...[...EVS.values()].map(e=>e.lvl))+1);
const eMsg=(t,v)=>{const m=$('#eMsg');m.textContent=t;m.className='msg'+(v?' v':'')};
async function save(e){
  let l=e.lvl||1;const old=EVS.get(e.i);while(old?.lvl!==l&&cnt(l)>=10)l++;e={...e,lvl:l};EVS.set(e.i,e);drawEdit();
  const {i,u,...d}=e;if(!db){eMsg('Muudatus kaob, kui lehe sulged: siin vaates salvestada ei saa.',1);return e}
  try{await db.doc('events/'+i).set({...d,at:e.at||now()});eMsg(`Salvestatud: ${e.t}, voor ${l}.`)}catch(x){if(old)EVS.set(i,old);else EVS.delete(i);drawEdit();eMsg('Salvestamine ei õnnestunud. Proovi uuesti.',1)}
  return e}
async function del(i){const o=EVS.get(i);if(!o)return;EVS.delete(i);drawEdit();if(db)try{await db.doc('events/'+i).delete();if(aid(o.a))assets.kustuta(o.a);eMsg('Kustutatud: '+o.t)}catch{EVS.set(i,o);drawEdit();eMsg('Kustutamine ei õnnestunud.',1)}}
function drawEdit(){
  if(view!=='edit')return;const mx=maxL();
  $('#lvls').innerHTML=Array.from({length:mx},(_,k)=>{const l=k+1,es=[...EVS.values()].filter(e=>e.lvl===l).sort((a,b)=>a.y-b.y);return `<section class="lv" data-lvl="${l}"><header><h3>Voor ${l}</h3><span>${es.length} / 10</span>${es.length>2?`<button class="b" data-try="${l}">Proovi</button>`:''}</header><div class="slots">${es.map(e=>`<button class="ev" data-ev="${esc(e.i)}" title="${esc(e.t)}" aria-label="Muuda: ${esc(e.t)}, ${fmt(e.y)}">${media(e)}<span>${fmt(e.y)}</span></button>`).join('')}${'<div class="sl"></div>'.repeat(Math.max(0,10-es.length))}</div></section>`}).join('');
  const f=$('#fL'),v=+f.value;f.innerHTML=Array.from({length:mx},(_,k)=>`<option value="${k+1}">Voor ${k+1}</option>`).join('');const free=Array.from({length:mx},(_,k)=>k+1).find(l=>cnt(l)<10)||mx;f.value=ed?ed.lvl:v&&v<=mx&&cnt(v)<10?v:free;
}
const seg=(k,vals)=>`<div class="nums${vals[0].length>2?' '+vals[0][2]:''}" data-set="${k}">${vals.map(([v,t])=>`<button aria-pressed="${ST[k]===v}" data-v='${JSON.stringify(v)}'>${t}</button>`).join('')}</div>`;
function drawSets(){
  if(aid(ST.bga)&&!YH.BLOB[ST.bga])YH.pilt(ST.bga).then(u=>{const x=$('[data-taust]');if(u&&x)x.style.backgroundImage=`url(${u})`});
  const box=$('#sets');if(box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'&&document.activeElement.type!=='file')return;const N05=[0,1,2,3,4,5].map(v=>[v,v]),YN=[[true,'Jah','w'],[false,'Ei']];
  box.innerHTML=`<div class="f2" style="grid-template-columns:1fr;margin-top:0"><label for="s_title">Pealkiri<input id="s_title" data-t="title" maxlength="40" value="${esc(ST.title)}"></label><label for="s_sub">Tervitus avalehel<input id="s_sub" data-t="sub" maxlength="80" value="${esc(ST.sub)}"></label></div>
  <p class="lab">Taust</p><div class="thm">${Object.entries(BGS).map(([k,[n,g]])=>`<button data-bgk="${k}" aria-pressed="${ST.bg===k}"><i style="background-image:linear-gradient(${g})"></i><span>${n}</span></button>`).join('')}${aid(ST.bga)?`<button data-bgk="oma" aria-pressed="${ST.bg==='oma'}"><i data-taust style="background-image:url(${YH.BLOB[ST.bga]||''})"></i><span>Oma pilt</span></button>`:''}</div>
  ${assets?'<label for="s_bg" style="margin-bottom:14px">Lae oma taustapilt<input type="file" id="s_bg" accept="image/*"></label>':''}
  <p class="lab">Ikoon</p><div class="ics">${Object.keys(ICO).map(k=>`<button data-ick="${k}" aria-pressed="${ST.ic===k}" aria-label="${ICO[k][0]}" title="${ICO[k][0]}"><i class="ico">${icon(k)}</i></button>`).join('')}${aid(ST.ica)?`<button data-ick="oma" aria-pressed="${ST.ic==='oma'}" aria-label="Oma ikoon"><i class="ico">${icon('oma',ST.ica)}</i></button>`:''}</div>
  ${assets?'<label for="s_ic" style="margin-bottom:14px">Lae oma ikoon<input type="file" id="s_ic" accept="image/*"></label>':''}
  <p class="lab">Vastamise aeg seltskonnas</p>${seg('time',[[30,'30 s','w'],[45,'45 s'],[60,'1 min'],[90,'1,5 min'],[0,'Ilma ajata']])}
  <p class="lab">Topeltpunktide jokkereid terve mängu peale</p>${seg('j2',N05)}<p class="lab">Vihjejokkereid terve mängu peale</p>${seg('jh',N05)}
  <p class="lab">Teemahääletus iga kolme pildi järel</p>${seg('vote',YN)}
  <p class="lab">Mäng läheb ise edasi, kui pulti pole ühendatud</p>${seg('auto',YN)}
  <p class="lab">Avalik edetabel</p>${seg('pub',[[100,'Lõpuni','w'],[75,'Viimane veerand salajane'],[50,'Teine pool salajane']])}
  <p class="lab">Helid teleris</p>${seg('snd',YN)}`;
}
$('#sets').addEventListener('click',e=>{const b=e.target.closest('[data-set] button'),g=e.target.closest('[data-bgk]'),i=e.target.closest('[data-ick]');if(b)setS({[b.parentNode.dataset.set]:JSON.parse(b.dataset.v)});else if(g)setS({bg:g.dataset.bgk});else if(i)setS({ic:i.dataset.ick})});
$('#sets').addEventListener('input',e=>{const k=e.target.dataset.t;if(k)setS({[k]:e.target.value})});
$('#sets').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f||!assets)return;eMsg('Laen pilti üles…');try{const r=await assets.upload(f,e.target.id==='s_bg'?{max:1920}:{max:256,png:true});eMsg('Pilt on üleval.');e.target.blur();setS(e.target.id==='s_bg'?{bga:r.id,bg:'oma'}:{ica:r.id,ic:'oma'})}catch(x){eMsg(x?.message||'Üleslaadimine ei õnnestunud.',1)}});
function drawSug(){
  $('#sug').innerHTML=SUG.map((e,i)=>`<article class="sg"><div data-s="${i}">${media(e,1)}</div><div><b class="y">${esc(fmt(e.y))}</b><strong>${esc(e.t)}</strong><p>${esc(e.n)}</p><a href="${esc(e.w||wiki(e.t))}" target="_blank" rel="noopener">${e.w?'Loe Vikipeediast':'Otsi Vikipeediast'}</a><div class="row"><button class="b" data-add="${i}">Lisa mängu</button><button class="b t" data-no="${i}">Ei sobi</button></div></div></article>`).join('');
}
let shown=[];
function fromBank(w,t,from){const have=new Set([...[...EVS.values()].map(e=>e.t),...shown]);return shuf(BANK.filter(e=>e.y>=from&&!have.has(e.t)&&(w==='E'?e.c==='E':w==='U'?e.c!=='E':1)&&(t==='A'||e.c===t||w==='E'))).slice(0,6).map(e=>({...e,w:''}))}
function suggest(){const m=$('#sMsg');SUG=fromBank($('#sWhere').value,$('#sTopic').value,+$('#sTime').value);shown.push(...SUG.map(e=>e.t));
  m.textContent=SUG.length?'Lohista meeldivad mängu või vajuta „Lisa mängu“.':'Selle valikuga rohkem pakkumisi ei ole. Muuda teemat või ajavahemikku.';drawSug()}
$('#sN').textContent=BANK.length;
function take(i,lvl){const e=SUG[i];if(!e)return;SUG.splice(i,1);drawSug();save({...e,i:'e'+rid(),u:0,x:e.x||'',lvl:lvl||+$('#fL').value||1})}
$('#sGo').onclick=suggest;
$('#sug').onclick=e=>{const a=e.target.closest('[data-add]'),n=e.target.closest('[data-no]');if(a)take(+a.dataset.add);else if(n){SUG.splice(+n.dataset.no,1);drawSug()}};
$('#fC').innerHTML=Object.entries(TOP).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
function drawPics(){$('#pics').innerHTML=Object.keys(DESC).map(k=>`<button type="button" data-p="${k}" aria-pressed="${!fa&&fp===k}" aria-label="${DESC[k]}" title="${DESC[k]}">${pilt(k)}</button>`).join('')}
$('#pics').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;fp=b.dataset.p;fa=null;$('#fF').value='';$('#fMsg').textContent='';for(const x of $('#pics').children)x.setAttribute('aria-pressed',x===b)};
function openForm(e){ed=e||null;$('#fHead').textContent=e?'Muuda sündmust':'Lisa ise sündmus';$('#fT').value=e?.t||'';$('#fY').value=e?Math.abs(e.y):'';$('#fB').checked=!!e&&e.y<0;$('#fN').value=e?.n||'';$('#fX').value=e?.x||'';$('#fC').value=e?.c||'E';fp=e?.p||'raamat,#8a5a2c';fa=e?.a?{a:e.a,k:e.k}:null;$('#fF').value='';$('#fMsg').textContent=fa?'Praegu on sinu enda fail. Vali joonistus, kui tahad selle asendada.':'';$('#fSave').textContent=e?'Salvesta':'Lisa mängu';$('#fCancel').hidden=$('#fDel').hidden=!e;$('#fDel').textContent='Kustuta sündmus';drawPics();drawEdit();if(e)$('#formBox').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'})}
$('#form').onsubmit=async e=>{e.preventDefault();const y=+$('#fY').value*($('#fB').checked?-1:1),t=$('#fT').value.trim();if(!t||!y)return;
  const d={...(ed||{}),i:ed?.i||'e'+rid(),y,u:0,t,n:$('#fN').value.trim(),x:$('#fX').value.trim(),c:$('#fC').value,p:fp,a:fa?.a||'',k:fa?.k||'',w:ed?.w||'',lvl:+$('#fL').value||1};openForm();await save(d)};
$('#fCancel').onclick=()=>openForm();
$('#fDel').onclick=e=>{if(e.target.textContent!=='Kustutan päriselt?'){e.target.textContent='Kustutan päriselt?';return}const i=ed.i;openForm();del(i)};
$('#fF').onchange=async e=>{const f=e.target.files[0],m=$('#fMsg');if(!f||!assets)return;
  m.textContent='Laen üles…';$('#fSave').disabled=true;try{const r=await assets.upload(f);fa={a:r.id,k:r.contentType||f.type};m.textContent='Fail on üleval.';for(const x of $('#pics').children)x.setAttribute('aria-pressed',false)}catch(x){m.textContent=x?.message||'Üleslaadimine ei õnnestunud.'}$('#fSave').disabled=false};
$('#lvls').onclick=e=>{const t=e.target.closest('[data-try]'),v=e.target.closest('[data-ev]');if(t){quit();newGame(false,[...EVS.values()].filter(x=>x.lvl===+t.dataset.try));scrollTo(0,0)}else if(v&&!moved)openForm(EVS.get(v.dataset.ev))};
let E=null,moved=false;
document.addEventListener('pointerdown',e=>{moved=false;if(view!=='edit'||e.button)return;const s=e.target.closest('[data-s]'),v=e.pointerType==='mouse'&&e.target.closest('[data-ev]');if(!s&&!v)return;if(e.pointerType==='mouse')e.preventDefault();E={x:e.clientX,y:e.clientY,s:s?SUG[+s.dataset.s]:null,v:v?EVS.get(v.dataset.ev):null,id:e.pointerId}});
document.addEventListener('pointermove',e=>{
  if(!E||e.pointerId!==E.id)return;
  if(!E.g){if(Math.hypot(e.clientX-E.x,e.clientY-E.y)<8)return;moved=true;const g=E.g=document.createElement('div');g.id='ghost';g.innerHTML=media(E.s||E.v);g.firstChild.style.height='100%';document.body.append(g);
    const d=$('#dock');d.innerHTML=Array.from({length:maxL()},(_,k)=>`<div data-lvl="${k+1}">Voor ${k+1}<br>${cnt(k+1)} / 10</div>`).join('')+(E.v?'<div data-lvl="x">Kustuta</div>':'');d.hidden=false}
  E.g.style.transform=`translate(${e.clientX-65}px,${e.clientY-38}px)`;
  const o=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-lvl]');$$('.over').forEach(x=>x!==o&&x.classList.remove('over'));o?.classList.add('over');E.o=o?.dataset.lvl;
});
const drop2=e=>{if(!E||e.pointerId!==E.id)return;const d=E;E=null;if(!d.g)return;d.g.remove();$('#dock').hidden=true;$$('.over').forEach(x=>x.classList.remove('over'));setTimeout(()=>moved=false,50);
  if(e.type!=='pointerup'||!d.o)return;if(d.s)take(SUG.indexOf(d.s),+d.o);else if(d.o==='x')del(d.v.i);else if(+d.o!==d.v.lvl)save({...d.v,lvl:+d.o})};
document.addEventListener('pointerup',drop2);document.addEventListener('pointercancel',drop2);

/* ---------- algus ---------- */
$('#nPlay').onclick=()=>{if(view!=='edit'&&!pinThen)return;pinThen=null;view=G?'play':'menu';hkey='';render();scrollTo(0,0)};
$('#nEdit').onclick=()=>vajaPin(()=>{view='edit';hkey='';render();drawSets();openForm();scrollTo(0,0)});
const MENU=['E1869','M1912','T1969','M1989','E2003'].map(k=>BANK.find(e=>e.c+e.y===k));
const route=()=>{if(G)return;const h=location.hash;if(h==='#liitu')goPhone('phone');else if(h==='#pult')vajaPin(()=>goPhone('pult'))};
window.addEventListener('hashchange',route);
let rz=0;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(P?.party&&view==='play')render()},150)});
const again=()=>{hkey='';pk='';render();if(view==='edit')drawSets()};
applySet();render();route();
db=YH.db;{const d=db;
  d.collection('events').onSnapshot(s=>{const ids=new Set();for(const x of s.docs){const e=clean(x.id,x.data()||{});if(e){e.at=x.data().at;ids.add(x.id);EVS.set(x.id,e)}}if(!s.metadata.fromCache)for(const k of [...EVS.keys()])if(!ids.has(k))EVS.delete(k);loaded=true;if(view==='menu'||view==='edit')render()},()=>{loaded=true;eMsg('Sinu sündmusi ei saanud laadida. Ava leht uuesti.',1)});
  d.doc('settings/main').onSnapshot(s=>{if(s.exists&&!s.metadata.hasPendingWrites){ST=cleanSet(s.data());if(view!=='phone')applySet();if(view==='edit')drawSets();else if(view==='menu')render()}},()=>{});
  d.doc('live/state').onSnapshot(s=>{if(s.exists||!s.metadata.fromCache)onLive(s.exists?s.data():null);if(view==='menu')render()},()=>{})}
YH.room.then(r=>{room=r;r.onPeers(()=>{taasta();readPeers();const o=!!liveOn();if(view==='menu'||view==='pult'||view==='phone'&&(!mine||o!==lastOn)){lastOn=o;render()}},()=>{room=null;again()});
  r.on('cmd',m=>{const c=m.data||{};if(!G||c.v!==G.v)return false;if(c.ph===G.ph&&c.q===G.q)command(c.k);return true});if(G?.party)r.presence({host:G.v});again()});
/* teade ainult siis, kui ühendus oli olemas ja kadus */
let nt=0,oli=false;YH.yhendus(c=>{clearTimeout(nt);if(c){oli=true;$('#net').hidden=true}else if(oli)nt=setTimeout(()=>{$('#net').hidden=!(room&&(view==='phone'||view==='pult'||view==='edit'||G?.party))},3000)});
/* täisekraan: äpis läheb esimesest vajutusest ise täis, brauseris nupust; kui inimene ise välja lülitas, siis enam ise ei lähe */
const html=document.documentElement,taisF=html.requestFullscreen||html.webkitRequestFullscreen,taisOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function tais(on){try{const p=on?taisF.call(html,{navigationUI:'hide'}):(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p)p.catch(()=>{})}catch{}}
function drawTais(){const b=$('#nFull'),on=taisOn();b.hidden=!taisF||!on&&matchMedia('(display-mode:fullscreen)').matches;b.setAttribute('aria-label',on?'Välju täisekraanist':'Täisekraan');b.title=b.getAttribute('aria-label');b.querySelector('path').setAttribute('d',on?'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5':'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}
$('#nFull').onclick=()=>{const on=!taisOn();ls.set('tais',on);tais(on)};
document.addEventListener('click',e=>{if(taisF&&!taisOn()&&ls.get('tais')!==false&&matchMedia('(display-mode:standalone)').matches&&!e.target.closest('#nFull,input,select,textarea,label,a'))tais(true)});
for(const n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>setTimeout(drawTais,60));
drawTais();
/* äpp avakuvale */
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();appP=e;if(view==='menu')render()});
window.addEventListener('appinstalled',()=>{appP=null;if(view==='menu')render()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
