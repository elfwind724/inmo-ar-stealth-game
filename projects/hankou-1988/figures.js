/* Hand-built Hankou street figures. Local +Y up, -Z forward, units in metres.
   Each independently posed piece is baked into one indexed, vertex-colour mesh.
   No model downloads, texture lookups, or dependencies beyond the host's Three. */
import {weaveCloth} from './surface-finish.js';
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos;
const libraries=new WeakMap();
function workshop(T){
  if(libraries.has(T))return libraries.get(T);
  const source=new Map(), paints=new Map(), assembled=new Map();
  const cloth=weaveCloth(new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:0}));
  const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.16});
  const get=(id,fn)=>{if(!source.has(id))source.set(id,fn());return source.get(id)};
  function color(c){if(c?.isColor)return c;if(!paints.has(c))paints.set(c,new T.Color(c));return paints.get(c)}
  function shade(c,s){return color(c).clone().multiplyScalar(s)}
  const up=new T.Vector3(0,1,0), vector=new T.Vector3(), normal=new T.Vector3(), M=new T.Matrix4(), M3=new T.Matrix3(), q=new T.Quaternion();
  class Batch{
    constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
    add(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,rot){
      const start=this.p.length/3, col=color(c), a=g.attributes.position,b=g.attributes.normal;
      if(rot?.isQuaternion)q.copy(rot);else if(rot)q.setFromEuler(new T.Euler(...rot));else q.identity();
      M.compose(vector.set(x,y,z),q,normal.set(sx,sy,sz));M3.getNormalMatrix(M);
      for(let j=0;j<a.count;j++){
        vector.fromBufferAttribute(a,j).applyMatrix4(M);normal.fromBufferAttribute(b,j).applyMatrix3(M3).normalize();
        this.p.push(vector.x,vector.y,vector.z);this.n.push(normal.x,normal.y,normal.z);this.c.push(col.r,col.g,col.b);
      }
      if(g.index){for(const j of g.index.array)this.i.push(start+j)}else for(let j=0;j<a.count;j++)this.i.push(start+j);
    }
    box(c,x,y,z,w,h,d,rot){this.add(get('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,rot)}
    ball(c,x,y,z,w,h,d,rot,n=8){this.add(get('ball'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n/2|0))),c,x,y,z,w,h,d,rot)}
    rod(c,a,b,r=.01,n=7){
      const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=v.length(); if(h<1e-6)return;
      const rot=new T.Quaternion().setFromUnitVectors(up,v.normalize());
      const open=r<.009;this.add(get('rod'+n+open,()=>new T.CylinderGeometry(1,1,1,n,1,open)),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,rot);
    }
    path(c,pts,r=.01,n=6){for(let i=1;i<pts.length;i++)this.rod(c,pts[i-1],pts[i],r,n)}
    hoop(c,x,y,z,r,t,rot,n=28,m=6){this.add(get('loop'+[t/r,n,m],()=>new T.TorusGeometry(1,t/r,m,n)),c,x,y,z,r,r,r,rot)}
    // Rings are [height, x-radius, z-radius, centre-z, centre-x]. Follow a
    // hand-tuned silhouette; unlike scaled spheres this gives real garment hems.
    revolve(c,rings,n=12){
      const count=this.p.length/3,col=color(c);
      for(let k=0;k<rings.length;k++){
        const [y,rx,rz,z=0,x=0]=rings[k],lo=rings[Math.max(k-1,0)],hi=rings[Math.min(k+1,rings.length-1)];
        for(let i=0;i<n;i++){
          const a=TAU*i/n,u=cos(a),v=sin(a);
          this.p.push(x+rx*u,y,z+rz*v);this.c.push(col.r,col.g,col.b);
          const dx=(hi[1]-lo[1])*u+(hi[4]||0)-(lo[4]||0),dz=(hi[2]-lo[2])*v+(hi[3]||0)-(lo[3]||0),dy=hi[0]-lo[0];
          normal.set(rz*u*dy,-rz*u*dx-rx*v*dz,rx*v*dy).normalize();
          this.n.push(normal.x,normal.y,normal.z);
          if(k){const j=count+(k-1)*n+i,l=count+(k-1)*n+(i+1)%n;this.i.push(j,j+n,l,l,j+n,l+n)}
        }
      }
      for(const k of [0,rings.length-1]){
        const [y,rx,rz,z=0,x=0]=rings[k],o=this.p.length/3;
        for(let i=0;i<n;i++){const a=TAU*i/n;this.p.push(x+rx*cos(a),y,z+rz*sin(a));this.n.push(0,k===0?-1:1,0);this.c.push(col.r,col.g,col.b)}
        for(let j=1;j<n-1;j++)if(k===0)this.i.push(o,o+j,o+j+1);else this.i.push(o,o+j+1,o+j);
      }
    }
    // Thin inlaid details use a single contour and a gentle centre highlight,
    // rather than tiny spheres poking out of the face or embroidered cloth.
    patch(c,pts,front=-1,highlight=1){
      const o=this.p.length/3,col=color(c),a=[0,0,0];
      for(const v of pts)for(let j=0;j<3;j++)a[j]+=v[j]/pts.length;
      this.p.push(...a);this.n.push(0,0,front);this.c.push(col.r*highlight,col.g*highlight,col.b*highlight);
      for(let i=0;i<pts.length;i++){
        const v=pts[i],w=pts[(i+1)%pts.length];
        this.p.push(...v);this.n.push(0,0,front);this.c.push(col.r,col.g,col.b);
        const j=o+1+i,k=o+1+(i+1)%pts.length;
        if(((v[0]-a[0])*(w[1]-a[1])-(v[1]-a[1])*(w[0]-a[0]))*front>0)this.i.push(o,j,k);
        else this.i.push(o,k,j);
      }
    }
    // Layered ambient occlusion and broad cotton folds, baked into colours.
    grade(fn){
      for(let i=0;i<this.p.length;i+=3){
        const s=fn(this.p[i],this.p[i+1],this.p[i+2],i);
        this.c[i]*=s;this.c[i+1]*=s;this.c[i+2]*=s;
      }
    }
    join(other,dy=0){
      const start=this.p.length/3;
      for(let i=0;i<other.p.length;i++)this.p.push(other.p[i]+(i%3===1?dy:0));
      this.c.push(...other.c);this.n.push(...other.n);for(const j of other.i)this.i.push(start+j);
    }
    mesh(parent,name,mat=cloth){
      const g=new T.BufferGeometry();
      for(const [k,v]of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
      g.setIndex(this.i);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
    }
  }
  const kit={Batch,shade,cloth,enamel,assembled};libraries.set(T,kit);return kit;
}

const HIP=.88,SHOULDER=1.396,THIGH=.399,SHIN=.365,BICEPS=.316,FOREARM=.323;
function joint(T,parent,name,x,y,z){
  const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a;
}
function bindHuman(body){
  const limbs=[-1,1].map(side=>{
    const byKey=k=>body.getObjectByName(k+side);
    return {side,L:byKey('thigh'),A:byKey('arm'),K:byKey('knee'),F:byKey('ankle'),E:byKey('elbow')};
  });
  return {body,limbs,head:body.getObjectByName('head')};
}

export function buildHuman(T,{shirt=0x30675a,pants=0x3c505a,skin=0xca8862,variant=0,bag=false,apron=false,articulate=false}={}){
  const {Batch,shade,assembled}=workshop(T);
  const key=[shirt,pants,skin,variant,bag,apron,articulate].join('|');
  if(assembled.has(key))return bindHuman(assembled.get(key).clone(true));
  const body=new T.Group();body.name='Hankou resident '+variant;
  const torso=new Batch(),woman=[1,2,5].includes(variant),elder=[3,7].includes(variant),cap=[3,4,6].includes(variant);
  const hair=elder?0x55504a:variant===1?0x33241f:0x242122,skinShadow=shade(skin,.72),dark=shade(shirt,.68),light=shade(shirt,1.33);
  const collar=variant===0?0xd2d6bc:light,shoe=woman?0x482f25:0x242627,sole=variant===0?0xe3dac0:0x716050,buckle=0xd8ab65;
  const W=[1,.87,.98,1.021,1.06,.9,.92,.96][variant]??1;
  const stout=variant===2||variant===3,deck=variant===4;
  const tunic=deck?0xe0dfca:shirt;
  // High waist, pressed trousers, tucked cotton shirt and camp collar.
  torso.revolve(pants,[[.798,.177,.105],[.87,.209,.141],[.966,.187,.13],[.98,.174,.12]],12);
  torso.revolve(0x563929,[[.929,.195,.134],[.962,.192,.133]],12);
  torso.box(buckle,0,.945,-.136,.066,.036,.009);
  torso.box(0x584432,0,.945,-.141,.049,.020,.006);
  const cut=[[.948,.181,.119],[.963,.198,.137],[.992,.211,.142],[1.008,.201,.131],[1.032,.204,.135],[1.085,.194,.127],[1.205,.209,.144,-.007],[1.28,.216,.146,-.003],[1.354,.226,.128],[1.396,.185,.104],[1.429,.095,.074]].map(([y,x,z,q=0])=>[y,x*W+(stout&&y<1.15?.021:0),z+(stout&&y<1.15?.025:0),q]);
  torso.revolve(tunic,cut,16);
  if(deck){
    for(let i=0;i<7;i++){
      const y=1.041+i*.049;
      const section=h=>{const j=cut.findIndex(a=>a[0]>h),l=cut[j-1],r=cut[j],u=(h-l[0])/(r[0]-l[0]);return [h,...l.slice(1).map((v,k)=>v+(r[k+1]-v)*u+(k===2?0:.0025))]};
      torso.revolve(0x274560,[section(y),section(y+.019)],16);
    }
  }
  torso.revolve(skin,[[1.389,.082,.072],[1.445,.065,.062],[1.496,.069,.063,-.009],[1.526,.078,.071,-.016]],12);
  torso.revolve(deck?0x31465a:collar,[[1.391,.109,.089],[1.418,.098,.082],[1.432,.094,.076]],12);
  if(!deck){
    for(const s of [-1,1]){
      torso.patch(shade(collar,.85),[[s*.01,1.356,-.136],[s*.051,1.425,-.078],[s*.116,1.397,-.096],[s*.089,1.319,-.141]],-1,1.42);
      torso.patch(light,[[s*.063,1.113,-.130],[s*.176,1.072,-.083],[s*.161,1.07,-.096]]);
      torso.patch(dark,[[s*.102,1.017,-.122],[s*.181,1.057,-.07],[s*.167,1.027,-.089]]);
    }
    torso.path(dark,[[0,1.346,-.134],[0,1.24,-.156],[0,1.10,-.133],[0,.974,-.146]],.0035,4);
    for(const [y,z] of [[1.31,-.148],[1.219,-.155],[1.126,-.142],[1.04,-.143]])torso.box(0xe1d7ac,0,y,z,.012,.012,.005);
    if(!apron){
      for(const s of variant===3?[-1,1]:[1]){
        const px=s*.104;
        torso.box(light,px,1.234,-.137,.091,.099,.008,[.02,-s*.36,0]);
        torso.box(shirt,px,1.227,-.142,.085,.078,.009,[.02,-s*.36,0]);
        if(variant===3){torso.box(0x344642,px,1.265,-.149,.093,.029,.011,[.02,-s*.36,0]);torso.box(buckle,px,1.257,-.158,.012,.013,.006)}
      }
      if(variant===3)torso.rod(0xaa392d,[.115,1.282,-.144],[.115,1.321,-.144],.006);
    }
  }
  if(variant===1||variant===2||variant===5){
    // Hand-printed summer blouse with a small rice-flower repeat.
    const ink=variant===1?0xf6cf9c:0xbbd1ae;
    for(let j=0;j<5;j++)for(let k=-2;k<=2;k++){
      const x=.067*k+(j%2?.013:-.01),y=1.042+j*.061,z=-.009-(.144+(stout&&j<2?.02:0))*Math.sqrt(Math.max(.1,1-(x/(.21*W))**2));
      if(apron&&Math.abs(x)<.115)continue;
      if(Math.abs(x)<.018||x>.056&&j>2)continue;
      torso.patch(ink,[[x-.009,y,z],[x-.003,y+.003,z],[x,y+.011,z],[x+.005,y+.002,z],[x+.01,y-.004,z],[x,y-.007,z]]);
    }
  }
  if(apron){
    const cream=variant===2?0xe9d8b5:0x9fa88e,seam=variant===2?0xa8674d:0x5c6951;
    // Curved bib and pleated skirt, clear of the blouse when seen from an angle.
    for(const s of [-1,1])torso.path(cream,[[s*.101,1.275,-.158],[s*.089,1.353,-.137],[s*.079,1.421,-.041],[s*.093,1.37,.113]],.013,5);
    for(let j=-3;j<3;j++){
      const x=j*.046,u=x+.046,front=t=>-.188+2.05*t*t;
      torso.patch(cream,[[x,.989,front(x)],[u,.989,front(u)],[u*.86,1.278,front(u*.86)],[x*.86,1.278,front(x*.86)]],-1,1.03);
    }
    torso.box(seam,0,1.274,-.186,.222,.009,.01);
    torso.revolve(cream,[[.639,.258,.176],[.665,.252,.172],[.77,.246,.17],[.876,.238,.17],[.98,.229,.17],[1.009,.227,.165]],16);
    torso.revolve(seam,[[.664,.256,.176],[.679,.254,.175]],16);
    torso.revolve(seam,[[.965,.237,.187],[.998,.233,.181]],16);
    torso.box(seam,0,.838,-.171,.197,.114,.011);
    torso.box(cream,0,.833,-.178,.186,.097,.01);
    torso.box(seam,0,.833,-.186,.004,.097,.003);
  }
  if(variant===3||variant===6){
    // A faded terry towel lies over one shoulder in the Wuhan summer.
    const x=variant===3?-.136:.127;
    const linen=variant===3?0xd6c9a6:0xe8dfc9;
    torso.box(linen,x,1.286,-.137,.083,.259,.028,[-.088,x>0?-.25:.25,-x*.44]);
    torso.box(linen,x,1.403,-.007,.087,.033,.241,[.09,0,.035]);
    torso.box(linen,x,1.309,.118,.084,.209,.024,[.014,0,-.03]);
    for(let k=0;k<2;k++)torso.box(0x677c80,x,1.174+k*.016,-.163,.082,.008,.006,[0,x>0?-.25:.25,0]);
  }
  // Shoulders sit higher than in our original blockout. Damp the corners and
  // add a contact shadow under the collar without a screen-space shader.
  torso.grade((x,y,z,i)=>{
    if(y>1)torso.p[i+1]+=.044*Math.min(1,(y-1)/.37);
    if(y>1.36&&Math.abs(x)>.102)torso.p[i+1]-=.008;
    return .96+.04*cos(48*x+7*z)+.055*sin(35*y+9*x)-(y<.97?.08:0);
  });

  // A separate head on the detailed rig pivots about the neck; compact
  // pedestrians get identical features baked into the torso draw.
  const h=new Batch(),hx=[1,.93,1.03,.984,1.03,.945,.929,.97][variant]??1;
  const jaw=woman?.087:elder?.099:.096,eyeY=elder?1.644:1.651;
  h.revolve(skin,[[1.528,.038,.042,-.058],[1.541,.067,.077,-.031],[1.57,jaw,.093,-.019],[1.615,.106,.106,-.011],[1.658,.107,.108,-.009],[1.698,.107,.106,-.005],[1.744,.094,.09],[1.775,.063,.073,.007]],20);
  for(const s of [-1,1]){
    h.ball(skin,s*.106,1.623,.003,.018,.033,.023,null,7);
    h.ball(skinShadow,s*.117,1.624,-.009,.007,.018,.011,null,5);
    const x=s*.043,y=eyeY,z=-.111;
    const eye=(dx,dy,dz=0)=>[x+s*dx,y+dy,z+dx*.42+dz];
    // Tapered almond eye, dark upper lid and angled brow. Small warm sclera
    // keeps the eyes readable without the fixed wide-eyed expression.
    h.patch(0xdbbf9c,[eye(-.019,-.001),eye(-.008,.006),eye(.008,.007),eye(.02,.002),eye(.008,-.005),eye(-.006,-.006)]);
    h.patch(0x342722,[eye(-.007,.005,-.002),eye(.003,.006,-.002),eye(.006,-.001,-.002),eye(.002,-.006,-.002),eye(-.005,-.006,-.002),eye(-.008,0,-.002)]);
    h.patch(0x493228,[eye(-.02,0,-.003),eye(-.009,.007,-.003),eye(.008,.01,-.003),eye(.022,.004,-.003),eye(.008,.005,-.003),eye(-.008,.004,-.003)]);
    h.patch(hair,[eye(-.022,.021,-.003),eye(-.019,.028,-.002),eye(.008,.031,-.002),eye(.026,.02,-.002),eye(.01,.024,-.002),eye(-.009,.024,-.002)]);
    if(elder)h.patch(skinShadow,[eye(.004,-.012),eye(.023,-.008),eye(.013,-.013)]);
    if(woman)h.ball(0xcab078,s*.109,1.594,-.006,.006,.009,.006,null,5);
  }
  // Soft bridge, tapered nose tip and lip contours, with subtle age variations.
  h.revolve(skin,[[1.599,.012,.009,-.115],[1.606,.019,.014,-.119],[1.613,.014,.017,-.12],[1.639,.009,.011,-.113],[1.664,.008,.005,-.11]],8);
  const lip=woman?0x9e4d40:0x814631,smile=elder?.001:variant===1?.008:.004;
  h.patch(lip,[[-.032,1.581+smile,-.112],[-.011,1.586,-.117],[0,1.585,-.118],[.009,1.586,-.117],[.032,1.581+smile,-.112],[.011,1.579,-.117],[0,1.578,-.118],[-.014,1.579,-.117]]);
  if(elder)for(const s of [-1,1])h.patch(hair,[[s*.002,1.597,-.126],[s*.022,1.595,-.117],[s*.036,1.584,-.111],[s*.021,1.587,-.117],[s*.003,1.589,-.121]]);
  if(variant===7||variant===1){
    for(const s of [-1,1]){
      h.hoop(0x574336,s*.047,eyeY,-.118,.031,.0025,[0,-s*.19,0],16,4);
      h.rod(0x574336,[s*.079,eyeY+.003,-.111],[s*.113,1.643,.001],.0025,4);
    }
    h.rod(0x574336,[-.018,eyeY+.008,-.125],[.018,eyeY+.008,-.125],.0025,4);
  }
  // Layered nape and side part, not a ball cap or a row of spherical curls.
  h.revolve(hair,[[1.588,.075,.043,.064],[1.634,.106,.069,.06],[1.668,.114,.087,.043],[1.702,.118,.112,.014],[1.727,.116,.128,.006],[1.769,.095,.111,.009],[1.795,.055,.064,.01],[1.801,.008,.019,.013]],18);
  for(const s of [-1,1]){
    h.ball(hair,s*.099,1.689,.007,.019,.054,.071,[.12,0,0],7);
    h.ball(shade(hair,1.28),s*.099,1.68,-.041,.012,.032,.022,[-.28,0,0],6);
  }
  if(woman){
    if(variant!==5)h.ball(hair,-.034,1.74,-.068,.092,.051,.056,[.23,-.21,.36],10);
    if(variant!==5)h.ball(hair,.067,1.737,-.058,.052,.055,.056,[-.15,.32,-.31],9);
    if(variant===2){
      for(const s of [-1,1])h.ball(hair,s*.092,1.632,.061,.049,.101,.075,[-.16,0,s*.12]);
    }else{
      h.ball(hair,0,1.641,.126,.071,.063,.063,null,10);
      h.ball(0x8f4732,0,1.681,.143,.06,.011,.042);
    }
  }else if(!cap&&variant!==7){
    h.ball(hair,-.028,1.745,-.075,.088,.052,.061,[.21,-.06,.23],11);
    h.ball(shade(hair,1.23),.058,1.741,-.054,.057,.044,.064,[.18,.29,-.32],9);
    for(let j=0;j<4;j++){
      const y=1.712+j*.011;
      h.patch(shade(hair,1.55),[[-.082,y,-.089],[.019,y+.019,-.136],[.029,y+.023,-.129],[-.046,y+.013,-.124]]);
    }
  }
  if(cap){
    const canvas=variant===3?0x30493f:variant===4?0x1b2d45:0xbbaf8e;
    const brim=variant===4?.089:.072;
    h.revolve(canvas,[[1.7,.123,.132,.006],[1.733,.137,.147,.002],[1.773,.132,.139],[1.801,.086,.095,.002],[1.807,.02,.021]],16);
    h.revolve(shade(canvas,.65),[[1.685,.123,.135],[1.711,.126,.137]],16);
    h.ball(canvas,0,1.691,-.113,.115,.009,brim,[.14,0,0],12);
    h.ball(shade(canvas,.75),0,1.811,0,.015,.006,.015,null,6);
    if(variant===4)h.box(0xdfc381,0,1.727,-.148,.031,.021,.005);
  }
  if(variant===5){
    h.revolve(0xc49553,[[1.69,.235,.24,.01],[1.7,.24,.244,.01],[1.749,.137,.136],[1.81,.095,.094],[1.822,.059,.061]],22);
    h.revolve(0x844330,[[1.73,.177,.18],[1.756,.141,.14]],18);
  }
  h.grade((x,y,z,i)=>{
    h.p[i]*=hx;h.p[i+2]-=elder?.032:.014;
    if(variant===7)h.p[i+1]-=.005;
    return .98+.12*Math.min(1,(y-1.54)*4)-.22*Math.exp(-((y-1.535)**2)/.0006);
  });
  if(articulate){
    const pivot=joint(T,body,'head',0,1.515,0);
    for(let i=1;i<h.p.length;i+=3)h.p[i]-=1.515;
    h.mesh(pivot,'Profile, hair, lids and eyes');
  }else torso.join(h);
  if(bag){
    // Faded canvas cross-body satchel with a stitched flap, leather tabs and brass studs.
    const canvas=0xa89158,trim=0x64452b;
    torso.path(trim,[[.167,.97,-.109],[.089,1.095,-.151],[-.025,1.261,-.169],[-.151,1.403,-.116],[-.15,1.463,.012],[-.149,1.401,.127],[.093,1.131,.158],[.161,.99,.115]],.025,7);
    torso.path(0xb79a68,[[-.149,1.466,.024],[-.147,1.403,.136],[.098,1.127,.176]],.014);
    // Curved satchel with bound canvas side gussets and a rolled flap.
    torso.revolve(trim,[[.906,.135,.065,.192,.043],[.919,.18,.083,.19,.043],[1.13,.184,.081,.19,.043],[1.163,.161,.069,.184,.043]],16);
    torso.revolve(canvas,[[.918,.153,.065,.204,.043],[.928,.179,.08,.20,.043],[1.124,.181,.078,.198,.043],[1.153,.173,.067,.199,.043]],16);
    const flap=[[-.129,1.155,.242],[-.09,1.175,.252],[.179,1.16,.251],[.222,1.137,.236],[.214,1.045,.239],[.175,1.021,.261],[-.091,1.035,.265],[-.13,1.056,.243]];
    for(const v of flap){v[2]=.290-Math.abs(v[0]-.042)*.12}
    torso.patch(0xc1aa70,flap,1,1.13);
    torso.path(0x705238,flap.slice(3),.005,4);
    for(const s of [-1,1]){
      torso.path(0x846a41,[[.045+s*.166,.941,.238],[.045+s*.144,.927,.248],[.045+s*.032,.927,.277]],.003,4);
    }
    for(const s of [-1,1]){
      const x=.045+s*.115,y=1.038-s*.007;
      torso.box(trim,x,y,.282,.033,.090,.016,[0,0,-.058]);
      torso.box(buckle,x,y-.012,.292,.037,.019,.012);
      torso.ball(0xe1bf7c,x,y+.021,.294,.007,.007,.005);
    }
    torso.box(0xd6c695,.042,1.125,.29,.088,.036,.009,[0,0,-.058]);
    torso.box(0x7b5733,.042,1.125,.296,.059,.006,.004,[0,0,-.058]);
  }
  // Sculpt shallow cotton seams, rather than relying on color boundaries.
  for(const s of [-1,1]){
    const seam=shade(tunic,.88);
    torso.path(seam,[[s*.215*W,1.348,-.025],[s*.221*W,1.292,.019],[s*.208*W,1.20,.045],
      [s*.194*W,1.094,.049],[s*.21*W,1.004,.046]],.0040,4);
    if(!apron&&!deck)torso.path(shade(tunic,1.075),[[s*.115,1.021,.107],[s*.102,1.064,.121],[s*.075,1.119,.134]],.0035,4);
  }
  torso.mesh(body,'Tailored blouse, work shirt and accessories');
  for(const side of [-1,1]){
    const L=joint(T,body,'thigh'+side,side*.113,HIP,0), A=joint(T,body,'arm'+side,side*.255*W,SHOULDER,0);
    const leg=new Batch(),arm=new Batch(),lower=new Batch(),fore=new Batch(),foot=new Batch();
    leg.revolve(pants,[[-THIGH-.04,.077,.084],[-.36,.081,.091],[-.237,.092,.093],[-.124,.098,.109],[.008,.105,.116],[.046,.088,.09]],10);
    leg.rod(shade(pants,.77),[side*.092,-.078,0],[side*.08,-.36,0],.005);
    const K=joint(T,L,'knee'+side,0,-THIGH,0),F=joint(T,K,'ankle'+side,0,-SHIN,0);
    lower.revolve(pants,[[-SHIN+.012,.073,.074,.009],[-.301,.078,.076,.006],[-.245,.072,.077,.009],[-.139,.083,.09,.008],[-.058,.081,.078],[.026,.076,.087]],10);
    lower.revolve(shade(pants,1.19),[[-SHIN+.005,.078,.082,.008],[-SHIN+.045,.079,.079,.008]],10);
    lower.rod(shade(pants,.8),[side*.078,-.053,0],[side*.073,-.322,.006],.004);
    foot.revolve(0xc7bea1,[[-.067,.056,.056],[.027,.057,.063]],9);
    foot.revolve(sole,[[-.114,.079,.147,-.048],[-.103,.083,.153,-.049],[-.084,.084,.15,-.05]],12);
    foot.revolve(shoe,[[-.086,.084,.149,-.05],[-.064,.084,.147,-.05],[-.042,.077,.121,-.035],[-.015,.068,.081,.00]],12);
    if(variant===0){
      for(let k=0;k<3;k++)foot.rod(0xd9d1b4,[-.041,-.026-k*.006,-.067-k*.018],[.041,-.026-k*.006,-.067-k*.018],.004,5);
      foot.box(0x966347,0,-.066,.10,.059,.029,.006);
    }
    arm.revolve(tunic,[[-.252,.081,.087,.008,side*.014],[-.198,.082,.087,.008,side*.012],[-.121,.084,.086,.005,side*.007],[-.026,.084,.093],[.024,.077,.078,0,-side*.015],[.054,.043,.052,0,-side*.025]],10);
    arm.revolve(deck?0x294868:light,[[-.254,.083,.090,.008,side*.014],[-.218,.085,.09,.008,side*.014]],10);
    arm.revolve(skin,[[-.341,.055,.055],[-.308,.064,.062],[-.236,.068,.066,.0,side*.011]],9);
    const E=joint(T,A,'elbow'+side,0,-BICEPS,0);
    fore.revolve(skin,[[-.279,.041,.043,-.018],[-.222,.042,.046,-.013],[-.124,.053,.058,-.006],[-.046,.06,.059],[.012,.057,.053]],9);
    fore.ball(skin,0,-.308,-.022,.047,.076,.054,[.07,.0,-side*.10]);
    fore.ball(skin,-side*.037,-.294,-.052,.02,.039,.023,[.38,0,0]);
    if(side===-1&&(bag||variant===3)){
      fore.revolve(0x433027,[[-.247,.048,.052,-.015],[-.218,.048,.052,-.014]],9);
      fore.ball(0xd2c9a3,-.048,-.229,-.016,.013,.022,.022);
    }
    // A pressed trouser break, slimmer shoe lasts and natural shoulder taper.
    const tailor=(batch,sx,sz,vary,ao)=>batch.grade((x,y,z,i)=>{
      batch.p[i]=x*sx+(vary||0)*side*Math.max(0,Math.min(1,1+y/.36));
      batch.p[i+2]=z*sz;return ao(x,y,z);
    });
    tailor(arm,woman?.77:.82,.88,-.036,(x,y,z)=>.91+.13*cos(y*27+x*11)-.11*Math.max(0,-x*side*9));
    tailor(fore,.80,.82,0,(x,y,z)=>.97+.08*sin(24*y+5*x));
    tailor(leg,woman?.89:.955,.955,0,(x,y,z)=>.92+.09*sin(15*y+12*x)-.07*cos(35*x));
    tailor(lower,woman?.86:.95,.925,0,(x,y,z)=>.93+.1*sin(32*y+11*x)-.08*cos(28*x));
    tailor(foot,woman?.74:.815,woman?.82:.92,0,(x,y,z)=>.97+.05*cos(21*z));
    if(variant===0||bag||articulate){
      leg.mesh(L,'Upper trousers');arm.mesh(A,'Sleeve');
      lower.mesh(K,'Trouser cuff');foot.mesh(F,'Canvas shoe');fore.mesh(E,'Hand');
    }else{
      // Bystanders only need rigid hanging sleeves and trouser legs. Bake these
      // into the existing limb meshes rather than issue three more draws a side.
      leg.join(lower,-THIGH);leg.join(foot,-THIGH-SHIN);arm.join(fore,-BICEPS);
      leg.mesh(L,'Trousers and shoes');arm.mesh(A,'Sleeve and hand');
    }
  }
  assembled.set(key,body);return bindHuman(body.clone(true));
}

const AXLE=.355,FRONT=-.654,REAR=.631,CRANK=.399,CRANK_Z=.041,CRANK_R=.157,GRIP_Y=1.142,GRIP_Z=-.444;
export function buildBicycle(T){
  const {Batch,assembled,enamel}=workshop(T);
  const bind=bike=>({bike,rims:['frontWheel','backWheel'].map(name=>bike.getObjectByName(name)),sodaCrate:bike.getObjectByName('sodaCrate')});
  if(assembled.has('Roadster'))return bind(assembled.get('Roadster').clone(true));
  const bike=new T.Group();bike.name='二八式 · 黑漆钢架单车';
  const black=0x1f2625,steel=0xb7bcba,frame=0x173a35,brass=0xc3a364,rubber=0x242323,trim=0xb19660,saddle=0x4c3323;
  const b=new Batch(),w=new Batch();
  // Wheel local XY. The hub, rim and 24 crossed spokes spin together about Z.
  w.hoop(rubber,0,0,0,.329,.026,null,40,8);
  w.hoop(steel,0,0,0,.301,.012,null,40,6);
  for(const s of [-1,1]){
    w.hoop(0xb2a67c,0,0,s*.020,.319,.004,null,36,4);
    w.rod(steel,[0,0,s*.024],[0,0,s*.034],.038,10);
    for(let j=0;j<12;j++){
      const a=TAU*(j+(s===1?.5:0))/12,d=a+((j%2)?1:-1)*.63;
      w.rod(0x9b9d93,[.028*cos(d),.028*sin(d),s*.03],[.3*cos(a),.3*sin(a),0],.0029,4);
    }
  }
  w.rod(steel,[0,0,-.074],[0,0,.074],.020,10);
  w.ball(0xa88348,.236,.063,0,.029,.014,.012,null,6);
  const front=joint(T,bike,'frontWheel',0,AXLE,FRONT);front.rotation.y=PI/2;w.mesh(front,'Tyre, rim and tensioned spokes',enamel);
  const rear=front.clone(true);rear.position.z=REAR;rear.name='backWheel';bike.add(rear);
  // Traditional lugged diamond frame, fork, stays and gold pinstriping.
  const seat=[0,.893,.176],bottom=[0,CRANK,CRANK_Z],head=[0,.927,-.455],crown=[0,.769,-.497];
  b.rod(frame,bottom,seat,.024,10);b.rod(frame,head,seat,.022,10);b.rod(frame,bottom,crown,.026,10);
  b.rod(frame,head,crown,.033,10);b.rod(steel,head,[0,1.086,-.415],.019,9);
  b.rod(steel,[0,1.071,-.418],[0,1.093,-.558],.019);
  b.rod(steel,[0,.825,.157],[0,.949,.193],.019,9);
  b.rod(steel,[0,.897,.176],[0,.921,.183],.029,10);
  b.rod(brass,[0,.865,-.471],[0,.898,-.462],.035,10);
  b.rod(0xa43423,[0,.848,-.475],[0,.874,-.468],.036,10);
  b.rod(frame,[-.059,.77,-.498],[.059,.77,-.498],.021);
  for(const s of [-1,1]){
    const x=s*.055;
    b.path(frame,[[x,AXLE,FRONT],[x,.426,-.602],[x,.769,-.497]],.016,7);
    b.rod(frame,[x,AXLE,REAR],[s*.023,.872,.169],.013);
    b.rod(frame,[x,AXLE,REAR],[s*.044,CRANK,CRANK_Z],.015);
    b.rod(trim,[s*.023,.913,-.395],[s*.023,.89,.109],.0029,4);
    b.rod(trim,[s*.027,.457,-.042],[s*.027,.72,-.427],.003,4);
    b.rod(brass,[s*.023,.902,-.177],[s*.023,.896,-.073],.005,5);
    // Bent chrome handlebars terminating exactly at the arm solve targets.
    b.path(steel,[[0,1.095,-.559],[s*.126,1.095,-.558],[s*.186,1.139,-.514],[s*.241,GRIP_Y,-.47],[s*.297,GRIP_Y,-.409]],.012,8);
    b.rod(saddle,[s*.214,GRIP_Y,-.49],[s*.303,GRIP_Y,-.397],.021,8);
    b.rod(steel,[s*.217,1.152,-.503],[s*.29,1.136,-.456],.007);
    b.path(black,[[s*.194,1.137,-.522],[s*.166,1.031,-.582],[s*.075,.969,-.567],[s*.015,.778,-.516]],.0045,4);
    // Full-length rolled steel mudguards in a contrasting light enamel.
    for(const [center,low,high] of [[FRONT,-1,1.52],[REAR,-1.02,1.47]]){
      const face=center===FRONT?-1:1;
      const path=[];
      for(let i=0;i<=14;i++){
        const a=low+(high-low)*i/14;
        path.push([s*.023,AXLE+.377*cos(a),center+face*.377*sin(a)]);
      }
      b.path(0x707e72,path,.019,5);
      b.rod(steel,[s*.045,AXLE,center],[s*.026,AXLE+.089,center+face*.365],.006,5);
    }
    b.rod(steel,[s*.052,AXLE,REAR],[s*.084,.784,.838],.009,6);
    b.rod(steel,[s*.052,AXLE,REAR],[s*.084,.784,.611],.009,6);
    b.path(frame,[[s*.05,.839,.216],[s*.094,.787,.387],[s*.094,.787,.913]],.012);
    b.rod(black,[s*.061,.896,.268],[s*.061,.949,.268],.014);
    b.rod(steel,[s*.068,.9,.267],[s*.068,.939,.267],.006);
  }
  // Pair of sprung saddle rails, rear parcel carrier and ruby rear reflector.
  b.revolve(saddle,[[.936,.096,.116,.19],[.961,.12,.138,.188],[.981,.115,.131,.191],[.991,.07,.087,.209]],14);
  b.ball(saddle,0,.97,.099,.063,.026,.096);
  for(let k=0;k<6;k++)b.rod(frame,[-.099,.787,.399+k*.101],[.099,.787,.399+k*.101],.01);
  for(const x of [-.036,.036])b.rod(steel,[x,.805,.451],[x,.805,.867],.006);
  b.box(black,0,.763,.921,.113,.063,.038);
  b.box(0xb32314,0,.766,.945,.094,.046,.014);
  b.ball(0xf45a26,0,.767,.953,.03,.015,.006);
  // Bell and lamp, wire basket with ochre hem and a canvas market bag.
  b.rod(steel,[-.15,1.097,-.546],[-.15,1.144,-.546],.014);
  b.ball(steel,-.15,1.155,-.546,.042,.025,.042);
  b.rod(black,[-.16,1.143,-.544],[-.2,1.147,-.49],.008);
  b.rod(steel,[0,.796,-.826],[0,.796,-.961],.053,12);
  b.rod(0xffe6a8,[0,.796,-.96],[0,.796,-.971],.047,12);
  b.box(0x634631,0,.848,-.745,.341,.021,.25);
  for(let j=0;j<=3;j++){
    const f=j/3,x=.17+.025*f,front=-.868-.026*f,back=-.62+.013*f,y=.854+.199*f;
    b.path(j===3?0xab8150:0x725438,[[-x,y,front],[x,y,front],[x,y,back],[-x,y,back],[-x,y,front]],j===3?.011:.006,5);
  }
  for(let j=-4;j<=4;j++)for(const side of [0,1])b.rod(0x826039,[j*.042,.851,side?-.62:-.87],[j*.048,1.056,side?-.608:-.892],.0055,5);
  for(const s of [-1,1])for(let i=0;i<5;i++)b.rod(0x856846,[s*.17,.851,-.661-i*.042],[s*.195,1.056,-.656-i*.049],.0055,5);
  b.ball(0xb29258,0,.914,-.743,.131,.071,.099,null,10);
  b.path(0xd7bd8b,[[-.085,.945,-.766],[-.062,1.019,-.737],[.052,1.019,-.728],[.074,.933,-.743]],.009);
  // Chain case and chainset live on the right-hand side of the frame.
  b.rod(steel,[-.102,CRANK,CRANK_Z],[.102,CRANK,CRANK_Z],.029);
  b.hoop(steel,.078,CRANK,CRANK_Z,.1,.01,[0,PI/2,0],26);
  b.hoop(steel,.078,AXLE,REAR,.055,.007,[0,PI/2,0],18);
  b.rod(black,[.078,CRANK-.098,CRANK_Z],[.078,AXLE-.054,REAR],.009);
  b.rod(black,[.078,CRANK+.098,CRANK_Z],[.078,AXLE+.054,REAR],.009);
  b.box(frame,.085,.456,.335,.026,.085,.613,[.15,0,0]);
  b.rod(brass,[.1,.482,.146],[.10,.428,.532],.004);
  // Rivets, rear mud flap, brass luggage clamp and two-tone frame decals.
  for(const s of [-1,1]){
    b.rod(0xb47f43,[s*.067,.851,.353],[s*.067,.809,.654],.008,5);
    b.rod(0xc1b89c,[s*.064,.817,.533],[s*.064,.804,.875],.007,5);
    b.rod(0x833b26,[s*.026,.60,-.25],[s*.026,.675,-.359],.011,6);
    b.rod(0xdbb36b,[s*.027,.611,-.266],[s*.027,.618,-.276],.013,6);
    b.rod(0xdbb36b,[s*.027,.657,-.333],[s*.027,.664,-.343],.013,6);
    for(const z of [-.65,.631])b.rod(0x8d9182,[s*.072,AXLE,z],[s*.08,AXLE,z],.019,6);
  }
  b.box(0x282a25,0,.333,1.006,.092,.142,.015,[-.10,0,0]);
  b.box(0xbfa771,0,.29,1.014,.075,.013,.01,[-.10,0,0]);
  b.grade((x,y,z)=>.91+.08*cos(24*y-16*z)+.07*sin(16*z+7*x));
  b.mesh(bike,'Steel roadster frame, rack and basket',enamel);
  // A separate parcel appears on the carrier only while the mission has it.
  const load=new Batch();
  for(const x of [-.057,.057])for(const z of [.595,.702,.809]){
    const tone=z===.702?0xaacf82:0x4b865b;
    load.revolve(tone,[[.82,.042,.042,z,x],[.839,.046,.046,z,x],[.987,.046,.046,z,x],[1.015,.021,.021,z,x],[1.072,.018,.018,z,x]],8);
    load.revolve(0xe3ca7a,[[.902,.048,.048,z,x],[.95,.048,.048,z,x]],8);
    load.revolve(0xad3822,[[1.067,.023,.023,z,x],[1.081,.023,.023,z,x]],8);
    load.rod(0xc2d9a9,[x-.031,.957,z-.032],[x-.031,.985,z-.032],.004,4);
  }
  load.box(0x977146,0,.821,.702,.244,.029,.335);
  for(const side of [-1,1]){
    load.path(0xc0965e,[[side*.113,.987,.54],[side*.126,.991,.697],[side*.113,.987,.865]],.009,6);
    for(let j=0;j<6;j++){
      const z=.545+j*.05;
      load.rod(0xc8a16a,[side*.108,.832,z],[side*.121,.99,z+.064],.0045,4);
      load.rod(0xc8a16a,[side*.108,.832,z+.064],[side*.121,.99,z],.0045,4);
    }
    for(let j=0;j<2;j++){
      const z=.541+j*.322;
      load.rod(0xd2b382,[side*.11,.84,z],[-side*.114,.989,z],.005,4);
      load.rod(0x836540,[side*.11,.976,z],[side*.11,.822,z],.008,4);
    }
  }
  for(const z of [.65,.76])load.path(0x66402c,[[-.09,.78,z],[-.13,.993,z],[.13,.993,z],[.09,.78,z]],.008,5);
  const cargo=load.mesh(bike,'sodaCrate',enamel);cargo.visible=false;

  const crank=joint(T,bike,'pedalAxle',0,CRANK,CRANK_Z),drive=new Batch();
  for(const s of [-1,1]){
    drive.rod(steel,[s*.091,0,0],[s*.091,s*CRANK_R,0],.014);
    drive.rod(steel,[s*.091,s*CRANK_R,0],[s*.17,s*CRANK_R,0],.011);
    joint(T,crank,'pedal'+s,s*.127,s*CRANK_R,0);
  }
  const pedalShape=new Batch();
  pedalShape.box(black,0,0,0,.11,.024,.083);
  for(const s of [-1,1])pedalShape.box(0xefaf38,s*.056,0,0,.007,.016,.06);
  const unit=pedalShape.mesh(bike,'Pedal mould',enamel);bike.remove(unit);
  const pair=new T.InstancedMesh(unit.geometry,enamel,2);pair.name='Level rubber pedals';
  const m=new T.Matrix4();
  pair.setMatrixAt(0,m.makeTranslation(-.127,CRANK-CRANK_R,CRANK_Z));
  pair.setMatrixAt(1,m.makeTranslation(.127,CRANK+CRANK_R,CRANK_Z));
  pair.boundingSphere=new T.Sphere(new T.Vector3(0,CRANK,CRANK_Z),.32);bike.add(pair);
  for(let i=0;i<5;i++)drive.rod(steel,[.078,0,0],[.078,.095*sin(i*TAU/5),.095*cos(i*TAU/5)],.009);
  drive.mesh(crank,'Crank arms',enamel);
  assembled.set('Roadster',bike);return bind(bike.clone(true));
}

const clamp=v=>Math.max(-1,Math.min(1,v));
function bend(root,mid,tilt,dy,dz,a,b,sign){
  const d=Math.max(.001,Math.hypot(dy,dz)),target=Math.atan2(-dz,-dy);
  root.rotation.x=target+sign*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d)))-tilt;
  mid.rotation.x=-sign*Math.acos(clamp((d*d-a*a-b*b)/(2*a*b)));
}
const driveCache=new WeakMap();
/* Call after the existing walking loop. Keep phase stationary when coasting.
   Two-bone sagittal solves keep the hands and soles on the grips and pedals. */
