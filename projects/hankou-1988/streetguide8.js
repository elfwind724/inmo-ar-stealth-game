// Coarse walkable routing for the small neighbourhood, not an automatic walking controller.
export function createStreetGuide8(blocked,{minX=-94,maxX=70,minZ=-84,maxZ=84,step=2,solids=null}={}){
 const nx=1+Math.floor((maxX-minX)/step),nz=1+Math.floor((maxZ-minZ)/step),n=nx*nz;
 const index=(x,z)=>x+z*nx,world=i=>({x:minX+i%nx*step,z:minZ+Math.floor(i/nx)*step});
 const near=(x,z)=>({x:Math.max(0,Math.min(nx-1,Math.round((x-minX)/step))),z:Math.max(0,Math.min(nz-1,Math.round((z-minZ)/step)))});
 const free=new Uint8Array(n);for(let i=0;i<n;i++){const p=world(i);free[i]=Number(!blocked(p.x,p.z,.67));}
 function connect(a,b){
   const dx=b.x-a.x,dz=b.z-a.z,pad=.68;
   if(solids){
     for(const o of solids){
       const l=o.x-o.w/2-pad,r=o.x+o.w/2+pad,t=o.z-o.d/2-pad,f=o.z+o.d/2+pad;
       if(Math.max(a.x,b.x)<l||Math.min(a.x,b.x)>r||Math.max(a.z,b.z)<t||Math.min(a.z,b.z)>f)continue;
       let lo=0,hi=1;
       for(const [p,d,min,max] of [[a.x,dx,l,r],[a.z,dz,t,f]]){
         if(Math.abs(d)<1e-9){if(p<min||p>max){lo=1;hi=0;break;}continue;}
         const aa=(min-p)/d,bb=(max-p)/d;
         lo=Math.max(lo,Math.min(aa,bb));hi=Math.min(hi,Math.max(aa,bb));if(lo>hi)break;
       }
       if(lo<=hi)return false;
     }
     return true;
   }
   const d=Math.hypot(dx,dz),k=Math.max(1,Math.ceil(d/.10));
   for(let i=1;i<=k;i++){const t=i/k;if(blocked(a.x+dx*t,a.z+dz*t,pad))return false;}
   return true;
 }
 function snap(p){
   const q=near(p.x,p.z);let best=-1,cost=Infinity;
   for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
     const x=q.x+dx,z=q.z+dz;if(x<0||x>=nx||z<0||z>=nz)continue;
     const i=index(x,z),w=world(i),d=Math.hypot(p.x-w.x,p.z-w.z);
     if(d<cost&&free[i]&&connect(p,w)){best=i;cost=d;}
   }
   return best;
 }
 const edge=new Int8Array(n*4);
 const offsets=[[1,0],[-1,0],[0,1],[0,-1]];
 const setMemo=(from,to,path)=>{memo={fx:from.x,fz:from.z,tx:to.x,tz:to.z,path};return path;};
 let memo=null;
 function make(from,to){
   if(memo&&memo.tx===to.x&&memo.tz===to.z&&Math.hypot(memo.fx-from.x,memo.fz-from.z)<4)return memo.path;
   const a=snap(from),b=snap(to);if(a<0||b<0)return setMemo(from,to,[]);
   const prev=new Int32Array(n);prev.fill(-2);prev[a]=-1;
   const queue=new Int32Array(n);queue[0]=a;let hi=1;
   for(let lo=0;lo<hi;lo++){
     const i=queue[lo];if(i===b)break;
     const u=i%nx, v=Math.floor(i/nx);
     for(let direction=0;direction<4;direction++){
       const [dx,dz]=offsets[direction],x=u+dx,z=v+dz;
       if(x<0||x>=nx||z<0||z>=nz)continue;
       const j=index(x,z);if(prev[j]!==-2||!free[j])continue;
       const at=i*4+direction;if(edge[at]===0)edge[at]=edge[j*4+(direction^1)]=connect(world(i),world(j))?1:-1;
       if(edge[at]<0)continue;
       prev[j]=i;queue[hi++]=j;
     }
   }
   if(prev[b]===-2)return setMemo(from,to,[]);
   const all=[to];for(let i=b;i!==-1;i=prev[i])all.push(world(i));all.push(from);all.reverse();
   const path=[all[0]];let at=0;
   while(at<all.length-1){
     let best=at+1;for(let look=at+2;look<Math.min(all.length,at+16);look++)if(connect(all[at],all[look]))best=look;
     at=best;path.push(all[at]);
   }
   return setMemo(from,to,path);
 }
 return make;
}
export function makeActivitySigns8(T,scene,entries,blocked){
 const root=new T.Group();root.name='街坊活动 · 挂牌';scene.add(root);
 const board=new T.PlaneGeometry(.89,1.11),postGeo=new T.BoxGeometry(.07,1.48,.065);
 const postMat=new T.MeshLambertMaterial({color:0x694f32});
 for(const {spot,kind,sign,signOffset} of entries){
   if(!sign)continue;
   let pos=null;
   for(const [dx,dz] of [...(signOffset?[[signOffset.x,signOffset.z]]:[]),[.76,.68],[-.77,.59],[.7,-.7],[-.55,-.76]]){
     if(!blocked(spot.x+dx,spot.z+dz,.14)){pos=[spot.x+dx,spot.z+dz];break;}
   }
   if(!pos)continue;
   const pair=new T.Group();pair.position.set(pos[0],0,pos[1]);root.add(pair);
   const pole=new T.Mesh(postGeo,postMat);pole.position.y=.73;pair.add(pole);
   const c=document.createElement('canvas');c.width=144;c.height=184;const g=c.getContext('2d');
   const tint=kind==='ride'?'#18483b':kind==='work'?'#3b4b68':'#8b3428';
   g.fillStyle='#f4dfad';g.fillRect(0,0,144,184);
   g.fillStyle=tint;g.fillRect(5,5,134,144);
   g.strokeStyle='#ead4a0';g.strokeRect(10,10,124,134);
   g.font='bold 70px "Noto Serif CJK SC","Songti SC",serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fae5bb';g.fillText(sign,72,81,106);
   g.font='bold 20px "Noto Serif CJK SC",sans-serif';g.fillStyle=tint;g.fillText('街坊活动',72,168,130);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(board,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}));
   m.position.y=1.43;m.rotation.y=.47;pair.add(m);
 }
 return root;
}
