// Recreational paint-tag art. All shapes, motion, and sounds are generated here.
// Baked vertex colours keep the team players legible across all ten palettes.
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
        // Rounded shoulders, thin visible gasket and contoured edge mouldings.
        loft(rubber,[[-.21,.054,.041,-.02],[-.186,.075,.068,-.013],[-.129,.093,.074,-.004],
          [-.076,.103,.077,.003],[.029,.106,.08,.009],[.114,.097,.083,.004],
          [.152,.087,.073,.002],[.174,.07,.065,-.011],[.188,.045,.041,-.014]],22,true);
        loft(blue,[[-.198,.059,.053,-.025],[-.165,.079+flare,.063,-.015],[-.125,.092+flare,.071,-.01],
          [-.025,.108,.076,.001],[.052,.107,.081,.003],[.121,.101,.083,.001],
          [.15,.09,.075,-.004],[.159,.084,.071,-.008]],22,true);
        loft(ink,[[.139,.096,.077,-.004],[.148,.095,.077,-.004],[.168,.087,.072,-.008],
          [.181,.076,.067,-.012],[.187,.069,.064,-.014]],24,true);
        loft(orange,[[.118,.106,.086,-.001],[.123,.106,.086,-.001],[.127,.104,.085,-.002]],22,true);
        cyl(ink,0,.014,.17,.067,.037,.067,Math.PI/2);
        cyl(orange,0,.014,.187,.063,.009,.063,Math.PI/2);
        cyl(rubber,0,.014,.193,.056,.006,.056,Math.PI/2);
        ring(steel,0,.014,.196,.047,.0026);
        for(const k of [-1,1]){
          tube(rubber,[.081*k,-.024,.059],[.084*k,-.016,-.156],.039,.033);
          tube(teal,[.081*k,-.022,.056],[.084*k,-.014,-.153],.037,.032);
          tube(ink,[.059*k,.059,.132],[.064*k,.046,-.168],.009,.008);
          tube(orange,[.058*k,.066,.118],[.061*k,.055,-.154],.004,.003);
          tube(rubber,[.067*k,.007,-.131],[.076*k,.018,-.209],.025,.024);
          // Tactile ribbing on the floating handpads, soft rubber thumb rests.
          for(let t=0;t<6;t++)box(teal,.091*k,.027,.011+.015*t,.028,.009,.005,-.14,.05*k,-.73*k);
          bud(rubber,.094*k,.027,.055,.023,.03,.038,.11,0,-.23*k);
          bud(safety,.094*k,.044,.058,.018,.015,.026,.17,0,-.23*k);
          if(k===1)box(trim,.082*k,.023,-.055,.018,.028,.055,.03,.01,-.72*k);
        }
        // Open circular team target, large orange perimeter, soft bumper.
        ring(rubber,0,.036,-.22,.097,.019);
        ring(safety,0,.036,-.213,.102,.015);
        ring(trim,0,.036,-.202,.091,.005);
        ring(ink,0,.036,-.202,.081,.009);
        ring(orange,0,.036,-.198,.074,.003);
        for(let j=0;j<8;j++){
          const a=j*TAU/8;
          box(j%2?trim:rubber,.095*Math.cos(a),.036+.095*Math.sin(a),-.197,.005,.014,.006,0,0,a);
        }
        // Recessed transparent colour window; the actual fill follows the meter.
        cyl(rubber,0,.069,-.043,.063,.013,.063);
        ring(trim,0,.076,-.043,.056,.003,0,TAU,Math.PI/2);
        ring(ink,0,.108,-.043,.046,.003,0,TAU,Math.PI/2);
        for(let j=0;j<5;j++)box(white,.012,.082+.005*j,.007,j%2?.009:.014,.0018,.003);
        for(const k of [-1,1])tube(trim,[k*.052,.073,-.043],[k*.046,.107,-.043],.003,.003,6);
        // Printed product insignia and tactile serial ridges, not mirrored text.
        for(let j=0;j<2;j++)for(const k of [-1,1])box(mint,.012*k,.026-.018*j,.197,.027,.006,.003,0,0,-.43*k);
        box(rubber,0,.081,.076,.083,.008,.042,.006);
        for(let j=0;j<5;j++)box(j===0?orange:trim,-.027+j*.011,.086,.076,.006,.002,.019,0,.34);
        if(id==='sidearm'){
          for(const k of [-1,1])tube(orange,[k*.087,.032,-.066],[k*.081,.047,-.133],.011,.009,8);
          ring(orange,0,.036,-.194,.064,.005);
        }else if(id==='scatter'){
          for(let j=0;j<8;j++){
            const a=j*TAU/8;
            bud(j%2?trim:orange,.088*Math.cos(a),.036+.088*Math.sin(a),-.193,.014,.022,.013,0,0,a);
          }
          for(const k of [-1,1])bud(orange,.083*k,.045,-.063,.032,.031,.073,.24,.1*k);
        }else if(id==='stream'){
          for(const k of [-1,1])for(let j=0;j<4;j++){
            const x=(.082+j*.004)*k,z=-.024-j*.03;
            box(j%2?teal:orange,x,.051,z,.05,.021,.013,.24,-.36*k,.65*k);
          }
          for(let j=0;j<3;j++)ring(mint,0,.036,-.193,.071,.004,j*TAU/3,1.26);
        }else if(id==='precision'){
          ring(orange,0,.036,-.178,.077,.007);
          for(const k of [-1,1]){
            tube(teal,[.061*k,.049,.014],[.071*k,.072,-.135],.021,.019,8);
            tube(trim,[.063*k,.067,.011],[.071*k,.091,-.133],.004,.004,8);
          }
        }
      });
    }
    const cases=Object.fromEntries(['field','sidearm','scatter','stream','precision'].map(id=>[id,casing(id)]));
    const projector=cases.field;
    const handL=0xd69772, handR=0xdba380, knuckle=0xe2b293;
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
        tube(0x345c68,mix(.035),mix(1.21),.065,.11);
        tube(0x07304b,mix(.16),mix(.28),.07,.075);
        tube(white,mix(.165),mix(.2),.071,.074);
        tube(blue,mix(.27),mix(.31),.074,.076);
        tube(0x596f76,mix(-.03),mix(.065),.066,.068);
        // Wrist marker and pulse-shaped badge.
        const strap=mix(.46);
        tube(0x234351,mix(.36),mix(.58),.079,.087);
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
    return {projector,cases,arms,thumbs,charger};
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
  // Broad soft reflections on matte plastic; diffuse skin and fabric use the
  // arena's existing lamps. No additional shadow maps or lights on mobile.
  const shell=own(new T.MeshLambertMaterial({vertexColors:true,fog:false,toneMapped:false,emissive:0x15120e}));
  const polymer=own(new T.MeshPhongMaterial({vertexColors:true,fog:false,toneMapped:false,
    specular:0x252a2e,shininess:28,emissive:0x101416}));
  const project=mesh(rig,art.view.projector,polymer);
  const arms=mesh(rig,art.view.arms,shell);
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
    stain.position.set(-.235-.255*f,-.123-.164*f,.016+.18*f).addScaledVector(n,.074+.033*f);
    stain.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
    stain.scale.setScalar(i%2?.16:.24);return stain;
  });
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
      const m=mesh(bib,art.stain,basic(blue));m.name='TAG · paint';
      m.visible=false;m.position.set([- .073,.098,-.098,.056,.021,-.017][i],[.025,-.137,-.121,.095,-.03,-.17][i],.161+i*.0026);
      m.rotation.z=i*1.31;m.scale.setScalar(i===0?1.06:i===1?.93:.71);
      return m;
    });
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
    for(const node of [track,recovery,dock])node.scale.setScalar(.155);
    track.position.set(-.245,.145,.336);recovery.position.set(-.245,.145,.344);dock.position.set(-.245,.22,.366);
    cue.position.set(0,.005,.28);source.position.set(.23,-.015,.431);
    const slot={main,body,bib,hull,hoops,legs,marks,shadow,flash,cue,focus,ground,outer,inner,source,color,track,recovery,dock,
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
  const healthGeo=own(new T.BoxGeometry(1,.085,.035));
  const healthBack=basic(ink),healthFront=basic(acid);
  let aim=0,pulse=0,tilt=0,walk=0,walkAmt=0,dead=false,disposed=false;
  function reset(s){
    aim=0;pulse=0;tilt=0;walk=0;walkAmt=0;dead=false;rig.visible=true;
    sleeveCursor=0;for(const mark of sleeveMarks)mark.visible=false;
    project.geometry=art.view.cases[s.loadout]||art.view.projector;
    for(const a of [...streaks,...ripples]){a.node.visible=false;a.life=0;}
    for(const a of sparkState)a.life=0;
    sparks.visible=false;sparks.count=0;mist.visible=false;mist.count=0;
    for(const d of drops)d.ttl=0;
    while(botPool.length<s.bots.length){
      const slot=addBot();
      slot.back=mesh(slot.body,healthGeo,healthBack);
      slot.hp=mesh(slot.body,healthGeo,healthFront);
      slot.back.position.set(0,.637,0);slot.back.scale.set(.53,.53,.5);
    }
    for(let i=0;i<botPool.length;i++){
      const b=s.bots[i],slot=botPool[i];
      slot.main.visible=!!b&&b.hp>0;slot.focus.visible=false;
      slot.lastWindup=0;slot.oldPhase=1;slot.cue.visible=slot.source.visible=slot.back.visible=slot.hp.visible=false;
      slot.track.visible=slot.recovery.visible=slot.dock.visible=false;
      slot.tagTime=0;slot.markCursor=0;slot.stride=0;slot.gait=0;
      for(const mark of slot.marks)mark.visible=false;
      if(!b)continue;
      const model=art.bots[b.type]||art.bots.scout;
      slot.hull.geometry=model.body;slot.hoops.geometry=model.orbit;
      slot.prevX=b.x;slot.prevZ=b.z;
      for(const leg of slot.legs){
        leg.thigh.geometry=model.thigh;leg.calf.geometry=model.calf;leg.shoe.geometry=model.shoe;
      }
      slot.hoops.rotation.set(0,0,0);
      slot.flash.visible=false;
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
  function posture(s,b,t,dt,windup,recovering,reduced){
    const delta=Math.hypot(b.x-s.prevX,b.z-s.prevZ);
    s.prevX=b.x;s.prevZ=b.z;s.stride+=Math.min(delta,.15)*6.4;
    const walking=delta>.0001&&b.hp>0&&!recovering;
    s.gait+=(Number(walking)-s.gait)*(1-Math.exp(-dt*17));
    const stride=Math.sin(s.stride)*s.gait*(reduced?.32:1);
    const chest=s.body.position.y/s.size,heel=-chest+.088;
    const crouch=clamp((1.228-chest)/.51,0,1);
    for(const l of s.legs){
      const k=l.side,step=stride*k;
      const footX=k*(.183+crouch*.035),footY=heel+Math.max(0,Math.cos(s.stride)*k)*s.gait*(reduced?.019:.104);
      const footZ=k*.064+step*.195-crouch*.095;
      const kneeY=(-.346+footY)*.5;
      const kneeZ=.064+footZ*.49+crouch*.235+.034*s.gait;
      const kneeX=k*(.145+crouch*.066);
      limb(l.thigh,k*.112,-.342,0,kneeX,kneeY,kneeZ);
      limb(l.calf,kneeX,kneeY,kneeZ,footX,footY,footZ);
      l.shoe.position.set(footX,footY-.088,footZ);l.shoe.rotation.y=.155*k;
    }
    s.hoops.visible=true;
    const tagged=b.hp<=0;
    const reach=tagged?-2.07:recovering?.34:windup?-.56*windup:-.055+.125*stride;
    s.hoops.rotation.x+=(reach-s.hoops.rotation.x)*(reduced?1:1-Math.exp(-dt*17));
    s.hoops.rotation.z=tagged?-.085:stride*.069;
    s.bib.rotation.x=.105*crouch+(reduced?0:.03*s.gait);
    s.bib.rotation.z=reduced?0:stride*.029;
    s.bib.rotation.y=reduced?0:-.115*stride+.023*Math.sin(t*2.1+(b.index||0));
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
      const docking=b.behavior==='dock', recovering=!u&&(docking||b.behavior==='charge');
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
      s.flash.visible=flash>0;
      if(s.flash.visible){
        s.flash.scale.set(.34,.35,.26);s.flash.position.z=.122;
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
        s.hp.scale.set(.49*frac,.34,.51);s.hp.position.set((frac-1)*.245,.637,.028);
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
    project.geometry=art.view.cases[state.loadout]||art.view.projector;
    const target=(state.aim??input.aim)?1:0;
    aim=reduced?target:aim+(target-aim)*(1-Math.exp(-dt*15));
    pulse=Math.max(0,pulse-dt*8);
    const moving=clamp((state.speed??Math.hypot(input.moveX||0,input.moveY||0)*5)/5.8,0,1);
    walkAmt+= (moving-walkAmt)*(1-Math.exp(-dt*10));walk+=dt*(5+moving*4);
    const ease=1-aim, motion=reduced?0:ease;
    const focusTan=Math.tan(camera.fov*Math.PI/360);
    const portrait=clamp(camera.aspect/1.12,.67,1);
    const factor=clamp(focusTan/.7,.45,1.16)*portrait;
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
    liquid.material.color.setHex(state.paint??0xb8f54d);
    liquid.scale.y=.035+.965*progress;liquid.position.y=.076+.016*liquid.scale.y;
    meter.material.color.setHex(state.energy<4?orange:state.charging?gold:state.paint??mint);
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
    for(const e of s.events||[]){
      const actor=botPool[e.index??e.bot?.index??s.bots.indexOf(e.bot)];
      if(!actor)continue;
      if(e.type==='hit'){
        const mark=actor.marks[actor.markCursor++%actor.marks.length];
        mark.material.color.setHex(e.paint??0x42e1ff);mark.visible=true;
      }
      if(e.type==='down')actor.tagTime=1.05;
    }
    judges(moving,s,reduced);
    for(const e of s.events||[]){
      const {type,x,y,z,bot}=e;
      audio.event(type);
      if(type==='hurt')sleeveMarks[sleeveCursor++%sleeveMarks.length].visible=true;
      if(!Number.isFinite(x+y+z))continue;
      if(type==='pulse'){
        rig.localToWorld(v0.set(0,.036,-.232));v1.set(x,y,z);
        beam(v0,v1,e.paint??mint,.011,reduced?.065:.099);
        if(e.splashes&&!reduced)for(const dot of e.splashes){
          if(!Number.isFinite(dot.x+dot.y+dot.z))continue;
          beam(v0,v1.set(dot.x,dot.y,dot.z),e.paint??mint,.0046,.084);
          confetti(dot.x,dot.y,dot.z,3,.77,[e.paint??mint,white]);
        }
        if(!bot&&!reduced)wave(x,y,z,blue,.26,.14);
      }else if(type==='hit'){
        wave(x,y,z,e.paint??mint,.31,.19);
        if(!reduced)spray(x,y,z,e.paint??mint,opts.mobile?4:7);
        if(!reduced)confetti(x,y,z,opts.mobile?12:20,1.84,[e.paint??mint,e.paint??blue,white,acid]);
      }else if(type==='down'){
        wave(x,y,z,acid,bot?.type==='boss'?2.2:1.13,.34);
        if(!reduced)confetti(x,y,z,opts.mobile?15:24,3.28,[mint,orange,gold,white]);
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
