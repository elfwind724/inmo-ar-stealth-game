import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattle,tickBattle,gear,pick,saveClear,stages,upgradeIfReady} from '../projects/mortal-road/battle.mjs';

function drive(index,adaptive=true){
 const s=createBattle(index,331+index), snapshots=[];
 for(let j=0;j<20000&&s.state!=='clear'&&s.state!=='fail';j++){
  if(s.state==='pick'){
   assert.equal(s.offers.length,3);assert.equal(new Set(s.offers).size,3);
   for(const id of s.offers)assert.ok(index>=(gear[id].min??0));
   const old=s.t;tickBattle(s,1/60,1,0);assert.equal(s.t,old);
   snapshots.push({time:s.t,offered:s.offers.slice()});
   const choice=s.offers.find(x=>x==='heal'&&s.hp<68)||s.offers.find(x=>x==='staff')||s.offers.find(x=>x==='spear')||s.offers[0];
   assert.equal(pick(s,choice),true);
  }
  const ang=s.t*.41;let x=adaptive?Math.cos(ang)*.55:0,y=adaptive?Math.sin(ang)*.55:0;
  if(adaptive){
   for(const m of s.mobs.filter(o=>o.wait<0&&Math.hypot(s.x-o.x,s.y-o.y)<85)){
    const dx=s.x-m.x,dy=s.y-m.y,d=Math.max(1,Math.hypot(dx,dy));x+=dx/d*(m.elite?1.4:.43);y+=dy/d*(m.elite?1.4:.43);
   }
   const point=s.bits.filter(o=>Math.hypot(s.x-o.x,s.y-o.y)<110).sort((a,b)=>Math.hypot(s.x-a.x,s.y-a.y)-Math.hypot(s.x-b.x,s.y-b.y))[0];
   if(point){const d=Math.max(1,Math.hypot(s.x-point.x,s.y-point.y));x+=(point.x-s.x)/d*.9;y+=(point.y-s.y)/d*.9;}
   const boss=s.mobs.find(o=>o.elite);if(boss){const d=Math.max(1,Math.hypot(s.x-boss.x,s.y-boss.y));if(d>100){x+=(boss.x-s.x)/d*.7;y+=(boss.y-s.y)/d*.7;}}
   if(s.x<110)x+=.45;if(s.x>570)x-=.45;if(s.y<240)y+=.45;if(s.y>795)y-=.45;
  }
  tickBattle(s,1/60,x,y,adaptive&&index>=2&&s.hp<35&&s.inv>0&&s.dashLock<=0);
 }
 return {s,snapshots};
}
test('each chapter requires survival, iterations and its boss; choices always contain three unlocked options',()=>{
 let current=0;
 for(let i=0;i<6;i++){
  const {s,snapshots}=drive(i);
  assert.equal(s.state,'clear');assert.equal(s.eliteDown,true);assert.ok(s.t>=stages[i].seconds);
  assert.ok(s.kills>30);assert.ok(snapshots[0].time<14);assert.ok(snapshots.length>=3);
  assert.equal(saveClear(JSON.stringify({unlocked:current}),i,s.state==='clear'),++current);
 }
});
test('standing still eventually loses and never unlocks a chapter',()=>{
 const {s}=drive(0,false);assert.equal(s.state,'fail');assert.equal(saveClear(null,0,false),0);
 assert.equal(saveClear('{"unlocked":2}',5,true),2);
});
test('early choices with exhausted upgrade pools still offer three human tools',()=>{
 const s=createBattle(0);
 for(const name of ['staff','stone','stride','brace','reach','rhythm'])s.arsenal[name]=gear[name].cap;
 s.xp=200;assert.equal(upgradeIfReady(s),true);
 assert.deepEqual([...s.offers].sort(),['heal','polish','vigor']);
 assert.equal(pick(s,'spear'),false);
});
test('dash is gated behind the third chapter',()=>{
 const early=createBattle(1),later=createBattle(2);
 tickBattle(early,1/120,1,0,true);tickBattle(later,1/120,1,0,true);
 assert.equal(early.dash,0);assert.ok(later.dash>0);
});
