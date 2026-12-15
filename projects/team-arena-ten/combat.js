// Deterministic, renderer-independent rules for the virtual signal-tag arenas.
// World coordinates: +Y up, heading 0 faces -Z; all durations are in seconds.
// Toy palette cards. Costs, reach, and rhythms are abstract arcade values.
// Every card shares one paint meter, so changing colour cannot reset a round.
export const LOADOUTS=Object.freeze([
  {id:'sidearm', name:'轻点·柠檬', type:'轻巧单点', detail:'点一下，染两格。中距离省色，每次耗 1 格。', paint:0xffda42, auto:false,cost:1,focusFov:52,reach:21,beat:.26,ink:2},
  {id:'scatter', name:'花团·蜜桃', type:'花瓣扩散', detail:'近处绽开八片花瓣，可同时染到多人。单点耗 3 格。', paint:0xff708b, auto:false,cost:3,focusFov:52,reach:13,beat:.58,ink:3},
  {id:'stream', name:'彩流·薄荷', type:'彩流连发', detail:'按住画出快速螺旋，近处有效。每点耗 1 格。', paint:0x47ffbd, auto:true,cost:1,focusFov:52,reach:16,beat:.085,ink:1},
  {id:'field', name:'标准·青柠', type:'均衡连发', detail:'按住连续标记，远近都能用。每点耗 1 格。', paint:0xb8f54d, auto:true,cost:1,focusFov:52,reach:90,beat:.14,ink:1},
  {id:'precision', name:'远星·鸢尾', type:'聚焦单点', detail:'精瞄放大更明显，点一下染四格。间隔长，耗 3 格。', paint:0xb597ff, auto:false,cost:3,focusFov:36,reach:90,beat:.64,ink:4}
].map(Object.freeze));
const kitFor=id=>LOADOUTS.find(k=>k.id===id);
const BIB_HEIGHT={scout:1.25,sentry:1.32,guard:1.34,boss:1.40};
// Rec-league running courses are relative to the original court marks.
// These are distance/tempo values for animation, never player pursuit.
const COURSE={
  scout:  {size:.976, radius:3.45, speed:3.90, turns:3, hold:.12},
  sentry: {size:1,    radius:2.65, speed:2.82, turns:4, hold:.37},
  guard:  {size:1.037,radius:3.15, speed:3.47, turns:2, hold:.25},
  boss:   {size:1.085,radius:3.75, speed:3.00, turns:5, hold:.15}
};
const EYE = 1.65;
const PLAYER_RADIUS = .38;
const EXIT_RADIUS = 2.2;
const TYPES = {
  //                  height    radius  stability   sweep  zone   points
  scout:  {y: 1.45, radius: .55, hp: 2, motion: 1.48, zone: 1.20, value: 110},
  sentry: {y: 1.65, radius: .62, hp: 3, motion: 0.00, zone: 1.42, value: 155},
  guard:  {y: 1.40, radius: .68, hp: 5, motion: 0.74, zone: 1.70, value: 220},
  boss:   {y: 1.85, radius:1.14, hp:27, motion: 1.10, zone: 1.90, value:1100}
};
const clamp = (a,b,c) => Math.max(b,Math.min(a,c));
const number = (v,fallback=0) => Number.isFinite(v) ? v : fallback;
const sq = v=>v*v;
const flatSq = (x,z,p) => sq(x-p.x)+sq(z-p.z);

// Exact entry point of a ray through a rectangular display column. Handles
// parallel rays explicitly, including rays aligned exactly with an edge.
function entry(box,x,y,z,dx,dy,dz,limit) {
  let start = 0, end = limit, a, b;
  if (Math.abs(dx)<1e-9) {
    if (x<box.x0 || x>box.x1) return limit;
  } else {
    a=(box.x0-x)/dx; b=(box.x1-x)/dx;
    start=Math.max(start,Math.min(a,b)); end=Math.min(end,Math.max(a,b));
    if (start>end) return limit;
  }
  if (Math.abs(dz)<1e-9) {
    if (z<box.z0 || z>box.z1) return limit;
  } else {
    a=(box.z0-z)/dz; b=(box.z1-z)/dz;
    start=Math.max(start,Math.min(a,b)); end=Math.min(end,Math.max(a,b));
    if (start>end) return limit;
  }
  if (Math.abs(dy)<1e-9) {
    if (y<0 || y>box.h) return limit;
  } else {
    a=-y/dy; b=(box.h-y)/dy;
    start=Math.max(start,Math.min(a,b)); end=Math.min(end,Math.max(a,b));
    if (start>end) return limit;
  }
  return start;
}

// One rounded stroke on the painted silhouette. Segment data is a snapshot of
// the last displayed pose, in arena coordinates, not a Three.js object. Test
// the tube AND its caps; a ray parallel to a seam may meet only a cap.
function strokeEntry(x,y,z,dx,dy,dz,segment) {
  const [a,b,c,u,v,w,r]=segment;
  const ex=u-a,ey=v-b,ez=w-c, len2=ex*ex+ey*ey+ez*ez;
  const ox=x-a,oy=y-b,oz=z-c, q=ox*dx+oy*dy+oz*dz;
  const p=ox*ex+oy*ey+oz*ez, k=dx*ex+dy*ey+dz*ez;
  const d2=ox*ox+oy*oy+oz*oz-r*r;
  const A=len2-k*k, B=len2*q-p*k, C=len2*d2-p*p;
  let first=Infinity;
  const disc=B*B-A*C;
  if(A>1e-10 && disc>=0){
    const t=(-B-Math.sqrt(disc))/A, along=p+t*k;
    if(t>0 && along>=0 && along<=len2)first=t;
  }
  const disc0=q*q-d2, disc1=(q-k)*(q-k)-(d2-2*p+len2);
  if(disc0>=0)first=Math.min(first,-q-Math.sqrt(disc0));
  if(disc1>=0)first=Math.min(first,k-q-Math.sqrt(disc1));
  return first>0 ? first : Infinity;
}

