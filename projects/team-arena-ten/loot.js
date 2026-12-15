// Miniature club gear. No colliders: the tournament rules alone own the pickup.
const CLUB = {
  // shell, trim, ink, highlight, paint, width
  sidearm:[0xedb635,0xb4801b,0x31354a,0xffedaa,0xffda42,.81],
  scatter:[0xe8748a,0xac4563,0x42323d,0xffdece,0xff708b,.95],
  stream:[0x26c990,0x22676b,0x22383d,0xc3efe6,0x47ffbd,1.04],
  field:[0x368b8f,0xf7802f,0x1f333e,0xa5e9d7,0xb8f54d,1],
  precision:[0x9776d7,0x53407b,0x292941,0xe4d7ff,0xb597ff,1.19]
};

// Bake the miniature as one indexed, vertex-coloured mesh per style. Baked soft
// studio shading keeps the paint colours readable even in the dimmer offices.
function sculpt(T,id,paint){
  const [shell,trim,ink,ice,,width]=CLUB[id];
  const positions=[],colours=[],indices=[],v=new T.Vector3(),n=new T.Vector3();
  const ball=new T.SphereGeometry(.5,10,7),box=new T.BoxGeometry(1,1,1);
  const white=0xfffcf0,apricot=0xff832e;
  function part(g,tint,x,y,z,w,h,d,a=0){
    const base=positions.length/3,c=new T.Color(tint),ca=Math.cos(a),sa=Math.sin(a);
    const p=g.attributes.position,norm=g.attributes.normal;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      positions.push(x+ca*v.x*w-sa*v.y*h,y+sa*v.x*w+ca*v.y*h,z+v.z*d);
      n.fromBufferAttribute(norm,i);n.set(n.x/w,n.y/h,n.z/d).normalize();
      const value=Math.min(1,.48+.58*Math.max(0,(.7*ca-.34*sa)*n.y+(.7*sa+.34*ca)*n.x+.65*n.z));
      colours.push(c.r*value,c.g*value,c.b*value);
    }
    if(g.index){for(const k of g.index.array)indices.push(base+k);}
    else for(let j=0;j<p.count;j++)indices.push(base+j);
  }
  const oval=(...args)=>part(ball,...args), tape=(...args)=>part(box,...args);
  function patch(colour,points,z,depth,bevel=.015){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
    part(g,colour,0,0,z-depth/2,1,1,1);g.dispose();
  }
  const left=-width*.5,right=width*.5,short=id==='sidearm',rose=id==='scatter',long=id==='precision';
  const hub=left+(rose?.17:.10),back=right-.16;
  // Rubber sling, contrasting team stripes and cushioned hand pads.
  patch(ink,[[back-.13,.01],[back+.015,.015],[back+.13,-.223],[back+.1,-.28],[back-.032,-.28]],0,.126);
  tape(trim,back+.038,-.246,0,.168,.057,.157,.07);
  for(let i=0;i<3;i++)tape(ice,back-.022+i*.021,-.109-i*.041,.073,.074,.012,.009,.17);
  if(!short){
    const anchor=hub+(long?.26:.11);
    patch(ink,[[anchor-.052,-.037],[anchor+.042,-.037],[anchor+.129,-.214],[back+.022,-.226],[back+.021,-.277],[anchor+.093,-.277]],0,.084,.009);
    tape(trim,anchor+.049,-.147,0,.081,.147,.107,.53);
    tape(ice,anchor+.01,-.104,.058,.08,.019,.013,.53);
  }
  const neck=long?hub+.24:hub+.025;
  patch(ink,[[hub,.068],[neck+.1,.092],[right-.07,.124],[right-.025,.053],[right-.065,-.039],[neck+.08,-.096],[hub,-.075]],0,.16);
  patch(shell,[[hub+.019,.083],[neck+.109,.119],[right-.071,.135],[right-.02,.069],[right-.099,.013],[neck+.065,-.045],[hub+.02,-.048]],0,.18);
  tape(trim,right-.141,.039,.104,.172,.042,.01,.15);
  const crest=back-.066;
  // Candy-coloured paint pearls in a raised pill-shaped display.
  const w=short?.303:rose?.402:.432,x=right-.091-w/2;
  oval(ink,x,.209,0,w+.058,.239,.191);
  oval(ice,x,.22,.012,w+.032,.204,.186);
  oval(trim,x,.202,.034,w+.017,.157,.162);
  const count=short?3:4;
  for(let i=0;i<count;i++){
    const bx=x+(i-(count-1)/2)*.094;
    oval(paint,bx,.198,.092,.101,.103,.093);
    oval(white,bx+.012,.218,.134,.024,.02,.01);
    if(i>0)oval(paint,bx-.047,.253,.057,.085,.09,.078);
  }
  tape(white,x-.023,.295,.077,w*.58,.013,.015);
  tape(ink,x+.026,.215,.114,.031,.206,.022);
  tape(apricot,x+.026,.137,.125,.036,.051,.022);
  // Oversized foam accents and club crests distinguish silhouettes at distance.
  oval(ink,hub,.01,0,rose?.289:.17,rose?.34:long?.165:.217,.223);
  oval(apricot,hub-.04,.011,0,rose?.211:.11,rose?.307:long?.152:.219,.239);
  if(rose){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      oval(i%2?ice:paint,hub+.123*Math.cos(a),.012+.133*Math.sin(a),.087,.141,.079,.084,a);
    }
    oval(ink,hub,.012,.113,.183,.183,.048);
    oval(apricot,hub,.012,.135,.106,.106,.039);
  }else if(id==='stream'){
    for(let i=0;i<4;i++){
      const a=hub+.125+i*.091;
      oval(i%2?trim:paint,a,.100,.088,.065,.208,.069,-.59);
      tape(ice,a,.018,.12,.033,.084,.016,-.59);
    }
  }else if(long){
    const x0=hub+.25;
    oval(ink,x0,.031,.1,.402,.112,.04);
    tape(0xbff85f,x0,.031,.128,.297,.015,.014);
    for(let i=0;i<2;i++)oval(0xe5ff94,x0,.031,.136,.042,.143,.031,i*Math.PI/2);
    tape(ice,x0,.126,.087,.367,.022,.019,.047);
  }else if(short){
    oval(ink,hub+.204,.019,.102,.171,.154,.036);
    oval(paint,hub+.204,.019,.118,.126,.116,.034);
    for(let i=0;i<3;i++)tape(ice,hub+.204,.019,.136,.092,.011,.008,i*Math.PI/3);
  }else{
    for(let i=0;i<3;i++)tape(i===0?paint:ice,hub+.138+i*.056,.038,.115,.034,.118,.019,-.45);
    oval(apricot,crest+.014,.059,.111,.111,.111,.028);
    oval(ink,crest+.014,.059,.13,.057,.057,.018);
  }
  box.dispose();ball.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));g.setIndex(indices);
  g.computeBoundingBox();g.computeBoundingSphere();g.name='Club '+id;
  return g;
}

