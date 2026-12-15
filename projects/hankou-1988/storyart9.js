// 汉口 · 一九八八 / 放映台
// Only a view of the existing line. This module owns no voices, saves or rewards.
// In particular, 爸爸的声音 is the recording, NOT the man who delivers it.
const cast9 = {
 '妈妈':'mother','妈':'mother','周姨':'aunt','师傅':'mechanic','修理师傅':'mechanic',
 '码头拐子':'dock','拐子':'dock','阿燕':'yan','铁头':'tietou','梅伢':'mei'
};
const backdropCast9 = {
 '没去送的那班船':'mother','跟妈妈说说话':'mother','一趟顺路的买卖':'aunt',
 '空瓶还要回家':'aunt','多出来的一颗螺丝':'mechanic','看看师傅在做什么':'mechanic',
 '跑船人的一面':'dock','托码头拐子捎回信':'dock'
};
const isHero9 = s => /^(?:林?小满|我)$/.test(s);
const isTape9 = s => /^(?:爸爸的声音|录音机|收录机|盒底)$/.test(s);
const who9 = raw => typeof raw==='string'?raw.split('｜')[0]:raw?.speaker;
function expression9(speaker,line,title){
  if(/下一趟|接你|我都找齐了|眼镜腿|安排好了|又在讲我爸|我亲手给他/.test(line))return 'hero-smile';
  if(/录音键|爸。是我|盖住|我这不就录下来了|江风里/.test(line))return 'hero-determined';
  if(/空磁带盒|生气|工钱|不转了|我收回|没听见你|我没去送|你跟你爸|听见冒|一手汗/.test(line))return 'hero-worried';
  if(title==='这一面，留给你' && isTape9(speaker))return 'hero-smile';
  return 'hero';
}
// The actor may react to someone else's line. Match story content, not
// line numbers: the optional marbles and street-sound conversations insert lines.
function reaction9(guest,line){
 if(guest==='mother'&&/生气|不转了|工钱|翻过来|你跟你爸|总要有个人/.test(line))return 'mother-worried';
 if(guest==='aunt'&&/要你自己|还漏了一样|捎上|修理铺把空瓶|嫌路远|剩两只/.test(line))return 'aunt-insistent';
 if(guest==='mechanic'&&/难怪|眼镜腿|开瓶盖|你倒蛮会/.test(line))return 'mechanic-smile';
 if(guest==='dock'&&/一手汗|亲手给他|莫把 B 面盖住/.test(line))return 'dock-concerned';
 if(guest==='yan'&&/较量|比赛|再来|动真格|小心/.test(line))return 'yan-determined';
 return guest;
}
export function storyFrame9({speaker='小满',line='',title='',lines=[]}={}){
 const hero=expression9(speaker,line,title);
 const guest=cast9[speaker]||lines.map(who9).map(s=>cast9[s]).find(Boolean)||backdropCast9[title]||'';
 const other=reaction9(guest,line);
 const source=speaker==='盒底'?'box':speaker==='爸爸的声音'?'tape':isTape9(speaker)?'radio':'';
 const focus=source?'prop':isHero9(speaker)||!other?'hero':'guest';
 const mode=speaker==='爸爸的声音'?'voice':source?'insert':other?'pair':'solo';
 return {hero,other,source,mode,focus};
}
const stages9=new WeakMap();
function el9(tag,cls){
 const n=document.createElement(tag);n.className=cls;return n;
}
function draw9(slot,key){
 if(slot.dataset.name===key)return;
 // A new guest must never briefly speak with the preceding guest's face.
 if(slot.dataset.name&&slot.dataset.name.split('-')[0]!==key.split('-')[0])slot.replaceChildren();
 slot.dataset.name=key;
 if(!key){slot.hidden=true;slot.replaceChildren();return;}
 const img=el9('img','still9');img.alt='';img.decoding='async';img.draggable=false;
 const swap=()=>{
   if(slot.dataset.name!==key)return;
   slot.replaceChildren(img);slot.hidden=false;
 };
 img.onload=swap;
 img.onerror=()=>{
   if(slot.dataset.name!==key)return;
   if(key.includes('-'))draw9(slot,key.split('-')[0]);
   else{slot.hidden=true;slot.replaceChildren();}
 };
 img.src='./art9/'+key+'.webp';
}
function prepare9(dialog){
 const stage=el9('div','stage9'),hero=el9('div','actor9 hero9'),guest=el9('div','actor9 guest9');
 const insert=el9('div','insert9'),prop=el9('div','prop9'),wheel=el9('div','wave9');
 const speech=dialog.querySelector('.speech88'),next=dialog.querySelector('#story88Next');
 stage.setAttribute('aria-hidden','true');
 for(const h of [3,6,14,8,23,31,12,18,7,24,10,16,28,10,19,31,18,6,16,7,5]){
   const bar=el9('i','');bar.style.height=h+'px';wheel.append(bar);
 }
 insert.append(prop,wheel);stage.append(guest,hero,insert);
 dialog.prepend(stage);dialog.classList.add('illustrated9');
 next?.setAttribute('aria-keyshortcuts','Enter Space ArrowRight');
 // Leave the native dialogue button, Escape and focus return in charge.
 dialog.addEventListener('keydown',e=>{
   if(e.key!=='ArrowRight'||e.repeat||e.altKey||e.metaKey||e.ctrlKey||!dialog.open)return;
   e.preventDefault();e.stopPropagation();next?.click();
 });
 // Tapping the picture or the subtitle works on a phone. Do not double-advance
 // on the existing real button or when the player scrolls a long translation.
 let tap=null;
 dialog.addEventListener('pointerdown',e=>{
   tap=e.button===0&&e.isPrimary!==false&&!e.target.closest?.('button')?
     {x:e.clientX,y:e.clientY,id:e.pointerId}:null;
 });
 dialog.addEventListener('pointercancel',()=>{tap=null;});
 dialog.addEventListener('click',e=>{
   if(!tap||!dialog.open||!e.detail||e.target.closest?.('button')){tap=null;return;}
   const small=Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<9;tap=null;
   if(small)next?.click();
 });
 const scene={stage,hero,guest,insert,prop,speech};
 dialog.addEventListener('close',()=>{tap=null;});
 stages9.set(dialog,scene);return scene;
}
export function updateStoryArt9({speaker,line,title,lines,dialog}={}){
 if(typeof document==='undefined'||!document.createElementNS)return;
 dialog=dialog||document.getElementById('story88');
 if(!dialog?.querySelectorAll||!dialog.prepend)return;
 const scene=stages9.get(dialog)||prepare9(dialog);
 const frame=storyFrame9({speaker,line,title,lines});
 const {hero,guest,insert,prop,speech}=scene;
 dialog.dataset.focus9=frame.focus;dialog.dataset.scene9=frame.mode;
 hero.dataset.lit=String(frame.focus==='hero'||frame.mode==='voice'||frame.mode==='solo');
 guest.dataset.lit=String(frame.focus==='guest');
 draw9(hero,frame.hero);draw9(guest,frame.other);
 insert.hidden=!frame.source;draw9(prop,frame.source);
 if(speech)speech.scrollTop=0;
 return frame;
}
