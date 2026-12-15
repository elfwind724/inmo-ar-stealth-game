// Original sports-toy sounds. A reusable, finite mono clip per colour and
// interaction: no samples, media requests, timers, audio worklets or autoplay.
// kick / spread / flash are relative to the lime card. Twist is in radians.
export const FEEL=Object.freeze({
  sidearm:   Object.freeze({kick:1.20, tint:0xffda42, spread:.80, flash:1.15, duration:.119, twist:.055}),
  scatter:   Object.freeze({kick:1.56, tint:0xff708b, spread:1.82,flash:1.38, duration:.213, twist:-.045}),
  stream:    Object.freeze({kick:.60,  tint:0x47ffbd, spread:.92, flash:.80,  duration:.072, twist:.023}),
  field:     Object.freeze({kick:1,    tint:0xb8f54d, spread:1,   flash:1,    duration:.134, twist:-.013}),
  precision: Object.freeze({kick:1.76, tint:0xb597ff, spread:.62, flash:1.27, duration:.360, twist:.062})
});
const TWO_PI=2*Math.PI;
const caches=new WeakMap();
const idOf=k=>{const id=typeof k==='string'?k:k?.id;return Object.hasOwn(FEEL,id)?id:'field';};
const cap=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const finite=(x,d)=>Number.isFinite(x)?x:d;

// Each layer is [entrance ms, length ms, opening note, closing note, weight,
// roughness, optional softness ms]. Short bright layers articulate the shell;
// slower, pitched layers carry across small phone speakers and a busy score.
const patches={
  sidearm:[ // lemon: taut paddle snap, hollow after-note, high fleck
    [0,29,2080,630,.32,.58],[0,80,730,224,.62,.10],
    [7,46,1475,970,.19,.055],[37,71,700,1120,.18,.08,2]
  ],
  scatter:[ // peach: one broad palm and a fanning cluster of wet droplets
    [0,151,344,116,.76,.13,2],[1,91,950,374,.34,.80],
    [7,55,980,412,.29,.34],[22,64,569,250,.45,.28],
    [34,60,1180,568,.25,.34],[48,65,748,323,.36,.26],
    [65,92,456,174,.32,.17],[88,78,844,480,.20,.21],[121,87,1020,625,.13,.22]
  ],
  stream:[ // mint: small rolling beads; alternation is applied at playback
    [0,52,578,239,.54,.10],[0,18,1208,851,.16,.30],[19,50,664,960,.23,.03,2]
  ],
  field:[ // lime: rounded bottle pop with a firm midrange and a short lip
    [0,121,428,127,.79,.045],[0,42,1240,382,.28,.41],
    [4,77,793,350,.23,.06],[36,92,320,494,.14,.08,2.5]
  ],
  precision:[ // violet: flex, release and two spaced-out rubber rebounds
    [0,178,450,102,.74,.045,2],[0,66,1530,360,.32,.27],
    [17,232,293,720,.23,.015,6],[111,145,617,188,.43,.07,2],
    [130,114,1060,687,.13,.035],[219,135,824,307,.26,.045,2]
  ],
  // The contact attack is front-loaded and brighter than the release.
  // Its softer pitch tail reinforces the result, never announces it late.
  hit:[[0,11,2460,1370,.61,.17,.32],[0,39,1120,263,.58,.72,.48],
       [0,51,538,164,.49,.11,.55],[5,70,1410,1730,.21,.028,1]],
  bullseye:[[0,13,2930,1650,.62,.13,.30],[0,46,988,233,.66,.45,.50],
            [0,72,1175,1568,.45,.04,.62],[18,99,1568,1760,.30,.025,2],
            [61,144,1975,2093,.16,.015,3]]
};
const tintShift={sidearm:1.05,scatter:.94,stream:1.1,field:1,precision:.90};
const peaks={sidearm:.59,scatter:.71,stream:.40,field:.56,precision:.67,hit:.475,bullseye:.52};
const pickMode=(id,m)=>m==='hit'||m==='bullseye'?m:id;

// Public pure generator so the synthetic mix can be checked without WebAudio.
export function renderPaint(kit,sampleRate=44100,mode='pulse') {
  const id=idOf(kit), key=pickMode(id,mode);
  const rate=Math.round(cap(finite(sampleRate,44100),8000,192000));
  const length=key==='hit' ? .088 : key==='bullseye' ? .224 : FEEL[id].duration;
  const pcm=new Float32Array(Math.ceil(length*rate));
  const shift=key===id?1:tintShift[id];
  let seed=(FEEL[id].tint ^ 0x7f32dd)>>>0;
  for(const [at,ms,open,end,weight,grit,soft=.9] of patches[key]){
    const start=Math.round(rate*at*.001), n=Math.min(pcm.length-start,Math.round(rate*ms*.001));
    const attack=Math.max(2,Math.round(soft*.001*rate));
    const bend=Math.exp(Math.log(end/open)/n), damp=Math.exp(-4.15/n);
    const glide=Math.min(.965,1-Math.exp(-TWO_PI*4700/rate));
    const fade=Math.min(n, Math.max(3,Math.round(rate*.004)));
    let w=TWO_PI*open*shift/rate, phase=0, amplitude=weight, noise=0;
    for(let i=0;i<n;i++){
      // A deterministic, softened splat texture; never sample the microphone.
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      noise+=glide*(seed/2147483648-1-noise);
      const env=amplitude*Math.min(1,i/attack,(n-i-1)/fade);
      pcm[start+i]+=env*((1-grit*.72)*Math.sin(phase)+noise*grit);
      phase+=w; w*=bend; amplitude*=damp;
    }
  }
  let max=.00001;
  for(let i=0;i<pcm.length;i++)max=Math.max(max,Math.abs(pcm[i]));
  const scale=peaks[key]/max;
  for(let i=0;i<pcm.length;i++)pcm[i]*=scale;
  return pcm;
}

