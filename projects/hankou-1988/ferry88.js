// The same vessel, bow, wake, bridge clearances and berthing curve as world.js.
// This is a compressed scenic loop, not a modern sightseeing itinerary or a new district.
export function createFerry88({W,S,camera,rpg,horn,actor,shadow,canBoard,onBoard,onExit,notify,clear}){
 const fare=8, duration=29, cycle=W.voyageSeconds, ship=W.ship;
 let active=false, elapsed=0, offset=0, angle=0, tilt=0, view=0, drag=null, last='', lastTime=-1;
 const make=(p,tag,name,label='')=>{
   const node=document.createElement(tag);node.className=name;node.textContent=label;
   if(tag==='button')node.type='button';p.append(node);return node;
 };
 const host=document.body;
 const style=make(document.head||host,'style','ferry88Style');
 style.textContent=`
 .fr88buy,.fr88{position:fixed;z-index:18;color:#faecd0;font:600 15px/1.5 system-ui,sans-serif}
 .fr88buy[hidden],.fr88[hidden]{display:none!important}
 .fr88buy{left:max(15px,env(safe-area-inset-left));top:43%;padding:10px 15px;min-height:46px;
 background:#143b39f5;border:1px solid #fed88c;box-shadow:0 3px 13px #0d272765;border-radius:5px;letter-spacing:.035em}
 .fr88{z-index:35;inset:0;touch-action:none;display:flex;flex-direction:column;justify-content:space-between;
 padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));
 background:linear-gradient(#0d282870,transparent 25%,transparent 72%,#0c232687);cursor:grab}
 .fr88top,.fr88low{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
 .fr88top strong{font-size:17px;letter-spacing:.09em;text-shadow:0 1px 4px #0f2828}
 .fr88 button{font-size:14px;min-height:44px;padding:6px 15px;background:#102f2ced;border:1px solid #ffe3a8b5;border-radius:5px}
 .fr88 .fr88exit{color:#183b38;background:#fae0a6}
 .fr88low{max-width:750px;width:100%;margin:0 auto;background:#082624e8;border-top:2px solid #debb75;padding:12px 16px;cursor:default;box-sizing:border-box}
 .fr88msg{flex:1;min-width:140px}
 .fr88phase{font-size:13px;color:#ffd891;margin-bottom:3px}
 .fr88track{position:absolute;height:3px;top:0;left:0;background:#f8ce83;pointer-events:none}
 @media(max-width:540px){.fr88low{gap:6px;padding:10px 12px}.fr88msg{flex-basis:100%}.fr88top strong{font-size:15px}.fr88 .fr88exit{margin-left:auto}.fr88buy{font-size:14px;padding:9px 12px}}
 @media(max-height:430px){.fr88{padding-top:6px;padding-bottom:7px}.fr88low{padding:6px 10px;font-size:13px}.fr88buy{top:38%;font-size:13px}}
 `;
 const buy=make(host,'button','fr88buy','乘船绕江 · 8 分');buy.hidden=true;
 buy.title='从码头出发，绕行一圈回到原地。船票是游戏定价。';
 const pane=make(host,'section','fr88');pane.hidden=true;
 pane.setAttribute('aria-label','绕江短程 · 在原码头下船');
 const track=make(pane,'div','fr88track'),top=make(pane,'div','fr88top');
 make(top,'strong','','汉口  /  江上');
 const switcher=make(top,'button','fr88view','看船尾');
 const low=make(pane,'div','fr88low'),msg=make(low,'div','fr88msg');
 const phase=make(msg,'div','fr88phase'),words=make(msg,'div','fr88story');
 words.setAttribute('aria-live','polite');
 const leave=make(low,'button','fr88exit','跳过航程并下船');
 // world.js: berth occupies [11,21] in each cycle. Begin just before departure,
 // arrive 2 seconds into the next berth, hold there until explicit disembarkation.
 const voyage=()=>19+(cycle-6)*Math.min(1,elapsed/duration);
 const clock=t=>active?voyage():t+offset;
 const near=()=>!!ship&&Number.isFinite(cycle)&&S.started&&!S.ride&&
    Math.hypot(S.x-68.7,S.z)<6.3&&(!canBoard||canBoard());
 const eye=camera.position.clone(),toward=eye.clone();
 function renderDeck(){
    if(actor)actor.visible=false;if(shadow)shadow.visible=false;
    ship.updateMatrixWorld(true);
    const front=view===0;
    eye.set(front?-.79:1.16,front?3.04:3.03,front?-10.13:10.29);
    const yaw=angle+(front?0:Math.PI);
    toward.set(eye.x+Math.sin(yaw)*16,eye.y-2.1+tilt,eye.z-Math.cos(yaw)*16);
    camera.position.copy(eye.applyMatrix4(ship.matrixWorld));
    camera.lookAt(toward.applyMatrix4(ship.matrixWorld));
 }
 function board(){
    if(active||!near())return false;
    const paid=rpg.trip('ferry88',fare);
    if(!paid.ok){notify?.(paid.message);return false;}
    active=true;elapsed=0;angle=0;tilt=0;view=0;last='';lastTime=-1;
    buy.hidden=true;pane.hidden=false;switcher.textContent='看船尾';leave.textContent='跳过航程并下船';
    clear?.();onBoard?.();horn?.();switcher.focus();
    return true;
 }
 function disembark(){
    if(!active)return;
    elapsed=duration;offset=voyage()-S.t;
    active=false;drag=null;pane.hidden=true;
    if(actor)actor.visible=true;if(shadow)shadow.visible=true;
    clear?.();onExit?.();notify?.('靠岸了 · 回到汉口。船票记在手记里。');
    buy.hidden=!near();if(!buy.hidden)buy.focus();
 }
 function update(dt){
    if(!active){buy.hidden=!near();return;}
    renderDeck();
    const v=elapsed/duration, sec=Math.ceil(duration-elapsed);
    if(sec!==lastTime){
      lastTime=sec;
      phase.textContent=sec>0?'绕江返航  ·  约 '+sec+' 秒回原码头':'已靠岸  ·  汉口';
    }
    track.style.width=(100*v).toFixed(2)+'%';
    const sentence=v<.13?'船票剪了个角。拖动画面，听听江上的声音。':
      v<.34?'开船喽！一阵风把卖冰棒的吆喝声刮远了。':
      v<.49?'旁边的师傅攥着车把，生怕一会儿下船耽误上班。':
      v<.72?'桥底下，汽笛响一声，回过来又是一声。':
      v<.9?'小满想，原来站在船上，汉口是这个样子。':
      v<1?'船慢下来了。岸上那排房子又近了。':'船拢了。小满把票根夹进了本子。';
    if(last!==sentence){words.textContent=last=sentence;}
    if(elapsed>=duration){leave.textContent='下船';return;}
    if(elapsed<duration*.54&&elapsed+dt>=duration*.54)horn?.();
    elapsed=Math.min(duration,elapsed+Math.max(0,Math.min(.12,dt||0)));
 }
 buy.onclick=board;leave.onclick=disembark;
 switcher.onclick=()=>{view=1-view;angle=tilt=0;switcher.textContent=view?'看船头':'看船尾';};
 pane.addEventListener('pointerdown',e=>{
    if(!active||drag||e.target.tagName==='BUTTON')return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};pane.setPointerCapture?.(e.pointerId);
 });
 pane.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    angle=Math.max(-1.52,Math.min(1.52,angle+(e.clientX-drag.x)*.0065));
    tilt=Math.max(-6,Math.min(7,tilt-(e.clientY-drag.y)*.044));
    drag.x=e.clientX;drag.y=e.clientY;
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])pane.addEventListener(key,e=>{if(e.pointerId===drag?.id)drag=null;});
 window.addEventListener('keydown',e=>{
    if(!active||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='Escape'){e.preventDefault();disembark();}
    else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
       e.preventDefault();angle=Math.max(-1.52,Math.min(1.52,angle+(e.code==='ArrowLeft'?-.18:.18)));
    }
 });
 return {clock,update,board,disembark,get active(){return active;},get onboard(){return active;}};
}
