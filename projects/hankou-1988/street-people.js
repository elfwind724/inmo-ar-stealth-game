// Hankou's street life. Units: metres, human and root face -Z. No audio or quest state here.
const PI=Math.PI,TAU=2*PI,{sin,cos,hypot,atan2}=Math;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=x=>x*x*(3-2*x);
const ease=(v,target,k,dt)=>v+(target-v)*(1-Math.exp(-k*dt));
const diff=(a,b)=>atan2(sin(a-b),cos(a-b));
const bearing=(x,z)=>atan2(-x,-z);
function windowed(t,start,end,edge=.32){
 return smooth(clamp((t-start)/edge))*smooth(clamp((end-t)/edge));
}

// Bake each prop into a single coloured mesh, including the smaller seams and ribs.
function props(T){
 const box=new T.BoxGeometry(),round=new T.SphereGeometry(1,10,7),ring=new T.TorusGeometry(1,.06,4,16);
 const can=new T.CylinderGeometry(1,1,1,12),tub=new T.CylinderGeometry(1,.74,1,12);
 const paint=new T.MeshLambertMaterial({vertexColors:true}),cache=new Map();
 const shadowGeom=new T.CircleGeometry(1,16),fade=[];
 for(let i=0;i<18;i++)fade.push(.048,.027,.016,i===0?.55:0);
 shadowGeom.setAttribute('color',new T.Float32BufferAttribute(fade,4));
 shadowGeom.rotateX(-PI/2);
 const shade=new T.Mesh(shadowGeom,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
 shade.name='Contact shade';shade.scale.set(.60,1,.48);shade.position.y=.044;
 function make(name){
  if(cache.has(name))return cache.get(name).clone();
  const pos=[],norm=[],colors=[],idx=[];
  const transform=new T.Matrix4(),normalMat=new T.Matrix3(),vec=new T.Vector3();
  function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const color=new T.Color(c),i=pos.length/3;
   transform.makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);normalMat.getNormalMatrix(transform);
   const a=g.attributes.position,b=g.attributes.normal;
   for(let j=0;j<a.count;j++){
    vec.fromBufferAttribute(a,j).applyMatrix4(transform);pos.push(vec.x,vec.y,vec.z);
    vec.fromBufferAttribute(b,j).applyNormalMatrix(normalMat);norm.push(vec.x,vec.y,vec.z);
    colors.push(color.r,color.g,color.b);
   }
   for(const n of g.index.array)idx.push(n+i);
  }
  const B=(...args)=>add(box,...args);
  if(name==='蒲扇'){
   B(0x714222,0,.11,0,.021,.33,.027);
   add(round,0xe5bc68,0,.297,0,.155,.177,.014);
   add(ring,0xb58846,0,.297,0,.151,.175,.111);
   for(let i=-3;i<=3;i++){
    const a=i*.227;B(0xaf803e,.18*sin(a),.127+.176*cos(a),-.012,.005,.311-Math.abs(i)*.03,.004,0,0,-a);
   }
  }else if(name==='菜篮'){
   add(tub,0x976336,0,-.31,0,.216,.225,.176);
   for(let i=0;i<5;i++)add(ring,i%2?0xc99653:0xebbd72,0,-.398+i*.049,0,.174+i*.012,.14+i*.009,.162,PI/2);
   for(let s of [-1,1])B(0x7b5028,s*.156,-.11,0,.025,.242,.025,0,0,s*.40);
   B(0x875727,0,0,0,.244,.024,.022);
   for(let i=0;i<5;i++)add(round,i%2?0x376c41:0x7b9c49,.078+sin(i*7)*.04,-.169,-.087+i*.034,.047,.13,.05,-.24*i,0,-.46);
   for(let s of [-1,1])add(round,s<0?0xbb482d:0xd6842c,-.088,-.206,s*.062,.063,.063,.064);
  }else if(name==='搪瓷碗'){
   add(tub,0xe6ddbc,0,.035,0,.116,.106,.116);
   add(ring,0x285a78,0,.089,0,.115,.115,.136,PI/2);
   add(can,0xb97832,0,.092,0,.105,.005,.105);
   for(let i=-1;i<=1;i++)B(0x547c38,i*.036,.1,.013*sin(i),.012,.006,.022);
  }else if(name==='长筷'){
   for(let i of [-1,1])B(0x744525,i*.014,0,0,.009,.295,.009,0,0,-i*.021);
  }else if(name==='冰棒'){
   B(0xc79a66,0,.022,0,.019,.16,.016);B(0xdbd298,0,.132,0,.06,.151,.042);
   B(0xb0a56a,0,.112,-.023,.011,.105,.004);
  }else if(name==='汽水'){
   add(can,0x386e51,0,-.012,0,.048,.18,.048);
   add(tub,0x386e51,0,.083,0,.025,.064,.025);
   add(can,0x2d5643,0,.126,0,.02,.065,.02);
   add(can,0xcaa767,0,.162,0,.024,.012,.024);
   add(can,0xeee3b7,0,-.019,0,.05,.075,.05);B(0xba4e2a,0,-.022,-.05,.046,.034,.004);
  }else if(name==='扳手'){
   B(0x707975,0,.025,0,.032,.258,.022);
   B(0xa2ada6,0,.026,-.014,.015,.207,.005);
   for(let s of [-1,1])B(0x747d77,s*.027,.154,0,.025,.065,.021,0,0,-s*.38);
   add(ring,0x8d938a,0,-.098,0,.03,.03,.189);
  }else if(name==='旅行箱'){
   B(0x7f442e,0,-.245,0,.204,.355,.521);
   B(0x4a2c20,0,-.246,0,.217,.023,.533);
   for(let s of [-1,1]){
    B(0xad7650,0,-.246,s*.171,.212,.365,.029);
    B(0xe2ad64,-.11,-.229,s*.171,.024,.057,.051);
    B(0x583927,0,-.033,s*.069,.024,.093,.025);
   }
   B(0x492619,0,0,0,.035,.034,.164);
  }else if(name==='船票'){
   B(0xebd6a0,0,.04,0,.142,.087,.007);B(0xb85036,0,.057,-.005,.112,.013,.004);B(0x34506a,0,.033,-.005,.09,.005,.004);
  }
  const g=new T.BufferGeometry();for(let [k,v] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
  g.setIndex(idx);g.computeBoundingSphere();const m=new T.Mesh(g,paint);m.name=name;cache.set(name,m);return m;
 }
 return {make,shade};
}

