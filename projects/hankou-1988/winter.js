// Lightweight winter particles and localized deposits; no full-screen post processing.
export function makeSnow(T, scene, limited) {
  const n=limited?640:1160, p=new Float32Array(n*3), a=new Float32Array(n), phase=new Float32Array(n);
  let seed=198812; const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const width=42,bottom=-2.5,top=17.5;
  for(let i=0;i<n;i++){
    p[3*i]=(r()-.5)*width; p[3*i+1]=bottom+r()*(top-bottom);p[3*i+2]=(r()-.5)*width;
    a[i]=.70+r()*1.23;phase[i]=r()*6.28;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aSize',new T.BufferAttribute(a,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:0},pixel:{value:1}},
    vertexShader:`attribute float aSize; uniform float pixel; varying float vFade;
      void main(){vec4 v=modelViewMatrix*vec4(position,1.0);float d=-v.z;vFade=smoothstep(0.9,2.5,d)*(1.0-smoothstep(12.0,31.0,d));gl_PointSize=clamp(aSize*46.0/max(d,1.0),1.0,7.0)*pixel;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float alpha; varying float vFade;
      void main(){float f=1.0-smoothstep(.12,.5,distance(gl_PointCoord,vec2(.5)));if(f<.025)discard;gl_FragColor=vec4(.91,.95,.97,f*vFade*alpha);}`});
  const points=new T.Points(g,m);points.name='江雪 · 风雪';points.frustumCulled=false;points.visible=false;scene.add(points);
  const wrap=v=>((v+width/2)%width+width)%width-width/2;
  let lastX=0,lastZ=0,started=false;
  return {points,update(dt,t,focus,alpha,pixel=1) {
    points.visible=alpha>.018;if(!points.visible){started=false;return;}
    const dx=started?focus.x-lastX:0,dz=started?focus.z-lastZ:0;
    started=true;lastX=focus.x;lastZ=focus.z;points.position.set(focus.x,0,focus.z);
    m.uniforms.alpha.value=alpha*.88;m.uniforms.pixel.value=Math.min(pixel,1.6);
    for(let i=0;i<n;i++){const j=3*i;
      p[j]=wrap(p[j]-dx+(1.03+.49*Math.sin(t*1.25+phase[i]))*dt);
      p[j+2]=wrap(p[j+2]-dz+.44*Math.cos(t+phase[i])*dt);
      p[j+1]-=(.80+a[i]*.49)*dt;if(p[j+1]<bottom)p[j+1]+=top-bottom;
    }
    g.attributes.position.needsUpdate=true;
  }};
}

export function makeSnowBanks(T, scene, strips) {
  const data=[];let seed=1988;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(const [x,z,w,d,y=.023,spacing=1.2] of strips) {
    const n=Math.ceil(w*d/(spacing*spacing));
    for(let i=0;i<n;i++){
      const cx=x+(r()-.5)*Math.max(.05,w-.68),cz=z+(r()-.5)*Math.max(.05,d-.38);
      const rx=Math.min(.34,w*.2)*(.34+.66*r()),rz=Math.min(.23,d*.2)*(.3+.7*r());
      const ring=Array.from({length:7},(_,j)=>{const a=j*Math.PI*2/7,k=.61+.39*r();return [cx+rx*k*Math.cos(a),y,cz+rz*k*Math.sin(a)];});
      for(let j=0;j<7;j++)data.push(cx,y+.016,cz,...ring[(j+1)%7],...ring[j]);
    }
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(data,3));geom.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:0xc9d2d1,transparent:true,depthWrite:false,opacity:0,roughness:1,side:T.DoubleSide});
  const mesh=new T.Mesh(geom,mat);mesh.name='江雪 · 积雪';mesh.visible=false;scene.add(mesh);
  return {setAmount(v){mesh.visible=v>.025;mat.opacity=v*.97;}};
}

// A short trail of real impressions on the ground, omitted when the player rides.
// One small texture and one instanced draw, regardless of the trail length.
export function makeSnowTracks(T,scene){
  const cn=document.createElement('canvas');cn.width=32;cn.height=64;
  const c=cn.getContext('2d'),g=c.createRadialGradient(16,18,2,16,18,17);
  g.addColorStop(0,'rgba(58,77,91,.59)');g.addColorStop(1,'rgba(69,90,104,0)');
  c.fillStyle=g;c.beginPath();c.ellipse(16,22,9,17,0,0,Math.PI*2);c.fill();
  c.fillStyle='rgba(72,91,106,.32)';c.beginPath();c.ellipse(16,47,6,10,0,0,Math.PI*2);c.fill();
  c.fillStyle='rgba(62,85,101,.26)';
  for(let i=0;i<5;i++)c.fillRect(9,12+i*5,14,1.2);
  const tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;
  const shape=new T.PlaneGeometry(.25,.42);shape.rotateX(-Math.PI/2);
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,opacity:0});
  const cap=56,mesh=new T.InstancedMesh(shape,mat,cap),o=new T.Object3D();
  mesh.name='江雪 · 行人脚印';mesh.renderOrder=4;mesh.frustumCulled=false;mesh.count=0;
  scene.add(mesh);
  let lastX,lastZ,trav=0,index=0,count=0,side=1;
  const reset=()=>{mesh.count=0;lastX=undefined;lastZ=undefined;trav=0;index=0;count=0;};
  function update(player,heading,snow){
    mesh.visible=snow>.65;
    if(!mesh.visible){if(count)reset();else lastX=undefined;return;}
    mat.opacity=snow*.69;
    const {x,z,ride}=player, distance=Math.hypot(x-(lastX??x),z-(lastZ??z));
    if(distance>3)reset();
    else if(!ride&&distance>.001){
      trav+=distance;
      if(trav>.51){
        side=-side;trav%=.51;
        const lateral=side*.112;
        o.position.set(x+Math.cos(heading)*lateral-Math.sin(heading)*.10,.070,z+Math.sin(heading)*lateral+Math.cos(heading)*.10);
        o.rotation.y=-heading+side*.11;o.updateMatrix();mesh.setMatrixAt(index,o.matrix);
        mesh.instanceMatrix.needsUpdate=true;index=(index+1)%cap;mesh.count=count=Math.min(cap,count+1);
      }
    }else if(ride)trav=0;
    lastX=x;lastZ=z;
  }
  return {update,mesh};
}
