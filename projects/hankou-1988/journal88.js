// Hand-held household ledger. No game state lives here: read() is a fresh snapshot.
const pages = {player:'人物',bag:'物品栏',collection:'收藏',challenge:'挑战',skills:'技能',shop:'商店'};
const aliases = {inventory:'bag',collections:'collection',challenges:'challenge',attributes:'player',store:'shop',skill:'skills'};
const cash = value => '¥' + ((Number(value)||0)/100).toFixed(2);
const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const pad = i => String(i).padStart(2,'0');

function el(tag,cls,label) {
 const n=document.createElement(tag); if(cls)n.className='j88-'+cls;
 if(label!=null)n.textContent=String(label);return n;
}
function button(cls,label,fn) {
 const n=el('button',cls,label); n.type='button'; n.onclick=fn; return n;
}
// Art IDs are a closed mapping, never filenames read from a save.
const artwork9 = new Map(Object.entries({
 ice:'ice',mianwo:'mianwo',soda:'soda',noodles:'noodles',oil:'oil',empty:'empty',questBottle:'empty',
 tape0:'box',tape1:'bill',tape2:'radio',tape3:'tape',tape4:'tape',cap:'cap',
 ticket:'ticket',glass:'glass',sounds:'sounds',coupon:'coupon',side:'letter'
}));
function picture9(id,cls){
 const img=el('img',cls);img.alt='';img.src='./art9/'+id+'.webp';
 img.draggable=false;img.decoding='async';return img;
}
function meter(title,v,max) {
 const line=el('label','meter'), p=el('progress');
 p.max=Math.max(1,num(max));p.value=Math.max(0,num(v));
 line.append(el('span','',title),p,el('b','',num(v)+' / '+num(max)));return line;
}
function entry(name,desc,badge) {
 const n=el('article','row'), body=el('div','copy'), title=el('h4','',name);
 if(badge)title.append(el('small','tag',badge));
 body.append(title); if(desc)body.append(el('p','',desc)); n.append(body);return n;
}

