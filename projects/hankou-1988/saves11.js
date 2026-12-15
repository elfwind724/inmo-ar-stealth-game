// Existing players keep their original keys. New runs pin a separate namespace
// at boot, so another tab can never start writing the old game into the new slot.
export const SLOT_INDEX11='hankou1988-slot-index-v1';
const ORIGINAL='original';
const OK=id=>id===ORIGINAL||/^s[a-z0-9]{6,40}$/.test(id);
const original=()=>({id:ORIGINAL,label:'原有存档',created:0});
function browserStore11(){try{return globalThis.localStorage||null;}catch{return null;}}
export function createSaveSlots11({base=browserStore11(),now=Date.now,random=Math.random}={}){
 function read(){
  try{
   const raw=JSON.parse(base?.getItem(SLOT_INDEX11)||'null');
   const seen=new Set([ORIGINAL]),list=[original()];
   for(const s of Array.isArray(raw?.list)?raw.list.slice(0,61):[]){
    if(!s||typeof s.id!=='string'||!OK(s.id)||seen.has(s.id))continue;
    seen.add(s.id);
    list.push({id:s.id,label:'存档 '+(list.length+1),created:Number.isFinite(s.created)?Math.max(0,s.created):0});
   }
   return {list,active:seen.has(raw?.active)?raw.active:ORIGINAL};
  }catch{return {list:[original()],active:ORIGINAL};}
 }
 const boot=read().active;
 function scope(id){
  if(!base)return null;
  const p=id===ORIGINAL?'':'hankou1988-scope-v1:'+id+':';
  return {getItem:k=>base.getItem(p+String(k)),setItem:(k,v)=>base.setItem(p+String(k),String(v)),removeItem:k=>base.removeItem(p+String(k))};
 }
 function persist(o){
   if(!base)return {ok:false,message:'浏览器目前不允许保存，旧档没有改动。'};
   try{base.setItem(SLOT_INDEX11,JSON.stringify(o));return {ok:true,id:o.active};}
   catch{return {ok:false,message:'没能写入存档索引。旧进度没有被覆盖。'};}
 }
 return {current:boot,storage:scope(boot),
  list(){return read().list.map(s=>{let step=0;try{step=Math.max(0,Math.min(5,Number(scope(s.id)?.getItem('hankou1988-chapter-v1'))||0));}catch{}
    return {...s,step,active:s.id===boot};});},
  create(){
   const o=read();if(o.list.length>=60)return {ok:false,message:'本机已有很多存档，请先选一个继续。'};
   const prefix='s'+Math.max(1,Math.floor(now())).toString(36)+Math.floor(Math.max(0,Math.min(.999999,random()))*0xffffff).toString(36);
   let id=prefix,index=0;while(o.list.some(s=>s.id===id))id=prefix+(++index).toString(36);
   if(!OK(id))return {ok:false,message:'没能创建新档。旧进度没有改动。'};
   o.list.push({id,label:'存档 '+(o.list.length+1),created:now()});o.active=id;
   return persist(o);
  },
  select(id){const o=read();if(!o.list.some(s=>s.id===id))return {ok:false,message:'没有找到这个存档。'};o.active=id;return persist(o);}
 };
}
