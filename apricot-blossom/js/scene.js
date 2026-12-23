/*
 * Apricot Blossom - the scene: tree, characters, name blossom, name fitting and sizing.
 * Scene units are a 1600x900 picture that covers the screen, anchored to its bottom centre.
 * Drawings and placement come from the prototype.
 */
(function (root) {
'use strict';

var $ = function (s) { return document.querySelector(s); };

let seed=1; const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=(seed-1)/2147483646;return b===undefined?r*a:a+r*(b-a)};
const f=n=>n.toFixed(1);
function limb([a,b,c,d,e,g,h,i,w0,w1],o=0){ // tapered cubic
  const L=[],Q=[];
  for(let k=0;k<=16;k++){const t=k/16,u=1-t,x=u**3*a+3*u*u*t*c+3*u*t*t*e+t**3*h,y=u**3*b+3*u*u*t*d+3*u*t*t*g+t**3*i,
    dx=3*u*u*(c-a)+6*u*t*(e-c)+3*t*t*(h-e),dy=3*u*u*(d-b)+6*u*t*(g-d)+3*t*t*(i-g),m=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*t)/2+o+Math.sin(k*2.3)*1.6;
    L.push(f(x-dy/m*w)+' '+f(y+dx/m*w));Q.unshift(f(x+dy/m*w)+' '+f(y-dx/m*w))}
  return 'M'+L.concat(Q).join('L')+'Z'}