// Extra team sign-up pads, authored for the tournament's own ten courses.
// Replays and solo test courts keep their supplied participant list. No
// replacement of caller-owned map data and no mid-round appearance.
const EXTRA_PADS=[
  [[8.5,-8.5,'scout'],[9.5,7.5,'sentry'],[-4,-3,'scout']],
  [[.5,2,'sentry'],[8,9,'scout'],[1,-12.5,'guard']],
  [[4,-4,'scout'],[-5,-3.5,'guard'],[-10,-10,'sentry'],[8.5,-10,'scout']],
  [[1.5,-13.5,'guard'],[1,-1,'sentry'],[-12,-13,'scout'],[-12,6.5,'sentry']],
  [[5.5,-15,'sentry'],[-5.5,-15,'scout'],[3.5,-3.5,'sentry'],[-13.5,-5,'guard']],
  [[-12,-14.5,'scout'],[-10.5,-7,'sentry'],[-.5,3,'guard'],[12.5,2,'scout'],[13,11,'sentry']],
  [[-6,-9,'sentry'],[6,-9.5,'guard'],[17,-12,'scout'],[17,7.5,'sentry'],[-17,-11,'scout']],
  [[6,-16,'guard'],[-.5,-7,'scout'],[-12,-16,'sentry'],[13.5,-14,'scout'],[-14,4.5,'guard'],[13.5,12,'sentry']],
  [[0,0,'scout'],[-2.5,3,'sentry'],[-2.5,-8,'scout'],[3,3.5,'guard'],[6.5,-15.5,'sentry'],[-15.5,8,'scout']],
  [[-16,12.5,'scout'],[-6,14,'scout'],[16,14,'scout'],[16,-16,'scout'],[-16,-15.5,'scout'],[17,4,'scout'],[-17,3.5,'scout'],[6,14,'scout']]
];
function teamRoster(level,index) {
  const pads=EXTRA_PADS[index];
  if(!level.name || !pads || level.bots.length+pads.length!==8+index ||
     level.blocks.length!==[6,8,9,10,11,11,12,12,13,12][index]) return level.bots;
  const [l,r,d,u]=level.bounds;
  const list=level.bots.slice();
  for(const pad of pads){
    const [x,z,type]=pad, gap=TYPES[type].radius+.32;
    if(Math.min(x-l,r-x,z-d,u-z)<gap || Math.hypot(x-level.spawn[0],z-level.spawn[1])<6 ||
       Math.hypot(x-level.exit[0],z-level.exit[1])<3.6 ||
       level.blocks.some(([a,b,w,h])=>Math.hypot(Math.max(0,Math.abs(a-x)-w/2),Math.max(0,Math.abs(b-z)-h/2))<gap) ||
       list.some(([a,b])=>Math.hypot(a-x,b-z)<3.4))continue;
    list.push(pad);
  }
  return list;
}
export function rosterSize(level,index=0){return teamRoster(level,index).length;}

