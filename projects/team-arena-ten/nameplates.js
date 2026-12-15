// Original nicknames for an imaginary office tournament. No employee data.
const handles = [
  '青柚','小满','阿梨','橙子','圆仔','米糕','南星','阿灿','竹青','小暑',
  '冬青','小鹿','麦芽','椰子','星河','阿岚','初七','芽芽','白果','泡芙',
  '云朵','满月','银杏','小禾','山茶','仔仔','团子','渔火','白桃','芝麻',
  '阿柠','小川','豆包','小七','清泉','西米','茶茶','小白','海盐','葡萄',
  '春笋','朝露','木棉','青豆','一诺','飞鱼','白露','山岚','石榴','榛果',
  '杏仁','云舟','天晴','白茶','芋圆','海棠','团圆','杨梅','南瓜','天蓝',
  '奶糖','布谷','西柚','北辰','拾光','花生','柚子','紫苏','行云','斑马',
  '柠茶','松柏','沙棠','池鱼','轻风','青橘','竹笋','山河','墨雨','柿子',
  '月饼','桂圆','春雨','江月','香草','彩虹','松子','松果','清风','石头',
  '雨点','满贯','糯米','小九','千帆','山竹','小熊','八月','青苔','布丁'
];
const extraPrefix=['阿','小','大','双','半','蓝','花','金','竹','米'];
const extraNames=['团团','一枝','十月','小桥','田田','远远','暮暮'];
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const setFlag=(el,name,val)=>{if(el.hasAttribute(name)!==!!val)el.toggleAttribute(name,!!val);};
const size={scout:.976,sentry:1,guard:1.037,boss:1.085};