const PETAL='M0 -4C-13 -14 -25 -30 -17 -43Q-9 -51 0 -45Q9 -51 17 -43C25 -30 13 -14 0 -4Z';
const five=s=>[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">${s}</g>`).join('');
const stamen=(c,d,n=10,r=17)=>Array.from({length:n},(_,k)=>{const a=k/n*6.283+.2,l=r*(k%2?1:.75);return `<path d="M0 0L${f(Math.cos(a)*l)} ${f(Math.sin(a)*l)}" stroke="${c}" stroke-width="1.8"/><circle cx="${f(Math.cos(a)*l)}" cy="${f(Math.sin(a)*l)}" r="2.6" fill="${d}"/>`}).join('');
const use=(id,x,y,s,r=R(72))=>`<use href="#${id}" transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s.toFixed(2)})"/>`;

/* ---------- the tree ---------- */
// crown = lobed ellipse; F = height of the fork; by, bs = name blossom centre and size
const G={cx:800,cy:108,rx:715,ry:292,F:318,by:520,bs:480,hy:[350,396,376,344]};
const lobe=a=>1+.055*Math.sin(3*a+1)+.05*Math.sin(7*a+.5)+.035*Math.sin(12*a+2);
const nd=(x,y)=>{const u=(x-G.cx)/G.rx,v=(y-G.cy)/G.ry;return Math.hypot(u,v)/lobe(Math.atan2(v,u))};
// underside of the crown at x, where falling petals start
function edge(x){let y=-40;for(let k=0;k<560;k+=10)if(nd(x,k)<.95)y=k;return y}
function spread(n,gap,k0,k1){const a=[],x0=Math.max(-30,G.cx-G.rx*1.15),x1=Math.min(1630,G.cx+G.rx*1.15),y0=Math.max(-30,G.cy-G.ry*1.15),y1=G.cy+G.ry*1.15;
  for(let t=0;t<n*16&&a.length<n;t++){const x=R(x0,x1),y=R(y0,y1),d=nd(x,y);if(d>=k0&&d<=k1&&a.every(q=>Math.hypot(q[0]-x,q[1]-y)>gap))a.push([x,y])}return a}
const area=()=>(Math.min(1630,G.cx+G.rx)-Math.max(-30,G.cx-G.rx))*(G.cy+G.ry-Math.max(-30,G.cy-G.ry))/1e5;
const cloud=([x,y],r,c)=>Array.from({length:6},(_,k)=>{const a=k*1.047+R(.6);return `<circle cx="${f(x+Math.cos(a)*r*.62)}" cy="${f(y+Math.sin(a)*r*.46)}" r="${f(r*R(.42,.62))}" fill="${c}"/>`}).join('')+`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.66)}" fill="${c}"/>`;
const sprig=(x,y,s,r=R(360))=>[-42,0,42].map(d=>use('lf',x,y,s*(d?.85:1),r+d)).join('');
const spray=(p,r,id,c)=>cloud(p,r,c)+Array.from({length:7},(_,k)=>{const a=k*.9+R(.5),l=k?r*R(.5,.95):0;return use(id,p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l*.78,R(.5,.82))}).join('');
function flat(){
  const A=area(),F=G.F;
  const defs=`<defs>
  <g id="b1">${five(`<path d="${PETAL}" fill="#ffd22e"/><path d="M0 -4C13 -14 25 -30 17 -43Q9 -51 0 -45Z" fill="#f7b512"/>`)}<circle r="7" fill="#e8830c"/>${stamen('#d9600f','#a8321a',6)}</g>
  <g id="b2">${five(`<path d="${PETAL}" fill="#ffe672"/><path d="M0 -4C13 -14 25 -30 17 -43Q9 -51 0 -45Z" fill="#ffd22e"/>`)}<circle r="7" fill="#f0930f"/>${stamen('#e06a12','#b53a1a',6)}</g>
  <g id="lf"><path d="M0 0Q-13 -20 0 -44Q13 -20 0 0Z" fill="#8aa83c"/><path d="M0 0Q13 -20 0 -44Z" fill="#64852c"/></g></defs>`;
  const tips=[];for(let k=0;k<13;k++){const a=Math.PI*(1.06-k*(1.12/12))+R(-.05,.05),q=R(.72,.95);tips.push([G.cx+Math.cos(a)*G.rx*q,G.cy-Math.sin(a)*G.ry*q])}
  const limbs=tips.map(([x,y],k)=>{const s=(k-6)*7,mx=800+(x-800)*.45,my=F-(F-y)*.35-R(10,50);return [800+s,F+36,800+s*2.2,F-50,mx,my,x,y,46-Math.abs(k-6)*2.5,5]});
  const twigs=limbs.flatMap(l=>[0,1].map(()=>{const t=R(.45,.8),x=l[0]+(l[6]-l[0])*t,y=l[1]+(l[7]-l[1])*t-24;return [x,y,x+R(-30,30),y-30,x+R(-70,70),y-R(20,60),x+R(-120,120),y-R(-20,90),11,3]}));
  const TR=`M730 ${F}C748 ${F+120} 742 640 720 742C704 800 640 846 540 874Q640 868 698 856Q686 878 632 902Q738 886 776 862Q798 890 838 904Q850 880 864 862Q920 886 1004 898Q950 868 932 850Q1000 868 1084 872Q950 840 896 766C866 700 854 600 872 ${F}C874 ${F-60} 900 ${F-110} 950 ${F-150}L934 ${F-166}C884 ${F-126} 846 ${F-90} 826 ${F-66}C816 ${F-110} 812 ${F-150} 816 ${F-205}L792 ${F-205}C792 ${F-140} 784 ${F-100} 772 ${F-66}C740 ${F-90} 700 ${F-130} 662 ${F-162}L648 ${F-146}C700 ${F-100} 726 ${F-60} 730 ${F}Z`;
  const bark=[[752,60,748,300],[782,40,772,330],[822,90,836,420],[846,50,838,260]].map(([a,o,b,e])=>`<path d="M${a} ${F+o}Q${(a+b)/2-10} ${F+(o+e)/2} ${b} ${Math.min(840,F+e)}" fill="none" stroke="#4c2719" stroke-width="7" stroke-linecap="round" opacity=".7"/>`).join('');
  const back=spread(Math.round(A*9),46,0,.9),mid=spread(Math.round(A*8),64,0,.93),front=spread(Math.round(A*5.2),84,0,.9),rim=spread(Math.round(A*7+8),44,.86,1.02);
  return{
  sky:`<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf8c"/><stop offset=".85" stop-color="#fff0d0"/></linearGradient></defs><rect x="-200" y="-200" width="2000" height="1300" fill="url(#g1)"/><circle cx="1150" cy="500" r="95" fill="#fff8e4"/>
   <path d="M-200 700Q80 560 330 650T760 600T1220 630T1800 560V1200H-200Z" fill="#f9cfa4"/><path d="M-200 770Q160 660 470 742T1040 700T1800 690V1200H-200Z" fill="#efb184"/>
   <path d="M-200 836Q400 780 820 824T1800 806V1200H-200Z" fill="#a9b04e"/><path d="M-200 872Q500 826 900 866T1800 850V1200H-200Z" fill="#8b9a3d"/>
   <ellipse cx="810" cy="876" rx="400" ry="26" fill="#6f7f2f"/>${Array.from({length:70},()=>`<ellipse cx="${f(R(330,1300))}" cy="${f(R(846,898))}" rx="${f(R(6,11))}" ry="4" fill="${R()<.5?'#ffd22e':'#ffe672'}"/>`).join('')}`,
  back:defs+back.map((p,k)=>cloud(p,R(56,82),k%4===0?'#7d9638':k%4===1?'#c9860f':'#dd980f')).join('')+spread(Math.round(A*8),50,.3,1).map(([x,y])=>sprig(x,y,R(.8,1.15))).join(''),
  trunk:limbs.concat(twigs).map(l=>`<path d="${limb(l)}" fill="#59301f"/>`).join('')+`<defs><clipPath id="tc"><path d="${TR}"/></clipPath></defs><path d="${TR}" fill="#6e3d27"/><g clip-path="url(#tc)"><path d="M816 ${F-210}C826 ${F-60} 822 ${F} 826 ${F}C818 600 830 760 960 910H1200V${F-210}Z" fill="#4c2719"/><path d="M730 ${F}C748 ${F+120} 742 640 720 742C704 800 640 846 540 874L620 880Q736 830 748 740C764 640 764 520 752 ${F}Z" fill="#99593a"/>${bark}</g>`,
  mid:mid.map(p=>spray(p,R(40,54),'b1','#f0a916')).join('')+rim.map(([x,y])=>sprig(x,y,R(.75,1.1))).join(''),
  front:front.map(p=>spray(p,R(40,56),'b2','#fcc126')).join('')+spread(Math.round(A*4.5),80,.1,.95).map(([x,y])=>sprig(x,y,R(.65,.95))).join('')+spread(Math.round(A*5),60,.82,1.04).map(([x,y])=>use('b2',x,y,R(.5,.8))).join(''),
  bloom:'<g transform="translate(6 12)">'+five(`<path transform="scale(5.4)" d="${PETAL}" fill="#d98a0b" opacity=".45"/>`)+'</g>'+five(`<g transform="scale(5.4)"><path d="${PETAL}" fill="#ffd22e"/><path d="M0 -4C13 -14 25 -30 17 -43Q9 -51 0 -45Z" fill="#f8b81a"/></g>`)+stamen('#e0730f','#b53a1a',34,194)+'<circle r="174" fill="#fff3c9"/>',
  hang:[['env',400,G.hy[0]],['lan',500,G.hy[1]],['lan',1100,G.hy[2]],['env',1200,G.hy[3]]]}}
const HANG={
 env:()=>`<path d="M45 0V70" stroke="#8c1118" stroke-width="3"/><rect x="14" y="68" width="62" height="98" rx="4" fill="#c9252b"/><path d="M14 72L45 100L76 72" fill="#a3181f"/><circle cx="45" cy="118" r="15" fill="#ffcf3f"/><path d="M45 109v18M36 118h18" stroke="#c9252b" stroke-width="3"/>`,
 lan:()=>`<path d="M45 0V50M45 146V160" stroke="#8c1118" stroke-width="3"/><ellipse cx="45" cy="98" rx="44" ry="42" fill="#cf2a2a"/><path d="M45 56q-34 42 0 84q34 -42 0 -84z" fill="#e8483a"/><path d="M45 56a44 42 0 0 1 0 84q34 -42 0 -84z" fill="#a3181f" opacity=".55"/><rect x="25" y="49" width="40" height="11" rx="3" fill="#ffcf3f"/><rect x="25" y="136" width="40" height="11" rx="3" fill="#ffcf3f"/><path d="M37 148v38M45 148v44M53 148v38" stroke="#ffcf3f" stroke-width="3.5"/>`};

/* ---------- characters ---------- */
// several shapes drawn as one: outline first, fills on top
const one=(s,fill)=>`<g class="o" fill="${fill}">${s}</g><g fill="${fill}">${s}</g>`;
const wheel=x=>`<g class="wheel"><circle cx="${x}" cy="233" r="33" fill="#3a2523" class="o"/><circle cx="${x}" cy="233" r="21" fill="#f6e3bd" class="o"/><path d="M${x-20} 233h40M${x} 213v40M${x-14} 219l28 28M${x+14} 219l-28 28" stroke="#4a1c12" stroke-width="2.5"/><circle cx="${x}" cy="233" r="7" fill="#ffcf3f" class="o"/></g>`;
const GOD=`<ellipse cx="140" cy="266" rx="132" ry="8" fill="#5f6f28"/>
 <g class="smoke" fill="#fff6e2"><circle cx="8" cy="240" r="11"/><circle cx="-6" cy="232" r="8"/><circle cx="-4" cy="247" r="7"/></g>
 ${wheel(58)}${wheel(226)}
 <g class="ride">
  <path d="M20 244h84" stroke="#4a1c12" stroke-width="14" stroke-linecap="round"/><path d="M20 244h84" stroke="#d9d3c4" stroke-width="7" stroke-linecap="round"/>
  <path d="M2 172Q30 184 66 178L64 188Q28 194 2 182Z" fill="#8a4a2c" class="o"/>
  <path d="M-8 118Q-2 168 34 170Q72 168 78 118Q64 134 35 134Q6 134 -8 118Z" fill="#ffc42e" class="o"/><path d="M8 126Q14 92 35 92Q56 92 62 126Q50 134 35 134Q20 134 8 126Z" fill="#ffdf6b" class="o"/><path d="M24 134Q22 152 28 169H42Q48 152 46 134Q35 136 24 134Z" fill="#c9252b" class="o"/><path d="M20 112Q22 102 30 100" fill="none" stroke="#fff6d8" stroke-width="5" stroke-linecap="round"/>
  <path d="M104 212h54l-6 32h-40z" fill="#d9d3c4" class="o"/><path d="M112 222h38M113 232h35" stroke="#4a1c12" stroke-width="3"/>
  <path d="M18 218Q20 184 62 182L142 184Q148 208 168 212Q182 212 188 196L204 138L220 142L206 204Q198 230 170 230Q132 230 116 214Q100 206 96 220Q88 200 60 200Q34 200 18 218Z" fill="#1f9189" class="o"/><path d="M186 200L202 144L210 146L194 206Q186 220 172 221Q184 212 186 200Z" fill="#6cc4b4"/>
  <path d="M212 146L228 230" stroke="#4a1c12" stroke-width="13" stroke-linecap="round"/><path d="M212 146L228 230" stroke="#1f9189" stroke-width="6" stroke-linecap="round"/>
  <path d="M188 218Q194 190 228 190Q258 192 264 214Q246 202 226 203Q204 204 188 218Z" fill="#1f9189" class="o"/>
  <path d="M60 172Q58 184 70 185H136Q146 184 142 174Z" fill="#5a2a1a" class="o"/>
  <path d="M84 104Q62 140 68 176H128L176 180L170 214L186 224Q196 214 196 190Q198 164 172 158L150 154Q154 120 142 98Z" fill="#c9252b" class="o"/>
  <path d="M160 212h26q14 2 16 14h-44z" fill="#4a2320" class="o"/>
  <path d="M71 146Q108 160 151 146L151 158Q108 172 69 158Z" fill="#ffc42e" class="o"/><rect x="104" y="146" width="22" height="22" rx="5" fill="#ffdf6b" class="o"/>
  <path d="M68 172Q92 182 126 176" fill="none" stroke="#ffc42e" stroke-width="5"/>
  <path d="M206 142L192 120M192 120L178 124M192 120L206 112" class="o" fill="none"/><path d="M206 112L212 96" class="o" fill="none"/><ellipse cx="213" cy="90" rx="9" ry="8" fill="#bfe6de" class="o"/>
  <circle cx="221" cy="136" r="13" fill="#ffe98f" class="o"/><path d="M206 126Q216 118 226 124" fill="#1f9189" class="o"/>
  <path d="M112 104Q138 98 150 116L180 116L178 142Q148 152 124 140Q106 126 112 104Z" fill="#dd3a35" class="o"/><path d="M168 113L183 114L181 144L166 144Z" fill="#ffc42e" class="o"/><circle cx="190" cy="125" r="10" fill="#ffd3a8" class="o"/>
  <path d="M72 26Q50 14 38 26Q42 42 74 38ZM154 26Q176 14 188 26Q184 42 152 38Z" fill="#a3181f" class="o"/>
  <circle cx="80" cy="66" r="9" fill="#ffd3a8" class="o"/><circle cx="146" cy="66" r="9" fill="#ffd3a8" class="o"/>
  <ellipse cx="113" cy="64" rx="35" ry="34" fill="#ffd9b0" class="o"/>
  <path d="M80 74Q82 128 116 138Q144 128 146 74Q132 88 113 84Q94 88 80 74Z" fill="#3a2523" class="o"/><path d="M98 92Q104 114 114 124M126 92Q124 108 118 118" stroke="#6a4a40" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M97 82Q113 88 130 82Q127 100 113 100Q100 100 97 82Z" fill="#8c1118" class="o"/><path d="M102 85Q113 89 125 85L123 90Q113 93 104 90Z" fill="#fff"/>
  <path d="M113 76Q100 70 86 82Q100 86 113 80Q127 86 141 82Q127 70 113 76Z" fill="#3a2523"/>
  <ellipse cx="113" cy="69" rx="8" ry="6" fill="#f7b58c"/><circle cx="90" cy="70" r="6" fill="#ff9d84"/><circle cx="137" cy="70" r="6" fill="#ff9d84"/>
  <path d="M91 60Q98 52 105 60M121 60Q128 52 135 60" fill="none" class="o"/>
  <path d="M74 46Q72 8 113 2Q154 8 152 46Q113 34 74 46Z" fill="#c9252b" class="o"/><path d="M74 48Q72 38 76 32Q113 20 150 32Q154 38 152 48Q113 34 74 48Z" fill="#ffc42e" class="o"/><circle cx="113" cy="25" r="9" fill="#2fa79c" class="o"/><circle cx="113" cy="0" r="6" fill="#ffc42e" class="o"/>
 </g>`;
const CAT=`<ellipse cx="100" cy="264" rx="88" ry="8" fill="#5f6f28"/>
 <path d="M44 236Q4 236 8 204Q10 188 22 192" fill="none" stroke="#4a1c12" stroke-width="22" stroke-linecap="round"/><path d="M44 236Q4 236 8 204Q10 188 22 192" fill="none" stroke="#fffaf0" stroke-width="14" stroke-linecap="round"/><path d="M9 200Q10 188 22 192" fill="none" stroke="#e98a2b" stroke-width="14" stroke-linecap="round"/>
 <g class="arm">${one('<path d="M184 166L190 92Q206 80 224 92L222 176Q200 190 184 166Z"/><circle cx="207" cy="78" r="24"/><path d="M118 160Q134 142 152 142Q156 106 186 108Q212 114 212 146Q228 158 220 180Q208 198 176 194Q146 194 122 186Z"/>','#fffaf0')}
  <path d="M160 146Q166 124 188 126M208 150Q204 162 192 164" fill="none" class="o"/><path d="M196 66v14M207 63v15M218 66v14" class="o" fill="none"/>
  <path d="M236 60L246 52M239 76H250" stroke="#c9252b" stroke-width="5" stroke-linecap="round"/></g>
 <path d="M54 132Q28 180 40 236Q44 262 100 262Q156 262 160 236Q170 180 144 132Z" fill="#fffaf0" class="o"/>
 <path d="M100 160V214M78 168Q98 178 100 160Q102 178 124 168M84 192Q94 196 100 192Q108 196 118 192M86 210Q94 214 100 210Q108 214 116 210" fill="none" stroke="#d9b48c" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="66" cy="254" rx="25" ry="13" fill="#fffaf0" class="o"/><ellipse cx="134" cy="254" rx="25" ry="13" fill="#fffaf0" class="o"/><path d="M58 248v9M68 247v10M126 247v10M136 248v9" class="o" fill="none"/>
 <circle cx="52" cy="194" r="33" fill="#ffc42e" class="o"/><circle cx="52" cy="194" r="24" fill="#ffdf6b" stroke="#c9860f" stroke-width="3"/><rect x="43" y="185" width="18" height="18" fill="#c9252b" class="o"/>
 <path d="M56 142Q34 148 28 170Q30 184 46 180Q60 172 70 160Z" fill="#fffaf0" class="o"/><path d="M33 172l5 8M42 171l3 9" class="o" fill="none"/>
 <g transform="translate(-12 0)"><g class="head">
  ${one('<path d="M48 62L42 14L82 36Z"/><path d="M152 62L158 14L118 36Z"/><ellipse cx="100" cy="82" rx="63" ry="52"/>','#fffaf0')}
  <path d="M152 58L156 18L122 37Q142 42 152 58Z" fill="#e98a2b"/><path d="M53 46L50 25L67 35Z" fill="#ff9d84"/><path d="M147 46L150 25L134 35Z" fill="#ffd0b8"/>
  <path d="M62 66L86 74M138 66L114 74" class="o" fill="none" stroke-width="6"/>
  <ellipse cx="76" cy="82" rx="7" ry="9" fill="#4a1c12"/><circle cx="78" cy="79" r="2.6" fill="#fff"/><path d="M114 84Q124 75 134 84" class="o" fill="none"/>
  <path d="M95 88h10l-5 6z" fill="#c9252b" class="o"/>
  <path d="M74 98Q87 104 100 97Q113 104 126 98Q124 122 100 122Q76 122 74 98Z" fill="#8c1118" class="o"/><path d="M80 102Q90 104 100 100Q110 104 120 102L117 109Q100 112 83 109Z" fill="#fff"/><path d="M88 118Q100 110 112 118Q106 122 100 122Q94 122 88 118Z" fill="#ff7d6e"/>
  <circle cx="58" cy="98" r="8" fill="#ffb9a0"/><circle cx="142" cy="98" r="8" fill="#ffb9a0"/>
  <path d="M46 88L26 84M46 97L27 99M154 88L172 84M154 97L172 99" stroke="#4a1c12" stroke-width="3" stroke-linecap="round"/>
 </g></g>
 <path d="M58 130Q100 150 142 130L144 141Q100 162 56 141Z" fill="#c9252b" class="o"/><circle cx="100" cy="154" r="12" fill="#ffc42e" class="o"/><path d="M100 154v10M90 151h20" class="o" fill="none" stroke-width="3"/>`;

/* ---------- name fitting ---------- */
// The name takes up to three lines and the department/ID up to two, as large as the round centre of the
// blossom allows. Below MIN the blossom grows; text shrinks further only once it can't grow.
const LH=1.14,ID_LH=1.25,ID_SCALE=.45,ID_MAX=26,MAX=60,MIN=34,GROW=1.2,MARGIN=13,ROUND=G.bs*174/560;
const NAME_FONT='800 100px Phudu, "Be Vietnam Pro", sans-serif', ID_FONT='600 100px "Be Vietnam Pro", sans-serif';
const pen=document.createElement('canvas').getContext('2d');pen.textAlign='center';
let S=1,ox=0,oy=0,who=null,blank=false,grow=1;

// every way to break the words into n lines
function splits(w,n){if(n===1)return[[w.join(' ')]];const a=[];for(let i=1;i<=w.length-n+1;i++)for(const t of splits(w.slice(i),n-1))a.push([w.slice(0,i).join(' '),...t]);return a}
// ink and line box of one line at 100px
function measure(text,font){pen.font=font;const m=pen.measureText(text);
  return{half:Math.max(m.actualBoundingBoxLeft,m.actualBoundingBoxRight),asc:m.actualBoundingBoxAscent,desc:m.actualBoundingBoxDescent,
    base:(a)=>(a*100-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent}}
const idSize=s=>Math.min(ID_MAX,s*ID_SCALE);
// does every line's ink stay inside a circle of radius r, with the block centred?
function inside(name,id,s,r){
  const t=idSize(s);let y=-(name.length*s*LH+id.length*t*ID_LH)/2;
  return [[name,s,LH],[id,t,ID_LH]].every(([lines,size,lh])=>lines.every(m=>{
    const base=y+m.base(lh)*size/100,top=base-m.asc*size/100,bottom=base+m.desc*size/100;y+=size*lh;
    return Math.hypot(m.half*size/100,Math.max(Math.abs(top),Math.abs(bottom)))<=r}))}
function largest(name,id,r){let lo=0,hi=MAX;if(inside(name,id,hi,r))return hi;for(let i=0;i<14;i++){const m=(lo+hi)/2;inside(name,id,m,r)?lo=m:hi=m}return lo}
// candidates with fewer lines come first and win unless a later one is clearly bigger
function options(text,max,font){const w=text.split(/\s+/).filter(Boolean),a=[];for(let k=1;k<=Math.min(max,w.length);k++)a.push(splits(w,k).map(l=>({lines:l,m:l.map(s=>measure(s,font))})));return a}
function best(names,ids,r){
  let top={size:0,name:{lines:[]},id:{lines:[]}};
  for(const byCount of names){let here={size:0};
    for(const name of byCount){let pick={size:0};
      for(const idCount of ids){let c={size:0};for(const id of idCount){const size=largest(name.m,id.m,r);if(size>c.size)c={size,name,id}}
        if(c.size>pick.size*1.12)pick=c}
      if(pick.size>here.size)here=pick}
    if(here.size>top.size*1.12)top=here}
  return top}
function fit(name,id){
  const names=options(name,3,NAME_FONT);let ids=options(id,2,ID_FONT);if(!ids.length)ids=[[{lines:[],m:[]}]];
  let q=best(names,ids,ROUND-MARGIN),g=1;
  if(q.size<MIN){g=Math.min(GROW,((ROUND-MARGIN)*MIN/q.size+MARGIN)/ROUND);q=best(names,ids,ROUND*g-MARGIN)}
  return{name:q.name.lines,id:q.id.lines,size:q.size,idSize:idSize(q.size),grow:g}}

/* ---------- the name blossom ---------- */
function line(cls,text,size){const e=document.createElement('div');e.className=cls;e.textContent=text;e.style.fontSize=size*S+'px';return e}
function place(){Object.assign($('#bloom').style,{left:800*S+'px',top:G.by*S+'px',width:G.bs*grow*S+'px',height:G.bs*grow*S+'px'})}
function label(){
  const q=fit(who.name,who.id);grow=q.grow;
  $('#name').replaceChildren(...(blank?[]:[...q.name.map(t=>line('who',t,q.size)),...q.id.map(t=>line('who-id',t,q.idSize))]));place()}

/* ---------- drawing and sizing ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
function paint(){
  seed=20270206;const P=flat();$('#god').innerHTML=GOD;$('#cat').innerHTML=CAT;
  for(const k of ['sky','back','trunk','mid','front'])$('#'+k).innerHTML=P[k];
  $('#bloom svg').innerHTML=P.bloom;
  $('#hangs').innerHTML=P.hang.map(([k,x,y])=>`<div class="hang" style="left:${x/16-2.8}%;top:${(y-60)/9}%;width:5.625%;height:22.2%"><svg viewBox="0 0 90 200">${HANG[k]()}</svg></div>`).join('');
}
function size(){
  const stage=$('#stage'),W=stage.clientWidth,H=stage.clientHeight;S=Math.max(W/1600,H/900);ox=(W-1600*S)/2;oy=H-900*S;
  stage.style.setProperty('--u',Math.min(W/160,H/84)*.62+'px');
  Object.assign($('#scene').style,{left:ox+'px',top:oy+'px',width:1600*S+'px',height:900*S+'px'});
  // characters stand between the panels and the trunk, whatever the screen's proportions
  const pw=$('#prize').offsetWidth,l=(pw-ox)/S+10,r=(W-pw-ox)/S-10;
  const put=(id,w,x0,x1,right)=>{const k=Math.min(1,Math.max(.5,(x1-x0)/w)),x=right?x1-w*k:x0;Object.assign($(id).style,{left:x*S+'px',top:(886-270*k)*S+'px',width:w*k*S+'px',height:270*k*S+'px'})};
  put('#god',280,l+8,632);put('#cat',250,1000,r-6,true);
  if(who)label();else place();
}

root.ABScene={
  paint:paint,
  size:size,
  /** Put a Participant ({name, id?}) in the blossom. With `unnamed` the blossom takes the size that name needs but stays empty. */
  show:function(p,unnamed){who={name:p.name,id:p.id||''};blank=!!unnamed;$('#bloom').hidden=false;label()},
  /** Where the scene sits on the stage: a scene point (x, y) is at (ox + x*S, oy + y*S) pixels. */
  view:function(){return{S:S,ox:ox,oy:oy}},
  /** The round centre of the name blossom, in scene units. */
  nameCircle:function(){return{x:800,y:G.by,r:ROUND*grow}},
  /** A random point under the crown, for a falling petal to start from. */
  petalStart:function(){const x=rnd(Math.max(40,G.cx-G.rx*.95),Math.min(1560,G.cx+G.rx*.95));return{x:x,y:Math.max(0,edge(x)*rnd(.55,1))}},
  /** Take the blossom down. */
  clear:function(){who=null;grow=1;$('#name').replaceChildren();$('#bloom').hidden=true}
};
})(window);
