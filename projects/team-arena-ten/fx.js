// Virtual team-tag art. All shapes, motion, and sounds are generated here.
// Baked vertex colours keep the little sport robots legible across all ten palettes.
const TAU = Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const COLORS={ink:0x102339,steel:0x325274,white:0xfff6d9,mint:0x8dffeb,blue:0x06c7cf,teal:0x007386,
  orange:0xff6831,peach:0xffb67e,pink:0xff397a,gold:0xffc334,acid:0xd5ff6d,black:0x121731};
const {ink,steel,white,mint,blue,teal,orange,peach,pink,gold,acid,black}=COLORS;

function makeArt(T,own) {
  // Assemble many small pieces into one geometry for each animated part.
  const primitives = new Map(), v=new T.Vector3(), n=new T.Vector3(), mat=new T.Matrix4(),
    normal=new T.Matrix3(), q=new T.Quaternion(), e=new T.Euler(), scale=new T.Vector3(),
    p=new T.Vector3(), c=new T.Color(), up=new T.Vector3(0,1,0);
  function primitive(id, create) {
    if(!primitives.has(id))primitives.set(id,create());
    return primitives.get(id);
  }
  const cube=primitive('cube',()=>new T.BoxGeometry(1,1,1));
  const ball=primitive('ball',()=>new T.SphereGeometry(1,14,9));
  const low=primitive('low',()=>new T.SphereGeometry(1,8,5));
  const gem=primitive('gem',()=>new T.OctahedronGeometry(1));
  const orb=primitive('orb',()=>new T.IcosahedronGeometry(1,1));
  const cyl=primitive('cylinder',()=>new T.CylinderGeometry(1,1,1,16));
  const cone=primitive('cone',()=>new T.CylinderGeometry(.03,1,1,5));
  function batch(draw) {
    const positions=[],colors=[],indices=[];
    function part(geo,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,fullbright=false) {
      const av=geo.getAttribute('position'),an=geo.getAttribute('normal'),ai=geo.index,offset=positions.length/3;
      if(rx && rx.isQuaternion)q.copy(rx);else q.setFromEuler(e.set(rx,ry,rz));
      mat.compose(p.set(x,y,z),q,scale.set(w,h,d));normal.getNormalMatrix(mat);
      c.setHex(color);
      for(let j=0;j<av.count;j++){
        v.fromBufferAttribute(av,j).applyMatrix4(mat);positions.push(v.x,v.y,v.z);
        n.fromBufferAttribute(an,j).applyMatrix3(normal).normalize();
        const light=fullbright?1:clamp(.73+.26*n.y-.19*n.x+.15*n.z,.4,1.15);
        colors.push(c.r*light,c.g*light,c.b*light);
      }
      if(ai)for(let j=0;j<ai.count;j++)indices.push(offset+ai.getX(j));
      else for(let j=0;j<av.count;j++)indices.push(offset+j);
    }
    function tube(color,A,B,r,r2=r,segments=12){
      const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],len=Math.hypot(dx,dy,dz);
      const geo=primitive('t'+[r2/r,segments],()=>new T.CylinderGeometry(r2/r,1,1,segments));
      const rot=q.setFromUnitVectors(up,v.set(dx,dy,dz).normalize());
      part(geo,color,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,r,len,r,rot);
    }
    function ring(color,x,y,z,r,thick,rz=0,arc=TAU,rx=0,ry=0){
      const tor=primitive('r'+[thick/r,arc],()=>new T.TorusGeometry(1,thick/r,6,Math.max(7,Math.ceil(arc*5)),arc));
      part(tor,color,x,y,z,r,r,r,rx,ry,rz);
    }
    const shape=g=>(...a)=>part(g,...a);
    draw({box:shape(cube),sphere:shape(ball),bud:shape(low),gem:shape(gem),orb:shape(orb),cyl:shape(cyl),cone:shape(cone),tube,ring});
    const geometry=own(new T.BufferGeometry());
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    return geometry;
  }
  function sentinel(type){
    const boss=type==='boss', scout=type==='scout',guard=type==='guard';
    const highlight=boss?0xff4b77:guard?gold:scout?0xff7044:0xff5980;
    const body=batch(({box,sphere,bud,gem,orb,cone,ring,tube})=>{
      // Floating judge pods; round face, split visor, individual silhouettes.
      orb(black,0,0,0,.85,.83,.78);
      sphere(highlight,0,.04,-.1,.94,.86,.75);
      sphere(white,0,.12,.04,.865,.79,.74);
      sphere(ink,0,.03,.32,.855,.68,.565);
      sphere(black,0,.065,.372,.817,.602,.55);
      ring(highlight,0,.02,.77,.44,.032,0,TAU);
      if(boss){
        gem(gold,0,0,.945,.36,.42,.09);
        gem(white,0,0,1.015,.18,.21,.045);
      } else {
        for(const s of [-1,1]){
          bud(highlight,.205*s,.053,.922,.083,guard?.163:.202,.05,0,0,s*(scout?.21:guard?.020:.34));
          bud(white,.205*s,.102,.959,.035,.075,.03);
        }
      }
      for(const s of [-1,1]){
        bud(ink,.84*s,-.1,0,.2,.34,.36);
        bud(highlight,.94*s,-.08,.03,.129,.24,.255);
        box(white,.85*s,-.055,.295,.15,.07,.06,0,0,.28*s);
        box(highlight,.57*s,-.25,.7,.14,.032,.045,0,0,.3*s);
        if(guard){
          orb(steel,.86*s,.05,-.12,.32,.83,.44);
          box(gold,.98*s,.08,.224,.2,.71,.09,0,0,-.13*s);
          box(white,.975*s,.28,.289,.19,.13,.065);
        }
        if(scout){
          cone(highlight,.77*s,.58,-.21,.22,.93,.19,0,0,-.84*s);
          box(ink,.83*s,.61,-.035,.22,.13,.06,0,0,-.84*s);
        }
        if(boss){
          gem(steel,.92*s,0,-.06,.38,.87,.46);
          gem(pink,1.03*s,.04,.12,.11,.68,.31);
        }
      }
      if(boss){
        for(let i=-2;i<=2;i++){
          const x=.37*i,y=1.04-.07*Math.abs(i);
          cone(gold,x,y,0,.24,i===0?.8:.55,.245,0,0,-i*.18);
          gem(white,x,y+.12,.15,.063,.115,.047);
        }
      }else if(!guard && !scout){
        tube(ink,[0,.68,0],[.15,1.1,0],.049);
        bud(highlight,.15,1.1,0,.145,.145,.145);
      }
      // Three floating signal indicators.
      for(let i=-1;i<=1;i++)box(i===0?gold:white,i*.16,-.58,.59,.114,.046,.05);
      gem(highlight,0,-.9,0,.17,.3,.16);
    });
    const orbit=batch(({box,gem,ring})=>{
      const count=boss?6:guard?4:3;
      for(let j=0;j<count;j++){
        const a=TAU*j/count;
        const d=boss?1.42:guard?1.26:1.13;
        ring(boss?gold:highlight,0,0,-.18,d,boss?.035:.026,a,TAU/count*(boss?.72:.48));
        if(boss||guard){
          gem(white,d*Math.cos(a),d*Math.sin(a),-.18,.099,.099,.12);
          box(highlight,(d+.088)*Math.cos(a),(d+.088)*Math.sin(a),-.18,.19,.095,.1,0,0,a);
        }
      }
    });
    return {body,orbit,highlight};
  }

  function viewModel(){
    const projector=batch(({box,cyl,ring,sphere,orb,gem,tube,bud})=>{
      // Two-hand arcade reader. Chunky rounded housing, open floating lens, toy colours.
      sphere(ink,0,-.016,.012,.106,.09,.171);
      sphere(teal,0,-.009,-.028,.106,.087,.174);
      sphere(blue,0,.009,-.041,.103,.082,.158);
      sphere(orange,0,-.012,.102,.102,.086,.083);
      sphere(white,0,.008,.11,.091,.062,.072);
      cyl(ink,0,.014,.17,.067,.037,.067,Math.PI/2);
      cyl(orange,0,.014,.187,.063,.009,.063,Math.PI/2);
      cyl(ink,0,.014,.193,.056,.006,.056,Math.PI/2);
      ring(steel,0,.014,.196,.047,.0026);
      for(const s of [-1,1]){
        // Flexible side straps, hit readers, and paired team stripes.
        tube(ink,[.077*s,-.026,.048],[.095*s,-.026,-.156],.043,.035);
        tube(orange,[.077*s,-.024,.044],[.095*s,-.024,-.161],.038,.03);
        for(let j=0;j<3;j++)
          box(j===0?white:teal,.091*s,.028,-.065+.031*j,.026,.024,.012,0,-.18*s,.3*s);
        sphere(white,.081*s,.018,.05,.028,.046,.039);
        sphere(orange,.094*s,.027,.057,.021,.035,.031);
        bud(gold,.095*s,.041,.064,.018,.021,.023);
        tube(orange,[.068*s,.005,-.14],[.086*s,.032,-.23],.019,.022);
        tube(white,[.07*s,-.026,-.125],[.067*s,-.023,-.202],.016,.015);
      }
      // Rotational, open tags are intentionally shaped like a bubble wand.
      ring(orange,0,.036,-.22,.1,.022);
      ring(white,0,.036,-.206,.099,.01);
      ring(ink,0,.036,-.211,.079,.008);
      ring(mint,0,.036,-.205,.074,.004);
      for(let i=0;i<4;i++){
        const a=i*TAU/4;
        box(gold,.104*Math.cos(a),.036+.104*Math.sin(a),-.201,.027,.018,.021,0,0,a);
      }
      // Raised top disc and translucent-looking ceramic rim.
      cyl(ink,0,.079,-.045,.064,.02,.064);
      cyl(white,0,.089,-.045,.06,.008,.06);
      cyl(teal,0,.094,-.045,.05,.009,.05);
      ring(mint,0,.099,-.045,.037,.004,0,TAU,Math.PI/2);
      gem(mint,0,.1,-.045,.017,.012,.022);
      // Printed chevrons amid the soft contours.
      for(let j=0;j<2;j++)for(const s of [-1,1])
        box(mint,.012*s,.026-.018*j,.197,.027,.006,.003,0,0,-.43*s);
      // A small, broad rear hand pad (no stock or grip).
      orb(teal,.015,-.067,.09,.061,.055,.058);
    });
    const handL=0xed9660, handR=0xf5a976, knuckle=0xffbd8a;
    const arms=batch(({tube,bud,sphere,box})=>{
      // Left palm cups the outer hoop; the right hand steadies the reader.
      for(const s of [-1,1]){
        const left=s<0;
        const palm=left?[-.098,-.055,-.1]:[.117,-.047,.071];
        const wrist=left?[-.174,-.096,-.026]:[.176,-.103,.145];
        const cuff=left?[-.235,-.123,.016]:[.21,-.136,.185];
        const end=left?[-.49,-.287,.196]:[.38,-.275,.269];
        const a=left?handL:handR;
        tube(a,palm,wrist,.049,.048);
        tube(a,wrist,cuff,.047,.054);
        sphere(a,...wrist,.049,.048,.049);
        sphere(a,...cuff,.055,.054,.055);
        sphere(a,...palm,.052,.051,.066,0,.36*s,.19*s);
        const mix=(f)=>cuff.map((v,i)=>v+(end[i]-v)*f);
        tube(ink,cuff,mix(1.18),.057,.10);
        tube(0x007982,mix(.035),mix(1.21),.065,.11);
        tube(0x07304b,mix(.16),mix(.28),.07,.075);
        tube(white,mix(.165),mix(.2),.071,.074);
        tube(blue,mix(.27),mix(.31),.074,.076);
        tube(orange,mix(-.03),mix(.065),.066,.068);
        // Wrist marker and pulse-shaped badge.
        const strap=mix(.46);
        tube(teal,mix(.36),mix(.58),.079,.087);
        box(ink,strap[0]-.015*s,strap[1]+.06,strap[2],.073,.026,.059,.28,.45*s,-.12*s);
        box(mint,strap[0]-.014*s,strap[1]+.076,strap[2],.033,.005,.016,.28,.45*s,-.12*s);
        for(let j=0;j<4;j++){
          const z=palm[2]-.049+.026*j, len=j===3?.79:1;
          const base=[palm[0]+s*.022,-.06,z];
          const bend=[palm[0]+s*(.032+.002*j),.003-(1-len)*.07,z-.003];
          const tip=[palm[0]+s*.004,.022-(1-len)*.087,z-.004];
          tube(a,base,bend,.014,.012,8);
          tube(handR,bend,tip,.012,.011,8);
          bud(j%2===0?handR:knuckle,...bend,.0135,.0135,.012);
          bud(knuckle,...tip,.012,.012,.012);
        }
      }
    });
    const thumbs=[-1,1].map(s=>batch(({tube,bud})=>{
      const A=[0,0,0],B=[-.009*s,.035,-.033],C=[-.036*s,.057,-.065];
      tube(handR,A,B,.026,.021,10);bud(handR,...A,.026,.026,.025);
      tube(handR,B,C,.021,.0165,10);bud(handR,...B,.021,.021,.021);bud(knuckle,...C,.016,.017,.017);
      bud(0xffd5ad,C[0]+s*.003,C[1]+.013,C[2]+.001,.01,.005,.011,.5,.15,.1*s);
    }));
    const charger=batch(({ring,gem})=>{
      for(let j=0;j<3;j++){
        const a=j*TAU/3;
        ring(mint,0,0,0,.056,.0035,a,1.37);
        gem(white,.055*Math.cos(a),.055*Math.sin(a),0,.005,.01,.006);
      }
    });
    return {projector,arms,thumbs,charger};
  }
  const bots={};
  for(const t of ['scout','sentry','guard','boss'])bots[t]=sentinel(t);
  const view=viewModel();
  for(const geo of primitives.values())geo.dispose();
  return {bots,view};
}