function monitor(src,amp,active,begin,end) {
  let closed=false;
  function release(){
    if(closed)return;
    closed=true;
    active?.delete?.(src);
    try{src.disconnect();}catch{}
    try{amp.disconnect();}catch{}
  }
  src.onended=release;
  active?.add?.(src);
  try{src.start(begin);src.stop(end);}catch{release();return false;}
  return true;
}
function contextCache(ctx) {
  let cache=caches.get(ctx);
  if(!cache){cache={sounds:new Map(),live:new Set(),beat:0,last:-1,lastKind:''};caches.set(ctx,cache);}
  return cache;
}
function audioClip(ctx,cache,id,mode){
  const key=id+':'+mode;
  let clip=cache.sounds.get(key);
  if(!clip){
    const rate=Math.round(cap(finite(ctx.sampleRate,44100),8000,192000));
    const pcm=renderPaint(id,rate,mode),buffer=ctx.createBuffer(1,pcm.length,rate);
    buffer.getChannelData(0).set(pcm);
    clip={buffer,seconds:pcm.length/rate};cache.sounds.set(key,clip);
  }
  return clip;
}
// Build only the selected colour's three tiny clips when the round begins
// or a card changes. This never starts a source or resumes an audio context.
export function preparePaint(ctx,kit){
  if(!ctx?.createBuffer||!ctx.createBufferSource)return false;
  try{
    const cache=contextCache(ctx),id=idOf(kit);
    for(const mode of ['pulse','hit','bullseye'])audioClip(ctx,cache,id,mode);
    return true;
  }catch{return false;}
}
function schedule(ctx,destination,kit,options,mode) {
  if(!ctx||!destination||(ctx.state && ctx.state!=='running')||!ctx.createGain)return false;
  const id=idOf(kit), key=pickMode(id,mode), opts=options||{};
  const gain=cap(finite(opts.gain,1),0,1.25);
  if(!gain || (opts.active?.size??0)>=32)return false;
  const cache=contextCache(ctx);
  const active=opts.active||cache.live;
  if(active.size>=32)return false;
  const now=finite(ctx.currentTime,0);
  const voiceIndex=Math.abs(Math.floor(finite(opts.index,cache.beat)))%8;
  // One flower can tag several numbers on the same frame. Don't pile up
  // identical chimes at full scale; a centre award still gets its own cue.
  if(mode!=='pulse' && key===cache.lastKind && now-cache.last<.027)return false;
  const shift=mode!=='pulse'?1:id==='stream'?[1,1.066,.95,1.122,1,.944,1.04,.974][voiceIndex]:
    [1,.988,1.017,.995,1,.985,1.012,1.004][voiceIndex];
  let started=false;
  try{
    if(ctx.createBuffer && ctx.createBufferSource){
      const clip=audioClip(ctx,cache,id,mode);
      const src=ctx.createBufferSource(), amp=ctx.createGain();
      src.buffer=clip.buffer;
      if(src.playbackRate)src.playbackRate.value=shift;
      amp.gain.value=gain;src.connect(amp);amp.connect(destination);
      started=monitor(src,amp,active,now,now+clip.seconds/shift+.003);
    }else if(ctx.createOscillator){
      // Minimal fallback for embedded contexts without PCM sources.
      for(const [ms,length,from,to,weight,grit] of patches[key]){
        if(active.size>=32)break;
        const t=now+ms/1000,end=t+length/1000;
        const src=ctx.createOscillator(),amp=ctx.createGain();
        src.type=grit>.23?'triangle':'sine';
        src.frequency.setValueAtTime(from*shift,t);
        src.frequency.exponentialRampToValueAtTime(to*shift,end);
        amp.gain.setValueAtTime(.0001,t);
        amp.gain.exponentialRampToValueAtTime(.26*gain*weight,t+.001);
        amp.gain.exponentialRampToValueAtTime(.0001,end);
        src.connect(amp);amp.connect(destination);
        started=monitor(src,amp,active,t,end+.002)||started;
      }
    }
  }catch{return false;}
  if(started){
    if(mode==='pulse')cache.beat++;
    else {cache.last=now;cache.lastKind=key;}
  }
  return started;
}

export function playPaint(ctx,destination,kit,opts={}) {
  return schedule(ctx,destination,kit,opts,'pulse');
}
export function playPaintHit(ctx,destination,kit,opts={}) {
  return schedule(ctx,destination,kit,opts,opts?.bullseye?'bullseye':'hit');
}
