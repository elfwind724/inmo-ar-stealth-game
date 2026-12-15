// Arena commentary is presented as projected game subtitles, not real speech.
const LINE={
  scout:{intro:['遭了，被你看到咯！','你看得到我不？','来嘛，跟得上不？'],dock:['等哈，充个电！','我就眯一哈。','电量告急！'],charge:['充一哈，马上来。','别急，跑得脱。'],warn:['哎，看脚下！','试试躲不躲得开。']},
  sentry:{intro:['站台裁判，就位！','本层校验，开始！','团建也要讲规矩嘛。'],charge:['系统歇口气。','电量慢慢回来了。'],warn:['光圈来了，看脚下。','注意，倒数！']},
  guard:{intro:['这局不让分哈。','我去隔壁看一眼。','搭子，准备好没？'],move:['换个位置再来。','这边来试试！'],dock:['我歇一哈。'],charge:['别催，补能中！','等我满格嘛。'],warn:['走位走起！','来，躲个光圈。']},
  boss:{intro:['到顶了？签个到先。'],charge:['别忙，我喝口水。','歇一哈，不算认输。'],warn:['预备，看看脚下！','这一圈有点大哦。'],phase:['莫慌，我还有第二套！','最后一轮，动起来！']},
};
const rank={intro:1,move:1,charge:2,dock:2,warn:3,phase:4};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createBubbles(THREE,root,camera){
  const layer=root.ownerDocument.createElement('div');layer.className='ar-bubbles';layer.setAttribute('aria-hidden','true');
  const slots=Array.from({length:3},()=>{
    const el=layer.ownerDocument.createElement('span');el.className='ar-bubble';el.hidden=true;layer.append(el);return el;
  });
  root.append(layer);
  const vec=new THREE.Vector3(),cache=new Map();
  let wraps=0,seed=0,lastTime=0;
  function reset(){cache.clear();wraps=0;seed++;lastTime=0;for(const el of slots)el.hidden=true;}
  function clear(){for(const el of slots)el.hidden=true;}
  function speak(bot,record,key,now){
    const bank=LINE[bot.type]?.[key];
    if(!bank)return;
    if(now<(record.next??0)&&key!=='phase'&&!(key==='warn'&&record.kind==='intro'))return;
    const i=key==='phase'?(bot.phase-2):((wraps++ + (bot.index??0)*3 + seed) % bank.length);
    record.line=bank[clamp(i,0,bank.length-1)];record.kind=key;record.until=now+(key==='phase'?2.5:1.9);record.next=now+(key==='intro'?3.1:4.9);
  }
  function update(state,opts={}){
    if(state.cleared||state.dead){clear();return;}
    const now=state.time;
    if(now<lastTime)reset();
    lastTime=now;
    const w=root.clientWidth,h=root.clientHeight;
    if(w<150||h<140){clear();return;}
    camera.updateMatrixWorld();
    const chosen=[];
    for(const bot of state.bots){
      if(bot.hp<=0){cache.delete(bot);continue;}
      let rec=cache.get(bot);
      if(!rec){rec={phase:1,behavior:'',wind:false,next:0,until:0,introduced:false};cache.set(bot,rec);}
      const dist=Math.hypot(bot.x-state.x,bot.z-state.z);
      if(!bot.visible||dist>23)continue;
      vec.set(bot.x,bot.y+(bot.type==='boss'?1.27:.87),bot.z).project(camera);
      if(!Number.isFinite(vec.z)||vec.z<=-1||vec.z>=1||Math.abs(vec.x)>.86||Math.abs(vec.y)>.79)continue;
      if(!rec.introduced){rec.introduced=true;speak(bot,rec,'intro',now);}
      if(bot.phase>rec.phase&&bot.type==='boss')speak(bot,rec,'phase',now);
      else if(bot.windup>.01&&!rec.wind)speak(bot,rec,'warn',now);
      else if(bot.behavior!==rec.behavior&&['dock','charge','move'].includes(bot.behavior))speak(bot,rec,bot.behavior,now);
      rec.phase=bot.phase;rec.behavior=bot.behavior;rec.wind=bot.windup>.01;
      if(now<rec.until){
        const x=clamp((vec.x*.5+.5)*w,Math.min(78,w*.2),w-Math.min(78,w*.2));
        const y=clamp((.5-vec.y*.5)*h-6,49,h*.75);
        if(Math.abs(x-w*.5)<Math.min(w*.19,112)&&Math.abs(y-h*.5)<42)continue;
        const topLeft=opts.mobile?Math.min(w*.38,175):220;
        if((x<topLeft&&y<110)||(x>w-100&&y<74)||(bot.type==='boss'&&Math.abs(x-w/2)<100&&y<122))continue;
        chosen.push({x,y,dist,rec});
      }
    }
    chosen.sort((a,b)=>(rank[b.rec.kind]??0)-(rank[a.rec.kind]??0)||a.dist-b.dist);
    const shown=[];
    for(const c of chosen){
      if(shown.some(s=>Math.abs(s.x-c.x)<(opts.mobile?105:136)&&Math.abs(s.y-c.y)<39))continue;
      shown.push(c);if(shown.length>=(opts.mobile?2:3))break;
    }
    slots.forEach((el,i)=>{
      const a=shown[i];el.hidden=!a;
      if(a){if(el.textContent!==a.rec.line)el.textContent=a.rec.line;el.dataset.tone=a.rec.kind;el.style.transform='translate3d('+Math.round(a.x)+'px,'+Math.round(a.y)+'px,0) translate(-50%,-100%)';}
    });
  }
  return {reset,update,clear,destroy:()=>layer.remove()};
}
