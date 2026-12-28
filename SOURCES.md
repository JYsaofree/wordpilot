# 芽记单词 · 来源与授权

内置 7,341 个大小写归一后的词头。以下数字是此版本实际收录量。标签之间有重叠，学习记录按词头共享。考试范围依据开源词表，不能据此断言覆盖某年官方大纲的所有词义和短语。

| 词书 | 数量 | 选取规则 |
| --- | ---: | --- |
| 大学英语四级 | 3,848 | ECDICT cet4 标签，修正 reservior 为 reservoir，合并 uptodate 与 up-to-date |
| 大学英语六级 | 5,407 | ECDICT cet6 标签 |
| 考研英语 | 4,801 | ECDICT ky 标签 |
| 高频核心词汇 | 4,000 | ECDICT 正 frq 值升序，取有中文释义的小写英文字母词头前 4,000 项 |
| 易混淆词汇 | 160 | 80 对原创辨析和示例搭配，释义来自词典 |
| 自定义单词本 | 初始 0 | 由使用者维护，游客保存在本机，登录后可随账号同步 |

## 数据

- 英汉词典、标签、词频和词形来自 skywind3000/ECDICT 的 ecdict.csv，MIT，Copyright (c) 2025 Linwei。保留有中文的释义行，优先通用义，纠正部分高频释义及大小写，清理转义和标点。5,890 项有词形字段。词形包含程序生成的变化。https://github.com/skywind3000/ECDICT · licenses/ECDICT.txt
- 英美音标优先采用 dohliam 的 ipa-dict。美音 7,306 项，en_US.txt 基于 Lingliang Zhang 的 cmudict-ipa 与 CMUdict。分别遵循 MIT 和 CMU 的许可，见 licenses/IPA.txt、CMU.txt、CMUdict.txt。英音共 7,272 项。en_UK.txt 源于 leoboiko/ipacards，按 GPLv3 发布。data/uk.tsv 为筛选后的独立英音数据及可编辑源码，筛选脚本见 tools/build.py，许可全文见 licenses/GPL.txt。https://github.com/open-dict-data/ipa-dict · https://github.com/leoboiko/ipacards · https://github.com/lingz/cmudict-ipa
- 英音缺项采用 Britfone 3.0.1，MIT，Copyright (c) by 2017 Jose Llarena。合并同词的不同读音、去分隔空格。少量英美拼写变体取同一方言下另一种拼法的音标，映射见 tools/pronunciation.py。各词典转写体系有差异。https://github.com/JoseLlarena/Britfone · licenses/Britfone.txt
- 内置 14,682 段 MP3，为本地 eSpeak NG 1.50 合成的英美发音，编码使用 LAME，分包索引见 data/audio.json。工具为 GPLv3+、LGPL 许可，仅分发合成结果。设备有匹配的本地语音时也可通过 Web Speech API 播放。合成语音有机械感，多音词读音可能只符合某一义项。https://github.com/espeak-ng/espeak-ng · https://lame.sourceforge.io/
- 7,341 个词头均有双语例句，去重后共 7,273 条英文。1,707 项为芽记单词原创，包含补齐的 1,691 项和重新编写的 16 项。外部句对中 1,871 项取自 ManyThings 的 cmn-eng.zip（2026-02-13），3,763 项来自 Tatoeba 直接链接的英汉句对，依 CC BY 2.0 FR 分发。外部句对的修订在署名后注明。英文与中文原句 ID、作者逐句保留在 data/words.json 的 ex 第三项和词卡「例句署名」。中文用 OpenCC 转为简体，优先选包含词头原形且与词典释义重合的例句。411 项采用词形变化，ex 第四项记录填空的实际目标词形。填空时临时遮挡目标词。工具 tools/review.py 记录人工选用的句对编号、剔除的例句和修订的义项与搭配。语料可能有错译，例句不一定对应首个义项。https://www.manythings.org/anki/ · https://tatoeba.org/ · https://creativecommons.org/licenses/by/2.0/fr/ · licenses/_about.txt
- 词组和部分义项的近反义词来自 WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved. 沿用 WordNet 授权及免责声明，详见 licenses/WordNet.txt。5,708 词有英英释义。按中文首行词性选取 WordNet 索引中相应词性的首义（lorry、junior、cock 按常用义指定 WordNet 义项），移除例句并筛去过长、含词头等不适合出题的释义。英文和中文可能呈现不同义项。取词头所在同义集、反义和派生指针、双词词组，每类至多展示三项。结合 ECDICT 的搭配释义与例句语料共现频次筛选，4,478 词有词组字段。近义 4,925 项，反义 912 项，派生关联 2,277 项。联想或词缀助记 298 项，含按词尾与词库词头匹配的拼写提示。https://wordnet.princeton.edu/
- tools/usage.txt 含 230 条原创搭配与多义词用法提示，tools/pairs.txt 含 80 组辨析，供日常阅读与备考练习。例句和用法均未标作考试真题。
- 英数标题字体 Nunito，Copyright 2014 The Nunito Project Authors，SIL OFL 1.1。https://github.com/google/fonts/tree/main/ofl/nunito · licenses/Nunito.txt
- 界面导航图标节选自 lucide-static 0.468.0，ISC，源自 Feather 的部分为 MIT，见 licenses/Lucide.txt。品牌、纸飞机、航迹和快捷练习插图由项目内的矢量图形与样式绘制。https://lucide.dev/
- 字体后备采用 Noto Sans CJK SC 的改名子集 BudSC，© 2014–2021 Adobe，SIL OFL 1.1。见 licenses/Noto.txt。https://github.com/notofonts/noto-cjk

