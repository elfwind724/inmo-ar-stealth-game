import assert from 'node:assert/strict';
import test from 'node:test';
import {createStreetAudio12} from '../projects/hankou-1988/street-audio12.js';
const microtasks=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
function mobileWebKit({defer=false,allowContext=true}={}){
 let activated=false,clock=100,mode='strict',ctxCreated=0,played=0,tones=0,ctx,track,status,failOnNext=false;
 const state={started:!defer,muted:false,musicOff:false};
 const doc={hidden:false,body:{append(){}}};
 const audioListeners=new Map();
 class NativeAudio{
   paused=true;
   constructor(url){this.url=url;track=this;}
   addEventListener(type,fn){audioListeners.set(type,fn);}
   play(){
    if((mode==='strict'&&!activated)||failOnNext){failOnNext=false;return Promise.reject(new DOMException('The tap has not completed','NotAllowedError'));}
    this.paused=false;played++;return Promise.resolve();
   }
   pause(){this.paused=true;audioListeners.get('pause')?.();}
 }
 const param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
 class EffectsContext{
  constructor(){this.state='suspended';this.currentTime=1;this.destination={};ctx=this;ctxCreated++;}
  addEventListener(){}
  createMediaElementSource(){assert.fail('music must not be wired through the effects context');}
  createOscillator(){return {frequency:param,connect(target){return target;},start(){tones++;},stop(){},disconnect(){}};}
  createGain(){return {gain:param,connect(){},disconnect(){}};}
  resume(){if(!activated||!allowContext)return Promise.reject(Error('AudioContext blocked'));this.state='running';return Promise.resolve();}
 }
 const win={Audio:NativeAudio,AudioContext:EffectsContext,performance:{now:()=>clock}};
 const app=createStreetAudio12({doc,win,state:()=>state,volume:()=>.42,update:s=>status=s});
 const tap=()=>{activated=true;app.tryGesture({entry:true});activated=false;};
 return {app,state,doc,tap,get played(){return played},get tones(){return tones},get ctxCreated(){return ctxCreated},
 get ctx(){return ctx},get track(){return track},get status(){return status},
 advance:n=>clock+=n,allow:()=>mode='allowed',failNext:()=>failOnNext=true};
}
test('direct first tap starts independent native music and effects',async()=>{
 const s=mobileWebKit();s.tap();await microtasks();
 assert.equal(s.track.url,'./audio/hankou-theme.mp3');
 assert.equal(s.track.loop,true);assert.equal(s.track.volume,.42);
 assert.equal(s.played,1);assert.equal(s.ctx.state,'running');assert.equal(s.tones,2);
 assert.deepEqual(s.status,{waiting:false,musicPlaying:true,effectsReady:true});
 s.tap();await microtasks();assert.equal(s.played,1);assert.equal(s.tones,2);
 s.app.tone(110,.09,.02,60,'triangle');assert.equal(s.tones,3);
});
test('new save cannot inherit a gesture; first fresh tap starts both',async()=>{
 const s=mobileWebKit({defer:true});s.app.entry();s.state.started=true;s.app.report();
 assert(s.status.waiting);assert(!s.track);assert.equal(s.ctxCreated,0);
 s.tap();await microtasks();
 assert.equal(s.played,1);assert.equal(s.tones,2);assert.equal(s.status.waiting,false);
});
test('native track does not depend on Web Audio resume; retry remains available',async()=>{
 const s=mobileWebKit({allowContext:false});s.tap();await microtasks();
 assert.equal(s.played,1);assert.equal(s.tones,0);assert(s.status.waiting);
});
test('a blocked play is recoverable and explicit mute settings are preserved',async()=>{
 const s=mobileWebKit();s.failNext();s.tap();await microtasks();
 assert(s.status.waiting);assert.equal(s.played,0);
 s.tap();await microtasks();assert(!s.status.waiting);assert.equal(s.played,1);
 s.state.musicOff=true;s.app.musicSetting();assert(s.track.paused);
 s.state.muted=true;s.doc.hidden=true;s.app.visibility();
 const before=s.tones;s.app.tone(192,.1);assert.equal(s.tones,before);
 s.doc.hidden=false;s.app.visibility();assert.equal(s.played,1);assert(!s.status.waiting);
});