export function createArena(level, index=0, opts={}) {
  let streamDots=0;
  let kit=kitFor(opts.loadout) || kitFor('field');
  const floor = clamp(number(index),0,9);
  // A full team on the opening court gets a welcome beat. This is not a
  // forced tutorial: controls and scoring are live immediately.
  const opening=Boolean(opts.team && floor===0 && level.bots.length>=4);
  const [x0,x1,z0,z1]=level.bounds;
  const columns=level.blocks.map(([x,z,w,d,h])=>({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h}));
  const [exitX,exitZ]=level.exit;
  const roster=opts.team ? teamRoster(level,floor) : level.bots;
  const tournament=roster!==level.bots;
  const bots = roster.map(([x,z,type], i)=>{
    const spec=TYPES[type] || TYPES.scout;
    const baseY=opts.team ? (BIB_HEIGHT[type] ?? spec.y) : spec.y;
    const capacity=opening ? Math.max(spec.hp, i===0 ? 5 : spec.hp+1) : spec.hp;
    return {
      x,z,type,index:i,y:baseY,baseY,radius:spec.radius,homeX:x,homeZ:z,
      hp:capacity,maxHp:capacity,windup:0,phase:1,visible:false,
      lastMark:null,stagger:0,staggerDuration:0,staggerReady:0,garment:null,
      zoneRadius:spec.zone,flash:0,targetX:x,targetZ:z,
      cooldown:tournament ? (opening?2.35:1.18-floor*.04)+(i*.73%1.65) : (opening?3.05:1.2)+(i*1.141%2.25), duration:1.25,
      chain:0, seen:false, signal:0,
      jog:0, lap:0, runTime:0, station:0, inView:false,
      scale:(COURSE[type]||COURSE.scout).size,
      behavior:opts.team || spec.motion ? 'move' : 'ready', recovery:0, rest:0, refillInterrupted:false,
      recoveryDuration:type==='scout'?1.35:type==='sentry'?1.6:type==='guard'?1.25:.68,
      lane:i%2 ? -1 : 1, pauseAtMark:opening&&i===0?1.9:0
    };
  });
  const s={
    x:level.spawn[0], z:level.spawn[1], yaw:0, pitch:opts.team ? -.04 : 0, radius:PLAYER_RADIUS, eye:EYE,
    loadout:kit.id, cost:kit.cost, paint:kit.paint, aimFov:kit.focusFov,
    health:100, maxHealth:100, buff:null, energy:18, capacity:18, charging:0, chargeDuration:1.05,
    bots, remaining:bots.length, cleared:bots.length===0, dead:false, time:0, aim:false,
    drops:[], pickup:null, pickupPreview:null, events:[], distanceToExit:Infinity, atExit:false, exited:false,
    shots:0, hits:0, score:0, bullseyes:0, combo:0, maxCombo:0, comboLeft:0, invulnerable:0,
    speed:0, onTarget:false, targetIndex:-1, lastMark:null, lastResult:null
  };
  const emit=(type,x,y,z,bot,other)=>{
    const event={type,x,y,z,time:s.time};
    if (type==='pulse'||type==='hit'||type==='down'||type==='charge'||type==='miss') {
      event.loadout=kit.id; event.paint=kit.paint;
    }
    if (bot) { event.bot=bot; event.index=bot.index; }
    if (other) Object.assign(event,other);
    s.events.push(event);
    return event;
  };
  const updateExit=()=>{
    s.distanceToExit=Math.hypot(exitX-s.x,exitZ-s.z);
    s.atExit=s.distanceToExit<=(opts.mobile?2.85:EXIT_RADIUS)&&
      (!opts.mobile||segmentClear(s.x,.55,s.z,exitX,.55,exitZ));
  };
  let cooldown=0, intent=0, lastFire=false, lastReload=false, pace=0;

  function equip(id) {
    const next=kitFor(id);
    if (!next) return false;
    if (kit===next) return true;
    kit=next; streamDots=0;
    s.loadout=kit.id; s.cost=kit.cost; s.paint=kit.paint; s.aimFov=kit.focusFov;
    // Neither a change during a recharge nor a quick swap refills the meter.
    // Only clear buffered taps, never the previous pulse's cooldown.
    intent=0;
    return true;
  }

  function open(x,z,r,owner) {
    if (x<x0+r || x>x1-r || z<z0+r || z>z1-r) return false;
    for (const b of columns) {
      if (x<b.x0-r || x>b.x1+r || z<b.z0-r || z>b.z1+r) continue;
      if (sq(x-clamp(x,b.x0,b.x1))+sq(z-clamp(z,b.z0,b.z1))<r*r) return false;
    }
    if (owner!==s) {
      if (flatSq(x,z,s)<sq(r+s.radius+.08)) return false;
      // Plinth choreography cannot drift into either transition pad.
      if (sq(x-exitX)+sq(z-exitZ)<sq(1.76+r) ||
          sq(x-level.spawn[0])+sq(z-level.spawn[1])<sq(1.76+r)) return false;
    }
    for (const b of bots) {
      if (owner!==b && b.hp>0 && flatSq(x,z,b)<sq(r+b.radius+.08)) return false;
    }
    return true;
  }
  function slide(p,dx,dz) {
    // Substeps bound displacement to < 0.1. Move separately along each axis
    // so sliding on a wall doesn't interrupt the orthogonal input.
    if (dx && open(p.x+dx,p.z,p.radius,p)) p.x+=dx;
    if (dz && open(p.x,p.z+dz,p.radius,p)) p.z+=dz;
  }
  function segmentClear(x,y,z,tx,ty,tz) {
    for (const c of columns)
      if (entry(c,x,y,z,tx-x,ty-y,tz-z,1)<.999999) return false;
    return true;
  }
  function setVisible(b) {
    b.visible=b.hp>0 && segmentClear(s.x,EYE,s.z,b.x,b.y,b.z);
    b.inView=false;
    if (b.visible) {
      const dx=b.x-s.x, dz=b.z-s.z, dy=b.y-EYE;
      const sn=Math.sin(s.yaw), cs=Math.cos(s.yaw);
      const forward=-dx*sn-dz*cs;
      if (!(opts.aspect>0 && opts.fov>0 && opts.fov<180)) {
        b.inView=forward>Math.hypot(dx,dz)*.29; b.seen ||= b.inView;
        return;
      }
      // Inverse of the camera's YXZ orientation. Only activate a sculpture
      // once its core has entered the actual viewport, slightly inside the rim.
      // Having an unobstructed line alone isn't enough on a narrow phone.
      const cp=Math.cos(s.pitch), sp=Math.sin(s.pitch);
      const depth=forward*cp+dy*sp, right=dx*cs-dz*sn, up=dy*cp-forward*sp;
      const halfView=depth*Math.tan(opts.fov*Math.PI/360)*.93;
      b.inView=depth>0 && Math.abs(right)<halfView*opts.aspect && Math.abs(up)<halfView;
      b.seen ||= b.inView;
    }
  }
  function trace(turn=0, tilt=0, assist=true) {
    const pitch=clamp(s.pitch+tilt,-1.56,1.56), yaw=s.yaw+turn;
    const cp=Math.cos(pitch), dx=-Math.sin(yaw)*cp, dy=Math.sin(pitch), dz=-Math.cos(yaw)*cp;
    let stop=90;
    if (dx>1e-9) stop=Math.min(stop,(x1-s.x)/dx);
    if (dx< -1e-9) stop=Math.min(stop,(x0-s.x)/dx);
    if (dz>1e-9) stop=Math.min(stop,(z1-s.z)/dz);
    if (dz< -1e-9) stop=Math.min(stop,(z0-s.z)/dz);
    if (dy< -1e-9) stop=Math.min(stop,-EYE/dy);
    if (dy>1e-9) stop=Math.min(stop,((level.ceiling || 7)-EYE)/dy);
    const courtEnd=stop;
    for (const c of columns) stop=entry(c,s.x,EYE,s.z,dx,dy,dz,stop);
    const surface=stop;
    stop=Math.min(kit.reach,stop);
    if (opts.team) {
      // Previously this was one flat bib: visible sleeves, trouser legs and
      // shoes simply went unacknowledged. Only displayed clothing can tag;
      // movement radii, face and goggles do not count. A protective contact
      // also stops a colour dot from scoring on the next player behind it.
      let nearest=stop, mark=null, assisted=null, best=Infinity, distant=false;
      let shield=null;
      for(const b of bots){
        if(b.hp<=0)continue;
        const vx=b.x-s.x,vz=b.z-s.z,d=Math.hypot(vx,vz),scale=b.scale;
        const f=(vx*dx+vz*dz)/d;
        if(f<=0)continue;
        let t=(d-.15*scale)/f;
        let side=(vx*dz-vz*dx)*t/(d*scale), h=(EYE+dy*t-b.y)/scale;
        // Coarse angular rejection only. A sideways stride may project
        // beyond the torso, even when the centre is hidden by a partition.
        if(Math.abs(side)>1.35||h>1.25||t<=0)continue;
        const pose=b.garment;
        const segments=pose && s.time>=pose.time && s.time-pose.time<.067 ? pose.segments : null;
        // Test the jersey in its own displayed coordinate system. Running
        // and reaction poses can offset and rotate it from the course root.
        // The axes are orthogonal and uniformly scaled, so no matrix
        // allocation, decomposition or Three.js dependency is necessary.
        const m=segments&&pose.bib;
        if(m){
          const rx=s.x-m[12],ry=EYE-m[13],rz=s.z-m[14],k=scale*scale;
          const dzLocal=m[8]*dx+m[9]*dy+m[10]*dz;
          const plane=(.15*k-rx*m[8]-ry*m[9]-rz*m[10])/dzLocal;
          if(dzLocal<-.18 && plane>0 && Math.abs(plane-t)<.75){
            t=plane;
            const x=rx+t*dx,y=ry+t*dy,z=rz+t*dz;
            side=(m[0]*x+m[1]*y+m[2]*z)/k;
            h=(m[4]*x+m[5]*y+m[6]*z)/k;
          }
        }
        const lateral=Math.abs(side);
        let at=Infinity, region='bib', segment=-1, center=false;
        const width=h<-.29?.228:h>.146?.225:.255;
        if(h>=-.44 && h<=.19 && lateral<=width){
          at=t;
          center=sq(side/.124)+sq((h+.06)/.114)<=1;
        }
        if(segments){
          for(let i=0;i<segments.length;i++){
            const stroke=segments[i];
            const entry=strokeEntry(s.x,EYE,s.z,dx,dy,dz,stroke);
            if(entry<at && entry<surface){
              at=entry;region=stroke[7];segment=i;center=false;
            }
          }
        }else{
          // First image or standalone simulation: use two distinct team
          // socks/shorts, not a box from waist to floor filling the gap.
          if(h<=.18&&h>=-.25&&lateral>width&&lateral<=.342){
            region='sleeve';at=t;
          }else if(h<-.44&&lateral>=.026&&lateral<=.234&&EYE+dy*t>=.012){
            region=EYE+dy*t<.14*scale?'shoes':'trousers';at=t;
          }
        }
        const protectedTouch=h>.19 && h<=.522 && lateral<=.122;
        if(protectedTouch && t<at && t<nearest){
          nearest=t;mark=null;
          shield={bot:null,x:s.x+t*dx,y:EYE+t*dy,z:s.z+t*dz,reason:'protected'};
          continue;
        }
        if(at<nearest){
          nearest=at;shield=null;
          mark={bot:b,x:s.x+at*dx,y:EYE+at*dy,z:s.z+at*dz,bullseye:center,region,segment,bibX:side,bibY:h};
        }else if(at<surface && at>=kit.reach){
          distant=true;
        }else if(assist && opts.mobile && opts.assist!==false && b.visible &&
            t<stop && lateral>width && h>=-.41 && h<.17){
          const error=(lateral-width)/d;
          if(error<Math.min(s.aim ? .018 : .030,.28/d)&&error<best) {
            const x=b.x-.15*scale*vx/d,z=b.z-.15*scale*vz/d,y=EYE+t*dy;
            if(segmentClear(s.x,EYE,s.z,x,y,z)){
              best=error;
              assisted={bot:b,x,y,z,bullseye:false,region:'bib',segment:-1,bibX:0,bibY:h};
            }
          }
        }
      }
      const reason=distant?'range':(surface<courtEnd && surface<=kit.reach?'screen':'open');
      return mark||shield||assisted||{bot:null,x:s.x+dx*stop,y:EYE+dy*stop,z:s.z+dz*stop,reason};
    }
    let target=null, nearest=stop, helped=null, helpError=Infinity;
    for (const bot of bots) {
      if (bot.hp<=0) continue;
      const vx=bot.x-s.x, vy=bot.y-EYE, vz=bot.z-s.z;
      const dot=vx*dx+vy*dy+vz*dz;
      if (dot<=0) continue;
      const sqError=Math.max(0,vx*vx+vy*vy+vz*vz-dot*dot);
      const disc=bot.radius*bot.radius-sqError;
      if (disc>=0) {
        const near=dot-Math.sqrt(disc);
        if (near<nearest && near>=0) { target=bot; nearest=near; }
      } else if (assist && opts.mobile && opts.assist!==false && dot<stop && bot.visible) {
        // Touch-only forgiveness is limited by angle AND world distance.
        // Never bend an input through a column or change the camera heading.
        const error=(Math.sqrt(sqError)-bot.radius)/dot;
        if (error<Math.min(s.aim ? .028 : .042,.52/dot) && error<helpError) {
          helped=bot; helpError=error;
        }
      }
    }
    if (!target && helped) {
      const b=helped, k=b.radius/Math.hypot(s.x-b.x,EYE-b.y,s.z-b.z);
      return {bot:b,x:b.x+(s.x-b.x)*k,y:b.y+(EYE-b.y)*k,z:b.z+(s.z-b.z)*k};
    }
    return {bot:target,x:s.x+dx*nearest,y:EYE+dy*nearest,z:s.z+dz*nearest};
  }

  function recharge() {
    if (s.charging>0 || s.energy===s.capacity || s.cleared) return;
    s.charging=s.chargeDuration;
    emit('charge',s.x,EYE,s.z);
  }
  function awardCard(b) {
    // The first card teaches collection. The captain also guarantees one.
    // Other cards use a seeded 40% draw, independently of rendering speed.
    if(!opts.team)return;
    const ordinal=bots.length-s.remaining;
    const seed=(number(opts.dropSeed) ^ Math.imul(floor+1,0x9e3779b1) ^
      Math.imul(b.index+1,0x85ebca77) ^ Math.imul(ordinal,0xc2b2ae3d))>>>0;
    function mix(n) {
      n=Math.imul(n^(n>>>16),0x7feb352d);
      n=Math.imul(n^(n>>>15),0x846ca68b);
      return (n^(n>>>16))>>>0;
    }
    if(ordinal!==1 && b.type!=='boss' && mix(seed)/4294967296>=.40) return;
    const next=(LOADOUTS.indexOf(kit)+1+mix(seed^0xf1e2d3c4)%(LOADOUTS.length-1))%LOADOUTS.length;
    s.drops.push({id:100*(floor+1)+b.index+1,kit:LOADOUTS[next].id,x:b.x,z:b.z});
  }
  function nearby() {
    s.pickup=null;s.pickupPreview=null;
    if(s.dead || (s.cleared&&s.atExit))return;
    let best=(opts.mobile?2.05:1.4)**2, preview=(opts.mobile?3.35:2.7)**2;
    for(const card of s.drops){
      const d=flatSq(s.x,s.z,card);
      if(d>preview || !segmentClear(s.x,.56,s.z,card.x,.56,card.z))continue;
      s.pickupPreview=card;preview=d;
      if(d<=best){s.pickup=card;best=d;}
    }
  }
  function colorMark({x,y,z,bot:b,bullseye=false,region='bib',segment=-1,bibX,bibY},ink,shot) {
    if (b && b.hp>0) {
      const beforeHp=b.hp,amount=Math.min(ink,beforeHp);
      b.hp-=amount; b.flash=1; b.seen=true;
      // A many-petal flower can colour several jerseys, but only one centre
      // award is possible. It never changes the remaining number of marks.
      bullseye=Boolean(bullseye && !shot.bullseye);
      const bonus=bullseye?35:0,final=b.hp===0;
      if(bullseye) { s.bullseyes++; s.score+=bonus; shot.bullseye=true; }
      // An actual stop, not just a blink of light. Pause this teammate's
      // course and signal, not the whole arena. A rapid series still gets
      // fresh dye and score on every mark without locking a player forever.
      const refillHit=Boolean(opts.team&&b.rest>0&&(b.behavior==='dock'||b.behavior==='charge'));
      // The first tag of a NEW refill gets one visible stop, even if the
      // previous walking/warning pose still owns the normal repeat grace.
      // A burst of extra colour cannot chain-lock the same refill.
      const refillInterrupted=Boolean(refillHit&&!final&&!b.refillInterrupted);
      let staggerDuration=0;
      if(opts.team&&!final&&(refillInterrupted||(!refillHit&&s.time>=b.staggerReady))){
        const time=b.type==='boss'?(refillInterrupted?.21:.15):
          refillInterrupted?(bullseye?.33:.29):bullseye?.26:.22;
        b.stagger=b.staggerDuration=staggerDuration=Math.max(b.stagger,time);
        b.staggerReady=s.time+staggerDuration+(b.type==='boss'?.35:.12);
        b.jog=0;
      }
      if(refillInterrupted)b.refillInterrupted=true;
      if(final){b.stagger=0;b.staggerDuration=0;}
      // Snapshots are scalar values, not references to changing actors. This
      // preserves intermediate feedback even across multiple updates/frame.
      const result=final?'tag':bullseye?'center':'mark';
      const mark={result,amount,beforeHp,hp:b.hp,maxHp:b.maxHp,final,bullseye,bonus,region,segment,bibX,bibY,staggerDuration,refillHit,refillInterrupted,
        index:b.index,shot:s.shots,time:s.time,until:s.time+1.15,paint:kit.paint,loadout:kit.id};
      b.lastMark=mark;
      emit('hit',x,y,z,b,mark);
      shot.markCount++; shot.amount+=amount;
      if(final)shot.tagCount++;
      if(!shot.best || (final && !shot.best.final) ||
          (final===shot.best.final && bullseye && !shot.best.bullseye))shot.best=mark;
      if (b.hp===0) {
        b.windup=0; b.signal=0; b.visible=false;
        s.remaining--;
        // Reserve the one card on this play for a departing captain when
        // present. Multiple overlapping paint petals cannot multiply a drop.
        let dropId=null;
        if(!shot.drop && (!shot.captain || b.type==='boss')){
          const n=s.drops.length;
          awardCard(b);
          if(s.drops.length>n)dropId=shot.drop=s.drops[n].id;
        }
        s.combo++; s.maxCombo=Math.max(s.combo,s.maxCombo); s.comboLeft=3.6;
        const points=(TYPES[b.type] || TYPES.scout).value+25*Math.min(8,s.combo-1);
        s.score+=points;
        s.health=Math.min(s.maxHealth,s.health+(tournament?1:4));
        emit('down',b.x,b.y,b.z,b,{...mark,points,dropId});
        if (!s.remaining) {
          s.cleared=true; s.charging=0; s.aim=false;
          emit('clear',exitX,.1,exitZ);
        }
      } else if (b.type==='boss') {
        const phase=b.hp<=b.maxHp/3 ? 3 : b.hp<=2*b.maxHp/3 ? 2 : 1;
        if (phase!==b.phase) {
          // The core visibly changes shape; cancel the old projection
          // before applying the new pattern so the warning remains honest.
          b.phase=phase; b.windup=0; b.chain=0; b.cooldown=.55;
          b.rest=0; b.recovery=0; b.behavior='ready';
        }
      }
    }
  }

  function primaryMark() {
    if (kit.id!=='stream' || streamDots%5===0) return trace();
    // The next mint dot follows a gentle spiral in screen space.
    const phase=streamDots*2.399963, radius=s.aim ? .012 : .026;
    return trace(Math.sin(phase)*radius,Math.cos(phase)*radius);
  }
  function pulse() {
    if (s.energy<kit.cost) { intent=0; recharge(); return; }
    const main=primaryMark();
    if(kit.id==='stream') streamDots++;
    cooldown+=kit.beat; intent=0; s.energy-=kit.cost; s.shots++;
    const marks=[main];
    const splashes=[];
    if (kit.id==='scatter') {
      // Resolve the full flower against the SAME snapshot. A marked player
      // cannot disappear mid-pattern and let a petal pass through to another.
      const petal=s.aim ? .072 : .118;
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        const m=trace(Math.cos(a)*petal,Math.sin(a)*petal,false);
        marks.push(m);
        splashes.push({x:m.x,y:m.y,z:m.z,index:m.bot?.index ?? -1});
      }
    }
    const shot=emit('pulse',main.x,main.y,main.z,main.bot,{splashes,shot:s.shots,
      result:'miss',markCount:0,tagCount:0,amount:0,bullseye:false,drop:null});
    const distinct=new Map();
    for(const m of marks)if(m.bot && !distinct.has(m.bot))distinct.set(m.bot,m);
    shot.captain=Array.from(distinct.values()).some(m=>m.bot.type==='boss'&&m.bot.hp<=(m===main?kit.ink:2));
    for(const m of distinct.values())colorMark(m,m===main ? kit.ink : 2,shot);
    // Accuracy counts successful activations, not individual petals.
    if(shot.markCount){
      s.hits++;
      shot.result=shot.best.result;
      s.lastResult=s.lastMark=shot.best;
    }else{
      shot.reason=main.reason||'open';
      s.lastResult={result:'miss',reason:shot.reason,shot:s.shots,time:s.time,until:s.time+.36};
      if(opts.team)emit('miss',main.x,main.y,main.z,null,s.lastResult);
    }
    if(s.energy<kit.cost) recharge();
  }

  function prepare(b) {
    const big=b.type==='boss';
    const tune=(TYPES[b.type] || TYPES.scout);
    b.targetX=s.x; b.targetZ=s.z;
    b.zoneRadius=tune.zone+(big && b.phase===3 ? .32 : 0);
    b.duration=(big ? [0,1.25,.93,.82][b.phase] : 1.35-floor*.035)
               +(opts.mobile ? .16 : 0);
    if(tournament){
      // A fixed, legible colour circle. Walking out always remains possible.
      b.zoneRadius+=.48+.032*floor;
      b.duration=Math.max(opts.mobile?1.02:.86,b.duration-(opening ? .10 : .18));
    }
    b.runTime=0; b.windup=.0001; b.behavior='warn';
  }
  function selectDock(b) {
    // A short, visible glide to a charging berth beside a display desk.
    // Default to a stationary low hover in the open if there is no free pad.
    b.dockX=b.x; b.dockZ=b.z; b.dockStation=false;
    let best=2.05;
    for (const c of columns) {
      const dx=b.x-clamp(b.x,c.x0,c.x1), dz=b.z-clamp(b.z,c.z0,c.z1);
      const d=Math.hypot(dx,dz), travel=Math.max(0,d-b.radius-.14);
      if (travel>=best || d<.001) continue;
      const x=b.x-dx*travel/d, z=b.z-dz*travel/d;
      const count=Math.max(1,Math.ceil(travel/.12));
      let free=true;
      for(let n=1;n<=count;n++) {
        if(!open(b.x+(x-b.x)*n/count,b.z+(z-b.z)*n/count,b.radius,b)) {
          free=false;break;
        }
      }
      if(free) {best=travel; b.dockX=x; b.dockZ=z; b.dockStation=true;}
    }
  }
  function burst(b) {
    b.windup=0;
    const big=b.type==='boss';
    emit('burst',b.targetX,.04,b.targetZ,b,{radius:b.zoneRadius});
    // The warning circle never follows the player after it has appeared.
    // A column placed between either participant also cancels the tag.
    if (s.invulnerable<=0 && b.visible && flatSq(b.targetX,b.targetZ,s)<=sq(b.zoneRadius)) {
      // On a phone a thumb must often lift and re-aim. Preserve the last
      // phase's intensity, with a gentler opening and middle phase.
      const coreLoss=opts.mobile ? [0,10,13,18][b.phase] : 15+b.phase;
      const baseLoss=(big ? coreLoss : b.type==='guard'?12:b.type==='sentry'?10:8)+Math.floor(floor/4);
      const tournamentLoss=tournament ? (opening?3:4) : 0;
      const amount=Math.round((baseLoss+tournamentLoss)*(s.buff?.id==='shield' ? .65 : 1));
      s.health=Math.max(0,s.health-amount);
      // Overlapping colour circles cannot empty the shield on the same beat.
      s.invulnerable=tournament ? .94 : .55; s.combo=0; s.comboLeft=0;
      emit('hurt',b.x,b.y,b.z,b,{amount,health:s.health,maxHealth:s.maxHealth});
      if (s.health<=0) { s.dead=true; s.aim=false; }
    }
    if (big && b.chain<b.phase-1) {
      b.chain++; b.cooldown=.18; b.behavior='ready';
    }
    else {
      b.chain=0;
      b.cooldown=big ? 1.18 : tournament ? 1.90-floor*.055+(b.index%4)*.16 : 2.55-floor*.09+(b.index%4)*.23;
      b.behavior=b.type==='scout'?'dock':'charge';
      b.rest=b.recoveryDuration; b.recovery=0; b.refillInterrupted=false;
      if (b.type==='scout') { selectDock(b); b.dockDelay=b.dockStation ? .2 : 0; }
      if (b.type==='guard') { b.lane=b.x>b.homeX?-1:1; b.pauseAtMark=0; }
    }
  }
  // Precompute short geometric relay circuits, trimmed to free space.
  // No course reads the player's heading or follows the player.
  function makeCourse(b){
    const c=COURSE[b.type],home=[b.homeX,b.homeZ],course=[];
    const usable=(x,z)=>open(x,z,b.radius,b) &&
      Math.hypot(x-level.spawn[0],z-level.spawn[1])>3.4;
    const angle=(b.index*2.4+floor*.53)%6.283;
    for(let i=0;i<c.turns;i++){
      const a=angle+i*2*Math.PI/c.turns;
      let winner=null,length=0;
      for(const drift of [0,.47,-.47]){
        const x=Math.cos(a+drift),z=Math.sin(a+drift);
        for(let d=.15;d<=c.radius;d+=.15){
          const px=home[0]+d*x,pz=home[1]+d*z;
          if(!usable(px,pz))break;
          if(d>length){winner=[px,pz];length=d;}
        }
      }
      if(!winner||length<.6)continue;
      if(course.length){
        const prev=course[course.length-1];
        const n=Math.ceil(Math.hypot(prev[0]-winner[0],prev[1]-winner[1])/.15);
        for(let j=1;j<n;j++){
          const mix=j/n;
          if(!usable(prev[0]+(winner[0]-prev[0])*mix,prev[1]+(winner[1]-prev[1])*mix)){
            course.push(home);break;
          }
        }
      }
      course.push(winner);
    }
    course.push(home);
    return course;
  }
  function jogCourse(b,dt){
    if(b.pauseAtMark>0){ b.pauseAtMark=Math.max(0,b.pauseAtMark-dt);return; }
    const c=COURSE[b.type], [x,z]=b.course[b.station];
    const dx=x-b.x,dz=z-b.z,d=Math.hypot(dx,dz);
    const pace=c.speed*(opening ? .80 : 1)*(opts.mobile ? .91 : 1)*(1+.10*(b.phase-1))*
      (1+.10*Math.sin(s.time*3.7+b.index));
    const advance=Math.min(1,dt*pace/Math.max(.001,d));
    const nx=b.x+dx*advance,nz=b.z+dz*advance;
    const free=open(nx,nz,b.radius,b);
    if(free && d>.005){b.x=nx;b.z=nz;b.behavior='move';}
    if(!free || d<=pace*dt+.005){
      b.station=(b.station+1)%b.course.length;
      if(b.station===0)b.lap++;
      b.pauseAtMark=free?c.hold:.10;
    }
  }
  function choreography(b,dt) {
    if (b.windup) return;
    const spec=TYPES[b.type] || TYPES.scout;
    // Only a completed signal starts the recovery beat. The darkened core
    // remains taggable, and its visual and physical centers move together.
    if (b.rest>0) {
      b.rest=Math.max(0,b.rest-dt);
      b.recovery=1-b.rest/b.recoveryDuration;
      if (b.type==='scout') {
        // Re-check each increment in case another player moved across it.
        if (b.dockStation && b.recovery<.5) {
          const dx=b.dockX-b.x, dz=b.dockZ-b.z;
          const k=Math.min(1,dt*3.25/Math.max(.001,Math.hypot(dx,dz)));
          if(open(b.x+k*dx,b.z+k*dz,b.radius,b)) {
            b.x+=k*dx; b.z+=k*dz;
          } else b.dockStation=false;
        }
        const t=clamp(Math.min((b.recovery-b.dockDelay)/.32,(1-b.recovery)/.32),0,1);
        b.y=b.baseY-(opts.team ? .55 : .63)*t*t*(3-2*t);
      }
      if (b.rest>0) return;
      b.recovery=0; b.y=b.baseY;
    }
    b.behavior='ready';
    if (b.chain) return;
    if (opts.team) { b.runTime+=dt; jogCourse(b,dt); return; }
    if (!spec.motion) return;
    const previousX=b.x,previousZ=b.z;
    if (b.type==='guard') {
      // A guard moves between two fixed stage marks, pausing at each
      // endpoint. Pick the other mark if the route happens to be occupied.
      if (b.pauseAtMark>0) { b.pauseAtMark=Math.max(0,b.pauseAtMark-dt); return; }
      const gap=b.homeX+b.lane*1.65-b.x;
      const dx=clamp(gap,-1.8*dt,1.8*dt);
      slide(b,dx,0);
      if (Math.abs(gap)<=.012 || (dt>0 && b.x===previousX)) {
        b.lane*=-1; b.pauseAtMark=.48;
      }
    } else {
      const t=s.time*(b.type==='scout'?1.1:.77)+b.index*2.7;
      const scale=spec.motion*(1+.13*(b.phase-1));
      const u=b.homeX+Math.sin(t)*scale-b.x, v=b.homeZ+Math.sin(t*.73)*scale*.64-b.z;
      const rate=Math.min(1,dt*scale*1.12/Math.max(.001,Math.hypot(u,v)));
      slide(b,u*rate,v*rate);
    }
    if (previousX!==b.x || previousZ!==b.z) b.behavior='move';
  }
  function evolve(dt) {
    pace=Math.max(0,pace-dt);
    let active=0;
    for (const b of bots) if (b.windup>0) active++;
    for (const b of bots) {
      if (b.hp<=0) continue;
      b.flash=Math.max(0,b.flash-dt*(opening ? 6.5 : 10));
      const oldX=b.x,oldZ=b.z;
      const held=b.stagger>0;
      if(held)b.stagger=Math.max(0,b.stagger-dt);
      else choreography(b,dt);
      b.jog=dt>0 ? Math.hypot(b.x-oldX,b.z-oldZ)/dt : 0;
      setVisible(b);
      if(opts.team && !b.inView && b.windup>0) {
        b.windup=0; b.signal=0; b.chain=0; b.cooldown=.42;
        b.behavior='ready'; active--;
        continue;
      }
      if(held)continue;
      if (b.windup>0) {
        b.windup+=dt/b.duration;
        if (b.windup>=1) { burst(b); active--; }
        if (s.dead) return;
      } else {
        b.cooldown=Math.max(0,b.cooldown-dt);
        // Keep the core visible and taggable throughout. Its opening signal
        // starts later on touch screens; no more than two marks there.
        const standby=b.type==='boss' && opts.mobile && b.phase===1 && s.time<4.2;
        const limit=tournament ? (opening&&s.time<4.5 ? 1 : 2)
          : floor<3 ? 1 : (floor<8 || opts.mobile) ? 2 : 3;
        const safeSpace=flatSq(s.x,s.z,b)>sq(2.1+b.radius);
        const placed=opts.team ? b.inView && (b.chain || b.runTime>(tournament ? .43 : .75)) : b.type!=='guard' || b.pauseAtMark>0;
        if (!standby && safeSpace && placed && b.visible && b.seen && !b.rest && !b.cooldown && !pace && active<limit) {
          prepare(b); active++;
          pace=tournament ? (.78-floor*.022)+(opts.mobile ? .08 : 0)
            : (floor<3 ? .74 : .43)+(opts.mobile ? .09 : 0);
        }
      }
      b.signal=b.windup;
    }
  }

  function step(dt,input={}) {
    s.events.length=0;
    if (s.dead || s.exited) return s;
    if (input.equip) equip(input.equip);
    if (input.pause) return s;
    dt=clamp(number(dt),0,.2);
    s.aim=Boolean(input.aim && !s.cleared);
    const turn=.002*clamp(number(opts.sensitivity,1),.05,6)*(s.aim ? .56 : 1);
    s.yaw-=number(input.lookX)*turn;
    s.pitch=clamp(s.pitch-number(input.lookY)*turn,-1.42,1.42);
    if (input.fire && !lastFire) intent=.16;
    lastFire=!!input.fire;
    const reload=!!input.reload && !lastReload;
    lastReload=!!input.reload;
    const mx=number(input.moveX),my=number(input.moveY);
    const speed=(s.aim ? 3.75 : 5.8)*(s.buff?.id==='speed'?1.18:1)/Math.max(1,Math.hypot(mx,my));
    const c=Math.cos(s.yaw),sine=Math.sin(s.yaw);
    const vx=(mx*c-my*sine)*speed, vz=(-mx*sine-my*c)*speed;
    const beforeX=s.x,beforeZ=s.z;
    const ticks=Math.max(1,Math.ceil(dt*60)), delta=dt/ticks;
    for (let tick=0;tick<ticks;tick++) {
      s.time+=delta;
      slide(s,vx*delta,vz*delta);
      if (s.cleared) continue;
      s.invulnerable=Math.max(0,s.invulnerable-delta);
      s.comboLeft=Math.max(0,s.comboLeft-delta);
      if (!s.comboLeft) s.combo=0;
      if (reload && tick===0) recharge();
      cooldown=Math.max(-delta,cooldown-delta);
      if (s.charging>0) {
        s.charging=Math.max(0,s.charging-delta*(s.buff?.id==='refill'?1.5:1));
        if (s.charging<1e-8) { s.charging=0; s.energy=s.capacity; }
      }
      if ((intent>0 || (input.fire && kit.auto)) && !s.charging && cooldown<=0 && s.energy>0) {
        for (const b of bots) setVisible(b);
        pulse();
      }
      intent=Math.max(0,intent-delta);
      if (!s.cleared) evolve(delta);
      if (s.dead) break;
    }
    s.speed=dt>0?Math.hypot(s.x-beforeX,s.z-beforeZ)/dt:0;
    if(s.lastMark&&s.lastMark.until<=s.time)s.lastMark=null;
    if(s.lastResult&&s.lastResult.until<=s.time)s.lastResult=null;
    for(const b of bots)if(b.lastMark&&b.lastMark.until<=s.time)b.lastMark=null;
    updateExit();
    nearby();
    if (s.cleared && s.atExit && input.interact && (!input.useTarget||input.useTarget==='exit')) {
      s.exited=true;
      emit('exit',exitX,.1,exitZ);
    } else if(input.interact && (!input.useTarget||input.useTarget.startsWith('gear:')) && !(s.cleared&&s.atExit)) {
      const card=input.useTarget?s.drops.find(d=>'gear:'+d.id===input.useTarget &&
        flatSq(s.x,s.z,d)<=(opts.mobile?2.12:1.4)**2 && segmentClear(s.x,.56,s.z,d.x,.56,d.z)):s.pickup;
      if(card){
        equip(card.kit);
        s.drops.splice(s.drops.indexOf(card),1);
        emit('pickup',card.x,.56,card.z,null,{kit:card.kit,id:card.id,paint:kit.paint});
        nearby();
      }
    }
    s.targetIndex=s.cleared || s.dead ? -1 : (primaryMark().bot?.index ?? -1);
    s.onTarget=s.targetIndex>=0;
    return s;
  }
  updateExit();
  for (const b of bots) {
    if(opts.team)b.course=makeCourse(b);
    setVisible(b);
  }
  return {state:s,step,equip};
}
