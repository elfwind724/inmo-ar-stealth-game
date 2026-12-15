export const tapeSpot8={id:'tape8',name:'江边录音摊 · 辨街声',x:65.9,z:12.5};
const tracks=[
 {id:'vendor1',name:'过早摊',sign:'早',hint:'热气就往搪瓷碗上钻，还听得到招呼客人。'},
 {id:'vendor2',name:'冰棒车',sign:'冰',hint:'沿路叫卖，木箱里是用纸包起来的凉食。'},
 {id:'vendor3',name:'磨剪子',sign:'磨',hint:'拖得蛮长的一声吆喝，手上做的是刀剪活。'},
 {id:'wharf-hankou',name:'江边码头',sign:'船',hint:'是水拍岸脚的响，也有远一点的发动机声。'},
];
export const tapeOrder8=n=>[0,1,2,3].map(i=>(i*(n%2?3:1)+Math.floor(n/2))%4);
export function createTape8({onOpen=()=>{},onClose=()=>{},onComplete=()=>{},muted=()=>false}={}){
 const el=(tag,cls,label)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(label)x.textContent=label;return x;};
 const button=(cls,label)=>{const x=el('button',cls,label);x.type='button';return x;};
 const d=el('dialog','tape8');d.setAttribute('aria-label','小满的录音台');document.body.append(d);
 const header=el('header'),label=el('small','','小满的录音台 · 江边'),title=el('h2','','盲听一盘汉口');header.append(label,title);
 const deck=el('div','tapeDeck8'),face=el('div','tapeFace8'),counter=el('strong','tapeCounter8');deck.append(face,counter);
 face.append(el('i','spool8'),el('span','','街声小样'),el('i','spool8'));
 const player=el('div','tapeControl8'),play=button('tapePlay8','试听这一段'),help=button('tapeHelp8','看文字线索');player.append(play,help);
 const hint=el('p','tapeHint8');hint.setAttribute('aria-live','polite');hint.hidden=true;
 const choice=el('div','tapeChoices8');
 const buttons=tracks.map((t,i)=>{const b=button('tapePick8',t.name);b.onclick=()=>pick(i);choice.append(b);return b;});
 const result=el('p','tapeResult8');result.setAttribute('role','status');
 const ft=el('footer'),exit=button('tapeExit8','回江边'),next=button('tapeNext8','下一段');ft.append(exit,next);
 d.append(header,deck,player,hint,choice,result,ft);
 let run=-1,idx=0,score=0,order=[],clip=null,stopTimer=0,answered=false,assisted=false,recorded=false,former=null;
 function stop(){if(clip){clip.pause();clip=null;}clearTimeout(stopTimer);stopTimer=0;d.classList.remove('is-playing');}
 function draw(){
  const done=idx===tracks.length;
  counter.textContent=done?'录完了 · '+score+' / '+tracks.length:'编号 '+String(idx+1).padStart(2,'0')+' / '+tracks.length;
  play.disabled=done||answered;help.disabled=done||answered;
  for(const b of buttons)b.disabled=done||answered;
  next.hidden=!answered&&!done;next.textContent=done?'换一盘再猜':idx===tracks.length-1?'结账':'下一段';
  hint.hidden=!assisted||done;hint.textContent=done?'':tracks[order[idx]].hint;
 }
 function reset(){stop();run++;idx=score=0;assisted=answered=recorded=false;order=tapeOrder8(run);result.textContent='先试听再选街声。答对得 1 分，用文字线索也能完成。';draw();}
 function pick(i){
  if(answered||idx>=tracks.length)return;
  stop();answered=true;
  if(order[idx]===i){score++;result.textContent='对路，就是「'+tracks[i].name+'」。';}
  else result.textContent='这一段是「'+tracks[order[idx]].name+'」，下一段再辨。';
  draw();next.focus();
 }
 play.onclick=()=>{
  if(answered||idx>=tracks.length)return;
  stop();if(muted()){assisted=true;draw();return;}
  const track=tracks[order[idx]];
  const a=clip=new Audio('./audio/'+track.id+'.mp3');a.volume=.64;
  a.addEventListener('ended',stop,{once:true});d.classList.add('is-playing');
  a.play().catch(()=>{if(clip===a){stop();assisted=true;draw();}});
  stopTimer=setTimeout(()=>{if(clip===a)stop();},6500);
 };
 help.onclick=()=>{assisted=!assisted;draw();};
 next.onclick=()=>{
  if(idx>=tracks.length){reset();play.focus();return;}
  if(!answered)return;
  idx++;assisted=false;answered=false;
  if(idx===tracks.length){
    const won=score===tracks.length;
    result.textContent=won?'四段都没猜错。小满给这盒带子写了个名：「街声档案」。':'四段街声都过了一遍。翻一盘，就能再听。';
    if(!recorded){recorded=true;onComplete({won,score});}
  }else result.textContent='准备好就按试听。这一段可以重听。';
  draw();(idx<tracks.length?play:next).focus();
 };
 exit.onclick=()=>d.close();
 d.addEventListener('cancel',e=>{e.preventDefault();d.close();});
 d.addEventListener('close',()=>{stop();onClose();if(former?.isConnected&&!former.disabled)former.focus();});
 d.addEventListener('keydown',e=>{if(e.code==='Escape')return;e.stopPropagation();if(/^Digit[1-4]$/.test(e.code)){e.preventDefault();pick(Number(e.code.at(-1))-1);}});
 return {isOpen:()=>d.open,open(trigger){if(d.open)return;former=trigger;reset();onOpen();d.showModal();play.focus();},close(){if(d.open)d.close();}};
}
