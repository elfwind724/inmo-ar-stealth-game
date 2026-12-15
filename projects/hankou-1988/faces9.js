// Small expressions for the original articulated figures. The face in figures.js
// is a set of flat inlaid contours. Animate those contours, not the skin behind
// them, so the rig still draws in one call. Never change the cached figure mesh.
const moods = {
  // corners of mouth, eyebrow lift, inward brow tilt, eye aperture, open mouth
  calm:     [ .10, .06, .00,1.00,.02],
  smile:    [ .84, .25,-.10, .77,.09],
  laugh:    [1.00, .46,-.15, .42,.88],
  call:     [ .28, .66,-.08,1.17,.65],
  concern:  [-.28, .19, .59, .93,.04],
  surprise: [-.12,1.00, .12,1.36,.92],
  grit:     [ .05,-.16,-.68, .70,.09],
  flinch:   [-.48, .28, .44, .17,.72]
};
export function createFace9(head){
  const mesh=head?.getObjectByName?.('Profile, hair, lids and eyes');
  if(!mesh)return null;
  const original=mesh.geometry, {position:p,normal:n,color:c}=original.attributes;
  if(!p||!n||!c)return null;
  const eyes=[],lips=[];
  // Only patch() contours have this exact front normal. Detect the top of the
  // brow per face, as the elders in the street have different eye heights.
  let browTop=0;
  for(let i=0;i<p.count;i++){
    if(n.getZ(i)!==-1||n.getX(i)!==0||n.getY(i)!==0)continue;
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(z>-.105)continue;
    const u=Math.abs(x);
    if(y>.103&&y<.17&&u>.015&&u<.076){
      browTop=Math.max(browTop,y);eyes.push({i,x,y,z,u});
    }else if(y>.054&&y<.077&&u<.034&&c.getX(i)>2.8*c.getY(i)){
      lips.push({i,x,y,z,u});
    }
  }
  if(eyes.length<30||lips.length<7)return null;
  const eyeY=browTop-.031,lipY=lips.reduce((s,v)=>s+v.y,0)/lips.length;
  // One small vertex buffer per *speaking* person, lazy and reusable. Cloning
  // here prevents one actor's smile being inherited by a duplicate downstreet.
  const local=original.clone(),pos=local.attributes.position;
  mesh.geometry=local;
  let active=false;
  function reset(){
    if(!active)return;
    for(const part of [eyes,lips])for(const v of part)pos.setXYZ(v.i,v.x,v.y,v.z);
    pos.needsUpdate=true;active=false;
  }
  function pose(mood,seconds=0,weight=1,talking=true,reduced=false){
    if(weight<=0){reset();return;}
    const [curl,lift,tilt,wide,open]=moods[mood]||moods.calm;
    const beat=reduced?.45:.5+.30*Math.sin(seconds*24)+.20*Math.sin(seconds*14);
    const blink=reduced?0:Math.max(0,1-Math.abs((seconds+.32)%2.67-1.86)/.096);
    const aperture=wide*(1-.93*blink);
    const jaw=talking ? open*.48+.8*beat : open;
    for(const {i,x,y,z,u} of eyes){
      const q=(u-.043)/.024;
      const dy=y-eyeY>.015
        ? .010*lift-.009*tilt*q
        : (y-eyeY)*(aperture-1)+.005*(1-aperture)*(1-q*q);
      pos.setY(i,y+dy*weight);
    }
    for(const {i,x,y,z,u} of lips){
      const edge=u/.032,center=1-edge*edge;
      const dy=edge*edge*curl*.009 + center*((y-lipY)*1.84*jaw-.003*jaw);
      pos.setXYZ(i,x*(1+weight*(curl*.12-.09*jaw)),y+dy*weight,z);
    }
    pos.needsUpdate=true;active=true;
  }
  function dispose(){mesh.geometry=original;local.dispose();}
  return {pose,reset,dispose};
}
