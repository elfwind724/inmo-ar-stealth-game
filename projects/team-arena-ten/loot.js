// Fictional tournament inventory tokens, not physical items or pickups.
export function createLoot(THREE, scene, kits=[]){
  const layer=new THREE.Group();layer.name='Paint cabinet vouchers';scene.add(layer);
  const card=new THREE.BoxGeometry(.42,.25,.045), badge=new THREE.CircleGeometry(.07,16);
  const ringG=new THREE.RingGeometry(.25,.29,24), dark=new THREE.MeshBasicMaterial({color:0x122536});
  const mats=new Map(kits.map(k=>[k.id,new THREE.MeshBasicMaterial({color:k.paint??0xd6ff61,side:THREE.DoubleSide})]));
  let objects=new Map();
  function create(d){
    const group=new THREE.Group(), token=new THREE.Group(), m=mats.get(d.kit)||dark;
    layer.add(group);group.position.set(d.x,.015,d.z);group.add(token);
    const board=new THREE.Mesh(card,dark);token.add(board);
    const dot=new THREE.Mesh(badge,m);dot.position.z=.025;token.add(dot);
    const back=new THREE.Mesh(badge,m);back.rotation.y=Math.PI;back.position.z=-.025;token.add(back);
    const floor=new THREE.Mesh(ringG,m);floor.rotation.x=-Math.PI/2;group.add(floor);
    return {group,token,floor};
  }
  function reset(){layer.clear();objects.clear();}
  function update(s,reduced=false){
    const list=s.drops||[], alive=new Set(list.map(x=>x.id));
    for(const [id,obj] of objects)if(!alive.has(id)){layer.remove(obj.group);objects.delete(id);}
    for(const d of list){
      let o=objects.get(d.id);if(!o){o=create(d);objects.set(d.id,o);}
      o.token.position.y=.41+(reduced?0:.08*Math.sin(s.time*3+Number(d.id)||0));
      o.token.rotation.y=reduced?.3:s.time*1.5;
      o.floor.scale.setScalar(d.id===s.pickup?.id?1.24:1);
    }
  }
  return {reset,update,destroy(){reset();scene.remove(layer);card.dispose();badge.dispose();ringG.dispose();dark.dispose();for(const m of mats.values())m.dispose();}};
}