## 重新生成

成品包含静态数据和许可，运行时不需要构建。以下路径只用于开发者重做数据。

1. 在仓库外的工作目录准备 ECDICT 的 ecdict.csv，ipa-dict 的 data/en_US.txt 和 data/en_UK.txt 分别保存为 us.txt 和 uk.txt。解压 https://www.manythings.org/anki/cmn-eng.zip 得到 cmn.txt，解压 https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip 得到 wordnet 目录。
2. 从 Britfone 仓库取 britfone.main.3.0.1.csv 保存为 britfone.csv。从 Tatoeba 导出页下载 eng_sentences_detailed.tsv.bz2、cmn_sentences_detailed.tsv.bz2、eng-cmn_links.tsv.bz2 到同一目录。运行 tools/link_examples.py，生成保留双方作者和编号的 direct.txt。https://downloads.tatoeba.org/exports/per_language/
3. Python 3.10 以上安装 opencc-python-reimplemented，运行仓库中的 tools/build.py。脚本从当前工作目录读取源文件。脚本只生成基础词库。重建前须保留本仓库的 data/words.json，重新合入原创例句、词形和审校修订并与音频索引核对。
4. 安装 eSpeak NG 与 Python lameenc，运行 tools/sound.py 生成两套发音。需要重新绘图时使用 cairocffi、Pillow、NumPy 运行 tools/art.py。Ubuntu 安装 fonts-noto-cjk、Python fonttools、brotli 后可用 tools/fonts.py 重新生成字体子集。
5. 数据或前端静态文件改变后更新 sw.js 的 cacheName。保留 data/audio.json 中的分包顺序。修改已发布音频内容需要更换对应分包名或更新 audioCache。浏览器安装完成后关闭所有芽记页面，再次打开即可启用新版。独立版生成脚本 tools/standalone.py 接受一个目标 HTML 路径。

## 词句发音与离线收听

