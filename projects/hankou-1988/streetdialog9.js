import {createFace9} from './faces9.js';
import {createBalloon9} from './balloon9.js';

const roles={
  mother:['妈妈','mother'],soda:['周姨','aunt'],mechanic:['师傅','mechanic'],
  dockhand:['码头拐子','dock'],soup:['过早摊主'],ice:['冰棒摊主'],caller:['磨剪子师傅'],
  eat:['食客'],fan:['爹爹'],walk:['过路人'],talk:['街坊'],reply:['街坊'],
  ticket:['买票的街坊'],wait:['等船的街坊'],luggage:['旅客']
};
const cue=(text,mood='smile')=>({text,mood});
function portrait9(art,mood){
  if(art==='mother'&&mood==='concern')return 'mother-worried';
  if(art==='aunt'&&['call','concern'].includes(mood))return 'aunt-insistent';
  if(art==='mechanic'&&['smile','surprise'].includes(mood))return 'mechanic-smile';
  if(art==='dock'&&mood==='concern')return 'dock-concerned';
  return art;
}
// Ambient snippets are not extra quest steps, not used as recorded speech and
// never write clues/seen flags. Actual playback can interrupt them immediately.
export function streetCue9(a,s,w={},turn=0){
  const snow=w.snow>.43,rain=w.rain>.43,evening=w.dusk>.65;
  switch(a.role){
    case 'mother':
      if(snow)return cue('耳朵冻红了，围巾戴好。','concern');
      if(rain)return cue('伢，伞拿倒撒！','call');
      if(s.ride)return cue('莫骑快了，听到冒？','concern');
      if(s.step===0)return cue('小满，你爸捎东西回来了！','call');
      if(s.step>=5)return cue('这回，你爸听得见你了。');
      if(s.step>=3)return cue('机子修好啦？','surprise');
      return turn%2?cue('回来吃饭啊！','call'):cue('伢，过早了冒？');
    case 'soda':
      if(s.step===1)return cue('小满，过来帮个忙！','call');
      if(s.step===2)return cue('瓶子莫颠破了！','concern');
      return snow?cue('喝口热的再走。'):cue(turn%2?'空瓶子可要留倒。':'开一瓶？我请你。');
    case 'mechanic':
      if(s.step===2)return cue('你看，多了颗螺丝。','surprise');
      return turn%2?cue('修车铃？响一声我听哈。'):cue('嘘，听这个轴转。','grit');
    case 'dockhand':
      if(rain||snow)return cue('跳板滑，慢点走！','concern');
      if(s.step===3)return cue('绿褂子，背个包……是你？','surprise');
      return cue(evening?'看，江那边亮了。':'要开船了，站稳咧！',evening?'smile':'call');
    case 'soup':return snow?cue('来碗热汤粉暖手！','call'):cue('碗端稳咯，烫！','call');
    case 'ice':return snow?cue('这天，冰棒倒不怕化。','laugh'):cue('绿豆冰棒，来一根？','call');
    case 'caller':return cue('磨剪子咧，戗菜刀！','call');
    case 'talk':return cue('你家伢又长高了？','surprise');
    case 'reply':return cue('裤脚又短了一截！','laugh');
    case 'eat':return cue('下回少搁点辣椒！','flinch');
    case 'fan':return snow?cue('雪地里那串脚印，是你的？','surprise'):cue(evening?'听，蛐蛐又叫了。':'来这边歇哈脚。');
    case 'ticket':return cue('同志，买张船票。','call');
    case 'wait':return cue('船来冒？','concern');
    case 'luggage':return cue('箱子借过一哈。','call');
    default:
      if(rain)return cue('躲哈雨，等阵就停了。','concern');
      if(snow)return cue('慢点，路滑！','concern');
      if(s.ride)return cue('车铃响一点咧！','call');
      if(a.id==='赶去看电影')return cue('快点哟，要开场了！','call');
      if(a.id==='买菜回家')return cue('今天的藕蛮粉！');
      if(a.id==='赶船的旅客')return cue('这班船等我哈！','call');
      return cue('借过，借过！','call');
  }
}
// Segment v. building footprints. A passer-by behind a brick wall must not
// appear to be addressing the player through it. Ignore thin posts/trees.
export function streetBlocked9(camera,head,walls){
  const dx=head.x-camera.x,dz=head.z-camera.z;
  for(const block of walls){
    const x=block.x-camera.x,z=block.z-camera.z,w=block.w*.5,d=block.d*.5;
    if(!dx&&Math.abs(x)>w||!dz&&Math.abs(z)>d)continue;
    const x0=dx?(x-w)/dx:0,x1=dx?(x+w)/dx:1;
    const z0=dz?(z-d)/dz:0,z1=dz?(z+d)/dz:1;
    const near=Math.max(.015,Math.min(x0,x1),Math.min(z0,z1));
    const far=Math.min(.985,Math.max(x0,x1),Math.max(z0,z1));
    if(near>=far)continue;
    // Low bamboo beds, benches and stacks of bicycle tyres stop feet, not sight.
    const dy=head.y-camera.y;
    if(Number.isFinite(block.height)&&camera.y+dy*(dy<0?far:near)>block.height)continue;
    return true;
  }
  return false;
}