export function createJournal88({read=()=>({}),onAction=()=>{},onOpen=()=>{},onClose=()=>{},canOpen=()=>true}={}) {
 let page='player', opener, visible=false, shopVisit=false, oldHUD='', busy=false;
 const hud=button('hud','人物',()=>{if(canOpen())open('player');});
 hud.id='journal88Button';hud.hidden=true;hud.setAttribute('aria-keyshortcuts','J');
 (document.getElementById('goal')||document.body).append(hud);
 const dialog=el('dialog','paper');dialog.id='journal88';
 dialog.setAttribute('aria-labelledby','j88-title');
 const head=el('header','head'), title=el('h2','','随身册');title.id='j88-title';
 const purse=el('span','purse'), back=button('close','回街上',close);
 head.append(title,purse,back);
 const nav=el('nav','tabs'), tabs={};nav.setAttribute('aria-label','随身册目录');
 for(const [key,label] of Object.entries(pages)) {
  const b=button('tab',label,()=>go(key)); b.dataset.tab=key;
  b.setAttribute('aria-controls','j88-sheet');tabs[key]=b;nav.append(b);
 }
 const sheet=el('section','sheet');sheet.id='j88-sheet';sheet.tabIndex=0;
 const status=el('footer','note');status.setAttribute('role','status');
 dialog.append(head,nav,sheet,status);document.body.append(dialog);
 // The native top layer keeps a close look at one item independent of the
 // underlying ledger. Browsing souvenirs never consumes inventory or pays.
 const inspect=el('dialog','inspect'), bin=el('div','specimen'),caption=el('div','legend');
 const count=el('small','count'),label=el('h2','label'),words=el('p','detail'),steps=el('div','steps');
 const previous=button('previous','上一件',()=>flip(-1)),next=button('next','下一件',()=>flip(1));
 const putBack=button('putback','收好',()=>inspect.close());
 inspect.id='j88-inspect9';label.id='j88-thing9';words.id='j88-detail9';
 inspect.setAttribute('aria-labelledby',label.id);inspect.setAttribute('aria-describedby',words.id);
 caption.setAttribute('aria-live','polite');caption.setAttribute('aria-atomic','true');
 previous.setAttribute('aria-keyshortcuts','ArrowLeft');next.setAttribute('aria-keyshortcuts','ArrowRight');
 caption.append(count,label,words);steps.append(previous,putBack,next);inspect.append(bin,caption,steps);document.body.append(inspect);
 let gallery=[],cursor=0,source=null;
 function flip(delta){
  if(!gallery.length)return;
  cursor=(cursor+delta+gallery.length)%gallery.length;
  const x=gallery[cursor];count.textContent=pad(cursor+1)+' / '+pad(gallery.length);
  label.textContent=x.name;words.textContent=x.desc||'';
  const art=picture9(x.image,'closeup');bin.textContent='';bin.append(art);
  previous.hidden=next.hidden=gallery.length<2;
 }
 function illustrate(row,x){
  const image=artwork9.get(x.id);if(!image)return;
  const idx=gallery.length;gallery.push({image,name:x.name,desc:x.desc});
  const thumb=button('inspectKey','',()=>{
    if(inspect.open)return;
    source=thumb;cursor=idx;flip(0);inspect.showModal();putBack.focus({preventScroll:true});
  });
  thumb.dataset.uid='inspect:'+x.id;thumb.setAttribute('aria-label','端详：'+x.name);
  thumb.setAttribute('aria-haspopup','dialog');thumb.append(picture9(image,'thumbnail'));
  row.dataset.art=image;row.append(thumb);
 }
 inspect.addEventListener('keydown',e=>{
  e.stopPropagation();if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'||e.code==='KeyJ'){e.preventDefault();inspect.close();return;}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)flip(e.key==='ArrowLeft'?-1:1);}
 });
 inspect.addEventListener('close',()=>{
  if(inspect.open)return;
  if(dialog.open&&source?.isConnected)source.focus({preventScroll:true});
  source=null;bin.textContent='';
 });

 function paintHUD(v){
  const low=num(v.energy)<=num(v.maxEnergy)*.25;
  const s='人物 '+num(v.level)+'级 · 体力 '+num(v.energy)+' · '+cash(v.money);
  if(s===oldHUD&&hud.dataset.low===String(low))return;
  oldHUD=s;hud.dataset.low=String(low);hud.textContent=s;
  hud.setAttribute('aria-label',s+'，打开随身册，快捷键 J');
 }
 function refresh(){
  const v=read()||{};paintHUD(v);
  if(!dialog.open)return;
  const pos=sheet.scrollTop||0, old=document.activeElement?.dataset?.uid;
  const focusTargets=new Map();gallery=[];sheet.dataset.page=page;
  for(const [key,b] of Object.entries(tabs))b.setAttribute('aria-pressed',String(key===page));
  purse.textContent=cash(v.money)+' · '+num(v.points)+' 技能点';
  status.textContent=v.saved===false?'仅本次有效 · 浏览器未能保存':'本机自动保存 · 不跨浏览器同步';
  sheet.textContent='';sheet.setAttribute('aria-label',pages[page]);
  const heading=(label,right)=>{
   const h=el('h3','heading',label);if(right)h.append(el('small','',right));sheet.append(h);
  };
  const note=t=>sheet.append(el('p','hint',t));
  function control(row,action,data,label,enabled=true){
   const b=button('do',label,()=>{
    if(busy||b.disabled)return;
    busy=true;
    try {
     const out=onAction(action,data.id);
     refresh(); if(out?.message)status.textContent=out.message;
    } finally {busy=false;}
   });
   b.dataset.uid=action+':'+data.id;b.setAttribute('aria-label',label+' · '+data.name);
   b.disabled=!enabled;focusTargets.set(b.dataset.uid,b);row.append(b);
  }
  if(page==='player'){
   const hero=v.hero||{}, intro=el('article','identity'), bio=el('div','bio');
   const photo=el('div','portrait');photo.setAttribute('aria-hidden','true');
   photo.append(picture9('hero-avatar','avatar'));
   bio.append(el('h3','',hero.name||'林小满'),el('strong','', (hero.age||19)+' 岁  /  '+(hero.role||'修理铺学徒')+'  ·  '+num(v.level)+' 级'));
   bio.append(el('p','',hero.bio||'白天修机器，收了工，就带着录音机上街。'));
   intro.append(photo,bio);sheet.append(intro,meter('体力',v.energy,v.maxEnergy),meter('经验',v.xp,v.nextXP));
   if(v.mission)sheet.append(entry(v.mission.title,v.mission.objective,'眼下要紧事'));
   heading('本领','属性');
   for(const a of v.attributes||[])sheet.append(entry(a.name,a.desc,String(a.value)));
   const stats=v.stats||{}, record=el('div','record');
   for(const [key,name] of [['talks','街坊'],['rides','线路'],['plays','玩法'],['wins','赢过的玩法']]){
    const n=el('span','',name);n.append(el('b','',num(stats[key])));record.append(n);
   }
   sheet.append(record);
  }else if(page==='bag'){
   const items=(v.inventory||[]).filter(x=>x.qty>0);
   heading('物品栏',items.length+' 种');sheet.append(meter('体力',v.energy,v.maxEnergy));
   if(items.some(x=>x.returnOnly)&&!(v.nearShop??shopVisit))note('空瓶要带到周姨的汽水铺退。');
   if(!items.length)note('口袋还空着。逛逛街边小店，或帮街坊搭把手。');
   for(const x of items){
    const row=entry(x.name,x.desc,'× '+x.qty);illustrate(row,x);
    control(row,'use',x,x.returnOnly?'退瓶':x.usable?'使用':'暂不可用',x.usable&&(!x.returnOnly||(v.nearShop??shopVisit)));sheet.append(row);
   }
  }else if(page==='shop'){
   const goods=v.shop||[], access=v.nearShop??shopVisit;
   heading('街坊小铺',cash(v.money));
   note(access?'按游戏内价钱结账，买下的东西放进物品栏。':v.shopHint||'先看看货。到周姨的汽水铺，才能买东西和退瓶。');
   for(const x of goods){
    const row=entry(x.name,x.desc,'已有 '+num(x.qty));illustrate(row,x);
    control(row,'buy',x,(access?'买 ':'')+cash(x.price),access&&x.canBuy!==false);
    sheet.append(row);
   }
  }else if(page==='collection'){
   const list=v.collections||[];heading('街巷拾遗',list.filter(x=>x.found).length+' / '+list.length);
   list.forEach((x,i)=>{
    const row=entry(pad(i+1)+'　'+(x.found?x.name:'未收录'),x.found?x.desc:x.hint,x.found?'已收入':'线索');
    row.dataset.found=String(!!x.found);if(x.found)illustrate(row,x);sheet.append(row);
   });
  }else if(page==='challenge'){
   const list=v.challenges||[];heading('街头挑战',list.filter(x=>x.done).length+' / '+list.length);
   note('完成时自动发放奖励，不用回来领取。');
   for(const x of list){
    const row=entry(x.name,x.desc,x.done?'已完成':'进行中');
    sheet.append(row,meter('进度',x.value,x.target));
    if(x.reward)sheet.append(el('p','reward',(x.done?'已得：':'奖励：')+x.reward));
   }
  }else if(page==='skills'){
   heading('学本事',num(v.points)+' 点可用');
   note('升级攒下技能点，选一门本事就能直接学会。');
   for(const x of v.skills||[]){
    const row=entry(x.name,x.desc,x.learned?'已学会':x.requirement||'');
    if(!x.learned)control(row,'learn',x,'学 · '+x.cost+' 点',x.canLearn!==false);
    sheet.append(row);
   }
  }
  sheet.scrollTop=pos;
  if(old){const b=focusTargets.get(old);(b&&!b.disabled?b:sheet).focus({preventScroll:true});}
 }
 function go(key){
  page=pages[key]?key:(aliases[key]||'player');sheet.scrollTop=0;refresh();
 }
 function open(key='player'){
  if(!dialog.open){
   opener=document.activeElement;shopVisit=key==='shop'||key==='store';dialog.showModal();onOpen();
  }
  go(key);tabs[page].focus({preventScroll:true});
 }
 function close(){if(inspect.open)inspect.close();if(dialog.open)dialog.close();}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  if(inspect.open)inspect.close();
  shopVisit=false;onClose();opener?.focus?.({preventScroll:true});opener=null;
 });
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'||e.code==='KeyJ'){e.preventDefault();if(!e.repeat)close();return;}
  if(e.target.dataset?.tab&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
   e.preventDefault();const keys=Object.keys(tabs), i=keys.indexOf(page);
   const next=e.key==='Home'?0:e.key==='End'?keys.length-1:(i+(/Right|Down/.test(e.key)?1:-1)+keys.length)%keys.length;
   go(keys[next]);tabs[page].focus();
  }
 });
 return {open,close,refresh,isOpen:()=>!!dialog.open,showHUD(show=true){
  hud.hidden=!show;if(show&&!visible)refresh();visible=!!show;
 },button:hud,dialog};
}
