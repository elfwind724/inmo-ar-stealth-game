/* Team Protocol / HUD & tournament lobby. No renderer or gameplay state lives here. */
const pad = n => ('0' + Math.floor(Math.max(0,Number(n)||0))).slice(-2);
const clamp = (v,min,max) => Math.min(max,Math.max(min,Number(v)||0));
const clock = seconds => {
  const s = Math.floor(Number(seconds)||0);
  return (s>=3600?Math.floor(s/3600)+':':'') + pad(s/60%60) + ':' + pad(s%60);
};
const safe = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text = (node, str) => { const v = String(str); if(node.textContent!==v) node.textContent=v; };
const flag = (node, attr, val) => { if (node.hasAttribute(attr)!==!!val) node.toggleAttribute(attr,!!val); };
const visible = (node, val) => { if(node.hidden===!!val) node.hidden=!val; };
const value = (node, name, s) => { if(node.style.getPropertyValue(name)!==s) node.style.setProperty(name, s); };
const paths = {
  brand:'<path d="m3 15 9-11 9 11-9 5Z"/><path fill="currentColor" stroke="none" d="m13 8-5 6h3l-1 3 6-6h-4z"/>',
  audio:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  settings:'<path d="M3 6h8m4 0h6M3 12h2m4 0h12M3 18h10m4 0h4"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
  arrow:'<path d="M3 12h17M13 5l7 7-7 7"/>',
  back:'<path d="M21 12H4m7-7-7 7 7 7"/>',
  go:'<path d="m5 4 8 8-8 8m9-16 8 8-8 8" stroke-width="3"/>',
  shield:'<path d="m12 2 9 4-2 10-7 6-7-6L3 6z"/><path d="M12 7v10m-5-5h10"/>',
  energy:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  bot:'<circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a7 5 0 0 1 14 0v2M16 4a3.4 3.4 0 0 1 0 6m2 3q4 0 4 6"/>',
  reload:'<path d="M4 8a9 9 0 1 1 0 8M4 3v6h6"/><path fill="currentColor" stroke="none" d="m13 7-5 6h3v4l5-6h-3z"/>',
  use:'<path d="m5 11 7-7 7 7m-14 7 7-7 7 7"/>',
  aim:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.8"/><circle cx="12" cy="12" r=".5"/>',
  fire:'<circle cx="12" cy="12" r="9" stroke-dasharray="11.1 3.05"/><path stroke="none" fill="currentColor" d="m13.7 4.8-7.6 8.7h5.2l-.9 5.7 7.6-8.7h-5.2z"/>',
  retry:'<path d="M4 7a9 9 0 1 1 0 10M4 2v6h6"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  keyboard:'<rect x="1.5" y="5" width="21" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8"/>',
  phone:'<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5 10v4m13-3v2"/>'
};
const icon = (k,cls='') => '<svg class="at-ic '+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';

// A single sports bonus can be active. Game time, not the wall clock, drives
// the countdown, so pausing, retries and refreshing a perk stay in sync.
const buffTypes={
  speed:{glyph:'go',name:'疾跑',color:'#c5ff56',duration:10},
  shield:{glyph:'shield',name:'护盾',color:'#66e3ff',duration:9},
  refill:{glyph:'reload',name:'快充',color:'#ffbc53',duration:12}
};

/* An original dusk poster, not a model of an actual workplace. Every row of
   cyan or amber panes is a stage of the virtual office tournament. */