export function createStreetDialog9({T,camera,actors=[],solids=[]}){
  const bubble=createBalloon9(document.body);
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const walls=solids.filter(b=>Math.max(b.w,b.d)>.75),anchor=new T.Vector3();
  const alias={mum:'intro',repairman:'delivery',agent:'dock',shop:'market'};
  const entries=actors.map(a=>({a,turn:0,again:0,face:undefined}));
  let active=null,clock=0,next=.28,pending=null,pair=null;
  function clear(){
    active?.entry.face?.reset();active=null;bubble.hide();
  }
  function project(a){
    if(!a?.root?.visible)return false;
    if(a.head)a.head.localToWorld(anchor.set(0,.345,0));
    else {anchor.copy(a.root.position);anchor.y+=1.87*(a.height||1);}
    if(streetBlocked9(camera.position,anchor,walls))return false;
    anchor.project(camera);
    return anchor.z>=-1&&anchor.z<=1&&Math.abs(anchor.x)<.975&&anchor.y>-.64&&anchor.y<.92;
  }
  function begin(entry,line,voiced){
    clear();
    const a=entry.a,[speaker,art]=roles[a.role]||['街坊'];
    if(entry.face===undefined)entry.face=createFace9(a.head);
    const duration=Math.min(6.5,(voiced?2.6:1.85)+line.text.length*.116);
    active={entry,line,at:clock,duration,voiced};
    entry.turn++;entry.again=clock+39;
    next=clock+duration+4.8;
    bubble.show({...line,speaker:line.speaker||speaker,art:portrait9(art,line.mood),voiced});
  }
  function say(o){
    if(!o?.line)return;
    pair=null;
    const entry=entries.find(e=>e.a.id===(alias[o.id]||o.id));
    pending=entry?{entry,line:{text:o.line,speaker:o.char,mood:/[！!]/.test(o.line)?'call':'smile'}}:null;
    if(!entry){clear();next=clock+4;}
  }
  function update(t,dt,s,w={},visible=true){
    if(!visible){
      if(active)clear();
      pair=pending=null;next=clock+.27;return;
    }
    clock+=Math.max(0,dt);
    if(active&&clock>=active.at+active.duration)clear();
    if(!pending&&!active&&clock<next)return;
    camera.updateMatrixWorld();
    if(pending){
      begin(pending.entry,pending.line,true);pending=null;
    }
    if(!active){
      let chosen=null,best=Infinity;
      for(const entry of entries){
        const {a}=entry;
        if(clock<entry.again||!a.root.visible)continue;
        const x=a.root.position.x-s.x,z=a.root.position.z-s.z;
        const distance=x*x+z*z;
        if(distance>(a.goal?24:14))continue;
        if(pair&&a.id!==pair)continue;
        const priority=distance-(a.near?13:a.goal?6:0)-(a.role==='talk'?4:0);
        if(priority>=best||!project(a))continue;
        chosen=entry;best=priority;
      }
      pair=null;
      if(!chosen){next=clock+.22;return;}
      begin(chosen,streetCue9(chosen.a,s,w,chosen.turn),false);
      if(chosen.a.id==='街坊甲'){
        pair='街坊乙';next=clock+active.duration+.17;
      }
    }
    const {entry,line,at,duration,voiced}=active,{a}=entry,age=clock-at;
    const gap=Math.hypot(a.root.position.x-s.x,a.root.position.z-s.z);
    const fade=motion?.matches?1:Math.min(1,(duration-age)/.22);
    if(gap>(voiced?9:6.8)||!project(a)||!bubble.place(anchor,fade)){
      // Never pin a hidden speaker to the edges of the screen.
      if(voiced&&gap<=9){entry.face?.reset();bubble.suspend();return;}
      clear();pair=null;next=clock+.85;return;
    }
    const weight=Math.min(fade,motion?.matches?1:(age+.01)/.14);
    entry.face?.pose(line.mood,age,weight,true,motion?.matches);
  }
  return {say,update};
}
