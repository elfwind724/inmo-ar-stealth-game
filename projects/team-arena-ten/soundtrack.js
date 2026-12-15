// “上楼去” — original adaptive sports-pop score. Notes run on the Web Audio
// sample clock, independently of renderer speed. No downloads, recordings or
// autoplay: opening the page alone will not create an audio context.
const rate=22050, tau=2*Math.PI;
const synths={
  kick:[.31,0], snap:[.17,0], hat:[.096,0], foot:[.133,0], tap:[.067,0],
  swoop:[.32,0], keys:[1.32,60], pluck:[.70,69], bass:[.48,36], bell:[.68,76],
  air:[2.15,0]
};
const pitch=n=>440*Math.pow(2,(n-69)/12);
const frequencies=Object.fromEntries(Object.entries(synths).map(([k,v])=>[k,pitch(v[1])]));
// One short sample per instrument, then transpose and schedule it. Deterministic
// percussion; the quiet shoe scuff is deliberately unlike the bright paint snap.
function render(voice){
  const n=Math.ceil(synths[voice][0]*rate), data=new Float32Array(n);
  let seed=0x5ed5,lo=0,mid=0;
  for(let i=0;i<n;i++){
    const t=i/rate,a=tau*frequencies[voice]*t;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const white=seed/2147483648-1;
    lo+=.042*(white-lo);mid+=.42*(white-mid);
    const high=white-mid;
    let y=0;
    switch(voice){
      case 'kick': y=Math.sin(tau*(55*t+2.2*(1-Math.exp(-59*t))))*Math.exp(-16*t);break;
      case 'snap': y=(.42*Math.sin(1100*t)*Math.exp(-34*t)+1.18*(mid-lo))*
        (.84+.16*Math.sin(402*t))*Math.exp(-21*t);break;
      case 'hat': y=high*Math.exp(-57*t);break;
      case 'foot': y=(.56*Math.sin(720*t+1.7*Math.sin(34*t))+2.1*lo+.29*mid)*Math.exp(-27*t);break;
      case 'tap': y=(.54*Math.sin(6370*t)+.35*mid)*Math.exp(-68*t);break;
      case 'swoop': y=(.66*mid+lo+Math.sin(tau*(126*t+417*t*t))*.34)*Math.sin(Math.PI*i/n)**2;break;
      case 'air': y=(2.4*lo+.21*mid+.035*Math.sin(t*311))*(.5-.5*Math.cos(tau*i/n));break;
      case 'bass': y=(.69*Math.sin(a)+.27*Math.sin(2*a)+.095*Math.sin(3*a))*Math.exp(-6*t);break;
      case 'keys': y=(.46*Math.sin(a)+.35*Math.sin(a*1.005)+.16*Math.sin(a*2.003))*
        Math.min(1,26*t)*Math.exp(-2.34*t);break;
      case 'bell': y=(.65*Math.sin(a)+.21*Math.sin(a*2.006)+.1*Math.sin(4.01*a))*Math.exp(-7*t);break;
      case 'pluck': y=(.69*Math.sin(a+.68*Math.sin(2*a)*Math.exp(-18*t))+
        .21*Math.sin(a*2.005)+.09*Math.sin(3*a))*Math.exp(-8.4*t);break;
    }
    data[i]=Math.max(-1,Math.min(1,y))*Math.min(1,i/42,(n-1-i)/117);
  }
  return data;
}