export function poseRider(body,limbs,bike,phase,ride){
  if(!ride){
    for(const {K,F,E} of limbs){K.rotation.x=0;F.rotation.x=0;E.rotation.x=0}
    return;
  }
  let drive=driveCache.get(bike);
  if(!drive){drive=[bike.getObjectByName('pedalAxle'),bike.getObjectByName('pedal-1'),bike.getObjectByName('pedal1'),bike.getObjectByName('Level rubber pedals')];driveCache.set(bike,drive)}
  drive[0].rotation.x=-phase;drive[1].rotation.x=phase;drive[2].rotation.x=phase;
  const pair=drive[3],array=pair.instanceMatrix.array;
  for(const side of [-1,1]){
    const offset=side<0?0:16;
    array[offset+13]=CRANK+side*CRANK_R*cos(phase);
    array[offset+14]=CRANK_Z-side*CRANK_R*sin(phase);
  }
  pair.instanceMatrix.needsUpdate=true;
  const tilt=-.29,hipY=1.04,hipZ=.177;
  body.rotation.y=0;body.rotation.z=0;
  body.position.set(0,hipY-HIP*cos(tilt),hipZ-HIP*sin(tilt));body.rotation.x=tilt;
  for(const {L,A,side,K,E,F} of limbs){
    L.rotation.z=0;A.rotation.z=0;
    const py=CRANK+side*CRANK_R*cos(phase)+.127, pz=CRANK_Z-side*CRANK_R*sin(phase)+.067;
    bend(L,K,tilt,py-hipY,pz-hipZ,THIGH,SHIN,1);
    F.rotation.x=-tilt-L.rotation.x-K.rotation.x;
    const shoulderY=hipY+(SHOULDER-HIP)*cos(tilt),shoulderZ=hipZ+(SHOULDER-HIP)*sin(tilt);
    bend(A,E,tilt,GRIP_Y-shoulderY,GRIP_Z-shoulderZ,BICEPS,FOREARM,-1);
  }
}