function towerArt(){
  function facade(cols,width,side){
    const shades=side?['#146189','#318dbc','#488fb0','#17577d','#458aab']:['#214267','#2c5f83','#1f507c','#285982','#153c66'];
    const warm=['#ffcb84','#ffe5a2','#ffae71'];
    const step=width/cols, rows=[];
    for(let row=0;row<10;row++){
      const windows=[];
      for(let c=0;c<cols;c++){
        const n=(row*7+c*13+Math.floor(c/2)*5+(side?6:1))%19;
        const lit=n%5===1 || (row>5&&n%3===0) || row===9 || (row===2&&side&&c<3);
        const col=lit?warm[n%3]:shades[n%5];
        const furnishing=n%5===0?'plant':n%3===0?'shade':'desk';
        windows.push(`<g transform="translate(${(c*step+2).toFixed(1)} 3)">
          <path fill="${col}" d="M0 0h${step-4}v36H0Z"/>
          <path fill="#ecf7fa" opacity="${lit?.87:.29}" d="M3 3h${step-11}v2H3Z"/>
          <use href="#at-${furnishing}" fill="${lit?'#925644':'#0c274b'}" opacity="${lit?.78:.37}"/>
          <path d="M0 10h${step-4}" stroke="#0b2348" opacity=".5"/>
        </g>`);
      }
      rows.push(`<g transform="translate(0 ${row*47})">${windows.join('')}
        <path d="M0 40h${width}v6H0Z" fill="${side?'#90bdd2':'#547697'}"/>
        <path d="M0 39h${width}" stroke="${side?'#ffecbb':'#9cbcd2'}" stroke-width="2"/>
      </g>`);
    }
    return `<path d="M0 0h${width}v470H0Z" fill="#11294b"/>${rows.join('')}
      <path d="M0 0h${width}v470H0Z" fill="url(#at-glass)" opacity=".38"/>
      <path d="M0 0v470m${width/2} 0V0m${width/2} 0v470" stroke="${side?'#b0d2d5':'#7697ae'}" stroke-width="6"/>
      <path d="M0-9h${width}v11H0Z" fill="${side?'#dbd9ce':'#8da3aa'}"/>`;
  }
  const city=Array.from({length:16},(_,i)=>{
    const x=53+i*48, y=332+Math.round(60*Math.sin(i*2.1))+((i*17)%130);
    return `<g transform="translate(${x} ${y})"><path d="M0 0h44v360H0Z" fill="#334c7c"/>
      <path d="M0 0h29v360H0Z" fill="#55759a"/><path d="M6 14v282m15-282v282" stroke="#e9b16d" stroke-width="7" stroke-dasharray="4 12" opacity=".68"/></g>`;
  }).join('');
  const trees=[[139,681,.81],[182,692,.82],[238,729,1.03],[288,746,.71],[660,730,.72],[712,712,1.12],[752,689,.85]];
  return `<svg class="at-tower" aria-hidden="true" viewBox="0 0 890 880" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="at-sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#abe2f0"/><stop offset=".36" stop-color="#ffe5b0"/><stop offset=".56" stop-color="#ff985c"/><stop offset="1" stop-color="#94739b"/></linearGradient>
      <linearGradient id="at-glass" x1="0" y1=".3" x2="1" y2=".9"><stop stop-color="#e7feff" stop-opacity="0"/><stop offset=".31" stop-color="#cfeeff" stop-opacity=".5"/><stop offset=".32" stop-color="#f5fcff"/><stop offset=".49" stop-color="#aaf6ff" stop-opacity=".58"/><stop offset=".5" stop-color="#0a3064" stop-opacity=".4"/><stop offset="1" stop-color="#061832"/></linearGradient>
      <clipPath id="at-disc"><circle cx="457" cy="393" r="337"/></clipPath>
      <g id="at-desk"><path d="M0 26h28v3H0Zm5-1v-8h12v7h-4v2h-4v-2h-4ZM1 29h2v7H1Zm22 0h2v7h-2Z"/></g>
      <g id="at-plant"><path d="M10 28h10l-1 8h-8Zm5-1c-1-10-12-3-13-13 6 0 12 2 13 7-2-6-2-12 2-16 5 8-3 14 0 17q4-11 11-10c0 9-9 7-11 15Z"/></g>
      <g id="at-shade"><path d="M0 0h28v20H0Z" opacity=".54"/><path d="M0 4h28M0 9h28M0 14h28M0 19h28" stroke="#d8eff3" stroke-width="2" opacity=".57"/></g>
      <g id="at-tree"><path d="M0 0l-2-75m3 48L-21-58M0-35l18-44" stroke="#132840" stroke-width="6"/>
        <path d="M-27-42q-26-4-8-36-6-17 13-21 12-34 42-13 18 3 14 23 28 15 2 42-25 17-36 6-8 8-27-1Z" fill="#164456"/>
        <path d="M-38-74q-3-21 14-27 13-32 40-14 23 5 14 22-15-10-24 12-21-12-44 7Z" fill="#328c79"/>
        <path d="M-23-99q17-33 44-11-16-3-29 13Z" fill="#c9d484"/></g>
    </defs>
    <g clip-path="url(#at-disc)">
      <circle cx="457" cy="393" r="337" fill="url(#at-sky)"/>
      <circle cx="669" cy="238" r="76" fill="#fff5c3"/>
      <path d="M76 231q23-18 75-8 25-55 96-28l94 11 22 18Zm468-86q20-19 83-11 17-21 82-8l106 22Z" fill="#fff3d7" opacity=".74"/>
      <path d="m47 404 179-118 38 37 52-4 102-45 102 87 108-64 44 6 99-58 105 159Z" fill="#c48388" opacity=".66"/>
      <path d="M75 399 249 325l39 29 120-6 187 25 200-80v196H75Z" fill="#7386a6" opacity=".88"/>
      ${city}
      <path d="M0 573h890v237H0z" fill="#102d56"/>
      <path d="M89 593h690M60 614h780" stroke="#698ba5" stroke-width="4"/>
    </g>
    <path d="M97 702 444 609 815 693 461 836Z" fill="#0c2447"/>
    <path d="M97 683 439 580 809 680 461 817Z" fill="#56789c" stroke="#a3ced8" stroke-width="3"/>
    <path d="m97 687 367 131 347-135M270 735l110-43m-24 75 134-42m150 14-98-46" stroke="#cbd9c3" stroke-width="4"/>
    <path d="M216 225 439 153 696 220 472 291Z" fill="#cfd5cf" stroke="#152e58" stroke-width="4"/>
    <path d="M298 211 443 167 613 212 473 256Z" fill="#7d9ca8"/>
    <path d="M337 162 448 130 552 155 440 190Z" fill="#d7e9e6"/>
    <path d="M337 162v54l103 28v-54Z" fill="#56728e"/><path d="M440 190v54l112-35v-54Z" fill="#9eb7bd"/>
    <path d="M365 179v37m14-33v37m14-33v37m92-35v33m13-38v35m13-39v35M424 136V81" stroke="#334b67" stroke-width="5"/>
    <path d="M424 84v-9" stroke="#ff7356" stroke-width="6"/>
    <g transform="matrix(1 .2578 0 1 216 225)">${facade(8,256,false)}
      <path d="M0 421h256v6H0Z" fill="#dbecf0"/>
      <path d="M69 426h116v46H69Z" fill="#091d40"/>
      <path d="M78 470v-36h99v36" fill="#fada9c"/>
      <path d="M78 436h101m-74 0v35m23-35v35m24-35v35" stroke="#3f5875" stroke-width="4"/>
      <path d="M61 419h136l-25 15H37Z" fill="#94c0d1"/><path d="M37 434h135v7H37Z" fill="#163a60"/>
    </g>
    <g transform="matrix(1 -.317 0 1 472 291)">${facade(7,224,true)}
      <path d="M18 12h186v39H18Z" fill="#0b2350"/>
      <text x="111" y="39" text-anchor="middle" font-family="Arial,sans-serif" letter-spacing="2" font-weight="900" font-size="21" fill="#fff5cb">PAINT CUP</text>
    </g>
    <path d="M472 284v477" stroke="#b9d2d9" stroke-width="7"/>
    <g transform="translate(237 257) skewY(14)">
      <path d="M0 0h85v173l-42-22L0 173Z" fill="#112869" stroke="#e7feff" stroke-width="2"/>
      <path d="M0 0h85v9H0ZM16 128h54v6H16Z" fill="#cfff4e"/>
      <text x="41" y="68" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="50" fill="#fffbed">10</text>
      <text x="43" y="103" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="14" fill="#d2ff4e">FLOORS</text>
    </g>
    ${trees.map(([x,y,s])=>`<use href="#at-tree" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
    <path d="M393 783v-97h-26m249 66v-93h21" stroke="#0b244d" stroke-width="5"/>
    <path d="M365 686h22m231-27h22" stroke="#ffea95" stroke-width="7"/>
    <path d="M156 726 320 786m267-5 138-53" stroke="#d2ff4e" stroke-width="3" stroke-dasharray="17 7"/>
  </svg>`;
}

function prizeArt(){
  return `<svg class="at-prize" aria-hidden="true" viewBox="0 0 660 510" fill="none">
    <defs>
      <linearGradient id="at-lens" x2="1" y2="1"><stop stop-color="#192064"/><stop offset=".42" stop-color="#316ade"/><stop offset=".5" stop-color="#73cdec"/><stop offset=".54" stop-color="#4272e5"/><stop offset="1" stop-color="#0c1840"/></linearGradient>
    </defs>
    <circle cx="330" cy="254" r="220" fill="#2d50ed" opacity=".82"/><circle cx="330" cy="254" r="201" stroke="#cfff4f" stroke-width="2" stroke-dasharray="2 9"/>
    <circle cx="330" cy="254" r="166" fill="#dcff57"/><path d="m110 128 38 22m354 210 38 22M110 382l38-22m354-210 38-22" stroke="#fff" stroke-width="8"/>
    <ellipse cx="327" cy="363" rx="151" ry="24" fill="#0e1d57" opacity=".3"/>
    <g transform="rotate(-9 330 250)" stroke-linejoin="round">
      <path d="M71 208 270 115h38l10 21-187 90m452-3-121-91 3-17 30 1 101 83" stroke="#d9f5ff" stroke-width="9" fill="#081333"/>
      <path d="m72 190 192-4q66 20 119 0h208l-6 39-18 8-13 76q-2 29-55 39h-85q-50 3-67-75c-8-36-38-36-45 0q-16 78-67 75H150q-50-6-55-39l-10-76-16-7Z" fill="#0a1540" stroke="#d6f3ff" stroke-width="6"/>
      <path d="M112 222q94-5 166 5l-18 75q-4 18-40 21h-62q-36-3-38-24Z M371 227q80-10 167-5l-9 77q-4 21-38 24h-62q-31 0-39-21Z" fill="url(#at-lens)" stroke="#6095f2" stroke-width="6"/>
      <path d="m126 229 80 88m-54-88 78 88m157-80 69 75m-38-83 73 78" opacity=".4" stroke="#acfdff" stroke-width="8"/>
      <circle cx="326" cy="213" r="12" fill="#2147a5" stroke="#9de9ff" stroke-width="4"/><circle cx="326" cy="213" r="4" fill="white"/>
      <path d="M82 201h34m417 0h40" stroke="#eaff82" stroke-width="5"/>
    </g></svg>`;
}

function prizePlate(){
  return `<div class="at-prize at-prize-plate">${prizeArt()}<img class="at-prize-photo" data-paint-art src="./art/future-prize.webp" alt="黑色 Future 空间眼镜的原创领奖插画" decoding="async"></div>`;
}
function touchButton(id,label,ic){
  return `<button type="button" id="${id}" aria-label="${label}">${icon(ic)}<span>${label}</span></button>`;
}
function hud(){
  return `<div class="at-hud" hidden>
    <div class="at-rim"></div>
    <div class="at-bull" hidden><span>胸牌正中</span> <b>+35</b></div><div class="at-loot-prompt" role="status" hidden>
      <div class="at-drop-card" data-drop="gear" hidden>
        <div class="at-drop-head"><strong></strong><small></small></div><div class="at-drop-stats"></div><div class="at-drop-hint"></div>
      </div>
      <div class="at-drop-card" data-drop="buff" hidden>
        <div class="at-drop-head"><strong></strong><small></small></div><div class="at-drop-stats"></div><div class="at-drop-hint"></div>
      </div>
      <b class="at-drop-toast" hidden></b>
    </div>
    <div class="at-stage">
      <div class="at-floor"><b></b><strong></strong><span>${icon('bot')}<em></em></span></div>
      <div class="at-bars">
        <div class="at-meter at-health" aria-label="剩余护盾">${icon('shield')}<strong>100</strong><i><s></s></i></div>
        <div class="at-meter at-cell" aria-label="彩量">${icon('energy')}<strong>18</strong><i><s></s></i></div>
      </div>
      <div class="at-buffs" role="list" aria-label="限时加成" aria-live="off" hidden>
        <div class="at-buff" role="listitem" hidden>
          <span class="at-buff-dial" aria-hidden="true">
            <svg class="at-buff-ring" viewBox="0 0 32 32" fill="none" stroke-width="2.75">
              <circle cx="16" cy="16" r="14" stroke="#effaff38"/>
              <circle class="at-buff-progress" cx="16" cy="16" r="14" pathLength="100" stroke="currentColor" stroke-linecap="round" stroke-dasharray="100 100" transform="rotate(-90 16 16)"/>
            </svg>
            ${Object.values(buffTypes).map(t=>icon(t.glyph,'at-buff-'+t.glyph)).join('')}
          </span>
          <b></b><time aria-live="off"></time>
        </div>
      </div>
      <div class="at-streak" hidden></div>
    </div>
    <div class="at-boss" hidden><div><span>老板挑战赛</span><b></b></div><i><s></s></i></div>
    <div class="at-ret" aria-hidden="true"><div><i></i><i></i><i></i><i></i><b></b></div></div>
    <div class="at-hitmark" aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" stroke-linecap="square">
        <path d="M13 13l9 9m20 0 9-9M13 51l9-9m20 0 9 9" stroke="#071533" stroke-width="6"/>
        <path d="M13 13l9 9m20 0 9-9M13 51l9-9m20 0 9 9" stroke="currentColor" stroke-width="3.6"/>
        <path class="at-bull-pips" d="m3 32 6-4v8zm58 0-6-4v8zM32 3l-4 6h8zm0 58-4-6h8z" fill="currentColor"/>
      </svg>
    </div>
    <div class="at-callout" hidden><b></b><span></span></div>
    <div class="at-arrival" role="status" aria-atomic="true" hidden>
      <b></b><div><strong></strong><span></span></div>
    </div>
    <div class="at-warning" hidden>移出彩圈</div>
    <div class="at-tip" role="status" hidden></div>
    <div class="at-compass" hidden>${icon('arrow')}<span></span></div>
    <div class="at-hint" hidden></div>
    <div id="touch">
      <div id="stick" aria-hidden="true"><i id="nub"></i></div>
      ${touchButton('fire','发射','fire')}${touchButton('aim','精瞄','aim')}${touchButton('reload','补彩','reload')}
      ${touchButton('use','电梯','use')}
      <button type="button" id="pause" aria-label="暂停游戏">${icon('pause')}<span>Esc</span></button>
    </div>
  </div>`;
}
function act(action,title,style='link',ic=''){
  return `<button class="at-act at-${style}" type="button" data-act="${action}">${ic&&style!=='primary'?icon(ic):''}<span>${title}</span>${style==='primary'?icon(ic||'go'):''}</button>`;
}
// Palette emblems mirror the five in-game toy styles, not real equipment.
const palette={
  sidearm:{category:"手枪型",color:'#ffe664',shape:'<circle cx="56" cy="50" r="17"/><path d="M56 19v6m0 50v6M25 50h6m50 0h6"/>'},
  scatter:{category:"霰弹型",color:'#ff976e',shape:'<circle cx="56" cy="50" r="5"/><circle cx="56" cy="30" r="6"/><circle cx="74" cy="45" r="6"/><circle cx="67" cy="66" r="6"/><circle cx="44" cy="66" r="6"/><circle cx="37" cy="45" r="6"/>'},
  stream:{category:"机枪型",color:'#5ce9d5',shape:'<path d="m31 47 20-14m-10 23 21-15m-12 23 21-15"/><circle cx="79" cy="37" r="5"/>'},
  field:{category:"步枪型",color:'#d3ff54',shape:'<path d="m56 25 22 13v25L56 75 34 63V38Z"/><path d="m44 49 8 9 16-19"/>'},
  precision:{category:"狙击型",color:'#d6b4ff',shape:'<path d="m56 23 6 19 19 8-19 7-6 20-7-20-18-7 18-8Z"/>'}
};
const known = d => Array.isArray(d.loadouts)?d.loadouts.filter(k=>k&&Object.hasOwn(palette,k.id)):[];
const chosen = d => known(d).find(k=>k.id===d.loadout)||known(d).find(k=>k.id==='field');
function inkArt(id){
  const kit=palette[id];
  return `<svg class="at-ink" aria-hidden="true" viewBox="0 0 112 100">
    <g fill="currentColor">
      <path d="M22 34C25 19 19 7 26 8s12 18 20 12C64 8 73 26 83 20c7-4 12-10 16-6s-10 15-9 21c7 14 16 11 14 18s-14 4-17 15c-3 10-15 9-20 17s-3 14-9 13-5-16-23-19C20 77 22 66 13 69S1 73 1 67s18-6 18-20C17 37 6 39 9 34s11 5 13 0Z"/>
      <circle cx="16" cy="16" r="4"/><circle cx="91" cy="78" r="6"/><circle cx="98" cy="91" r="3"/>
      <circle cx="69" cy="9" r="3"/><circle cx="28" cy="89" r="3"/>
    </g>
    <g fill="none" stroke="#0c1839" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${kit.shape}</g>
  </svg>`;
}
function kitLink(d){
  const k=chosen(d);
  if(!k)return '';
  return `<button class="at-kit-link" type="button" data-act="loadouts" data-id="${k.id}">
    ${inkArt(k.id)}<span>彩弹装备<small>${safe(k.name)}</small></span>${icon('arrow')}</button>`;
}
function kitPage(d){
  const kits=known(d),current=chosen(d),def=kits.find(k=>k.id==='field');
  return `<div class="at-locker">
    <div class="at-config-head"><h2>彩弹装备</h2>${act('back','返回','link','back')}</div>
    <p class="at-locker-tip">均为虚构彩弹玩具。点选即装备，共用彩量。${def?' 默认：'+safe(def.name):''}</p>
    <div class="at-kits" role="group" aria-label="彩弹款式">
      ${kits.map((k,i)=>{
        const selected=k.id===current.id;
        const mode=k.auto??(k.id==='field'||k.id==='stream');
        const cost=k.cost??(k.id==='scatter'||k.id==='precision'?3:1);
        return `<button type="button" class="at-kit" data-act="equip" data-id="${k.id}" aria-pressed="${selected}">
          <span class="at-kit-mark">${inkArt(k.id)}<img data-paint-art class="at-kit-photo" src="./art/${k.id}.webp" alt="" draggable="false" decoding="async"><b>${pad(i+1)}</b></span>
          <span class="at-kit-body">
            <span class="at-kit-type">${palette[k.id].category}玩具</span>
            <strong>${safe(k.name)}</strong>
            <small>${safe(k.type || (mode?'按住连发':'单次点按'))} · 耗彩 ${safe(cost)}</small>
            <span class="at-kit-desc">${safe(k.detail)}</span>
          </span>
          <span class="at-pick-state">${selected?'已装备':'选用'}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="at-equipped" role="status">已装备 · ${safe(current.name)}</div>
  </div>`;
}

function settingsPage(d){
  return `<div class="at-config">
    <div class="at-config-head"><h2>操作与设置</h2>${act('back','返回','link','back')}</div>
    ${chosen(d)?'<p class="at-kit-help">当前彩弹玩具：'+safe(chosen(d).name)+'。从主菜单或暂停画面的「彩弹装备」切换五种款式。</p>':''}
    <section class="at-guide">
      <div><h3>${icon('keyboard')}键鼠</h3>
        <p><b>WASD</b> 移动，鼠标转向。<br>左键发射，按住右键精瞄。<br><b>R</b> 补彩 · <b>E</b> 使用电梯 · <b>Esc</b> 暂停</p>
        <small>若指针未锁定，可按住鼠标拖动转向。</small>
      </div>
      <div><h3>${icon('phone')}触屏</h3>
        <p>左侧移动，右侧拖动转向。<br>滑动发射键也能转向。<br>点按精瞄切换，也可以按住临时精瞄。</p>
        <small>横屏双拇指操作，视野更宽。</small>
      </div>
    </section>
    <label class="at-slide">转向灵敏度<input type="range" min="0.35" max="2" step="0.05" data-opt="sensitivity" value="${clamp(d.sensitivity??1,.35,2)}"><output>${Math.round(100*clamp(d.sensitivity??1,.35,2))}%</output></label>
    <label class="at-switch">游戏音效<input type="checkbox" role="switch" data-opt="sound" ${d.sound===false?'':'checked'}><i></i></label>
    <label class="at-switch">背景音乐<input type="checkbox" role="switch" data-opt="music" ${d.music===false?'':'checked'}><i></i></label>
    <label class="at-switch">触感反馈<input type="checkbox" role="switch" data-opt="haptics" ${d.haptics===false?'':'checked'}><i></i></label>
    <small class="at-haptic-help">${d.hapticSupported?'支持的触屏设备在命中和出局时短振。':'此浏览器未开放振动，仍显示命中提示。'} 减少动态效果会关闭硬件振动。</small>
    <label class="at-switch">轻微画面震动<input type="checkbox" role="switch" data-opt="cameraPulse" ${d.cameraPulse===false?'':'checked'}><i></i></label>
    <label class="at-switch">减少动态效果<input type="checkbox" role="switch" data-opt="reducedMotion" ${d.reducedMotion?'checked':''}><i></i></label>
    <p class="at-rule">给本层同事都打上彩色印记，再走到电梯前的绿色地垫。脚下出现彩圈时，及时移开。<br>
      <b>命中反馈</b>　彩弹打中队服会留色、扣盾。对手每次补彩时首次被击中，会显示「补彩中断」。护目镜不计分。<br>
      <b>道具预览</b>　靠近先看名称和数值，再走一步就能拾取。<br>
      <b>彩弹器</b>　靠近后按 E 或点「拾取」换装。<br>
      <b>限时加成</b>　走近发光道具自动拾取，也可点「拿增益」或按 E。疾跑、护盾、快充同一时间只生效一种：同类重置倒计时，不同类替换。上楼保留剩余时间。</p>
  </div>`;
}
function lobby(d){
  const saved = clamp(d.checkpoint,0,10);
  return `<div class="at-backdrop">${towerArt()}<img data-paint-art class="at-team-photo" src="./art/office-cup.webp" alt="虚构公司的同事们在办公楼参加彩弹团建赛" fetchpriority="high" decoding="async" draggable="false"></div>
    <div class="at-brand">${icon('brand')}成都<span></span>彩弹团建赛</div>
    ${kitLink(d)}<div class="at-poster">
      <div class="at-logo"><div class="at-ribbon" aria-hidden="true"><strong>INMO Future</strong><i></i><i></i><i></i></div><h1 aria-label="INMO Future 眼镜争夺战">眼镜争夺战</h1></div>
      <p class="at-tagline">和同事比彩弹，登顶赢虚拟 AR 眼镜。</p>
      <div class="at-actions">
        ${saved?act('continue','继续游戏 <em>'+pad(saved)+'F</em>','primary'):act('start','开始新游戏','primary')}
        <div class="at-row">${saved?act('start','开始新游戏','link','retry'):''}${act('settings','操作与设置','link','settings')}${act('prize','奖品预览','link','brand')}</div>
      </div>
    </div>
    <div class="at-foot"><span>单人挑战</span><i></i><small class="at-unofficial">非官方同人游戏</small><i></i><span>${d.best>0?'最快登顶 '+clock(d.best):'共 10 层'}</span>${d.storageOK===false?'<i></i>仅保留本次进度':''}</div>`;
}
function scoreboard(mode,d){
  const floor = clamp(d.floor,1,10), title = safe(d.name);
  const accuracy = d.totalShots>0?Math.min(100,Math.round((d.totalHits||0)*100/d.totalShots))+'%':'—';
  const remaining = clamp(d.remaining,0,100);
  let line='',head='',body='',buttons='',right='';
  const again=act('retry','重试本层','primary','retry'), home=act('title','返回主菜单','link','back');
  switch(mode){
    case 'pause':
      line='暂停中'; head=pad(floor)+'F · '+title;right=kitLink(d);
      body='本层用时 '+clock(d.time)+'　 /　剩余对手 '+remaining;
      if(d.brief)body+='<span class="at-brief">'+safe(d.brief)+'</span>';
      buttons=act('resume','继续游戏','primary')+'<div class="at-row">'+act('settings','操作与设置','link','settings')+act('retry','重试本层','link','retry')+'</div>'+home; break;
    case 'failed':
      line=pad(floor)+'F · '+title; head='本轮出局';
      body='还剩 '+remaining+' 位同事在场。避开地面的彩圈，再来一局。';
      buttons=again+home; break;
    case 'lift':
      line=pad(floor)+'F · '+title; head='本层通过';
      body='本层 '+clock(d.time)+'　 /　累计 '+clock(d.elapsed??d.time);
      if(d.nextName)body+='<span class="at-brief"><strong>下一层 · '+safe(d.nextName)+'</strong>'+(d.nextBrief?'<br>'+safe(d.nextBrief):'')+'</span>';
      buttons=act('next','进入第 '+Math.min(floor+1,10)+' 层','primary','use')+home;
      right='<div class="at-elevator" aria-hidden="true">'+icon('use')+pad(floor+1)+'<small>F</small></div>';break;
    case 'victory':
      line='10F · 挑战完成';head='成功登顶！';
      body='获得虚拟奖品 <strong>INMO Future AR 眼镜</strong><br>总用时 '+clock(d.time)+'　 /　命中率 '+accuracy+'<br><small>游戏内纪念奖励，非实物，不可兑换。</small>';
      buttons=act('start','再来一局','primary','retry')+home;
      right=prizePlate();break;
    case 'prize':
      line='终局奖品 · 美术预览';head='INMO Future';
      body='依据产品公开外观绘制的游戏纪念奖品。<br><small>非官方合作，非实物，不可兑换。</small><br><a class="at-source" href="https://www.inmolens.com/future" target="_blank" rel="noreferrer noopener">外观参考：影目官网</a>';
      buttons=act('back','返回主菜单','primary','back');right=prizePlate();break;
    case 'confirm':
      line='新游戏';head='从第一层开始？';
      body='将替换第 '+clamp(d.checkpoint,1,10)+' 层的进度，保留最快通关记录。';
      buttons=act('new','确认新游戏','primary')+act('back','保留进度','link','back');break;
    case 'error':
      line='连接中断';head='竞技场未就绪';body=safe(d.error||d.feedback||'请刷新页面后重试。');
      buttons=act('refresh','刷新页面','primary','retry')+home;break;
  }
  return `${right}<div class="at-results"><div class="at-kicker">${line}</div><h2>${head}</h2>
    <p class="at-summary">${body}</p>
    ${d.storageOK===false?'<p class="at-save-note">浏览器无法保存，关闭后进度会丢失。</p>':''}
    <div class="at-actions">${buttons}</div></div>`;
}
export function createUI(root, callbacks={}){
  const doc=root.ownerDocument, wrap=doc.createElement('div');
  wrap.className='at-ui';
  wrap.innerHTML=hud()+'<section class="at-menu" role="dialog" aria-modal="true" aria-label="INMO Future 眼镜争夺战" hidden></section>';
  root.append(wrap);
  const q=s=>wrap.querySelector(s);
  const panel=q('.at-menu'), overlay=q('.at-hud');
  const hudEls = {
    floor:q('.at-floor b'), title:q('.at-floor strong'), bots:q('.at-floor em'), health:q('.at-health strong'),
    energy:q('.at-cell strong'), healthBar:q('.at-health s'), energyBar:q('.at-cell s'),
    boss:q('.at-boss'), bossPhase:q('.at-boss b'), bossBar:q('.at-boss s'),
    combo:q('.at-streak'), tip:q('.at-tip'), hint:q('.at-hint'), warning:q('.at-warning'),
    compass:q('.at-compass'), arrow:q('.at-compass svg'), navText:q('.at-compass span'),
    loot:q('.at-loot-prompt'),bull:q('.at-bull'),lift:q('#use'), name:q('#use span'), trigger:q('#fire span')
  };
  const arrival=q('.at-arrival'), arrivalFloor=q('.at-arrival b'), arrivalName=q('.at-arrival strong'), arrivalBrief=q('.at-arrival span');
  const callout=q('.at-callout'), callLabel=q('.at-callout b'), callDetail=q('.at-callout span');
  const dropNodes=['gear','buff'].map(kind=>{
    const el=q('.at-drop-card[data-drop='+kind+']');
    return {el,title:el.querySelector('strong'),type:el.querySelector('small'),stats:el.querySelector('.at-drop-stats'),hint:el.querySelector('.at-drop-hint')};
  });
  const dropToast=q('.at-drop-toast');
  function showDrop(node,data){
    visible(node.el,!!data);if(!data)return;
    text(node.title,data.title);text(node.type,data.type);
    text(node.stats,data.stats);text(node.hint,data.hint);
    value(node.el,'--drop-accent',data.color);
  }
  function inspectDrops(d,action,ready){
    const g=d.gearPreview, b=d.buffPreview;
    const gear=g?.name&&!ready?{
      title:g.name,type:g.type||'彩弹器',
      stats:(g.id==='scatter'?'主点扣盾 '+g.ink+' · 花瓣 2':'扣盾 '+g.ink)+' · 耗彩 '+g.cost+' · 射程 '+g.reach+' m · '+g.beat+' 秒/发',
      hint:action==='gear'?(d.mobile?'点右下「拾取」':'按 E 拾取'):'走近可拾取',
      color:Number.isInteger(g.paint)?'#'+g.paint.toString(16).padStart(6,'0'):'#dcff81'
    }:null;
    const bonus=b?.name&&!ready?{
      title:b.name,type:'限时增益',
      stats:b.description+' · 持续 '+b.duration+' 秒',
      hint:action==='buff'?(d.mobile?'点「拿增益」或走近':'按 E 或走近拾取'):'走近自动拾取',
      color:/^#[0-9a-f]{6}$/i.test(b.color)?b.color:'#87fbf3'
    }:null;
    showDrop(dropNodes[0],gear);showDrop(dropNodes[1],bonus);
    const fallback=(!gear&&action==='gear')?(d.mobile?'点「拾取」换装 · ':'按 E 拾取 · ')+d.pickup:
      (!bonus&&action==='buff')?(d.mobile?'点「拿增益」 · ':'按 E 拾取 · ')+d.buffPickup.name:'';
    const toast=d.useToast||fallback;
    text(dropToast,toast);visible(dropToast,!!toast);
    flag(hudEls.loot,'data-inspect',!!(gear||bonus));
    visible(hudEls.loot,!!(gear||bonus||toast));
  }
  const hitLabels={hit:['命中',''],out:['OUT','对手出局'],hurt:['','队服染色']};
  let lastPulse=null, alternate=false;
  let state={sensitivity:1, reducedMotion:false, sound:true, music:true, haptics:true, cameraPulse:true}, mode='', sub='', dead=false;
  const buffs=q('.at-buffs'), buff=q('.at-buff'), buffName=q('.at-buff b'),
    buffTime=q('.at-buff time'), buffArc=q('.at-buff-progress');
  function setBuffs(active){
    if(dead)return;
    const a=Array.isArray(active)?active[0]:active;
    const remaining=Number(a?.remaining??a?.left);
    const present=mode==='playing'&&Number.isFinite(remaining)&&remaining>0&&Object.hasOwn(buffTypes,a?.id);
    visible(buffs,present);visible(buff,present);
    if(!present)return;
    const def=buffTypes[a.id], title=String(a.title||a.name||def.name);
    const duration=Number(a.duration)>0?Number(a.duration):def.duration;
    const seconds=Math.ceil(remaining);
    const color=/^#[0-9a-f]{6}$/i.test(a.color)?a.color:def.color;
    if(buff.dataset.id!==a.id)buff.dataset.id=a.id;
    value(buff,'--bonus',color);
    flag(buff,'data-ending',remaining<=3);
    text(buffName,title);
    text(buffTime,seconds+'s');
    const label=title+'，剩余 '+seconds+' 秒';
    if(buff.getAttribute('aria-label')!==label)buff.setAttribute('aria-label',label);
    // Quantize the SVG path to visible increments without restarting animations.
    value(buffArc,'stroke-dashoffset',String(100-Math.ceil(100*clamp(remaining/duration,0,1))));
  }
  // The frame snapshot owns all timeouts. A new impact id restarts the tick
  // without forcing layout or allocating any new nodes below the HUD.
  function impactCue(d){
    const kind=d.impact?.kind||(d.bullseye?'bullseye':'');
    if(kind){
      if(overlay.dataset.hitKind!==kind)overlay.dataset.hitKind=kind;
      const id=d.impact?.id;
      if(id!==undefined&&id!==lastPulse){
        lastPulse=id;alternate=!alternate;
        overlay.dataset.beat=alternate?'a':'b';
      }
    } else if(overlay.hasAttribute('data-hit-kind')){
      delete overlay.dataset.hitKind;delete overlay.dataset.beat;lastPulse=null;
    }
    visible(hudEls.bull,kind==='bullseye'||(!kind&&!!d.bullseye));
    if(!hudEls.bull.hidden)text(hudEls.bull.querySelector('span'),d.impact?.refillInterrupted?'胸牌正中 · 补彩中断':'胸牌正中');
    const label=Object.hasOwn(hitLabels,kind)?hitLabels[kind]:null;
    visible(callout,!!label&&hudEls.bull.hidden);
    if(label&&!callout.hidden){
      const m=d.impact||{};
      const detail=kind==='hit'&&Number.isFinite(m.hp)&&Number.isFinite(m.maxHp)?
        (Number.isFinite(m.amount)?'−'+m.amount+' 护盾 · ':'护盾 ')+Math.max(0,m.hp)+' / '+m.maxHp:
        kind==='out'&&m.bonus?'对手出局 · 胸牌 +' + m.bonus:label[1];
      text(callLabel,kind==='hit'&&m.refillInterrupted?'补彩中断':label[0]);text(callDetail,detail);
    }
    return kind;
  }
  function arrivalCue(d,hide){
    const a=d.arrival;
    const show=!!a&&!hide;
    if(show){
      text(arrivalFloor,pad(a.floor??d.floor)+'F');
      text(arrivalName,a.name||d.name||'进入下一层');
      text(arrivalBrief,a.brief||'');
    }
    visible(arrival,show);
  }
  // Mark an image ready only after the browser has decoded a natural size.
  // A missing or malformed asset leaves its independently drawn vector intact.
  function artReady(ev){
    const img=ev.target;
    if(!img?.hasAttribute?.('data-paint-art')||!panel.contains(img))return;
    const ok=ev.type!=='error'&&img.naturalWidth>0&&img.naturalHeight>0;
    flag(img.parentElement,'data-painted',ok);
  }
  panel.addEventListener('load',artReady,true);
  panel.addEventListener('error',artReady,true);
  function draw(keepKeyboard=false){
    const page=sub||mode;
    wrap.dataset.page=page;
    panel.innerHTML=page==='loadouts'?kitPage(state):page==='settings'?settingsPage(state):page==='title'?lobby(state):scoreboard(page,state);
    for(const img of panel.querySelectorAll('img[data-paint-art]'))if(img.complete)artReady({target:img});
    panel.scrollTop=0;
    if(keepKeyboard)panel.querySelector('button')?.focus({preventScroll:true});
  }
  function show(next,d={}){
    if(dead)return;
    const keyboard=panel.contains(doc.activeElement)&&doc.activeElement.matches(':focus-visible');
    const playing=next==='playing', seamless=playing&&mode==='playing';
    mode=next; sub=''; state={...state,...d}; wrap.dataset.mode=mode;
    flag(wrap,'data-reduced',state.reducedMotion);flag(wrap,'data-mobile',state.mobile);
    visible(overlay,playing); visible(panel,!playing);
    if(playing){
      if(!seamless){
        panel.replaceChildren();
        root.querySelector('canvas')?.focus?.({preventScroll:true});
      }
      update(state);
    } else {setBuffs(null);state.buffs=null;draw(keyboard);}
  }
  function update(d={}){
    if(dead||mode!=='playing')return;
    if(Object.hasOwn(d,'buffs'))setBuffs(d.buffs);
    const e=hudEls;
    const mobile=!!d.mobile, cleared=!!d.cleared, ready=cleared&&d.nearExit;
    const health=clamp(d.health??100,0,100), cap=Math.max(1,Number(d.capacity)||18), energy=clamp(d.energy??cap,0,cap);
    flag(wrap,'data-mobile',mobile);flag(wrap,'data-reduced',d.reducedMotion);
    flag(overlay,'data-empty',health<=30);flag(overlay,'data-focused',d.aim);
    flag(overlay,'data-target',d.onTarget);flag(overlay,'data-clear',cleared);
    flag(overlay,'data-charge',d.charging);
    const kit=d.loadout||state.loadout||'field';
    if(overlay.dataset.kit!==kit){
      overlay.dataset.kit=kit;
      text(e.trigger,kit==='field'||kit==='stream'?'连发':'点发');
    }
    flag(overlay,'data-precision',d.aim&&kit==='precision');
    text(e.floor,pad(d.floor??1)+'F'); text(e.title,d.name||'竞技场');
    text(e.bots,cleared?'通过':String(d.remaining??0));text(e.health,Math.ceil(health));text(e.energy,pad(energy));
    value(e.healthBar,'--fill',Math.round(health)+'%');
    value(e.energyBar,'--fill',Math.round((d.charging?clamp(d.chargeProgress,0,1):energy/cap)*100)+'%');
    visible(e.boss,d.bossMaxHp>0&&d.bossHp>0);
    if(!e.boss.hidden){
      text(e.bossPhase,'阶段 '+clamp(d.bossPhase??1,1,3));
      value(e.bossBar,'--fill',Math.round(100*clamp(d.bossHp/d.bossMaxHp,0,1))+'%');
    }
    visible(e.combo,!cleared&&d.combo>1);
    if(!e.combo.hidden)text(e.combo,'×'+Math.floor(d.combo)+' 连标');
    const pickup=Boolean(d.pickup&&!ready), bonus=(!ready&&!pickup)?d.buffPickup:null;
    const action=ready?'exit':pickup?'gear':bonus?'buff':'';
    const target=ready?'exit':pickup&&d.pickupId!=null?'gear:'+d.pickupId:bonus?'buff:'+bonus.id:'';
    const actionText=ready?(d.floor===10?'领奖':'进电梯'):pickup?'拾取':bonus?'拿增益':'靠近电梯';
    visible(e.lift,mobile&&Boolean(action||cleared));
    if(e.lift){
      if(e.lift.dataset.useTarget!==target)e.lift.dataset.useTarget=target;
      if(e.lift.dataset.useKind!==action)e.lift.dataset.useKind=action;
      if(e.lift.disabled!==!action)e.lift.disabled=!action;
      const label=ready?(d.floor===10?'领取奖励':'电梯'):pickup?'拾取装备':bonus?'拾取增益':'靠近电梯方可进入';
      if(e.lift.getAttribute('aria-label')!==label)e.lift.setAttribute('aria-label',label);
    }
    text(e.name,actionText);
    inspectDrops(d,action,ready);
    const kind=impactCue(d);
    const danger=!!d.threat&&!cleared;
    visible(e.warning,danger);
    const duplicate=Object.hasOwn(d,'impact')&&/^(命中|对手出局|队服被染色|胸牌正中)/.test(d.feedback||'');
    const msg=danger||cleared||!e.bull.hidden||!callout.hidden?'':d.charging?'补彩中':duplicate?'':d.feedback||'';
    text(e.tip,msg); visible(e.tip,!!msg);
    const seeking=!danger&&!cleared&&Number.isFinite(d.targetBearing)&&d.remaining===1;
    visible(e.compass,cleared||seeking);
    arrivalCue(d,cleared||seeking);
    if(!e.compass.hidden){
      const bearing=cleared?d.bearing:d.targetBearing;
      visible(e.arrow,!ready&&Number.isFinite(bearing));
      if(!e.arrow.hidden)value(e.arrow,'transform','rotate('+(Math.round(bearing*180/Math.PI)-90)+'deg)');
      const cue=d.floor===10?'领取奖励':'使用电梯';
      text(e.navText,ready?(mobile?'点右下「'+e.name.textContent+'」':'按 E '+cue):cleared?'走到电梯前绿垫':('最后一位'+(Number.isFinite(d.targetDistance)?' '+Math.ceil(d.targetDistance)+' m':'')));
    }
    const opening=d.floor===1&&d.time<12&&!cleared&&!danger&&!msg&&!pickup&&!kind;
    visible(e.hint,opening);
    if(opening){
      const auto=kit==='stream'||kit==='field';
      if(d.time>9){text(e.hint,'走近发光道具 · 自动获得限时加成');return;}
      if(d.time>6){text(e.hint,'看头顶护盾条 · 出局有机会掉落彩弹器');return;}
      text(e.hint,mobile?(auto?'左侧移动 · 按住连发键滑动转向':'左侧移动 · 右侧转向 · 点按发射'):(auto?'WASD 移动 · 左键连发 · 按住右键精瞄':'WASD 移动 · 左键点发 · 按住右键精瞄'));
    }
  }
  function click(ev){
    const b=ev.target.closest?.('[data-act]');
    if(!b||!panel.contains(b)||dead||mode==='playing')return;
    const act=b.dataset.act;
    if(act==='loadouts'&&chosen(state)){
      sub='loadouts';draw(ev.detail===0);
      if(ev.detail===0)panel.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
      return;
    }
    if(act==='equip'&&sub==='loadouts'){
      const picked=known(state).find(k=>k.id===b.dataset.id);
      if(!picked||picked.id===state.loadout)return;
      if(callbacks.equip?.(picked.id)===false)return;
      state.loadout=picked.id;
      if(sub==='loadouts'){
        for(const tile of panel.querySelectorAll('[data-act="equip"]')){
          const selected=tile.dataset.id===picked.id;
          tile.setAttribute('aria-pressed',String(selected));
          text(tile.querySelector('.at-pick-state'),selected?'已装备':'选用');
        }
        text(q('.at-equipped'),'已装备 · '+picked.name);
      }
      return;
    }
    if(act==='prize'){sub='prize';draw(ev.detail===0);return;}
    if(act==='settings'||act==='back'||(act==='start'&&mode==='title'&&state.checkpoint>1)){
      sub=act==='settings'?'settings':act==='back'?'':'confirm';draw(ev.detail===0);return;
    }
    if(act==='start'||act==='new'||act==='continue')callbacks.start?.(act==='continue');
    else if(act==='refresh')doc.defaultView?.location.reload();
    else if(['title','next','retry','resume'].includes(act))callbacks[act]?.();
  }
  function controls(ev){
    const node=ev.target,opt=node.dataset.opt;
    if(!opt||sub!=='settings'||dead)return;
    if(opt==='sensitivity'){
      state.sensitivity=clamp(node.value,.35,2);
      text(panel.querySelector('output'),Math.round(state.sensitivity*100)+'%');
    } else if(opt==='sound'||opt==='music'||opt==='reducedMotion'||opt==='haptics'||opt==='cameraPulse'){
      state[opt]=node.checked;
      flag(wrap,'data-reduced',state.reducedMotion);
    } else return;
    callbacks.settings?.({sensitivity:state.sensitivity,reducedMotion:!!state.reducedMotion,sound:state.sound!==false,music:state.music!==false,haptics:state.haptics!==false,cameraPulse:state.cameraPulse!==false});
  }
  function key(ev){
    if(dead||mode==='playing'||!sub||ev.key!=='Escape')return;
    ev.preventDefault();sub='';draw(true);
  }
  panel.addEventListener('click',click);panel.addEventListener('input',controls);doc.addEventListener('keydown',key);
  function destroy(){
    dead=true;
    panel.removeEventListener('click',click);panel.removeEventListener('input',controls);doc.removeEventListener('keydown',key);
    panel.removeEventListener('load',artReady,true);panel.removeEventListener('error',artReady,true);
    wrap.remove();
  }
  return {show,update,setBuffs,destroy};
}
