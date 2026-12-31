# Yiage 项目集

`yiage.vip` 首页展示全部项目。彩排抽号在 `/rehearsal/`，INMO 互动剧场在 `/inmo/`，《汉口·一九八八》在 `/hankou-1988/`，《星宿避难所：灾厄纹章》在 `/shuihu/`。首页卡片来自 `portal/projects.json`，各项目可以独立进入并返回首页。

Netlify 执行 `npm run build:hub`，发布 `dist-hub/`。抽号继续使用原有函数和数据库。`npm test` 包含首页导航、分类搜索和抽号流程检查。

以后新增静态项目，把文件放在 `projects/<项目英文名>/`，在 `portal/projects.json` 添加 `id`、`title`、`description`、`category`（`tool` 或 `game`）、`path`（`/<id>/`）、`image`、`action` 和 `source`（`projects/<id>/`）。封面放在 `portal/assets/`，其网页路径为 `/portal-assets/<文件名>`。新项目入口文件使用 `index.html`，项目内部资源使用相对路径。

## 星宿避难所：灾厄纹章

`projects/shuihu/` 是《星宿避难所：灾厄纹章》的网页构建产物，由私有游戏工程按 `vite build --base=/shuihu/` 构建后同步而来，只入库压缩后的静态文件，不含源码或配置。首页卡片文案、封面与 `/shuihu/*` 的 CSP 分别维护在 `portal/projects.json`、`portal/assets/shuihu.webp` 与 `netlify.toml`。`tools/build-hub.mjs` 在发布时向入口页注入标题页可见的「← Yiage 项目集」返回链接（进入游戏后隐藏），并保留游戏原有的 `body[data-state]` 状态机。游戏存档保存在当前浏览器的 `astral_refuge_*` 本地键中，不上传服务器。

## 汉口·一九八八
`projects/hankou-1988/` 是独立的静态 Three.js 游戏，涵盖第一章《磁带的另一面》、四站公交、随身册、热干面与弹珠小游戏，以及江雪和第一人称骑行。街坊活动簿新增单车竞速、约伴溜街、拍洋画、踢毽子、修理铺接单、辨街声与可自由走位的掩体雪仗；公交车上可自由转头。 界面以原创图标、九宫格边框与情境动作键组织，活动簿是可导航的九张票。本版加入角色立绘、不同表情、物品插画和雪仗的不同命中反馈，同时修正公汽碰撞、轮渡通航、街边物件和镜头的穿模。引擎与语音、配乐随项目保存，没有外部运行时依赖。存档仅在当前浏览器和域名内；原私有试玩站存档不跨域迁移。历史资料和合成对白说明在游戏手记及 `audio/credits.txt`，Three.js 许可见 `vendor/LICENSE`。

## INMO · 好戏开场

Three.js 第一人称发布会互动喜剧。以用户提供的影目展会照片为舞台背景；人物和剧情为虚构群友演绎，非官方活动实录。

## 观看

默认第一人称观众席，点击“入座 · 开始演出”解锁声音。全场约4分钟：小影感谢AIR3用户群、云飞诗朗诵、小仓鼠跳绳、韦爵爷单口相声、终场停电与日期反转。底部字幕自动播放，可按空格或点“下一句”。可鼓掌、大笑或起哄。

- WASD/方向键：沿中央过道、前后横过道移动
- 拖动画面转头；移动端左侧虚拟方向键、右侧滑动控制视角
- F / 顶部视角按钮：第一人称、第三人称跟随、俯视循环切换
- P/Esc：暂停；设置里可回座、重播、开关浏览器中文语音
- 音乐独立开关，使用用户提供的MP3循环播放

## 开发

Node >=20。npm install 后 npm run build 生成 dist/；npm run dev 在4173端口提供构建产物。npm test 检查演出时间轴状态边界。

新入口只加载 theater-show.js（剧情状态）、theater-scene.js（场景）、theater-models.js（素材适配）、theater-app.js（输入、演出姿势、声音与字幕）。旧潜行/追逐源文件保存在Git历史与工作目录，不加载或发布。构建先仅清理工作目录内的生成目录dist，发布本地Three r128及模型，无在线CDN依赖。

release/inmo_launch_event.html 和 release/inmo_3d_ar_optimized.html 是内嵌音乐、照片、模型、依赖的离线单文件。

模型来源及许可详见 assets/theater-models/LICENSES.md。原始品牌展台照片由用户提供。

谢幕后自动进入四人64秒循环breaking返场舞，观众持续鼓掌欢呼，舞台暖金/粉紫灯束缓慢交替。设置中“直接看谢幕舞”可跳到返场；可暂停、切换视角、自由走动、重看或离场。

返场包含齐舞与四位轮流SOLO，编排站立步法、下地衔接、地板脚步、扫腿、支撑定格与起身。底部显示当前舞段和领舞者，“换一段”可跳至下个8秒舞段。

《汉口·一九八八》支持速度风线和按天气变化的轮胎特效、滚轮及双指镜头缩放、独立新游戏与本机存档切换；原有存档不覆盖。
