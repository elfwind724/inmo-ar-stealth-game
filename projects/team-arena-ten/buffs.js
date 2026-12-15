// Timed sports bonuses. This clock deliberately never reads wall time.
const TYPES = [
  {id:'speed',  name:'疾跑', color:'#c5ff56', duration:10, description:'移动速度 +18%'},
  {id:'shield', name:'护盾', color:'#66e3ff', duration:9,  description:'受染量 −35%'},
  {id:'refill', name:'快充', color:'#ffbc53', duration:12, description:'补彩速度 +50%'}
];
const byId = new Map(TYPES.map(b=>[b.id,b]));
export function describeBonus(drop){
  const b=byId.get(drop?.kind);
  return b?{...b,id:drop.id,kind:b.id}:null;
}
const sq = (x,z,p)=>(p.x-x)**2+(p.z-z)**2;
function mix(x) {
  x = Math.imul(x ^ (x>>>16),0x7feb352d);
  x = Math.imul(x ^ (x>>>15),0x846ca68b);
  return (x ^ (x>>>16))>>>0;
}

// Reject both spawn and collection across a partition, including grazing
// its end. Bounds are the same x/z footprints as the court simulation.
function visible(x,z,tx,tz,boxes) {
  const dx=tx-x, dz=tz-z;
  for(const [l,r,t,b] of boxes) {
    let lo=0, hi=1;
    if(!dx) { if(x<l||x>r) continue; }
    else {
      const a=(l-x)/dx, c=(r-x)/dx;
      lo=Math.max(lo,Math.min(a,c)); hi=Math.min(hi,Math.max(a,c));
      if(lo>hi) continue;
    }
    if(!dz) { if(z<t||z>b) continue; }
    else {
      const a=(t-z)/dz, c=(b-z)/dz;
      lo=Math.max(lo,Math.min(a,c)); hi=Math.min(hi,Math.max(a,c));
      if(lo>hi) continue;
    }
    return false;
  }
  return true;
}

function placement(s,e,level,boxes) {
  const [l,r,t,b]=level.bounds, [ex,ez]=level.exit, [sx,sz]=level.spawn;
  const ox=e.x??e.bot?.x, oz=e.z??e.bot?.z;
  if(!Number.isFinite(ox)||!Number.isFinite(oz))return null;
  const bearing=Math.atan2(s.z-oz,s.x-ox);
  const safe=(x,z)=>{
    if(x<l+.46||x>r-.46||z<t+.46||z>b-.46)return false;
    if((x-ex)**2+(z-ez)**2<2.67**2||(x-sx)**2+(z-sz)**2<2.23**2)return false;
    for(const [a,c,d,f] of boxes) {
      const u=Math.max(a-x,0,x-c), v=Math.max(d-z,0,z-f);
      if(u*u+v*v<.46**2)return false;
    }
    for(const k of s.drops||[])if(sq(x,z,k)<.95**2)return false;
    for(const k of s.buffDrops)if(sq(x,z,k)<2.4**2)return false;
    for(const p of s.bots||[])if(p.hp>0 && p!==e.bot && (e.index==null || p.index!==e.index) &&
      sq(x,z,p)<((p.radius??.55)+.47)**2)return false;
    return visible(ox,oz,x,z,boxes);
  };
  // The original spot can also hold a manual equipment card. Fan out
  // towards the runner first; never overwrite or consume the card.
  if(safe(ox,oz))return {x:ox,z:oz};
  for(const radius of [1.1,1.7,2.45,3.25,4.1]) {
    for(let k=0;k<20;k++) {
      const angle=bearing+Math.ceil(k/2)*(k%2?1:-1)*Math.PI/10;
      const x=ox+Math.cos(angle)*radius,z=oz+Math.sin(angle)*radius;
      if(safe(x,z))return {x,z};
    }
  }
  return null;
}

// One small badge per bonus. The mark is geometry, not a device-dependent
// emoji. No texture downloads, lights, camera shake or per-frame mesh builds.
function makeView(T,scene) {
  const layer=new T.Group(), pool=new Set(), nodes=new Map(), art=new Map();
  layer.name='Club relay bonuses'; scene.add(layer);
  const own=resource=>{pool.add(resource);return resource;};
  const mat=color=>own(new T.MeshBasicMaterial({color,toneMapped:false,side:T.DoubleSide}));
  const ink=mat('#081a31'), disc=own(new T.CircleGeometry(.315,6));
  const rim=own(new T.RingGeometry(.308,.35,6)), halo=own(new T.RingGeometry(.349,.395,32));
  function outline(points) {
    const path=new T.Shape();
    for(let i=0;i<points.length;i+=2) {
      if(i===0)path.moveTo(points[i],points[i+1]);
      else path.lineTo(points[i],points[i+1]);
    }
    path.closePath();return path;
  }
  const chevron=x=>outline([x-.08,.148,x+.02,.148,x+.126,0,x+.02,-.148,x-.08,-.148,x+.027,0]);
  const glyphs=[
    [chevron(-.107),chevron(.059)],
    outline([0,.2,.165,.129,.14,-.059,.074,-.152,0,-.207,-.074,-.152,-.14,-.059,-.165,.129]),
    outline([-.015,.201,.145,.201,.028,.032,.155,.032,-.094,-.212,-.035,-.034,-.15,-.034])
  ];
  glyphs[1].holes.push(outline([-.104,.008,-.064,.047,-.018,-.003,.071,.091,.109,.052,-.018,-.077]));
  TYPES.forEach((b,i)=>art.set(b.id,{icon:own(new T.ShapeGeometry(glyphs[i])),color:mat(b.color)}));
  function create(d) {
    const root=new T.Group(), badge=new T.Group(), kit=art.get(d.kind);
    const ring=new T.Mesh(halo,kit.color);
    root.name='Bonus '+d.kind;root.position.set(d.x,.028,d.z);
    ring.rotation.x=-Math.PI/2;
    badge.rotation.order='YXZ';
    const mark=new T.Mesh(kit.icon,kit.color);mark.position.z=.008;
    badge.add(new T.Mesh(disc,ink),new T.Mesh(rim,kit.color),mark);
    root.add(ring,badge);layer.add(root);
    const node={root,badge,ring};nodes.set(d.id,node);return node;
  }
  function draw(s,reduced) {
    for(const [id,n] of nodes)if(!s.buffDrops.some(d=>d.id===id)){
      layer.remove(n.root); nodes.delete(id);
    }
    for(const d of s.buffDrops) {
      const n=nodes.get(d.id)||create(d),x=s.x-d.x,z=s.z-d.z;
      n.badge.position.y=.78+(reduced?0:.054*Math.sin(s.time*3+d.id));
      n.badge.rotation.y=Math.atan2(x,z);
      n.badge.rotation.x=-Math.min(.56,Math.atan2(.84,Math.hypot(x,z)));
      n.ring.scale.setScalar(reduced?1:Math.min(1,.55+(d.until-s.time)*.09));
    }
  }
  function clear(){layer.clear();nodes.clear();}
  return {draw,clear,destroy(){clear();scene.remove(layer);for(const r of pool)r.dispose();pool.clear();}};
}