/* Stance / contact / swing. The planted leg stays almost straight; only the
   recovering heel tucks beneath the shorts. Angles are local to the rig. */
export function poseStride(body,limbs,phase,moving,run=false){
  const p=phase,gate=moving?1:0,tempo=run?1.19:1;
  body.rotation.x=moving?(run?-.092:-.036):-.008;
  body.rotation.z=moving?-.018*sin(p):.004*sin(p*.55);
  body.rotation.y=moving?.05*cos(p):0;
  body.position.y=moving?.002+.026*(1+cos(2*p))*.5:.0015*(1+sin(.87*p));
  body.position.z=moving?(run?.083:.032):.007;
  let ground=1;
  for(const {L,A,K,F,E,side} of limbs){
    const a=p+(side>0?PI:0),s=sin(a),c=cos(a),recovery=Math.max(0,-s);
    L.rotation.x=moving?tempo*(.411*c+.396*recovery)+.056:.029;
    L.rotation.z=side*.013;
    K.rotation.x=moving?-(.075+.08*Math.max(0,s)+tempo*recovery*(.91-.277*c)):-.055;
    F.rotation.x=moving?-(L.rotation.x+K.rotation.x+body.rotation.x)*.8+.18*c-.36*recovery:-.011;
    A.rotation.x=moving?-.36*tempo*c-(run?.33:.145):-.107+side*.014*sin(p*.7);
    A.rotation.z=side*(.051+.023*gate*Math.abs(s));
    E.rotation.x=moving?(run?.96:.35)+.15*Math.max(0,-c):.186;
    const t=body.rotation.x,th=t+L.rotation.x,sh=th+K.rotation.x,shoe=sh+F.rotation.x;
    const heel=HIP*cos(t)-THIGH*cos(th)-SHIN*cos(sh)-.114*cos(shoe)+.044*sin(shoe)-.132*Math.abs(sin(shoe));
    ground=Math.min(ground,heel+side*.113*body.rotation.z);
  }
  // Keep the supporting sole on the paving, not above it at heel strike.
  if(moving)body.position.y=Math.max(-.11,Math.min(.04,.003-ground));
}

