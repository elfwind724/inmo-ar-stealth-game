import {FEEL,playPaint,playPaintHit,preparePaint} from './paintfeel.js';
// Recreational paint-tag art. All shapes, motion, and sounds are generated here.
// Baked vertex colours keep the team players legible across all ten palettes.
const TAU = Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const COLORS={ink:0x102339,steel:0x325274,white:0xfff6d9,mint:0x8dffeb,blue:0x06c7cf,teal:0x007386,
  orange:0xff6831,peach:0xffb67e,pink:0xff397a,gold:0xffc334,acid:0xd5ff6d,black:0x121731};
const {ink,steel,white,mint,blue,teal,orange,peach,pink,gold,acid,black}=COLORS;

// Shared shape dimensions for the arcade mitts, support pads, and shell.
// All animation runs on their common parent; no independent hand drift.
const profiles={
  sidearm:{front:-.055,rear:.048,edge:-.094,tip:-.159,end:.104},
  field:{front:-.144,rear:.074,edge:-.199,tip:-.314,end:.13},
  precision:{front:-.172,rear:.074,edge:-.229,tip:-.35,end:.13},
  scatter:{front:-.13,rear:.074,edge:-.183,tip:-.272,end:.13},
  stream:{front:-.118,rear:.07,edge:-.172,tip:-.25,end:.126}
};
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
    const positions=[],colors=[],normals=[],indices=[];
    function part(geo,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,fullbright=false) {
      const av=geo.getAttribute('position'),an=geo.getAttribute('normal'),ai=geo.index,offset=positions.length/3;
      if(rx && rx.isQuaternion)q.copy(rx);else q.setFromEuler(e.set(rx,ry,rz));
      mat.compose(p.set(x,y,z),q,scale.set(w,h,d));normal.getNormalMatrix(mat);
      c.setHex(color);
      for(let j=0;j<av.count;j++){
        v.fromBufferAttribute(av,j).applyMatrix4(mat);positions.push(v.x,v.y,v.z);
        n.fromBufferAttribute(an,j).applyMatrix3(normal).normalize();
        normals.push(n.x,n.y,n.z);
        const light=fullbright?1:clamp(.87+.15*n.y-.09*n.x+.08*n.z,.62,1.1);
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
    // Non-uniform body profiles: each row is a cross-section [height, half
    // width, half depth, optional forward offset]. No imported people.
    function loft(color,rows,steps=14,across=false){
      const pos=[],tri=[];
      rows.forEach(([y,w,d,offset=0],r)=>{
        for(let j=0;j<steps;j++){
          const a=TAU*j/steps;
          pos.push(Math.sin(a)*w,y,Math.cos(a)*d+offset);
          if(!r)continue;
          const u=(r-1)*steps+j,v=(r-1)*steps+(j+1)%steps;
          tri.push(u,v,u+steps,v,v+steps,u+steps);
        }
      });
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setIndex(tri);geo.computeVertexNormals();
      part(geo,color,0,0,0,1,1,1,across?Math.PI/2:0);geo.dispose();
    }
    const shape=g=>(...a)=>part(g,...a);
    draw({loft,box:shape(cube),sphere:shape(ball),bud:shape(low),gem:shape(gem),orb:shape(orb),cyl:shape(cyl),cone:shape(cone),tube,ring});
    const geometry=own(new T.BufferGeometry());
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    return geometry;
  }
  function sentinel(type){
    // Four adult rec-league silhouettes. The coordinates are in metres relative
    // to the bib. Goggles and a colourful padded smock are part of every kit.
    const boss=type==='boss', scout=type==='scout',guard=type==='guard';
    const highlight=boss?0xe4a337:guard?0xbe5738:scout?0xe47732:0xd47643;
    const trim=boss?0x2c3443:guard?0x32536c:scout?0x30615c:0x703c44;
    const shirt=boss?0x33465d:guard?0x6088a3:scout?0xe2e8d9:0xc4d7e0;
    const seam=boss?0x253345:guard?0x4e728c:scout?0xb2c3bb:0x8ca7b2;
    const skin=boss?0xd79975:guard?0xb8805c:scout?0xe9b28e:0xe1a580;
    const skinDark=boss?0xb77d5c:guard?0x935e45:scout?0xcc9672:0xc78764;
    const hair=guard?0x252127:scout?0x352627:boss?0x282323:0x402d28;
    const suit=boss?0x45464e:guard?0xb59b77:scout?0x365878:0x46576a;
    const stitch=guard?0x7c6a52:scout?0x243e5b:0x313844;
    const body=batch(({box,bud,sphere,tube,loft})=>{
      // Fitted torso and loose, slightly creased civilian shirt under the vest.
      loft(suit,[[-.437,.086,.07],[-.397,.188,.128],[-.334,.192,.141],[-.281,.167,.123]]);
      loft(0x392f2a,[[-.326,.186,.141],[-.293,.181,.138]]);
      box(0x9c937c,0,-.31,.141,.057,.028,.011);
      loft(shirt,[[-.30,.181,.128],[-.275,.187,.131],[-.261,.18,.126],
        [-.194,.171,.119],[-.08,.18,.125],[.04,.206,.134],[.114,.239,.127],
        [.138,.224,.119],[.17,.151,.099],[.184,.088,.082],[.19,.066,.063]]);
      // Overlaid numbered race bib with bound edges and shoulder tabs.
      loft(highlight,[[-.246,.178,.125],[-.228,.187,.132],[-.195,.175,.123],
        [-.135,.183,.128],[-.061,.188,.132],[.028,.205,.141],[.066,.21,.137],[.079,.205,.134]]);
      box(highlight,0,-.084,.132,.315,.308,.026);
      box(trim,0,-.237,.137,.323,.015,.022);
      box(0xeadbbc,0,-.209,.148,.284,.011,.006);
      for(const k of [-1,1]){
        tube(trim,[k*.167,-.23,.109],[k*.176,.071,.1],.007,.008,6);
        box(highlight,k*.138,.104,.094,.091,.154,.062,-.33,0,k*.18);
        box(0xe2d8b9,k*.144,.113,.122,.079,.024,.014,-.29,0,k*.18);
        tube(trim,[k*.144,.177,.06],[k*.091,.043,.144],.006,.006,6);
        box(trim,k*.148,.022,.147,.009,.078,.006);
        // Open pointed collar and jacket or contrasting button placket.
        box(boss?0xe3e3df:shirt,k*.063,.152,.107,.067,.113,.014,-.32,-.15*k,.46*k);
        box(seam,k*.093,.137,.11,.008,.092,.017,-.32,-.15*k,.39*k);
        if(boss)box(0x1e2c3a,k*.114,.111,.113,.041,.123,.021,-.34,0,-k*.38);
      }
      box(seam,.003,.105,.13,.013,.08,.008);
      for(const h of [.091,.128])bud(white,.003,h,.136,.005,.005,.003);
      // Sewn number patch. The captain wears the gold 10, not a fantasy crown.
      box(0xf0ede2,0,-.059,.147,.207,.139,.008);
      box(trim,0,-.002,.154,.207,.025,.006);
      const nums=boss?[1,0]:guard?[2,7]:scout?[0,6]:[1,2];
      const codes=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
      nums.forEach((digit,i)=>{
        const x=(i-.5)*.074,y=-.071;
        for(const seg of codes[digit]){
          const [sx,sy,vertical]=({a:[0,1,0],b:[1,.5,1],c:[1,-.5,1],d:[0,-1,0],e:[-1,-.5,1],f:[-1,.5,1],g:[0,0,0]})[seg];
          box(ink,x+sx*.022,y+sy*.039,.155,vertical?.011:.05,vertical?.043:.011,.004);
        }
      });
      // Smaller adult faces with cheek, chin and brow profiles.
      tube(skinDark,[0,.145,-.012],[0,.28,.001],.061,.063,12);
      loft(skin,[[.222,.025,.03,.058],[.231,.048,.052,.046],[.256,.071,.076,.032],
        [.296,.086,.092,.021],[.335,.098,.102,.014],[.373,.094,.101,.012],
        [.404,.097,.106,.008],[.448,.092,.099,.004],[.475,.07,.068,.003],[.496,.009,.014,.003]],18);
      for(const k of [-1,1]){
        bud(skin,k*.098,.324,.008,.018,.034,.022);
        bud(skinDark,k*.104,.324,.018,.008,.021,.014);
        bud(hair,k*.091,.398,-.006,.015,.068,.064);
        bud(skinDark,k*.041,.355,.1,.029,.014,.008,0,.29*k);
        bud(0xf5e7d7,k*.041,.355,.104,.023,.009,.007,0,.25*k);
        bud(0x37291c,k*.04,.354,.11,.0077,.008,.005);
        bud(0xfdf7ec,k*.04-.002,.358,.114,.0024,.0024,.0024);
        tube(hair,[k*.016,.378,.114],[k*.063,.382,.093],.006,.0045,6);
        tube(hair,[k*.063,.382,.093],[k*.077,.375,.082],.0045,.003,6);
      }
      bud(skin,0,.324,.113,.016,.039,.018,.11);
      bud(skin,0,.308,.128,.019,.012,.014);
      for(const k of [-1,1]){
        bud(skinDark,k*.015,.305,.119,.009,.005,.008);
        tube(0x8b5047,[0,.27,.112],[k*.028,.275,.103],.004,.0022,6);
        if(boss)tube(0x665048,[k*.03,.244,.102],[k*.075,.283,.067],.007,.013,8);
      }
      if(boss)bud(0x685044,0,.24,.099,.036,.012,.009);
      loft(hair,[[.417,.102,.112,-.009],[.452,.108,.119,-.004],[.49,.084,.097,.002],[.516,.053,.067,.002],[.529,.002,.004,0]],16);
      if(scout){
        bud(hair,.104,.424,-.103,.051,.056,.061);
        tube(hair,[.11,.424,-.12],[.169,.23,-.111],.045,.03,9);
        bud(trim,.122,.395,-.121,.046,.012,.046);
        bud(hair,-.049,.431,.082,.059,.021,.043,0,.24,.22);
        for(const k of [-1,1])bud(hair,.092*k,.331,-.068,.028,.126,.067);
      }else if(guard){
        for(let j=-2;j<=2;j++)bud(hair,.032*j,.477-.009*j*j,.057,.047,.043,.065,0,.29*j);
      }else if(boss){
        bud(hair,.018,.461,.074,.087,.036,.051,0,-.1,.13);
        for(const k of [-1,1])bud(0x595050,k*.097,.4,.016,.01,.038,.044);
      }else{
        bud(trim,0,.468,0,.112,.067,.125);
        bud(trim,0,.423,.111,.117,.012,.091,.1);
        box(white,0,.462,.124,.039,.012,.004);
      }
      // Clear, wraparound safety glasses. Both eyelids remain visible.
      for(const k of [-1,1]){
        const rim=[[.008,.382,.14],[.078,.389,.119],[.104,.366,.079],[.085,.328,.112],[.026,.323,.137],[.008,.345,.141],[.008,.382,.14]];
        for(let j=1;j<rim.length;j++){
          const f=([x,y,z])=>[x*k,y,z];
          tube(0x273741,f(rim[j-1]),f(rim[j]),j<3?.006:.0038,j<3?.006:.0038,6);
        }
        tube(0x263849,[k*.1,.372,.083],[k*.101,.38,-.069],.01,.009,7);
        tube(white,[k*.065,.369,.128],[k*.058,.38,.131],.0017,.002,5);
      }
      box(ink,0,.361,.14,.022,.011,.006);
    });
    const orbit=batch(({tube,bud,box,ring,cyl})=>{
      // Rolled sleeves, contrasting cuffs, finger joints and captain band.
      for(const k of [-1,1]){
        const top=[k*.216,-.018,0],mid=[k*.28,-.303,.036],hand=[k*.208,-.307,.264];
        bud(shirt,...top,.082,.075,.088);
        tube(shirt,top,mid,.083,.058,10);
        for(let j=0;j<3;j++){
          const y=-.151-j*.036,x=k*(.245+j*.009);
          tube(j===2?seam:shirt,[x,y,.016],[x+.004*k,y-.016,.023],.069-j*.003,.071-j*.003,9);
        }
        tube(seam,[k*.271,-.245,.028],[k*.278,-.281,.032],.065,.065,10);
        tube(shirt,[k*.27,-.238,.027],[k*.276,-.262,.029],.07,.069,10);
        if(k===-1)tube(boss?gold:highlight,[k*.232,-.08,.006],[k*.244,-.132,.014],.082,.077,10);
        bud(skin,...mid,.06,.056,.061);
        tube(skin,mid,hand,.059,.036,9);
        if(k<0){
          tube(0x262c31,[k*.23,-.308,.193],[k*.221,-.307,.222],.044,.043,9);
          box(0x536271,k*.232,-.27,.21,.042,.012,.036);
        }
        bud(skin,...hand,.046,.052,.055);
        for(let j=0;j<4;j++)bud(skinDark,k*.203,-.282-j*.017,.302,.03,.01,.015);
        bud(skin,k*.174,-.277,.285,.019,.031,.023,.45);
      }
      const a=.218;
      bud(0x3f5658,a,-.249,.303,.061,.062,.072);
      ring(0xf17d2f,a,-.253,.363,.049,.012);
      cyl(white,a,-.25,.365,.039,.017,.039,Math.PI/2);
      bud(trim,a,-.25,.374,.038,.038,.014);
      box(mint,a,-.25,.389,.044,.009,.007);
    });
    const thigh=batch(({tube,bud,box})=>{
      tube(suit,[0,.007,0],[0,-.4,0],.111,.073,11);
      bud(suit,0,.008,0,.11,.104,.11);
      tube(stitch,[.082,-.08,.056],[.059,-.358,.052],.0026,.0026,6);
      tube(stitch,[-.082,-.08,.056],[-.059,-.358,.052],.0026,.0026,6);
      for(let i=0;i<2;i++)box(stitch,0,-.325-i*.033,.074,.083,.005,.009,.21,0,i?.11:-.13);
    });
    const calf=batch(({tube,bud})=>{
      tube(suit,[0,.016,0],[0,-.392,0],.077,.054,11);
      bud(suit,0,.004,.011,.078,.083,.078);
      tube(stitch,[0,-.343,0],[0,-.363,0],.059,.058,10);
      tube(suit,[0,-.328,0],[0,-.349,0],.062,.059,10);
      tube(0xe9e6db,[0,-.36,0],[0,-.395,0],.05,.048,10);
    });
    const shoe=batch(({box,bud})=>{
      bud(stitch,0,.067,.044,.069,.069,.131);
      box(0xc9c3af,0,.022,.048,.132,.03,.223);
      bud(stitch,0,.052,.141,.068,.042,.076);
      for(let j=0;j<3;j++)box(white,0,.119-.014*j,.079+j*.022,.076,.006,.008,.41);
    });
    return {body,orbit,thigh,calf,shoe,highlight};
  }
  function stains(){
    return batch(({bud})=>{
      bud(0xffffff,0,0,0,.069,.054,.004);
      for(let i=0;i<9;i++){
        const t=i*2.399+1.2,r=i%3?.047:.063;
        bud(0xffffff,r*Math.cos(t),r*Math.sin(t),.001,.032,.014,.003,0,0,t);
        if(i%2)bud(0xffffff,.098*Math.cos(t),.086*Math.sin(t),.001,.01,.009,.004);
      }
    });
  }

  function viewModel(){
    // Each sports card has a sculpted polymer shell and marker crest. Keep all
    // variants inside the tested silhouette and at the same two-hand anchors.
    function casing(id){
      const [orange,blue,teal,ink,mint]=({
        field:[0xf7802f,0x368b8f,0x245e6b,0x1f333e,0xa5e9d7],
        sidearm:[0xedb635,0xd8a632,0x937322,0x31354a,0xffedaa],
        scatter:[0xe8748a,0xc85b74,0x823a55,0x42323d,0xffdece],
        stream:[0x26c990,0x33997e,0x22676b,0x22383d,0xc3efe6],
        precision:[0x9776d7,0x755ab0,0x53407b,0x292941,0xe4d7ff]
      })[id];
      return batch(({loft,box,cyl,ring,sphere,tube,bud})=>{
        const trim=0xc1c7c4, rubber=0x293235, safety=0xf27c2b;
        const flare=id==='scatter'?.014:id==='sidearm'?-.009:0;
        // Flat-ended sports housing. The bright trim, clear paint pod and
        // numbered meter stay readable as the player raises the toy.
        const {front,rear,edge,tip:nose,end}=profiles[id];
        const w=.067+flare*.6;
        // The deck slopes away at the back. Its meter sits at the top rather
        // than hiding most of the player's palm behind a tall flat rectangle.
        loft(rubber,[[edge-.022,.038,.034,-.012],[edge,.061,.044,-.012],[edge+.033,.067,.05,-.012],
          [end-.056,.068,.053,-.009],[end-.019,.06,.041,-.003],[end,.044,.028,.007],[end+.008,.01,.01,.009]],10,true);
        loft(blue,[[edge-.016,.044,.028,-.02],[edge,.063,.042,-.02],[edge+.021,.071,.047,-.02],
          [end-.067,.072,.047,-.017],[end-.032,.066,.038,-.012],[end-.016,.06,.027,-.005]],10,true);
        box(teal,0,-.026,(edge+end-.036)*.5,.121,.048,end-edge-.036);
        const mid=(edge+end-.054)*.5;
        for(const k of [-1,1]){
          box(teal,k*.062,.003,mid,.018,.057,end-edge-.054);
          box(orange,k*.066,.028,mid,.012,.01,end-edge-.053);
          box(trim,k*.068,-.013,mid,.009,.005,end-edge-.057);
          for(let t=0;t<5;t++)box(ink,.072*k,.005,rear-.052+.012*t,.006,.029,.005,-.23,0,0);
          tube(rubber,[.055*k,-.048,rear+.03],[.053*k,-.042,front-.014],.013,.014,8);
          box(trim,k*.048,.015,end-.02,.009,.012,.02);
        }
        const rearDeck=end-.034;
        box(ink,0,.018,rearDeck,.114,.033,.084,.46);
        box(orange,0,.021,rearDeck,.108,.033,.075,.46);
        box(rubber,0,.026,rearDeck,.102,.032,.069,.46);
        box(0x1c333b,0,.044,rearDeck+.006,.085,.004,.044,.46);
        for(let n=0;n<6;n++)box(n<2?orange:trim,-.031+n*.012,.053,rearDeck-.004,.007,.002,.008,.46);
        // Shaped cushioned pads are separate visible render meshes below.
        box(ink,.025,-.052,rear,.108,.043,.086);
        box(orange,.028,-.166,rear,.106,.012,.078);
        box(ink,-.001,-.05,front,.124,.025,.088);
        box(orange,0,-.109,front,.115,.011,.081);
        for(let j=0;j<3;j++)box(teal,-.064,-.055,front-.028+j*.027,.006,.024,.009);
        // Compact orange foam bumper at the front, without a large hoop.
        cyl(blue,0,.014,(nose+edge)/2,w*.72,edge-nose,w*.72,Math.PI/2);
        cyl(safety,0,.014,nose+.013,w*.82,.052,w*.82,Math.PI/2);
        ring(white,0,.014,nose+.038,w*.73,.004);
        ring(safety,0,.014,nose-.013,w*.65,.011);
        for(const k of [-1,1])box(trim,k*.049,.016,nose+.021,.007,.011,.022);
        // Recessed transparent colour window; the actual fill follows the meter.
        cyl(rubber,0,.069,-.043,.063,.013,.063);
        ring(trim,0,.076,-.043,.056,.003,0,TAU,Math.PI/2);
        ring(ink,0,.108,-.043,.046,.003,0,TAU,Math.PI/2);
        for(let j=0;j<5;j++)box(white,.012,.082+.005*j,.007,j%2?.009:.014,.0018,.003);
        for(const k of [-1,1])tube(trim,[k*.052,.073,-.043],[k*.046,.107,-.043],.003,.003,6);
        // Different crests remain legible above a common colour window.
        if(id==='sidearm'){
          for(const k of [-1,1])tube(orange,[k*.061,.032,-.014],[k*.058,.042,-.087],.012,.008,8);
        }else if(id==='scatter'){
          for(const k of [-1,1])bud(orange,.077*k,.037,-.105,.031,.035,.084,.11,.07*k);
          for(let j=0;j<8;j++){
            const m=TAU*j/8;
            bud(j%2?trim:orange,.06*Math.cos(m),.014+.06*Math.sin(m),-.193,.014,.029,.023,0,0,m);
          }
        }else if(id==='stream'){
          for(const k of [-1,1])for(let j=0;j<4;j++){
            const x=(.07+j*.004)*k,z=-.041-j*.03;
            box(j%2?teal:orange,x,.051,z,.05,.021,.013,.24,-.36*k,.65*k);
          }
        }else if(id==='precision'){
          for(const k of [-1,1]){
            tube(teal,[.053*k,.049,.014],[.054*k,.058,-.177],.014,.015,8);
            tube(trim,[.054*k,.064,.011],[.054*k,.073,-.171],.004,.004,8);
          }
        }
      });
    }
    const cases=Object.fromEntries(['field','sidearm','scatter','stream','precision'].map(id=>[id,casing(id)]));
    const projector=cases.field;
    const handL=0xd69772, handR=0xdba380, knuckle=0xe2b293;
    function gloves(id){
      const {front,rear}=profiles[id];
      return batch(({tube,bud,sphere,box})=>{
        for(const side of [-1,1]){
          const left=side<0,material=left?handL:handR;
          const palm=left?[-.096,-.079,front]:[.115,-.104,rear];
          const wrist=left?[-.166,-.107,(front+.018)*.52]:[.164,-.128,rear+.068];
          const cuff=left?[-.235,-.123,.016]:[.21,-.136,.185];
          const end=left?[-.451,-.307,.163]:[.362,-.285,.238];
          tube(material,palm,wrist,.032,.046);
          tube(material,wrist,cuff,.046,.054);
          sphere(material,...wrist,.047,.046,.046);
          sphere(material,...cuff,.055,.054,.055);
          const mix=f=>cuff.map((v,i)=>v+(end[i]-v)*f);
          tube(ink,cuff,mix(1.18),.057,.1);
          tube(0x345c68,mix(.035),mix(1.21),.065,.11);
          tube(0x07304b,mix(.16),mix(.28),.07,.075);
          tube(white,mix(.165),mix(.2),.071,.074);
          tube(blue,mix(.27),mix(.31),.074,.076);
          tube(0x596f76,mix(-.03),mix(.065),.066,.068);
          const strap=mix(.46);
          tube(0x234351,mix(.36),mix(.58),.079,.087);
          box(ink,strap[0]-.015*side,strap[1]+.06,strap[2],.073,.026,.059,.28,.45*side,-.12*side);
          box(mint,strap[0]-.014*side,strap[1]+.076,strap[2],.033,.005,.016,.28,.45*side,-.12*side);
          // Each digit is made from three tapered segments with rounded joints.
          for(let j=0;j<4;j++){
            const z=front-.034+.023*j,y=-.073-.022*j,short=j===3?.013:0;
            const joints=left?[
              [-.092,-.085,z],[-.07,-.117,z-.003],[-.039,-.122,z-.002],[-.014-short,-.116,z]
            ]:[
              [.112,y,rear-.018],[.101,y,rear-.046],[.076,y,rear-.055],[.046+short,y,rear-.055]
            ];
            for(let h=0;h<3;h++){
              tube(material,joints[h],joints[h+1],.0125-.0007*h,.012-.0007*h,8);
              bud(h===2?knuckle:handR,...joints[h+1],.0117,.0116,.0115);
            }
          }
          const handArc=left?[
            [-.108,-.071,front+.019],[-.095,-.039,front+.029],[-.086,-.01,front+.011],[-.083,.006,front-.012]
          ]:[
            [.119,-.082,rear+.026],[.096,-.065,rear+.054],[.063,-.05,rear+.06],[.037,-.035,rear+.057]
          ];
          for(let j=0;j<3;j++){
            tube(handR,handArc[j],handArc[j+1],.023-j*.002,.021-j*.002,10);
            sphere(handR,...handArc[j+1],.021-.002*j,.021-.002*j,.021-.002*j);
          }
          const tip=handArc[3];
          bud(0xf1c8a8,tip[0]+(left?-.013:.001),tip[1]+.005,tip[2]+(left?.001:.014),left?.004:.01,.01,left?.012:.004,-.28,.15);
        }
      });
    }
    const glovesById=Object.fromEntries(Object.keys(cases).map(id=>[id,gloves(id)]));
    const arms=glovesById.field;
    const charger=batch(({ring,gem})=>{
      for(let j=0;j<3;j++){
        const a=j*TAU/3;
        ring(mint,0,0,0,.056,.0035,a,1.37);
        gem(white,.055*Math.cos(a),.055*Math.sin(a),0,.005,.01,.006);
      }
    });
    return {projector,cases,arms,glovesById,charger};
  }
  const bots={};
  for(const t of ['scout','sentry','guard','boss'])bots[t]=sentinel(t);
  const view=viewModel(),stain=stains();
  for(const geo of primitives.values())geo.dispose();
  return {bots,view,stain};
}