// Short synth notes scheduled on a gameplay clock; no autoplay, no media fetch,
// and no looping sources/timers left sounding in the paused or title screen.
function soundKit(){
  let ac=null,bus=null,enabled=true,dead=false,nextBeat=0,step=0,warningAt=0,damageAt=0;
  const active=new Set();
  function soundOn(value){
    enabled=Boolean(value);
    if(bus)bus.gain.setTargetAtTime(enabled?.57:0,ac.currentTime,.015);
  }
  function unlock(){
    if(dead||!enabled)return;
    try{
      if(!ac){
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Audio)return;
        ac=new Audio();
        bus=ac.createGain();bus.gain.value=.57;bus.connect(ac.destination);
      }
      if(ac.state!=='running')ac.resume()?.catch(()=>{});
    }catch{/* Sound is optional; the visual timing cues are always available. */}
  }
  function tone(from,to,seconds,amp,wave='sine',delay=0){
    if(!enabled||!ac||ac.state!=='running'||!bus||active.size>=32)return;
    const t=ac.currentTime+delay;
    const voice=ac.createOscillator(),env=ac.createGain();
    voice.type=wave;voice.frequency.setValueAtTime(from,t);
    voice.frequency.exponentialRampToValueAtTime(to,t+seconds);
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(amp,t+.008);
    env.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    voice.connect(env);env.connect(bus);
    active.add(voice);
    voice.onended=()=>{active.delete(voice);voice.disconnect();env.disconnect();};
    voice.start(t);voice.stop(t+seconds+.014);
  }
  function event(type){
    if(!enabled||!ac||ac.state!=='running')return;
    switch(type){
      case 'pulse':tone(720,190,.115,.115,'triangle');tone(1080,680,.07,.043);break;
      case 'hit':tone(1200,1680,.075,.057);tone(1540,1740,.075,.049,'sine',.036);break;
      case 'down':tone(587,783,.113,.104);tone(880,1175,.18,.12,'sine',.068);break;
      case 'warning':
        if(ac.currentTime<warningAt)break;
        warningAt=ac.currentTime+.24;
        tone(380,390,.116,.085,'triangle');tone(510,550,.113,.083,'triangle',.11);break;
      case 'burst':tone(296,105,.18,.082,'triangle');break;
      case 'hurt':
        if(ac.currentTime<damageAt)break;
        damageAt=ac.currentTime+.093;
        tone(180,54,.29,.19,'triangle');tone(341,127,.22,.077,'sine',.03);break;
      case 'charge':
        for(let i=0;i<4;i++)tone(250+i*123,355+i*131,.136,.06,'triangle',i*.14);
        break;
      case 'clear':case 'exit':
        (type==='clear'?[523,659,784,988]:[659,784,1046,1318,1568]).forEach((hz,i)=>{
          tone(hz,hz*1.004,.35,.093,'sine',i*.086);
          tone(hz/2,hz/2,.25,.038,'triangle',i*.086);
        });break;
      case 'failure':tone(247,175,.38,.102,'triangle');tone(165,110,.56,.098,'triangle',.2);break;
    }
  }
  function score(cleared,boss){
    if(!enabled||!ac||ac.state!=='running'||ac.currentTime<nextBeat)return;
    const loop=cleared?[293.66,440,587.33,659.25,392,440,587.33,440]:
      boss?[146.83,220,293.66,329.63,174.61,220,261.63,196]:
      [146.83,220,293.66,440,196,293.66,369.99,440];
    const hz=loop[step%8];
    if(!(step%2))tone(hz*.5,hz*.5,.42,.036,'triangle');
    if(!(step%4)&&!cleared)tone(94,52,.17,.069);
    if(step%3===1||cleared)tone(hz*2,hz*2,.22,.017,'sine',.02);
    nextBeat=ac.currentTime+(boss?.222:cleared?.361:.286);
    step=(step+1)%24;
  }
  function dispose(){
    dead=true;
    for(const v of active){try{v.stop();}catch{/* already stopped */}}
    active.clear();bus?.disconnect();ac?.close()?.catch(()=>{});ac=bus=null;
  }
  return {soundOn,unlock,event,score,dispose};
}