export function makeStreetPeople(T,scene,{buildHuman,attachWinterCoat,solids=[],spots=[],extras=[]}){
 const street=new T.Group();street.name='街坊 · 行人';scene.add(street);
 const actors=[],art=props(T),landmarks=[...spots.slice(0,4),...extras];
 const looks=[0xb97c59,0xc98d65,0xb87955,0xd29672,0xc78a62];
 const clear=(x,z)=>!solids.some(s=>Math.abs(s.x-x)<s.w*.5+.255&&Math.abs(s.z-z)<s.d*.5+.255);
 function add(id,role,variant,shirt,pants,height,home,yaw,options={}){
  const i=actors.length,goal=landmarks.find(o=>o.id===id);
  const {body,limbs,head}=buildHuman(T,{variant,shirt,pants,skin:looks[i%looks.length],
    apron:role==='soda'||role==='soup',bag:!!options.bag,articulate:true});
  const root=new T.Group();root.name=goal?.char||id;
  const scale=new T.Group();scale.scale.setScalar(height);root.add(scale);scale.add(body);street.add(root);
  root.add(art.shade.clone());root.rotation.y=yaw;root.position.set(home[0],0,home[1]);
  const path=options.path||[home],next=path.length>1?1:0;
  const a={id,role,root,body,limbs,head,home,height,yaw,path,next,dir:1,
    seed:1.17+i*2.39996,pace:options.pace||1.16,rate:.86+((17*i+5)%23)*.013,
    goal,last:0,items:[],seat:options.seat||0,shelter:options.shelter,delay:options.delay||0,
    stride:(.577*i)%1,motion:0,attention:0,near:false,hello:10,look:yaw};
  for(const [side,type] of options.items||[]){
   const item=art.make(type);body.add(item);a.items.push({side,type,item});
  }
  if(attachWinterCoat)a.coat=attachWinterCoat(T,body,limbs,(i+2)%5);
  actors.push(a);return a;
 }
 // Mission actors are within sight of their *unmodified* interaction rings.
 // The turn to face a caller uses the figure's actual location, not the ring centre.
 add('intro','mother',1,0xa55240,0x453b38,.908,[-69.10,23.62],1.71,
  {items:[[0,'蒲扇']],path:[[-69.10,23.62],[-68.94,24.89]],pace:.69,delay:5});
 add('market','soda',2,0x357487,0x50473e,.94,[-39.34,5.12],2.30,{items:[[0,'汽水']]});
 add('delivery','mechanic',3,0x596d57,0x424849,.974,[-2.4,-38.89],-2.69,{items:[[0,'扳手']]});
 // Keep the dockhand on the landing, clear of both the terminal's full
 // turning sweep and the queue, still <2 m from the original story mark.
 add('dock','dockhand',4,0xa5793f,0x34495d,1.022,[65.61,.64],1.15,
  {path:[[65.61,.64],[65.75,-.58]],pace:.85,delay:2.1});
 add('vendor1','soup',5,0x49776c,0x5e5545,.941,[-49.07,9.04],2.82,{items:[[1,'长筷']]});
 add('vendor2','ice',6,0x9b8260,0x494f4b,.969,[-5.61,44.26],-2.04,{items:[[0,'冰棒']]});
 add('vendor3','caller',7,0x82564f,0x35454a,.929,[40.71,43.49],1.66,
  {path:[[40.71,43.49],[39.11,43.06]],pace:.67,delay:3.7});
 // A street-corner meal, a shaded conversation, and errands in different directions.
 add('摇蒲扇的爹爹','fan',7,0xddd4ad,0x645342,.916,[-67,25.91],.21,{seat:.535,items:[[1,'蒲扇']]});
 add('买菜回家','walk',2,0x965868,0x3a5059,.93,[-65.7,18.9],-1.42,
  {path:[[-65.7,18.9],[-61.1,17.56],[-59.89,13.6],[-59.89,9.92],[-59.89,6.02],[-54.4,4.62]],shelter:3,pace:1.08,items:[[0,'菜篮']]});
 add('吃汤粉','eat',6,0xc6873c,0x324450,.959,[-51.32,8.05],-2.26,{seat:.535,items:[[0,'搪瓷碗'],[1,'长筷']]});
 // Walk the curb-side strip outside the bus body (2.65 + 1.28 m).
 // Fix entire polylines, not just the first waypoint: weather reversals
 // and accelerated boarding clocks must remain safe at any traffic phase.
 add('赶去看电影','walk',0,0x7899a4,0x5c473f,.979,[-52.5,4.52],-1.57,
  {bag:true,path:[[-52.5,4.52],[-29.9,4.52],[-27.5,5.9]],shelter:2,pace:1.37});
 add('送货的师傅','walk',4,0x646f77,0x404b41,1.039,[-8.66,-38.48],PI,
  {path:[[-8.66,-38.48],[-8.66,-4.79],[-12,-4.79],[-19,-4.79],[-18,-5.95]],shelter:4,pace:1.25,items:[[0,'旅行箱']]});
 add('街坊甲','talk',1,0xa34b39,0x5d4c45,.942,[-8.78,41.81],-1.86,{items:[[0,'菜篮']]});
 add('街坊乙','reply',6,0x496985,0x54493e,1.01,[-7.65,42.07],1.34);
 add('赶船的旅客','walk',5,0x628361,0x5c4d42,.92,[10.2,5.91],-1.1,
  // Pass the last stop pole, then bend behind the turning bumper.
  {bag:true,path:[[10.2,5.91],[12.8,4.55],[37,4.55],[53.6,4.55],[56.1,6.64],[65.78,6.64],[66.31,8.2]],shelter:0,pace:1.53});
 add('候船·头排','ticket',0,0xb05d3a,0x404e5a,1.0,[68.84,-1.86],-1.56,{items:[[0,'船票']]});
 add('候船·中间','wait',1,0x426b73,0x3d4852,.917,[67.83,-1.93],-1.58,{bag:true});
 add('候船·后排','luggage',3,0xcbba95,0x455052,.964,[66.84,-1.85],-1.42,{items:[[0,'旅行箱']]});
 add('码头歇脚','fan',7,0x687654,0x544239,.972,[68.23,-6.16],PI/2,{seat:.47,items:[[1,'蒲扇']]});
 // The ticket line at the small shore station, separate from the embarkation lane.
 const shore=[
  ['售票窗前','ticket',4,0x545e5d,0x464947,[64.64,-21.26],'船票'],
  ['攥着船票','wait',0,0x755a59,0x48494a,[64.21,-20.04],'船票'],
  ['提藤箱的旅客','luggage',3,0x7e7b59,0x4c524a,[64.22,-18.77],'旅行箱'],
  ['跑长途的旅客','wait',1,0x526674,0x494b48,[64.31,-17.51],null],
  ['捎东西回家','luggage',6,0x786a60,0x3e474d,[64.27,-16.12],'菜篮'],
  ['接船的街坊','reply',2,0x695955,0x38454e,[63.82,-13.86],null],
  ['在路边等票','wait',7,0x625f50,0x444545,[63.03,-15.02],null],
 ];
 shore.forEach(([id,role,variant,top,pants,at,prop],i)=>{
   const yaw=i===0?-.97:i===5?-.24:.06;
   const path=i>0&&i<5?[at,[at[0]+.07,at[1]-.29]]:undefined;
   add(id,role,variant,top,pants,.932+(i%3)*.033,at,yaw,{path,pace:.46,delay:1.4+i*1.37,bag:i%3===0,items:prop?[[i%2,prop]]:[]});
 });
 // A route is an ordered chain of straight segments. Reverse at its ends instead
 // of teleporting across the block. In rain, stop at a covered waypoint.
 function advance(a,dt,t,player,rain){
  const pos=a.root.position,path=a.path;
  let moving=0,look=a.yaw;
  const dx=player.x-pos.x,dz=player.z-pos.z,r2=dx*dx+dz*dz;
  const near=a.goal && (a.near?r2<18.5:r2<11.9);
  if(near&&!a.near&&a.hello>=5)a.hello=0;
  a.near=!!near;a.hello+=dt;
  a.attention=ease(a.attention,near?1:0,5.6,dt);
  const seeking=rain>.43&&a.shelter!==undefined;
  if(path.length>1&&!near){
   a.delay-=dt;
   if(seeking){
    // Do not leave the route. Turn back toward the awning at the nearest turning point.
    if(a.shelter===a.last)a.hiding=true;
    if(a.hiding&&hypot(path[a.shelter][0]-pos.x,path[a.shelter][1]-pos.z)>.01)a.hiding=false;
    if(a.last!==undefined&&((a.next>a.shelter&&a.dir>0)||(a.next<a.shelter&&a.dir<0))){
     const back=a.last;a.last=a.next;a.next=back;a.dir*=-1;
    }
    a.delay=0;
   }else a.hiding=false;
   const [tx,tz]=path[a.next],u=tx-pos.x,v=tz-pos.z,d=hypot(u,v);
   if(d<.009&&!a.hiding){
    a.last=a.next;
    if(a.next===path.length-1||a.next===0){
     a.dir*=-1;a.delay=(a.goal?4.35:1.32)+1.1*(1+sin(t+a.seed));
    }
    if(seeking&&a.last===a.shelter)a.hiding=true;
    a.next+=a.dir;
   }else if(a.delay<=0&&!a.hiding){
    look=bearing(u,v);
    const facing=Math.max(0,cos(diff(look,a.root.rotation.y)));
    const pace=a.pace*(1+.35*rain)*(1+.035*sin(t*.95+a.seed));
    const step=Math.min(d,pace*dt*facing*clamp(.32+d*1.6));
    const nx=pos.x+u/d*step,nz=pos.z+v/d*step;
    if(clear(nx,nz)){
     pos.x=nx;pos.z=nz;moving=dt>0?step/dt:0;
     a.stride=(a.stride+step/(a.height*1.19))%1;
    }else if(a.last!==undefined){
     // A newly placed prop may invalidate one segment.
     const back=a.last;a.last=a.next;a.next=back;a.dir*=-1;a.delay=.46;
    }
   }else if(!a.goal)look=a.hiding?(pos.z>0?0:PI):a.look;
  }
  if(near&&r2>.002)look=bearing(dx,dz);
  else if(!moving&&!a.near&&a.role==='dockhand')look+=.48*sin(t*.73+a.seed);
  else if(!moving&&a.role==='talk')look+=.09*sin(t*.91);
  a.look=look;
  // Shortest circular turn, capped so a 180-degree turn happens on the spot.
  const dy=diff(look,a.root.rotation.y);
  a.root.rotation.y+=clamp(dy*(1-Math.exp(-9*dt)),-4.55*dt,4.55*dt);
  a.motion=ease(a.motion,clamp(moving/(a.pace*.84)),12,dt);
  a.root.visible=r2<(a.goal?58*58:49*49);
  // Passers-by glance over their shoulder rather than spin at the player.
  a.lookAt=r2<9&&r2>.04?clamp(diff(bearing(dx,dz),a.root.rotation.y),-.55,.55):0;
  return r2;
 }

 function kneel(l,phase,motion,drop,lean,seated,seat,bodyHeight){
  const {L,K,F,side}=l;
  if(seated){
   const angle=Math.acos(clamp((seat/bodyHeight-.397)/.399,-1,1))+side*.009;
   L.rotation.set(angle-lean,0,.065*side);
   K.rotation.x=-angle+.06*side;F.rotation.x=-.06*side;
   return;
  }
  // Planted ankle travels opposite the pelvis while the other foot swings
  // forward in an arc. Two-link IK keeps the shoe flat in the support phase.
  const p=(phase+(side<0?.5:0))%1, swing=clamp((p-.54)/.46);
  const span=.54*1.19,offset=span*(p<.54?p/.54-.5:.5-smooth(swing))*motion;
  const lift=Math.max(0,sin(swing*PI))**1.35*.125*motion,down=.766-drop-lift;
  const a=.399,b=.365,d=clamp(hypot(offset,down),.06,a+b);
  const hip=atan2(-offset,down)+Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
  const knee=-Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
  L.rotation.set(hip-lean,0,side*.027);
  K.rotation.x=knee;
  F.rotation.x=-hip-knee-.16*sin(swing*TAU)*motion;
 }
 function pose(a,worldTime,rain){
  const {body,limbs,role,head,seat,stride,seed,attention}=a;
  const active=(1-attention)*(1-a.motion),t=worldTime*a.rate+seed;
  const breath=sin(t*2.11+.18*sin(t)),busy=windowed(t%7.7,.68,5.65,.74);
  const greet=windowed(a.hello,.04,1.94,.38)*attention;
  const nod=windowed(a.hello,.16,1.25,.22)*sin((a.hello-.16)*5.1);
  const gait=cos(stride*TAU)*a.motion;
  let lean=-.024-.018*breath-.054*a.motion-.045*rain*a.motion;
  let pitch=-.022+.018*breath,yaw=.15*sin(t*.81)+.081*cos(t*1.62),tilt=.018*sin(t*.59);
  const fan=sin(4.75*t+.33*sin(t*.71))*(1-attention)*(1-.82*rain);
  const effort=busy*active;
  
  const bite=windowed(t%4.98,1,3.7,.9);
  let gesture=0;
  if(role==='mechanic'){
   lean-=.42*effort;pitch-=.25*effort;
  }else if(role==='soup'||role==='soda'){
   lean-=.155*effort;pitch-=.22*effort;
  }else if(role==='eat'){lean-=.135;pitch-=.22-.11*bite}
  else if(role==='talk'||role==='reply'){
   const turn=(worldTime+1.35)%8.8;gesture=role==='talk'?windowed(turn,.2,4,.49):windowed(turn,4.38,8.5,.57);
   pitch+=sin(5.7*t)*.079*(1-gesture);lean-=.067*gesture;
  }else if(role==='caller'){lean+=.073*effort;pitch+=.19*effort}
  else if(role==='ticket'){pitch-=.28*effort}
  else if(role==='dockhand'||role==='wait'||role==='luggage'){
   yaw+=.38*busy*sin(.73*t);pitch+=.125*(1-busy);
  }
  // Pitch about the hips: the ankles do not orbit the character when bending.
  const drop=seat?.88-seat/a.height-.079:(.047+.034*cos(stride*TAU*2-.22))*a.motion;
  body.rotation.x=lean;
  body.position.set(.009*sin(t*.96)*(1-a.motion),.88*(1-cos(lean))-drop+.022,-.88*sin(lean));
  if(head){
   head.rotation.x=pitch*(1-attention)+.03*attention-.094*nod;
   head.rotation.y=clamp(yaw*(1-attention)+a.lookAt*(a.near?.75:.6),-.61,.61);
   head.rotation.z=tilt+.036*greet;
  }
  for(const l of limbs){
   kneel(l,stride,a.motion,seat?0:drop,lean,seat>0,seat,a.height);
   const {A,E,side:s}=l;
   let x=-.09-.305*gait*s+.032*breath,el=.205+.13*a.motion,spread=.085,across=0;
   if(seat){x=.45;el=.54;spread=.12}
   if(role==='mother'&&s<0||role==='fan'&&s>0){
    const cooling=(.22+.78*busy)*(1-attention)*(1-.8*rain)*(1-a.motion);
    x=.12+.27*cooling+.035*fan;el=.52+cooling*(1.08+.33*fan);
    spread=.2;across=.43*cooling;
   }else if(role==='mechanic'){
    x=.02+(.59+.16*sin(5.7*t))*effort;el=.31+(.56+.17*sin(5.7*t+1.5))*effort;
    across=.24*effort;spread=.094;
   }else if(role==='soda'){
    x=.26+.61*effort;el=.84+.16*effort;spread=.16;across=.35;
   }else if(role==='soup'){
    x=.32+.64*effort+.068*sin(5*t)*active;el=.75+(.27+.13*cos(5*t))*effort;
    across=.27+.15*sin(t*4.1)*active;spread=.145;
   }else if(role==='ice'&&s<0){
    x=.31+.525*effort;el=.93+.25*effort;spread=.17;
   }else if(role==='caller'&&s<0){
    x=.105+.74*effort;el=.23+1.92*effort;across=.61*effort;
   }else if(role==='dockhand'&&s>0){
    x+=1.4*effort;el+=.05*effort;spread+=.72*effort;
   }else if(role==='eat'){
    x=s<0?.585+.27*bite:.44+.55*bite;el=s<0?1.09+.1*bite:1.44+.48*bite;
    spread=.055;across=s<0?.48:.72-.11*bite;
   }else if((role==='talk'||role==='reply')&&s>0){
    x=.06+gesture*(.53+.25*sin(4.3*t));el=.26+.76*gesture;
    spread+=.29*gesture;across=.3*gesture;
   }else if(role==='ticket'&&s<0){
    x=.38+.31*effort;el=.51+.62*effort;across=.47*effort;
   }else if(role==='wait'&&s<0){
    x=.16+.69*effort;el=.22+1.8*effort;across=.46*effort;
   }
   if(s<0&&a.items.some(p=>p.type==='菜篮'||p.type==='旅行箱')){
    x=-.15+.106*gait;el=.22;spread=.245;
   }
   if(a.goal){
    // A greeting is a single wave on approach, followed by a quiet listening pose.
    const freeSide=role==='soup'?-1:1;
    if(s===freeSide){
     x=x*(1-attention)+.075*attention+.965*greet;
     el=el*(1-attention)+.33*attention+1.56*greet;
     spread=spread*(1-attention)+.12*attention+.62*greet;
     across=across*(1-attention)+.24*greet;
    }
   }
   A.rotation.set(x,s*across,s*spread,'YXZ');
   E.rotation.set(el,0,s*(s===(role==='soup'?-1:1)?.39*sin(a.hello*10.4)*greet:0));
  }
  for(const {item,side,type} of a.items){
   const {A,E}=limbs[side];
   item.position.set(0,-.31,-.021).applyQuaternion(E.quaternion).add(E.position).applyQuaternion(A.quaternion).add(A.position);
   item.rotation.set(-lean,0,0);
   if(type==='蒲扇')item.rotation.set(-lean+.46*fan,-.32,.22*(side?-1:1));
   if(type==='扳手')item.rotation.set(-1.17-.28*sin(5.7*t)*effort,-.2,-.1);
   if(type==='长筷')item.rotation.set(role==='eat'?-.65-.49*bite:-.22+.24*sin(5*t)*active,-.4,.37);
   if(type==='菜篮'||type==='旅行箱')item.rotation.x+=.11*gait;
   if(type==='船票')item.rotation.x=-.43;
  }
 }
 function update(t,dt,player,weather={}){
  const rain=clamp(weather?.rain||0),cold=clamp(weather?.snow||0);
  for(const a of actors){
   const d2=advance(a,dt,t,player,rain);
   if(!a.root.visible)continue;
   a.coat?.(cold>.4);
   // Update distant gestures at 12 Hz while keeping root movement continuous.
   if(d2>27*27&&a.poseTime!==undefined&&t>=a.poseTime&&t-a.poseTime<.08)continue;
   a.poseTime=t;pose(a,t,Math.max(rain,cold));
   for(const {type,item} of a.items) if(type==='蒲扇')item.visible=cold<.45;
  }
 }
 for(const a of actors)pose(a,0,0);
 return {actors,update};
}