// Short synth notes scheduled on a gameplay clock; no autoplay, no media fetch,
// and no looping sources/timers left sounding in the paused or title screen.
function soundKit(){
  let ac=null,bus=null,enabled=true,dead=false,nextBeat=0,step=0,warningAt=0,damageAt=0;
  const active=new Set();
  let selected='field';
  function prime(kit){
    selected=kit||'field';
    if(enabled&&!dead&&ac)preparePaint(ac,selected);
  }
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
        try{ac=new Audio({latencyHint:'interactive'});}catch{ac=new Audio();}
        bus=ac.createGain();bus.gain.value=.57;bus.connect(ac.destination);
      }
      if(ac.state!=='running')ac.resume()?.catch(()=>{});
      prime(selected);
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
  function event(type,kit,confirmed=false){
    if(!enabled||!ac||ac.state!=='running')return;
    switch(type){
      case 'pulse':playPaint(ac,bus,kit,{active,gain:confirmed?.58:.94});break;
      case 'hit':case 'bullseye':playPaintHit(ac,bus,kit,{active,bullseye:type==='bullseye',gain:1.05});break;
      case 'buff':
        tone(659,784,.109,.062);tone(988,1175,.151,.055,'sine',.061);break;
      case 'refillInterrupted':
        tone(420,284,.095,.081,'triangle');tone(625,560,.091,.047,'sine',.042);break;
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
  return {soundOn,unlock,event,score,prime,dispose};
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
  // Broad soft reflections on matte plastic; diffuse skin and fabric use the
  // arena's existing lamps. No additional shadow maps or lights on mobile.
  const shell=own(new T.MeshLambertMaterial({vertexColors:true,fog:false,toneMapped:false,emissive:0x15120e}));
  const polymer=own(new T.MeshPhongMaterial({vertexColors:true,fog:false,toneMapped:false,
    specular:0x252a2e,shininess:28,emissive:0x101416}));
  const project=mesh(rig,art.view.projector,polymer);project.name='TAG · sports shell';
  const arms=mesh(rig,art.view.arms,shell);arms.name='TAG · forearms and fingers';
  const glass=mesh(rig,own(new T.CylinderGeometry(.047,.053,.034,24)),
    basic(0xb6f0f3,{fog:false,transparent:true,opacity:.205,depthWrite:false}));
  glass.name='TAG · clear paint window';glass.position.set(0,.092,-.043);
  const liquid=mesh(rig,own(new T.CylinderGeometry(.044,.049,.032,24)),basic(mint,{fog:false}));
  liquid.name='TAG · colour fill';liquid.position.set(0,.09,-.043);
  let sleeveCursor=0;
  const sleeveMarks=[.15,.235,.32,.405].map((f,i)=>{
    const stain=mesh(rig,art.stain,basic(i%2?0x9aff44:0x31efff,{fog:false}));
    stain.name='TAG · sleeve paint';stain.visible=false;
    const n=new T.Vector3(i%2?.47:.23,i%2?.22:.49,.86).normalize();
    stain.position.set(-.235-.216*f,-.123-.184*f,.016+.147*f).addScaledVector(n,.074+.033*f);
    stain.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
    stain.scale.setScalar(i%2?.16:.24);return stain;
  });
  const padMat=basic(0x304a54);
  const palmGeometry=own(new T.SphereGeometry(1,20,12));
  const pads=[-1,1].map(side=>{
    const left=side<0,label=left?'left':'right';
    const pad=mesh(rig,own(new T.BoxGeometry(left?.126:.112,left?.056:.12,left?.092:.086)),padMat);
    const palm=mesh(rig,palmGeometry,own(new T.MeshLambertMaterial({color:left?0xd69772:0xdba380,toneMapped:false,fog:false})));
    palm.scale.set(left?.033:.034,left?.039:.046,left?.052:.046);
    palm.name='TAG · '+label+' palm';pad.name='TAG · '+label+' pad';
    const skin=group(palm,palm.name+' contact'),surface=group(pad,pad.name+' contact');
    skin.position.set(-side,0,0);surface.position.set(side*(left?.063:.056),0,0);
    return {palm,pad,left};
  });
  function selectKit(id){
    const profile=profiles[id]||profiles.field;
    project.geometry=art.view.cases[id]||art.view.projector;
    arms.geometry=art.view.glovesById[id]||art.view.arms;
    for(const {left,pad,palm} of pads){
      if(left){
        pad.position.set(0,-.079,profile.front);
        palm.position.set(-.096,-.079,profile.front);
      }else{
        pad.position.set(.025,-.104,profile.rear);
        palm.position.set(.115,-.104,profile.rear);
      }
    }
    meter.position.set(0,.044,profile.end-.013);meter.rotation.x=.46;
    charger.position.z=profile.edge-.002;
    return profile;
  }
  const meter=mesh(rig,own(new T.BoxGeometry(.076,.008,.002)),basic(mint,{fog:false}));
  meter.position.set(0,.012,.186);
  // Small four-point glints on the colour display acknowledge a bonus,
  // without masking the centre marker or repeating the HUD countdown.
  const glintShape=new T.Shape();
  for(let j=0;j<8;j++){
    const d=j%2?.32:1,a=j*TAU/8;
    if(!j)glintShape.moveTo(d,0);else glintShape.lineTo(d*Math.cos(a),d*Math.sin(a));
  }
  glintShape.closePath();
  const glintGeo=own(new T.ShapeGeometry(glintShape)),bonus=group(rig,'TAG · bonus collected');
  const glints=[-1,0,1].map(side=>{
    const star=mesh(bonus,glintGeo,basic(white,{transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}));
    star.position.set(.04*side,side?.008:.028,.003);star.visible=false;star.scale.setScalar(.014);return star;
  });
  let bonusLife=0;
  bonus.visible=false;
  function pickupGlint(dt,events,reduced,buff){
    bonusLife=Math.max(0,bonusLife-dt);
    for(const e of events||[])if(e.type==='buff'){
      const paint=e.color??buff?.color;
      const tint=(Number.isInteger(paint)||/^#[a-f\d]{6}$/i.test(paint))?
        paint:({speed:0xc5ff56,shield:0x66e3ff,refill:0xffbc53}[e.kind]??mint);
      bonusLife=.52;
      for(const star of glints)star.material.color.set(tint);
    }
    bonus.visible=bonusLife>0;
    for(const star of glints)star.visible=bonus.visible;
    if(!bonus.visible)return;
    const u=1-bonusLife/.52;
    bonus.position.set(0,.055,meter.position.z+.016);bonus.rotation.x=meter.rotation.x;
    for(let i=0;i<3;i++){
      const star=glints[i];
      star.material.opacity=Math.min(1,bonusLife*5.7);
      star.position.y=(i===1?.024:.009)+(reduced?0:.017*u);
      star.scale.setScalar((i===1?.022:.014)*(reduced?1:1+.22*Math.sin(u*9-i)));
      star.rotation.z=reduced?0:.32*Math.sin(u*5+i);
    }
  }
  const charger=mesh(rig,art.view.charger,shell);
  charger.position.set(0,.014,-.211);charger.scale.setScalar(.54);
  const light=mesh(rig,own(new T.OctahedronGeometry(.018)),basic(mint,{fog:false}));
  light.position.set(0,.014,-.288);
  const glow=mesh(rig,own(new T.RingGeometry(.052,.073,20)),basic(mint,{
    transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide
  }));
  glow.position.set(0,.014,-.309);
  const plate=own(new T.CircleGeometry(1,20)),ring=own(new T.RingGeometry(.92,1,40)),
    rim=own(new T.RingGeometry(.965,1,40));
  const shadowMat=basic(0x121534,{transparent:true,opacity:.34,depthWrite:false});
  const zoneMat=basic(0xffbc38,{transparent:true,opacity:.19,depthWrite:false});
  const targetMat=basic(0xffbc38),borderMat=basic(0xffdc83),dangerMat=basic(0xff66b4);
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
  const lensGeo=own(new T.SphereGeometry(1,12,6));lensGeo.scale(.049,.033,.008);
  const lensMat=basic(0xb9e8ec,{transparent:true,opacity:.21,depthWrite:false});
  // Printed-ink impact stars sit on the fabric, not on the camera.
  const stampGeo=own(new T.BufferGeometry()),stampPoints=[];
  for(let i=0;i<16;i++){
    const a=TAU*i/16,dr=i%2?.096:.168,r=.123+(i%3)*.012;
    const pos=(angle,d)=>[d*Math.cos(angle),.63*d*Math.sin(angle),0];
    stampPoints.push(...pos(a-.139,r),...pos(a+.081,r),...pos(a-.043,r+dr));
    if(i%2===0)stampPoints.push(...pos(a-.09,r+dr+.021),...pos(a+.048,r+dr+.031),...pos(a-.087,r+dr+.117));
  }
  stampGeo.setAttribute('position',new T.Float32BufferAttribute(stampPoints,3));
  // The rim is an irregular, open-centred stain. It hugs the fabric and
  // never puts a bright volume in front of the pigment or the avatar.
  const wetGeo=own(new T.RingGeometry(.79,1,72));
  const edge=wetGeo.attributes.position;
  for(let i=0;i<edge.count;i++){
    const x=edge.getX(i),y=edge.getY(i),angle=Math.atan2(y,x);
    const radius=.098+.009*Math.sin(7*angle)+.006*Math.cos(11*angle);
    edge.setXYZ(i,x*radius,y*radius*.86,0);
  }
  const botPool=[];
  function flat(parent,g,mat,height){
    const m=mesh(parent,g,mat);m.rotation.x=-Math.PI/2;m.position.y=height;return m;
  }
  function addBot(){
    const main=group(origin,'TAG · judge'),body=group(main,'shell');
    const color=own(new T.MeshLambertMaterial({vertexColors:true,toneMapped:false,emissive:0x121113}));
    const bib=group(body,'TAG · cotton bib');
    const hull=mesh(bib,art.bots.scout.body,color);
    for(const side of [-1,1]){
      const lens=mesh(bib,lensGeo,lensMat);
      lens.position.set(.051*side,.355,.124);lens.rotation.y=.287*side;
    }
    const hoops=mesh(bib,art.bots.scout.orbit,color);
    hoops.name='TAG · player arms';hoops.position.y=.14;
    const legs=[-1,1].map(side=>({
      side,thigh:mesh(body,art.bots.scout.thigh,color),
      calf:mesh(body,art.bots.scout.calf,color),shoe:mesh(body,art.bots.scout.shoe,color)
    }));
    const marks=Array.from({length:6},(_,i)=>{
      const m=mesh(bib,art.stain,basic(blue,{fog:false}));m.name='TAG · paint';
      m.visible=false;m.position.set([- .073,.098,-.098,.056,.021,-.017][i],[.025,-.137,-.121,.095,-.03,-.17][i],.161+i*.0026);
      m.rotation.z=i*1.31;m.scale.setScalar(i===0?1.06:i===1?.93:.71);
      return m;
    });
    const stamp=mesh(bib,stampGeo,basic(mint,{transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));
    stamp.name='TAG · paint badge splash';stamp.position.set(0,-.052,.201);stamp.visible=false;
    const shadow=flat(main,plate,shadowMat,.028);
    const wet=mesh(bib,wetGeo,basic(0xfffdeb,{transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));
    wet.name='TAG · wet rim';wet.visible=false;wet.renderOrder=3;stamp.renderOrder=2;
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
    for(const node of [track,recovery,dock])node.scale.setScalar(.155);
    track.position.set(-.245,.145,.336);recovery.position.set(-.245,.145,.344);dock.position.set(-.245,.22,.366);
    cue.position.set(0,.005,.28);source.position.set(.23,-.015,.431);
    const slot={main,body,bib,hull,hoops,legs,marks,stamp,shadow,wet,cue,focus,ground,outer,inner,source,color,track,recovery,dock,
      type:null,lastWindup:0,lastHp:0,flashLife:0,oldPhase:1};
    // Mirror the garment pieces in the displayed pose. Only numbers leave
    // the view: no scene nodes, renderer, or matrices in the game rules.
    slot.lines=[];
    for(const l of legs){
      const k=l.side,rows=slot.lines;
      rows.push([hoops,[k*.216,-.018,0],[k*.28,-.303,.036],.071,'sleeve'],
        [hoops,[k*.28,-.303,.036],[k*.208,-.307,.264],.052,'sleeve'],
        [l.thigh,[0,0,0],[0,-.39,0],.096,'trousers'],
        [l.calf,[0,0,0],[0,-.35,0],.072,'trousers'],
        [l.shoe,[0,.061,-.024],[0,.061,.146],.066,'shoes']);
    }
    slot.garment={segments:slot.lines.map(line=>[0,0,0,0,0,0,0,line[4]]),bib:[],time:-1};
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
  // A single pooled, depth-tested draw for fine paint mist, never a screen wash.
  const texels=new Uint8Array(32*32*4);
  for(let j=0;j<1024;j++){
    const d=Math.hypot((j%32)-15.5,Math.floor(j/32)-15.5)/15.5;
    const density=Math.max(0,1-d*d)**2*(.83+.17*Math.cos(j*6.831));
    texels.set([255,255,255,Math.round(255*density)],4*j);
  }
  const fogMap=own(new T.DataTexture(texels,32,32));fogMap.magFilter=T.LinearFilter;fogMap.needsUpdate=true;
  shadowMat.map=fogMap;shadowMat.opacity=.61;
  const mist=own(new T.InstancedMesh(own(new T.PlaneGeometry(1,1)),
    basic(0xffffff,{map:fogMap,transparent:true,depthWrite:false,opacity:.256}),32));
  mist.name='TAG · pigment mist';mist.frustumCulled=false;mist.visible=false;mist.count=0;
  mist.setColorAt(0,hot.setHex(white));mist.instanceColor.setUsage(T.DynamicDrawUsage);
  mist.instanceMatrix.setUsage(T.DynamicDrawUsage);origin.add(mist);
  const drops=Array.from({length:32},()=>({ttl:0}));let dropIndex=0;
  function spray(x,y,z,color,count){
    for(let i=0;i<count;i++){
      const d=drops[dropIndex++%drops.length],theta=i*2.4+dropIndex*.53;
      d.x=x;d.y=y;d.z=z;d.dx=Math.cos(theta)*.977;d.dy=Math.sin(theta)*1.16;
      d.dz=.36*Math.cos(theta*1.5);d.ttl=.305;d.color=color;
    }
  }
  // One pooled draw for the five rec-league emission motifs. Camera basis
  // is sampled once on launch, so moving the view cannot drag the paint.
  const flecks=own(new T.InstancedMesh(own(new T.OctahedronGeometry(1)),basic(white),64));
  flecks.frustumCulled=false;flecks.visible=false;flecks.count=0;flecks.name='TAG · colour trail';
  flecks.setColorAt(0,hot.setHex(white));flecks.instanceColor.setUsage(T.DynamicDrawUsage);
  flecks.instanceMatrix.setUsage(T.DynamicDrawUsage);origin.add(flecks);
  const inkSpecks=Array.from({length:64},()=>({age:1,p:new T.Vector3(),v:new T.Vector3(),right:new T.Vector3(),up:new T.Vector3()}));
  let nextInk=0,twist=0;
  function motif(from,to,id,tint){
    const count=id==='scatter'?8:id==='sidearm'?7:id==='stream'?6:id==='precision'?5:3;
    const length=Math.min(1.75,from.distanceTo(to)*.91);if(length<.015)return;
    twist=(twist+1.32)%TAU;
    for(let i=0;i<count;i++){
      const ink=inkSpecks[nextInk++%inkSpecks.length];
      ink.age=0;ink.id=id;ink.rank=i/count;ink.angle=TAU*i/count+twist;
      const feel=FEEL[id]||FEEL.field;
      ink.life=clamp(feel.duration*1.06,.09,.252);
      ink.spread=feel.spread;
      ink.length=length;ink.p.copy(from);ink.v.copy(to).sub(from).normalize();
      ink.right.set(1,0,0).applyQuaternion(camera.quaternion);ink.up.set(0,1,0).applyQuaternion(camera.quaternion);
      ink.color=i===0?white:tint;
    }
  }
  function inkMotion(dt){
    let count=0;
    for(const m of inkSpecks){
      if(!m.life||m.age>=m.life)continue;
      m.age+=dt;const f=Math.min(1,m.age/m.life),d=m.id;
      const spread=d==='scatter'?.209:d==='sidearm'?.089:d==='precision'?.01:d==='stream'?.047:.056;
      const dist=d==='precision'?.16+.73*m.rank+.10*f:d==='stream'?.09+.49*m.rank+.39*f:.12+.79*f;
      const a=m.angle+(d==='stream'?f*5.5:d==='field'?f*1.8:0);
      const radius=spread*(.23+.77*f)*Math.min(1,m.length)*Math.sqrt(m.spread);
      dummy.position.copy(m.p).addScaledVector(m.v,m.length*dist)
        .addScaledVector(m.right,Math.cos(a)*radius).addScaledVector(m.up,Math.sin(a)*radius);
      const w=(d==='scatter'?.021:d==='sidearm'?.013:.009)*Math.min(1,(1-f)*2.5);
      dummy.quaternion.setFromUnitVectors(axis,m.v);
      dummy.scale.set(w,(d==='precision'?5.6:d==='field'?2.4:1.16)*w,w);
      dummy.updateMatrix();flecks.setMatrixAt(count,dummy.matrix);
      flecks.setColorAt(count++,hot.setHex(m.color));
    }
    flecks.count=count;flecks.visible=count>0;
    if(count){flecks.instanceMatrix.needsUpdate=true;flecks.instanceColor.needsUpdate=true;}
  }
  // These are graphic timing curves, not part of simulation or score.
  // From first press to rest, both hands and the display use the same pose.
  const style={
    field:    {duration:.145,lift:.052,side:-.005,depth:.012,roll:-.023,echo:.16,travel:.114,arc:.062,bend:0,r:.058,trail:2},
    sidearm:  {duration:.118,lift:.071,side:.013,depth:.014,roll:.097,echo:.22,travel:.104,arc:.092,bend:.074,r:.053,trail:1},
    scatter:  {duration:.258,lift:.082,side:-.016,depth:.018,roll:-.083,echo:.29,travel:.132,arc:.105,bend:0,r:.049,trail:1},
    stream:   {duration:.089,lift:.031,side:.009,depth:.009,roll:.064,echo:.087,travel:.097,arc:.041,bend:.093,r:.042,trail:3},
    precision:{duration:.36,lift:.074,side:.002,depth:.018,roll:.016,echo:.11,travel:.093,arc:.013,bend:0,r:.062,trail:4}
  };
  // One bounded draw: glossy pigment beads, white catchlight and a few
  // smaller trailing droplets. No full-length player-to-bib line.
  const airborne=Array.from({length:28},()=>({life:0,from:new T.Vector3(),to:new T.Vector3(),
    right:new T.Vector3(),up:new T.Vector3(),forward:new T.Vector3()}));
  const balls=own(new T.InstancedMesh(own(new T.SphereGeometry(1,10,7)),basic(white),airborne.length*6));
  balls.name='TAG · flying paint beads';balls.frustumCulled=false;balls.visible=false;balls.count=0;
  balls.setColorAt(0,hot.setHex(white));balls.instanceColor.setUsage(T.DynamicDrawUsage);
  balls.instanceMatrix.setUsage(T.DynamicDrawUsage);origin.add(balls);
  let ballIndex=0,contactCount=0,frame=0,lastKit=null,quiet=false;
  function sendBead(from,to,id,tint,target,petal=-1){
    const p=airborne[ballIndex++%airborne.length],look=style[id]||style.field;
    p.from.copy(from);p.to.copy(to);p.id=id;p.look=look;p.color=tint;
    p.confirmed=!!target;
    if(target)target.getWorldPosition(p.to);
    p.right.set(1,0,0).applyQuaternion(camera.quaternion);
    p.up.set(0,1,0).applyQuaternion(camera.quaternion);
    p.forward.copy(p.to).sub(from);p.distance=p.forward.length();p.forward.normalize();
    p.life=p.confirmed?.054:Math.max(.086,look.travel*clamp(.68+p.distance*.042,.75,1.36));
    p.petal=petal;p.age=0;p.phase=contactCount*2.39996;
    p.fresh=true;
  }
  function floatPaint(dt,reduced){
    let n=0;
    function place(pos,r,c){
      dummy.position.copy(pos);dummy.scale.setScalar(r);dummy.updateMatrix();
      balls.setMatrixAt(n,dummy.matrix);balls.setColorAt(n++,hot.setHex(c));
    }
    dummy.quaternion.identity();
    for(const p of airborne){
      if(!p.life)continue;
      if(reduced){p.life=0;continue;}
      // A confirmed contact is already scored. Draw its whole broken trail
      // on that frame, then let it fade in place. Never play a later, second
      // impact, or chase somebody who has already moved beyond the contact.
      p.age+=p.fresh?(p.confirmed?0:Math.min(.009,dt)):dt;p.fresh=false;
      const time=clamp(p.age/p.life,0,1),f=time*(.33+.67*time),look=p.look,petal=p.petal>=0;
      if(time>=1){p.life=0;continue;}
      const tails=petal?0:look.trail,dist=Math.min(1,p.distance*.48);
      for(let i=0;i<=tails;i++){
        const u=p.confirmed?.963*Math.pow(.083,i/Math.max(1,tails)):f-i*(p.id==='precision'?.085:.117);
        if(u<0)break;
        const arc=4*u*(1-u)*dist,spin=p.phase+u*TAU;
        const x=petal?.108*Math.cos(p.petal*Math.PI*.25):p.id==='stream'?Math.cos(spin)*look.bend:look.bend;
        const y=petal?.108*Math.sin(p.petal*Math.PI*.25):look.arc+(p.id==='stream'?Math.sin(spin)*look.bend:0);
        v2.copy(p.from).lerp(p.to,u).addScaledVector(p.right,x*arc).addScaledVector(p.up,y*arc);
        const fade=p.confirmed?(1-time)*(.5+.055*i):Math.pow(.59,i);
        const r=look.r*(petal?.68:1)*clamp(.19+u*p.distance*.31,.18,1.64)*fade;
        place(v2,r,p.color);
        if(!i){
          v2.addScaledVector(p.forward,-.77*r).addScaledVector(p.right,-.32*r).addScaledVector(p.up,.34*r);
          place(v2,.245*r,white);
        }
      }
    }
    balls.count=n;balls.visible=n>0;
    if(n){balls.instanceMatrix.needsUpdate=true;balls.instanceColor.needsUpdate=true;}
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
    let m=0;
    for(const d of drops)if(d.ttl>0){
      d.ttl=Math.max(0,d.ttl-dt);
      const t=.305-d.ttl,sz=.11+.44*Math.sin(t*10.3);
      dummy.position.set(d.x+d.dx*t,d.y+d.dy*t+.4*t,d.z+d.dz*t);
      dummy.quaternion.copy(camera.quaternion);dummy.scale.setScalar(sz*Math.min(1,d.ttl*9));
      dummy.updateMatrix();mist.setMatrixAt(m,dummy.matrix);mist.setColorAt(m++,hot.setHex(d.color));
    }
    mist.count=m;mist.visible=m>0;
    if(m){mist.instanceMatrix.needsUpdate=true;mist.instanceColor.needsUpdate=true;}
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
  let aim=0,pulse=0,tilt=0,walk=0,walkAmt=0,dead=false,disposed=false;
  function reset(s){
    aim=0;pulse=0;tilt=0;walk=0;walkAmt=0;dead=false;rig.visible=true;
    for(const p of airborne)p.life=0;
    balls.visible=false;balls.count=0;ballIndex=0;contactCount=0;frame=0;lastKit=s.loadout;quiet=false;
    bonusLife=0;bonus.visible=false;for(const star of glints)star.visible=false;
    sleeveCursor=0;for(const mark of sleeveMarks)mark.visible=false;
    selectKit(s.loadout);audio.prime(s.loadout);
    for(const a of [...streaks,...ripples]){a.node.visible=false;a.life=0;}
    for(const a of sparkState)a.life=0;
    sparks.visible=false;sparks.count=0;mist.visible=false;mist.count=0;
    for(const d of drops)d.ttl=0;
    for(const dot of inkSpecks)dot.age=1;
    flecks.visible=false;flecks.count=0;twist=0;
    while(botPool.length<s.bots.length)addBot();
    for(let i=0;i<botPool.length;i++){
      const b=s.bots[i],slot=botPool[i];
      slot.main.visible=!!b&&b.hp>0;slot.focus.visible=false;
      slot.lastWindup=0;slot.oldPhase=1;slot.cue.visible=slot.source.visible=false;
      slot.track.visible=slot.recovery.visible=slot.dock.visible=false;
      slot.tagTime=0;slot.markCursor=0;slot.stride=0;slot.gait=0;slot.swing=null;slot.nextFoot=0;slot.heading=null;
      slot.since=10;slot.amount=0;slot.strong=false;slot.dir=1;slot.brace=0;slot.armBase=0;
      slot.garment.time=-1;
      slot.bib.position.set(0,0,0);slot.bib.rotation.set(0,0,0);slot.stamp.visible=slot.wet.visible=false;
      slot.lastMark=null;slot.paintedAt=-1;slot.arrival=-1;slot.response=1;
      for(const mark of slot.marks){mark.visible=false;mark.userData.segment=-1;}
      if(slot.stamp.parent!==slot.bib)slot.bib.add(slot.stamp,slot.wet);
      if(!b)continue;
      const model=art.bots[b.type]||art.bots.scout;
      slot.hull.geometry=model.body;slot.hoops.geometry=model.orbit;
      slot.prevX=b.x;slot.prevZ=b.z;
      for(const leg of slot.legs){
        leg.shoe.name=leg.side===-1?'TAG · left shoe':'TAG · right shoe';
        leg.shoe.userData.planted=true;leg.ready=false;
        leg.thigh.geometry=model.thigh;leg.calf.geometry=model.calf;leg.shoe.geometry=model.shoe;
      }
      slot.hoops.rotation.set(0,0,0);
      slot.type=b.type;slot.color.color.setHex(0xffffff);
      slot.main.position.set(b.x,0,b.z);
      slot.body.position.set(0,b.y??1.45,0);
      slot.size=b.type==='boss'?1.085:b.type==='guard'?1.037:b.type==='scout'?.976:1;
      slot.body.scale.setScalar(slot.size);
      slot.shadow.scale.set(.51*slot.size,.351*slot.size,1);
    }
  }
  const downAxis=new T.Vector3(0,-1,0),joint=new T.Vector3();
  function limb(node,x,y,z,X,Y,Z){
    node.position.set(x,y,z);joint.set(X-x,Y-y,Z-z);
    node.scale.y=joint.length()/.4;
    node.quaternion.setFromUnitVectors(downAxis,joint.normalize());
  }
  const fabricPoint=new T.Vector3(),toLocal=new T.Matrix4();
  function readGarment(s,b,t){
    // Snapshot the same pose seen by the player, including a lifted shoe.
    // Each body gets one traversal; all output arrays are reused next frame.
    s.body.updateWorldMatrix(true,true);
    const pose=b.garment=s.garment;
    pose.time=t;s.bib.matrixWorld.toArray(pose.bib);
    for(let i=0;i<s.lines.length;i++){
      const [piece,from,to,r]=s.lines[i],line=pose.segments[i];
      fabricPoint.fromArray(from).applyMatrix4(piece.matrixWorld).toArray(line,0);
      fabricPoint.fromArray(to).applyMatrix4(piece.matrixWorld).toArray(line,3);
      line[6]=r*s.size;
    }
    // Sleeve, trouser and shoe dye follows the original point as it moves.
    // This prevents every dab being mysteriously relocated to the number.
    let inverseReady=false;
    for(const mark of s.marks){
      if(!mark.visible||mark.userData.segment<0)continue;
      const seg=pose.segments[mark.userData.segment],f=mark.userData.fraction;
      if(!inverseReady){toLocal.copy(s.body.matrixWorld).invert();inverseReady=true;}
      mark.position.set(seg[0]+f*(seg[3]-seg[0]),seg[1]+f*(seg[4]-seg[1]),seg[2]+f*(seg[5]-seg[2])).applyMatrix4(toLocal);
      mark.position.z+=seg[6]/s.size+.009;
      if(mark===s.lastMark){
        s.stamp.position.copy(mark.position);s.stamp.position.z+=.014;
        s.wet.position.copy(mark.position);s.wet.position.z+=.009;
      }
    }
  }
  function posture(s,b,t,dt,windup,recovering,reduced){
    // A pose the eye can read: arms lift immediately, the player braces
    // through the scored pause, then eases back into their own movement.
    // A quick follow-up has its own accent without adding another stop.
    const age=s.since,tagged=b.hp<=0,key=s.strong||tagged;
    const power=(key?1:.88)*s.response;
    const hold=tagged?.086:s.brace;
    const fade=clamp((age-hold)/.168,0,1),release=1-fade*fade*(3-2*fade);
    const accent=clamp(1-age/.088,0,1);
    s.amount=reduced?0:power*release*(.81+.19*accent*accent);
    const kick=s.amount,sway=kick*s.dir;
    const shuffle=kick*.83;
    const life=clamp(age/(key?.278:.217),0,1);
    if(s.lastMark&&age<.4){
      const pigment=reduced?1:1+.41*Math.max(0,1-age/.133)**2;
      s.lastMark.scale.setScalar(s.lastMark.userData.footprint*pigment);
    }
    s.stamp.visible=s.wet.visible=!!s.lastMark&&life<1;
    if(s.stamp.visible){
      const size=(key?1.14:.96)*(reduced?.83:1+.18*(1-life));
      s.stamp.scale.set(size,size*.86,1);s.stamp.material.opacity=(reduced?.77:1)*Math.min(1,(1-life)*1.7);
      s.stamp.rotation.z=s.dir*(reduced?0:.17*life);
      s.wet.rotation.z=s.lastMark.rotation.z;
      s.wet.scale.setScalar(s.lastMark.scale.x);
      s.wet.material.opacity=(reduced?.78:1)*Math.min(1,(1-life)*1.55);
    }
    s.since=Math.min(10,age+dt);
    // Anchors and swing endpoints live in arena space, not in the torso.
    // Even a quick sideways turn does not drag the planted shoe across the floor.
    const dx=b.x-s.prevX,dz=b.z-s.prevZ,d=Math.hypot(dx,dz);
    s.prevX=b.x;s.prevZ=b.z;
    const yaw=s.body.rotation.y,cy=Math.cos(yaw),sy=Math.sin(yaw);
    const speed=dt>0?d/dt:0,walking=speed>.035&&!tagged&&d<.95;
    const run=clamp((speed-1.15)/2.8,0,1);
    const pace=(.426+.306*run)*s.size;
    const vx=walking?dx/d:0,vz=walking?dz/d:0;
    const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
    if(s.heading===null||d>=.95){
      s.heading=yaw;s.swing=null;s.reverse=false;
      for(const l of s.legs)l.ready=false;
    }
    // Feet follow the route (including lateral travel); the shoulders turn
    // independently to keep a readable scoreboard during a moving gesture.
    const travel=Math.atan2(vx,vz);
    // Backpedal at a retreat rather than rotating the knees through the
    // torso. Hysteresis keeps a sideways jog from flipping feet each frame.
    if(!walking)s.reverse=false;
    else if(Math.cos(travel-yaw)<-.43)s.reverse=true;
    else if(Math.cos(travel-yaw)>.19)s.reverse=false;
    const facing=travel+(s.reverse?Math.PI:0);
    const goal=walking?yaw+clamp(wrap(facing-yaw),-1.54,1.54):yaw;
    const turn=clamp(wrap(goal-s.heading),-dt*7.8,dt*7.8);
    s.heading+=turn;
    const rel=wrap(s.heading-yaw),sn=Math.sin(rel),cs=Math.cos(rel);
    const hx=Math.sin(s.heading),hz=Math.cos(s.heading);
    s.gait+=((walking?1:0)-s.gait)*(1-Math.exp(-dt*15));
    const crouch=clamp((1.228-s.body.position.y/s.size)/.51,0,1);
    const width=(.161+.041*crouch-.043*s.gait)*s.size;
    let need=0,adjust=null;
    for(const l of s.legs){
      const drift=.041*l.side*(1-s.gait);
      l.homeX=b.x+l.side*width*hz+drift*hx;
      l.homeZ=b.z-l.side*width*hx+drift*hz;
      l.toe=s.heading+l.side*.104;
      if(!l.ready){
        l.x=l.homeX;l.z=l.homeZ;l.angle=l.toe;l.ready=true;
      }
      const error=Math.hypot(l.x-l.homeX,l.z-l.homeZ)+.11*Math.abs(wrap(l.toe-l.angle));
      if(error>need){need=error;adjust=l;}
    }
    if(!s.swing && (walking||need>.081)){
      const l=walking?s.legs[s.nextFoot]:adjust;
      l.startX=l.x;l.startZ=l.z;l.startAngle=l.angle;
      l.phase=0;l.lift=walking?.109+.082*run:.059;
      s.swing=l;
    }
    if(s.swing){
      const l=s.swing;
      const planted=s.legs[l.side<0?1:0];
      const extension=Math.hypot(planted.x-b.x,planted.z-b.z)/s.size;
      const hurry=clamp((extension-.372)/.16,0,1);
      // Finish the stride before the supporting knee is overextended.
      l.phase=Math.min(1,l.phase+(walking?Math.max(d/pace,dt/.39)*(1+2.2*hurry):dt/.154));
      const u=l.phase,blend=u*u*(3-2*u);
      const lead=pace*(1.47-u);
      const tx=l.startX+(l.homeX+vx*lead-l.startX)*blend;
      const tz=l.startZ+(l.homeZ+vz*lead-l.startZ)*blend;
      // Cap sudden re-targets during an about-face; never move a planted sole.
      const take=Math.min(1,dt*(5.6+1.57*speed)/Math.max(.00001,Math.hypot(tx-l.x,tz-l.z)));
      l.x+=(tx-l.x)*take;l.z+=(tz-l.z)*take;
      l.angle=l.startAngle+wrap(l.toe-l.startAngle)*blend;
      s.stride=(l.side<0?0:Math.PI)+Math.PI*u;
      if(u>=1){s.nextFoot=l.side<0?1:0;s.swing=null;}
    }
    const stride=Math.cos(s.stride)*s.gait*(reduced?.32:1);
    const bob=(.007-.019*Math.cos(2*s.stride))*s.gait*(reduced?.24:1);
    s.body.position.y+=bob-.044*kick;
    const chest=s.body.position.y/s.size,heel=-chest+.088;
    for(const l of s.legs){
      const side=l.side,air=l===s.swing;
      const arc=air?Math.sin(Math.PI*l.phase):0;
      const lift=air?arc*l.lift*(reduced?.6:1):0;
      const footX=((l.x-b.x)*cy-(l.z-b.z)*sy)/s.size;
      const footZ=((l.x-b.x)*sy+(l.z-b.z)*cy)/s.size;
      const footY=heel+lift;
      // Sagittal two-link bend with a projected knee pole. A turning torso
      // never moves a foot that is already supporting the player's weight.
      const hipX=side*.112*cs,hipZ=-side*.112*sn,hipY=-.343;
      const ax=footX-hipX,ay=footY-hipY,az=footZ-hipZ;
      const reach2=Math.max(.0001,ax*ax+ay*ay+az*az);
      const along=(ax*sn+az*cs)/reach2;
      const bend=Math.max(.041,Math.sqrt(Math.max(0,.452*.452-reach2*.25))*.86)+shuffle*.019;
      const kneeX=hipX+ax*.5+(sn-ax*along)*bend+side*.014*cs;
      const kneeY=hipY+ay*.5-ay*along*bend;
      const kneeZ=hipZ+az*.5+(cs-az*along)*bend-side*.014*sn;
      limb(l.thigh,hipX,hipY,hipZ,kneeX,kneeY,kneeZ);
      limb(l.calf,kneeX,kneeY,kneeZ,footX,footY,footZ);
      l.shoe.position.set(footX,footY-.088,footZ);
      l.shoe.rotation.set(air?arc*.24*(1-2*l.phase):0,wrap(l.angle-yaw),0,'YXZ');
      l.shoe.userData.planted=!air;
    }
    s.hoops.visible=true;
    const outAge=1.28-s.tagTime, salute=tagged?clamp((outAge-.09)/.198,0,1):0;
    const rest=recovering?.34:windup?-.56*windup:-.055+.125*stride;
    const reach=tagged?(reduced?-2.03:rest+(-2.13-rest)*salute):rest;
    s.armBase+=(reach-s.armBase)*(reduced?1:1-Math.exp(-dt*17));
    s.hoops.rotation.x=s.armBase-(tagged?.36:.61)*kick;
    s.hoops.rotation.z=tagged?-.055+(reduced?0:.097*salute*Math.sin(outAge*11)):stride*.069+.115*sway;
    const baseYaw=.77*sn*s.gait*(1-windup)+(reduced?0:-.115*stride+.023*Math.sin(t*2.1+(b.index||0)));
    s.bib.rotation.set(.105*crouch+(reduced?0:.03*s.gait)-.287*kick,
      baseYaw*(1-.72*kick)+.232*sway,reduced?0:stride*.029-.177*sway);
    // Anchor the bend at the waistband. The planted shoe and court origin
    // never move with the shoulders; lower links solve from the live floor.
    if(kick>0){
      s.bib.position.set(0,.343,0).applyQuaternion(s.bib.quaternion);
      s.bib.position.y-=.343;
    }else s.bib.position.set(0,0,0);
    readGarment(s,b,t);
  }
  function judges(dt,state,reduced){
    for(let i=0;i<state.bots.length;i++){
      const b=state.bots[i],s=botPool[i],boss=b.type==='boss',u=clamp(b.windup||0,0,1);
      s.tagTime=Math.max(0,s.tagTime-dt);
      s.main.visible=b.hp>0||s.tagTime>0;s.focus.visible=b.hp>0&&u>0;
      if(!s.main.visible)continue;
      const r=b.radius??.58,phase=b.phase||1,t=state.time,flash=b.flash||0;
      s.main.position.set(b.x,0,b.z);
      // The centre is shared by the score bib and the simulation, including crouches.
      const docking=b.behavior==='dock', refilling=!u&&(docking||b.behavior==='charge');
      const interrupted=refilling&&b.stagger>0&&b.refillInterrupted;
      const recovering=refilling&&!interrupted;
      const progress=clamp(b.recovery||0,0,1),moving=b.behavior==='move';
      s.body.position.y=b.y??1.45;
      s.track.visible=s.recovery.visible=recovering&&b.hp>0;
      s.dock.visible=recovering&&docking&&b.hp>0;
      if(recovering){
        s.recovery.geometry.setDrawRange(0,6*Math.max(1,Math.round(36*progress)));
        s.dock.position.y=.22-(reduced?0:.017*Math.sin(Math.PI*progress));
      }
      s.body.rotation.y=Math.atan2(state.x-b.x,state.z-b.z);
      s.body.rotation.z=0;
      posture(s,b,t,dt,u,recovering,reduced);
      // Keep the people recognisable. Only the dye and rim get full
      // brightness; the cloth has a much quieter, non-flashing response.
      const wash=reduced?0:.074*flash;
      s.color.color.setRGB((recovering?.72:1)+u*.27+wash,1-u*.20+wash,(recovering?1.12:1)-u*.32+wash);
      if(phase!==s.oldPhase){
        wave(b.x,b.y,b.z,gold,r*2.05,.39);
        if(!reduced)confetti(b.x,b.y,b.z,16,2.8,[pink,gold,white]);
        s.oldPhase=phase;
      }
      s.cue.visible=s.source.visible=s.focus.visible;
      if(s.focus.visible){
        s.focus.position.set(b.targetX??state.x,0,b.targetZ??state.z);
        s.focus.scale.setScalar(b.zoneRadius??1.35);
        // The stationary outer rim is the exact boundary; inner ring counts down.
        s.inner.scale.setScalar(Math.max(.05,.96*(1-u)));
        s.cue.scale.setScalar(.48-.135*u);
        s.source.scale.setScalar(.069+.052*u);
        s.outer.material=u>.72?borderMat:targetMat;
        s.cue.material=u>.72?borderMat:dangerMat;
        if(!s.lastWindup)audio.event('warning');
      }
      s.lastWindup=u;
    }
  }
  function view(dt,state,input,reduced){
    const shape=selectKit(state.loadout);
    const target=(state.aim??input.aim)?1:0;
    aim=reduced?target:aim+(target-aim)*(1-Math.exp(-dt*15));
    const feel=FEEL[state.loadout]||FEEL.field;
    const look=style[state.loadout]||style.field;
    const phase=1-pulse,alt=state.loadout==='stream'&&contactCount%2?-1:1;
    const settleWave=phase<.145?.71+Math.sin(phase*10.83)*.29:
      Math.cos((phase-.145)*5.98)*Math.exp(-4.9*(phase-.145));
    const echo=look.echo*Math.sin(phase*Math.PI*3)*Math.sin(phase*Math.PI);
    const follow=reduced?0:(settleWave+echo)*Math.min(1,pulse*6);
    const arc=follow*alt*(1-.38*aim);
    pulse=Math.max(0,pulse-dt/look.duration);
    const moving=clamp((state.speed??Math.hypot(input.moveX||0,input.moveY||0)*5)/5.8,0,1);
    walkAmt+= (moving-walkAmt)*(1-Math.exp(-dt*10));walk+=dt*(5+moving*4);
    const ease=1-aim, motion=reduced?0:ease;
    const focusTan=Math.tan(camera.fov*Math.PI/360);
    const portrait=clamp(camera.aspect/1.12,.67,1);
    const factor=clamp(focusTan/.7,.45,1.16)*portrait*(state.loadout==='sidearm'?.9:1);
    // Compact camera-space projection keeps the hands on this side of walls.
    const depth=.64,mini=Math.max(.287,camera.near*5.8),offset=depth*focusTan;
    const charge=state.charging>0?Math.sin(Math.PI*clamp(state.charging/(state.chargeDuration||1.05),0,1)):0;
    tilt+= (charge-tilt)*(1-Math.exp(-dt*19));
    const sway=motion*.009*walkAmt;
    const settle=reduced?0:tilt;
    rig.position.set(
      ((Math.min(1.94,camera.aspect)*.325*ease)*offset+sway*Math.sin(walk)+look.side*arc*factor)*mini,
      (-offset*(.438-.036*aim+.044*settle)+sway*Math.cos(walk*2)+follow*.009*factor)*mini,
      -(depth-follow*look.depth)*mini
    );
    rig.rotation.set(.025-.058*aim-.12*settle+follow*look.lift,.036+ease*clamp(.181*camera.aspect,.118,.337),-.079*ease-.23*settle+arc*look.roll);
    rig.scale.setScalar(mini*factor);
    // Button press, energy wheel and forearm follow-through; the camera remains level.
    // Wrist, pads, and palms are bound to the same pose throughout the cycle.
    charger.rotation.z+=dt*(reduced?0:1.4+9*charge+6*pulse);
    light.rotation.y+=reduced?0:dt*1.9;
    light.material.color.setHex(state.charging?gold:state.energy<4?orange:mint);
    const en=clamp(state.energy/Math.max(1,state.capacity||18),0,1);
    light.scale.setScalar(.52+.38*en+.72*pulse);
    const progress=state.charging>0?clamp(1-state.charging/(state.chargeDuration||1.05),0,1):en;
    meter.scale.x=Math.max(.001,progress);meter.position.x=-(1-progress)*.038;
    liquid.material.color.setHex(state.paint??0xb8f54d);
    liquid.scale.y=.035+.965*progress;liquid.position.y=.076+.016*liquid.scale.y;
    meter.material.color.setHex(state.energy<4?orange:state.charging?gold:state.paint??mint);
    glow.visible=pulse>0||charge>.01;
    const front=shape.tip-.014;
    glow.position.z=front;light.position.z=front+.006;
    glow.scale.setScalar(.66+(reduced?0:.37*pulse));
    glow.material.color.setHex(feel.tint);
    glow.material.opacity=clamp((reduced?.16:.61)*pulse*feel.flash+.19*charge,0,.92);

  }
  function update(dt,s,input={},opts={}){
    if(disposed)return;
    if(botPool.length<s.bots.length)reset(s);
    const reduced=!!opts.reducedMotion;
    const moving=Number.isFinite(dt)?clamp(dt,0,.15):0;
    frame++;
    if(s.loadout!==lastKit){pulse=0;lastKit=s.loadout;audio.prime(s.loadout);}
    if(reduced&&!quiet){
      for(const item of inkSpecks)item.age=1;
      for(const item of drops)item.ttl=0;
      for(const item of sparkState)item.life=0;
      for(const item of ripples)item.node.visible=false;
    }
    quiet=reduced;
    if(s.events?.some(e=>e.type==='pulse')){pulse=1;contactCount++;}
    view(moving,s,input,reduced);
    pickupGlint(moving,s.events,reduced,s.buff);
    // A later miss changes the reticle, not a previous participant's
    // independently timed gesture, wet edge or air droplets.
    for(const e of s.events||[]){
      const actor=botPool[e.index??e.bot?.index??s.bots.indexOf(e.bot)];
      if(!actor)continue;
      if(e.type==='hit'){
        if(actor.lastMark)actor.lastMark.scale.setScalar(actor.lastMark.userData.footprint);
        const mark=actor.marks[actor.markCursor++%actor.marks.length];
        const tone=FEEL[e.loadout||s.loadout]||FEEL.field;
        actor.response=clamp(.79+tone.kick*.21,.91,1.11)*(e.refillInterrupted?1.19:1);
        actor.brace=e.staggerDuration>0?e.staggerDuration*.74:
          Math.max(e.refillHit?.12:.088,(e.bot?.stagger||0)*.72);
        const line=actor.garment.segments[e.segment];
        const limbHit=!!line&&e.region===line[7];
        const anchor=limbHit?actor.body:actor.bib;
        if(mark.parent!==anchor)anchor.add(mark);
        if(actor.stamp.parent!==anchor)anchor.add(actor.stamp,actor.wet);
        mark.userData.segment=limbHit?e.segment:-1;
        if(limbHit){
          const x=line[3]-line[0],y=line[4]-line[1],z=line[5]-line[2];
          mark.userData.fraction=clamp(((e.x-line[0])*x+(e.y-line[1])*y+(e.z-line[2])*z)/
            Math.max(.00001,x*x+y*y+z*z),.05,.95);
        }
        actor.paintedAt=frame;
        mark.userData.footprint=(limbHit?.67:e.bullseye?1.16:.86)*clamp(.84+.18*tone.spread,.9,1.16);
        mark.material.color.setHex(e.paint??0x42e1ff);mark.visible=true;
        if(!mark.userData.unmarked)mark.userData.unmarked=mark.position.clone();
        mark.position.copy(mark.userData.unmarked);
        if(Number.isFinite(e.bibX)&&Number.isFinite(e.bibY)){
          mark.position.x=clamp(e.bibX,-.15,.15);
          mark.position.y=clamp(e.bibY,-.335,.12);
        }else if(e.bullseye){mark.position.x=(actor.markCursor%3-1)*.025;mark.position.y=-.052;}
        else {
          const wearer=e.bot||s.bots[e.index];
          if(wearer&&Number.isFinite(e.x+e.y+e.z)){
            const yaw=Math.atan2(s.x-wearer.x,s.z-wearer.z);
            const side=((e.x-wearer.x)*Math.cos(yaw)-(e.z-wearer.z)*Math.sin(yaw))/actor.size;
            mark.position.x=clamp(.8*side+.2*mark.position.x,-.118,.118);
            mark.position.y=clamp(.74*(e.y-wearer.y)/actor.size+.26*mark.position.y,-.174,.042);
          }
        }
        actor.stamp.position.set(mark.position.x,mark.position.y,.188);
        actor.wet.position.set(mark.position.x,mark.position.y,.184);
        actor.wet.material.color.setHex(e.bullseye?0xcaff74:0xfffdec);
        if(actor.since>.21||!actor.lastMark){
          actor.dir=limbHit?(e.segment<5?-1:1):Math.abs(mark.position.x)>.035?
            Math.sign(mark.position.x):actor.markCursor%2?1:-1;
        }
        actor.lastMark=mark;actor.since=0;actor.strong=!!(e.bullseye||e.refillInterrupted);
        actor.stamp.material.color.setHex(e.bullseye?0x54fff1:(e.paint??mint));
      }
      if(e.type==='down'){actor.tagTime=1.28;actor.since=0;actor.strong=true;}
    }
    judges(moving,s,reduced);
    for(const e of s.events||[]){
      const {type,x,y,z,bot}=e;
      const kit=e.loadout||s.loadout||'field';
      audio.event(type==='hit'&&e.bullseye?'bullseye':type,kit,e.markCount>0);
      if(type==='hit'&&e.refillInterrupted)audio.event('refillInterrupted',kit);
      if(type==='hurt')sleeveMarks[sleeveCursor++%sleeveMarks.length].visible=true;
      if(!Number.isFinite(x+y+z))continue;
      if(type==='pulse'){
        rig.localToWorld(v0.set(0,.014,glow.position.z));v1.set(x,y,z);
        const tint=e.paint??s.paint??mint;
        if(!reduced){
          const tagged=botPool[e.index??bot?.index];
          const target=tagged?.paintedAt===frame?tagged.lastMark:null;
          if(target)tagged.arrival=frame;
          sendBead(v0,v1,kit,tint,target);
          motif(v0,v1,kit,tint);
          let petal=0;
          for(const dot of e.splashes||[]){
            if(!Number.isFinite(dot.x+dot.y+dot.z))continue;
            const spot=botPool[dot.index];
            // One immediate contact trail per player; other petals stay distinct.
            const extra=spot?.paintedAt===frame&&spot.arrival!==frame;
            if(extra)spot.arrival=frame;
            sendBead(v0,v1.set(dot.x,dot.y,dot.z),kit,tint,extra?spot.lastMark:null,petal++);
          }
        }
      }else if(type==='hit'){
        const a=botPool[e.index??bot?.index],p=a?.lastMark?.getWorldPosition(v1)??v1.set(x,y,z);
        const col=e.paint??mint;
        // Keep the bright feedback attached to the carrier. Free droplets
        // are a small outward accent, not a second centre-screen flash.
        if(!reduced)spray(p.x,p.y,p.z,col,opts.mobile?3:4);
        if(!reduced)confetti(p.x,p.y,p.z,opts.mobile?7:12,1.86,e.bullseye?[0x65fff7,0xbcff32,white,col]:[col,mint,white,acid]);
      }else if(type==='down'){
        wave(x,.056,z,acid,bot?.type==='boss'?1.28:.72,.37,true);
        if(!reduced)confetti(x,.14,z,opts.mobile?14:23,2.68,[mint,blue,acid,white]);
      }else if(type==='burst'){
        if(bot)beam(v0.set(bot.x,bot.y,bot.z),v1.set(x,y,z),0xffd930,.03,.16);
        wave(x,.067,z,gold,e.radius||1.35,.28,true,.65);
        if(!reduced)confetti(x,.12,z,12,2.68,[pink,gold,blue]);
      }else if(type==='clear'){
        wave(x,.074,z,mint,2.25,.55,true);
        if(!reduced)confetti(x,1.9,z,opts.mobile?27:46,3.32,[blue,acid,white,gold]);
      }
    }
    if(s.dead&&!dead)audio.event('failure');
    dead=!!s.dead;
    floatPaint(moving,reduced);advanceParticles(moving);inkMotion(moving);
  }
  function dispose(){
    if(disposed)return;disposed=true;
    origin.removeFromParent();rig.removeFromParent();
    for(const x of resources)x.dispose();
    resources.clear();audio.dispose();
  }
  return {reset,update,soundOn:audio.soundOn,unlock:audio.unlock,dispose};
}
