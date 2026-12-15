// 1957 double-deck bridge. Scenic compression; not a traversable crossing.
import {dressSurface} from './surface-finish.js';
export function buildWuhanBridge(T, scene, from, to, waterY, snowSurface, pierXs) {
  const root=new T.Group(); root.name='武汉长江大桥（远景）'; scene.add(root);
  const dx=to[0]-from[0], dz=to[1]-from[1], l=Math.hypot(dx,dz);
  root.position.set((from[0]+to[0])/2,waterY,(from[1]+to[1])/2);
  root.rotation.y=-Math.atan2(dz,dx);
  const mat={
    steel:new T.MeshStandardMaterial({color:0x3f5351,roughness:.84}),
    pier:new T.MeshStandardMaterial({color:0x78776d,roughness:.94}),
    band:new T.MeshStandardMaterial({color:0x898479,roughness:.94}),
    deck:new T.MeshStandardMaterial({color:0x656964,roughness:.95}),
    rail:new T.MeshStandardMaterial({color:0x495959,roughness:.8}),
    roof:new T.MeshStandardMaterial({color:0x434944,roughness:.91}),
  };
  if(snowSurface)for(const k of ['deck','pier','band','roof','steel'])dressSurface(mat[k],snowSurface,'structure');
  const o=new T.Object3D(), batches={};
  const box=(m,x,y,z,a,b,c,rot=0)=>{o.position.set(x,y,z);o.scale.set(a,b,c);o.rotation.set(0,0,rot);o.updateMatrix();(batches[m]??=[]).push(o.matrix.clone());};
  const bar=(m,x,y,nx,ny,z,w)=>box(m,(x+nx)/2,(y+ny)/2,z,Math.hypot(nx-x,ny-y),w,w,Math.atan2(ny-y,nx-x));
  // Convert each world-space pier station to distance along the oblique truss.
  // In the game-scale crossing two spans are wider to admit the full ferry beam.
  const stations=pierXs?.map(x=>l*((x-from[0])/dx-.5))??Array.from({length:10},(_,i)=>l*(i/9-.5));
  const low=9.9, high=16.2, width=13.2;
  box('deck',0,high,0,l+6,.92,width+.9);
  box('deck',0,low,0,l+2,.70,width-.35);
  for(const z of [-6.45,6.45]){
    for(const y of [low+.45,high-.42])box('steel',0,y,z,l,.42,.42);
    box('rail',0,high+.92,z+.44*Math.sign(z),l,.09,.11);
    for(let i=0;i<=72;i++)box('rail',-l/2+l*i/72,high+.68,z+.44*Math.sign(z),.11,.63,.11);
    // End each panel group over its supporting pier; keep the diagonal pitch
    // consistent even when the span widths differ.
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],span=stations[i]-a,panels=Math.max(1,Math.round(36*span/l));
      for(let j=0;j<panels;j++){
        const x=a+span*j/panels,n=a+span*(j+1)/panels;
        bar('steel',x,low+.55,x,high-.45,z,.25);
        bar('steel',x,low+.55,n,high-.45,z,.29);
        bar('steel',x,high-.45,n,low+.55,z,.24);
      }
    }
  }
  for(const x of stations){
    box('pier',x,3.85,0,3.9,12,9.45);
    for(let j=0;j<12;j++){
      let y=.85+j*.59;
      for(const sign of [-1,1]){
        box('deck',x+sign*1.952,y,0,.011,.027,9.42);
        box('deck',x,y,sign*4.726,3.87,.027,.012);
      }
    }
    for(const sign of [-1,1])box('steel',x+sign*.54,-.68,sign*4.75,4.75,.45,.16);
    box('band',x,8.0,0,4.55,1.04,10.58);
    box('band',x,.55,0,4.42,1.2,10.0);
  }
  for(const x of [-l/2,l/2])for(const z of [-9,9]){
    box('pier',x,13.8,z,4.3,24.4,4.45);
    box('band',x,24.5,z,4.7,.42,4.85);
    box('roof',x,26.1,z,5.7,.64,5.8);
    box('roof',x,26.58,z,4.5,.48,4.54);
    box('roof',x,26.97,z,2.75,.3,2.84);
    for(const zs of [-1,1])box('steel',x,21.8,z+2.24*zs,1.05,2.25,.07);
  }
  const geom=new T.BoxGeometry(1,1,1);
  for (const [key,rows] of Object.entries(batches)) {
    const mesh=new T.InstancedMesh(geom,mat[key],rows.length);
    rows.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix)); mesh.computeBoundingSphere(); root.add(mesh);
  }
  return root;
}
