// Arena commentary is presented as projected game subtitles, not real speech.
const LINE={
  scout:{intro:['嘘，我是来摸鱼的。','行政来签到咯！','今天不许扣我绩效！'],dock:['等哈，我补点颜料！','蹲一哈，腿有点酸。','这个颜色没带够。'],charge:['等我换个颜色。','刚才差一点，哎呀。'],warn:['服装组，上色了哈！','看看你的脚下。']},
  sentry:{intro:['我是财务，颜料省到用！','计分员也上场了。','今天只算分，不算账。'],charge:['我核对一下彩弹。','补色中，暂停营业。'],warn:['这一分我记到的！','前方彩漆，注意！']},
  guard:{intro:['谁带的奶茶？留我一杯。','我们组不垫底哈！','等会儿合影站哪边？'],move:['换边，换边！','我从这边过来。'],dock:['歇一哈，别催。'],charge:['等我补个色！','颜料不算报销吗？'],warn:['来嘛，最后一分！','别让这颜色沾上！']},
  boss:{intro:['今天不谈工作，赢我再说。'],charge:['我先喝口水，你也别急。','休息半拍，再来。'],warn:['专心看地上的色圈。','这一轮不许让着我！'],phase:['莫慌，我还有第二套！','最后一轮，赢了算你的！']},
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
      // Do not leave a recharge line covering the interruption badge.
      if(bot.refillInterrupted&&bot.stagger>0&&bot.rest>0){rec.until=0;rec.behavior=bot.behavior;continue;}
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