// Bass, close voicings and offbeat replies. The same four-note call returns
// in the title, on the court, and an octave higher on the winner's podium.
const chords={
  e:[40,55,59,62,66], c:[36,55,59,62,64], g:[31,55,59,62,69], d:[38,54,57,62,64],
  a:[33,55,57,60,64], b:[35,54,57,59,63], f:[41,53,57,60,64], h:[35,55,59,62,66]
};
const phrases=[
  [[0,71],[3,74],[6,76],[10,79],[14,76]],
  [[2,74],[6,71],[9,67],[13,69]],
  [[0,67],[3,71],[6,74],[11,76],[14,74]],
  [[1,69],[4,66],[8,64],[12,62]],
  [[0,76],[4,79],[7,83],[12,81]],
  [[2,79],[5,76],[8,74],[14,71]],
  [[0,72],[3,76],[6,79],[9,76],[12,72]],
  [[0,71],[5,69],[8,66],[13,63]]
];
const tracks={
  title:   [96,'ecgdehad',[0,1,2,3,4,5,6,3]],
  round:   [118,'ecgdehab',[0,1,2,3,4,5,6,7]],
  rush:    [128,'ahececab',[6,1,0,5,4,5,6,7]],
  final:   [138,'eeceafeb',[0,4,5,0,6,1,4,7]],
  clear:   [100,'gcgd',[2,1,2,3]],
  victory: [120,'gcgdgcdg',[2,5,4,3,2,1,3,2]],
  failed:  [82,'aheb',[6,5,1,7]]
};
function section(mode,stage,s){
  if(mode!=='playing')return tracks[mode]?mode:'';
  if(s?.cleared)return 'clear';
  if(stage===9)return 'final';
  return (s?.health<=35 || stage>=6) ? 'rush' : 'round';
}