export function createBuffs(THREE,scene) {
  const view=THREE&&scene ? makeView(THREE,scene) : null;
  let state,level,boxes,serial,seed,lastTime,lastTake,ordinal,lastDrop,misses;
  const seen=new Set();
  function reset(s,layout,floor=0,runSeed) {
    view?.clear();seen.clear();state=s;
    if(!s)return;
    level=layout;
    boxes=layout.blocks.map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]);
    s.buff=null;s.buffDrops=[];s.buffPickup=null;s.buffPreview=null;
    serial=(floor+1)*1000;lastTime=s.time;lastTake=-Infinity;
    seed=(runSeed??(Math.random()*4294967296))^Math.imul(floor+1,0x68bc21eb);
    ordinal=lastDrop=misses=0;
  }
  function drawBonus(s,e) {
    const id=e.index??e.bot?.index??e.bot??e;
    if(seen.has(id))return false;
    seen.add(id);ordinal++;
    // A maximum of two visible drops and at least one intervening score.
    // With room on the court, the third eligible draw is guaranteed.
    if(s.buffDrops.length>=2||(lastDrop&&ordinal-lastDrop<2))return false;
    const roll=mix(seed^Math.imul(ordinal,0x1b873593));
    if(++misses<3 && roll/4294967296>=.35)return false;
    const spot=placement(s,e,level,boxes);
    if(!spot)return false;
    const b=TYPES[mix(roll^0xb5297a4d)%TYPES.length];
    s.buffDrops.push({...spot,id:++serial,kind:b.id,name:b.name,color:b.color,
      duration:b.duration,until:s.time+25});
    lastDrop=ordinal;misses=0;
    return true;
  }
  function update(s,reduced=false,control={}) {
    if(!s || s!==state)return;
    const dt=Math.max(0,s.time-lastTime);lastTime=s.time;
    if(s.buff) {
      s.buff.left=Math.max(0,s.buff.left-dt);
      if(s.buff.left<1e-7)s.buff=null;
    }
    for(let j=s.buffDrops.length-1;j>=0;j--)if(s.buffDrops[j].until<=s.time)s.buffDrops.splice(j,1);
    s.buffPickup=null;s.buffPreview=null;
    if(!s.dead&&!s.exited) {
      const count=s.events.length;
      for(let j=0;j<count;j++){
        const e=s.events[j];
        if(e.type==='down')drawBonus(s,e);
      }
      const auto=control.mobile?1.56:1.15,reach=control.mobile?2.45:1.90;
      const canTake=s.time-lastTake>=.85;
      let nearest=(control.mobile?3.48:2.67)**2,automatic=null,requested=null;
      for(const d of s.buffDrops){
        const dist=sq(s.x,s.z,d);
        if(dist>nearest||!visible(s.x,s.z,d.x,d.z,boxes))continue;
        nearest=dist;s.buffPreview=d;
        if(!canTake||dist>reach**2)continue;
        s.buffPickup=d;
        if(dist<=auto**2)automatic=d;
      }
      // A tap names a specific badge; validate that it remains within reach
      // even if the player has just passed a different, closer one.
      if(canTake&&control.interact&&control.useTarget?.startsWith('buff:')){
        requested=s.buffDrops.find(d=>control.useTarget==='buff:'+d.id&&sq(s.x,s.z,d)<=reach**2&&visible(s.x,s.z,d.x,d.z,boxes));
      }else if(canTake&&control.interact&&!control.useTarget&&!s.pickup&&!(s.cleared&&s.atExit)){
        requested=s.buffPickup;
      }
      const d=requested||automatic;
      if(d){
        const spec=byId.get(d.kind),previous=s.buff?.id;
        s.buff={...spec,left:spec.duration};
        s.buffDrops.splice(s.buffDrops.indexOf(d),1);lastTake=s.time;s.buffPickup=null;
        if(s.buffPreview===d)s.buffPreview=null;
        s.events.push({type:'buff',kind:d.kind,name:spec.name,color:spec.color,duration:spec.duration,
          refreshed:previous===d.kind,previous,description:spec.description,
          x:d.x,y:.78,z:d.z,time:s.time});
      }
    }
    view?.draw(s,reduced);
  }
  return {reset,update,destroy(){state=null;seen.clear();view?.destroy();}};
}
