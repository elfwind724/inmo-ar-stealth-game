// Chapter indices match the five original stops and their existing voice clips.
// A save's step is the number of scenes completed. Do not mutate it here.
export const HERO = Object.freeze({
  name:'林小满', age:19, role:'修理铺学徒',
  bio:'台北一村长大。会补车胎，也会修收录机。想去学录音，跟跑船的爸爸吵了一架。那天船开了，他没去送。'
});

export const CHAPTER_TITLE = '磁带的另一面';

export const CHAPTER = [
  {
    id:'intro', title:'没去送的那班船', objective:'在台北一村听妈妈把话讲完',
    target:{x:-70,z:24,label:'台北一村 · 妈妈'},
    lines:[
      '妈妈｜你爸托人捎了个东西回来。说是给你的。',
      '小满｜空磁带盒？还生气咧？',
      '小满｜我说要去学录音，他问我，录一条街的蛐蛐，哪个把工钱开给你？',
      '妈妈｜翻过来看。你爸写的那两个字，我认了半天。',
      '盒底｜周姨。'
    ],
    reward:'空磁带盒',
    note:'透明盒子裂了道缝。爸爸拿一小截医用胶布，仔仔细细粘好了。'
  },
  {
    id:'market', title:'一趟顺路的买卖', objective:'去街口汽水铺，问周姨磁带在哪儿',
    target:{x:-40,z:4,label:'街口汽水铺 · 周姨'},
    lines:[
      '周姨｜你爸打船上捎了话，磁带要你自己去民生路码头拿。',
      '小满｜拿回来也听不成。屋里的收录机早就不转了。',
      '周姨｜那你师傅下午拆的那一台，是哪个屋里的？',
      '小满｜周姨，你是不是早把我今天的路都安排好了？',
      '周姨｜还漏了一样。捎上这网兜汽水，正好送到你们铺子！'
    ],
    reward:'汽水送货单',
    note:'收货人：老街修理铺。周姨另用铅笔写着：退空瓶，莫丢了网兜。'
  },
  {
    id:'delivery', title:'多出来的一颗螺丝', objective:'把汽水送到修理铺，取回收录机',
    target:{x:-4,z:-38,label:'老街修理铺 · 师傅'},
    lines:[
      '师傅｜换了根皮带。小满，你看桌上，是不是多了颗螺丝？',
      '小满｜师傅，那是你眼镜腿上头的。',
      '师傅｜……难怪今天歪得厉害。来，试下录音。',
      '录音机｜咔。嘶——啵！',
      '师傅｜开瓶盖都录得这清楚。快去，码头上那个穿工作服的拐子替你收着带子。'
    ],
    reward:'修好的录音机',
    note:'师傅用红漆在录音键上点了一下，摸着有个小疙瘩。黑灯瞎火也按不错。'
  },
  {
    id:'dock', title:'跑船人的一面', objective:'到民生路客运码头找拐子取磁带',
    target:{x:64,z:0,label:'民生路码头 · 拐子'},
    lines:[
      '码头拐子｜你是小满？你爸说，绿褂子，背个包，见了人先看人家手上有没有带子。',
      '录音机｜哗啦，哗啦。铁链子一下下磕着船舷。',
      '爸爸的声音｜小满，听见冒？这条船光听响，我就晓得是她。你说这种声音，能不能录下来？',
      '爸爸的声音｜……哎呀。我这不就录下来了。'
    ],
    reward:'爸爸的磁带',
    note:'A 面：船上。B 面的纸签一片空白。拐子说，回信录好了交给他就行。'
  },
  {
    id:'finish', title:'这一面，留给你', objective:'到江边听完 A 面，再给爸爸录一句话',
    target:{x:67,z:9,label:'汉口江边 · 翻面录音'},
    lines:[
      '爸爸的声音｜上回说蛐蛐那句话，我收回。你录的那盘街上的声音，我听得快绞带子了。',
      '爸爸的声音｜有一样不好。隔壁卖冰棒的，我都听到了。就是没听见你。',
      '小满｜我把带子翻过来。手指搁在录音键上，等旁边的人都走了，才按下去。',
      '小满｜爸。是我。',
      '小满｜上回我没去送你。下回你哪天回来？我到码头接你。',
      '录音机｜江风里，汽水瓶口轻轻吹出一个长音。这一次，我没按停。'
    ],
    reward:'小满的录音',
    note:'B 面：汉口，夏天。下一趟船来，托拐子捎给爸爸。'
  }
];

// Journal and live dialogue both get fresh arrays; no persistent changes for replay.
export function chapterLines(index, seenCount=0, played=false) {
  const lines = CHAPTER[index]?.lines?.slice() ?? [];
  if (index===1 && played) {
    lines.splice(4,0,'周姨｜打珠子晓得绕道去找小顺，送汽水就嫌路远？');
  }
  if (index===4 && seenCount>=3) {
    lines.splice(5,0,'小满｜爸，卖冰棒的、过早摊、磨剪子的，我都找齐了。等你回来，咱俩一人录一边。');
  }
  return lines;
}
