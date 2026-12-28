# 芽记单词 · Vocabulary Garden

默认以游客模式运行的静态英语学习应用。网页版支持用户名和密码登录、注册及 Supabase 同步，独立 HTML 版使用本地存储。可在 HTTPS 或 localhost 根目录或子目录发布。全部相对路径，含 PWA 清单和离线缓存。词书、例句授权和数据生成方法见 [SOURCES.md](SOURCES.md)。

## 使用

1. 默认四级，每天 20 词，每组 10 词。点「当前词书」切换，在「调整计划」中修改目标、分组、新词顺序、口音和发音方式。进阶词优先会后排与高频核心重合的词，六级与考研还会后排四级重合词。首页优先继续未完成的一组，然后复习所有词书的到期词，最后学习当前词书的新词。各模式首次遇到并评定的词都计入当日新词。
2. 先自行回忆，再看释义。空格翻卡，数字 1、2、3 分别表示不认识、模糊、认识。选择题按 1–4，拼写用回车提交。P 发音，F 收藏，Esc 暂停，斜杠搜索。输入框内优先输入文字。听音模式使用带内置音频的词，填空只使用有双语例句的词。英英释义根据 WordNet 的一个义项选择同词性单词。拼写忽略大小写，例句填空须还原原句词形。纠错重拼不重复计分，结算时可以回练本组错词和模糊词。
3. 记忆调度改编自 SM-2。初始难度系数 2.5，认识时增加 0.05，前两次成功后间隔分别为 1 天、6 天，随后按系数增长，最长 365 天。模糊会降低系数。新词或刚答错的词 30 分钟后再见，已有天级间隔的词减半至 1–7 天，并保留更早的已有到期时间。不认识时重置连续成功次数，10 分钟后到期，并进入错词本。早于到期的正确练习不会推迟正式复习。熟词停止排期，可以在搜索详情中重新启用。日程以设备所在时区的本地日期为准。
4. 「我的词库 → 添加单词」支持批量粘贴。每行一个词，内置词可只填拼写，自定义词用英文逗号或制表符分隔英文和释义。词库外的单词需要对应口音的设备本地语音。已关联进度或笔记的自定义词会保留。查词或查看答案后展开「记笔记」，可为每个单词保存 400 字以内的个人提示，清空即可删除。可在「我的词库 → 我的笔记」集中查看，也支持全文搜索。笔记随学习备份一起导出。
5. 单词发音按钮可切换英美音并记住偏好。例句有独立的整句播放器、慢速、停止及译文。暂停后可在原处继续。播放器会显示实际声音来源。
6. 首次联网打开后等待缓存，设置中点下载离线语音包。Chrome 可通过浏览器菜单安装，iPhone 可用 Safari 添加到主屏幕。浏览器清理网站数据、隐私模式结束或系统回收存储可能清除进度。
7. 游客换机或换网址时，在原浏览器「设置 → 导出备份」，在目标浏览器「设置 → 导入恢复」。先备份目标端，确认后将整份替换。每个网址的游客记录独立。同一浏览器请使用一个标签页学习。
8. 随附离线 ZIP 解压后直接用桌面 Chrome 打开其中的 HTML，即可使用内置数据和发音。浏览器可能按文件路径区分存储，移动文件前导出进度。源码目录中的 index.html 需要 HTTP 服务。

## 账号与同步

1. 在首页点「登录」即可用用户名和密码登录或注册。用户名为 2–24 位英文字母、数字或下划线，字母开头，登录与找回密码均区分大小写。仅大小写不同的名字不能重复注册。账号总数上限为 20。名额用完后仍能登录、找回密码或以游客身份学习。注册时请单独保存恢复码。登录后可点「设置恢复码」替换遗失的恢复码。恢复码仅展示一次，重置密码时须保存新码。首次登录需要联网，请使用支持 IndexedDB 与 Web Locks 的个人浏览器。
2. 登录后使用独立账号记录。需要迁移时，先导出游客备份，在空账号中点「查看本机游客进度」，确认账号、进度和练习后再点「确认复制到我的云端账号」。退出后回到原游客记录。更换设备前回首页点「立即同步」并确认成功。
3. 断网时可以继续答题。重新联网时自动尝试上传，远端进度在首页或结算页载入。设备间独立作答各算一次，重试同一请求沿用设备编号、批号和内容。两端改动同一项时，逐条查看差异，手动选择版本。当前练习只有一组。
4. 「创建云端快照」先同步再备份。手动和自动快照共保留最近三份。快照下载为可验证的学习 JSON，恢复入口位于游客模式。退出保留本机账号副本，离线退出仅移除本机登录状态。清除浏览器数据会丢失尚未上传的进度。
5. 每批最多 100 项，账号上限为 50,000 项（含删除标记）、8 MiB 内容和 128 个设备编号。首次游客迁移在同一事务里提交，普通增量写入可分批重试。接口将 prototype 列为保留键，因此内置单词 prototype 的卡片、笔记、收藏使用 word:prototype，加入自定义词本的标记使用 book:prototype。导出时还原词头。

