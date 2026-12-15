import {createFace9} from './faces9.js';
import {createBalloon9} from './balloon9.js';

const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));

// The figure workshop shares its mesh buffers. Tint only copies of this
// character's quilted jacket and scarf, retaining seams and brass fasteners.
function dressYan(T,body,head){
  if(!head)return;
  const cloth=new T.Color(0x63564a),scarf=new T.Color(0xb5a491);
  const orange=new T.Color(0xb64429),gray=new T.Color(0xb4b8b6);
  const dyed=new Map();
  body.traverse(mesh=>{
    if(!['Padded cotton coat','Quilted upper sleeve','Winter cuff'].includes(mesh.name))return;
    if(!dyed.has(mesh.geometry)){
      const copy=mesh.geometry.clone(),c=copy.attributes.color;
      for(let i=0;i<c.count;i++){
        const r=c.getX(i),g=c.getY(i),ratio=r/g;
        const isWool=Math.abs(ratio-scarf.r/scarf.g)<.005;
        if(!isWool&&Math.abs(ratio-cloth.r/cloth.g)>.005)continue;
        const ink=isWool?gray:orange,weight=r/(isWool?scarf.r:cloth.r);
        c.setXYZ(i,ink.r*weight,ink.g*weight,ink.b*weight);
      }
      dyed.set(mesh.geometry,copy);
    }
    mesh.geometry=dyed.get(mesh.geometry);
  });
  // Interlocking braid segments and pale cloth knots, one instanced draw.
  const braids=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial(),24);
  const k=new T.Object3D(),brown=new T.Color(0x221d1c),cream=new T.Color(0xffebbb);
  braids.name='阿燕 · 双辫与棉布结';braids.frustumCulled=false;
  let i=0;
  function link(x,y,z,w,h,d,angle,color){
    k.position.set(x,y,z);k.scale.set(w,h,d);k.rotation.z=angle;k.updateMatrix();
    braids.setMatrixAt(i,k.matrix);braids.setColorAt(i++,color);
  }
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      const step=j/7,sign=j%2?1:-1;
      link(side*(.115+.043*step+.006*sign),.093-j*.03,.041-.192*step,
        .034-.013*step,.042,.038,-side*sign*.53,brown);
    }
    link(side*.157,-.15,-.152,.023,.04,.027,side*.2,brown);
    link(side*.158,-.124,-.153,.026,.011,.023,0,cream);
    for(const loop of [-1,1])link(side*.157+loop*.02,-.12,-.165,.019,.009,.008,loop*.47,cream);
  }
  head.add(braids);
}

