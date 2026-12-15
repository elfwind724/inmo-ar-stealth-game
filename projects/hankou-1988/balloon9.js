// One compact, re-usable paper cut-out. Its pointer follows the projected head
// independently of the horizontal screen clamp. No interaction surface.
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const faces={
  smile:'M5 11q2-3 4 0m6 0q2-3 4 0M8 15q4 5 8 0',
  laugh:'M5 9l4 2-4 1m14-3-4 2 4 1M8 15h8q-4 8-8 0Z',
  call:'M5 8l4-1m6 0 4 1M7 10v1m10-1v1M10 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  concern:'M5 9l4-2m6 0 4 2M7 11v1m10-1v1M9 17q3-3 6 0',
  grit:'M5 8l4 2m6 0 4-2M7 11v1m10-1v1M9 16l6-1',
  surprise:'M5 7l4-1m6 0 4 1M7 9v2m10-2v2M10 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  flinch:'M5 9l4 2-4 1m14-3-4 2 4 1M8 17l2-2 2 2 2-2 2 2'
};
export function createBalloon9(host,compact=false){
  const node=(tag,name)=>{const e=document.createElement(tag);e.className=name;return e;};
  const tag=node('div','balloon9'),shell=node('div','b9-paper');
  const badge=node('span','b9-badge'),picture=node('img','b9-art');
  picture.alt='';picture.hidden=true;picture.decoding='async';
  const svg=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
  const icon=svg('svg'),mark=svg('path');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
  icon.append(mark);badge.append(icon,picture);
  const script=node('div','b9-script'),who=node('strong','b9-name'),line=node('div','b9-words');
  script.append(who,line);shell.append(badge,script);tag.append(shell);host.append(tag);
  tag.hidden=true;tag.dataset.kind=compact?'snow':'street';
  // Spoken captions and scoring notes already have their own accessibility output.
  if(compact)tag.setAttribute('aria-hidden','true');
  let image='',width=0,height=0,screen='',visible=false;
  picture.onload=()=>{picture.hidden=!image;};
  picture.onerror=()=>{picture.hidden=true;};
  function show({speaker,text,mood='smile',art='',voiced=false}){
    who.textContent=speaker;line.textContent=text;tag.dataset.mood=mood;
    tag.setAttribute('aria-hidden',String(compact||voiced));
    mark.setAttribute('d',faces[mood]||faces.smile);
    if(art!==image){
      image=art;picture.hidden=true;
      if(art)picture.src='./art9/'+art+'.webp';
      else picture.removeAttribute('src');
    }
    visible=true;width=height=0;
  }
  function hide(){tag.hidden=true;visible=false;}
  // x/y are normalized device coordinates, like Vector3.project(camera).
  function place({x,y,z},opacity=1){
    const w=window.innerWidth,h=window.innerHeight;
    if(!visible||!(z>=-1&&z<=1&&Math.abs(x)<.985&&y<.98&&y>-.72)){
      tag.hidden=true;return false;
    }
    tag.hidden=false;
    const next=w+':'+h;
    if(!width||next!==screen){
      // Measure only on a new line or orientation change, never on every frame.
      width=tag.offsetWidth||Math.min(174,.49*w);
      height=tag.offsetHeight||(compact?40:54);screen=next;
    }
    const px=(x+1)*w*.5,py=(1-y)*h*.5;
    const side=w<580?10:20;
    const left=clamp(px-width*.5,side,w-width-side);
    const top=py-height-(h<=480?8:11);
    const reserved=compact?(h<=480?73:w<700?142:89):(h<=480?55:w<530?123:82);
    if(top<reserved||py>h-(h<480?48:85)){
      tag.hidden=true;return false;
    }
    tag.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0)';
    tag.style.setProperty('--b9-tail',Math.round(clamp(px-left,16,width-17))+'px');
    tag.style.opacity=String(clamp(opacity,0,1));
    return true;
  }
  return {show,hide,place,suspend(){tag.hidden=true;}};
}