## 静态部署

20 人版首次部署前，先按 [RELEASE.md](RELEASE.md) 更新芽记专用 Supabase 项目、部署账号函数并验证权限。只更新前端无法开放注册。

正式入口为 https://jysaofree.github.io/wordpilot/yaji/ 。推送到 main 后，现有 GitHub Pages 工作流运行 `npm ci` 和 `npm run verify:complete`，校验调度、离线资源与语音分包，再发布 dist。应用文件位于 dist/yaji/，站点根目录保留跳转和注销旧版缓存服务的脚本。可在本机用 Node.js 20 以上执行相同命令后，通过 `python3 -m http.server 8000 --directory dist` 预览。

发布目录包含 index.html、根目录下的 JS 与 CSS、manifest.webmanifest、cloud、assets、data、licenses 和 SOURCES.md。使用 HTTPS 提供缓存与离线安装能力。个人 JSON 备份请保存在私有位置。

## 开发与验证

构建后运行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`。在另一终端执行 `python3 tests/check.py http://127.0.0.1:8000/yaji/ firefox` 验证完整学习流程，也可选择 `chrome` 或 `webkit`。Chrome 测试可用 `YAJI_CHROMIUM` 指定本机浏览器，否则连接调试端口 29229。运行 `python3 tests/cloud/browser/airpost.py http://127.0.0.1:8000/yaji/` 验证三种浏览器上的液态导航、收栏及十种视口尺寸。用 `python3 tools/standalone.py ../garden.html` 打包单文件版。

### 隔离的账号测试

使用 Node.js 22+，运行浏览器测试需 Python Playwright 与 Chromium（也可用 YAJI_CHROMIUM 指向可执行文件）。在仓库根目录执行以下命令。

```sh
npm run verify:complete
npm ci --prefix tests/cloud --ignore-scripts
npm test --prefix tests/cloud
python3 tests/cloud/browser/run.py dist/yaji
python3 tests/cloud/browser/accounts.py dist/yaji
python3 tests/cloud/browser/legacy.py dist/yaji
```

测试使用内存中的 PGlite、临时身份和本机模拟 Auth，测试服务器仅监听 127.0.0.1:8571。tests/cloud/db 中的 SQL 是已部署接口的本地测试夹具，禁止对线上项目重复执行。发布目录只包含前端和公开配置。浏览器 SDK 来自 @supabase/supabase-js 2.121.0 UMD，MIT 授权见 cloud/vendor/LICENSE-Supabase.txt。

## 设计依据

- 参考不背单词的短组与语境、墨墨的回忆自评、扇贝的计划和百词斩的视觉记忆。把图画放在学习入口，答题前隐藏释义和提示，减少依赖图像猜词。参考用户对重复、付费发音和词条切换的反馈。https://sspai.com/post/87587
- 借鉴 Anki 的到期队列，提供主动选书、提前练习和可见的时间间隔。FSRS 能建模难度、稳定性和可提取性，本版选择可在本地逐步验证的 SM-2 变体。https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm · https://fltmag.com/spaced-repetition-flashcard-apps/
- 参考 Quizlet 的多形式练习和 Duolingo 连续学习反馈，保留可自由切换的模式，按真实答题打卡。参考 Vocabulazy 的学习操作层级。https://uk.pcmag.com/language-learning/74848/quizlet · https://www.androidauthority.com/reasons-give-up-duolingo-streak-3543009/ · https://dribbble.com/shots/3151844-Redesign-Vocabulazy-App
- 湖畔首页的纸飞机支持点击、拖动与回航。学习和练习入口用局部柔光反馈指针位置。液态底栏的填色和轮廓共享同一条路径，反向操作持续沿用当前速度。浅暗主题分别调整文字、底色和边缘对比度。触屏和键盘均可操作，系统开启减少动态效果时保留颜色、文字和焦点提示。https://linear.app/now/behind-the-latest-design-refresh · https://emilkowal.ski/ui/great-animations · https://buildui.com/recipes/spotlight
