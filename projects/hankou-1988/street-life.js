// Freestanding street furniture for the four walkable vignettes.
// Coordinates are in metres; no gameplay blockers or random world state are added.
export function addStreetDetails(T, scene) {
  const root=new T.Group(); root.name='巷子里的日常'; scene.add(root);
  const pi=Math.PI, tau=2*pi, up=new T.Vector3(0,1,0);
  const boxG=new T.BoxGeometry(), rodG=new T.CylinderGeometry(.5,.5,1,9);
  const diskG=new T.CylinderGeometry(.5,.5,1,18), taperG=new T.CylinderGeometry(.26,.5,1,10);
  const ballG=new T.SphereGeometry(.5,12,7), ringG=new T.TorusGeometry(.5,.041,6,24);
  const tireG=new T.TorusGeometry(.5,.068,7,28), narrowG=new T.TorusGeometry(.5,.018,5,22);
  const oak='#744629',bamboo='#bb8b43',pine='#d9a962',rope='#dbc183',rust='#ab472e',
    steel='#858983',black='#282f2f',rim='#bbbb9e',paper='#f0e0bb',jade='#245347',
    dark='#47392c',light='#f6d89d',green='#417153',red='#ad3324',navy='#204b60';
  const colorCache=new Map(), buckets=[], stampUV=[],stampV=[],stampI=[],sx=[],si=[],su=[];
  const tmp=new T.Object3D(),base=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3(),unit=new T.Vector3();
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  let pack;
  // Bake each vignette independently. The GPU can then cull whole corners of the city.
  function site(name) {pack={name,p:[],n:[],c:[],i:[]}; buckets.push(pack)}
  function bake(g,x,y,z,w,h,d,tone,rx=0,ry=0,rz=0,orient=null){
    tmp.position.set(x,y,z); tmp.scale.set(w,h,d);
    if(orient)tmp.quaternion.copy(orient); else tmp.rotation.set(rx,ry,rz);
    tmp.updateMatrix(); nm.getNormalMatrix(tmp.matrix);
    const p=g.attributes.position, n=g.attributes.normal,k=pack.p.length/3;
    let c=colorCache.get(tone);if(!c){c=new T.Color(tone);colorCache.set(tone,c)}
    for(let j=0;j<p.count;j++){
      base.fromBufferAttribute(p,j).applyMatrix4(tmp.matrix);
      normal.fromBufferAttribute(n,j).applyNormalMatrix(nm);
      const f=.96+.04*p.getY(j);
      pack.p.push(base.x,base.y,base.z);pack.n.push(normal.x,normal.y,normal.z);pack.c.push(c.r*f,c.g*f,c.b*f);
    }
    const ix=g.index?.array;
    if(ix){for(const j of ix)pack.i.push(k+j)}else for(let j=0;j<p.count;j++)pack.i.push(k+j);
  }
  const b=(...a)=>bake(boxG,...a);
  const tube=(x,y,z,d,h,c)=>bake(diskG,x,y,z,d,h,d,c);
  function bar(x,y,z,X,Y,Z,d,c){
    unit.set(X-x,Y-y,Z-z);const length=unit.length();
    const q=new T.Quaternion().setFromUnitVectors(up,unit.normalize());
    bake(rodG,(x+X)/2,(y+Y)/2,(z+Z)/2,d,length,d,c,0,0,0,q);
  }
  function oval(x,z,w,d){
    const i=sx.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){sx.push(x+(u-.5)*w,.043,z+(v-.5)*d);su.push(u,v)}
    si.push(i,i+1,i+2,i+2,i+3,i);
  }
  function sign(id,x,y,z,w,h,angle=pi){
    const j=stampV.length/3;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      stampV.push(x+a*w*.5*Math.cos(angle),y+b*h*.5,z-a*w*.5*Math.sin(angle));
      stampUV.push((id%2)*.5+.25+a*.246,1-(Math.floor(id/2)*.25+.125)+b*.12);
    }
    stampI.push(j,j+1,j+2,j,j+2,j+3);
  }
  function bench(x,z,len,width,h,wood){
    for(let i of [-1,1])for(let j of [-1,1]){
      bar(x+i*(len*.45+.029),0,z+j*(width*.42+.037),x+i*len*.44,h,z+j*width*.41,.061,wood);
    }
    for(let i of [-1,1]){b(x+i*len*.44,h-.055,z,.083,.093,width,wood);b(x,h-.08,z+i*width*.39,len-.03,.104,.055,wood)}
    const n=Math.ceil(width/.111);
    for(let i=0;i<n;i++)b(x,h,z+width*((i+.5)/n-.5),len,.056,width/n-.008,i%3===0?pine:bamboo);
  }
  function fan(x,y,z){
    bake(ballG,x,y,z,.44,.028,.39,'#d2ad62');
    bake(narrowG,x,y+.003,z,.425,.377,.14,'#9b6b37',pi/2);
    for(let j=-5;j<=5;j++){
      const a=j*.302;
      bar(x,y+.018,z+.17,x+Math.sin(a)*.205,y+.017,z-Math.cos(a)*.18,.008,j%2?rope:bamboo);
    }
    bar(x,y+.019,z+.045,x,y+.023,z+.373,.026,oak);
    bar(x,y+.023,z+.307,x,y+.024,z+.379,.029,rust);
  }
  function radio(x,y,z){
    b(x,y+.166,z,.574,.33,.187,'#653b25');b(x,y+.166,z-.099,.54,.293,.018,'#c39d70');
    b(x-.085,y+.162,z-.11,.321,.245,.017,'#473e34');
    for(let j=-5;j<=5;j++)b(x-.086,y+.16+j*.021,z-.121,.31,.009,.01,'#ba9f72');
    b(x+.159,y+.21,z-.117,.153,.135,.016,'#36483e');
    for(let k=-3;k<=3;k++)b(x+.16+k*.018,y+.225,z-.129,.006,k%2?.032:.048,.005,paper);
    b(x+.19,y+.213,z-.132,.008,.104,.006,'#ec572c');
    for(let k of [-1,1]){
      bake(diskG,x+.165+.042*k,y+.081,z-.126,.069,.036,.069,black,pi/2);
      bake(diskG,x+.165+.042*k,y+.081,z-.148,.046,.011,.046,rim,pi/2);
      b(x+k*.145,y+.357,z,.024,.074,.026,black);
    }
    b(x,y+.392,z,.316,.026,.029,black);
    bar(x-.225,y+.33,z,x-.49,y+.965,z+.044,.013,steel);
    bake(ballG,x-.49,y+.965,z+.044,.031,.031,.031,black);
  }
  function basin(x,y,z,w){
    bake(taperG,x,y+.091,z,w,.163,w,'#e7e3c6',pi);
    tube(x,y+.174,z,w*.91,.009,'#92aca2');
    bake(ringG,x,y+.181,z,w*.97,w*.97,.19,'#ae3627',pi/2);
    bake(narrowG,x,y+.184,z,w*.84,w*.84,.18,paper,pi/2);
  }
  function coal(x,y,z){
    tube(x,y+.063,z,.224,.126,'#39362f');
    for(let i=0;i<8;i++)tube(x+.071*Math.cos(i*pi*.25),y+.127,z+.071*Math.sin(i*pi*.25),.029,.005,'#171d1c');
    tube(x,y+.128,z,.042,.004,'#181b1a');
  }
  site('院门口 · 竹床和收音机');
  // The old bed and washing line to the west remain visible across the courtyard.
  bench(-68.5,27.86,2.22,.99,.46,bamboo);
  oval(-68.45,27.86,3.16,1.57);
  for(let f of [-1,1]){
    bar(-69.61,.496,27.86+f*.48,-67.39,.496,27.86+f*.48,.064,'#9a622f');
    for(let n of [-.86,-.36,.37,.86])b(-68.5+n,.47,27.86+f*.498,.033,.094,.028,dark);
  }
  bake(ballG,-69.21,.572,27.85,.51,.198,.81,'#bfccc3');b(-69.2,.664,27.84,.049,.02,.58,'#528a8f');
  fan(-68.055,.509,27.73);
  bench(-68.3,26.42,1.04,.625,.64,oak);oval(-68.3,26.42,1.45,.95);radio(-68.42,.67,26.45);
  tube(-67.955,.761,26.3,.143,.177,paper);tube(-67.955,.851,26.3,.147,.02,navy);
  bake(ringG,-67.88,.76,26.3,.096,.126,.126,paper);
  basin(-69.33,.055,26.58,.585);oval(-69.33,26.58,.8,.8);
  // Coal stove, kettle and unlit honeycomb briquettes, clear of the walking line.
  const kx=-66.69,kz=28.08;
  oval(kx,kz,1.7,1.27);tube(kx,.302,kz,.475,.562,'#92664a');
  for(let y of [.08,.49,.6])tube(kx,y,kz,.516,.046,black);
  b(kx,.19,kz-.238,.156,.102,.03,'#322c26');tube(kx,.62,kz,.377,.07,'#22241f');
  bake(ballG,kx,.764,kz,.475,.333,.459,'#90998b');tube(kx,.909,kz,.279,.044,rim);tube(kx,.954,kz,.079,.055,black);
  bar(kx-.12,.736,kz,kx-.331,.927,kz,.074,steel);
  bake(ringG,kx,.925,kz,.394,.397,.25,black);
  coal(kx+.44,.044,kz+.095);coal(kx+.44,.17,kz+.095);coal(kx+.385,.044,kz-.17);
  // Handwritten neighborhood bulletin beside the old yard wall.
  b(-72.21,1.53,14.815,2.4,1.28,.136,oak);
  b(-72.21,1.53,14.895,2.22,1.13,.041,jade);
  sign(0,-72.21,1.805,14.928,1.86,.437,0);
  for(const i of [-1,0,1]){b(-72.21+i*.56,1.266,14.932,.418,.468,.013,i===0?'#e6a379':paper,0,0,i*.077); for(let n=0;n<4;n++)b(-72.21+i*.56,1.413-.07*n,14.942,.295-n*.014,.019,.005,'#826c4c',0,0,i*.077)}
  site('自行车修理摊 · 补胎打气');
  const m=-1.3,n=-38.15;
  oval(m,n,3.35,1.48);
  bench(m,n,2.08,.675,.795,oak);
  for(let i of [-1,1]){
    bar(m+i*.95,0,n+.31,m+i*.95,2.38,n+.31,.065,jade);
    bar(m+i*.95,1.7,n+.31,m+i*.95,2.31,n-.4,.036,steel);
    bar(m+i*.95,.297,n+.297,m+i*.435,.803,n+.297,.046,jade);
  }
  b(m,2.317,n+.302,2.101,.086,.079,jade);
  b(m,2.371,n-.048,2.235,.062,.919,'#325956',-.065);
  b(m,2.225,n-.496,2.214,.298,.052,'#ebd399');
  sign(1,m,2.237,n-.526,1.512,.267);
  for(let j of [-1,0,1]){
    const x=m+.598*j,z=n+.273;
    bar(x,2.286,z,x,1.986,z-.126,.02,steel);
    bake(tireG,x,1.648,z-.112,.562,.666,.469,j===-1?'#3b3733':black,.047,j*.17);
    if(j===1)bake(narrowG,x,1.648,z-.151,.467,.543,.399,steel,.047,j*.17);
    if(j===-1){
      for(let i=0;i<7;i++){const a=i*pi/7;bar(x-.265*Math.cos(a),1.648-.32*Math.sin(a),z-.112-.046*Math.cos(a),x+.265*Math.cos(a),1.648+.32*Math.sin(a),z-.112+.046*Math.cos(a),.009,rim)}
      bake(diskG,x,1.648,z-.112,.1,.092,.1,steel,pi/2);
    }
  }
  // Red tin caddy, folding handle, offset latch, several tools.
  b(m-.2,.926,n-.112,.653,.198,.293,rust);b(m-.2,1.016,n-.112,.683,.06,.323,red);
  for(let side of [-1,1])b(m-.2+side*.141,1.071,n-.11,.019,.117,.02,steel);
  b(m-.2,1.127,n-.11,.304,.032,.031,black);b(m-.2,.999,n-.28,.075,.104,.021,steel);
  b(m+.457,.852,n-.021,.625,.048,.438,'#8e8d6b');
  for(let j of [-1,1]){
    const xx=m+.457+.09*j;
    bar(xx,.883,n-.174,xx+.027,.883,n+.122,.026,steel);
    bake(ringG,xx+.027,.884,n+.127,.084,.084,.131,steel,pi/2);
    bar(xx,.883,n-.174,xx-.022,.883,n-.202,.026,rim);
  }
  // A brass hand pump and a coiled air hose.
  const px=m-1.31,pz=n-.04;
  b(px,.063,pz,.404,.081,.141,black);tube(px,.386,pz,.09,.645,'#b48049');
  tube(px,.768,pz,.039,.247,rim);b(px,.907,pz,.346,.051,.081,oak);
  for(let j of [-1,1])b(px+.152*j,.908,pz,.092,.064,.089,black);
  bake(ringG,px+.154,.355,pz+.016,.267,.545,.249,black,0,.2);
  basin(m+1.425,.046,n-.081,.641);oval(m+1.425,n-.08,.941,.95);
  site('滨江汽水铺 · 收瓶换水');
  // Slightly reflective green glass, necks, rolled lips, cream labels and bottle caps.
  function bottle(x,y,z,c,full){
    bake(rodG,x,y+.116,z,.114,.222,.114,c);
    bake(taperG,x,y+.249,z,.116,.052,.116,c);
    bake(rodG,x,y+.311,z,.056,.088,.056,c);
    bake(rodG,x,y+.359,z,.073,.023,.073,full?rust:'#82a580');
    if(full){bake(rodG,x,y+.127,z,.117,.084,.117,paper);b(x,y+.135,z-.059,.056,.034,.009,red)}
    else bake(rodG,x,y+.37,z,.041,.006,.041,'#183e31');
    b(x-.029,y+.147,z-.049,.008,.13,.009,'#bdd0a5');
  }
  function crate(x,y,z,full){
    b(x,y+.024,z,.886,.047,.569,'#7f502d');
    for(let i of [-1,1]){
      for(let j of [-1,1])b(x+i*.397,y+.169,z+.226*j,.052,.291,.05,oak);
      for(let level of [.096,.218]){
        b(x,y+level,z+i*.272,.86,.086,.033,full?bamboo:'#a36c3b');
        b(x+i*.433,y+level,z,.033,.086,.575,full?pine:'#a46a37');
      }
    }
    for(let i=-2;i<=2;i++)for(let j of [-1,1]){
      if(!full&&(i===0||i===2&&j===1))continue;
      bottle(x+i*.145,y+.051,z+j*.106,full?'#b37d2d':i%2?'#467763':'#568767',full);
    }
  }
  const ax=-40.36,az=5.98;
  oval(ax-.2,az,3.25,1.39);
  bench(ax,az,1.98,.637,.754,oak);
  b(ax,.457,az-.295,1.879,.489,.047,rust);
  sign(2,ax,.462,az-.322,1.81,.415);
  crate(ax-.426,.785,az,false);
  for(let i=0;i<3;i++)bottle(ax+.181+i*.146,.784,az+.036,'#4a7850',true);
  tube(ax+.74,.857,az,.21,.151,black);tube(ax+.74,.933,az,.198,.011,'#9b6536');
  crate(ax-1.53,.04,az+.052,true);
  // An old weighing scale and a bottle opener sit beside the empty crate.
  tube(ax+.746,1.015,az,.027,.20,steel);bake(taperG,ax+.746,1.126,az,.31,.076,.31,rim,pi);
  b(ax+.342,.796,az-.167,.175,.024,.041,steel,0,.23);
  bake(narrowG,ax+.25,.797,az-.143,.064,.052,.108,steel,pi/2);
  // Front-of-shop leaning return board, facing the street.
  b(ax-1.608,.801,az+.294,.801,1.482,.063,oak,.08);
  sign(3,ax-1.61,1.21,az+.263,.732,.537);
  b(ax-1.611,.815,az+.239,.70,.028,.025,pine);
  site('民生路码头 · 候船长椅和检票栏');
  function dockSeat(x,z){
    oval(x,z,1.646,3.722);
    for(let s of [-1,1]){
      let zz=z+s*1.106;
      for(let u of [-1,1]){
        b(x+u*.213,.263,zz,.068,.469,.099,'#385854');
        b(x+u*.213,.068,zz,.16,.071,.154,black);
      }
      bar(x+.241,.302,zz,x+.369,1.119,zz,.063,jade);
      b(x,.392,zz,.616,.091,.096,jade);
      bar(x+.167,.436,zz,x+.167,.683,zz,.042,jade);
      b(x,.685,zz,.529,.062,.076,oak);
    }
    for(let i=0;i<5;i++)b(x-.224+i*.112,.449,z,.102,.049,2.84,i%2?'#a86e35':'#bd8744');
    for(let i=0;i<3;i++)b(x+.318+i*.021,.778+i*.126,z,.048,.107,2.84,i%2?'#af7842':'#a36a39',0,0,-.127);
  }
  dockSeat(68.26,-6.16);dockSeat(68.26,-9.33);
  // Checked cloth parcel, a tied paper bundle and a blue enamel flask.
  b(68.183,.654,-10.084,.345,.357,.586,'#6c8e87');
  for(let j=-2;j<=2;j++){
    b(68.002,.653,-10.084+j*.105,.023,.359,.019,'#d8d8ac');
    b(68.183,.839,-10.084+j*.105,.352,.012,.019,'#e8dfa9');
  }
  for(let j of [-1,0,1])b(67.996,.655+j*.104,-10.084,.017,.019,.595,'#efd4ad');
  for(let j of [-1,1])bar(68.172,.84,-10.084+j*.205,68.172,1.011,-10.084,.028,'#b39d6e');
  b(67.818,.172,-9.454,.427,.27,.468,'#b5996a');
  for(let x of [67.742,67.898]){b(x,.313,-9.454,.018,.013,.48,paper);b(x,.173,-9.692,.019,.261,.011,paper)}
  tube(68.221,.654,-5.049,.165,.371,'#427679');tube(68.221,.847,-5.049,.165,.054,rim);
  tube(68.221,.885,-5.049,.101,.044,paper);
  for(let z of [-2.55,-1.22]){
    for(let i=0;i<=2;i++){
      const x=66.95+1.125*i;
      tube(x,.086,z,.235,.081,'#57574a');tube(x,.534,z,.075,.939,jade);tube(x,.98,z,.085,.145,paper);
      bake(ballG,x,1.064,z,.121,.118,.121,'#b1834e');
      if(i<2)for(let y of [.49,.908])bar(x,y,z,x+1.125,y,z,.046,y>.79?'#d1b88b':'#5b7b6a');
    }
  }
  b(69.188,1.542,-2.55,.079,1.112,.073,jade);
  b(69.184,1.924,-2.55,.078,.526,1.388,navy);
  sign(4,69.136,1.924,-2.55,1.351,.497,-pi/2);
  // Life ring on a low stand at the far side of the departure lane.
  const tx=69.968,tz=5.346;
  for(const s of [-1,1])bar(tx,.043,tz+s*.34,tx,1.201,tz+s*.197,.048,steel);
  bake(tireG,tx-.049,.88,tz,.791,.791,1.14,'#cb4a26',0,pi/2);
  for(let i=0;i<4;i++){
    const a=(i+.5)*pi/2;
    bake(rodG,tx-.049,.88+Math.cos(a)*.391,tz+Math.sin(a)*.391,.125,.151,.125,paper,pi/2+a);
  }
  oval(tx,tz,.786,1.396);
  for(const p of buckets){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p.p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(p.n,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(p.c,3));
    geo.setIndex(p.i);geo.computeBoundingSphere();
    const node=new T.Mesh(geo,mat);node.name=p.name;node.receiveShadow=true;root.add(node);
  }
  for(const g of [boxG,rodG,diskG,taperG,ballG,ringG,tireG,narrowG])g.dispose();
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  let seed=1725;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const legends=[['街坊黑板报',jade,paper],['补胎　打气',paper,'#87442d'],['空瓶回收',rust,paper],['请轻放','#e4c580',jade],['检票口',navy,'#f9e6b8']];
  legends.forEach(([label,bg,fg],id)=>{
    ctx.save();ctx.translate(id%2*512,Math.floor(id/2)*128);
    ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(10,8,492,112);
    ctx.font='bold 86px "STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(label,256,67,452);
    for(let i=0;i<900;i++){ctx.fillStyle=i%2?'#44311b1d':'#efdbb826';ctx.fillRect(rand()*512,rand()*128,rand()*4+.5,rand()*1.6+.55)}
    ctx.restore();
  });
  const signs=new T.CanvasTexture(canvas);signs.colorSpace=T.SRGBColorSpace;signs.anisotropy=4;
  function overlay(p,uv,index,map,name,blend=false){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
    const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:blend,depthWrite:!blend,toneMapped:false});
    const item=new T.Mesh(geo,m);item.name=name;root.add(item);
  }
  overlay(stampV,stampUV,stampI,signs,'手写招牌');
  const shade=document.createElement('canvas');shade.width=shade.height=64;
  const brush=shade.getContext('2d'),grad=brush.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'rgba(40,32,22,.38)');grad.addColorStop(.6,'rgba(52,39,24,.25)');grad.addColorStop(1,'rgba(52,39,24,0)');
  brush.fillStyle=grad;brush.fillRect(0,0,64,64);
  overlay(sx,su,si,new T.CanvasTexture(shade),'落地阴影',true);
  return {root,update(){}};
}

