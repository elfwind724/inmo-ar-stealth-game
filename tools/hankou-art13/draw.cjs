// Original hand-drawn Chinese enamel lettering + local menu + fictional soda advertisement.
// Cloud authoring script. Run with Node, sharp and Noto CJK installed. All measurements are in texels.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
process.chdir(__dirname);
let seed=198812;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
function svg(w,h,body){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>'}
function text(x,y,s,size,color,f='Serif',weight=700,space=0,stroke=0){return '<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-family="Noto '+f+' CJK SC" font-weight="'+weight+'" text-anchor="middle" letter-spacing="'+space+'" stroke="'+color+'" stroke-width="'+stroke+'">'+s+'</text>'}
const red='#9b2f20',deep='#193e3b',ink='#1a3e47',milk='#ffedb8',ochre='#c79542';
function rect(x,y,w,h,color,r=0){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'}
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const seg=(d,c,w)=>'<path fill="none" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const blob=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
function rivet(x,y,r){return circle(x+1,y+1,r+2,'#562d21')+circle(x,y,r,'#907354')+circle(x-1,y-1,r*.8,'#baa17a')+seg('M'+(x-r*.54)+' '+(y+r*.3)+'l'+r+' -'+r*.7,'#553b2d',1.6)}
// Custom strokes: 台北路早点铺. A broad brush, suggestive of the improvised squared shop lettering of the period.
const chars=[
'M38 1L53 6Q37 25 23 33L75 30L63 17L74 11L97 38L85 45L81 40L6 46L2 33L12 32Q27 21 38 1ZM14 52L85 50L85 98L72 98L72 93L27 94L27 99L14 99ZM27 63L27 83L72 82L72 61Z',
'M32 5L46 4L46 98L32 98L32 79L6 91L1 77L32 66L32 41L5 42L4 30L32 29ZM56 4L69 3L69 34Q82 27 90 17L99 29Q82 44 69 49L69 80Q69 84 73 84L81 84Q87 84 86 68L99 73Q99 96 87 96L68 96Q56 96 56 85Z',
'M5 8L38 7L38 40L28 40L28 51L39 50L39 61L28 62L28 77L42 73L42 84L4 97L1 85L6 84L6 49L15 49L15 81L18 80L18 40L5 41ZM15 18L15 31L28 30L28 17ZM58 0L70 3L66 11L88 10L95 15Q88 30 78 41Q87 47 100 50L94 61L91 60L91 98L80 98L80 94L57 94L57 99L46 99L46 62L42 64L36 54Q50 49 61 41L54 33L46 41L39 33Q50 22 58 0ZM60 23L69 34L80 21L61 21ZM51 60L89 59L70 48ZM57 70L57 84L80 84L80 69Z',
'M14 6L86 5L86 56L56 56L56 65L97 64L97 76L56 77L56 99L43 99L43 77L3 78L3 66L43 65L43 56L14 57ZM26 16L26 26L74 25L74 15ZM26 36L26 46L74 45L74 35Z',
'M43 1L56 1L56 12L92 11L92 22L56 23L56 32L85 32L85 68L14 69L14 33L43 32ZM26 44L26 58L73 57L73 43ZM13 72L25 76Q18 93 11 100L0 93Q8 86 13 72ZM32 75L44 73L49 96L36 98ZM54 75L66 72L75 93L62 97ZM76 75L87 70L100 91L89 98Z',
'M14 0L25 3L22 12L39 11L39 22L18 23L14 31L36 30L36 41L26 41L26 51L40 51L40 62L26 62L26 79L37 72L40 83L17 98L12 90L15 84L15 62L2 63L2 52L15 52L15 41L9 41L8 42L0 34Q9 22 14 0ZM63 1L74 1L74 15L84 15L78 5L86 1L95 12L88 15L99 15L99 25L74 26L74 33L96 32L96 90Q96 98 89 98L81 98L78 87L84 87Q86 87 86 84L86 78L74 78L74 98L63 98L63 78L53 78L53 98L43 98L43 33L63 33L63 26L40 26L40 16L63 15ZM53 43L53 51L63 51L63 43ZM53 60L53 69L63 69L63 60ZM74 43L74 51L86 51L86 42ZM74 60L74 69L86 69L86 60Z'
];
function bowl(cx){let s='<g transform="translate('+cx+' 130)">';s+=circle(0,0,87,'#cb9845')+circle(0,0,83,deep)+circle(0,0,76,milk)+circle(0,0,72,deep);
s+=blob('M-54 -3H54Q45 36 15 41H-15Q-45 36 -54 -3Z',milk);
s+=seg('M-56 -7H56M-21 46H21',milk,5)+seg('M-43 8Q0 11 43 8M-32 23Q-1 29 32 23',red,5);
for(let i of [-21,0,21])s+=seg('M'+i+' -20q-10 -11 0 -18q7 -7 1 -15',milk,5);
return s+'</g>'}
function shop(){let s=rect(0,0,2048,256,'#512a1c')+rect(4,4,2040,248,'#753021',9)+rect(9,8,2030,240,milk,6)+rect(14,13,2020,230,red,4)+rect(23,22,2002,212,'#daa557',1)+rect(26,25,1996,206,red);for(let side of [0,1]){s+='<g transform="'+(side?'translate(2048 0) scale(-1 1)':'')+'">'+bowl(172);
for(let x of [43,258])for(let y of [92,111,130,149,168]){let a=Math.abs(130-y)*.82;s+=seg('M'+(x===43?x+a:x-a)+' '+y+'H'+(x===43?92:309-a),milk,5)}
s+='</g>'}
chars.forEach((d,i)=>{let x=346+i*235,y=34+[2,-1,1,2,1,0][i],a=[-1,-.4,-.8,-.1,.7,.1][i];s+='<g transform="translate('+x+' '+y+') scale(1.83 1.84) rotate('+a+' 50 50)" fill-rule="evenodd"><path transform="translate(3 4)" d="'+d+'" fill="#522a1e" stroke="#522a1e" stroke-width="2"/><path transform="translate(1.7 1.7)" d="'+d+'" fill="#eba944"/><path d="'+d+'" fill="#fff0bd"/></g>'});for(let x of [36,715,1340,2010])for(let y of [37,219])s+=rivet(x,y,5);return svg(2048,256,s)}
function menu(){let s=rect(0,0,440,640,'#d3b589')+rect(8,7,423,626,'#f0d8a7')+rect(20,23,400,594,'#a64431')+rect(23,26,394,588,'#f2e0b4');s+=text(224,110,'今日供应',68,red,'Serif',700,10,1)+seg('M42 136H396M42 143H396',red,3);
const rows=[['热干面','三角六分'],['面　窝','一角二分'],['汽　水','二角三分']];
for(let i=0;i<3;i++){let y=230+i*101;let [item,price]=rows[i];s+=text(115,y,item,48,ink,'Serif',700,0,.7)+text(309,y,price,42,ink,'Serif',700,0,.4)+seg('M42 '+(y+25)+'h355','#bb945e',1);}
s+=text(222,531,'空瓶退五分',39,'#8b3026','Serif',700,10)+seg('M42 563H396',red,2)+text(226,599,'台北路早点铺',24,red,'Sans',700,7);for(let x of [37,403])for(let y of [43,596])s+=rivet(x,y,5);return svg(440,640,s)}
function lemon(x,y,r){let s='<g transform="translate('+x+' '+y+') scale('+(r/73)+')">'+circle(0,0,73,'#d48119')+circle(0,0,70,'#f8c42e')+circle(0,0,62,'#fff5c7');for(let i=0;i<9;i++){s+='<g transform="rotate('+i*40+')">'+blob('M3 -8L7 -54Q23 -55 30 -46L7 -6Z','#f9bb24')+seg('M12 -25L20 -40','#fae275',3)+'</g>'}return s+'</g>'}
function ad(){let s=rect(0,0,440,640,'#f2e4b9')+rect(12,12,416,616,'#32787c')+rect(16,16,408,608,'#7bbeb4');s+=circle(210,306,181,'#f4e29c');let rays='';for(let i=0;i<26;i++)rays+='<path transform="rotate('+(i*13.85)+')" d="M0 0L-8 -178L10 -178Z" fill="#eda855" opacity=".72"/>';s+='<g transform="translate(210 306)">'+rays+'</g>';
s+=rect(16,352,408,272,'#26686d');for(let i=0;i<25;i++){let x=30+R()*360,y=375+R()*162;s+=seg('M'+x+' '+y+'h'+Math.min(420-x,16+R()*58),'#73b2aa',4)}
// Stylised steel truss bridge and riverbank, within a flat period print palette.
s+=seg('M17 334H423M17 348H423','#24434a',7);for(let i=0;i<9;i++)s+=seg('M'+(18+i*45)+' 332l22 -24l22 24','#25434a',6);s+=seg('M39 307H400','#23434a',4);for(let x of [42,130,222,309,396])s+=rect(x-6,348,12,25,'#24434a');s+=text(228,115,'滨江牌',82,'#fff5ce','Serif',700,15,4)+text(225,111,'滨江牌',82,'#ab3425','Serif',700,15,3);
s+='<g transform="translate(268 322) rotate(13)">';
s+=blob('M-28 -173H28L29 -107C31 -56 69 -66 69 4L69 163Q69 190 49 190H-49Q-69 190 -69 163V4C-69 -66 -31 -56 -29 -107Z','#1b4544')+blob('M-22 -163H22L23 -98C23 -62 63 -58 63 2V158Q63 182 46 182H-46Q-63 182 -63 158V2C-63 -58 -23 -62 -23 -98Z','#f6e3a7');
s+=blob('M-20 -83H20C30 -61 58 -49 58 4V157Q58 177 42 177H-42Q-58 177 -58 157V4C-58 -49 -30 -61 -20 -83Z','#d5872c');
s+=seg('M-10 -151L-12 -99Q-11 -83 -35 -56Q-49 -38 -47 -10L-47 155','#ffedab',8)+seg('M15 -146V-111M44 6V147','#ae5526',7);
s+=rect(-36,-184,72,20,'#a83621',3)+rect(-37,-184,74,4,milk)+rect(-33,-161,66,11,deep,4);
for(let i=0;i<8;i++)s+=rect(-31+i*8,-180,3,15,'#ef9951');
for(let i=0;i<20;i++){let x=-39+R()*77,y=-31+R()*160;s+=circle(x,y,1.2+R()*2,milk)}
s+=rect(-62,13,124,105,milk,5)+rect(-62,16,124,8,red)+rect(-62,107,124,8,red)+text(0,69,'滨江',45,red,'Serif',700,2,1)+text(1,99,'柠檬汽水',21,deep,'Sans',700,2);s+='</g>';
s+=blob('M131 452Q34 413 22 358Q112 374 131 452Z','#234d3e')+blob('M135 448Q79 390 135 349Q154 398 135 448Z','#3d724b')+seg('M44 381L128 449M130 436L134 369','#b0c268',3);
s+=lemon(113,458,78)+lemon(175,494,48);s+=rect(16,527,408,97,'#ae3728')+text(225,599,'柠檬汽水',64,milk,'Serif',700,17,2);return svg(440,640,s)}
// Finite flecks, rain tracks, humidity stains and registering/handling marks. Deterministic spatial noise.
const hash=(x,y)=>{let n=Math.imul(x|0,12371289)^Math.imul(y|0,45678127);n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296};
function noi(x,y){let a=Math.floor(x),b=Math.floor(y),s=x-a,t=y-b;s=s*s*(3-2*s);t=t*t*(3-2*t);return (hash(a,b)*(1-s)+hash(a+1,b)*s)*(1-t)+(hash(a,b+1)*(1-s)+hash(a+1,b+1)*s)*t}
const clamp=(v)=>Math.max(0,Math.min(255,Math.round(v)));
async function finish(name,src){
fs.writeFileSync(name+'.svg',src);
let {data,info:{width:w,height:h}}=await sharp(Buffer.from(src)).removeAlpha().raw().toBuffer({resolveWithObject:true});let paper=name!=='sign';
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
let i=(y*w+x)*3,edge=Math.min(x,w-1-x,y,h-1-y),coarse=noi(x/47,y/53),fine=noi(x/2,y/2),ragged=noi(x/10,y/7),spit=noi(x/4,y/17);
let n=(coarse-.5)*19+(fine-.5)*15+(ragged-.5)*8+(R()-.5)*(paper?21:15)-Math.max(0,.34-spit)*24;
let chipStrength=0;if(paper){let crease=(t)=>Math.exp(-Math.abs(t)/2.2)*Math.sign(t);n+=crease(y-h/2+ragged*1.5)*36+crease(x-w/2+spit)*17-13*Math.pow(1-edge/h,28);if(fine<.11)n-=19;if((ragged*.4+fine*.6)>.80)n-=17}
else{n+=8*Math.sin(y/h*Math.PI)-15*Math.exp(-edge/9);let ca=ragged*.27+fine*.36+spit*.15+coarse*.22;chipStrength=Math.min(.93,Math.max(0,(ca-.777+Math.exp(-edge/19)*.13)*18));n-=Math.max(0,noi(x/4,y/77)-.65)*34*(1-y/h)}
let a=paper?[92,50,31]:[72+ragged*46,45+spit*32,32+coarse*22];for(let j=0;j<3;j++){let c=data[i+j];data[i+j]=clamp((c*.96+(c<200?8:3)+n*(j===2?1.15:1))*(1-chipStrength)+a[j]*chipStrength)}
}
await sharp(data,{raw:{width:w,height:h,channels:3}}).webp({quality:88,smartSubsample:true}).toFile(name+'.webp');
}
(async()=>{await finish('sign',shop());await finish('menu',menu());await finish('poster',ad());await sharp({create:{width:1120,height:880,channels:3,background:'#222321'}}).composite([{input:await sharp('sign.webp').resize(1088).png().toBuffer(),left:16,top:20},{input:'menu.webp',left:90,top:196},{input:'poster.webp',left:590,top:196}]).png().toFile('proof.png')})()