const signs={
  hit:['命中','+1'],heavy:['重投','+2'],caught:['阿燕','+1'],
  guard:['挡住了',''],wall:['撞墙',''],crate:['碰箱',''],shield:['被挡','']
};
export function createSnowFx9({T,root,hud,camera,body,head,limbs,avatarBody,tone}){
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const low=()=>motion?.matches===true;
  const element=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e;};
  const frost=element('div','sf9-frost');
  frost.setAttribute('aria-hidden','true');frost.hidden=true;hud.append(frost);
  const bubble=createBalloon9(hud,true),point=new T.Vector3(),dummy=new T.Object3D();
  const face=createFace9(head);dressYan(T,body,head);
  body.rotation.order='YXZ';
  const throwing=limbs.find(l=>l.side===1);
  const mitten=new T.Mesh(new T.SphereGeometry(.112,9,7),new T.MeshLambertMaterial({color:0xfaf5eb}));
  mitten.visible=false;throwing?.E?.add(mitten);mitten.position.set(0,-.32,-.024);

  // One pool for each moving snowball. Simultaneous hits never erase each
  // other's powder or score burst, and no textures/meshes are built on impact.
  const grain=new T.SphereGeometry(.046,6,4);
  const slots=[0,1].map(i=>{
    const cloud=new T.InstancedMesh(grain,new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}),30);
    cloud.visible=false;cloud.frustumCulled=false;cloud.name='雪沫 · '+(i?'阿燕':'小满');root.add(cloud);
    const pop=element('div','sf9-impact'),ink=element('div','sf9-ink');
    const label=element('b','sf9-label'),points=element('strong','sf9-points');
    pop.hidden=true;pop.setAttribute('aria-hidden','true');ink.append(label,points);pop.append(ink);hud.append(pop);
    const white=new T.Color(0xfffcf3),blue=new T.Color(0xb7ddec);
    for(let j=0;j<30;j++)cloud.setColorAt(j,j%4===0?blue:white);
    return {cloud,pop,label,points,kind:'',age:10,at:new T.Vector3()};
  });
  let voice=null,poseClock=0,aimed=false,playerLean=false,turn=0;
  function speak(text,mood='smile',duration=1.62,delay=0){
    bubble.hide();voice={text,mood,duration,age:-delay,shown:false};
  }
  function reset(start=false){
    for(const s of slots){s.cloud.visible=false;s.pop.hidden=true;s.age=10;s.kind='';}
    poseClock=turn=0;frost.hidden=true;mitten.visible=false;aimed=false;
    voice=null;bubble.hide();face?.reset();
    body.rotation.x=body.rotation.z=0;head?.rotation.set(0,0,0);
    if(avatarBody&&playerLean)avatarBody.rotation.z=0;
    playerLean=false;
    if(start)speak('准备好冒？','smile',1.55,.32);
  }
  function finish(won,tie){
    speak(tie?'再比一盘？':won?'你蛮厉害咧！':'下盘让你先。',tie?'call':'laugh',2.65,.75);
  }
  function impact(p,{enemy,hit,heavy,cover,shielded}){
    const s=slots[enemy?1:0];
    const kind=hit?(enemy?'caught':heavy?'heavy':'hit'):
      (cover||shielded)?(enemy?'guard':cover?.kind||'shield'):'miss';
    s.kind=kind;s.age=0;s.at.set(p.x,Math.max(.095,p.y),p.z);
    s.pop.dataset.result=kind;
    s.cloud.count=low()?7:kind==='heavy'?30:hit?23:kind==='miss'?10:16;
    s.life=kind==='heavy'?.54:hit?.46:.36;
    s.reach=kind==='heavy'?1.12:hit?.85:kind==='miss'?.38:.56;
    s.pop.hidden=true;
    if(signs[kind]){
      [s.label.textContent,s.points.textContent]=signs[kind];
      tone(hit?175:230,.105,.028,hit?68:113,'triangle');
      if(hit&&!enemy)tone(heavy?670:518,.204,.027,heavy?1120:765,'sine');
      if(kind==='caught')tone(384,.18,.022,185,'sine');
      if(kind==='guard')tone(690,.11,.014,525,'triangle');
    }else tone(120,.09,.018,70,'triangle');
    if(kind==='caught')speak('打中啦！','laugh',1.23,.2);
    if(kind==='heavy')speak('哎呀，雪进领口了！','flinch',1.52,.63);
    if(kind==='hit')speak('呀，好冰！','surprise',1.32,.54);
    if(kind==='guard')speak('躲得蛮快！','smile',1.3,.31);
    if(kind==='shield'||kind==='wall')speak('嘿，打不倒！','laugh',1.32,.53);
  }
  function drawSlot(s,dt){
    if(s.age>1.05)return;
    s.age+=dt;
    const {cloud,pop,kind,life,at,age}=s;
    const f=age/life,mild=low();
    cloud.visible=f<1;
    if(cloud.visible){
      const reach=s.reach*(mild?.4:1)*Math.pow(f,.68);
      cloud.material.opacity=(1-f*f)*.96;
      for(let j=0;j<cloud.count;j++){
        const a=j*2.399963,r=reach*(.55+.15*(j%4));
        const lift=reach*(.37+.21*(j%6))-.55*f*f;
        dummy.position.set(at.x+Math.cos(a)*r,Math.max(.04,at.y+lift),at.z+Math.sin(a)*r);
        const size=(.76+.27*(j%5))*(1-.72*f);
        dummy.scale.set(size,size*(j%3===0?.56:1.11),size);
        dummy.updateMatrix();cloud.setMatrixAt(j,dummy.matrix);
      }
      cloud.instanceMatrix.needsUpdate=true;
    }
    if(kind==='caught'){
      frost.hidden=mild||age>.57;
      if(!frost.hidden)frost.style.opacity=String(.85*(1-age/.57));
    }
    if(!signs[kind]||age>.84){pop.hidden=true;return;}
    const w=window.innerWidth,h=window.innerHeight;
    point.copy(at).project(camera);
    let px=(1+point.x)*w*.5,py=(1-point.y)*h*.5;
    // A return throw can score in the same quarter-second. Keep our blue
    // incoming stamp low-left, out of the amber score burst on narrow phones.
    if(kind==='caught'){px=w*(w<520?.19:.26);py=h*(w<520?.70:.60);}
    else if(!(point.z>=-1&&point.z<=1&&Math.abs(point.x)<1.09&&Math.abs(point.y)<1.09)){pop.hidden=true;return;}
    else {
      // Leave the crosshair and the actual snow burst readable beneath the ink.
      px+=Math.min(45,w*.095)*(point.x<.32?1:-1);py-=h<480?16:27;
    }
    const pad=w<520?(kind==='heavy'?70:62):78;
    px=clamp(px,pad,w-pad);py=clamp(py,h<480?104:155,h-(h<480?84:160));
    const size=mild?1:age<.12?.66+.52*Math.sin(age*13):1+.18*Math.max(0,1-(age-.12)/.12);
    const rise=mild?0:Math.min(28,h*.036)*age;
    pop.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py-rise)+'px,0) scale('+size.toFixed(3)+')';
    pop.style.opacity=String(Math.min(1,(.84-age)/.25));pop.hidden=false;
  }
  function update(dt,{aim,flight,showEnemy,ending}){
    poseClock+=dt;camera.updateMatrixWorld();
    for(const s of slots)drawSlot(s,dt);
    if(aim&&!aimed&&!ending){
      if(!voice&&turn++%2===0)speak('接倒！','grit',.88);
    }
    aimed=aim;mitten.visible=aim&&!ending;
    const mild=low(),out=slots[0],incoming=slots[1];
    const recoil=s=>mild||s.age>=.44?0:Math.sin(Math.PI*s.age/.44)*(1-s.age/.6);
    const flinch=out.kind==='hit'||out.kind==='heavy'?recoil(out)*(out.kind==='heavy'?1.23:1):0;
    const shrug=incoming.kind==='caught'?recoil(incoming):0;
    if(avatarBody&&(shrug||playerLean)){avatarBody.rotation.z=-shrug*.125;playerLean=shrug!==0;}
    body.rotation.x=flinch*.147-(showEnemy?.02:.054);
    body.rotation.z=-flinch*.11;
    const toss=flight==null?0:1-clamp(flight/.49,0,1);
    const back=showEnemy?0:1;
    for(const {A,E,L,K,F,side} of limbs){
      const hand=side===1;
      A.rotation.x=.20+flinch*.84+(hand?(aim?-1.44:toss*1.69):aim?.57:.08);
      A.rotation.z=side*(.09+flinch*.58+(hand&&aim?.77:0));
      if(E)E.rotation.x=hand&&aim?2.05:.55+.12*flinch;
      L.rotation.x=back*1.09+.15*Math.cos(poseClock*3)*side;
      if(K)K.rotation.x=-back*2.11;
      if(F)F.rotation.x=back*1.02;
    }
    if(head){
      head.rotation.x=.05+flinch*.38+(aim?.05:0);
      head.rotation.z=flinch*.31+(mild?0:.04*Math.sin(poseClock*2.85));
    }
    let mood=aim?'grit':'calm',talking=false;
    if(voice){
      voice.age+=dt;
      const v=voice;
      if(v.age>=v.duration){voice=null;bubble.hide();}
      else if(v.age>=0){
        mood=v.mood;talking=true;
        if(!v.shown){
          v.shown=true;
          bubble.show({speaker:'阿燕',text:v.text,mood,art:mood==='grit'||mood==='flinch'?'yan-determined':'yan'});
        }
        if(head)head.localToWorld(point.set(0,.365,0));
        else {point.copy(body.position);point.y+=1.89;}
        bubble.place(point.project(camera),mild?1:Math.min(1,(v.duration-v.age)/.17));
      }
    }
    if(flinch>.02)mood='flinch';
    face?.pose(mood,poseClock,1,talking,mild);
  }
  return {reset,finish,impact,update};
}