export function createLoot(THREE,scene,kits=[]){
  const T=THREE,layer=new T.Group();layer.name='Paint cabinet vouchers';scene.add(layer);
  const objects=new Map(),models=new Map(),palette=new Map(kits.map(k=>[k.id,k.paint]));
  const enamel=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const ringG=new T.RingGeometry(.348,.392,32);
  const rimG=new T.RingGeometry(.326,.414,32);
  const ink=new T.MeshBasicMaterial({color:0x193342,toneMapped:false});
  function create(d){
    const id=Object.hasOwn(CLUB,d.kit)?d.kit:'field';
    if(!models.has(id)){
      const paint=palette.get(id)??CLUB[id][4];
      models.set(id,{geometry:sculpt(T,id,paint),mat:new T.MeshBasicMaterial({color:paint,toneMapped:false})});
    }
    const {geometry,mat}=models.get(id);
    const group=new T.Group(),token=new T.Mesh(geometry,enamel);
    group.name='Paint drop '+d.id;token.name='Paint miniature '+id;token.userData.kit=id;
    const floor=new T.Mesh(ringG,mat),rim=new T.Mesh(rimG,ink);
    floor.name='Paint ring';floor.rotation.x=-Math.PI/2;floor.position.y=.004;
    rim.name='Ring trim';rim.position.z=-.004;floor.add(rim);
    group.add(token,floor);layer.add(group);
    return {group,token,floor,kit:d.kit,phase:(Number(d.id)||0)*1.62};
  }
  function reset(){layer.clear();objects.clear();}
  let frame=0;
  function update(s,reduced=false){
    frame++;
    for(const d of s.drops||[]){
      let o=objects.get(d.id);
      if(!o||o.kit!==d.kit){
        if(o)layer.remove(o.group);
        o=create(d);objects.set(d.id,o);
      }
      o.frame=frame;o.group.position.set(d.x,.015,d.z);
      const selected=d.id===s.pickup?.id,time=(s.time||0)*2.25+o.phase;
      const dx=(s.x??d.x)-d.x,dz=(s.z??d.z+1)-d.z,range=Math.hypot(dx,dz);
      const y=.575+(reduced?0:.042*Math.sin(time));
      o.token.position.y=y;
      // Show the player a readable three-quarter view, never an edge-on spin.
      const tilt=Math.atan2((s.eye??1.65)-y,Math.max(.42,range));
      o.token.rotation.set(-tilt*.74,Math.atan2(dx,dz)-.29+(reduced?0:.115*Math.cos(time*.78)),-.074,'YXZ');
      o.token.scale.setScalar(selected?1.105:1);
      o.floor.scale.setScalar(selected?1.24:1);
    }
    for(const [id,o] of objects)if(o.frame!==frame){layer.remove(o.group);objects.delete(id);}
  }
  function destroy(){
    reset();scene.remove(layer);enamel.dispose();ringG.dispose();rimG.dispose();ink.dispose();
    for(const {geometry,mat} of models.values()){geometry.dispose();mat.dispose();}
    models.clear();
  }
  return {reset,update,destroy};
}