// In addition to the game's own visibility test, reject a name if the upper
// part of the model is obscured by the level's solid office partitions.
function obscured(eye,x,y,z,blocks){
  const dx=x-eye.x, dz=z-eye.z, dy=y-eye.y;
  for(const box of blocks){
    if(box.h<Math.min(y,eye.y))continue;
    let from=0,to=1;
    if(Math.abs(dx)<1e-7){if(eye.x<box.l||eye.x>box.r)continue;}
    else {
      const l=(box.l-eye.x)/dx,r=(box.r-eye.x)/dx;
      from=Math.max(from,Math.min(l,r));to=Math.min(to,Math.max(l,r));
      if(to<from)continue;
    }
    if(Math.abs(dz)<1e-7){if(eye.z<box.n||eye.z>box.f)continue;}
    else {
      const n=(box.n-eye.z)/dz,f=(box.f-eye.z)/dz;
      from=Math.max(from,Math.min(n,f));to=Math.min(to,Math.max(n,f));
      if(to<from)continue;
    }
    if(from<.9999 && to>.0001 && eye.y+dy*(dy<0?to:from)<=box.h+.002)return true;
  }
  return false;
}
function rect(x0,y0,x1,y1){return {x0,y0,x1,y1};}
// Pool a single overlay per teammate. Reads only the already-computed speech
// transforms, avoiding synchronous layout measurement of every label on mobile.
export function createNameplates(THREE,root,camera){
  const doc=root.ownerDocument;
  const layer=doc.createElement('div');
  layer.className='ar-nameplates';
  layer.setAttribute('aria-live','off');
  root.append(layer);
  const point=new THREE.Vector3(),eye=new THREE.Vector3();
  const pool=[],candidates=[],busy=[];
  let floor=0,footprint=null,blocks=[],destroyed=false,bubbleNodes=null,arrival=null;
  function clear(){
    for(const slot of pool)if(!slot.el.hidden)slot.el.hidden=true;
  }
  function reset(index=0){
    floor=Number.isFinite(index)?Math.max(0,Math.floor(index)):0;
    clear();footprint=null;blocks=[];bubbleNodes=null;arrival=null;
    for(const p of pool){p.key='';p.frac=-1;}
  }
  function addSlot(){
    const el=doc.createElement('div'),name=doc.createElement('b'),meter=doc.createElement('i'),bar=doc.createElement('s'),tag=doc.createElement('span');
    el.hidden=true;el.className='ar-nameplate';el.setAttribute('role','img');
    tag.className='ar-tag-state';tag.hidden=true;tag.setAttribute('aria-hidden','true');
    meter.append(bar);el.append(name,meter,tag);layer.append(el);
    pool.push({el,name,bar,tag,frac:-1,key:'',shown:false,xy:'',width:0,height:0});
  }
  function reserve(w,h,mobile,state){
    busy.length=0;
    const cx=w/2,cy=h/2,small=mobile||w<=850||h<=550;
    busy.push(rect(0,0,small?187:246,(small?100:130)+(state.buff?36:0)),rect(w-(mobile?68:112),0,w,73));
    const radius=state.aim?46:30;
    busy.push(rect(cx-radius,cy-radius,cx+radius,cy+radius));
    // Clear space for the timer/arrival strip, leader bar and warning callout.
    const boss=state.bots.some(b=>b.type==='boss'&&b.hp>0);
    if(boss&&w<=500)busy.push(rect(w*.51,0,w,108));
    else if(boss)busy.push(rect(cx-w*.18,0,cx+w*.18,small?59:86));
    if(floor>0&&state.time<2.4){
      arrival ||= root.querySelector('.at-arrival');
      if(arrival&&(!arrival.hidden||state.time<.1)){
        const narrow=w<=560&&w<h;
        const top=narrow?120:boss?60:6;
        const half=narrow?w*.43:Math.min(236,w*.24);
        busy.push(rect(cx-half,top,cx+half,top+(narrow?58:h<475?38:68)));
      }
    }
    if(state.bots.some(b=>b.hp>0&&b.windup>.14&&b.zoneRadius>0&&
      Math.hypot(b.targetX-state.x,b.targetZ-state.z)<b.zoneRadius)){
      const warning=cy-(h<475?37:clamp(h*.08,44,86));
      busy.push(rect(cx-64,warning-36,cx+64,warning+3));
    }
    if(!bubbleNodes?.length)bubbleNodes=root.querySelectorAll('.ar-bubble');
    for(const bubble of bubbleNodes){
      if(bubble.hidden)continue;
      const p=/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(bubble.style.transform);
      if(!p)continue;
      const x=+p[1],y=+p[2],font=clamp(w*.0105,11,15),span=font*bubble.textContent.length;
      const width=Math.min(176,.49*w,span+20),height=16+Math.ceil(span/Math.max(1,width-18))*font*1.4;
      busy.push(rect(x-width/2-3,y-height,x+width/2+3,y+7));
    }
  }
  function place(a,w,h,mobile){
    const s=a.slot;
    const active=!!a.mark||a.stagger;
    const compact=a.dist>(mobile?13:17)&&!a.focused&&!a.boss&&!active;
    const base=Math.floor(a.y-5);
    for(let attempt=0;attempt<(compact?1:2);attempt++){
      const mini=compact||attempt===1;
      const pw=active?(mini?60:mobile?70:79):mini?43:mobile?54:62;
      const ph=(mini?21:mobile?25:28)+(active?14:0);
      const center=clamp(Math.round(a.x-pw/2),5,w-pw-5);
      let best=Infinity,left=0,top=0;
      for(const offset of [0,-Math.round(pw*.44),Math.round(pw*.44),-Math.round(pw*.79),Math.round(pw*.79)]){
        const x=clamp(center+offset,5,w-pw-5);
        let bottom=Math.min(base,h-6);
        // Slide above a line of dialogue when its stack touches the plate.
        for(let pass=0;pass<=busy.length;pass++){
          let next=bottom;
          for(const r of busy){
            if(x+pw+2<=r.x0||x>=r.x1+2||bottom<=r.y0-3||bottom-ph>=r.y1+3)continue;
            next=Math.min(next,Math.floor(r.y0)-3);
          }
          if(next===bottom)break;
          bottom=next;
        }
        if(bottom-ph<4||base-bottom>(mini?79:66))continue;
        const cost=base-bottom+Math.abs(x-center)*1.45;
        if(cost<best){best=cost;top=bottom-ph;left=x;}
        if(cost===0)break;
      }
      if(!Number.isFinite(best))continue;
      s.shown=true;busy.push(rect(left,top,left+pw,top+ph));
      setFlag(s.el,'data-compact',mini);
      setFlag(s.el,'data-focus',a.focused);
      setFlag(s.el,'data-boss',a.boss);
      setFlag(s.el,'data-tag',active);
      setFlag(s.el,'data-stagger',a.stagger);
      setFlag(s.el,'data-refill-stop',a.refill);
      if(s.tag.hidden===active)s.tag.hidden=!active;
      if(active){
        const label=(a.mark?.amount>0?'−'+a.mark.amount+'  ':'')+(a.refill?'补彩中断':a.stagger?'硬直':'护盾');
        if(s.tag.textContent!==label)s.tag.textContent=label;
      }
      if(s.width!==pw){s.el.style.width=pw+'px';s.width=pw;}
      if(s.height!==ph){s.el.style.height=ph+'px';s.height=ph;}
      const xy='translate3d('+left+'px,'+top+'px,0)';
      if(s.xy!==xy){s.el.style.transform=xy;s.xy=xy;}
      const fraction=clamp(a.hp/Math.max(1,a.maxHp),0,1);
      if(s.frac!==fraction){
        s.frac=fraction;s.el.dataset.ratio=String(fraction);
        s.bar.style.transform='scaleX('+fraction+')';
        setFlag(s.el,'data-low',fraction<=.34);
        s.el.setAttribute('aria-label',s.name.textContent+'，护盾 '+a.hp+'/'+a.maxHp);
      }
      return;
    }
  }
  function update(state,opts={}){
    if(destroyed)return;
    const mode=root.dataset.gameMode;
    if(!state?.bots?.length||state.dead||state.cleared||state.paused||state.team===false||opts.team===false||(mode&&mode!=='playing')){
      clear();return;
    }
    const w=root.clientWidth,h=root.clientHeight,mobile=!!opts.mobile;
    if(w<145||h<126){clear();return;}
    setFlag(layer,'data-reduced',opts.reducedMotion);
    setFlag(layer,'data-mobile',mobile);
    const src=opts.level?.blocks;
    if(src!==footprint){
      footprint=src;
      blocks=(src||[]).map(([x,z,width,depth,height])=>({l:x-width/2,r:x+width/2,n:z-depth/2,f:z+depth/2,h:height}));
    }
    camera.updateMatrixWorld();
    eye.setFromMatrixPosition(camera.matrixWorld);
    while(pool.length<state.bots.length)addSlot();
    for(const slot of pool)slot.shown=false;
    candidates.length=0;
    for(let i=0;i<state.bots.length;i++){
      const b=state.bots[i],slot=pool[i];
      if(!b.visible||b.hp<=0)continue;
      const dist=Math.hypot(b.x-eye.x,b.z-eye.z);
      if(dist>(mobile?27:32)||dist<.15)continue;
      const idx=Number.isInteger(b.index)?b.index:i;
      const boss=b.type==='boss',focused=state.targetIndex===idx;
      const scale=b.scale||size[b.type]||1;
      const crown=(b.y??b.baseY??1.3)+.58*scale;
      if(obscured(eye,b.x,crown,b.z,blocks))continue;
      point.set(b.x,crown,b.z).project(camera);
      if(!Number.isFinite(point.z)||point.z<=-1||point.z>=1||Math.abs(point.x)>.998||Math.abs(point.y)>.998)continue;
      const key=floor+':'+idx+':'+b.type;
      if(slot.key!==key){
        slot.key=key;slot.frac=-1;slot.el.dataset.index=String(idx);
        slot.name.textContent=boss?'老板':(idx<10?handles[(floor*10+idx)%handles.length]:extraPrefix[floor%10]+extraNames[(idx-10)%extraNames.length]);
      }
      const mark=b.lastMark&&state.time-b.lastMark.time<=.46?b.lastMark:null;
      const stagger=(b.stagger??0)>0;
      const refill=Boolean(mark?.refillInterrupted||(stagger&&b.refillInterrupted&&b.rest>0));
      candidates.push({slot,boss,focused,mark,stagger,refill,hp:b.hp,maxHp:b.maxHp||b.hp,dist,x:(point.x+1)*w*.5,y:(1-point.y)*h*.5});
    }
    if(candidates.length){
      reserve(w,h,mobile,state);
      candidates.sort((a,b)=>Number(!!b.mark||b.stagger)-Number(!!a.mark||a.stagger)||Number(b.focused)-Number(a.focused)||Number(b.boss)-Number(a.boss)||a.dist-b.dist);
      for(const c of candidates)place(c,w,h,mobile);
    }
    for(const slot of pool)if(slot.el.hidden===slot.shown)slot.el.hidden=!slot.shown;
  }
  function destroy(){destroyed=true;clear();pool.length=0;layer.remove();}
  return {reset,update,clear,destroy};
}
