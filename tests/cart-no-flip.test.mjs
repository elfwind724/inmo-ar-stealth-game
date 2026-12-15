import test from 'node:test';
import assert from 'node:assert/strict';
import {LENGTH,SECONDS,start,step,score,course,challengeURL,readChallenge} from '../projects/cart-no-flip/physics.mjs';

function run(seed, decide=()=>[false,false]){
 const s=start(seed);const pickup={decisions:0,drops:0,bumps:0};
 for(let i=0;i<7300&&s.state==='running';i++){
  step(s,1/120,...decide(s,i));if(s.event?.type==='drop')pickup.drops++;if(s.event?.type==='bump')pickup.bumps++;
 }
 return {s,pickup};
}
const balance=s=>[s.tilt+s.omega*.4<-.095,s.tilt+s.omega*.4>.095];
test('seeded route and same inputs repeat exactly',()=>{
 assert.deepEqual(course(19881215),course(19881215));
 assert.notDeepEqual(course(19881215),course(851988));
 const a=run(19881215,balance),b=run(19881215,balance);assert.deepEqual(a,b);
 assert.equal(a.s.state,'delivered');assert.equal(a.s.d,LENGTH);assert.ok(a.s.t<SECONDS);
});
test('doing nothing can tip, and braking constantly misses closing time',()=>{
 const a=run(19881215),b=run(19881215,()=>[true,true]);
 assert.equal(a.s.state,'tipped');assert.ok(a.pickup.drops>0);assert.equal(a.s.bottles,0);
 assert.equal(b.s.state,'closed');assert.equal(b.s.t,SECONDS);assert.ok(b.s.d<LENGTH);
 assert.ok(score(a.s)<score(run(19881215,balance).s));
});
test('share target and route survive URL roundtrip; reject malformed scores and seed',()=>{
 const {s}=run(995225,balance),url=challengeURL('https://example.com/cart-no-flip/?r=0#tmp',s);
 assert.deepEqual(readChallenge(url),{seed:s.seed,target:score(s)});
 assert.deepEqual(readChallenge('https://example.com/cart-no-flip/?s=99999999999&r=-29'),{seed:19881215,target:null});
});
test('a reachable starting state can be played out on a wide range of seeds',()=>{
 for(let seed=1;seed<=24;seed++){
  const {s}=run(seed,balance);
  assert.equal(s.state,'delivered');assert.ok(s.bottles>=9);
 }
});