export function createSoundtrack(root,initial={}){
  const doc=root?.ownerDocument??globalThis.document;
  const host=doc?.defaultView??globalThis;
  const bank=new Map(),sources=new Set();
  let ac=null,fxBus=null,musicBus=null,beatTimer=null,dead=false,gesture=false;
  let fx=initial.sound!==false,music=(initial.music??initial.sound)!==false;
  let mode='title',stage=0,track='',sectionName='title',seq=0,next=0;
  let lastMove=0,lastTime=0,steps=0,wasCharging=false,oldBuff=null,oldAim=false;
  let lastScreen=-1,lastRoom=-2,turn=0,handled=null;
  function buffer(key){
    if(!bank.has(key)){
      const clip=render(key),b=ac.createBuffer(1,clip.length,rate);
      b.getChannelData(0).set(clip);bank.set(key,b);
    }
    return bank.get(key);
  }
  function note(key,midi,volume,when,pan=0,isScore=true){
    if(!ac||dead||doc?.hidden||ac.state==='closed'||sources.size>=72||
       (isScore?!music:!fx))return;
    try{
      const unit=ac.createBufferSource(),level=ac.createGain();
      const dest=isScore?musicBus:fxBus;
      unit.buffer=buffer(key);
      unit.playbackRate.value=synths[key][1]?pitch(midi)/frequencies[key]:midi;
      level.gain.value=volume;
      const stereo=pan&&ac.createStereoPanner?ac.createStereoPanner():null;
      if(stereo){stereo.pan.value=pan;unit.connect(stereo);stereo.connect(level);}
      else unit.connect(level);
      level.connect(dest);
      const item={unit,level,stereo,isScore};
      const release=()=>{
        sources.delete(item);unit.disconnect();level.disconnect();stereo?.disconnect();
      };
      unit.onended=release;
      try{unit.start(when);sources.add(item);}catch{release();}
    }catch{/* Silent fallback on partial Web Audio implementations. */}
  }
  function hush(score,fade=.026){
    if(!ac)return;
    const now=ac.currentTime;
    for(const item of sources){
      if(item.isScore!==score)continue;
      const {unit,level}=item;
      try{
        level.gain.cancelScheduledValues(now);
        level.gain.setValueAtTime(level.gain.value,now);
        level.gain.linearRampToValueAtTime(0,now+fade);
        unit.stop(now+fade+.003);
      }catch{try{unit.stop();}catch{}}
      sources.delete(item);
    }
  }
  function step(sn,t){
    const [bpm,order,melody]=tracks[track],interval=15/bpm;
    const bar=Math.floor(sn/16),p=sn%16,i=bar%order.length;
    const [base,...triad]=chords[order[i]];
    const lobby=track==='title'||track==='clear',podium=track==='victory',dim=track==='failed';
    const energetic=track==='final'||track==='rush',peak=track==='final';
    const swing=p%2?interval*.095:0;
    const quiet=lobby||dim;
    const amp=dim?.72:podium?1.08:1;
    const play=(k,n,v,pan=0,delay=0)=>note(k,n,v*amp,t+swing+delay,pan);
    if(p===0||p===(quiet?8:10)){
      const spread=p?-.24:.24;
      triad.forEach((n,j)=>play('keys',n,.036*(p?.70:1),j%2?spread:-spread,j*.012));
    }
    if(p%8===0 || (!quiet&&(p===6||p===14)) || (peak&&(p===3||p===11))){
      play('bass',base+(p%8===6?7:p%8===3?12:0),p%8?.078:.117);
    }
    if(!dim){
      if((p===0||p===8||(!quiet&&p===6)||(!quiet&&p===14&&bar%2)|| (peak&&p===12)))
        play('kick',peak?1.08:1,lobby?.069:.127);
      if(p%8===4)play('snap',lobby?.89:1,lobby?.054:.10,.07);
      if(p%4===2||(!quiet&&p%2===0)||(energetic&&p%4===3)){
        play('hat',p%4===2?.78:1.03,p%4===2?.046:.023,p%8<4?-.35:.35);
      }
      if(energetic && (p%4===1||p%4===3)){
        const a=(Math.floor(p/2)+bar)%4;
        play('pluck',triad[a]+(peak?12:0),.023,a<2?.3:-.3);
      }
      if(!quiet&&bar%4===3&&(p===13||p===15))play('snap',1.12,.058,-.11);
    }
    // Leave silence for match calls every second cycle.
    const reply=Math.floor(bar/order.length)%2;
    const part=phrases[melody[i]];
    for(const [off,n] of part)if(off===p){
      if(dim && i===3)continue;
      if(reply&&!podium&&i%2&&off<8)continue;
      const m=n+(podium&&i===7?12:0)-(dim?12:0);
      play(lobby||dim?'bell':'pluck',m,lobby?.057:.065,-.16);
      if(off===0||off===6)play('bell',m,dim?.012:.021,.27,interval*1.5);
    }
    if(podium&&i===7&&p===12)[67,71,74,79].forEach((n,j)=>play('bell',n,.049,.08,j*.05));
  }
  // Schedule short windows on the audio clock. A slow frame skips stale beats
  // instead of stacking late events; this timer never polls when paused/muted.
  function pump(){
    if(!track||!ac||ac.state!=='running'||doc?.hidden||dead)return;
    const now=ac.currentTime,period=15/tracks[track][0];
    if(next<now-.035){
      const lost=Math.ceil((now-next)/period);
      seq+=lost;next+=lost*period;
    }
    while(next<now+.235){step(seq++,Math.max(now+.003,next));next+=period;}
  }
  function sync(){
    const desired=!music||dead||!ac||doc?.hidden?'':sectionName;
    if(track===desired)return;
    if(beatTimer!==null){host.clearInterval(beatTimer);beatTimer=null;}
    if(track)hush(true,.065);
    track=desired;
    if(!track)return;
    seq=0;next=ac.currentTime+.025;
    pump();beatTimer=host.setInterval(pump,60);
  }
  function unlock(){
    if(dead||(!music&&!fx)||doc?.hidden)return;
    try{
      if(!ac){
        const Audio=host.AudioContext||host.webkitAudioContext||globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Audio)return;
        try{ac=new Audio({latencyHint:'interactive'});}catch{ac=new Audio();}
        if(!ac.createBufferSource||!ac.createGain||!ac.createBuffer){
          ac.close?.()?.catch?.(()=>{});ac=null;return;
        }
        musicBus=ac.createGain();musicBus.gain.value=.52;musicBus.connect(ac.destination);
        fxBus=ac.createGain();fxBus.gain.value=.70;fxBus.connect(ac.destination);
        ac.onstatechange=()=>{if(!dead&&ac?.state==='running'){sync();pump();}};
      }
      if(ac.state!=='running')ac.resume?.()?.catch?.(()=>{});
      sync();
    }catch{/* A blocked context cannot interrupt the game loop. */}
  }
  function settings(config={}){
    if(typeof config.sound==='boolean')fx=config.sound;
    if(typeof config.music==='boolean')music=config.music;
    if(!fx)hush(false);
    if(gesture&&(music||fx))unlock();
    sync();
  }
  function cue(voice,midi,volume,delay=0,pan=0){
    if(ac?.state==='running'||ac?.state==='suspended')note(voice,midi,volume,ac.currentTime+delay,pan,false);
  }
  function activate(){
    gesture=true;
    if(!ac||ac.state!=='running')unlock();
  }
  function click(e){
    const control=e.target?.closest?.('[data-act]');
    if(!control)return;
    activate();
    const action=control.dataset.act;
    cue('tap',action==='back'?.72:1.05,.129);
    if(action==='equip')cue('bell',81,.087,.029);
  }
  function visibility(){
    if(doc.hidden)hush(false);
    else if(gesture)unlock();
    sync();
  }
  const listeners=[];
  function listen(node,type,f){
    if(!node?.addEventListener)return;
    node.addEventListener(type,f,true);
    listeners.push(()=>node.removeEventListener(type,f,true));
  }
  listen(root,'pointerdown',activate);listen(root,'touchend',activate);
  listen(root,'click',click);listen(doc,'keydown',activate);
  listen(doc,'visibilitychange',visibility);
  function setMode(value,f=stage){
    mode=value;stage=f;
    if(mode==='pause'||mode==='error')hush(false);
    sectionName=section(mode,stage,handled);
    sync();
  }
  function floor(f){
    stage=f;lastTime=lastMove=steps=turn=0;lastRoom=-2;lastScreen=-1;
    oldAim=wasCharging=false;oldBuff=null;handled=null;
    sectionName=section(mode,stage,null);
    sync();
    cue('swoop',1.1,.084);
    if(f>0)cue('bell',64+(f%3)*2,.08,.26);
  }
  function update(s){
    if(dead||!s||mode!=='playing')return;
    if(handled===s&&lastTime===s.time)return;
    const delta=Math.min(.1,Math.max(0,s.time-lastTime));
    handled=s;lastTime=s.time;
    sectionName=section(mode,stage,s);sync();
    if(!ac||!fx||doc?.hidden||s.dead)return;
    if(s.speed>.45){
      steps+=s.speed*delta;
      if(steps>=1.65&&s.time-lastMove>=.19){
        steps%=1.65;lastMove=s.time;
        cue('foot',++turn%2?.93:1.06,.106,0,turn%2?-.19:.19);
      }
    }else steps=0;
    if(s.time-lastRoom>=1.87){
      // Air handling and the soft sound of the indoor hall, not voices.
      lastRoom=s.time;cue('air',1,.022,0,stage%2?-.3:.3);
    }
    if(wasCharging&&!s.charging&&s.energy===s.capacity&&!s.cleared)cue('bell',83,.094);
    if(s.aim!==oldAim)cue('tap',s.aim?.79:.58,.092);
    if(oldBuff&&!s.buff){cue('bell',71,.078);cue('bell',67,.051,.085);}
    for(const e of s.events||[]){
      if(e.type==='pickup'){cue('tap',.73,.13);cue('bell',76,.114,.023);cue('bell',83,.088,.09);}
      if(e.type==='miss'&&e.reason==='screen'&&s.time-lastScreen>.15){
        lastScreen=s.time;cue('foot',2.3,.069,.008);
      }
    }
    wasCharging=!!s.charging;oldAim=s.aim;oldBuff=s.buff?.id;
  }
  function dispose(){
    if(dead)return;
    dead=true;sync();hush(false);
    for(const stop of listeners)stop();
    if(ac){ac.onstatechange=null;ac.close?.()?.catch?.(()=>{});}
    bank.clear();ac=musicBus=fxBus=null;
  }
  return {setMode,floor,update,settings,dispose};
}