| 资源 | 采集、加工及范围 | 许可与来源 |
| --- | --- | --- |
| 基础单词 | 已有 eSpeak NG 合成，英美各 7,341 词，保留原分包供离线使用与听音题 | [eSpeak NG](https://github.com/espeak-ng/espeak-ng) GPL-3.0-or-later，[LAME](https://lame.sourceforge.io/) LGPL |
| 基础整句 | 用 eSpeak NG 和 LAME 本地生成英美各 7,273 个不同句子，覆盖 7,341 词。同一英文句在每个口音只存一次 | 文本署名见每条例句，外部语料沿用 [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) |
| 神经合成 | Kokoro v1.0，英音 bf_emma、美音 af_heart，原有每口音 59 词和 31 句。新增录音在构建机离线生成，网页按需取用同站音频 | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) Apache-2.0，[kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) MIT |
| 设备本地 | 使用浏览器标记为本地并且匹配所选口音的系统音色。安装情况、离线支持和读法因设备而异 | 由系统提供，无随包录音 |
| 真人录音 | 附件的 Tatoeba 元数据仅用于候选筛选，网页和离线版共收录 0 条真人录音 | [Tatoeba 导出和录音条款](https://tatoeba.org/en/downloads#sentences-with-audio) |

本版每种口音的神经合成录音覆盖全部 7,341 个词头与 7,273 条不同例句。双口音合计 29,228 个词头及不同例句录音入口，缺口为 0。同音词可产生相同音频，重复例句共享录音。分包见 data/voice-us.json 与 data/voice-gb.json。听音题优先用相应词库录音，缺失时仍可用基础合成音。播放录音不会把笔记或自定义词传给语音服务。新增录音由构建环境以 [Kokoro v1.0 ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) 的量化模型和 kokoro-js 1.2.1 的音色合成，许可文本见 licenses/Kokoro.txt。网页不提供模型权重。外部例句及其音频文本沿用逐条署名的 CC BY 2.0 FR 来源。发音按单词和句子分别合成，读法可能受词性和上下文影响。

31meadow6 追加 however、president、real 的词头和例句，共 6 个文本、12 段双口音 MP3。新增美音包 72,576 字节、英音包 78,288 字节，合计 150,864 字节。Studio 增量分包累计美音 63 包、英音 66 包，共 12,067,608 字节。构建使用 ONNX Runtime 1.22.1、lameenc 1.9.0，24 kHz 单声道、56 kbps。量化模型 SHA-256 为 `fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478`，模型及声线沿用 Apache-2.0，例句沿用上述逐条署名与 CC BY 2.0 FR 授权。

31meadow8 用同一已校验的离线模型生成四级、六级与考研词书前段尚未覆盖的 80 个文本，涉及 40 个词头和 40 条例句，每条各有美音和英音，共 160 段。新增美音 984,312 字节、英音 1,042,944 字节，共 2,027,256 字节。Studio 增量分包累计美音 74 包、英音 77 包，合计 14,094,864 字节。原有包名与索引偏移不变，词句来源、模型和授权同上。

32brook1voice 调整英音词头 produce（名词）和 status，保留原分包以支持旧标签页。32brook2week 沿用同一模型、声线、编码和许可，补齐默认词序及每日 20 词的首周计划。新增 154 个词头与 141 条不同例句，每种口音各 295 段，共 590 段。三个重复英语例句入口共享各自的录音，原文、译文、署名和旧录音索引不变。新增美音 39 包（3,565,968 字节）、英音 42 包（3,838,464 字节），共 7,404,432 字节。Studio 增量索引累计美音 115 包、英音 121 包，合计 21,812,280 字节。每个新分包最多 100 KiB，均按需取用。

自定义词仅使用匹配的设备本地语音。无匹配音色时界面会提示。应用不会将自定义词或笔记发给外部服务。词音可能只适用于多义词的部分用法。设备音色无可靠播放时长时使用不定进度，MP3 显示整句进度。

## 阅读版

英文词头采用 [DM Serif Text](https://github.com/google/fonts/tree/main/ofl/dmseriftext) 的拉丁字符子集，SIL Open Font License 1.1，见 licenses/DMSerifText.txt。湖畔的日景与月景为本项目制作的生成式插画。

32brook3listen 重新剪辑首周英音 62 条、美音 5 条词头。音源沿用上版 Kokoro，按条目清理首尾杂音，未引入新声线。英音 assess 使用本词原独读及配套句子的同词发音拼接。原句来自 Tatoeba #802915 (CM) 和 #802914 (GlossaMatik)，按 [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/) 署名。所有整句录音保持原样。更新了 38 个内容寻址分包，离线清单合计仍为 409 个，按索引计算共 127,570,320 字节。旧文件保留用于兼容，完整离线下载只取当前索引中的文件。

32brook5pause 仅调整英音 breath 的独读收尾。保留原始 MP3 前 31 帧，移除停顿后的一处短促杂音。其他词头、例句、署名和许可均沿用。旧分包留作兼容，当前离线清单为 409 个文件，共 127,568,808 字节。

33yaji1 补齐每口音 6,850 个词头及 5,109 条不同例句，共生成 23,918 段。沿用上述量化模型、af_heart 与 bf_emma 声线和编码。新增美音 1,003 包、英音 1,034 包，共 282,812,208 字节，每包不超过 144 KiB。保留原有录音和兼容文件。该版完整离线清单为 2,446 个文件，共 410,381,016 字节（约 410.4 MB），在线使用按需下载。

新增录音逐段检查 MP3 帧、解码、有效时长、响度、削波、静音和重复内容，并复核标记的语境读法。尾部清理使用 MP3 帧边界裁切，保留区的解码样本与原音逐点一致。技术检查不能代替听感判断，本轮没有逐条独立人工听审。原始资料的词性、专有名词与多义词仍可能存在读法差异。

34yaji1 补齐 1,691 条原创例句，另修订已有例句。沿用上述模型、声线及编码，双口音合计新增 3,382 段整句录音，替换 60 段整句录音。重新合成 21 段词头，另对 294 段英音词头逐条处理尾部静音、孤立脉冲或多余的摩擦音。按波形、音素及英文识别结果复核，未做人工听审。该版完整离线清单为 3,488 个文件，共 525,629,736 字节。旧分包供旧版兼容使用。

独立单 HTML 版保留完整基础语音，每口音最多内嵌 12 MiB 的增量自然语音，按现有分包顺序选取。网页版的全库自然语音由用户主动下载后用于离线收听。
