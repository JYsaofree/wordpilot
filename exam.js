// Optional English exam book. Static content is separate from private answers.
export function openExam({host, theme, exit, storageKey, stillOwner = () => true}) {
  const words = [{"id":"w001","unit":1,"en":"scientific literature","zh":"科技文献","level":"会写","variants":[],"note":"literature 在这里统指文献。三篇文章写 three articles。"},
    {"id":"w002","unit":1,"en":"scholarly publication","zh":"学术出版物","level":"会写","variants":["academic publication","scholarly publications","academic publications"],"note":"publication 可数，如 two scholarly publications。"},
    {"id":"w003","unit":1,"en":"empirical","zh":"实证的","level":"会写","variants":[],"note":"依据实验或观察，如 empirical evidence（实证证据）。"},
    {"id":"w004","unit":1,"en":"theoretical","zh":"理论的","level":"会写","variants":[],"note":"从理论出发推导或解释，如 a theoretical model（理论模型）。"},
    {"id":"w005","unit":1,"en":"primary literature","zh":"一次文献","level":"会写","variants":[],"note":"先问谁首次报告研究。团队首次公布实验数据就属这一类。"},
    {"id":"w006","unit":1,"en":"secondary literature","zh":"二次文献","level":"会写","variants":[],"note":"按本书分类，比较并综合多项已有研究的综述属于这一类。"},
    {"id":"w007","unit":1,"en":"tertiary literature","zh":"三次文献","level":"会写","variants":[],"note":"把已有知识整理成供入门或查阅的材料，如百科条目。"},
    {"id":"w008","unit":1,"en":"comprise","zh":"包含","level":"能认","variants":[],"note":"A comprises B and C 表示 A 包括 B 和 C，整体在前。"},
    {"id":"w009","unit":1,"en":"synthesize","zh":"综合","level":"能认","variants":["synthesise"],"note":"synthesize findings from several studies 表示综合多项研究的发现。"},
    {"id":"w010","unit":1,"en":"dissemination","zh":"传播","level":"能认","variants":[],"note":"dissemination of findings 指研究成果的传播，动词为 disseminate。"},
    {"id":"w011","unit":1,"en":"processing depth","zh":"加工深度","level":"能认","variants":["depth of processing"],"note":"看作者怎样处理已有信息。判断文献形式则看 form。"},
    {"id":"w012","unit":1,"en":"formality","zh":"正式性","level":"会写","variants":[],"note":"把 got the data 换成 obtained the data，语体更正式。"},
    {"id":"w013","unit":1,"en":"conciseness","zh":"简洁性","level":"会写","variants":["concision"],"note":"用 because 替换 due to the fact that，意思相同，字数更少。"},
    {"id":"w014","unit":1,"en":"directness","zh":"直接性","level":"会写","variants":[],"note":"直接说清主要发现，仍可用 may 表示不确定。"},
    {"id":"w015","unit":1,"en":"objectivity","zh":"客观性","level":"会写","variants":[],"note":"让证据决定结论的范围，避免用个人好恶评价结果。"},
    {"id":"w016","unit":1,"en":"nominalization","zh":"名词化","level":"会写","variants":["nominalisation"],"note":"evaluate the device 可改成名词短语 evaluation of the device。"},
    {"id":"w017","unit":1,"en":"hedging","zh":"谨慎限定","level":"会写","variants":[],"note":"may 表可能，tend to 表倾向，翻译时保留这些限制。"},
    {"id":"w018","unit":1,"en":"passive voice","zh":"被动语态","level":"会写","variants":["the passive voice"],"note":"were recorded 意为“被记录”，常用 be 加过去分词。"},
    {"id":"w019","unit":1,"en":"imperative sentence","zh":"祈使句","level":"会写","variants":["an imperative sentence"],"note":"“Record the time.” 用动词原形开头，发出操作指令。"},
    {"id":"w020","unit":1,"en":"conversion","zh":"词性转换","level":"能认","variants":[],"note":"从 test the device 到 a test，词形不变，动词变成名词。"},
    {"id":"w021","unit":1,"en":"clause","zh":"从句","level":"能认","variants":[],"note":"在 “We found that A was faster.” 中，that 引导宾语从句。"},
    {"id":"w022","unit":1,"en":"gerund","zh":"动名词","level":"能认","variants":[],"note":"在 “Reducing noise improves accuracy.” 中，Reducing noise 整体作主语。"},
    {"id":"w023","unit":1,"en":"infinitive","zh":"不定式","level":"能认","variants":[],"note":"aim to compare 中的 to compare 是不定式，to 后用动词原形。"},
    {"id":"w024","unit":1,"en":"suffix","zh":"后缀","level":"能认","variants":[],"note":"improve 加后缀 -ment 得到名词 improvement。"},
    {"id":"w025","unit":1,"en":"syntax","zh":"句法","level":"能认","variants":[],"note":"看词语如何组成句子，例如长主语在哪里结束。"},
    {"id":"w026","unit":1,"en":"tense","zh":"时态","level":"能认","variants":[],"note":"表格现在展示的内容用 shows，已完成的测试可用 tested。"},
    {"id":"w027","unit":1,"en":"subjunctive mood","zh":"虚拟语气","level":"能认","variants":["the subjunctive mood"],"note":"If the sample were larger 表示假设，单数主语也可用 were。"},
    {"id":"w028","unit":2,"en":"journal","zh":"期刊","level":"会写","variants":["journals"],"note":"journal 指整份刊物，issue 指一期，article 指一篇。"},
    {"id":"w029","unit":2,"en":"journal article","zh":"期刊文章","level":"会写","variants":["journal articles","article in a journal"],"note":"一篇文章可说 a journal article，刊登在期刊上用 in a journal。"},
    {"id":"w030","unit":2,"en":"review article","zh":"综述论文","level":"会写","variants":["review articles","review paper","review papers"],"note":"综合已有研究的综述也可刊在期刊上。book review 则是书评。"},
    {"id":"w031","unit":2,"en":"impact factor","zh":"影响因子","level":"会写","variants":["journal impact factor"],"note":"这里评价的是期刊，不能据此判断单篇论文的质量。"},
    {"id":"w032","unit":2,"en":"serial","zh":"连续出版物","level":"能认","variants":["serial publication"],"note":"连续分期出版的刊物，期刊是其中一类。"},
    {"id":"w033","unit":2,"en":"peer review","zh":"同行评审","level":"能认","variants":[],"note":"同领域的专家评阅稿件。修饰期刊可用 peer-reviewed。"},
    {"id":"w034","unit":2,"en":"citation index","zh":"引文索引","level":"能认","variants":[],"note":"A was cited by B 意为 B 引用了 A，注意方向。"},
    {"id":"w035","unit":2,"en":"immediacy index","zh":"即年指标","level":"能认","variants":[],"note":"关注当年发表的文章在当年被引用的情况。"},
    {"id":"w036","unit":2,"en":"cited half-life","zh":"被引半衰期","level":"能认","variants":[],"note":"把当年的被引次数按文献由新到旧累计，达到一半时对应的年限。"},
    {"id":"w037","unit":2,"en":"DOI","zh":"数字对象标识符","level":"能认","variants":["digital object identifier"],"note":"全称 Digital Object Identifier，可用于标识单篇论文。"},
    {"id":"w038","unit":2,"en":"ISSN","zh":"国际标准连续出版物号","level":"能认","variants":["international standard serial number"],"note":"全称 International Standard Serial Number，用于识别连续出版物。"},
    {"id":"w039","unit":3,"en":"monograph","zh":"专著","level":"会写","variants":["monographs"],"note":"词尾是 -graph。专著聚焦一个专题，可以合著。"},
    {"id":"w040","unit":3,"en":"scholarly monograph","zh":"学术专著","level":"会写","variants":["academic monograph","academic monographs","scholarly monographs"],"note":"侧重围绕一个专门问题展开系统、深入的学术论证。"},
    {"id":"w041","unit":3,"en":"creativity","zh":"创造性","level":"会写","variants":[],"note":"从 creative 变成名词，去掉词尾 e 再加 -ity。"},
    {"id":"w042","unit":3,"en":"in depth","zh":"深入地","level":"能认","variants":[],"note":"表示“深入研究”可写 study in depth，修饰名词写 an in-depth study。"},
    {"id":"w043","unit":3,"en":"edition","zh":"版本","level":"能认","variants":[],"note":"the second edition 是第二版，别与期刊的第二期混淆。"},
    {"id":"w044","unit":3,"en":"co-author","zh":"合著者","level":"能认","variants":["coauthor"],"note":"共同撰写同一部作品的人。也可连写为 coauthor。"},
    {"id":"w045","unit":3,"en":"authority","zh":"权威性","level":"能认","variants":[],"note":"这里指著作的权威性。an authority on X 还可指 X 领域的权威人士。"},
    {"id":"w046","unit":4,"en":"conference documents","zh":"会议文献","level":"会写","variants":["conference document"],"note":"会议文献是总称，包括征稿通知、会议论文和论文集等。"},
    {"id":"w047","unit":4,"en":"conference paper","zh":"会议论文","level":"会写","variants":["conference papers"],"note":"一篇在会上交流的论文。收入论文集可说 in the proceedings。"},
    {"id":"w048","unit":4,"en":"conference proceedings","zh":"会议论文集","level":"会写","variants":["proceedings","proceedings of a conference"],"note":"proceedings 保留词尾 s。论文集可能只收部分论文或摘要。"},
    {"id":"w049","unit":4,"en":"call for papers","zh":"征稿通知","level":"会写","variants":["a call for papers"],"note":"会前邀请投稿，papers 用复数。常缩写为 CFP。"},
    {"id":"w050","unit":4,"en":"symposium","zh":"专题研讨会","level":"能认","variants":[],"note":"多位专家围绕相关主题作简短报告。"},
    {"id":"w051","unit":4,"en":"panel","zh":"小组讨论","level":"能认","variants":["panel discussion"],"note":"panel discussion 通常由主持人引导几位嘉宾讨论。"},
    {"id":"w052","unit":4,"en":"workshop","zh":"工作坊","level":"能认","variants":[],"note":"工作坊强调参与和实操，例如分组练习一种研究技能。"},
    {"id":"w053","unit":4,"en":"present a paper","zh":"报告论文","level":"能认","variants":["give a paper","deliver a paper"],"note":"present 是动词，present a paper at a conference 指在会上报告论文。"},
    {"id":"w054","unit":5,"en":"graduation paper","zh":"毕业论文","level":"会写","variants":["graduation papers"],"note":"本书用 graduation papers 作类名，提交一篇用单数。"},
    {"id":"w055","unit":5,"en":"master’s thesis","zh":"硕士论文","level":"会写","variants":["master's thesis"],"note":"master’s 要写所有格。按本书用语，硕士论文配 thesis。"},
    {"id":"w056","unit":5,"en":"doctoral dissertation","zh":"博士论文","level":"会写","variants":["PhD dissertation","Ph.D. dissertation","doctoral thesis","PhD thesis","Ph.D. thesis"],"note":"本书用 doctoral dissertation，注意双写 s。其他地区也用 doctoral thesis。"},
    {"id":"w057","unit":5,"en":"degree","zh":"学位","level":"会写","variants":[],"note":"earn a degree 表示取得学位，submit a thesis 指提交学位论文。"},
    {"id":"w058","unit":5,"en":"supervisor","zh":"导师","level":"能认","variants":["thesis supervisor","academic supervisor","advisor","adviser"],"note":"thesis supervisor 指指导学位论文的老师。"},
    {"id":"w059","unit":5,"en":"oral defence","zh":"口头答辩","level":"能认","variants":["oral defense"],"note":"论文答辩用 oral defence，美式拼写为 oral defense。"},
    {"id":"w060","unit":5,"en":"theses","zh":"学位论文复数","level":"能认","variants":[],"note":"thesis 变复数时把 -is 改成 -es，同样有 hypothesis → hypotheses。"},
    {"id":"w061","unit":5,"en":"submit","zh":"提交","level":"能认","variants":[],"note":"submit A to B 表示向 B 提交 A。过去式 submitted 双写 t。"},
    {"id":"w062","unit":5,"en":"meet the requirements","zh":"满足要求","level":"能认","variants":["meet requirements","satisfy the requirements","satisfy requirements"],"note":"meet the requirements for graduation 表示满足毕业要求。"},
    {"id":"w063","unit":6,"en":"technical report","zh":"技术报告","level":"会写","variants":["technical reports"],"note":"用形容词 technical 修饰 report，常记录项目过程、进展或结果。"},
    {"id":"w064","unit":6,"en":"process","zh":"过程","level":"会写","variants":[],"note":"the testing process 指测试经过，回答“怎样做”。"},
    {"id":"w065","unit":6,"en":"progress","zh":"进展","level":"会写","variants":[],"note":"make progress 指取得进展，通常不用不定冠词。"},
    {"id":"w066","unit":6,"en":"progress report","zh":"进展报告","level":"会写","variants":["progress reports"],"note":"记录项目做到哪一步，结题时提交的则是 final report。"},
    {"id":"w067","unit":6,"en":"confidential","zh":"保密的","level":"能认","variants":[],"note":"a confidential report 指一份保密报告，注意原文是否有范围限制。"},
    {"id":"w068","unit":6,"en":"serial number","zh":"序列号","level":"能认","variants":[],"note":"报告可独立成篇，同时有连续编号。"},
    {"id":"w069","unit":6,"en":"final report","zh":"最终报告","level":"能认","variants":[],"note":"项目结束时提交。中途汇报进展用 progress report。"},
    {"id":"w070","unit":6,"en":"sponsor","zh":"资助方","level":"能认","variants":[],"note":"the project sponsor 指资助或支持这一项目的机构或个人。"},
    {"id":"w071","unit":7,"en":"science news","zh":"科技新闻","level":"会写","variants":[],"note":"news 虽以 s 结尾，通常按不可数名词处理，作主语用单数谓语。"},
    {"id":"w072","unit":7,"en":"a science news story","zh":"一则科技新闻","level":"会写","variants":["a piece of science news","a science news item","a science news report"],"note":"用 story 来计数。两则可说 two science news stories。"},
    {"id":"w073","unit":7,"en":"scientific evidence","zh":"科学证据","level":"会写","variants":[],"note":"evidence 通常不可数。一条证据用 a piece of evidence。"},
    {"id":"w074","unit":7,"en":"headline","zh":"新闻标题","level":"能认","variants":[],"note":"标在新闻最上方的标题，下方开篇概括要点的是 lead。"},
    {"id":"w075","unit":7,"en":"lead","zh":"导语","level":"能认","variants":["lede"],"note":"在新闻中指开头点明关键信息的部分，也拼作 lede。"},
    {"id":"w076","unit":7,"en":"general public","zh":"公众","level":"能认","variants":["the general public"],"note":"面向普通读者可说 for the general public，注意定冠词。"},
    {"id":"w077","unit":7,"en":"jargon","zh":"专业行话","level":"能认","variants":[],"note":"指业内人士使用的术语，面向公众时可换成 plain language。"},
    {"id":"w078","unit":8,"en":"patent","zh":"专利","level":"会写","variants":["patents"],"note":"apply for a patent 是申请专利，是否获批要看 grant。"},
    {"id":"w079","unit":8,"en":"invention","zh":"发明","level":"会写","variants":[],"note":"发明本身用 invention，发明人用 inventor。"},
    {"id":"w080","unit":8,"en":"patent application","zh":"专利申请","level":"会写","variants":["application for a patent"],"note":"file a patent application 指提交专利申请，尚不能说明已获授权。"},
    {"id":"w081","unit":8,"en":"claim","zh":"权利要求","level":"会写","variants":["claims","patent claim","patent claims"],"note":"在专利文献中，claims 用来界定请求保护的范围。"},
    {"id":"w082","unit":8,"en":"exclusive right","zh":"排他性权利","level":"能认","variants":[],"note":"也可译为“专有权”，读定义时留意地域和期限。"},
    {"id":"w083","unit":8,"en":"applicant","zh":"申请人","level":"能认","variants":[],"note":"applicant 看谁提出申请，inventor 看谁作出发明。"},
    {"id":"w084","unit":8,"en":"inventor","zh":"发明人","level":"能认","variants":[],"note":"invent 加 -or 表示发明人，发明人和申请人可能不同。"},
    {"id":"w085","unit":8,"en":"be granted a patent","zh":"获授专利","level":"能认","variants":["be awarded a patent","obtain a patent","receive a patent"],"note":"主语是获授者。grant 在这里是动词“授予”。"},
    {"id":"w086","unit":9,"en":"product specifications","zh":"产品规格说明","level":"会写","variants":["product specification"],"note":"常用复数列出某型号的参数。specification 的词尾是 -fication。"},
    {"id":"w087","unit":9,"en":"dimensions","zh":"尺寸","level":"会写","variants":[],"note":"规格表里通常用复数表示长、宽、高等尺寸。"},
    {"id":"w088","unit":9,"en":"capacity","zh":"容量","level":"会写","variants":[],"note":"battery capacity 指电池容量，battery life 则可指续航时间。"},
    {"id":"w089","unit":9,"en":"rated power","zh":"额定功率","level":"能认","variants":[],"note":"看功率单位 W。rated 是“额定的”，maximum 是“最大的”。"},
    {"id":"w090","unit":9,"en":"operating temperature","zh":"工作温度","level":"能认","variants":[],"note":"设备工作时的温度条件，区别于 storage temperature（储存温度）。"},
    {"id":"w091","unit":9,"en":"up to","zh":"至多","level":"能认","variants":["at most"],"note":"up to ten hours 表示最长十小时，实际时长可能更短。"},
    {"id":"w092","unit":9,"en":"at least","zh":"至少","level":"能认","variants":["no less than"],"note":"at least ten hours 表示不少于十小时，给出的是下限。"},
    {"id":"w093","unit":10,"en":"government publication","zh":"政府出版物","level":"会写","variants":["government publications"],"note":"先看正式发布者。government 要保留 govern 末尾的 n。"},
    {"id":"w094","unit":10,"en":"government agency","zh":"政府机构","level":"会写","variants":["government agencies","government body","government bodies"],"note":"published by a government agency 中，by 后是发布机构。"},
    {"id":"w095","unit":10,"en":"issue","zh":"发布","level":"会写","variants":["publish","release"],"note":"在 issue a report 中作动词“发布”。在期刊信息中作名词“期”。"},
    {"id":"w096","unit":10,"en":"statistical yearbook","zh":"统计年鉴","level":"能认","variants":[],"note":"yearbook 写成一个词，statistical 表示“统计的”。"},
    {"id":"w097","unit":10,"en":"official bulletin","zh":"官方公报","level":"能认","variants":[],"note":"bulletin 是公告或公报，注意中间的双写 l。"},
    {"id":"w098","unit":10,"en":"figures","zh":"统计数据","level":"能认","variants":["statistics","statistical data"],"note":"figures for each region 指各地区的数据。Figure 1 则是图 1。"},
    {"id":"w099","unit":11,"en":"standard","zh":"标准","level":"会写","variants":["standards"],"note":"某型号的参数看规格表，多方通用的要求或测试方法看标准。"},
    {"id":"w100","unit":11,"en":"standardization","zh":"标准化","level":"会写","variants":["standardisation"],"note":"从 standard 到 standardize，再到 standardization，英式也可用 -isation。"},
    {"id":"w101","unit":11,"en":"requirement","zh":"要求","level":"会写","variants":["requirements"],"note":"meet a requirement 指满足一项要求，区分要求与建议。"},
    {"id":"w102","unit":11,"en":"guideline","zh":"指南","level":"能认","variants":["guidelines"],"note":"给出如何做的指导。判断是否强制还要看条文措辞。"},
    {"id":"w103","unit":11,"en":"test method","zh":"测试方法","level":"能认","variants":["testing method"],"note":"a test method for measuring power 表示测量功率的测试方法。"},
    {"id":"w104","unit":11,"en":"comply with","zh":"符合","level":"能认","variants":["conform to"],"note":"comply with a standard 表示符合某项标准，介词用 with。"},
    {"id":"w105","unit":11,"en":"consistency","zh":"一致性","level":"能认","variants":[],"note":"统一测试方法有助于保持结果的一致性，形容词为 consistent。"},
    {"id":"w106","unit":12,"en":"title","zh":"标题","level":"会写","variants":[],"note":"论文标题便于读者判断主题和检索，新闻标题常用 headline。"},
    {"id":"w107","unit":12,"en":"author affiliation","zh":"作者所属机构","level":"会写","variants":["author affiliations","author's affiliation","author’s affiliation"],"note":"看作者姓名上标对应哪所学校或哪个机构，注意 affiliation 双写 f。"},
    {"id":"w108","unit":12,"en":"first author","zh":"第一作者","level":"会写","variants":["the first author"],"note":"先看署名顺序，排在第一位的作者也可能兼任通讯作者。"},
    {"id":"w109","unit":12,"en":"corresponding author","zh":"通讯作者","level":"会写","variants":["the corresponding author"],"note":"负责论文相关联系。星号的具体含义要查脚注。"},
    {"id":"w110","unit":12,"en":"descriptive","zh":"描述性的","level":"能认","variants":[],"note":"descriptive title 点明研究主题，通常不直接给出结论。"},
    {"id":"w111","unit":12,"en":"declarative","zh":"陈述性的","level":"能认","variants":[],"note":"declarative title 直接陈述主要发现，如“甲组记住了更多词”。"},
    {"id":"w112","unit":12,"en":"interrogative","zh":"疑问的","level":"能认","variants":[],"note":"interrogative title 以问题作标题，找 Does 或 How 等问句线索。"},
    {"id":"w113","unit":12,"en":"compound","zh":"复合的","level":"能认","variants":[],"note":"compound title 常由主标题与副标题组成，注意冒号或破折号。"},
    {"id":"w114","unit":13,"en":"abstract","zh":"摘要","level":"会写","variants":[],"note":"论文摘要按本书五要素复习，考试另写的英文总结叫 summary。"},
    {"id":"w115","unit":13,"en":"background","zh":"背景","level":"会写","variants":[],"note":"交代研究背景，如学习者为什么需要长期记住单词。"},
    {"id":"w116","unit":13,"en":"problem","zh":"问题","level":"会写","variants":[],"note":"摘要第二要素，说明要解决什么问题，常可从 whether 后找到。"},
    {"id":"w117","unit":13,"en":"method","zh":"方法单数","level":"会写","variants":[],"note":"表示一种方法时用单数 method，方法章节名用 Methods。"},
    {"id":"w118","unit":13,"en":"result","zh":"结果单数","level":"会写","variants":[],"note":"a result 是一项结果，结果章节名用 Results。"},
    {"id":"w119","unit":13,"en":"conclusion","zh":"结论","level":"会写","variants":[],"note":"从发现中得出判断。具体测到了什么属于 result。"},
    {"id":"w120","unit":13,"en":"informative abstract","zh":"报道性摘要","level":"会写","variants":[],"note":"报道具体发现或结论。读摘要时找作者得出了什么结果。"},
    {"id":"w121","unit":13,"en":"indicative abstract","zh":"指示性摘要","level":"会写","variants":["descriptive abstract"],"note":"指明内容和范围，通常不详述结果。也称 descriptive abstract。"},
    {"id":"w122","unit":13,"en":"structured abstract","zh":"结构式摘要","level":"会写","variants":[],"note":"看是否用小标题分开各要素。结构式摘要也可报告具体结果。"},
    {"id":"w123","unit":13,"en":"graphical abstract","zh":"图形摘要","level":"会写","variants":[],"note":"用图形概括研究要点，判断依据是呈现方式。"},
    {"id":"w124","unit":13,"en":"descriptive abstract","zh":"描述性摘要","level":"能认","variants":["indicative abstract"],"note":"也称 indicative abstract，重在提示主题与范围。"},
    {"id":"w125","unit":13,"en":"subheading","zh":"小标题","level":"能认","variants":[],"note":"用来划分各部分的小标题，如结构式摘要中的 Methods。"},
    {"id":"w126","unit":13,"en":"self-contained","zh":"独立完整的","level":"能认","variants":[],"note":"a self-contained abstract 指读者不查正文也能读懂的摘要。"},
    {"id":"w127","unit":13,"en":"scope","zh":"范围","level":"能认","variants":[],"note":"the scope of the study 指研究涉及哪些对象或问题。"},
    {"id":"w128","unit":13,"en":"concise","zh":"简明的","level":"能认","variants":[],"note":"形容摘要简明可用 a concise abstract，对应名词是 conciseness。"},
    {"id":"w129","unit":13,"en":"be correlated with","zh":"与……相关","level":"能认","variants":[],"note":"A is correlated with B 只说明相关，不能直接译成“A 导致 B”。"},
    {"id":"w130","unit":14,"en":"introduction","zh":"引言","level":"会写","variants":[],"note":"本书四步为确立领域、回顾前人、指出空白、说明本文如何回应。"},
    {"id":"w131","unit":14,"en":"research gap","zh":"研究空白","level":"会写","variants":["gap in the research","gap in research","a research gap"],"note":"little is known about 提示“所知甚少”，常用来指出空白。"},
    {"id":"w132","unit":14,"en":"previous research","zh":"先前研究","level":"会写","variants":["prior research","previous studies","prior studies","earlier research","earlier studies"],"note":"previous research 指前人研究，the present study 指本项研究。"},
    {"id":"w133","unit":14,"en":"hypothesis","zh":"假设","level":"会写","variants":[],"note":"复数为 hypotheses。test a hypothesis 指检验假设。"},
    {"id":"w134","unit":14,"en":"aim to","zh":"旨在","level":"会写","variants":[],"note":"aim to 后接动词原形，如 aim to compare two groups。"},
    {"id":"w135","unit":14,"en":"rationale","zh":"研究理由","level":"能认","variants":["research rationale","rationale for the study","rationale for the research"],"note":"the rationale for the study 说明为什么要做这项研究。"},
    {"id":"w136","unit":14,"en":"significance","zh":"重要性","level":"能认","variants":["importance"],"note":"引言里常指研究的重要性。statistical significance 则是统计显著性。"},
    {"id":"w137","unit":14,"en":"niche","zh":"研究切入点","level":"能认","variants":["research niche"],"note":"establish a niche 表示指出尚待解决的问题，为本文找到切入点。"},
    {"id":"w138","unit":14,"en":"research territory","zh":"研究领域","level":"能认","variants":["research area","field of research","research field","area of research"],"note":"establish a research territory 指引言开头确立研究领域。"},
    {"id":"w139","unit":14,"en":"fill the gap","zh":"填补空白","level":"能认","variants":["fill a gap","fill the research gap","bridge the gap"],"note":"引言先指出还有什么未知，再说明本研究如何填补这一空白。"},
    {"id":"w140","unit":14,"en":"drawback","zh":"缺点","level":"能认","variants":[],"note":"a drawback of this method 表示这种方法的一个缺点。"},
    {"id":"w141","unit":15,"en":"methods","zh":"方法章节","level":"会写","variants":[],"note":"本书章节名用复数，说明研究如何开展，便于评估和重复。"},
    {"id":"w142","unit":15,"en":"materials","zh":"材料","level":"会写","variants":["material"],"note":"背词实验中的单词表是材料，记录用的计时器属于工具。"},
    {"id":"w143","unit":15,"en":"instruments","zh":"仪器","level":"会写","variants":["instrument"],"note":"计时器是测量工具。方法章节常交代用了什么仪器。"},
    {"id":"w144","unit":15,"en":"participants","zh":"参与者","level":"会写","variants":["participant"],"note":"指参与研究的人。分组实验中，两组学习者都是 participants。"},
    {"id":"w145","unit":15,"en":"procedure","zh":"步骤","level":"会写","variants":["procedures","steps","step"],"note":"the experimental procedure 说明实验操作先后如何安排。"},
    {"id":"w146","unit":15,"en":"data collection","zh":"数据收集","level":"会写","variants":[],"note":"登记每个人得了几分属于收集数据，求平均分属于分析数据。"},
    {"id":"w147","unit":15,"en":"data analysis","zh":"数据分析","level":"会写","variants":[],"note":"比较两组均值属于分析。analysis 的复数是 analyses。"},
    {"id":"w148","unit":15,"en":"informed consent","zh":"知情同意","level":"能认","variants":[],"note":"obtain informed consent from participants 表示取得参与者的知情同意。"},
    {"id":"w149","unit":15,"en":"ethical approval","zh":"伦理审批","level":"能认","variants":["ethics approval"],"note":"看哪个机构批准研究。参与者本人同意参加用 informed consent。"},
    {"id":"w150","unit":15,"en":"assess","zh":"评估","level":"能认","variants":["evaluate"],"note":"assess the reliability of a test 表示评估一项测试的可靠性。"},
    {"id":"w151","unit":15,"en":"validate","zh":"验证","level":"能认","variants":[],"note":"validate a method 指验证方法是否适用于预定目的。"},
    {"id":"w152","unit":15,"en":"carry out","zh":"开展","level":"能认","variants":["conduct"],"note":"carry out an experiment 指开展实验，过去式为 carried out。"},
    {"id":"w153","unit":16,"en":"results","zh":"结果章节","level":"会写","variants":[],"note":"本书章节名用复数。先交代条件，再给数据，最后概括发现。"},
    {"id":"w154","unit":16,"en":"main findings","zh":"主要发现","level":"会写","variants":["key findings","principal findings","major findings"],"note":"甲组平均回忆 21 个词，乙组 17 个，可概括为甲组平均多记住 4 个词。"},
    {"id":"w155","unit":16,"en":"figure","zh":"图","level":"会写","variants":[],"note":"论文中的 Figure 1 指图 1。统计年鉴中的 figures 可指数据。"},
    {"id":"w156","unit":16,"en":"table","zh":"表","level":"会写","variants":[],"note":"Table 1 指表 1。图和表各自编号，第一张表和第一幅图都可用 1。"},
    {"id":"w157","unit":16,"en":"significantly","zh":"显著地","level":"会写","variants":[],"note":"significantly higher 可译为“显著更高”。仅凭均值差无法断定统计显著。"},
    {"id":"w158","unit":16,"en":"figure legend","zh":"图注","level":"能认","variants":["figure caption"],"note":"按本书的排版，图注在图下，表题在表上。"},
    {"id":"w159","unit":16,"en":"pie chart","zh":"饼图","level":"能认","variants":["pie graph"],"note":"用扇区大小表示各部分占总体的比例。"},
    {"id":"w160","unit":16,"en":"flow chart","zh":"流程图","level":"能认","variants":["flowchart"],"note":"展示步骤及先后关系，也可连写为 flowchart。"},
    {"id":"w161","unit":16,"en":"increase from … to …","zh":"由……增加到……","level":"能认","variants":["increase from ... to ...","increase from...to...","increase from…to…","increase from to","increase from A to B","increase from X to Y","increase from …… to ……","increase from……to……"],"note":"increase from 40% to 50% 中，from 后是起点，to 后是终点。"},
    {"id":"w162","unit":16,"en":"increase by","zh":"增加了……","level":"能认","variants":[],"note":"从 40% 升至 50% 是 increase by 10 percentage points，相对增长 25%。"},
    {"id":"w163","unit":17,"en":"discussion","zh":"讨论","level":"会写","variants":[],"note":"讨论部分解释发现、比较已有研究，还可交代局限。"},
    {"id":"w164","unit":17,"en":"interpretation","zh":"解释","level":"会写","variants":[],"note":"an interpretation of the results 指对结果的解读，侧重数据意味着什么。"},
    {"id":"w165","unit":17,"en":"limitation","zh":"局限","level":"会写","variants":["limitations"],"note":"只测了一周后的成绩，无法判断一个月后的表现，这就是研究局限。"},
    {"id":"w166","unit":17,"en":"implication","zh":"含义或启示","level":"会写","variants":["implications"],"note":"implications for teaching 指研究对教学实践有何启示。"},
    {"id":"w167","unit":17,"en":"be consistent with","zh":"与……一致","level":"能认","variants":[],"note":"be consistent with earlier findings 表示与以往发现相符。"},
    {"id":"w168","unit":17,"en":"be attributed to","zh":"被归因于","level":"能认","variants":[],"note":"A may be attributed to B 表示 A 可能归因于 B，别漏掉“可能”。"},
    {"id":"w169","unit":17,"en":"account for","zh":"解释原因","level":"能认","variants":[],"note":"account for the difference 指解释差异，account for 30% 指占 30%。"},
    {"id":"w170","unit":17,"en":"discrepancy","zh":"差异","level":"能认","variants":["difference","discrepancies","differences"],"note":"a discrepancy between A and B 指两者之间不一致的地方。"},
    {"id":"w171","unit":17,"en":"possible explanation","zh":"可能的解释","level":"能认","variants":["a possible explanation","one possible explanation"],"note":"one possible explanation is that 后接一种推测，保留不确定语气。"},
    {"id":"w172","unit":18,"en":"draw a conclusion","zh":"得出结论","level":"会写","variants":["reach a conclusion","come to a conclusion","draw conclusions","draw the conclusion"],"note":"draw a conclusion from the data 表示根据数据得出结论。"},
    {"id":"w173","unit":18,"en":"contribution","zh":"贡献","level":"会写","variants":["contributions"],"note":"make a contribution to the field 指对该领域作出贡献。"},
    {"id":"w174","unit":18,"en":"future research","zh":"未来研究","level":"会写","variants":["future studies"],"note":"写研究展望时常用，research 在这里通常不用复数。"},
    {"id":"w175","unit":18,"en":"recommendation","zh":"建议","level":"会写","variants":["recommendations","suggestion","suggestions"],"note":"make a recommendation 表示提出建议。注意单写 c、双写 m。"},
    {"id":"w176","unit":18,"en":"generalize","zh":"推广结论","level":"能认","variants":["generalise","generalize the findings","generalise the findings","generalize the results","generalise the results","generalize the conclusions","generalise the conclusions"],"note":"generalize the findings to other groups 指把发现推广到其他群体。"},
    {"id":"w177","unit":18,"en":"summarize","zh":"概括","level":"能认","variants":["summarise"],"note":"summarize the main findings 指概括主要发现，保留原意和限制条件。"},
    {"id":"w178","unit":18,"en":"further research","zh":"进一步的研究","level":"能认","variants":["further studies"],"note":"further research 强调继续深入研究，future research 侧重未来方向。"},
    {"id":"w179","unit":18,"en":"research objective","zh":"研究目的","level":"能认","variants":["research objectives","research aim","research purpose","aim of the study","purpose of the study","objective of the study"],"note":"the objective of the study 指这项研究打算实现的目标。"},
    {"id":"w180","unit":19,"en":"acknowledgements","zh":"致谢章节","level":"会写","variants":["acknowledgments"],"note":"本书标题采用英式 Acknowledgements，美式常写 Acknowledgments。"},
    {"id":"w181","unit":19,"en":"financial support","zh":"资金支持","level":"会写","variants":["funding"],"note":"receive financial support from 后接提供经费的机构。"},
    {"id":"w182","unit":19,"en":"grant","zh":"研究资助金","level":"会写","variants":["research grant"],"note":"a research grant 指一笔研究经费。专利语境中 grant 还可作动词“授予”。"},
    {"id":"w183","unit":19,"en":"technical assistance","zh":"技术协助","level":"能认","variants":["technical support"],"note":"thank someone for technical assistance 表示感谢某人提供技术协助。"},
    {"id":"w184","unit":19,"en":"express gratitude","zh":"表达感激","level":"能认","variants":["express thanks","express appreciation","express one’s gratitude","express one's gratitude"],"note":"express gratitude to A for B 表示因 B 向 A 表达感谢。"},
    {"id":"w185","unit":19,"en":"thank someone for doing something","zh":"感谢某人做某事","level":"能认","variants":["thank somebody for doing something","thank sb for doing sth","thank sb. for doing sth.","thank someone for doing sth","thank somebody for doing sth","thank sb. for doing something","thank sb for doing something","thank someone for doing sth.","thank somebody for doing sth."],"note":"thank 后接人，for 后接动名词，如 thank the team for helping。"},
    {"id":"w186","unit":20,"en":"references","zh":"参考文献","level":"会写","variants":[],"note":"文末章节标题用复数，条目提供追查来源所需的信息。"},
    {"id":"w187","unit":20,"en":"in-text citation","zh":"文内引用","level":"会写","variants":["in-text citations"],"note":"出现在正文中的引用标记，如 APA 的 (Lin, 2024) 或 IEEE 的 [7]。"},
    {"id":"w188","unit":20,"en":"direct quotation","zh":"直接引用","level":"会写","variants":["direct quote"],"note":"逐字引用原话，短引文通常加引号，还要标明来源。"},
    {"id":"w189","unit":20,"en":"indirect citation","zh":"间接引用","level":"会写","variants":[],"note":"用自己的话转达他人观点也要注明出处。"},
    {"id":"w190","unit":20,"en":"reference list","zh":"参考文献表","level":"能认","variants":["list of references"],"note":"文末列完整条目，可用正文的作者、年份或编号查找。"},
    {"id":"w191","unit":20,"en":"paraphrase","zh":"转述","level":"能认","variants":[],"note":"换用自己的表达，保留原意，仍须注明原作者。"},
    {"id":"w192","unit":20,"en":"source","zh":"来源","level":"能认","variants":[],"note":"cite the source 指注明所用观点或数据的出处。"},
    {"id":"w193","unit":20,"en":"volume","zh":"卷","level":"能认","variants":[],"note":"在 8(4) 中，括号前的 8 表示第 8 卷。"},
    {"id":"w194","unit":20,"en":"issue","zh":"期","level":"能认","variants":[],"note":"在 8(4) 中，括号里的 4 表示第 4 期。issue a report 中则是“发布”。"}]
  const lines = [{"id":"s001","unit":1,"page":"P1","en":"Reading ten types of scientific literature, namely journals, monographs, conference documents, graduation papers, technical reports, science news, patents, product specifications, government publications and standards, can help students find and evaluate information for their research.","zh":"阅读十类科技文献，即期刊、专著、会议文献、毕业论文、技术报告、科技新闻、专利、产品规格说明、政府出版物和标准，有助于学生为研究查找和评估信息。","note":"第一部分导言。namely 引出十类名称，主语是整个 Reading 短语。","source":"本次自拟"},
    {"id":"s002","unit":1,"page":"P2","en":"The scientific literature on this topic comprises publications that report both empirical and theoretical research.","zh":"这一主题的科技文献包括报告实证研究和理论研究的出版物。","note":"comprises 的宾语是 publications，实证与理论并列。","source":"本次自拟"},
    {"id":"s003","unit":1,"page":"P2","en":"Documents can be classified by how they treat information. Primary sources report original findings, secondary sources synthesize earlier studies, and tertiary sources organize existing knowledge for quick reference.","zh":"文献可按信息加工方式分类。一次文献报告原创发现，二次文献综合前人研究，三次文献整理已有知识以便快速查阅。","note":"先译分类依据，再把 report、synthesize、organize 分别对应到三类文献。","source":"本次自拟"},
    {"id":"s004","unit":1,"page":"P7","en":"Researchers tend to use hedging when the available evidence may support more than one explanation.","zh":"当现有证据可能支持多种解释时，研究人员倾向于使用限定语。","note":"tend to 表示倾向，may 表示可能，分别译出。","source":"本次自拟"},
    {"id":"s005","unit":2,"page":"P12","en":"A journal may publish both original research articles that report the authors’ own findings and review articles that assess earlier studies.","zh":"期刊既可以刊登报告作者本人研究发现的原创研究论文，也可以刊登评价既有研究的综述论文。","note":"两个 that 从句各修饰一类文章。先分清谁做研究、谁评述研究。","source":"本次自拟"},
    {"id":"s006","unit":3,"page":"P19","en":"A scholarly monograph may have several authors who examine a single topic in depth and offer a new perspective on it.","zh":"一部学术专著可以由多位作者合写，他们深入研究同一个专题，并提出新的见解。","note":"single 限定研究主题。may have several authors 说明可以合著。","source":"本次自拟"},
    {"id":"s007","unit":4,"page":"P22","en":"A conference paper may report preliminary findings that have yet to gain wide acceptance, even if it appears in the conference proceedings.","zh":"即使一篇会议论文已收入会议论文集，它所报告的也可能是尚未得到广泛认可的初步发现。","note":"have yet to 表示尚未。paper 是单篇，proceedings 是论文集。","source":"本次自拟"},
    {"id":"s008","unit":5,"page":"P25","en":"Students submit a graduation paper to demonstrate their research skills and meet one of the requirements for a degree.","zh":"学生提交毕业论文，以展示自己的研究能力，并满足获得学位的条件之一。","note":"to 引出两个目的，one of 限定为条件之一。","source":"本次自拟"},
    {"id":"s009","unit":6,"page":"P29","en":"A technical report describes the process, progress and results of a project and may also include conclusions and recommendations.","zh":"技术报告说明项目的过程、进展和结果，还可能包括结论和建议。","note":"process 指过程，progress 指进展。may 只限定后半句。","source":"本次自拟"},
    {"id":"s010","unit":7,"page":"P32","en":"A science news story should report new findings promptly and accurately and explain the evidence in plain language.","zh":"一则科技新闻应及时、准确地报道新发现，并用通俗的语言解释相关证据。","note":"promptly 和 accurately 修饰报道，in plain language 修饰解释。","source":"本次自拟"},
    {"id":"s011","unit":8,"page":"P35","en":"The claims in a patent application define the scope of protection sought. Obtaining a patent in one country does not automatically give the holder patent rights in another.","zh":"专利申请中的权利要求界定了申请人请求保护的范围。在一国获得专利，并不意味着在另一国自动享有专利权。","note":"sought 表示请求获得的。区分申请、授权和权利的地域范围。","source":"本次自拟"},
    {"id":"s012","unit":9,"page":"P38","en":"The product specifications describe the device, identify the manufacturer and list the standards that apply to the product.","zh":"产品规格说明介绍了设备，注明了制造商，并列出了适用于该产品的标准。","note":"三个并列动词共用一个主语。that 从句修饰 standards。","source":"本次自拟"},
    {"id":"s013","unit":10,"page":"P40","en":"Government publications are issued by government agencies to inform the public about policies and services.","zh":"政府出版物由政府机构发布，旨在向公众介绍政策和服务。","note":"by 引出发布者，to inform 引出目的，about 引出内容。","source":"本次自拟"},
    {"id":"s014","unit":11,"page":"P43","en":"Standards set out requirements or guidelines that help ensure the safety, reliability and consistency of products.","zh":"标准列明要求或指南，有助于保证产品的安全性、可靠性和一致性。","note":"set out 表示列明。help ensure 后的三个名词结构平行。","source":"本次自拟"},
    {"id":"s015","unit":12,"page":"P47","en":"A research article reports the findings of a study. This textbook covers nine components in order, beginning with the title and author affiliation, followed by the abstract, introduction, methods, results, discussion, conclusion, acknowledgements and references.","zh":"研究论文报告一项研究的发现。本教材按顺序介绍九个组成部分，首先是标题与作者所属机构，接着是摘要、引言、方法、结果、讨论、结论、致谢和参考文献。","note":"第二部分导言。标题与作者单位合为一项，结果和结论分列。","source":"本次自拟"},
    {"id":"s016","unit":12,"page":"P48","en":"A concise, specific title helps readers find relevant papers. A descriptive title names the topic, whereas a declarative title states the main finding.","zh":"简明、具体的标题有助于读者找到相关论文。描述式标题点明主题，而陈述式标题直接说明主要发现。","note":"whereas 表对照。descriptive 对应主题，declarative 对应发现。","source":"本次自拟"},
    {"id":"s017","unit":13,"page":"P55","en":"A concise, specific and self-contained abstract can explain why a study matters, what question it addresses, how it was conducted, what it found and what the findings mean.","zh":"简明、具体且能独立读懂的摘要可以说明研究为何重要、要回答什么问题、如何开展、发现了什么，以及研究发现有何意义。","note":"五个从句依次对应背景、问题、方法、结果和结论。","source":"本次自拟"},
    {"id":"s018","unit":13,"page":"P56","en":"An informative abstract reports the main findings, while an indicative abstract outlines the scope of the paper. Both help readers decide whether to read the full text.","zh":"报道性摘要说明主要发现，而指示性摘要概述论文的范围。两者都有助于读者判断是否要阅读全文。","note":"while 在此表示对照。区分 findings 和 scope。","source":"本次自拟"},
    {"id":"s019","unit":14,"page":"P63","en":"The introduction reviews previous research to explain why the present study is needed and what it aims to achieve.","zh":"引言回顾前人研究，以说明为何有必要开展本研究，以及本研究想要实现什么目标。","note":"previous research 指前人研究，the present study 指本研究。","source":"本次自拟"},
    {"id":"s020","unit":14,"page":"P64","en":"Little is known about how long the benefits of spaced practice last. This study examines whether learners still benefit after a month.","zh":"目前，人们对分散练习的益处能维持多久知之甚少。本研究考察学习者一个月后是否仍能从中受益。","note":"第一句指出研究空白，第二句说明本文如何回应。whether 保留疑问。","source":"本次自拟"},
    {"id":"s021","unit":15,"page":"P72","en":"The methods section should provide enough detail for readers to assess the study design and repeat the experiment.","zh":"方法部分应提供足够的细节，以便读者评估研究设计并重复实验。","note":"enough … for … to … 表示足以让某人做某事。两个动作的主语都是读者。","source":"本次自拟"},
    {"id":"s022","unit":16,"page":"P85","en":"The results section reports what the researchers observed, while the discussion usually explains why it happened.","zh":"结果部分报告研究人员观察到了什么，而讨论部分通常解释这些现象为何发生。","note":"what 引出观察结果，why 引出原因。保留 usually 的语气。","source":"本次自拟"},
    {"id":"s023","unit":16,"page":"P92","en":"Groups A and B recalled an average of 21 and 17 words, respectively. On average, Group A recalled four more words than Group B.","zh":"甲、乙两组平均分别回忆出 21 个和 17 个单词。甲组平均比乙组多回忆出 4 个单词。","note":"respectively 表示按顺序分别对应。第一句列均值，第二句概括差异。","source":"本次自拟"},
    {"id":"s024","unit":17,"page":"P98","en":"The discussion interprets the findings in light of the research question and may be combined with the results section.","zh":"讨论部分结合研究问题解释研究发现，可以与结果部分合写。","note":"in light of 译为结合。may be combined 表示允许合写。","source":"本次自拟"},
    {"id":"s025","unit":17,"page":"P99","en":"Although our findings are consistent with those of earlier studies, differences in prior knowledge may also explain the higher scores.","zh":"尽管我们的研究结果与前人的研究结果一致，但原有知识水平的差异也可能解释得分较高的现象。","note":"although 引出让步，may also explain 引出另一种可能的解释。","source":"本次自拟"},
    {"id":"s026","unit":18,"page":"P108","en":"The conclusion can restate the research question and central claim, summarize the main findings, explain their significance and suggest directions for future research.","zh":"结论可以重申研究问题和核心论点，概括主要发现，说明其意义，并提出未来的研究方向。","note":"四个动词共用 can，their 指 main findings。","source":"本次自拟"},
    {"id":"s027","unit":19,"page":"P116","en":"The acknowledgements section usually follows the conclusion and precedes the references. It identifies those who provided academic assistance or financial support.","zh":"致谢部分通常位于结论之后、参考文献之前，说明谁提供了学术帮助或经费支持。","note":"follow 表示位于……之后，precede 表示位于……之前。","source":"本次自拟"},
    {"id":"s028","unit":20,"page":"P119","en":"Whether you quote a source directly or paraphrase it, you should include an in-text citation that points to the full entry in the reference list.","zh":"无论直接引用还是转述，都应在正文中标明来源，让读者能在文末参考文献表中找到相应的完整条目。","note":"whether … or … 表示无论……还是……。正文标注与文末条目相对应。","source":"本次自拟"},
    {"id":"s029","unit":1,"page":"P5","en":"Nominalization can turn an action into a noun phrase. For example, “the team evaluated the device” becomes “the team’s evaluation of the device.”","zh":"名词化可以把动作转化为名词短语。例如，“团队评估了设备”可改写为“团队对设备的评估”。","note":"还原动作时，团队是评估者，设备是评估对象。","source":"本次自拟"},
    {"id":"s030","unit":2,"page":"P11","en":"A scientific journal is a periodical that publishes research findings so that other researchers can examine and discuss them.","zh":"科技期刊是定期刊登研究成果的出版物，便于其他研究人员审视和讨论这些成果。","note":"第一个 that 引导定语从句，so that 引出目的，them 指研究成果。","source":"本次自拟"},
    {"id":"s031","unit":2,"page":"P16","en":"A citation index helps readers find later articles in which an earlier paper was cited.","zh":"引文索引帮助读者查找引用了某篇较早论文的后续文章。","note":"较早的论文是被引用的一方。先把 was cited 还原成主动关系。","source":"本次自拟"},
    {"id":"s032","unit":3,"page":"P21","en":"In terms of structure, a monograph usually develops its argument over several chapters, while a journal article typically organizes its argument into sections.","zh":"从结构来看，专著通常分若干章展开论证，而期刊论文一般分若干节组织论证。","note":"in terms of 引出比较角度。while 译为“而”。","source":"本次自拟"},
    {"id":"s033","unit":5,"page":"P26","en":"A master’s thesis may demonstrate a student’s ability to conduct independent research, while a doctoral dissertation is generally expected to make an original contribution to the field.","zh":"硕士论文可以体现学生独立开展研究的能力，而博士论文通常还需对所在领域作出原创性贡献。","note":"本书用 thesis 和 dissertation 区分硕士与博士论文。保留 generally。","source":"本次自拟"},
    {"id":"s034","unit":5,"page":"P27","en":"A student may defend a graduation paper before a committee to qualify for a degree, while a journal article is often assessed by peer reviewers before publication.","zh":"学生可能需要在委员会面前进行毕业论文答辩，以取得学位资格，而期刊论文在发表前通常由同行评审。","note":"defend a paper 指论文答辩。分清两类论文的评价方式。","source":"本次自拟"},
    {"id":"s035","unit":6,"page":"P30","en":"Some technical reports are confidential. Each report can stand alone even when the reports in a series are numbered consecutively.","zh":"有些技术报告需要保密。即使同一系列的报告连续编号，每份报告仍可独立成篇。","note":"some 限定保密范围。独立成篇和连续编号可以同时成立。","source":"本次自拟"},
    {"id":"s036","unit":11,"page":"P45","en":"The International Organization for Standardization (ISO) developed the ISO 9000 family of standards on quality management.","zh":"国际标准化组织（ISO）制定了有关质量管理的 ISO 9000 系列标准。","note":"ISO 是制定标准的组织，the ISO 9000 family 指标准系列。","source":"本次自拟"},
    {"id":"s037","unit":12,"page":"P49","en":"Superscript numbers link each author to an institution, and a footnote explains that the asterisk identifies the corresponding author.","zh":"上标数字将每位作者与所属机构对应起来，脚注说明星号标出的是通讯作者。","note":"连读下一页。先按数字找单位，再根据脚注判断星号的含义。","source":"本次自拟"},
    {"id":"s038","unit":13,"page":"P59","en":"In an abstract, authors usually describe their methods in the past tense but sometimes state their conclusions in the present tense.","zh":"在摘要中，作者通常用过去时描述研究方法，有时用现在时陈述结论。","note":"usually 表示通常，sometimes 表示有时，均要保留。","source":"本次自拟"},
    {"id":"s039","unit":14,"page":"P68","en":"Previous studies have compared different review schedules but have rarely examined whether the total time spent reviewing was the same for all groups.","zh":"以往研究比较过不同的复习安排，却很少考察各组的复习总时长是否相同。","note":"rarely 表示很少，仍允许有例外。whether 引出尚待核实的问题。","source":"本次自拟"},
    {"id":"s040","unit":15,"page":"P73","en":"Research can be classified as primary or secondary according to whether researchers collect original data or synthesize existing studies.","zh":"根据研究者是收集原始数据还是综合已有研究，可以将研究分为一次研究和二次研究。","note":"本句按资料来源分类。according to 引出依据，as 后接类别。","source":"本次自拟"},
    {"id":"s041","unit":15,"page":"P74","en":"After the ethics committee approved the study, the researchers explained the procedures to the participants and obtained their informed consent before collecting data.","zh":"伦理委员会批准研究后，研究人员向参与者说明了研究流程，并在收集数据前取得了他们的知情同意。","note":"按时间顺序核对审批、告知、同意和收集数据四个动作。","source":"本次自拟"},
    {"id":"s042","unit":16,"page":"P86","en":"In this example, figures and tables are numbered separately. Each figure has a caption below it, while each table has a title above it.","zh":"在这个例子中，图和表分别编号。图注位于每幅图下方，而表题位于每张表上方。","note":"separately 指各自编号。below 对应图注，above 对应表题。","source":"本次自拟"},
    {"id":"s043","unit":17,"page":"P106","en":"Not all urban parks cool the surrounding streets to the same extent, even when they have similar amounts of green space.","zh":"即使绿地面积相近，也并非所有城市公园对周边街道的降温效果都相同。","note":"not all 表示部分否定。to the same extent 指程度相同。","source":"本次自拟"},
    {"id":"s044","unit":18,"page":"P110","en":"A field-oriented conclusion may identify a problem in the field, propose a solution and evaluate how well it works.","zh":"领域导向的结论可以指出该领域的问题，提出解决办法，并评价这一办法的效果。","note":"三个动词依次对应问题、方案和评价。it 指解决办法。","source":"本次自拟"},
    {"id":"s045","unit":20,"page":"P120","en":"In APA style, an in-text citation usually gives the author’s surname and the year of publication, while the reference list provides full publication details.","zh":"采用 APA 格式时，正文引文标注通常给出作者姓氏和出版年份，而参考文献表提供完整的出版信息。","note":"surname 是姓。区分正文中的简短标注和文末的完整信息。","source":"本次自拟"},
    {"id":"s046","unit":20,"page":"P123","en":"In IEEE style, citation numbers appear in square brackets, and references are listed in the order in which they are first cited.","zh":"采用 IEEE 格式时，引文编号放在方括号内，参考文献按首次被引用的顺序排列。","note":"square brackets 指方括号。first cited 决定条目顺序。","source":"本次自拟"},
    {"id":"s047","unit":2,"page":"P11","en":"The journal publishes four issues a year.","zh":"这本期刊每年出版四期。","note":"issue 是可数名词，四期要用复数 issues。","source":"讲义自拟"},
    {"id":"s048","unit":2,"page":"P11","en":"The review article appeared in the latest issue of the journal.","zh":"这篇综述发表在该期刊的最新一期上。","note":"in the latest issue of 表示在……的最新一期。分清期刊、期次和单篇综述。","source":"讲义自拟"},
    {"id":"s049","unit":3,"page":"P19","en":"This monograph examines a specific problem in urban transport in depth.","zh":"这部专著深入探讨了城市交通中的一个具体问题。","note":"a specific problem 指一个具体问题，in depth 修饰研究的深度。","source":"讲义自拟"},
    {"id":"s050","unit":3,"page":"P19","en":"The two authors offer a detailed account of how the system evolved.","zh":"两位作者详细阐述了该系统的演变过程。","note":"a detailed account of 表示对……的详细阐述。how 引出系统的演变过程。","source":"讲义自拟"},
    {"id":"s051","unit":4,"page":"P22","en":"The researchers presented their preliminary findings at the conference.","zh":"研究人员在会上报告了初步结果。","note":"present findings 表示报告研究发现，preliminary 说明结果仍属初步。","source":"讲义自拟"},
    {"id":"s052","unit":4,"page":"P22","en":"Only the abstract was included in the conference proceedings.","zh":"会议论文集只收录了这篇论文的摘要。","note":"only 限定收录范围。at the conference 指现场，in the proceedings 指论文集。","source":"讲义自拟"},
    {"id":"s053","unit":5,"page":"P25","en":"She submitted her graduation paper to meet the requirements for graduation.","zh":"她提交了毕业论文，以满足毕业要求。","note":"submit 表示提交，meet the requirements 表示满足要求。","source":"讲义自拟"},
    {"id":"s054","unit":5,"page":"P25","en":"The proposal outlines the methods that the student plans to use.","zh":"这份开题报告概述了该学生计划采用的方法。","note":"plans to use 表示计划采用，注意开题报告的时间指向。","source":"讲义自拟"},
    {"id":"s055","unit":6,"page":"P29","en":"The technical report describes the testing process in detail.","zh":"这份技术报告详细记录了测试过程。","note":"in detail 表示详细地。testing process 是测试过程。","source":"讲义自拟"},
    {"id":"s056","unit":6,"page":"P29","en":"The team submitted a progress report to the agency that funded the project.","zh":"团队向资助该项目的机构提交了一份进展报告。","note":"submit A to B 表示向 B 提交 A。that 从句修饰 agency。","source":"讲义自拟"},
    {"id":"s057","unit":7,"page":"P32","en":"The science news story explains the new findings in plain language.","zh":"这则科技新闻用通俗的语言解释了新发现。","note":"一则科技新闻用 a science news story。in plain language 表示用通俗的语言。","source":"讲义自拟"},
    {"id":"s058","unit":7,"page":"P32","en":"The study suggests that the material may last longer in dry conditions.","zh":"研究提示，这种材料在干燥条件下可能更耐用。","note":"suggests 和 may 限制判断的强度，in dry conditions 限定环境。","source":"讲义自拟"},
    {"id":"s059","unit":8,"page":"P35","en":"The team applied for a patent for the invention.","zh":"该团队就这项发明申请了专利。","note":"apply for a patent 表示申请专利。be granted a patent 才表示获授专利。","source":"讲义自拟"},
    {"id":"s060","unit":8,"page":"P35","en":"The application describes how the device works.","zh":"申请文件说明了该装置的工作原理。","note":"application 在专利语境中指申请文件，how 从句说明工作原理。","source":"讲义自拟"},
    {"id":"s061","unit":9,"page":"P39","en":"The product specifications list the dimensions and weight of the device.","zh":"产品规格说明列出了该设备的尺寸和重量。","note":"specifications 作复数主语，谓语用 list。尺寸与重量是并列宾语。","source":"讲义自拟"},
    {"id":"s062","unit":9,"page":"P38","en":"The battery lasts up to ten hours under the specified test conditions.","zh":"在规定的测试条件下，电池续航时间最长可达十小时。","note":"up to 表示上限，还要保留规定的测试条件。","source":"讲义自拟"},
    {"id":"s063","unit":10,"page":"P40","en":"The government department issues a statistical report every year.","zh":"该政府部门每年发布一份统计报告。","note":"issue 在这里作动词，意为发布。every year 表示每年。","source":"讲义自拟"},
    {"id":"s064","unit":10,"page":"P40","en":"The yearbook published by the agency gives figures for each region.","zh":"该机构出版的年鉴提供了各地区的统计数据。","note":"published by the agency 修饰 yearbook。主句谓语是 gives，figures 指数据。","source":"讲义自拟"},
    {"id":"s065","unit":11,"page":"P45","en":"The standard specifies a common method for measuring power consumption.","zh":"这项标准规定了一种测量功耗的通用方法。","note":"specify 表示明确规定，a method for 后接动名词。","source":"讲义自拟"},
    {"id":"s066","unit":11,"page":"P45","en":"Using the same test method makes the results easier to compare.","zh":"采用相同的测试方法可以让结果更便于比较。","note":"Using the same test method 整体作主语，主句用 makes。","source":"讲义自拟"},
    {"id":"s067","unit":1,"page":"P2","en":"Scientific journals publish articles that report original findings as well as reviews that bring together evidence from earlier studies.","zh":"科技期刊既刊登报告原创研究发现的论文，也刊登综合既有研究证据的综述。","note":"09 讲义示范。articles 与 reviews 并列，两个 that 从句各有修饰对象。","source":"讲义自拟"},
    {"id":"s068","unit":1,"page":"P2","en":"Documents can be classified by form or by how their authors process existing information.","zh":"可以根据文献的形式对其进行分类，也可以根据作者如何处理已有信息来分类。","note":"09 讲义示范。两个 by 分别引出分类依据。","source":"讲义自拟"},
    {"id":"s069","unit":13,"page":"P55","en":"The researchers compared two review schedules. A week later, the spaced-practice group remembered more words, although the two groups had performed similarly on the same-day test.","zh":"研究人员比较了两种复习安排。一周后，分散复习组记住了更多单词，但两组在当天测试中的成绩相近。","note":"04 讲义练习。先找当天测试与一周后测试，再译 although 引出的让步。","source":"讲义自拟"},
    {"id":"s070","unit":13,"page":"P56","en":"The abstract names the main question and explains how the data were collected. Readers must consult the full article to find out which approach worked better.","zh":"摘要指出了核心问题，并说明了数据的收集方式。读者要想知道哪种方法效果更好，还得查阅全文。","note":"04 讲义练习。需要阅读全文才能了解效果，这份摘要偏指示性。","source":"讲义自拟"},
    {"id":"s071","unit":14,"page":"P64","en":"Most previous studies have examined how many words students can recall on the day of learning. It remains unclear how many they can still recall a week later. We address this question by using a delayed test.","zh":"以往研究大多考察了学生当天能记住多少单词。学生一周后还记得多少，仍不清楚。本研究通过一次延迟测试来回答这个问题。","note":"04 讲义练习。三句话依次交代已有研究、研究空白和本文的回应。","source":"讲义自拟"},
    {"id":"s072","unit":14,"page":"P64","en":"Several teams have measured how quickly readers finish a passage. Few have asked whether faster readers can identify its central claim. We therefore compared reading speed with performance on a short summary task.","zh":"几个研究团队已经测量了读者读完一篇文章所需的时间。很少有团队考察读得更快的人能否找出文章的核心论点。因此，我们比较了阅读速度与读者在一项简短概括任务中的表现。","note":"04 讲义练习。few 表示很少有，a few 表示有几个。therefore 引出研究行动。","source":"讲义自拟"},
    {"id":"s073","unit":1,"page":"P7","en":"The findings suggest that shorter sessions may help.","zh":"研究结果提示，缩短每次学习的时长或许有帮助。","note":"01 讲义自测。suggest 表示提示，may 表示可能。","source":"讲义自拟"},
    {"id":"s074","unit":15,"page":"P72","en":"We recorded each learner’s score and then calculated the mean for each group.","zh":"我们先记录了每位学习者的分数，然后计算了各组的平均分。","note":"英文见 03 讲义。记录分数属于数据收集，计算平均分属于数据分析。","source":"本次自拟"},
    {"id":"s075","unit":16,"page":"P92","en":"The recall rate was 70.0% in Group A and about 56.7% in Group B, a difference of approximately 13.3 percentage points.","zh":"甲组的回忆率为 70.0%，乙组约为 56.7%，两组相差约 13.3 个百分点。","note":"沿用 03 讲义虚构数据。相减得到百分点，注意保留约数。","source":"本次自拟"},
    {"id":"s076","unit":17,"page":"P99","en":"The four-word advantage may reflect more opportunities to retrieve words.","zh":"之所以能多回忆出四个单词，可能是因为有更多机会从记忆中提取单词。","note":"英文见 03 讲义。差值是观察结果，may reflect 引出可能的解释。","source":"本次自拟"},
    {"id":"s077","unit":18,"page":"P108","en":"With 30 minutes of study time, learners in the spaced group recalled more words a week later. Whether this advantage lasts longer remains unclear.","zh":"在学习时长为 30 分钟的条件下，分散学习组的学习者一周后回忆出了更多单词。这一优势能否持续更久，目前还不清楚。","note":"英文见 03 讲义。保留学习时长、测试时间和结论的适用范围。","source":"本次自拟"},
    {"id":"s078","unit":19,"page":"P117","en":"We thank the teaching assistants for organizing the recall test.","zh":"我们感谢助教组织了这次回忆测试。","note":"英文见 03 讲义。thank someone for doing something 中 for 后接动名词。","source":"本次自拟"},
    {"id":"s079","unit":19,"page":"P118","en":"The views expressed in this paper do not necessarily reflect those of the funding agency.","zh":"本文表达的观点不一定代表资助机构的观点。","note":"not necessarily 表示不一定，those 指代 views。","source":"本次自拟"},
    {"id":"s080","unit":20,"page":"P122","en":"In an MLA citation, if the author’s surname appears in the sentence, only the page number may be needed in parentheses.","zh":"采用 MLA 格式引用时，如果句中已出现作者的姓氏，圆括号内可能只需标明页码。","note":"MLA 看姓氏与页码，APA 看姓氏与年份。","source":"本次自拟"}]
  const pages = [{"id":"l001","round":1,"unit":1,"page":"P1","where":"Part One 导言，标题下整段","task":"中译英　namely 引出同位说明，先写学习意义，再补十个名称和用途。"},
    {"id":"l002","round":1,"unit":1,"page":"P2","where":"§1 第一段，科技文献的定义","task":"英译中再回译　找 comprise 的宾语及定语从句。实证与理论并列，别把后者译成前者的解释。"},
    {"id":"l003","round":1,"unit":1,"page":"P2","where":"§2 第二段，三层文献","task":"中译英　先交代分类标准，再用三个平行动词表示首次报告、综合前人、整理供查。"},
    {"id":"l004","round":1,"unit":1,"page":"P7","where":"C 的定义和目的段","task":"双向　区分频率和把握程度。tend to 说明倾向，may 保留可能。"},
    {"id":"l005","round":1,"unit":2,"page":"P12","where":"§2 的 02 开头两段","task":"英译中　辨别报告本人的研究与评价已有研究，注意综述也会刊在期刊上。"},
    {"id":"l006","round":1,"unit":3,"page":"P19","where":"§1 首段及 §2 首段","task":"中译英　专著、学术专著各有什么特点。不要把集中研究一个主题译成只能一人撰写。"},
    {"id":"l007","round":1,"unit":4,"page":"P22","where":"§1 整段","task":"英译中　保留研究成果认可程度的限制。另练 conference paper 和 proceedings。"},
    {"id":"l008","round":1,"unit":5,"page":"P25","where":"§1 毕业论文定义","task":"中译英　提交者、提交物、学位条件缺一不可。强调只是条件之一。"},
    {"id":"l009","round":1,"unit":6,"page":"P29","where":"§1 首段，技术报告","task":"双向　记 process、progress 和 results，注意建议和结论是否必有。"},
    {"id":"l010","round":1,"unit":7,"page":"P32","where":"§1 第 1–3 段","task":"英译中　区分报道时效、科学准确性和通俗表达，避免漏掉依据。"},
    {"id":"l011","round":1,"unit":8,"page":"P35","where":"§1 定义与地域性，§2 申请材料","task":"双向　分清申请、授予、权利要求。处理范围、条件、否定时放慢一点。"},
    {"id":"l012","round":1,"unit":9,"page":"P38","where":"§1 的产品说明书定义","task":"双向　把产品本身、制造商信息和适用标准分组。注意说明的对象与作用。"},
    {"id":"l013","round":1,"unit":10,"page":"P40","where":"§1 整段","task":"中译英　发布主体、受众和目的分开，辨别“由政府发布”和“关于政府的报道”。"},
    {"id":"l014","round":1,"unit":11,"page":"P43","where":"§1 首段","task":"双向　指出标准提供什么，再把安全、可靠和一致写成三个并列成分。"},
    {"id":"l015","round":1,"unit":12,"page":"P47","where":"Part Two 导言，研究论文定义和构成","task":"双向　先概括研究论文干什么，再按本书的九个单元记各部分，核对并列层次。"},
    {"id":"l016","round":1,"unit":12,"page":"P48","where":"§1 前两段及 A、B 标题类型定义","task":"双向　标题的作用和要求并列，区分只交代主题与直接陈述结论。"},
    {"id":"l017","round":1,"unit":13,"page":"P55","where":"§1 前两段及五要素","task":"中译英　简明、具体、可独立读懂。把目的和方法放到对应的位置。"},
    {"id":"l018","round":1,"unit":13,"page":"P56","where":"§2 的 01 与 02 两个定义段","task":"双向　一个交代发现，一个提示范围，先写区别再写共有目的。"},
    {"id":"l019","round":1,"unit":14,"page":"P63","where":"§1 第一段和 Move 2","task":"中译英　解释为什么研究，再区分 previous 与 present 的时间指向。"},
    {"id":"l020","round":1,"unit":14,"page":"P64","where":"接 P63 末尾的 Move 3，再看 Move 4","task":"双向　对照空白与回应。用 little is known 与 this study examines 分开。"},
    {"id":"l021","round":1,"unit":15,"page":"P72","where":"§1 前两段","task":"双向　方法提供必要信息，读者可以判断研究设计并尝试重复，注意动词并列。"},
    {"id":"l022","round":1,"unit":16,"page":"P85","where":"§1 概述","task":"双向　把观察到的事实与解释分开，再回看 P86 的三步。"},
    {"id":"l023","round":1,"unit":16,"page":"P92","where":"§5 的 01 前两点","task":"双向　报数值和概括结果分别练习。把例句中的两组数据转成一句差异描述。"},
    {"id":"l024","round":1,"unit":17,"page":"P98","where":"§1 首段","task":"双向　先说讨论回应哪个研究问题，再说它如何解释发现，保留可合写的语气。"},
    {"id":"l025","round":1,"unit":17,"page":"P99","where":"第二步里的第 2、4 小段","task":"英译中　意义、前人研究和备选解释各自标出。不要把推断改成证实。"},
    {"id":"l026","round":1,"unit":18,"page":"P108","where":"总述第 1、2 段","task":"双向　重申问题与论点、概括发现、说明意义、展望。结论与结果分开译。"},
    {"id":"l027","round":1,"unit":19,"page":"P116","where":"总述前两段","task":"中译英　位置、学术协助、经费支持三个信息点都要保留。"},
    {"id":"l028","round":1,"unit":20,"page":"P119","where":"总述首段和 §2 的 01 定义","task":"双向　区分正文标记与文末条目，直接引用和转述都要注明来源。"},
    {"id":"l029","round":2,"unit":1,"page":"P5","where":"B 开头，名词化的定义与作用","task":"英译中　动作变成名词后，补回谁做、对谁做。必要时拆成两句。"},
    {"id":"l030","round":2,"unit":2,"page":"P11","where":"§1 定义和用途","task":"双向　刊物、具体一期和单篇文章要分开。期刊常作出版物整体。"},
    {"id":"l031","round":2,"unit":2,"page":"P16","where":"§5 开头的引文索引定义","task":"英译中　读清谁引用谁，译后检查新旧文章的方向。"},
    {"id":"l032","round":2,"unit":3,"page":"P21","where":"§4 结构和内容的对照","task":"英译中　while 在对照中译成“而”，in terms of 引入比较角度。"},
    {"id":"l033","round":2,"unit":5,"page":"P26","where":"§4 第 2、3 段","task":"双向　按本书区分硕士、博士论文，区别研究要求及原创贡献。"},
    {"id":"l034","round":2,"unit":5,"page":"P27","where":"§5 目的和评价方式的说明","task":"英译中　分别勾出毕业论文和期刊文章，明确每项标准对应谁。"},
    {"id":"l035","round":2,"unit":6,"page":"P30","where":"§3 第 1、4 段","task":"英译中　分别处理保密倾向、独立成篇和连续编号，哪两者可以共存？"},
    {"id":"l036","round":2,"unit":11,"page":"P45","where":"§3 第 2 段开头","task":"英译中　分清制定标准的组织和所制定的系列，注意 ISO 与 ISO 9000。"},
    {"id":"l037","round":2,"unit":12,"page":"P49","where":"§2 首段，接到 P50","task":"英译中　用上标对应机构，再从脚注判断通讯作者。"},
    {"id":"l038","round":2,"unit":13,"page":"P59","where":"页首 §4 前的两段","task":"英译中　保留“通常”“有时”等限定词，时态规律不能绝对化。"},
    {"id":"l039","round":2,"unit":14,"page":"P68","where":"样例 1 第 12–14 句","task":"英译中　先说前人研究了什么，再转入证据不足，rarely 不要译作 never。"},
    {"id":"l040","round":2,"unit":15,"page":"P73","where":"§2 三个分类段","task":"中译英　分类标准和类别要成对，不能把不同层次的类型并列。"},
    {"id":"l041","round":2,"unit":15,"page":"P74","where":"§3 的 02 定义段","task":"英译中　批准研究的机构与同意参加的个人分开，保留先后顺序。"},
    {"id":"l042","round":2,"unit":16,"page":"P86","where":"§4 第 2、3 段","task":"英译中　分别处理图和表的编号以及标题位置。"},
    {"id":"l043","round":2,"unit":17,"page":"P106","where":"公园绿化例文第 1–4 句","task":"英译中　not all 译成“并非所有”。核对限定的对象。"},
    {"id":"l044","round":2,"unit":18,"page":"P110","where":"第 02 小节首段","task":"英译中　留意领域问题、解决办法和评价的衔接，也可能采用论证方式。"},
    {"id":"l045","round":2,"unit":20,"page":"P120","where":"02 首句及 APA 开头","task":"英译中　姓氏与年份在正文如何出现，详细出版信息去哪里找。"},
    {"id":"l046","round":2,"unit":20,"page":"P123","where":"IEEE 的 A 小节开头","task":"双向　认准方括号、编号与首次出现顺序。APA、MLA 示例按字母排序。"}]
  const core = ["w028","w039","w046","w054","w063","w071","w078","w086","w093","w099","w106","w114","w130","w141","w153","w163","w119","w180","w186"]
  const units=['全部单元','总论','期刊','专著','会议文献','毕业论文','技术报告','科技新闻','专利','产品规格说明','政府出版物','标准','标题与机构','摘要','引言','方法','结果','讨论','结论','致谢','参考文献']
  const art=`<svg viewBox="0 0 305 200" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
<g transform="rotate(-14 154 106)">
<ellipse cx="154" cy="108" rx="128" ry="56" stroke="#a9d1af" stroke-dasharray="2 6"/>
<circle cx="157" cy="104" r="84" fill="#387360"/>
<circle cx="148" cy="95" r="65" stroke="#6b9c7d"/>
<circle cx="88" cy="39" r="6" fill="#ffa76c"/>
<circle cx="255" cy="133" r="6" fill="#b1d697"/></g>
<path d="M35 85V65M25 75H45M249 40V20M239 30H259" stroke="#ffe5a9" stroke-width="3" stroke-linecap="round"/>
<g transform="rotate(-10 153 117)">
<path d="M44 83Q95 71 148 104Q192 73 251 86V171Q195 161 148 182Q98 153 44 167Z" fill="#ed9b5e" stroke="#102e26" stroke-width="4" stroke-linejoin="round"/>
<path d="M50 83Q97 65 148 98Q187 72 244 83V160Q195 155 148 176Q102 148 50 157Z" fill="#ffdf9f" stroke="#244337" stroke-width="2"/>
<path d="M57 70Q102 65 148 98Q196 57 237 72V151Q196 142 148 171Q103 138 57 149Z" fill="#fffae4" stroke="#244337" stroke-width="2.5"/>
<path d="M148 97V169" stroke="#658571" stroke-width="2"/>
<path d="M73 91Q99 90 127 106M73 105Q99 104 127 120M73 119Q99 118 111 125M161 135Q185 120 213 123M161 148Q181 137 202 136" stroke="#7da188" stroke-width="4" stroke-linecap="round"/>
<path d="M114 149L114 178L122 173L130 181V155Z" fill="#df7046"/></g>
<g class="leaf" stroke="#112e28" stroke-width="2.5" stroke-linejoin="round">
<path d="M174 111Q187 67 214 48" stroke="#234f3d" stroke-width="5"/>
<path d="M179 95Q138 92 150 48Q187 56 179 95" fill="#f2be62"/>
<path d="M193 75Q179 18 220 11Q230 56 193 75" fill="#c5db82"/>
<path d="M184 87Q215 50 246 72Q222 102 184 87" fill="#a0ca85"/></g></svg>
`,css=`:host {all:initial}
*{box-sizing:border-box}
dialog{--bg:#f7f7f0;--paper:#fffefa;--ink:#173c36;--sub:#526962;--line:#dce6df;--mint:#e3f0e7;--teal:#126050;--btn:#125847;--btnText:#fffef6;--amber:#905728;--sand:#f9edcf;--shade:#1648340b;--hot:#b1492e;
  font:15px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;letter-spacing:0;color:var(--ink);background:var(--bg);border:0;padding:0;margin:auto;width:min(1040px,100%);max-width:none;height:min(94dvh,1050px);max-height:100%;border-radius:26px;overflow:hidden;color-scheme:light}
dialog[data-night]{--bg:#000;--paper:#181818;--ink:#f5f5f5;--sub:#b8b8b8;--line:#383838;--mint:#253246;--teal:#a8ceff;--btn:#a8ceff;--btnText:#101923;--amber:#f5d18f;--sand:#4c3d2b;--hot:#f9ab8e;--shade:#0002;color-scheme:dark}
dialog[data-night]::backdrop{background:#0009}
dialog[data-night] .lead{background:#222;color:var(--ink)}
dialog[data-night] .lead :is(small,.line){color:#dedede}
dialog[data-night] .lead button{background:var(--btn);color:var(--btnText)}
dialog[data-solo]{width:100%;height:100dvh;border-radius:0}
dialog::backdrop{background:#09242177;backdrop-filter:blur(5px)}
dialog[open]{display:flex;flex-direction:column}
button,input,select,textarea,a{font:inherit;color:inherit;border:0;border-radius:13px;touch-action:manipulation}
button,select,a{cursor:pointer;min-height:44px}
button,a{background:transparent;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 13px;font-weight:650;line-height:1.35;text-decoration:none;position:relative}
button:disabled{opacity:.52;cursor:default}
button:focus-visible,input:focus-visible,textarea:focus-visible,a:focus-visible,select:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
button,select{transition:background-color .18s,box-shadow .2s,transform .18s}
button:active:not(:disabled){transform:scale(.969)}
@media(hover:hover){button:hover:not(:disabled),a:hover,select:hover{box-shadow:0 0 0 2px var(--teal) inset}}
svg{flex:none;vertical-align:middle}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(29px,5.2vw,39px);letter-spacing:-.03em;line-height:1.26}
h2{font-size:20px;line-height:1.35;letter-spacing:-.02em}
small,.sm{font-size:13px;line-height:1.6;color:var(--sub);font-weight:500}
sub{vertical-align:baseline}
header{display:flex;align-items:center;justify-content:space-between;gap:6px;max-width:974px;margin:0 auto;width:100%;padding:calc(8px + env(safe-area-inset-top)) 22px 7px;min-height:59px}
header .icon{width:44px;flex:none;padding:0;border-radius:50%}
header .brand{letter-spacing:.02em;font-size:16px;display:flex;align-items:center;gap:7px;margin-right:auto;font-weight:740}
.brand svg{color:var(--teal)}
#pane{flex:1;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:4px 24px calc(28px + env(safe-area-inset-bottom));scroll-padding:10px}
article{max-width:922px;margin:auto}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.sub{color:var(--sub)}
.lead{position:relative;color:#fffaf0;background:#145847;border-radius:25px;overflow:hidden;isolation:isolate;padding:30px 32px 27px}
.lead small{color:#cfebd8}
.lead figure{margin:0;position:absolute;right:2%;width:39%;top:0;bottom:0;z-index:-1;display:grid;align-items:center}
.lead figure svg{width:100%;height:100%;max-height:210px;overflow:visible}
.lead h1{margin:7px 0}
.lead .line{font-size:14px;letter-spacing:.04em;color:#ddf0e4;margin-bottom:20px}
.lead button{background:#ffe3a7;color:#3a381d;font-size:16px;gap:18px;border-radius:15px;padding:14px 22px}
.lead button:hover:not(:disabled){box-shadow:0 0 0 2px white inset}
.lead em,.kicker{font-family:Georgia,serif;font-size:13px;font-style:normal;letter-spacing:.12em;font-weight:600;color:#f6daa4}
.kicker{color:var(--teal)}
.meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:14px 0 22px;gap:12px}
.meters button{background:var(--paper);border:1px solid var(--line);border-radius:18px;flex-direction:column;align-items:stretch;text-align:left;padding:16px 20px;gap:8px;font-size:15px}
.meters strong{font-size:24px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;margin-right:4px}
.track{height:6px;background:var(--line);display:block;overflow:hidden;border-radius:12px;width:100%}
.track i{display:block;background:var(--teal);height:100%;border-radius:12px}
.part{display:grid;grid-template-columns:1.3fr 1fr;gap:16px}
.panel,.practice,.index{border:1px solid var(--line);border-radius:21px;background:var(--paper);box-shadow:0 6px 18px var(--shade)}
.panel{padding:20px}
.panel h2{font-size:18px;margin-bottom:7px}
.pick{display:flex;text-align:left;width:100%;justify-content:flex-start;gap:12px;padding:13px 5px}
.pick+.pick{border-top:1px solid var(--line);border-radius:0}
.pick>i{border-radius:13px;background:var(--mint);color:var(--teal);width:41px;height:41px;display:grid;place-items:center;flex:none;font-style:normal}
.pick:nth-of-type(even)>i{background:var(--sand);color:var(--amber)}
.pick b,.pick small{display:block}
.pick b{font-size:16px;line-height:1.4}
.pick small{margin-top:3px}
.pick>svg{margin-left:auto}
.plan{font-size:14px;color:var(--sub);margin-top:10px}
.soft,.major,.gold,.bad{background:var(--mint);color:var(--teal)}
.gold{background:var(--sand);color:var(--amber)}
.major{color:var(--btnText);background:var(--btn);font-size:16px;min-height:50px;padding:12px 17px}
.fill{width:100%}
.navbar{margin:18px auto 0;justify-content:center}
.navbar button{font-size:14px;color:var(--sub)}
.tabs{display:flex;background:var(--mint);border-radius:17px;padding:4px;gap:2px;margin:13px 0}
.tabs button{flex:1;padding:6px 5px}
.tabs button[aria-pressed=true]{color:var(--teal);background:var(--paper);box-shadow:0 3px 9px var(--shade)}
select,input,textarea{width:100%;font-size:16px;min-height:46px;background:var(--paper);border:1px solid var(--line);padding:10px 12px}
textarea{resize:vertical}
.filters{display:grid;gap:9px;grid-template-columns:1fr 1fr}
.filters>*{min-width:0}
.filters input{grid-column:1/-1}
.index{margin-top:14px;padding:5px 16px}
.item{display:flex;width:100%;text-align:left;justify-content:space-between;border-radius:0;font-weight:500;gap:14px;padding:13px 4px}
.item>span{flex:1;overflow-wrap:anywhere}
.item b{font-size:16px;line-height:1.5}
.item small{display:block}
.item+.item{border-top:1px solid var(--line)}
.state{font-size:12px;text-align:right;font-style:normal;color:var(--teal);font-weight:650}
.flag{color:var(--hot)}
.tag{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:13px;background:var(--mint);color:var(--teal);font-size:13px;font-weight:680}
.mid{max-width:630px;margin:0 auto}
.quizTop{padding:6px 2px 16px}
.quizTop .track{margin-top:11px}
.practice{padding:clamp(19px,4.7vw,34px)}
.practice h2{font-size:clamp(22px,5.2vw,32px);line-height:1.44;margin:14px 0 13px;overflow-wrap:anywhere}
.latin{font-family:Georgia,'Times New Roman',serif;letter-spacing:-.02em}
.practice h2.latin{font-size:clamp(26px,5vw,36px)}
.practice .sentence{font-size:clamp(20px,4.4vw,25px)!important;letter-spacing:0}
.typed{margin:10px 0;line-height:1.65;white-space:pre-wrap;color:var(--sub);overflow-wrap:anywhere}
.practice input{font-size:19px;margin-bottom:9px}
.ans{font-size:21px;font-weight:650;line-height:1.55;overflow-wrap:anywhere;margin:8px 0 10px}
.ans.latin{font-size:24px;font-weight:600}
.crop{height:1px;background:var(--line);margin:17px 0}
.hint{color:var(--sub);padding:12px 14px;background:var(--bg);border-radius:13px;font-size:14px;line-height:1.7;overflow-wrap:anywhere;margin-top:9px}
.practice .translationPrompt.sentence{font-size:clamp(17px,4vw,21px)!important;font-weight:600}
.compare{border-top:1px solid var(--line);padding-top:8px;overflow-wrap:anywhere}
.compare .typed{margin:0 0 8px;color:var(--ink);font-size:16px}
.compare .ans{font-size:clamp(17px,4vw,21px);margin:5px 0;font-weight:600}
.compare .ans.latin{letter-spacing:0}
.compare .revise{font-size:14px;color:var(--teal);padding:6px}
.compare .crop{margin:10px 0}
.checks{margin-top:8px;font-size:14px;color:var(--sub)}
.checks summary{display:flex;align-items:center;gap:8px;list-style:none;color:var(--teal);cursor:pointer;font-weight:650;line-height:24px;padding:10px 0}
.checks summary::-webkit-details-marker{display:none}
.checks summary::before{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);margin:0 2px}
.checks[open] summary::before{transform:rotate(45deg) translate(-1px,-1px)}
.checks summary:focus-visible{outline:3px solid var(--teal);outline-offset:2px;border-radius:6px}
.checks summary small{margin-left:auto;font-weight:500}
.checks label{display:flex;align-items:flex-start;gap:10px;padding:10px 2px;border-bottom:1px solid var(--line);cursor:pointer}
.checks input{width:18px;height:18px;min-height:0;margin:3px 0 0;flex:none;accent-color:var(--btn)}
.checks label span span{display:block}
.checks label span span:first-child{color:var(--ink);font-weight:600}
.checks label span span[lang=en]{font-size:15px}
.checks label span span+span{margin-top:2px}
.checks input:checked+span span:first-child{color:var(--teal)}
.translationActions button{padding:9px 5px;font-size:15px}
footer{display:flex;gap:10px;margin:18px auto 0;flex-wrap:wrap}
footer button{flex:1;min-height:50px}
aside:not(:empty){background:var(--sand);color:var(--amber);padding:7px 12px;font-size:13px;text-align:center}
select:focus-visible{outline-offset:0}
#notice:not(:empty){padding:10px 17px;background:var(--btn);color:var(--btnText);position:absolute;bottom:calc(20px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);border-radius:16px;font-size:14px;max-width:94%;width:max-content;pointer-events:none;z-index:2}
@keyframes pageIn{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
@keyframes settle{from{transform:scaleX(.15)}to{transform:scaleX(1)}}
@keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
@media(prefers-reduced-motion:no-preference){
  article,.ans,.item{animation:pageIn .19s ease-out both}
  .track i{animation:settle .26s ease-out both;transform-origin:left}
  .leaf{transform-origin:220px 128px;animation:sway 6s ease-in-out infinite alternate}
  dialog[open]{animation:pageIn .18s ease-out}
}
@media(max-width:720px){
 dialog{width:100%;height:100dvh;border-radius:0}
 header{padding:calc(4px + env(safe-area-inset-top)) 12px 4px;min-height:54px}
 #pane{padding:2px 14px calc(24px + env(safe-area-inset-bottom))}
 .part{grid-template-columns:1fr;gap:13px}
 .panel{padding:15px}
 .lead{padding:19px 18px;border-radius:22px}
 .lead h1{font-size:28px}
 .lead .line{font-size:13px;margin:5px 0 15px}
 .lead figure{right:-7%;width:51%;bottom:19%}
 .lead button{font-size:15px;padding:12px 17px}
 .meters{margin:11px 0 15px;gap:7px}
 .meters button{padding:12px 11px;gap:7px;border-radius:15px;font-size:14px}
 .meters strong{font-size:21px}
 .meterN small{font-size:12px}
 .practice{padding:18px}
 .quizTop{padding:3px 2px 13px}
 .pick{padding:12px 2px}
 .pick b{font-size:15px}
 .item{gap:7px}
 .item b{font-size:15px}
 footer{gap:7px;margin-top:13px}
 .major{padding:10px 12px}
}
@media(max-width:365px){.lead figure{width:48%}.lead h1{font-size:25px}.lead em{font-size:11px}.meters button{padding:12px 8px}.filters select{font-size:14px}button{padding:8px 10px}.pick small{font-size:12px}}
.meters .row{gap:1px;flex-wrap:nowrap}.meters .row svg{flex-shrink:1}.meters .row{white-space:nowrap}article:focus{outline:0} @media(max-width:350px){.meters .row svg{display:none}.lead figure{right:-4%}}
`
  // Each cue quotes the English exercise. Its Chinese gloss explains one point to check in either direction.
  const translationChecks={
    s001:[
      ['Reading ten types of scientific literature','主语是“阅读十类科技文献”这件事。'],
      ['namely journals, monographs, conference documents','用“即”引出十类。前三类是期刊、专著、会议文献。'],
      ['graduation papers, technical reports, science news','接着是毕业论文、技术报告、科技新闻。'],
      ['patents, product specifications, government publications and standards','末四类是专利、产品规格说明、政府出版物和标准。'],
      ['can help students','说的是对学生有帮助，保留“有助于”的语气。'],
      ['find and evaluate information for their research','为研究查找信息，还要评估信息。两个动作都要译出。']
    ],
    s002:[
      ['on this topic','范围限于这个主题的科技文献。'],
      ['comprises publications that report','包括的是报道研究的出版物。'],
      ['both empirical and theoretical research','实证研究、理论研究两类都要写。']
    ],
    s003:[
      ['by how they treat information','分类依据是文献加工信息的方式。'],
      ['Primary sources report original findings','一次文献直接报告原创发现。'],
      ['secondary sources synthesize earlier studies','二次文献把前人的研究综合起来。'],
      ['tertiary sources organize existing knowledge','三次文献整理已有知识。'],
      ['for quick reference','补上整理的用途，方便快速查阅。']
    ],
    s004:[
      ['tend to use hedging','研究人员倾向于用限定语，避免把话说得太满。'],
      ['the available evidence','限定为目前能获得的证据。'],
      ['may support more than one explanation','同一证据可能支持多种解释，保留不确定性。']
    ],
    s005:[
      ['may publish both','期刊可以刊登两类文章，未说每期都刊登。'],
      ['the authors’ own findings','原创研究论文报告作者本人的研究发现。'],
      ['review articles that assess earlier studies','综述论文评价的是已有研究。']
    ],
    s006:[
      ['may have several authors','一部学术专著也可以由多人合写。'],
      ['examine a single topic in depth','多位作者深入研究同一个专题。'],
      ['offer a new perspective on it','还要提出新见解，it 指前面的专题。']
    ],
    s007:[
      ['even if it appears in the conference proceedings','即使单篇论文已收入会议论文集，后面的判断仍然成立。'],
      ['may report preliminary findings','论文报告的可能只是初步发现。'],
      ['have yet to gain wide acceptance','发现尚未得到广泛认可，也可能已有少数人认可。']
    ],
    s008:[
      ['submit a graduation paper','学生提交的是毕业论文。'],
      ['to demonstrate their research skills','第一个目的是展示自己的研究能力。'],
      ['meet one of the requirements for a degree','第二个目的是满足一项学位要求，其他条件仍可能需要另行满足。']
    ],
    s009:[
      ['the process, progress and results','技术报告涉及项目怎么做、做到哪一步、取得什么结果。'],
      ['may also include','“还可能包括”只管后面的内容。'],
      ['conclusions and recommendations','可选内容有两项，结论和建议。']
    ],
    s010:[
      ['should report new findings','这是对科技新闻的要求，新闻应报道新发现。'],
      ['promptly and accurately','报道既要及时，也要准确。'],
      ['explain the evidence in plain language','用通俗的语言解释支撑发现的证据。']
    ],
    s011:[
      ['The claims in a patent application','专利申请中的“权利要求”是第一句的主语。'],
      ['the scope of protection sought','界定的是申请人请求保护的范围。'],
      ['in one country','先交代持有人在一国获得了专利。'],
      ['does not automatically give','另一国的权利不会自动取得，仍有可能另行获得。']
    ],
    s012:[
      ['describe the device','产品规格说明介绍的是设备本身。'],
      ['identify the manufacturer','还要注明由谁制造。'],
      ['the standards that apply to the product','列出适用于这一产品的标准，保留适用范围。']
    ],
    s013:[
      ['issued by government agencies','政府机构发布政府出版物，分清发布者与出版物。'],
      ['to inform the public','目的是让公众了解情况。'],
      ['policies and services','要介绍的内容包括政策和服务。']
    ],
    s014:[
      ['set out requirements or guidelines','标准列明要求或指南，两者用“或”连接。'],
      ['help ensure','译出“有助于”，避免写成绝对保证。'],
      ['safety, reliability and consistency','逐项核对产品的安全性、可靠性和一致性。']
    ],
    s015:[
      ['reports the findings of a study','第一句先说明研究论文报告研究发现。'],
      ['This textbook covers nine components in order','第二句主语换成这本教材，按顺序介绍九项。'],
      ['the title and author affiliation','标题和作者所属机构合为首项。'],
      ['abstract, introduction, methods, results','第 2 至 5 项依次是摘要、引言、方法、结果。'],
      ['discussion, conclusion, acknowledgements and references','余下四项依次是讨论、结论、致谢、参考文献。']
    ],
    s016:[
      ['A concise, specific title','简明、具体两点都有助于读者找到相关论文。'],
      ['A descriptive title names the topic','描述式标题交代研究什么。'],
      ['a declarative title states the main finding','陈述式标题直接交代主要发现，译出两种标题的差别。']
    ],
    s017:[
      ['concise, specific and self-contained','摘要既简明具体，又能独立读懂。'],
      ['why a study matters','先说明这项研究为什么重要。'],
      ['what question it addresses, how it was conducted','接着交代研究问题和开展研究的方法。'],
      ['what it found and what the findings mean','最后区分发现了什么、这些发现意味着什么。']
    ],
    s018:[
      ['An informative abstract reports the main findings','报道性摘要直接告诉读者主要发现。'],
      ['an indicative abstract outlines the scope','指示性摘要交代论文的讨论范围。'],
      ['Both help readers decide whether','两类摘要都帮助读者决定是否阅读全文。']
    ],
    s019:[
      ['reviews previous research','引言回顾的是前人的研究。'],
      ['why the present study is needed','回顾的目的之一是说明开展本研究的必要性。'],
      ['what it aims to achieve','还要说明本研究打算实现的目标，尚未报告结果。']
    ],
    s020:[
      ['Little is known about','人们所知很少，语气接近否定。'],
      ['how long the benefits of spaced practice last','未知的是分散练习的益处能持续多久。'],
      ['whether learners still benefit after a month','这项研究考察一个月后是否仍有益，结论还未给出。']
    ],
    s021:[
      ['should provide enough detail','方法部分应提供足够的细节，保留程度要求。'],
      ['for readers to assess the study design','细节要足以让读者评估研究设计。'],
      ['repeat the experiment','读者还应能据此重复实验。']
    ],
    s022:[
      ['what the researchers observed','结果部分报告研究人员观察到的现象。'],
      ['while the discussion usually explains','转到讨论部分时，保留“通常”的频率。'],
      ['why it happened','讨论解释现象发生的原因，it 回指观察到的现象。']
    ],
    s023:[
      ['an average of 21 and 17 words, respectively','按甲、乙的顺序对应 21 个和 17 个，都是平均数。'],
      ['four more words than Group B','甲组比乙组多回忆出 4 个单词，核对差值、方向和单位。']
    ],
    s024:[
      ['interprets the findings','讨论部分解释研究发现的含义。'],
      ['in light of the research question','解释时要结合研究问题。'],
      ['may be combined with the results section','讨论可以和结果合写，分开写也可以。']
    ],
    s025:[
      ['Although our findings are consistent with those','先让步，承认本研究与前人研究的结果一致。'],
      ['differences in prior knowledge','差异在于学习者原有的知识水平。'],
      ['may also explain the higher scores','这是对高分的另一种可能解释，保留“也”和“可能”。']
    ],
    s026:[
      ['can restate the research question and central claim','结论可以重申问题与核心论点，后面几项也受 can 限定。'],
      ['summarize the main findings','概括主要研究发现。'],
      ['explain their significance','解释这些发现有什么意义。'],
      ['suggest directions for future research','最后提出今后的研究方向。']
    ],
    s027:[
      ['usually follows the conclusion','致谢通常排在结论之后。'],
      ['precedes the references','致谢排在参考文献之前。'],
      ['academic assistance or financial support','交代提供学术帮助或经费支持的人或机构。']
    ],
    s028:[
      ['Whether you quote a source directly or paraphrase it','直接引用和用自己的话转述都包括在内。'],
      ['should include an in-text citation','两种情况下都应在正文中注明来源。'],
      ['the full entry in the reference list','正文标注要能指向文末参考文献表中相应的完整条目。']
    ],
    s029:[
      ['Nominalization','这里的“名词化”指把动作改写为名词短语。'],
      ['the team evaluated the device','原句以团队为主语，动词表示“评估了”。'],
      ['the team’s evaluation of the device','改写后用名词“评估”。所有格指明谁评估，of 引出评估对象。']
    ],
    s030:[
      ['a periodical','先说科技期刊属于定期出版物。'],
      ['publishes research findings','再说所刊登的内容是研究成果。'],
      ['so that other researchers can examine and discuss them','目的是让其他研究人员审视并讨论这些成果。']
    ],
    s031:[
      ['A citation index','查找工具是引文索引。'],
      ['find later articles','读者要找的是后来发表的文章。'],
      ['an earlier paper was cited','较早的论文被后来的文章引用，注意引用方向。']
    ],
    s032:[
      ['In terms of structure','比较的角度是文章结构。'],
      ['usually develops its argument over several chapters','专著通常用若干章逐步展开论证。'],
      ['typically organizes its argument into sections','相对而言，期刊论文一般按节组织论证。']
    ],
    s033:[
      ['A master’s thesis may demonstrate','硕士论文可以体现一种能力。'],
      ['conduct independent research','具体是独立开展研究的能力。'],
      ['a doctoral dissertation is generally expected','转到博士论文，用“通常要求”表达一般期待。'],
      ['make an original contribution to the field','原创性贡献要落到所在研究领域。']
    ],
    s034:[
      ['may defend a graduation paper before a committee','学生可能需要在委员会面前进行毕业论文答辩。'],
      ['to qualify for a degree','答辩的目的是取得学位资格。'],
      ['often assessed by peer reviewers before publication','期刊论文通常由同行评审，时间在发表之前。']
    ],
    s035:[
      ['Some technical reports are confidential','有些技术报告需要保密，避免把范围扩大到全部。'],
      ['Each report can stand alone','每份报告都可以独立成篇。'],
      ['even when the reports in a series are numbered consecutively','即使同系列报告按连续号码编排，仍能各自独立。']
    ],
    s036:[
      ['International Organization for Standardization','写全制定者的名称“国际标准化组织”，再给出缩写 ISO。'],
      ['developed the ISO 9000 family of standards','制定的是 ISO 9000 系列标准，核对编号和系列含义。'],
      ['on quality management','保留标准的主题“质量管理”。']
    ],
    s037:[
      ['Superscript numbers','用上标数字建立对应关系。'],
      ['link each author to an institution','每位作者都对应自己的所属机构。'],
      ['a footnote explains','星号的含义由脚注说明。'],
      ['the asterisk identifies the corresponding author','星号标出的是通讯作者。']
    ],
    s038:[
      ['In an abstract','限定在摘要这个写作场景。'],
      ['usually describe their methods in the past tense','方法通常用过去时描述。'],
      ['sometimes state their conclusions in the present tense','结论有时用现在时陈述，注意两处频率不同。']
    ],
    s039:[
      ['have compared different review schedules','已有研究比较过不同复习安排。'],
      ['but have rarely examined','转折后指出很少有人考察的方面。'],
      ['whether the total time spent reviewing was the same for all groups','待核实的是各组复习总时长是否相等，保留“总”和“各组”。']
    ],
    s040:[
      ['can be classified as primary or secondary','分类对象是研究，分为一次研究与二次研究。'],
      ['collect original data','一次研究对应收集原始数据。'],
      ['synthesize existing studies','二次研究对应综合已有研究，两种做法构成分类依据。']
    ],
    s041:[
      ['After the ethics committee approved the study','第一步是伦理委员会批准该项研究。'],
      ['explained the procedures to the participants','随后研究人员向参与者说明研究流程。'],
      ['obtained their informed consent','取得的是参与者的知情同意。'],
      ['before collecting data','数据收集在取得同意之后，注意先后顺序。']
    ],
    s042:[
      ['In this example','限定在这个例子中，避免写成通用要求。'],
      ['figures and tables are numbered separately','图、表各有一套编号。'],
      ['a caption below it','每幅图下方都有图注。'],
      ['a title above it','每张表上方都有表题。']
    ],
    s043:[
      ['Not all urban parks','“并非所有”留下了部分公园效果相同的可能。'],
      ['cool the surrounding streets to the same extent','比较的是周边街道的降温幅度。'],
      ['even when they have similar amounts of green space','即使公园的绿地面积相近，效果也未必相同。']
    ],
    s044:[
      ['A field-oriented conclusion may','以下做法适用于领域导向的结论，保留“可以”。'],
      ['identify a problem in the field','指出这个研究领域中存在的问题。'],
      ['propose a solution','针对问题提出解决办法。'],
      ['evaluate how well it works','评估这个办法到底有多大效果。']
    ],
    s045:[
      ['In APA style','交代所用的是 APA 格式。'],
      ['usually gives the author’s surname and the year of publication','正文通常标注作者的姓和出版年份。'],
      ['the reference list provides full publication details','完整出版信息放在文末的参考文献表中。']
    ],
    s046:[
      ['In IEEE style','保留 IEEE 格式这一前提。'],
      ['citation numbers appear in square brackets','引文编号放在方括号内，如 [1]。'],
      ['in the order in which they are first cited','按各文献首次被引用的先后顺序列出条目。']
    ],
    s047:[
      ['publishes four issues','一本期刊出版四期，核对数量和复数。'],
      ['a year','频率是每年四期，a 表示“每”。']
    ],
    s048:[
      ['The review article appeared','“发表”的主语是这篇综述。'],
      ['in the latest issue of the journal','发表在该期刊最新一期，注意最高级 latest。']
    ],
    s049:[
      ['a specific problem in urban transport','专著聚焦城市交通中的一个具体问题。'],
      ['in depth','强调探讨得深入，修饰动词 examines。']
    ],
    s050:[
      ['The two authors','保留作者人数，两位作者共同阐述。'],
      ['offer a detailed account of','意思是详细说明，account 在这里指叙述。'],
      ['how the system evolved','说明系统如何演变，保留变化的过程。']
    ],
    s051:[
      ['presented their preliminary findings','研究人员报告了自己的初步结果，结论尚未定型。'],
      ['at the conference','场合是会议现场，原句未提及出版。']
    ],
    s052:[
      ['Only the abstract','只收录了摘要，全文没有收录。'],
      ['was included in the conference proceedings','收录载体是会议论文集。中文可改为主动句。']
    ],
    s053:[
      ['submitted her graduation paper','她已提交自己的毕业论文。'],
      ['to meet the requirements for graduation','提交的目的是满足毕业要求。']
    ],
    s054:[
      ['The proposal outlines','开题报告概述了拟用的方法，保留概括的语气。'],
      ['the student plans to use','学生计划采用的方法还未必已经使用。']
    ],
    s055:[
      ['The technical report describes','技术报告记录或描述了事情的经过。'],
      ['the testing process in detail','内容是测试过程，程度是详细记录。']
    ],
    s056:[
      ['submitted a progress report','团队提交的是一份进展报告。'],
      ['to the agency that funded the project','接收报告的机构正是该项目的资助方。']
    ],
    s057:[
      ['The science news story','主语是这一则具体的科技新闻。'],
      ['explains the new findings','新闻对新发现作了解释。'],
      ['in plain language','交代解释方式，读者能听懂的通俗语言。']
    ],
    s058:[
      ['The study suggests','研究提示一种可能性，避免写成“证明”。'],
      ['the material may last longer','这种材料可能更耐用，保留“可能”和比较含义。'],
      ['in dry conditions','更耐用的判断限于干燥环境。']
    ],
    s059:[
      ['applied for a patent','团队提出了专利申请，是否获批仍未知。'],
      ['for the invention','第二个 for 说明为哪项发明申请。']
    ],
    s060:[
      ['The application describes','由申请文件作主语，描述装置。'],
      ['how the device works','说明装置如何运作，也可译作“工作原理”。']
    ],
    s061:[
      ['The product specifications list','产品规格说明列出参数，复数主语搭配 list。'],
      ['the dimensions and weight of the device','核对设备的两类参数，尺寸和重量。']
    ],
    s062:[
      ['lasts up to ten hours','电池最长可续航 10 小时，实际时长可能更短。'],
      ['under the specified test conditions','这个上限只适用于规定的测试条件。']
    ],
    s063:[
      ['The government department issues','发布者是政府部门，issues 在这里是谓语。'],
      ['a statistical report every year','每年发布一份统计报告，核对种类和频率。']
    ],
    s064:[
      ['The yearbook published by the agency','该机构出版的是年鉴，年鉴是主句主语。'],
      ['gives figures for each region','提供各地区的统计数据，要译出“各”。']
    ],
    s065:[
      ['The standard specifies a common method','标准规定了一种通用方法。'],
      ['for measuring power consumption','用途是测量功耗，for 后接 measuring。']
    ],
    s066:[
      ['Using the same test method','前提是使用相同的测试方法。'],
      ['makes the results easier to compare','结果更容易比较，保留“更”的程度差异。']
    ],
    s067:[
      ['Scientific journals publish','科技期刊是两类文献共同的发表载体。'],
      ['articles that report original findings','第一类论文报告原创研究发现。'],
      ['as well as reviews','并列的第二类是综述。'],
      ['bring together evidence from earlier studies','综述汇集已有研究提供的证据。']
    ],
    s068:[
      ['classified by form','第一种分类依据是文献的形式。'],
      ['or by how their authors process existing information','另一种依据是作者处理已有信息的方式，保留二者可择其一。']
    ],
    s069:[
      ['compared two review schedules','研究人员比较了两种复习安排。'],
      ['A week later','先定位一周后的测试。'],
      ['the spaced-practice group remembered more words','一周后记住更多单词的是分散复习组。'],
      ['although the two groups had performed similarly on the same-day test','用让步补充此前的情况，两组当天测试成绩相近。']
    ],
    s070:[
      ['names the main question','摘要点明了核心问题。'],
      ['how the data were collected','摘要还交代了收集数据的方法。'],
      ['must consult the full article','读者必须查阅全文。'],
      ['which approach worked better','查阅全文才能知道哪种方法效果更好。']
    ],
    s071:[
      ['Most previous studies','大多数以往研究如此，仍可能有例外。'],
      ['on the day of learning','已研究的是学生学习当天能回忆出的单词数。'],
      ['It remains unclear','一周后还能回忆出多少仍不清楚。'],
      ['by using a delayed test','本研究用延迟测试来回答这个问题。']
    ],
    s072:[
      ['Several teams have measured','多个团队测量过读完一篇文章所需的时间。'],
      ['Few have asked whether','很少有团队探究下面的问题，答案尚未给出。'],
      ['faster readers can identify its central claim','问题是读得快的人能否找出文章的核心论点。'],
      ['therefore compared reading speed with performance','因此本研究把阅读速度与任务表现作比较。'],
      ['a short summary task','任务是简短概括，区别于前文的阅读计时。']
    ],
    s073:[
      ['The findings suggest','研究结果提示，保留推测语气。'],
      ['shorter sessions may help','缩短每次学习时长或许有帮助，强调单次时长。']
    ],
    s074:[
      ['recorded each learner’s score','先逐人记录分数，单位是个人。'],
      ['then calculated the mean for each group','再按组计算平均分，单位换成组。']
    ],
    s075:[
      ['The recall rate was 70.0% in Group A','甲组回忆率为 70.0%，保留原数据精度。'],
      ['about 56.7% in Group B','乙组约为 56.7%，留意“约”。'],
      ['approximately 13.3 percentage points','两组相差约 13.3 个百分点，差值单位写“百分点”。']
    ],
    s076:[
      ['The four-word advantage','多回忆出四个单词，四个是差值。'],
      ['may reflect','后半句是可能的解释，避免断定因果。'],
      ['more opportunities to retrieve words','机会更多，具体指从记忆中提取单词的机会。']
    ],
    s077:[
      ['With 30 minutes of study time','限定学习时长为 30 分钟。'],
      ['learners in the spaced group recalled more words','回忆出更多单词的是分散学习组。'],
      ['a week later','一周后是测试时间，和学习时长分开。'],
      ['Whether this advantage lasts longer remains unclear','优势能否保持更久仍未知，避免推断长期效果。']
    ],
    s078:[
      ['thank the teaching assistants','我们向助教致谢。'],
      ['for organizing the recall test','感谢助教组织回忆测试，交代具体贡献。']
    ],
    s079:[
      ['The views expressed in this paper','主语是本文表达的观点。'],
      ['do not necessarily reflect','“不一定代表”仍允许双方观点一致。'],
      ['those of the funding agency','用 those 指代资助机构的观点。']
    ],
    s080:[
      ['In an MLA citation','把适用范围限定为 MLA 格式。'],
      ['if the author’s surname appears in the sentence','前提是句中已经写明作者的姓。'],
      ['only the page number may be needed','可能只需页码，核对“可能”和“只”。'],
      ['in parentheses','页码放在圆括号内。']
    ]
  }
  const icons={
    arrow:'M4 12h16m-7-7 7 7-7 7', next:'m9 6 6 6-6 6', back:'M20 12H4m7-7-7 7 7 7',
    moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
    write:'m3 21 5-1L21 7l-4-4L4 16Zm11-15 4 4M4 21h16', sound:'M3 10h4l5-5v14l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
    list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5', flip:'M3 7h17l-4-4M21 17H4l4 4',
    leaf:'M5 17C2 10 6 5 21 3c0 14-6 19-14 16m-4 3 12-12', close:'M5 5l14 14M19 5 5 19',
    ok:'m4 12 5 5 11-11', retry:'M4 9a8 8 0 1 1 0 7M4 4v6h6',
  }
  const $=q=>root.querySelector(q)
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const ic=(key,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`
  const btn=(key,label,cl='',title='')=>`<button type="button" data-x="${key}" class="${cl}" ${title ? 'aria-label="'+title+'" title="'+title+'"' : ''}>${label}</button>`
  const bar=(a,b)=>`<span class="track"><i style="width:${a*100/(b||1)}%"></i></span>`
  const byId=Object.fromEntries([...words,...lines,...pages].map(x=>[x.id,x]))
  const all=[...words,...lines], ids=new Set(all.map(x=>x.id))
  const pick=(action,i,title,sub)=>btn(action,`<i>${ic(i,21)}</i><span><b>${title}</b><small>${sub}</small></span>${ic('next',16)}`,'pick')
  const norm=text=>text.normalize('NFKC').toLowerCase().replace(/[‘’ʼ]/gu,"'").replace(/[‐‑–]/gu,'-').replace(/\s+/gu,' ').trim()
  const match=(w,draft)=>[w.en,...w.variants].some(x=>norm(draft)===norm(x))
  const record=()=>({v:1,marks:{},checked:[],run:null,mode:'zh',night:theme==='dark'})
  // Keep v1's per-sentence fields readable by older copies. Separate clocks
  // are added only when a sentence is graded. An old two-way mark has just
  // one grade and deadline, so retain both as a baseline without crediting
  // its combined streak to either direction.
  function tracks(m){
    if(m?.byDir)return m.byDir
    const dirs=[...new Set(m?.directions||[])]
    return Object.fromEntries(dirs.map(dir=>[dir,{grade:m.grade,due:m.due,run:dirs.length===1&&m.grade===2?m.run:0}]))
  }
  function rollup(byDir){
    const marks=Object.values(byDir)
    return {grade:Math.min(...marks.map(t=>t.grade)),due:Math.min(...marks.map(t=>t.due)),run:Math.min(...marks.map(t=>t.run))}
  }
  function validTracks(m){
    const byDir=m.byDir
    if(!byDir||typeof byDir!=='object'||Array.isArray(byDir)||!m.directions?.length)return false
    const dirs=Object.keys(byDir)
    if(dirs.length!==m.directions.length||!dirs.every(d=>m.directions.includes(d)))return false
    for(const t of Object.values(byDir)){
      if(!t||![0,1,2].includes(t.grade)||!Number.isSafeInteger(t.run)||t.run<0||t.run>m.n||(t.grade<2&&t.run>0)||
        !Number.isSafeInteger(t.due)||t.due<0||t.due>8640000000000000)return false
    }
    if(m.n<dirs.length||Object.values(byDir).reduce((n,t)=>n+t.run,0)>m.n)return false
    const a=rollup(byDir)
    return a.grade===m.grade&&a.due===m.due&&a.run===m.run
  }
  const plausibleTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=8640000000000000
  const isMap=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
  function validReviewState(s){
    if(s.shownAt!==undefined&&(!isMap(s.shownAt)||!Object.entries(s.shownAt).every(
      ([id,t])=>ids.has(id)&&id[0]==='s'&&plausibleTime(t))))return false
    const attempt=s.run?.attempt,notes=s.run?.reviewNotes
    if(attempt!==undefined&&(!isMap(attempt)||!ids.has(attempt.id)||!plausibleTime(attempt.at)||
      !['','revised','recent'].includes(attempt.aid)))return false
    return notes===undefined||isMap(notes)&&Object.entries(notes).every(
      ([id,why])=>ids.has(id)&&['early','revised','recent'].includes(why))
  }
  function valid(s){
    if(!s||s.v!==1||!validReviewState(s)||!['en','zh'].includes(s.mode)||typeof s.night!=='boolean'||
      !Array.isArray(s.checked)||s.checked.length>pages.length||!s.checked.every(id=>pages.some(p=>p.id===id))||
      new Set(s.checked).size!==s.checked.length||!s.marks||Array.isArray(s.marks)||typeof s.marks!=='object')return false
    for(const [id,m] of Object.entries(s.marks)){
      if(!ids.has(id)||!m||![0,1,2].includes(m.grade)||![m.n,m.due,m.run].every(n=>Number.isSafeInteger(n)&&n>=0)||
        m.n<1||(m.directions!==undefined&&(!Array.isArray(m.directions)||m.directions.length>2||m.directions.some(d=>!['zh','en'].includes(d))))||m.run>m.n||m.due>8640000000000000)return false
      if(m.byDir!==undefined&&(id[0]!=='s'||!validTracks(m)))return false
    }
    const r=s.run
    return r===null||!!r&&Array.isArray(r.ids)&&r.ids.length>0&&r.ids.length<=10&&new Set(r.ids).size===r.ids.length&&r.ids.every(id=>ids.has(id))&&
      ['en','zh'].includes(r.dir)&&Number.isInteger(r.i)&&r.i>=0&&r.i<=r.ids.length&&
      Array.isArray(r.grades)&&r.grades.length===r.i&&r.grades.every(n=>[0,1,2].includes(n))&&
      typeof r.draft==='string'&&r.draft.length<=800&&typeof r.revealed==='boolean'
  }
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>${css}</style><dialog aria-label="英语期末 · 科技文献阅读" ${exit?'':'data-solo'}><header></header><aside role="alert"></aside><section id="pane"></section><div id="notice" role="status"></div><input type="file" accept="application/json,.json" hidden></dialog>`
  const dialog=$('dialog'),pane=$('#pane')
  let s=record(),raw=null,writable=true,warned='',timer,scope='all',view='home',kind='w',filter='all',query='',scroll=0
  let lastTap=null,utter=null,fromList=false
  function warn(t){warned=t;$('aside').textContent=t}
  function toast(t){clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',2550)}
  function safe(){
    if(!host.isConnected)return false
    if(stillOwner())return true
    closePanel()
    return false
  }
  function endWrite(msg){writable=false;warn(msg+'。请先导出进度，再重新打开。')}
  try{
    raw=localStorage.getItem(storageKey)
    if(raw!==null){
      const loaded=JSON.parse(raw)
      if(!valid(loaded))throw Error()
      s=loaded
    }
  }catch{endWrite('本机存档不可读，本次仅在当前页面保存')}
  function save(){
    if(!writable||!safe())return
    try{
      if(localStorage.getItem(storageKey)!==raw)return endWrite('另一页的进度已变化，已停止覆盖')
      const next=JSON.stringify(s)
      localStorage.setItem(storageKey,next)
      raw=next
    }catch{endWrite('浏览器未能保存这次进度')}
  }
  function stopAudio(){if(utter)window.speechSynthesis?.cancel();utter=null}
  function speak(){
    if(utter){stopAudio();return}
    const x=current()
    if(!x||(!s.run.revealed&&!englishFirst(x)))return
    const api=window.speechSynthesis,voice=api?.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang))
    if(!voice){toast('本机暂时没有可用的离线英语音色');return}
    const ref=utter=new SpeechSynthesisUtterance(x.en)
    ref.lang=voice.lang;ref.voice=voice;ref.rate=.92
    ref.onend=()=>{if(utter===ref)utter=null}
    ref.onerror=()=>{if(utter===ref){utter=null;toast('本机朗读暂不可用')}}
    api.speak(ref)
  }
  function closePanel(){
    if(!exit||host.dataset.closing)return
    stopAudio()
    host.dataset.closing='1'
    const done=()=>{dialog.close();host.remove();exit()}
    if(!dialog.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
    dialog.inert=true
    const fade=dialog.animate([{opacity:1},{opacity:0,transform:'translateY(5px)'}],{duration:120,easing:'ease-out'})
    // A delayed animation timeline must not keep the dialog and write lock open.
    const timer=setTimeout(()=>fade.finish(),300)
    const finish=()=>{clearTimeout(timer);done()}
    fade.finished.then(finish,finish)
  }
  const isSentence=x=>x.id[0]==='s', isWriting=x=>x.level==='会写'
  const englishFirst=x=>isSentence(x)?s.run.dir==='en':!isWriting(x)
  const current=()=>s.run&&byId[s.run.ids[s.run.i]]
  const unitName=x=>'U'+x.unit+' · '+units[x.unit]
  const seen=a=>a.filter(x=>!!s.marks[x.id]).length
  const setPool=key=>key==='s'?lines:key==='w'?words:pages
  const markFor=(x,dir=s.mode)=>isSentence(x)?tracks(s.marks[x.id])[dir]:s.marks[x.id]
  const cleared=x=>x.id[0]==='l'?s.checked.includes(x.id):!!markFor(x)
  const remaining=a=>a.filter(x=>!cleared(x))
  const trouble=()=>all.filter(x=>s.marks[x.id]?.grade<2)
  const due=()=>all.filter(x=>s.marks[x.id]?.due<=Date.now()).sort((a,b)=>s.marks[a.id].due-s.marks[b.id].due)
  // A v1 session has one direction. Review the oldest eligible direction
  // together with any word cards, leaving the reverse queue intact.
  function reviewBatch(pool,weak=false){
    const now=Date.now()
    const queue=pool.flatMap(x=>{
      const m=s.marks[x.id]
      if(!isSentence(x)||!m.directions?.length)return [{x,due:m.due}]
      return Object.entries(tracks(m)).filter(([,t])=>weak?t.grade<2:t.due<=now)
        .map(([dir,t])=>({x,dir,due:t.due}))
    }).sort((a,b)=>a.due-b.due)
    const dir=queue.find(t=>t.dir)?.dir||s.mode
    return {dir,items:queue.filter(t=>!t.dir||t.dir===dir).map(t=>t.x)}
  }
  function startReview(weak=false){
    const batch=reviewBatch(weak?trouble():due(),weak)
    start(batch.items,false,batch.dir)
  }
  const compact=core.map(id=>byId[id])
  function shell(){
    dialog.toggleAttribute('data-night',s.night)
    $('header').innerHTML=(view==='home'?'':btn('back',ic('back',22),'icon','返回'))+
      `<span class="brand">${ic('leaf',22)}${view==='home'?'芽记单词':'英语期末'}</span>`+
      (view==='home'?btn('library',ic('list',21),'icon','全部目录'):'')+
      btn('theme',ic(s.night?'sun':'moon',21),'icon',s.night?'日间模式':'夜间模式')+
      (exit?btn('exit',ic('close',20),'icon','返回芽记'):'')
  }
  function paint(html,mid=false){
    stopAudio()
    shell()
    pane.innerHTML='<article tabindex="-1"'+(mid?' class="mid"':'')+'>'+html+'</article>'
    pane.scrollTop=0
    $('article').focus({preventScroll:true})
  }
  function meter(key,text,a,b){
    return btn('list:'+key,`<span class="row">${text}${ic('next',14)}</span><span class="meterN"><strong>${a}</strong><small>/ ${b}</small></span>${bar(a,b)}`)
  }
  function bottom(){
    return `<div class="row navbar">${btn('export','导出进度')}${btn('import','导入进度')}</div>
    <p class="sm" style="text-align:center">${warned?'临时进度，请及时导出':'期末进度仅在本机保存'} · 与常规词书分开统计</p>`
  }
  function home(){
    view='home'
    const waiting=due(),weak=trouble(),rest=remaining(compact),write=words.filter(isWriting),read=words.filter(x=>!isWriting(x))
    const c=current(),action=c?'resume':waiting.length?'due':rest.length?'core':remaining(write).length?'write':remaining(read).length?'read':lines.some(x=>!markFor(x,'zh')||!markFor(x,'en'))?'translate':'core'
    const cta=c?'继续第 '+(s.run.i+1)+' / '+s.run.ids.length+' 题':waiting.length?'复习到期 '+Math.min(reviewBatch(waiting).items.length,10)+' 张':rest.length?'默写核心名称':action==='write'?'继续默写':action==='read'?'练习认词':action==='translate'?'练习翻译':'重温核心名称'
    const soon=Object.values(s.marks).map(m=>m.due).filter(t=>t>Date.now())
    const delay=soon.length?Math.max(1,Math.ceil((Math.min(...soon)-Date.now())/60000)):0
    const when=delay?(delay<60?delay+' 分钟':Math.ceil(delay/60)+' 小时')+'后有复习':''
    paint(`<div class="lead"><figure>${art}</figure><em>SCIENCE &amp; ENGLISH</em>
      <h1>英语期末</h1><p class="line">科技文献阅读 · U1–20</p>
      ${btn(action,cta+ic('arrow',20))}
    </div>
    <div class="meters">${meter('w','已练词卡',seen(words),words.length)}${meter('s','已练句子',seen(lines),lines.length)}${meter('l','教材自查',s.checked.length,pages.length)}</div>
    <div class="part"><div class="panel"><div class="row"><h2>分项练习</h2><small>每组最多 10 张</small></div>
      ${pick('write','write','中文默写英文',seen(write)+' / '+write.length+' 张会写卡 · 核对拼写')}
      ${pick('read','book','看英文，说词义',seen(read)+' / '+read.length+' 张识别卡 · 先回想再翻面')}
      ${pick('translate','flip','双向翻译',seen(lines)+' / '+lines.length+' 组自拟练句 · 自评对照')}
      ${pick('weak','retry','再练薄弱项',weak.length+' 张薄弱项 · '+(waiting.length?waiting.length+' 张已到期':when||'先从核心名称开始'))}
    </div>
    <div class="panel"><h2>考前两天</h2>
      ${pick('core','write','先过 19 个名称',seen(compact)+' / 19 · 十类文献和九个论文章节')}
      ${pick('first','list','第一天 · 文献类型','U1–11　总论、定义与易混点')}
      ${pick('last','list','第二天 · 论文结构','U12–20　摘要、引言和各节作用')}
      ${pick('list:l','book','回教材练原段','第一轮 28 处 · 第二轮 18 处')}
    </div></div>
    <p class="plan">考试翻译取自教材，两个方向各一段。练习句用于回译，教材定位供选练，老师没有指定具体段落。</p>${bottom()}`)
  }
  function select(k,opts,v,desc){
    return '<select aria-label="'+desc+'" id="'+k+'">'+opts.map(([a,b])=>'<option value="'+a+'" '+(v===String(a)?'selected':'')+'>'+esc(b)+'</option>').join('')+'</select>'
  }
  const sections=[['w','词汇'],['s','翻译'],['l','教材']]
  function listing(){
    view='list'
    const opts=kind==='w'?[['write','会写'],['read','能认']]:kind==='l'?[['one','第一轮'],['two','第二轮']]:[['one','第一轮配套'],['two','第二轮配套'],['extra','拓展练句']]
    const scopes=[['all','所有单元'],['first','U1–11 · 文献'],['last','U12–20 · 论文'],...units.slice(1).map((t,i)=>[String(i+1),'U'+(i+1)+' · '+t])]
    paint(`<h2>复习目录</h2><div class="tabs">${sections.map(([v,t])=>'<button data-x="tab:'+v+'" aria-pressed="'+(v===kind)+'">'+t+' '+setPool(v).length+'</button>').join('')}</div>
    <div class="filters">${select('unit',scopes,scope,'单元')}${select('status',[['all','全部条目'],['new','还没练'],...opts,...(kind==='l'?[['checked','已核对']]:[['weak','薄弱项'],['due','到期复习']])],filter,'范围')}
    <input id="lookup" aria-label="在本类查找" placeholder="搜索词句、中文或页码" type="search" value="${esc(query)}"></div>
    ${kind==='l'?'<p class="plan">纸书页码为准，阅读器约加 8 页。请翻到教材对应段落练习，点按条目标记已核对。</p>':''}
    ${kind==='s'?direction():''}<div id="items"></div>`)
    drawList()
    pane.scrollTop=scroll
  }
  function chosen(){
    return setPool(kind).filter(x=>{
      if(!(scope==='all'||(scope==='first'?x.unit<=11:scope==='last'?x.unit>11:String(x.unit)===scope)))return false
      if(query&&![x.en,x.zh,x.page,x.task,x.where].some(v=>v&&norm(v).includes(norm(query))))return false
      const n=Number(x.id.slice(1)),m=markFor(x)
      return filter==='all'||(filter==='write'&&isWriting(x))||(filter==='read'&&x.level==='能认')||
        (filter==='one'&&(x.round||(n<=28?1:0))===1)||(filter==='two'&&(x.round||(n>28&&n<=46?2:0))===2)||
        (filter==='extra'&&n>46)||(filter==='new'&&!cleared(x))||(filter==='checked'&&cleared(x))||
        (filter==='weak'&&m?.grade<2)||(filter==='due'&&m?.due<=Date.now())
    })
  }
  function drawList(){
    const arr=chosen()
    $('#items').innerHTML=`<div class="row" style="margin:14px 0"><small role="status">已${kind==='l'?'核对':'练'} ${arr.filter(cleared).length} / ${arr.length}</small>${kind==='l'||!arr.length?'':btn('range','练习这组'+ic('arrow'),'soft')}</div>
    <div class="index">${arr.length?arr.map(x=>{
      const m=markFor(x)
      const status=kind==='l'?(cleared(x)?'✓ 已核对':'未核对'):!m?'未练':m.grade<2?'再练':m.due<=Date.now()?'到期':'已练'
      return btn('item:'+x.id,`<span><small>${unitName(x)} · ${x.level||x.page+(x.round?' · 第 '+x.round+' 轮':' · 自拟')}</small><b>${esc(x.en||x.where)}</b><small>${esc(x.zh||x.task)}</small></span><i class="state ${m?.grade<2?'flag':''}">${status}</i>`,'item')
    }).join(''):'<p class="plan" style="padding-bottom:16px">没有匹配项，试试换个单元或清空关键词。</p>'}</div>`
  }
  function direction(){
    return `<div class="tabs">${[['zh','中译英'],['en','英译中']].map(([v,t])=>'<button data-x="dir:'+v+'" aria-pressed="'+(s.mode===v)+'">'+t+'</button>').join('')}</div>`
  }
  function chooseDirection(){
    view='direction'
    const practiced=lines.filter(cleared)
    const waiting=practiced.filter(x=>markFor(x).due<=Date.now()).length
    paint(`<div class="panel"><p class="kicker">TRANSLATION</p><h2 style="margin-top:8px">先自己翻，再看参考译法</h2>
    <p class="plan">前 46 组对应教材自查表，另外 34 组练搭配和句型。练句均为自拟或补译，考试请回到教材原段。</p>
    ${direction()}<p class="plan" role="status">本方向已练 ${practiced.length} / ${lines.length} 组${waiting?' · 先复习到期的 '+waiting+' 组':' · 两个方向分开复习'}</p>
    <footer>${btn('list:s','按单元选','soft')}${btn('beginS','开始翻译','major')}</footer></div>`,true)
  }
  function start(pool,priority=true,dir=s.mode){
    if(!pool?.length){toast('这组暂时没有要练的卡片');return}
    if(current()&&!confirm('还有一组没做完。改练新组会放下当前草稿，已评分的进度保留。继续吗？'))return
    const fresh=pool.filter(x=>!markFor(x,dir))
    const byTime=(a,b)=>markFor(a,dir).due-markFor(b,dir).due
    const waiting=priority?pool.filter(x=>markFor(x,dir)?.due<=Date.now()).sort(byTime):[]
    const list=!priority?pool:(waiting.length||fresh.length)?[...waiting,...fresh]:[...pool].sort(byTime)
    if(view==='list')scroll=pane.scrollTop
    if(view!=='done')fromList=view==='list'
    s.run={ids:list.slice(0,10).map(x=>x.id),grades:[],i:0,dir,draft:'',revealed:false}
    save();quiz()
  }
  // The answer can be left open across a deadline. Evaluate eligibility
  // at first reveal, before recording this exposure, even after a reload.
  const shortWait=10*60000
  const attemptFor=(x,r)=>r.attempt?.id===x.id?r.attempt:null
  function noteExposure(x,now){
    if(isSentence(x))(s.shownAt??={})[x.id]=now
  }
  function beginAttempt(x,r,revise=false){
    const now=Date.now(),seen=s.shownAt?.[x.id],previous=attemptFor(x,r)
    const recent=seen!==undefined&&now>=seen&&now-seen<shortWait
    r.attempt={id:x.id,at:previous?.at??now,aid:revise?'revised':previous?.aid??(recent?'recent':'')}
    noteExposure(x,now)
  }
  function reviewReason(x,r){
    const attempt=attemptFor(x,r)
    if(markFor(x,r.dir)?.due>(attempt?.at??Date.now()))return 'early'
    return attempt?.aid||''
  }
  function reviewMessage(x,r,open){
    const revised=attemptFor(x,r)?.aid==='revised'
    if(!open)return revised?'<p class="plan">重译中 · 已看过参考译法，本次不计连对。</p>':''
    const why=reviewReason(x,r)
    if(why==='early')return '<p class="plan">'+(revised?'重译 · ':'')+'这次是提前练习。答对仍按原时间复习'+(markFor(x,r.dir).grade<2?'，保留薄弱标记':'，不增加连对次数')+'。</p>'
    if(!why)return ''
    return '<p class="plan">'+(revised?'重译时已看过参考译法':'刚刚看过这句的译文')+'。这次译对也不计连对，10 分钟后再独立翻译。</p>'
  }
  function translationFeedback(x,r,ef,a){
    const points=translationChecks[x.id]
    const draft=r.draft.trim()
    return `<div class="compare">
      <div class="row"><span class="tag">${draft?'我的译文':'口译自查'}</span>${btn('revise','遮住答案再译','revise')}</div>
      ${draft?'<p class="typed" lang="'+(ef?'zh-CN':'en')+'">'+esc(r.draft)+'</p><div class="crop"></div>':''}
      <div class="row"><span class="tag">参考译法</span>${!ef?btn('voice',ic('sound')+' 朗读','soft'):''}</div>
      <p class="ans ${ef?'':'latin'}" lang="${ef?'zh-CN':'en'}">${esc(a)}</p>
      <p class="hint">${esc(x.note)}</p>
      <details class="checks"><summary>逐项核对<small role="status">${points.length} 处要点</small></summary>
        <p>勾出你已译到的意思。同义表达也可以，勾选只供本题自查。</p>
        ${points.map(([en,zh])=>{
          const phrase='<span lang="en">'+esc(en)+'</span>',meaning='<span lang="zh-CN">'+esc(zh)+'</span>'
          return '<label><input type="checkbox"><span>'+(ef?phrase+meaning:meaning+phrase)+'</span></label>'
        }).join('')}
        <p class="plan">${esc(x.source)} · 对照纸书 ${esc(x.page)}</p>
      </details>
    </div>`
  }
  function quiz(focusInput=false){
    const r=s.run,x=current()
    if(!x)return home()
    view='quiz'
    const tr=isSentence(x),write=isWriting(x),ef=englishFirst(x),open=r.revealed
    const right=write&&match(x,r.draft),q=ef?x.en:x.zh,a=ef?x.zh:x.en
    const title=tr?(ef?'英译中':'中译英'):write?'默写英文':'回想词义'
    const label=tr?'U'+x.unit+' · '+x.page+' 自拟练句':'U'+x.unit+' · '+title
    const input=write?'<input maxlength="160" id="response" type="text" aria-label="英文拼写" lang="en" inputmode="text" enterkeyhint="done" placeholder="写下单词或短语" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">':
      tr?'<textarea id="response" maxlength="800" rows="3" aria-label="我的翻译" placeholder="可以先口译，也可以在这里写下译文" autocomplete="off"></textarea>':'<p class="sub">想一想它在科技文献里的意思。</p>'
    const badge=write?(right?'拼写正确':r.draft.trim()?'对照拼写':'这张稍后再练'):'词义与用法'
    const instruction=write?(right?'':'本次会收入薄弱项，稍后再试。'):''
    const feedback=tr?translationFeedback(x,r,ef,a):`${r.draft?'<p class="typed">我的答案　'+esc(r.draft)+'</p>':''}<div class="crop"></div>
      <div class="row"><span class="tag ${write&&!right?'gold':''}">${badge}</span>${!ef?btn('voice',ic('sound')+' 朗读','soft'):''}</div>
      <p class="ans ${ef?'':'latin'}">${esc(a)}</p>
      ${instruction?'<small>'+instruction+'</small>':''}
      <p class="hint">${esc(x.note)}</p>`
    let actions
    if(!open)actions=(write?btn('pass','想不出','soft'):'')+btn('reveal',write?'核对拼写':tr?'看参考译法':'看词义','major')
    else if(write)actions=btn('next',(r.i+1===r.ids.length?'本组小结':'下一张')+ic('arrow'),'major')
    else actions=btn('grade:0',tr?'没译出':'没记住','gold')+btn('grade:1',tr?'不太准':'不太熟','soft')+btn('grade:2',tr?'译对了':'记住了','major')
    paint(`<div class="quizTop"><div class="row"><b>${title}</b><small>${r.i+1} / ${r.ids.length}</small></div>${bar(r.i,r.ids.length)}</div>
      <div class="practice"><div class="row"><span class="tag">${label}</span>${ef?btn('voice',ic('sound')+' 朗读','soft'):''}</div>
      <h2 lang="${ef?'en':'zh-CN'}" class="${ef?'latin':''} ${tr?'sentence':''} ${tr&&open?'translationPrompt':''}">${esc(q)}</h2>
      ${open?feedback:input}${reviewMessage(x,r,open)}<footer class="${tr?'translationActions':''}">${actions}</footer></div>
      <div class="row navbar">${btn('home','稍后继续')}</div>`,true)
    const f=$('#response')
    if(f){
      f.value=r.draft
      if(tr)f.lang=ef?'zh-CN':'en'
      if(focusInput&&write)f.focus({preventScroll:true})
    }
    if(open&&$('footer').getBoundingClientRect().bottom>pane.getBoundingClientRect().bottom)$(tr?'.compare':'.crop').scrollIntoView({block:'start'})
  }
  function reveal(pass=false){
    const x=current(),r=s.run
    if(view!=='quiz'||!x||r.revealed)return
    r.draft=$('#response')?.value??''
    if(isWriting(x)&&!pass&&!r.draft.trim()){
      toast('写下英文，或点「想不出」');$('#response').focus();return
    }
    if(pass)r.draft=''
    beginAttempt(x,r)
    r.revealed=true;save();quiz()
  }
  function grade(value,keyboard){
    const r=s.run,x=current()
    if(view!=='quiz'||!x||!r.revealed)return
    const old=s.marks[x.id],n=Math.min(Number.MAX_SAFE_INTEGER,(old?.n||0)+1)
    if(isWriting(x))value=match(x,r.draft)?2:0
    const now=Date.now(),previous=markFor(x,r.dir),why=reviewReason(x,r)
    // Preserve the self-assessment in r.grades. Only independent success
    // on a new or due item advances the review clock and streak.
    let score
    if(value===2&&why){
      score=why==='early'?previous:{run:0,grade:1,due:now+shortWait}
      r.reviewNotes??={}
      r.reviewNotes[x.id]=why
    }else{
      const run=value===2?Math.min(n,(previous?.run||0)+1):0
      const minutes=value===0?10:value===1?30:run===1?1440:run===2?4320:10080
      score={run,grade:value,due:now+minutes*60000}
      if(why==='early'){
        score.due=Math.min(previous.due,score.due)
        score.grade=Math.min(previous.grade,score.grade)
      }
    }
    noteExposure(x,now)
    delete r.attempt
    if(isSentence(x)){
      const byDir={...tracks(old),[r.dir]:score}
      const other=byDir[r.dir==='zh'?'en':'zh']
      if(other&&score.run>n-other.run)score.run=n-other.run
      s.marks[x.id]={n,...rollup(byDir),directions:Object.keys(byDir),byDir}
    }else s.marks[x.id]={...score,n}
    r.grades.push(value);r.i++;r.draft='';r.revealed=false
    save()
    if(current())quiz(keyboard)
    else done()
  }
  function continuation(){
    const batch=s.run.ids.map(id=>byId[id])
    if(fromList)return chosen()
    if(batch.every(x=>core.includes(x.id)))return compact
    if(batch.every(isWriting))return words.filter(isWriting)
    if(batch.every(x=>x.level==='能认'))return words.filter(x=>!isWriting(x))
    if(batch.every(isSentence))return lines
  }
  function done(){
    view='done'
    const r=s.run,weak=r.ids.filter((id,i)=>r.grades[i]!==2)
    const pool=continuation()
    const more=pool&&pool.some(x=>!markFor(x,r.dir))
    const translation=r.ids.every(id=>isSentence(byId[id]))
    const early=r.ids.filter(id=>r.reviewNotes?.[id]==='early').length
    const aided=r.ids.filter(id=>['revised','recent'].includes(r.reviewNotes?.[id])).length
    const summary=(translation?'本组按'+(r.dir==='en'?'英译中':'中译英')+'自评记录。':'拼写按词表核对，认词和翻译按自评。')+
      (aided?aided+' 张看过译文后答对，10 分钟后再测。':'')+
      (early?early+' 张提前答对，复习时间和原有薄弱标记不变。':'')+
      (weak.length?'没记住的 10 分钟后再练，不太熟的 30 分钟后再练。已有更早安排的按原时间复习。':'')+
      (r.i>weak.length+aided+early?'独立答对的新题和到期题明天或以后复习。':'')
    function result(id,i){
      const why=r.reviewNotes?.[id]
      if(why==='early')return markFor(byId[id],r.dir)?.grade<2?'答对 · 仍需复习':'答对 · 按原计划'
      if(why)return '答对 · 待复测'
      return (isSentence(byId[id])?['没译出','不太准','✓']:['再练','不太熟','✓'])[r.grades[i]]
    }
    paint(`<div class="practice"><p class="kicker">ROUND COMPLETE</p><h2>完成 ${r.i} 张，${weak.length?'再练 '+weak.length+' 张':aided||early?'已记录本次练习':'这一组都答对了'}</h2>
      ${bar(r.i-weak.length,r.i)}
      <p class="plan">${summary}</p>
      <footer>${btn('home','回词本','soft')}${weak.length?btn('retry','重练薄弱项','major'):(more?btn('more','下一组','major'):btn('library','选下一组','major'))}</footer>
      ${more&&weak.length?btn('more','先学下一组'+ic('arrow'),'fill'):''}
      ${translation?btn('reverse','换成'+(r.dir==='en'?'中译英':'英译中')+'练这组'+ic('flip'),'fill'):''}</div>
      <div class="index">${r.ids.map((id,i)=>`<div class="item"><span><b>${esc(byId[id].en)}</b><small>${esc(byId[id].zh)}</small></span><i class="state">${result(id,i)}</i></div>`).join('')}</div>`,true)
  }
  function back(){
    if((view==='quiz'||view==='done')&&fromList){fromList=false;listing()}
    else if(view==='home')closePanel()
    else home()
  }
  function download(){
    const a=document.createElement('a')
    const url=URL.createObjectURL(new Blob([JSON.stringify({book:'yaji-est-1',data:s})],{type:'application/json'}))
    a.href=url;a.download='Yaji-Exam-'+Date.now()+'.json';root.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  let importToken=0
  async function restore(f){
    const token=++importToken, original=raw
    if(!f||view!=='home')return
    const currentRequest=()=>token===importToken&&original===raw&&writable&&view==='home'&&
      !host.dataset.closing&&dialog.open&&safe()
    if(!writable)return toast('本机无法安全写入，请先导出进度')
    try{
      if(f.size>500000)throw Error()
      const text=await f.text()
      if(!currentRequest())return
      const saved=JSON.parse(text)
      if(saved?.version===1&&saved.cards)return toast('常规词书备份请在学习设置中导入')
      if(saved.book!=='yaji-est-1'||!valid(saved.data))throw Error()
      const summary=x=>Object.keys(x.marks).length+' 张已练卡片，'+x.checked.length+' 处教材自查'+
        (x.run&&x.run.i<x.run.ids.length?'，有未完成练习':'')
      if(!confirm('要替换英语期末进度吗？\n本机有 '+summary(s)+'。\n备份有 '+summary(saved.data)+'。\n常规词书的记录不受影响。')||!currentRequest())return
      if(localStorage.getItem(storageKey)!==raw)return endWrite('另一页已更新')
      const next=JSON.stringify(saved.data)
      localStorage.setItem(storageKey,next)
      raw=next;s=saved.data;home();toast('已恢复期末进度')
    }catch{if(currentRequest())toast('请检查期末进度文件与本机存储，原进度保留')}
  }
  function action(key,keyboard,shortcut=false){
    ++importToken
    if(!safe())return
    const [act,arg]=key.split(':')
    switch(act){
      case 'back':return back()
      case 'exit':return closePanel()
      case 'home':return home()
      case 'resume':fromList=false;return quiz()
      case 'theme':s.night=!s.night;save();shell();$('[data-x=theme]').focus({preventScroll:true});return
      case 'voice':return speak()
      case 'pass':return reveal(true)
      case 'reveal':return reveal()
      case 'next':case 'grade':return grade(Number(arg),keyboard)
      case 'write':return start(words.filter(isWriting))
      case 'read':return start(words.filter(x=>!isWriting(x)))
      case 'core':return start(compact)
      case 'weak':return startReview(true)
      case 'due':return startReview()
      case 'retry':return start(s.run.ids.filter((id,i)=>s.run.grades[i]!==2).map(id=>byId[id]),false,s.run.dir)
      case 'reverse':
        if(view!=='done'||!s.run.ids.every(id=>isSentence(byId[id])))return
        s.mode=s.run.dir==='zh'?'en':'zh'
        return start(s.run.ids.map(id=>byId[id]),false)
      case 'revise':
        if(view!=='quiz'||!s.run?.revealed||!isSentence(current()))return
        beginAttempt(current(),s.run,true)
        s.run.revealed=false;save();quiz();$('#response').focus()
        return
      case 'translate':{
        const other=s.mode==='zh'?'en':'zh'
        if(shortcut&&lines.every(cleared)&&lines.some(x=>!markFor(x,other)))s.mode=other
        return chooseDirection()
      }
      case 'more':return start(continuation(),true,s.run.dir)
      case 'beginS':return start(lines)
      case 'range':return start(chosen())
      case 'dir':
        s.mode=arg;save()
        if(view==='list'){
          for(const b of root.querySelectorAll('[data-x^="dir:"]'))b.setAttribute('aria-pressed',String(b.dataset.x===key))
          drawList()
        }else{
          chooseDirection()
          $('[data-x="'+key+'"]').focus({preventScroll:true})
        }
        return
      case 'library':case 'list':case 'first':case 'last':case 'tab':
        if(act!=='tab')scope=act==='first'||act==='last'?act:'all'
        kind=arg||'w';query='';filter='all';scroll=0;return listing()
      case 'item':
        if(kind!=='l')return start([byId[arg]],false)
        if(s.checked.includes(arg))s.checked=s.checked.filter(id=>id!==arg)
        else s.checked.push(arg)
        save();drawList()
        $('[data-x="item:'+arg+'"]')?.focus({preventScroll:true})
        return
      case 'export':return download()
      case 'import':$('input[type=file]').click();return
    }
  }
  dialog.addEventListener('input',e=>{
    if(e.target.id==='lookup'){query=e.target.value;drawList()}
    else if(e.target.id==='response'&&current()&&!s.run.revealed){s.run.draft=e.target.value.slice(0,800);save()}
  })
  dialog.addEventListener('change',e=>{
    if(e.target.matches('.checks input')){
      const points=root.querySelectorAll('.checks input')
      const count=root.querySelectorAll('.checks input:checked').length
      $('.checks summary small').textContent='已核对 '+count+' / '+points.length
      return
    }
    if(e.target.type==='file'){restore(e.target.files[0]);e.target.value='';return}
    if(e.target.id==='unit')scope=e.target.value
    else if(e.target.id==='status')filter=e.target.value
    else return
    drawList()
  })
  dialog.addEventListener('click',e=>{
    e.stopPropagation()
    const b=e.target.closest('[data-x]')
    if(!b||!b.isConnected||host.dataset.closing)return
    if(e.detail){
      const t=performance.now(),p=lastTap
      lastTap={t,x:e.clientX,y:e.clientY}
      if(p&&t-p.t<250&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<(e.pointerType==='mouse'?16:22))return
    }
    action(b.dataset.x,!e.detail,!!b.closest('.lead'))
  })
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.isComposing||e.keyCode===229){if(e.key==='Escape')e.preventDefault();return}
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.key==='Escape'){e.preventDefault();if(e.target.id==='lookup'&&query){e.target.value=query='';drawList();return}return back()}
    if(view!=='quiz'||e.target.closest('button,.checks')||e.target.matches('textarea'))return
    if(e.key==='Enter'||(e.key===' '&&!e.target.matches('input'))){
      e.preventDefault()
      if(!s.run.revealed)reveal()
      else if(isWriting(current()))grade(0,true)
    }else if(s.run.revealed&&!isWriting(current())&&/^[123]$/.test(e.key))grade(Number(e.key)-1,true)
  })
  dialog.addEventListener('cancel',e=>{e.preventDefault();back()})
  const events=new AbortController()
  window.addEventListener('pagehide',stopAudio,{signal:events.signal})
  window.addEventListener('pageshow',safe,{signal:events.signal})
  window.addEventListener('storage',()=>safe(),{signal:events.signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();else safe()},{signal:events.signal})
  dialog.addEventListener('close',()=>events.abort(),{once:true})
  try{window.speechSynthesis?.getVoices()}catch{}
  dialog.showModal()
  home()
}
