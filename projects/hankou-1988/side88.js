export const SIDE_SPOTS=[
 {id:'noodles',name:'帮早点摊拌面',x:-46.9,z:10.8},
 {id:'bottles',name:'周姨收空汽水瓶',x:-37,z:7},
 {id:'emptyBottle',name:'修理铺的空汽水瓶',x:-5.7,z:-38.5}
];
const TOPPINGS={sesame:'芝麻酱',radish:'萝卜丁',scallion:'葱花',vinegar:'醋',chili:'辣椒'};
const ORDERS=[
 {guest:'蔡婆婆',line:'芝麻酱、萝卜丁，莫放葱。',keys:['sesame','radish']},
 {guest:'赶车的栓子',line:'芝麻酱、葱花，再点两滴醋。',keys:['sesame','scallion','vinegar']},
 {guest:'周姨',line:'芝麻酱、萝卜丁，搞点辣，莫的醋。',keys:['sesame','radish','chili']},
 {guest:'来带一碗的刘师傅',line:'要芝麻酱、萝卜丁和葱花。',keys:['sesame','radish','scallion']},
 {guest:'刚下车的小赵',line:'芝麻酱、辣椒、醋。葱就算了。',keys:['sesame','chili','vinegar']}
];
export const scoreOrder=(expected,selected)=>expected.length===selected.size&&expected.every(x=>selected.has(x));
export function makeSide88({complete,open,close}){
 const screen=document.querySelector('#noodle88'),$=s=>screen.querySelector(s);
 let round=0,answered=0,points=0,needsNext=false,selected=new Set(),origin=null;
 const belt=$('.toppings88');
 for(const [id,label] of Object.entries(TOPPINGS)){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.topping=id;b.setAttribute('aria-pressed','false');belt.append(b);
  b.onclick=()=>{if(needsNext||answered>=3)return;selected.has(id)?selected.delete(id):selected.add(id);draw();};
 }
 const order=()=>ORDERS[(round+answered)%ORDERS.length];
 function draw(){
   const done=answered>=3;const item=order();
   $('.noodleRound88').textContent=done?'收摊结账':'第 '+(answered+1)+' / 3 碗';
   $('.noodleGuest88').textContent=done?'拌面成绩':item.guest;
   $('.noodleWords88').textContent=done?('做对 '+points+' / 3 碗。'+(points===3?'三碗都合口，老板给你记了头功。':'没做对的那碗，先记下客人的口味。')):item.line;
   for(const b of belt.children){b.disabled=needsNext||done;b.setAttribute('aria-pressed',String(selected.has(b.dataset.topping)));}
   $('.serve88').textContent=done?'再帮一轮':needsNext?'下一碗':'把面端过去';
   $('.serve88').disabled=!done&&!needsNext&&!selected.size;
 }
 function reset(){answered=points=0;needsNext=false;selected.clear();$('.noodleResult88').textContent='照客人点的加料，不多不少。';draw();}
 $('.serve88').onclick=()=>{
   if(answered>=3){round++;reset();return;}
   if(needsNext){answered++;needsNext=false;selected.clear();if(answered===3){complete(points);$('.noodleResult88').textContent='成绩已记到街坊挑战。';}else $('.noodleResult88').textContent='照客人点的加料，不多不少。';draw();return;}
   const ok=scoreOrder(order().keys,selected);
   if(ok)points++;needsNext=true;
   $('.noodleResult88').textContent=ok?'对路！这碗一口没剩。':'这单要的是：'+order().keys.map(k=>TOPPINGS[k]).join('、')+'。';draw();
 };
 $('.noodleExit88').onclick=()=>screen.close();
 screen.addEventListener('close',()=>{close();if(origin?.isConnected&&!origin.disabled)origin.focus();});
 return {open(trigger){if(screen.open)return;origin=trigger;reset();open();screen.showModal();},isOpen:()=>screen.open};
}