// Era-appropriate quilted cotton outerwear. Shares the same moving shoulder
// and elbow joints as the summer figure, leaving the hands and carried items free.
export function attachWinterCoat(T, body, limbs, palette=0){
  const {Batch,shade,assembled}=workshop(T);
  const colors=[[0x4b5350,0x786a59],[0x424f60,0x9b6155],[0x63564a,0xb5a491],[0x615955,0x828883],[0x555b42,0xa08d68]];
  const [textile,scarf]=colors[palette%colors.length],dark=shade(textile,.69),edge=shade(textile,1.17);
  const key='winter-coat-'+palette%colors.length;
  if(!assembled.has(key)){
    const torso=new Batch();
    torso.revolve(textile,[[.83,.209,.142],[.856,.222,.154],[.977,.228,.168],[1.094,.215,.169],
      [1.205,.233,.172],[1.29,.239,.168],[1.36,.245,.153],[1.404,.196,.123],[1.448,.103,.088]],18);
    torso.revolve(dark,[[.838,.21,.143],[.870,.225,.156]],18);
    torso.revolve(scarf,[[1.414,.109,.091],[1.447,.105,.089],[1.480,.086,.076]],15);
    torso.patch(scarf,[[-.054,1.45,-.097],[.035,1.394,-.147],[.043,1.171,-.179],[-.015,1.157,-.182],[-.016,1.364,-.165]],-1,1.08);
    torso.path(dark,[[.034,1.395,-.145],[.017,1.29,-.174],[.008,1.08,-.176],[.008,.87,-.161]],.006,5);
    for(const side of [-1,1]){
      for(let k=0;k<4;k++){
        const y=.957+k*.092;
        for(const z of [-1,1])torso.path(dark,[[side*.051,y,z*.166],[side*.124,y+.009,z*.151],[side*.189,y+.033,z*.102]],.0045,5);
      }
      torso.path(edge,[[side*.09,1.10,-.163],[side*.169,1.052,-.124]],.008,5);
      torso.path(dark,[[side*.091,1.085,-.164],[side*.167,1.039,-.131]],.005,5);
    }
    for(const h of [.94,1.043,1.145,1.25])torso.ball(0x847a64,.032,h,-.175,.010,.010,.005,null,7);
    const upper=new Batch(),sleeve=new Batch();
    upper.revolve(textile,[[-.34,.073,.072],[-.28,.082,.085],[-.17,.092,.095],[-.054,.098,.104],
      [.023,.083,.082],[.059,.045,.052]],12);
    sleeve.revolve(textile,[[-.258,.046,.056,-.014],[-.235,.053,.064,-.01],
      [-.139,.059,.067],[-.056,.068,.067],[.026,.074,.074]],12);
    sleeve.revolve(dark,[[-.264,.045,.056,-.014],[-.238,.056,.065,-.012]],12);
    const models=[torso,upper,sleeve].map((part,i)=>{const root=new T.Group();const mesh=part.mesh(root,['Padded cotton coat','Quilted upper sleeve','Winter cuff'][i]);mesh.castShadow=false;return mesh;});
    assembled.set(key,models);
  }
  const [torso,arm,cuff]=assembled.get(key), parts=[torso.clone()];
  body.add(parts[0]);
  const summer=[];
  for(const {A,E} of limbs){
    const upper=arm.clone(),lower=cuff.clone();
    if(A&&E){
      const old=A.children.find(x=>x.name==='Sleeve');
      if(old)summer.push(old);
      A.add(upper);E.add(lower);parts.push(upper,lower);
    }
  }
  let active;
  const set=flag=>{if(flag===active)return;active=flag;for(const p of parts)p.visible=flag;for(const p of summer)p.visible=!flag;};
  set(false);
  return set;
}
