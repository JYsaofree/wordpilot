# 芽记单词 · Vocabulary Garden

无构建、无登录的静态英语学习应用。可在 HTTPS 或 localhost 根目录或子目录发布。无需服务端、API 密钥或订阅。全部相对路径，含 PWA 清单和离线缓存。词书、例句授权和数据生成方法见 [SOURCES.md](SOURCES.md)。

## 使用

1. 默认四级，每天 20 词，每组 10 词。点「当前词书」切换，在「调整计划」中修改目标、分组、新词顺序、口音和发音方式。进阶词优先会后排与高频核心重合的词，六级与考研还会后排四级重合词。首页优先继续未完成的一组，然后复习所有词书的到期词，最后学习当前词书的新词。各模式首次遇到并评定的词都计入当日新词。
2. 先自行回忆，再看释义。空格翻卡，数字 1、2、3 分别表示不认识、模糊、认识。选择题按 1–4，拼写用回车提交。P 发音，F 收藏，Esc 暂停，斜杠搜索。输入框内优先输入文字。听音模式使用带内置音频的词，填空只使用有双语例句的词。英英释义根据 WordNet 的一个义项选择同词性单词。拼写忽略大小写，例句填空须还原原句词形。纠错重拼不重复计分，结算时可以回练本组错词和模糊词。
3. 记忆调度改编自 SM-2。初始难度系数 2.5，认识时增加 0.05，前两次成功后间隔分别为 1 天、6 天，随后按系数增长，最长 365 天。模糊会降低系数。新词或刚答错的词 30 分钟后再见，已有天级间隔的词减半至 1–7 天，并保留更早的已有到期时间。不认识时重置连续成功次数，10 分钟后到期，并进入错词本。早于到期的正确练习不会推迟正式复习。熟词停止排期，可以在搜索详情中重新启用。日程以设备所在时区的本地日期为准。
4. 「我的词库 → 添加单词」支持批量粘贴。每行一个词，内置词可只填拼写，自定义词用英文逗号或制表符分隔英文和释义。词库外的单词需要对应口音的设备本地语音。已关联进度或笔记的自定义词会保留。查词或查看答案后展开「记笔记」，可为每个单词保存 400 字以内的个人提示，清空即可删除。可在「我的词库 → 我的笔记」集中查看，也支持全文搜索。笔记随学习备份一起导出。
5. 首次联网打开后等待缓存，设置中点下载离线语音包。Chrome 可通过浏览器菜单安装，iPhone 可用 Safari 添加到主屏幕。浏览器清理网站数据、隐私模式结束或系统回收存储可能清除进度。
6. **换机、换域名、从预览转到 Pages 或离线版**时，在原浏览器「设置 → 导出备份」，将 JSON 自行传给新设备，在目标浏览器「设置 → 导入恢复」。先备份目标端，确认后将整份替换，无自动合并或云同步。请只在一个标签页学习。并发写入冲突会提示刷新。
7. 随附离线 ZIP 解压后直接用桌面 Chrome 打开其中的 HTML，即可使用内置数据和发音。浏览器可能按文件路径区分存储，移动文件前导出进度。源码目录中的 index.html 需要 HTTP 服务。

## 静态部署

正式入口为 https://jysaofree.github.io/wordpilot/yaji/ 。推送到 main 后，现有 GitHub Pages 工作流运行 `npm ci` 和 `npm run verify:complete`，校验调度、离线资源与语音分包，再发布 dist。应用文件位于 dist/yaji/，站点根目录保留跳转和注销旧版缓存服务的脚本。可在本机用 Node.js 20 以上执行相同命令后，通过 `python3 -m http.server 8000 --directory dist` 预览。

发布目录包含 index.html、根目录下的 JS 与 CSS、manifest.webmanifest、assets、data、licenses 和 SOURCES.md。使用 HTTPS 提供缓存与离线安装能力。个人 JSON 备份请保存在私有位置。

## 开发与验证

用 Python 在项目父目录运行 `python3 -m http.server 8000` 后打开项目子目录。测试脚本使用 Python Playwright，Firefox 示例为 `python3 tests/check.py http://localhost:8000/vocabulary-garden/ firefox`，Chrome 测试连接云端本机端口 29229 的浏览器，在隔离上下文内执行。用 `python3 tools/standalone.py ../garden.html` 打包单文件版。

## 设计依据

- 参考不背单词的短组与语境、墨墨的回忆自评、扇贝的计划和百词斩的视觉记忆。把图画放在学习入口，答题前隐藏释义和提示，减少依赖图像猜词。参考用户对重复、付费发音和词条切换的反馈。https://sspai.com/post/87587
- 借鉴 Anki 的到期队列，提供主动选书、提前练习和可见的时间间隔。FSRS 能建模难度、稳定性和可提取性，本版选择可在本地逐步验证的 SM-2 变体。https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm · https://fltmag.com/spaced-repetition-flashcard-apps/
- 参考 Quizlet 的多形式练习和 Duolingo 连续学习反馈，保留可自由切换的模式，按真实答题打卡。参考 Vocabulazy 的学习操作层级。https://uk.pcmag.com/language-learning/74848/quizlet · https://www.androidauthority.com/reasons-give-up-duolingo-streak-3543009/ · https://dribbble.com/shots/3151844-Redesign-Vocabulazy-App