export function createFX(T,scene,camera){
  const resources=new Set(), own=x=>{resources.add(x);return x;};
  const group=(parent,label)=>{
    const node=new T.Group();node.name=label;parent.add(node);return node;
  };
  const mesh=(parent,g,m)=>{
    const node=new T.Mesh(g,m);parent.add(node);return node;
  };
  const basic=(color,params={})=>own(new T.MeshBasicMaterial({color,toneMapped:false,...params}));
  const origin=group(scene,'TAG · arena effects'), rig=group(camera,'TAG · two hand reader');
  const audio=soundKit(),art=makeArt(T,own);
  const shell=basic(0xffffff,{vertexColors:true,fog:false});
  const project=mesh(rig,art.view.projector,shell);
  const arms=mesh(rig,art.view.arms,shell);
  const thumbs=art.view.thumbs.map((g,i)=>{
    const thumb=mesh(rig,g,shell);
    thumb.position.set(i?.145:-.135,i?-.019:-.022,i?.156:-.023);
    return thumb;
  });
  const meter=mesh(rig,own(new T.RingGeometry(.043,.05,36,1,Math.PI/2)),basic(mint,{fog:false}));
  meter.position.set(0,.014,.199);
  const charger=mesh(rig,art.view.charger,shell);
  charger.position.set(0,.036,-.204);
  const light=mesh(rig,own(new T.OctahedronGeometry(.018)),basic(mint,{fog:false}));
  light.position.set(0,.036,-.214);
  const glow=mesh(rig,own(new T.RingGeometry(.052,.073,20)),basic(mint,{
    transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide
  }));
  glow.position.set(0,.036,-.229);
  const plate=own(new T.CircleGeometry(1,20)),ring=own(new T.RingGeometry(.92,1,40)),
    rim=own(new T.RingGeometry(.965,1,40)),flashGeo=own(new T.OctahedronGeometry(.9,1));
  const shadowMat=basic(0x121534,{transparent:true,opacity:.34,depthWrite:false});
  const zoneMat=basic(0xff4a37,{transparent:true,opacity:.19,depthWrite:false});
  const targetMat=basic(0xff5641),borderMat=basic(0xffdc83),dangerMat=basic(0xff687d);
  // A cool progress circle is deliberately separate from the warm countdown
  // and the green stability meter. The two downward arrows denote docking.
  const chargingMat=basic(0x4cfff3),dockMat=basic(0xc8ffff);
  const channelMat=basic(0x164961);
  const trackGeo=own(new T.RingGeometry(.99,1.14,36));
  const dockGeo=own(new T.BufferGeometry());
  const arrows=[];
  for(const top of [-.48,-.74])for(const side of [-1,1]){
    const edge=.33*side;
    arrows.push(edge,top,0, 0,top-.15,0, 0,top-.27,0,
                0,top-.27,0, edge,top-.12,0, edge,top,0);
  }
  dockGeo.setAttribute('position',new T.Float32BufferAttribute(arrows,3));
  dockMat.side=T.DoubleSide;
  const botPool=[];
  function flat(parent,g,mat,height){
    const m=mesh(parent,g,mat);m.rotation.x=-Math.PI/2;m.position.y=height;return m;
  }
  function addBot(){
    const main=group(origin,'TAG · judge'),body=group(main,'shell');
    const color=basic(0xffffff,{vertexColors:true});
    const hull=mesh(body,art.bots.scout.body,color);
    const hoops=mesh(body,art.bots.scout.orbit,color);
    const shadow=flat(main,plate,shadowMat,.028);
    const flash=mesh(body,flashGeo,basic(0xfff5d6,{transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
    const cue=mesh(body,ring,targetMat);cue.position.z=.035;
    const focus=group(origin,'TAG · lock field');
    const ground=flat(focus,plate,zoneMat,.033);
    const outer=flat(focus,rim,targetMat,.036);
    const inner=flat(focus,ring,borderMat,.038);
    const source=mesh(body,ring,borderMat);source.position.z=.99;
    const track=mesh(body,trackGeo,channelMat);
    const recovery=mesh(body,own(new T.RingGeometry(1.015,1.115,36,1,Math.PI/2)),chargingMat);
    const dock=mesh(body,dockGeo,dockMat);
    track.name='TAG · recharge track';recovery.name='TAG · recharge arc';dock.name='TAG · dock chevrons';
    track.position.z=.42;recovery.position.z=.44;dock.position.z=.87;
    const slot={main,body,hull,hoops,shadow,flash,cue,focus,ground,outer,inner,source,color,track,recovery,dock,
      type:null,lastWindup:0,lastHp:0,flashLife:0,oldPhase:1};
    botPool.push(slot);return slot;
  }
  const beamGeo=own(new T.CylinderGeometry(1,1,1,6,1,true));
  const streaks=[],ripples=[],hot=new T.Color(),v0=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),axis=new T.Vector3(0,1,0);
  const maxBursts=14;
  for(let i=0;i<maxBursts;i++){
    const mat=basic(white,{transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
    const node=mesh(origin,beamGeo,mat);node.visible=false;
    streaks.push({node,life:0,max:1,thickness:0});
    const wave=mesh(origin,ring,basic(white,{transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
    wave.visible=false;ripples.push({node:wave,life:0,max:1,size:0,start:0});
  }
  let beamIndex=0,ringIndex=0;
  function beam(from,to,color,width,ttl){
    const slot=streaks[beamIndex++%streaks.length],n=slot.node;
    v2.copy(to).sub(from);
    const len=v2.length();
    if(!Number.isFinite(len)||len<.001)return;
    n.position.copy(from).lerp(to,.5);
    n.quaternion.setFromUnitVectors(axis,v2.multiplyScalar(1/len));
    n.scale.set(width,len,width);
    n.material.color.setHex(color);
    slot.life=slot.max=ttl;slot.thickness=width;
    n.visible=true;
  }
  function wave(x,y,z,color,size,ttl,horizontal=false,start=.12){
    const slot=ripples[ringIndex++%ripples.length],n=slot.node;
    n.position.set(x,y,z);
    if(horizontal)n.rotation.set(-Math.PI/2,0,0);else n.quaternion.copy(camera.quaternion);
    slot.life=slot.max=ttl;slot.size=size;slot.start=start;
    n.material.color.setHex(color);n.visible=true;
  }
  const sparkCount=120,sparkState=Array.from({length:sparkCount},()=>({life:0}));
  const sparks=own(new T.InstancedMesh(own(new T.OctahedronGeometry(1)),basic(0xffffff),sparkCount));
  sparks.name='TAG · confetti';sparks.count=0;sparks.frustumCulled=false;sparks.visible=false;
  sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  sparks.setColorAt(0,hot.setHex(white));sparks.instanceColor.setUsage(T.DynamicDrawUsage);
  origin.add(sparks);
  const dummy=new T.Object3D();
  let sparkIndex=0;
  function confetti(x,y,z,count,power,palette){
    for(let j=0;j<count;j++){
      const s=sparkState[sparkIndex++%sparkCount];
      s.x=x;s.y=y;s.z=z;
      const ang=j*2.39996+sparkIndex*.47,speed=power*(.45+.55*Math.random());
      s.dx=Math.cos(ang)*speed;s.dy=(Math.random()*1.46-.22)*power;s.dz=Math.sin(ang)*speed;
      s.life=s.max=.23+Math.random()*.3;s.size=.024+.037*Math.random();
      s.tint=palette[j%palette.length];s.spin=ang;
    }
  }
  function advanceParticles(dt){
    for(const s of streaks)if(s.node.visible){
      s.life=Math.max(0,s.life-dt);const t=s.life/s.max;
      s.node.visible=t>0;s.node.material.opacity=.9*t;
      s.node.scale.x=s.node.scale.z=s.thickness*(.48+.52*t);
    }
    for(const s of ripples)if(s.node.visible){
      s.life=Math.max(0,s.life-dt);const t=s.life/s.max;
      s.node.visible=t>0;s.node.material.opacity=Math.min(1,t*1.7);
      s.node.scale.setScalar(s.size*(s.start+(1-s.start)*(1-t*t)));
    }
    let count=0;
    for(const s of sparkState)if(s.life>0){
      s.life-=dt;
      if(s.life<=0)continue;
      s.x+=s.dx*dt;s.y+=s.dy*dt;s.z+=s.dz*dt;s.dy-=7*dt;
      const size=s.size*Math.min(1,s.life*6);
      dummy.position.set(s.x,Math.max(.07,s.y),s.z);
      dummy.rotation.set(s.spin+7*s.life,2*s.spin,12*s.life);
      dummy.scale.set(size,size*1.9,size*.53);dummy.updateMatrix();
      sparks.setMatrixAt(count,dummy.matrix);sparks.setColorAt(count,hot.setHex(s.tint));count++;
    }
    sparks.count=count;sparks.visible=count>0;
    if(count){sparks.instanceMatrix.needsUpdate=true;sparks.instanceColor.needsUpdate=true;}
  }
  const healthGeo=own(new T.BoxGeometry(1,.085,.035));
  const healthBack=basic(ink),healthFront=basic(acid);
  let aim=0,pulse=0,tilt=0,walk=0,walkAmt=0,dead=false,disposed=false;
  function reset(s){
    aim=0;pulse=0;tilt=0;walk=0;walkAmt=0;dead=false;rig.visible=true;
    for(const a of [...streaks,...ripples]){a.node.visible=false;a.life=0;}
    for(const a of sparkState)a.life=0;
    sparks.visible=false;sparks.count=0;
    while(botPool.length<s.bots.length){
      const slot=addBot();
      slot.back=mesh(slot.body,healthGeo,healthBack);
      slot.hp=mesh(slot.body,healthGeo,healthFront);
      slot.back.position.set(0,1.36,0);slot.back.scale.set(1.1,1.48,1);
    }
    for(let i=0;i<botPool.length;i++){
      const b=s.bots[i],slot=botPool[i];
      slot.main.visible=!!b&&b.hp>0;slot.focus.visible=false;
      slot.lastWindup=0;slot.oldPhase=1;slot.cue.visible=slot.source.visible=slot.back.visible=slot.hp.visible=false;
      slot.track.visible=slot.recovery.visible=slot.dock.visible=false;
      if(!b)continue;
      const model=art.bots[b.type]||art.bots.scout;
      slot.hull.geometry=model.body;slot.hoops.geometry=model.orbit;
      slot.hoops.rotation.z=0;
      slot.flash.visible=false;
      slot.type=b.type;slot.color.color.setHex(0xffffff);
      slot.main.position.set(b.x,0,b.z);
      slot.body.position.set(0,b.y??1.45,0);
      slot.body.scale.setScalar(b.radius||.55);
      slot.shadow.scale.set(b.radius*1.09,b.radius*.89,1);
    }
  }
  function judges(dt,state,reduced){
    for(let i=0;i<state.bots.length;i++){
      const b=state.bots[i],s=botPool[i],boss=b.type==='boss',u=clamp(b.windup||0,0,1);
      s.main.visible=b.hp>0;s.focus.visible=b.hp>0&&u>0;
      if(!s.main.visible)continue;
      const r=b.radius??.58,phase=b.phase||1,t=state.time,flash=b.flash||0;
      s.main.position.set(b.x,0,b.z);
      // Use the collision centre directly: the pod can drop below its original height.
      const docking=b.behavior==='dock', recovering=!u&&(docking||b.behavior==='charge');
      const progress=clamp(b.recovery||0,0,1),moving=b.behavior==='move';
      s.body.position.y=b.y??1.45;
      s.track.visible=s.recovery.visible=recovering;
      s.dock.visible=recovering&&docking;
      if(recovering){
        s.recovery.geometry.setDrawRange(0,6*Math.max(1,Math.round(36*progress)));
        s.dock.position.y=reduced?0:-.052*Math.sin(Math.PI*progress);
      }
      s.hoops.visible=!recovering;
      s.body.rotation.y=Math.atan2(state.x-b.x,state.z-b.z);
      s.body.rotation.z=reduced||recovering?0:Math.sin(t*1.3+i)*(moving?.095:.026);
      s.hoops.rotation.z+=reduced?0:dt*(i%2?1:-1)*((moving?1.38:.46)+u*3+(phase-1)*.65);
      s.hoops.scale.setScalar(1+.06*(phase-1)+u*.065);
      s.flash.visible=flash>0;
      if(s.flash.visible){
        s.flash.scale.setScalar(1.18-.12*flash);
        s.flash.material.opacity=flash*(reduced?.17:.44);
      }
      s.color.color.setRGB((recovering?.72:1)+u*.27+flash*.44,1-u*.20+flash*.4,(recovering?1.12:1)-u*.32+flash*.37);
      if(phase!==s.oldPhase){
        wave(b.x,b.y,b.z,gold,r*2.05,.39);
        if(!reduced)confetti(b.x,b.y,b.z,16,2.8,[pink,gold,white]);
        s.oldPhase=phase;
      }
      s.hp.visible=s.back.visible=!boss&&b.visible!==false&&b.hp<b.maxHp&&b.hp>0;
      if(s.hp.visible){
        const frac=clamp(b.hp/b.maxHp,0,1);
        s.hp.scale.x=frac;s.hp.position.set((frac-1)*.5,1.36,.028);
      }
      s.cue.visible=s.source.visible=s.focus.visible;
      if(s.focus.visible){
        s.focus.position.set(b.targetX??state.x,0,b.targetZ??state.z);
        s.focus.scale.setScalar(b.zoneRadius??1.35);
        // The stationary outer rim is the exact boundary; inner ring counts down.
        s.inner.scale.setScalar(Math.max(.05,.96*(1-u)));
        s.cue.scale.setScalar(1.38-.38*u);
        s.source.scale.setScalar(.19+.25*u);
        s.outer.material=u>.72?borderMat:targetMat;
        s.cue.material=u>.72?borderMat:dangerMat;
        if(!s.lastWindup)audio.event('warning');
      }
      s.lastWindup=u;
    }
  }
  function view(dt,state,input,reduced){
    const target=(state.aim??input.aim)?1:0;
    aim=reduced?target:aim+(target-aim)*(1-Math.exp(-dt*15));
    pulse=Math.max(0,pulse-dt*8);
    const moving=clamp((state.speed??Math.hypot(input.moveX||0,input.moveY||0)*5)/5.8,0,1);
    walkAmt+= (moving-walkAmt)*(1-Math.exp(-dt*10));walk+=dt*(5+moving*4);
    const ease=1-aim, motion=reduced?0:ease;
    const focusTan=Math.tan(camera.fov*Math.PI/360);
    const portrait=clamp(camera.aspect/1.12,.67,1);
    const factor=clamp(focusTan/.7,.53,1.16)*portrait;
    // Compact camera-space projection keeps the hands on this side of walls.
    const depth=.64,mini=Math.max(.30,camera.near*5.8),offset=depth*focusTan;
    const charge=state.charging>0?Math.sin(Math.PI*clamp(state.charging/(state.chargeDuration||1.05),0,1)):0;
    tilt+= (charge-tilt)*(1-Math.exp(-dt*19));
    const sway=motion*.009*walkAmt;
    const settle=reduced?0:tilt;
    rig.position.set(
      ((Math.min(1.94,camera.aspect)*.325*ease)*offset+sway*Math.sin(walk))*mini,
      (-offset*(.51-.05*aim+.055*settle)+sway*Math.cos(walk*2))*mini,
      -(depth-(reduced?0:pulse*.009))*mini
    );
    rig.rotation.set(.076-.045*aim-.12*settle,-.005+ease*clamp(.145*camera.aspect,.09,.31),-.048*ease-.31*settle);
    rig.scale.setScalar(mini*factor);
    // Button press, energy wheel and forearm follow-through; the camera remains level.
    thumbs[1].rotation.x=(reduced?0:pulse*.18);thumbs[0].rotation.z=settle*.16;
    charger.rotation.z+=dt*(reduced?0:1.4+9*charge+6*pulse);
    light.rotation.y+=reduced?0:dt*1.9;
    light.material.color.setHex(state.charging?gold:state.energy<4?orange:mint);
    const en=clamp(state.energy/Math.max(1,state.capacity||18),0,1);
    light.scale.setScalar(.52+.38*en+.72*pulse);
    const progress=state.charging>0?clamp(1-state.charging/(state.chargeDuration||1.05),0,1):en;
    meter.geometry.setDrawRange(0,Math.round(progress*36)*6);
    meter.material.color.copy(light.material.color);
    glow.visible=pulse>0||charge>.01;
    glow.scale.setScalar(1+(reduced?0:.58*pulse));
    glow.material.opacity=(reduced?.16:.61)*pulse+.19*charge;
    project.position.z=reduced?0:pulse*.007;
    arms.position.z=reduced?0:pulse*.003;
  }
  function update(dt,s,input={},opts={}){
    if(disposed)return;
    if(botPool.length<s.bots.length)reset(s);
    const reduced=!!opts.reducedMotion;
    const moving=Number.isFinite(dt)?clamp(dt,0,.15):0;
    if(s.events?.some(e=>e.type==='pulse'))pulse=1;
    view(moving,s,input,reduced);
    judges(moving,s,reduced);
    for(const e of s.events||[]){
      const {type,x,y,z,bot}=e;
      audio.event(type);
      if(!Number.isFinite(x+y+z))continue;
      if(type==='pulse'){
        rig.localToWorld(v0.set(0,.036,-.232));v1.set(x,y,z);
        beam(v0,v1,mint,.011,reduced?.065:.099);
        if(!bot&&!reduced)wave(x,y,z,blue,.26,.14);
      }else if(type==='hit'){
        wave(x,y,z,white,.30,.168);
        if(!reduced)confetti(x,y,z,opts.mobile?4:7,1.75,[mint,white,gold]);
      }else if(type==='down'){
        wave(x,y,z,acid,bot?.type==='boss'?2.2:1.13,.34);
        if(!reduced)confetti(x,y,z,opts.mobile?15:24,3.28,[mint,orange,gold,white]);
      }else if(type==='burst'){
        if(bot)beam(v0.set(bot.x,bot.y,bot.z),v1.set(x,y,z),0xff7750,.045,.16);
        wave(x,.067,z,0xff6e56,e.radius||1.35,.28,true,.65);
        if(!reduced)confetti(x,.12,z,9,2.68,[orange,gold,peach]);
      }else if(type==='clear'){
        wave(x,.074,z,mint,2.25,.55,true);
        if(!reduced)confetti(x,1.9,z,opts.mobile?27:46,3.32,[blue,acid,white,gold]);
      }
    }
    if(s.dead&&!dead)audio.event('failure');
    dead=!!s.dead;
    if(!dead)audio.score(!!s.cleared,s.bots.some(b=>b.type==='boss'&&b.hp>0));
    advanceParticles(moving);
  }
  function dispose(){
    if(disposed)return;disposed=true;
    origin.removeFromParent();rig.removeFromParent();
    for(const x of resources)x.dispose();
    resources.clear();audio.dispose();
  }
  return {reset,update,soundOn:audio.soundOn,unlock:audio.unlock,dispose};
}
