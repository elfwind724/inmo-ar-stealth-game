// Keep the music on its native media element. In particular, Safari must not
// route the entire street soundtrack through a suspended effects context.
export function createStreetAudio12({
  win=window, doc=document, state, volume, update=()=>{}, onEffectsReady=()=>{}
}){
  const Clock=win.AudioContext||win.webkitAudioContext;
  let ctx=null,track=null,resumeAt=-Infinity,playAt=-Infinity,pending=null,confirmed=false,createdGesture=false;
  let entryQueued=false,entryPlayed=false;
  const status=()=>{
    const s=state();
    const music=!s.musicOff&&(!track||!confirmed||track.paused);
    const effects=!s.muted&&Boolean(Clock)&&ctx?.state!=='running';
    return {waiting:s.started&&!doc.hidden&&(music||effects),musicPlaying:!music,effectsReady:!effects};
  };
  function report(){update(status());}
  function applyVolume(){
    if(track){try{track.volume=Math.max(0,Math.min(1,volume()));}catch{}}
  }
  function playMusic(){
    const s=state();
    if(!s.started||s.musicOff||doc.hidden){report();return;}
    if(!track){
      try{track=new win.Audio('./audio/hankou-theme.mp3');}catch{report();return;}
      track.loop=true;track.preload='auto';track.id='soundtrack';track.hidden=true;
      doc.body?.append(track);
      track.addEventListener('playing',()=>{confirmed=true;report();});
      track.addEventListener('pause',()=>{confirmed=false;report();});
      track.addEventListener('error',()=>{confirmed=false;report();});
    }
    const now=win.performance?.now?.()??Date.now();
    if((!track.paused&&confirmed)||(pending&&now-playAt<1400)){report();return pending;}
    pending=null;playAt=now;
    applyVolume();
    try{
      const request=track.play();
      if(request&&typeof request.then==='function'){
        let task;
        task=Promise.resolve(request).then(()=>{if(pending===task){pending=null;confirmed=!track.paused;report();}})
          .catch(()=>{if(pending===task){pending=null;confirmed=false;report();}});
        pending=task;
      }
    }catch{confirmed=false;}
    report();
    return pending;
  }
  function playEntry(){
    if(!entryQueued||entryPlayed||state().muted||ctx?.state!=='running'||doc.hidden)return;
    entryPlayed=true;
    // Two quiet opening taps, not a blocking modal or a global test chime.
    tone(493,.22,.047,420,'triangle');
    tone(738,.29,.031,624,'sine',.081);
  }
  function ready(){
    if(ctx?.state==='running'){playEntry();onEffectsReady(ctx);}
    report();
  }
  function makeEffects({gesture=false}={}){
    if(!Clock||state().muted||doc.hidden)return ctx;
    if(gesture)createdGesture=true;
    // A full-page new-save transition cannot carry the old tap across.
    // Don't create a muted/suspended graph before there is a fresh gesture.
    if(!createdGesture)return ctx;
    try{
      if(!ctx||ctx.state==='closed'){
        ctx=new Clock();
        ctx.addEventListener?.('statechange',ready);
      }
      if(ctx.state!=='running'){
        const now=win.performance?.now?.()??Date.now();
        if(now-resumeAt>=140 || (gesture&&ctx.state==='interrupted')){
          resumeAt=now;
          const request=ctx.resume?.();
          request?.then?.(ready,report);
        }
      }else ready();
    }catch{report();}
    return ctx;
  }
  function tryGesture({entry=false}={}){
    if(doc.hidden)return;
    if(entry)entryQueued=true;
    // Call both before a microtask, speech, or a frame. WebKit user
    // activation belongs to this tap, not to the awaited result.
    playMusic();
    makeEffects({gesture:true});
    playEntry();report();
  }
  function tone(hz,length,gain=.04,hz2=hz,type='sine',delay=0){
    if(!ctx||ctx.state!=='running'||state().muted||doc.hidden)return;
    try{
      const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
      o.type=type;o.frequency.setValueAtTime(hz,t);
      o.frequency.exponentialRampToValueAtTime(hz2,t+length);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.045,length*.58));
      g.gain.exponentialRampToValueAtTime(.0001,t+length);
      o.connect(g).connect(ctx.destination);o.onended=()=>{o.disconnect();g.disconnect();};
      o.start(t);o.stop(t+length+.01);
    }catch{}
  }
  function park(){
    pending=null;confirmed=false;try{track?.pause();}catch{}report();
  }
  function visibility(){
    if(doc.hidden){park();return;}
    if(createdGesture){playMusic();makeEffects();}
    report();
  }
  function musicSetting(){
    if(state().musicOff)park();
    else tryGesture();
    applyVolume();report();
  }
  return {tryGesture,playMusic,makeEffects,hasGesture:()=>createdGesture,status,report,
    entry:()=>{entryQueued=true;},applyVolume,musicSetting,visibility,tone};
}
