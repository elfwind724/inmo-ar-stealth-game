// 汉口·一九八八 | 小满的随身账。金额统一用分，标价和奖励是玩法数值。
// The story, arcade records and this ledger are separate. Record a stable id, not a timestamp.
export const RPG_KEY='hankou1988-rpg-v1';
const VERSION=1, XP_STEP=30, MAX_STACK=9;
const goods=[
  {id:'ice',name:'绿豆冰棒',price:8,heal:12,desc:'一口咬下去，牙齿都凉了。恢复 12 点体力。'},
  {id:'mianwo',name:'面窝',price:12,heal:20,desc:'边厚心脆，揣在纸包里。恢复 20 点体力。'},
  {id:'soda',name:'滨江牌汽水',price:23,heal:30,desc:'喝完恢复 30 点体力，瓶盖留作纪念。空瓶可退 5 分。'},
  {id:'noodles',name:'摊头热干面',price:36,heal:56,desc:'麻酱拌匀，撒把萝卜丁。恢复 56 点体力。'},
  {id:'oil',name:'链条油',price:45,once:true,desc:'在行囊里给自行车上油，永久提升 8% 骑速。仅用一次。'},
  {id:'empty',name:'空汽水瓶',desc:'交还汽水铺，取回 5 分押金。',returnOnly:true}
];
const skills=[
  {id:'stride',name:'走街串巷',cost:1,desc:'脚下轻快，步行与小跑速度提高 12%。',requirement:'无门槛',ok:()=>true},
  {id:'bargain',name:'熟客价',cost:1,desc:'跟街坊混熟了，买东西打八折，零头按分四舍五入。',requirement:'人缘 ≥ 2',ok:a=>a.friends>=2},
  {id:'gear',name:'调紧车链',cost:1,desc:'骑车速度提高 15%，可与链条油叠加。',requirement:'手艺 ≥ 2',ok:a=>a.craft>=2},
  {id:'stout',name:'脚板扎实',cost:1,desc:'体力上限增加 25，立刻补足体力。',requirement:'阅历等级 ≥ 2',ok:a=>a.level>=2},
  {id:'lunch',name:'过早讲究',cost:1,desc:'精打细算，所有食物和饮料多恢复一半体力。',requirement:'阅历等级 ≥ 3',ok:a=>a.level>=3}
];
const stories=[
  ['空磁带盒','透明盒盖上有道裂纹。爸爸随身带的磁带去了哪？'],
  ['汽水送货单','皱巴巴的纸上留着一圈瓶底的水印。'],
  ['修好的录音机','按下放音键，机芯终于转起来了。'],
  ['爸爸的磁带','A 面里有江上的声音，B 面还空着。'],
  ['小满的录音','这一回，换我在磁带里跟爸爸说话。']
];
const souvenirs=[
  ...stories.map(([name,desc],i)=>['tape'+i,name,desc,'完成第 '+(i+1)+' 段故事',s=>s.chapters>i]),
  ['cap','汽水瓶盖','扣在桌上轻轻一弹，叮地跳了两下。','买一瓶汽水并喝完',s=>s.sodas>0],
  ['ticket','剪过角的车船票','拇指印旁的油墨已经糊了。','搭乘一次公共交通',s=>s.rides>0],
  ['glass','彩色玻璃珠','对着太阳看，像一截拧弯的彩带。','和小伙伴打完一局弹珠',s=>s.marbles],
  ['sounds','街声索引','过早摊、绿豆冰棒、磨剪子。一闭眼，整条街都在。','听全三处街声',s=>s.voices>=3],
  ['coupon','周姨的老票样','武汉市地方粮票 · 半市斤。周姨说，留一张当记性。','把修理铺的两只空瓶送回周姨手里',s=>s.returned],
  ['side','手写谢条','字写得歪歪扭扭：多亏你帮忙。','完成一件街坊委托',s=>s.sides>=1]
];
// id, name, instructions, stat, goal, bonus fen, bonus XP.
const challenges=[
  ['round','不打不相识','完整体验一种小游戏。','plays',1,6,5],
  ['top','露一手','在一种小游戏中取胜。','wins',1,15,10],
  ['voices','耳朵蛮尖','收齐三段不同的街声。','voices',3,20,15],
  ['help','搭把手','办完一件街坊委托。','sides',1,10,10],
  ['streets','熟门熟路','走访三个不同的地方。','visits',3,12,10],
  ['story','把话说完','走完五段故事。','chapters',5,30,20],
  ['trinkets','宝贝伢','收进六件不同的纪念物。','found',6,15,10]
];
const types={chapter:'chapters',side:'sides',visit:'visits',talk:'talks',ride:'rides',voice:'voices',play:'plays',win:'wins',shop:'shops'};
const rewards={chapter:[12,12],side:[30,18],visit:[0,4],talk:[0,4],ride:[0,2],voice:[0,6],play:[0,6],win:[12,10],shop:[0,2]};
const stable=id=>typeof id==='string' && id.length>0 && id.length<=80 && !/[\u0000-\u001f]/u.test(id);
const integer=(v,d=0,max=999999)=>Number.isSafeInteger(v)?Math.min(max,Math.max(0,v)):d;
const has=(a,k)=>Object.prototype.hasOwnProperty.call(a,k);
const unique=(v,allowed=stable)=>Array.isArray(v)?[...new Set(v.filter(allowed))].slice(0,512):[];
const maxEnergy=s=>s.skills.includes('stout')?125:100;
const level=s=>1+Math.floor(s.xp/XP_STEP);
const available=s=>level(s)-skills.filter(k=>s.skills.includes(k.id)).reduce((n,k)=>n+k.cost,0);
function normalize(data){
  const r=data&&typeof data==='object'?data:{};
  const s={v:VERSION,money:integer(r.money,150),xp:integer(r.xp),oil:r.oil===true,carrying:r.carrying===true,
    items:{},skills:[],events:{},paid:unique(r.paid,id=>challenges.some(c=>c[0]===id))};
  for(const id of Object.keys(types)) s.events[id]=unique(r.events?.[id]);
  for(const k of goods) s.items[k.id]=integer(r.items?.[k.id],k.id==='mianwo'?1:0,k.once?1:MAX_STACK);
  if(s.oil)s.items.oil=0;
  if(s.events.side.includes('bottles'))s.carrying=false;
  s.skills=unique(r.skills,id=>skills.some(k=>k.id===id)).slice(0,level(s));
  s.energy=integer(r.energy,75,maxEnergy(s));
  return s;
}
function counts(s){
  const stats={};
  for(const [id,key] of Object.entries(types))stats[key]=s.events[id].length;
  stats.sodas=s.events.shop.includes('used:soda')?1:0;
  stats.returned=s.events.side.includes('bottles');
  stats.marbles=s.events.play.some(id=>/marble|弹珠|珠子/i.test(id));
  stats.found=souvenirs.filter(k=>k[4](stats)).length;
  return stats;
}
function attrs(s,v=counts(s)){
  return {level:level(s),friends:1+v.talks+v.sides+Math.floor(v.chapters/2),
    craft:1+v.plays+v.wins+Math.floor(v.chapters/3)};
}
function motion(s){
  const low=s.energy<15?.9:1;
  return {energy:s.energy,maxEnergy:maxEnergy(s),speed:low*(s.skills.includes('stride')?1.12:1),
    bikeSpeed:1+(s.skills.includes('gear')?.15:0)+(s.oil?.08:0)};
}
const priceOf=(s,k)=>k.returnOnly?0:s.skills.includes('bargain')?Math.round(k.price*.8):k.price;
const limit=(s,k)=>s.items[k.id]>=(k.once?1:MAX_STACK)||(k.once&&s.oil);
const result=(ok,message)=>({ok,message});
function record(s,type,id){
  if(!has(types,type)||!stable(id)||s.events[type].includes(id)||s.events[type].length>=512)return false;
  s.events[type].push(id);
  const [cash,xp]=rewards[type];s.money+=cash;s.xp+=xp;
  return true;
}
function settle(s,previous){
  const stats=counts(s),notes=[];
  for(const [id,name,,key,goal,fen,xp] of challenges){
    if(stats[key]>=goal&&!s.paid.includes(id)){
      s.money+=fen;s.xp+=xp;s.paid.push(id);notes.push('挑战「'+name+'」');
    }
  }
  if(level(s)>level(previous))notes.push('升至 '+level(s)+' 级');
  if(s.money>previous.money)notes.push('零钱 +'+(s.money-previous.money)+' 分');
  if(s.xp>previous.xp)notes.push('阅历 +'+(s.xp-previous.xp));
  return notes;
}
function snapshot(s){
  const stats=counts(s),a=attrs(s,stats),points=available(s);
  const stock=goods.map(k=>{
    const qty=s.items[k.id],price=priceOf(s,k);
    const usable=!!qty&&(!k.heal||s.energy<maxEnergy(s))&&(k.id!=='soda'||s.items.empty<MAX_STACK);
    const canBuy=!k.returnOnly&&!limit(s,k)&&s.money>=price;
    const desc=k.heal&&s.skills.includes('lunch')?k.desc.replace(/恢复 (\d+) 点/,'恢复 '+(k.heal*1.5)+' 点'):k.desc;
    return {id:k.id,name:k.name,desc,qty,price,usable,canBuy,returnOnly:k.returnOnly};
  });
  const bottle=stats.returned?'done':s.carrying?'held':'none';
  const inventory=stock.filter(k=>k.qty>0);
  if(bottle==='held')inventory.push({id:'questBottle',name:'修理铺的空汽水瓶',qty:2,desc:'周姨托你带回街口的两只瓶子，别跟自己的混了。',usable:false});
  return {...motion(s),bottle,money:s.money,level:a.level,xp:s.xp%XP_STEP,nextXP:XP_STEP,points,stats,
    attributes:[
      {id:'friends',name:'人缘',value:a.friends,desc:'多跟不同街坊搭话、帮忙，解锁熟客价。'},
      {id:'craft',name:'手艺',value:a.craft,desc:'体验小游戏和赢下比赛，解锁调车技能。'},
      {id:'stamina',name:'体力',value:s.energy,desc:'不足 15 点时步速下降一成；吃东西恢复。'}
    ],
    shop:stock.filter(k=>!k.returnOnly), inventory,
    skills:skills.map(({ok,...k})=>{
      const learned=s.skills.includes(k.id);
      return {...k,learned,canLearn:!learned&&points>=k.cost&&ok(a)};
    }),
    collections:souvenirs.map(([id,name,desc,hint,test])=>{
      const found=!!test(stats);
      return {id,name:found?name:'未入册',desc:found?desc:hint,hint,found};
    }),
    challenges:challenges.map(([id,name,desc,key,target,fen,xp])=>({
      id,name,desc,value:Math.min(stats[key],target),target,done:s.paid.includes(id),reward:fen+' 分 · 阅历 +'+xp
    }))
  };
}
function browserStore(){try{return globalThis.localStorage||null;}catch{return null;}}
export function createRPG88({storage=browserStore(),key=RPG_KEY}={}){
  let state=normalize(),raw,locked=false;
  function refresh(){
    if(!storage)return;
    let text;
    try{text=storage.getItem(key);}catch{storage=null;return;}
    if(text===raw)return;
    let data;
    try{data=JSON.parse(text);}catch{data=null;}
    locked=!!data&&Number(data.v)>VERSION;
    state=normalize(data);raw=text;
  }
  refresh();
  // One durable write covers money, inventory, unlocks and the one-time reward ledger.
  function commit(apply){
    refresh();
    if(locked)return result(false,'此存档来自更新版本，请刷新游戏。');
    const next=normalize(state);
    const out=apply(next);
    if(!out.ok)return out;
    const notes=settle(next,state);
    if(storage){
      const text=JSON.stringify(next);
      try{storage.setItem(key,text);raw=text;}catch{
        if(raw!=null)return result(false,'本机存档空间不足，本次未扣款。');
        storage=null;
      }
    }
    state=next;
    if(!storage)notes.push('仅本页有效');
    return result(true,[out.message,...notes].filter(Boolean).join(' · '));
  }
  return {
    view(){return {...snapshot(state),saved:!!storage&&!locked};},
    motion(){return motion(state);},
    event(type,id){
      if(typeof id==='number'&&Number.isSafeInteger(id))id=String(id);
      if(typeof type!=='string'||!has(types,type)||!stable(id))return result(false,'未识别的记录');
      if(state.events[type].includes(id))return result(false,'');
      return commit(s=>{
        if(type==='win')record(s,'play',id);
        return record(s,type,id)?result(true,type==='side'?'委托办妥了':''):result(false,'');
      });
    },
    pickupBottle(){
      return commit(s=>{
        if(s.carrying||s.events.side.includes('bottles'))return result(false,'这两只瓶子已经取过了。');
        s.carrying=true;
        return result(true,'把两只空瓶捎回周姨的汽水铺。');
      });
    },
    returnBottle(){
      return commit(s=>{
        if(!s.carrying||!record(s,'side','bottles'))return result(false,'没有要交给周姨的瓶子。');
        s.carrying=false;
        return result(true,'交还两只空瓶 · 收下周姨的老票样');
      });
    },
    trip(id,fare){
      return commit(s=>{
        if(!stable(id)||!Number.isSafeInteger(fare)||fare<0)return result(false,'车票无效');
        if(s.money<fare)return result(false,'零钱不够，步行或骑车也能到。');
        s.money-=fare;if(fare>0)record(s,'ride',id);
        return result(true,fare?'车船票 −'+fare+' 分':'免票');
      });
    },
    buy(id){
      return commit(s=>{
        const k=goods.find(o=>o.id===id&&!o.returnOnly);
        if(!k)return result(false,'没有这种货');
        if(limit(s,k))return result(false,k.once?'已经买过了':'纸包放不下了');
        const price=priceOf(s,k);
        if(s.money<price)return result(false,'零钱不够，先帮街坊办件事吧。');
        s.money-=price;s.items[id]++;record(s,'shop','bought:'+id);
        return result(true,k.name+' 已装好 · −'+price+' 分');
      });
    },
    use(id){
      return commit(s=>{
        const k=goods.find(o=>o.id===id);
        if(!k||!s.items[id])return result(false,'行囊里没有这件东西');
        if(id==='empty'){s.items.empty--;s.money+=5;return result(true,'退回空瓶');}
        if(id==='oil'){s.items.oil--;s.oil=true;return result(true,'链条上好了油 · 骑速 +8%');}
        if(id==='soda'&&s.items.empty>=MAX_STACK)return result(false,'先退掉几个空瓶吧。');
        if(s.energy>=maxEnergy(s))return result(false,'体力已满，留到饿了再吃。');
        const gain=Math.min(maxEnergy(s)-s.energy,k.heal*(s.skills.includes('lunch')?1.5:1));
        s.items[id]--;s.energy+=gain;
        if(id==='soda'){s.items.empty++;record(s,'shop','used:soda');}
        return result(true,k.name+' · 体力 +'+gain);
      });
    },
    learn(id){
      return commit(s=>{
        const k=skills.find(o=>o.id===id);
        if(!k||s.skills.includes(id))return result(false,'不能重复学习');
        if(!k.ok(attrs(s)))return result(false,k.requirement);
        if(available(s)<k.cost)return result(false,'升级后再来学');
        s.skills.push(id);
        if(id==='stout')s.energy=maxEnergy(s);
        return result(true,'学会了「'+k.name+'」');
      });
    },
    tire(amount){
      if(!Number.isSafeInteger(amount)||amount<=0||!state.energy)return result(false,'');
      return commit(s=>{s.energy=Math.max(0,s.energy-amount);return result(true,'');});
    }
  };
}
