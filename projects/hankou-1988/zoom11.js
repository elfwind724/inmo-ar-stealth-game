// Street camera input only. No changes to the avatar, save data, or special cameras.
// Register before the canvas look handlers; both should consult allowsLook(pointerId).
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));

export function installStreetZoom({canvas,controls,enabled,firstPerson=()=>false}){
 const touches=new Map();
 const doc=canvas.ownerDocument,win=doc?.defaultView;
 const listeners=[];
 let scale=1,fov=74,span=0,baseScale=1,baseFov=74,disposed=false;
 const active=()=>!disposed&&!doc?.hidden&&enabled();
 const allowsLook=id=>active()&&id!==controls.joyID&&
   (touches.size===0||(touches.size===1&&touches.has(id)));

 // Store both preferences independently: switching view never moves the player or
 // carries a narrow first-person field of view into the chase camera.
 function adjust(delta,fromScale=scale,fromFov=fov){
   if(firstPerson())fov=clamp(fromFov+delta*28,54,86);
   else scale=clamp(fromScale*Math.exp(delta),.48,1.85);
 }
 function wheel(e){
   if(!active()||controls.joyID!=null||touches.size>1||e.altKey||e.metaKey||
      !Number.isFinite(e.deltaY)||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   e.preventDefault();
   // Mouse wheels may report lines or pages. Trackpad pinch often arrives as
   // Ctrl + a small pixel delta; use its magnitude rather than counting events.
   const unit=e.deltaMode===1?32:e.deltaMode===2?160:1;
   adjust(clamp(e.deltaY*unit*(e.ctrlKey ? .008 : .00165),-.32,.32));
 }
 function distance(){
   const [a,b]=touches.values();
   return Math.max(24,Math.hypot(a.x-b.x,a.y-b.y));
 }
 // Keep a fixed anchor for the gesture. Incremental clamping would turn a
 // two-finger pan at the zoom limit into a spurious zoom after the second event.
 function anchor(){
   span=distance();baseScale=scale;baseFov=fov;
 }
 function down(e){
   if(!active()){cancel();return;}
   if(e.pointerType!=='touch'||e.button>0||e.pointerId===controls.joyID||
      (controls.lookID!=null&&!touches.has(controls.lookID))||
      !Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;
   touches.set(e.pointerId,{id:e.pointerId,x:e.clientX,y:e.clientY});
   if(touches.size<2)return; // first finger still belongs to normal drag-look
   controls.lookID=null;
   e.preventDefault();
   canvas.setPointerCapture?.(e.pointerId);
   anchor();
 }
 function move(e){
   const point=touches.get(e.pointerId);
   if(!point)return;
   if(!active()){cancel();return;}
   if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;
   point.x=e.clientX;point.y=e.clientY;
   if(touches.size<2)return;
   e.preventDefault();
   if(controls.joyID!=null){anchor();return;}
   adjust(Math.log(span/distance()),baseScale,baseFov);
 }
 function end(e){
   if(!touches.delete(e.pointerId))return; // up + lostpointercapture is normal
   if(controls.lookID===e.pointerId)controls.lookID=null;
   if(!active()){cancel();return;}
   if(touches.size>=2){anchor();return;} // replace a lifted finger without zooming
   span=0;
   if(!touches.size)return;
   // Either finger can be the one left behind. Rebase both axes on its *last*
   // pinch coordinates, not where the first finger initially touched the glass.
   const [point]=touches.values();
   controls.lastLook=point.x;
   controls.lastLookY=point.y;
   controls.lookID=point.id;
 }
 function cancel(){
   const ids=[...touches.keys()];
   touches.clear();span=0;
   controls.lookID=null;
   for(const id of ids)if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
 }
 function listen(node,name,fn){
   if(!node)return;
   node.addEventListener(name,fn,{capture:true,passive:false});
   listeners.push(()=>node.removeEventListener(name,fn,true));
 }
 listen(canvas,'wheel',wheel);
 listen(canvas,'pointerdown',down);
 listen(canvas,'pointermove',move);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,end);
 listen(win,'blur',cancel);
 listen(doc,'visibilitychange',()=>{if(doc.hidden)cancel();});
 return {
   get scale(){return scale;},get fov(){return fov;},get pinching(){return touches.size>=2;},
   allowsLook,cancel,reset(){cancel();scale=1;fov=74;},
   destroy(){if(disposed)return;disposed=true;for(const off of listeners)off();cancel();}
 };
}
