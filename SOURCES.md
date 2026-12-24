# 芽记单词 · 来源与授权

内置 6,937 个大小写归一后的词头。以下数字是此版本实际收录量。标签之间有重叠，学习记录按词头共享。考试范围依据开源词表，不能据此断言覆盖某年官方大纲的所有词义和短语。

| 词书 | 数量 | 选取规则 |
| --- | ---: | --- |
| 大学英语四级 | 3,849 | ECDICT cet4 标签 |
| 大学英语六级 | 5,407 | ECDICT cet6 标签 |
| 考研英语 | 4,801 | ECDICT ky 标签 |
| 高频核心词汇 | 2,000 | ECDICT 正 frq 值升序，取有中文释义的小写英文字母词头前 2,000 项 |
| 易混淆词汇 | 80 | 40 对人工编写的辨析和示例搭配，释义来自词典 |
| 自定义单词本 | 初始 0 | 由使用者维护，存于本机浏览器 |

## 数据

- 英汉词典、标签、词频和词形来自 skywind3000/ECDICT 的 ecdict.csv，MIT，Copyright (c) 2025 Linwei。保留有中文的释义行，优先通用义，纠正部分高频释义及大小写，清理转义和标点。5,578 项有词形字段。词形包含程序生成的变化。https://github.com/skywind3000/ECDICT · licenses/ECDICT.txt
- 英美音标来自 dohliam 的 ipa-dict。美音 6,873 项，en_US.txt 基于 Lingliang Zhang 的 cmudict-ipa 与 CMUdict。分别遵循 MIT 和 CMU 的许可，见 licenses/IPA.txt、CMU.txt、CMUdict.txt。英音 6,500 项，en_UK.txt 源于 leoboiko/ipacards，按 GPLv3 发布。data/uk.tsv 为筛选后的独立英音数据及可编辑源码，筛选脚本见 tools/build.py，许可全文见 licenses/GPL.txt。https://github.com/open-dict-data/ipa-dict · https://github.com/leoboiko/ipacards · https://github.com/lingz/cmudict-ipa
- 内置 13,874 段 MP3，为本地 eSpeak NG 1.50 合成的英美发音，编码使用 LAME，分包索引见 data/audio.json。工具为 GPLv3+、LGPL 许可，仅分发合成结果。设备有匹配的本地语音时也可通过 Web Speech API 播放。合成语音有机械感，多音词读音可能只符合某一义项。https://github.com/espeak-ng/espeak-ng · https://lame.sourceforge.io/
- 3,362 个词头有双语例句，来自 www.manythings.org/anki 与 Tatoeba，cmn-eng.zip（2026-02-13），CC BY 2.0 FR。英文与中文原句 ID、作者逐句保留在 data/words.json 的 ex 第三项和词卡「例句署名」。中文用 OpenCC 转为简体，例句按完整词头和长度筛选。填空时临时遮挡目标词。语料可能有错译，例句不一定对应首个义项。https://www.manythings.org/anki/ · https://tatoeba.org/ · https://creativecommons.org/licenses/by/2.0/fr/ · licenses/_about.txt
- 词组和部分义项的近反义词来自 WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved. 沿用 WordNet 授权及免责声明，详见 licenses/WordNet.txt。对词头所在同义集、反义指针和双词词组取交集，每类至多展示三项。词组字段共 4,046 项，另有辨析搭配。近义 4,711 项，反义 880 项。联想或词缀助记 257 项，含按词尾与词库词头匹配的拼写提示。https://wordnet.princeton.edu/
- 界面导航图标节选自 lucide-static 0.468.0，ISC，源自 Feather 的部分为 MIT，见 licenses/Lucide.txt。品牌、读书兔、草地与快捷练习插画由本项目脚本绘制。https://lucide.dev/
- 字体后备采用 Noto Sans CJK SC 的改名子集 BudSC，© 2014–2021 Adobe，SIL OFL 1.1。见 licenses/Noto.txt。https://github.com/notofonts/noto-cjk

## 重新生成

成品包含静态数据和许可，运行时不需要构建。以下路径只用于开发者重做数据。

1. 在仓库外的工作目录准备 ECDICT 的 ecdict.csv，ipa-dict 的 data/en_US.txt 和 data/en_UK.txt 分别保存为 us.txt 和 uk.txt。解压 https://www.manythings.org/anki/cmn-eng.zip 得到 cmn.txt，解压 https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip 得到 wordnet 目录。
2. Python 3.10 以上安装 opencc-python-reimplemented，运行仓库中的 tools/build.py。脚本从当前工作目录读取源文件。上游版本更新会改变覆盖量，重新生成后应复查数据。
3. 安装 eSpeak NG 与 Python lameenc，运行 tools/sound.py 生成两套发音。需要重新绘图时使用 cairocffi、Pillow、NumPy 运行 tools/art.py。Ubuntu 安装 fonts-noto-cjk、Python fonttools、brotli 后可用 tools/fonts.py 重新生成字体子集。
4. 数据或前端静态文件改变后更新 sw.js 的 cacheName。重新生成音频时同时更新 audioCache。浏览器安装完成后关闭所有芽记页面，再次打开即可启用新版。独立版生成脚本 tools/standalone.py 接受一个目标 HTML 路径。
