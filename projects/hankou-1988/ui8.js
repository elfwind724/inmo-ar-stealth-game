// 1988 • ink, enamel and dial glass. This module observes the existing game
// controls, never owns a chapter, a save field, a camera or an animation loop.
const inks = {
  '打雪仗':'snow', '辨街声':'wave', '踢毽子':'feather', '拍洋画':'cards',
  '接单':'tool', '打珠子':'marbles', '拌热干面':'bowl', '公交':'bus',
  '约伴':'crew', '买东西':'store', '拾取':'ticket', '报名':'flag', '歇脚':'crew'
};
function mark(node,name){
  if(node && node.dataset.ink8!==name) node.dataset.ink8=name;
}
function hot(node,key){
  if(!node)return;
  node.setAttribute('aria-keyshortcuts',key);
  node.dataset.key8=key==='Space'?'空格':key;
}
function el(type,cls,text){
  const node=document.createElement(type);node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function watch(node,fn,opts={childList:true}){
  if(!node)return;
  fn();new MutationObserver(fn).observe(node,opts);
}
function wireMap(hud){
  const guide=hud.querySelector('.guide'), tray=guide?.querySelector('.utility');
  const map=guide?.querySelector('#map'), view=tray?.querySelector('#viewpoint');
  if(!map || !view)return;
  const dial=el('button','dial8'), toggle=el('button','tune8','调节');
  const row=el('div','knobs8'),legend=el('div','mapKey8');
  dial.type=toggle.type='button';
  mark(toggle,'tune');
  tray.id='tuner8';legend.id='mapKey8';
  toggle.setAttribute('aria-controls',tray.id);
  toggle.setAttribute('aria-label','调节声音、音乐和天气，查看手记');
  dial.setAttribute('aria-controls',legend.id);
  for(const [kind,text] of [['route','引路线'],['main','主线'],['bus','车站'],['ride','骑行'],['work','手艺'],['play','玩乐']]){
    legend.append(el('span','key8-'+kind,text));
  }
  map.before(dial);dial.append(map);row.append(view,toggle);
  tray.before(legend,row);
  function set(which){
    const full=which===dial,show=which===toggle;
    guide.dataset.mode8=full?'map':show?'tray':'idle';
    legend.hidden=!full;tray.hidden=!show;
    dial.setAttribute('aria-expanded',String(full));
    dial.setAttribute('aria-label',full?'收起街区地图':'放大街区地图和图例');
    dial.title=dial.getAttribute('aria-label');
    toggle.setAttribute('aria-expanded',String(show));
  }
  set();
  for(const b of [dial,toggle])b.addEventListener('click',()=>set(b.getAttribute('aria-expanded')==='true'?null:b));
  // The drawer is not a pause menu. Movement and camera dragging outside it
  // should work on the same initial gesture that closes it.
  function outside(e){if(guide.dataset.mode8!=='idle'&&!guide.contains(e.target))set();}
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('focusin',outside,true);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||guide.dataset.mode8==='idle'||hud.hidden||document.querySelector('dialog[open]'))return;
    const b=guide.dataset.mode8==='tray'?toggle:dial;
    set();e.preventDefault();e.stopPropagation();b.focus({preventScroll:true});
  },true);
  watch(document.body,()=>{
    const hidden=hud.hidden||document.body.classList.contains('r7-playing')||document.body.classList.contains('snowfight8-active');
    if(hidden&&guide.dataset.mode8!=='idle')set();
  },{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>{if(hud.hidden)set();}).observe(hud,{attributes:true,attributeFilter:['hidden']});
}
function wireSnow(){
  const hud=document.querySelector('.snowHud8'),score=hud?.querySelector('.snowScore8');
  if(!score)return;
  const power=hud.querySelector('.snowPower8'),note=hud.querySelector('.snowNote8');
  const board=el('div','duel8'),ours=el('b','ours8'),theirs=el('b','theirs8'),clock=el('strong','clock8'),cover=el('span','shelter8');
  // Keep the engine's complete, human-readable score in the accessibility tree.
  board.setAttribute('aria-hidden','true');
  board.append(ours,clock,theirs,cover);
  score.after(board);board.hidden=true;
  watch(score,()=>{
    const m=/^你 (\d+) : (\d+) 阿燕 · (\d+) 秒 · (.+)$/.exec(score.textContent);
    score.classList.toggle('ui8-sr',!!m);board.hidden=!m;
    if(!m)return;
    ours.textContent='小满 '+m[1];theirs.textContent=m[2]+' 阿燕';
    clock.textContent='0:'+m[3].padStart(2,'0');
    board.dataset.rush=String(Number(m[3])<=8);
    cover.textContent=m[4];mark(cover,m[4]==='掩护中'?'shield':m[4]==='站姿'?'player':'alert');
  });
  if(power){
    const meter=el('div','pitch8'),lg=el('span','pitchLabel8','轻投');
    lg.setAttribute('aria-hidden','true');power.setAttribute('aria-label','雪球蓄力，八成起可重投');
    hud.append(meter);meter.append(lg,power);
    // Read only at actual changes; the native meter remains the single source of power.
    let last='';
    watch(power,()=>{
      const state=power.value<=0?'rest':power.dataset.heavy==='true'?'heavy':'light';
      if(last===state)return;
      last=state;meter.dataset.throw8=state;
      lg.textContent=state==='heavy'?'重投 · 2 分':'轻投 · 1 分';
    },{attributes:true,attributeFilter:['value']});
  }
  if(note){
    note.setAttribute('role','status');note.setAttribute('aria-atomic','true');
    let timer=0;
    watch(note,()=>{
      clearTimeout(timer);note.classList.remove('quiet8');
      if(!hud.querySelector('.snowRetry8')?.hidden)return;
      timer=setTimeout(()=>note.classList.add('quiet8'),note.textContent.length>34?8000:3600);
    });
  }
}
function wireTickets(){
  const book=document.querySelector('#life7 .l7-book');
  if(!book)return;
  const tabs=[...book.querySelectorAll('.l7-tab')],sheet=book.querySelector('.l7-sheet');
  tabs.forEach((tab,i)=>mark(tab,['ticket','calendar','wave'][i]));
  if(!sheet)return;
  // The tab's content is redrawn by life7. Delegate, don't retain stale cards.
  watch(sheet,()=>{
    const page=tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    book.dataset.page8=String(page);
    for(const b of sheet.querySelectorAll('.l7-route'))mark(b,b.dataset.track?'wave':'pin');
  });
  book.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!/^Arrow/.test(e.key))return;
    const which=tabs.indexOf(e.target);
    if(which>=0){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        const next=tabs[(which+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length];
        next.click();next.focus();
      }else if(e.key==='ArrowDown')sheet.querySelector('.l7-route')?.focus();
      else return;
    }else{
      const items=[...sheet.querySelectorAll('.l7-route')],idx=items.indexOf(e.target);
      if(idx<0)return;
      const cols=getComputedStyle(sheet).gridTemplateColumns;
      const stride=cols&&cols!=='none'?cols.trim().split(/\s+/).length:1;
      const next=idx+({ArrowUp:-stride,ArrowDown:stride,ArrowLeft:-1,ArrowRight:1})[e.key];
      if(next<0)tabs.find(b=>b.getAttribute('aria-pressed')==='true')?.focus();
      else items[next]?.focus();
    }
    e.preventDefault();e.stopPropagation();
  });
}
export function installUI8(){
  if(typeof document==='undefined'||typeof MutationObserver==='undefined'||!document.createElementNS||!document.documentElement?.style)return;
  const by=id=>document.getElementById(id),hud=by('hud');
  if(!hud?.querySelectorAll||hud.dataset.ui8)return;
  hud.dataset.ui8='on';
  const glyphs={
    '#activityBook8':'ticket','#guideStatus8':'pin','#tourView':'map','#journal88Button':'player',
    '#book':'book','#viewpoint':'eye','#weather':'weather','#music':'music','#audio':'audio',
    '#replay':'replay','#ride':'cycle','#interact':'talk','.statusline':'tape',
    '.snowExit8':'back','.snowCenter8':'aim','.snowCrouch8':'duck','.snowTilt8':'tilt',
    '.snowHold8':'throw','.snowRetry8':'replay','.l7-exit':'back','.j88-close':'back',
    '#journal88 [data-tab=player]':'player','#journal88 [data-tab=bag]':'ticket',
    '#journal88 [data-tab=collection]':'stamp','#journal88 [data-tab=challenge]':'flag',
    '#journal88 [data-tab=skills]':'tool','#journal88 [data-tab=shop]':'store'
  };
  for(const [q,name] of Object.entries(glyphs))mark(document.querySelector(q),name);
  for(const [id,k] of Object.entries({ride:'F',replay:'R',interact:'E',audio:'M',music:'B',weather:'G',viewpoint:'V',activityBook8:'L',journal88Button:'J'}))hot(by(id),k);
  hot(document.querySelector('.snowCrouch8'),'C');hot(document.querySelector('.snowHold8'),'Space');
  for(const id of ['interact','ride','audio','music']){
    const b=by(id);
    watch(b,()=>{
      const s=b.textContent;
      if(id==='interact'){
        mark(b,inks[s]||'talk');
        const next=b.disabled?'far':'near';
        if(hud.dataset.range8!==next)hud.dataset.range8=next;
      }else if(id==='ride')mark(b,s==='下车'?'walk':'cycle');
      else {
        const off=s.endsWith('关');
        mark(b,off?'mute':id);b.setAttribute('aria-pressed',String(!off));
      }
    });
  }
  wireMap(hud);wireSnow();wireTickets();
}
