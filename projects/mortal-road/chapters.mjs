// Original game dialogue. Novel chronology is used as reference; trials and controls are adaptation.
export const chapters=[
 {id:'village',num:'壹',title:'山边小村',tech:'尚未入门',task:'出门见三叔',place:'镜州 · 山村',desc:'去院门口，三叔在等你。',color:['#333925','#6a7450','#bba779'],start:[111,760],end:[484,368],
  intro:[['韩母','路上饿了，就掰一半吃。另一半留到天黑。'],['韩立','三叔说，若能进七玄门，家里也许就能宽裕一点。']],
  exit:[['三叔','走，先去青牛镇。上了山，不用争第一个，顾好脚下。']],kind:'travel',stops:[[270,592,'家门'],[484,368,'村口 · 三叔']]},
 {id:'town',num:'贰',title:'青牛镇',tech:'尚未入门',place:'青牛镇 · 酒楼外',desc:'走到酒楼门前，再去找插黑旗的马车。',start:[113,763],end:[501,285],color:['#3b3a32','#6b6851','#ba9b69'],
  intro:[['三叔','这几日先住在镇上。看见七玄门来接人的马车，再过去。']],exit:[['领路弟子','上车。进了山门，自有堂主告诉你们怎么考。']],kind:'travel',stops:[[282,525,'酒楼'],[501,285,'七玄门马车']]},
 {id:'cliff',num:'叁',title:'炼骨崖',tech:'凡人 · 无法术',place:'七玄门 · 山脚',desc:'穿竹林，过岩壁，到崖下抓住麻绳。',start:[102,795],end:[557,239],color:['#303b33','#547063','#b6af7e'],
  intro:[['岳堂主','竹林、岩壁、山崖。正午前登顶，才算通过正式考核。表现好的，门里也会留作记名。'],['韩立','我不跟舞岩抢那根绳。找一条能走通的路。']],
  exit:[['领路弟子','正午已到，你没能赶上正式入门。先别下山，有位长辈想见你。']],kind:'trial',stops:[[247,622,'竹林出口'],[413,422,'岩壁石阶'],[557,239,'崖下麻绳']]},
 {id:'valley',num:'肆',title:'神手谷',tech:'墨大夫座下 · 记名',place:'七玄门 · 神手谷',desc:'按墨大夫的交代收齐三株药草，再到石案交药。',start:[130,761],end:[532,255],color:['#2e4235','#60815c','#bbc38a'],
  intro:[['墨大夫','韩立，张铁，从今日起你们先记在我名下。先认药，再练一套口诀。'],['张铁','我去收拾屋子。韩立，石案旁边我给你留了盏灯。']],
  exit:[['墨大夫','药没认错。坐下来，慢慢听第一层口诀。半年之后，我来看你们各自练得怎样。']],kind:'gather',stops:[[233,566,'药畦'],[364,623,'石根'],[472,382,'谷中台阶'],[532,255,'石案 · 墨大夫']]},
 {id:'practice',num:'伍',title:'无名口诀',tech:'修习第一层',place:'神手谷 · 夜',desc:'到静坐石边停步并调息，三次气息平稳后去复试。',start:[121,758],end:[522,250],color:['#242d35','#47576a','#a9a79f'],
  intro:[['韩立','口诀记住了，真坐下来，气息却老是散。先把步子停稳。']],
  exit:[['墨大夫','这一关算你过了。从今天起，你是我正式收下的弟子。'],['韩立','总算有了第一步。往后的路，还得自己摸索。']],kind:'meditate',stops:[[352,489,'静坐石'],[522,250,'墨大夫 · 复试']]},
 {id:'bottle',num:'陆',title:'神秘瓶子',tech:'已习无名口诀第一层',place:'赤水峰 · 山道',desc:'沿山道去看张铁练功。留意路边有什么。',start:[115,776],end:[523,268],color:['#364143','#6d7766','#c2b18a'],
  intro:[['韩立','张铁这时该在瀑布下练功。去看看他撑多久。']],exit:[['韩立','原来刚才绊住脚的是个瓶子。擦干净还挺好看，可这盖子纹丝不动。']],kind:'discovery',stops:[[274,620,'通往赤水峰'],[523,268,'拾取泥里的小瓶']]}
];
export const SAVE='mortal-qixuan-v1';
export function tech(index){return index<3?'凡人 · 无法术':index===3?'记名 · 识药':index===4?'修习 · 无名口诀':'入门 · 调息';}
export function readSave(raw){try{const v=JSON.parse(raw||'{}');return Number.isInteger(v.chapter)&&v.chapter>=0&&v.chapter<=chapters.length?v.chapter:0;}catch{return 0;}}
export function objective(g){
 if(g.chapter.kind==='gather'&&g.n<3)return '拾取药草 '+g.n+'/3';
 if(g.chapter.kind==='meditate'&&g.n<3)return '停步调息 '+g.n+'/3';
 return g.chapter.desc;
}
export function createState(index=0){
 const chapter=chapters[index]??chapters[0];
 return {chapter,index,x:chapter.start[0],y:chapter.start[1],n:0,marker:0,stamina:100,t:0,hit:0,breath:0,rope:0,taken:new Set(),dir:1,walk:0,finished:false};
}
export function canFinish(g){
 if((g.chapter.kind==='gather'||g.chapter.kind==='meditate')&&g.n<3)return false;
 return g.marker===g.chapter.stops.length-1;
}
