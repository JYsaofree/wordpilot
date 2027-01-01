// Optional English exam book. Static content is separate from private answers.
export function openExam({host, theme, exit, storageKey, motion, resume = false, stillOwner = () => true}) {
  const words = [{"id":"w001","unit":1,"en":"scientific literature","zh":"科技文献","level":"会写","variants":["scientific and technical literature"],"note":"literature 在这里是不可数的集合概念。三篇论文可说 three articles。"},
    {"id":"w002","unit":1,"en":"scholarly publication","zh":"学术出版物","level":"会写","variants":["academic publication","scholarly publications","academic publications"],"note":"publication 可数，如 two scholarly publications。"},
    {"id":"w003","unit":1,"en":"empirical","zh":"实证的","level":"会写","variants":[],"note":"依据观察或实验，如 empirical evidence（实证证据）。experimental 更强调实验。"},
    {"id":"w004","unit":1,"en":"theoretical","zh":"理论的","level":"会写","variants":[],"note":"从理论出发推导或解释，如 a theoretical model（理论模型）。"},
    {"id":"w005","unit":1,"en":"primary literature","zh":"一次文献","level":"会写","variants":["primary sources"],"note":"看是否首次报告原创研究，如研究团队发表的实验论文。本组练句也用 primary sources。"},
    {"id":"w006","unit":1,"en":"secondary literature","zh":"二次文献","level":"会写","variants":["secondary sources"],"note":"本组分类中，综述综合、评价多项已有研究。练句也用 secondary sources。"},
    {"id":"w007","unit":1,"en":"tertiary literature","zh":"三次文献","level":"会写","variants":["tertiary sources"],"note":"整理已有知识以便快速查阅，如百科全书条目。练句也用 tertiary sources。"},
    {"id":"w008","unit":1,"en":"comprise","zh":"包含","level":"能认","variants":[],"note":"A comprises B and C 表示 A 包括 B 和 C，整体在前。"},
    {"id":"w009","unit":1,"en":"synthesize","zh":"综合","level":"能认","variants":["synthesise"],"note":"synthesize findings from several studies 表示综合多项研究的发现。"},
    {"id":"w010","unit":1,"en":"dissemination","zh":"传播","level":"能认","variants":[],"note":"dissemination of findings 指研究成果的传播，动词为 disseminate。"},
    {"id":"w011","unit":1,"en":"processing depth","zh":"加工深度","level":"能认","variants":["depth of processing"],"note":"看作者怎样处理已有信息。判断文献形式则看 form。"},
    {"id":"w012","unit":1,"en":"formality","zh":"正式性","level":"会写","variants":[],"note":"把 got the data 换成 obtained the data，语体更正式。"},
    {"id":"w013","unit":1,"en":"conciseness","zh":"简洁性","level":"会写","variants":["concision"],"note":"用 because 替换 due to the fact that，意思相同，字数更少。"},
    {"id":"w014","unit":1,"en":"directness","zh":"直接性","level":"会写","variants":[],"note":"直接说清主要发现，仍可用 may 表示不确定。"},
    {"id":"w015","unit":1,"en":"objectivity","zh":"客观性","level":"会写","variants":[],"note":"让证据决定结论的范围，避免用个人好恶评价结果。"},
    {"id":"w016","unit":1,"en":"nominalization","zh":"名词化","level":"会写","variants":["nominalisation"],"note":"evaluate the device 可改成名词短语 evaluation of the device。"},
    {"id":"w017","unit":1,"en":"hedging","zh":"谨慎限定（学术写作中弱化断言的做法）","level":"会写","variants":[],"note":"用 may 限定可能性，用 tend to 表示倾向。hedging 指这种谨慎表达的做法。"},
    {"id":"w018","unit":1,"en":"passive voice","zh":"被动语态","level":"会写","variants":["the passive voice"],"note":"The results were recorded 意为“结果被记录了”，被动语态通常用 be 加过去分词。"},
    {"id":"w019","unit":1,"en":"imperative sentence","zh":"祈使句","level":"会写","variants":["an imperative sentence","imperative sentences","imperative","imperatives"],"note":"“Record the time.” 用动词原形开头，发出操作指令。"},
    {"id":"w020","unit":1,"en":"conversion","zh":"词性转换","level":"能认","variants":[],"note":"从 test the device 到 a test，词形不变，动词变成名词。"},
    {"id":"w021","unit":1,"en":"clause","zh":"从句","level":"能认","variants":[],"note":"在 “We found that A was faster.” 中，that 引导宾语从句。"},
    {"id":"w022","unit":1,"en":"gerund","zh":"动名词","level":"能认","variants":[],"note":"在 “Reducing noise improves accuracy.” 中，Reducing noise 整体作主语。"},
    {"id":"w023","unit":1,"en":"infinitive","zh":"不定式","level":"能认","variants":[],"note":"aim to compare 中的 to compare 是不定式，to 后用动词原形。"},
    {"id":"w024","unit":1,"en":"suffix","zh":"后缀","level":"能认","variants":[],"note":"improve 加后缀 -ment 得到名词 improvement。"},
    {"id":"w025","unit":1,"en":"syntax","zh":"句法","level":"能认","variants":[],"note":"看词语如何组成句子，例如长主语在哪里结束。"},
    {"id":"w026","unit":1,"en":"tense","zh":"时态","level":"能认","variants":[],"note":"Table 1 shows … 描述表格所示内容。We tested … 叙述已经完成的测试。"},
    {"id":"w027","unit":1,"en":"subjunctive mood","zh":"虚拟语气","level":"能认","variants":["the subjunctive mood"],"note":"If the sample were larger 表示假设，单数主语也可用 were。"},
    {"id":"w028","unit":2,"en":"journal","zh":"期刊","level":"会写","variants":["journals","scientific journal","academic journal"],"note":"journal 在这里指学术期刊，periodical 泛指定期刊物。issue 指一期，article 指一篇。"},
    {"id":"w029","unit":2,"en":"journal article","zh":"期刊文章","level":"会写","variants":["journal articles","article in a journal","journal paper","journal papers","a journal article"],"note":"一篇文章可说 a journal article，刊登在期刊上用 in a journal。"},
    {"id":"w030","unit":2,"en":"review article","zh":"综述论文","level":"会写","variants":["review articles","review paper","review papers","a review article","a review paper"],"note":"综合已有研究的综述也可刊在期刊上。book review 则是书评。"},
    {"id":"w031","unit":2,"en":"impact factor","zh":"影响因子","level":"会写","variants":["journal impact factor","impact factors","journal impact factors"],"note":"衡量期刊层面的引用情况。仅凭期刊影响因子，无法判断单篇论文的质量。"},
    {"id":"w032","unit":2,"en":"serial","zh":"连续出版物","level":"能认","variants":["serial publication"],"note":"连续分期出版的刊物，期刊是其中一类。"},
    {"id":"w033","unit":2,"en":"peer review","zh":"同行评审","level":"能认","variants":[],"note":"同领域的专家评阅稿件。修饰期刊可用 peer-reviewed。"},
    {"id":"w034","unit":2,"en":"citation index","zh":"引文索引","level":"能认","variants":[],"note":"从一篇文献查找引用它的后续文章。A was cited by B 表示 B 引用了 A。"},
    {"id":"w035","unit":2,"en":"immediacy index","zh":"即年指标","level":"能认","variants":[],"note":"看某期刊当年发表的文章，在同一年平均每篇被引用了多少次。"},
    {"id":"w036","unit":2,"en":"cited half-life","zh":"被引半衰期","level":"能认","variants":[],"note":"对某期刊在统计年收到的每次引用，记下被引文献的年龄（年）。这些年龄的中位数就是被引半衰期。"},
    {"id":"w037","unit":2,"en":"DOI","zh":"数字对象标识符","level":"能认","variants":["digital object identifier"],"note":"全称 Digital Object Identifier，可用于标识单篇论文。"},
    {"id":"w038","unit":2,"en":"ISSN","zh":"国际标准连续出版物号","level":"能认","variants":["international standard serial number"],"note":"全称 International Standard Serial Number，用于识别连续出版物。"},
    {"id":"w039","unit":3,"en":"monograph","zh":"专著","level":"会写","variants":["monographs","a monograph"],"note":"词尾是 -graph。专著聚焦一个专题，可以合著。"},
    {"id":"w040","unit":3,"en":"scholarly monograph","zh":"学术专著","level":"会写","variants":["academic monograph","academic monographs","scholarly monographs","a scholarly monograph","an academic monograph"],"note":"侧重围绕一个专门问题展开系统、深入的学术论证。"},
    {"id":"w041","unit":3,"en":"creativity","zh":"创造性","level":"会写","variants":[],"note":"从 creative 变成名词，去掉词尾 e 再加 -ity。"},
    {"id":"w042","unit":3,"en":"in depth","zh":"深入地","level":"能认","variants":[],"note":"表示“深入研究”可写 study in depth，修饰名词写 an in-depth study。"},
    {"id":"w043","unit":3,"en":"edition","zh":"版本","level":"能认","variants":[],"note":"the second edition 是第二版，别与期刊的第二期混淆。"},
    {"id":"w044","unit":3,"en":"co-author","zh":"合著者","level":"能认","variants":["coauthor"],"note":"共同撰写同一部作品的人。也可连写为 coauthor。"},
    {"id":"w045","unit":3,"en":"authority","zh":"权威性","level":"能认","variants":[],"note":"这里指著作的权威性。an authority on X 还可指 X 领域的权威人士。"},
    {"id":"w046","unit":4,"en":"conference documents","zh":"会议文献","level":"会写","variants":["conference document","conference literature"],"note":"会议文献是总称，包括征稿通知、会议论文和论文集等。"},
    {"id":"w047","unit":4,"en":"conference paper","zh":"会议论文","level":"会写","variants":["conference papers","a conference paper"],"note":"一篇在会上交流的论文。收入论文集可说 in the proceedings。"},
    {"id":"w048","unit":4,"en":"conference proceedings","zh":"会议论文集","level":"会写","variants":["proceedings","proceedings of a conference"],"note":"proceedings 保留词尾 s。论文集可能只收部分论文或摘要。"},
    {"id":"w049","unit":4,"en":"call for papers","zh":"征稿通知","level":"会写","variants":["a call for papers","calls for papers"],"note":"会前邀请投稿，papers 保留复数。多份通知可写 calls for papers，单份常缩写为 CFP。"},
    {"id":"w050","unit":4,"en":"symposium","zh":"专题研讨会","level":"能认","variants":[],"note":"多位专家围绕相关主题作简短报告。"},
    {"id":"w051","unit":4,"en":"panel","zh":"小组讨论","level":"能认","variants":["panel discussion"],"note":"panel 可指参加讨论的一组嘉宾，也可指讨论场次。panel discussion 常由主持人引导。"},
    {"id":"w052","unit":4,"en":"workshop","zh":"工作坊","level":"能认","variants":[],"note":"工作坊强调参与和实操，例如分组练习一种研究技能。"},
    {"id":"w053","unit":4,"en":"present a paper","zh":"报告论文","level":"能认","variants":["give a paper","deliver a paper"],"note":"present 是动词，present a paper at a conference 指在会上报告论文。"},
    {"id":"w054","unit":5,"en":"graduation paper","zh":"毕业论文","level":"会写","variants":["graduation papers","graduation thesis","a graduation paper"],"note":"本组用 graduation papers 作类名。提交一篇可写 submit a graduation paper。"},
    {"id":"w055","unit":5,"en":"master’s thesis","zh":"硕士论文","level":"会写","variants":["master's thesis","master's dissertation","a master's thesis","a master's dissertation"],"note":"本组用 master’s thesis。master’s 写所有格，thesis 的复数是 theses。英式用法也有 master’s dissertation。"},
    {"id":"w056","unit":5,"en":"doctoral dissertation","zh":"博士论文","level":"会写","variants":["PhD dissertation","Ph.D. dissertation","doctoral thesis","PhD thesis","Ph.D. thesis","doctoral dissertations","doctoral theses","PhD dissertations","PhD theses","a doctoral dissertation","a doctoral thesis"],"note":"本书用 doctoral dissertation，注意双写 s。其他地区也用 doctoral thesis。"},
    {"id":"w057","unit":5,"en":"degree","zh":"学位","level":"会写","variants":["degrees","academic degree","academic degrees","a degree"],"note":"earn a degree 表示取得学位，submit a thesis 指提交学位论文。"},
    {"id":"w058","unit":5,"en":"supervisor","zh":"导师","level":"能认","variants":["thesis supervisor","academic supervisor","advisor","adviser"],"note":"thesis supervisor 指指导学位论文的老师。"},
    {"id":"w059","unit":5,"en":"oral defence","zh":"口头答辩","level":"能认","variants":["oral defense"],"note":"论文答辩用 oral defence，美式拼写为 oral defense。"},
    {"id":"w060","unit":5,"en":"theses","zh":"学位论文（复数）","level":"能认","variants":[],"note":"thesis 变复数时把 -is 改成 -es，同样有 hypothesis → hypotheses。"},
    {"id":"w061","unit":5,"en":"submit","zh":"提交","level":"能认","variants":[],"note":"submit A to B 表示向 B 提交 A。过去式 submitted 双写 t。"},
    {"id":"w062","unit":5,"en":"meet the requirements","zh":"满足要求","level":"能认","variants":["meet requirements","satisfy the requirements","satisfy requirements"],"note":"meet the requirements for graduation 表示满足毕业要求。"},
    {"id":"w063","unit":6,"en":"technical report","zh":"技术报告","level":"会写","variants":["technical reports","a technical report"],"note":"用形容词 technical 修饰 report，常记录项目过程、进展或结果。"},
    {"id":"w064","unit":6,"en":"process","zh":"过程","level":"会写","variants":["processes"],"note":"testing process 指测试过程，强调经历了哪些步骤。testing progress 则指测试进展。"},
    {"id":"w065","unit":6,"en":"progress","zh":"进展","level":"会写","variants":[],"note":"make progress 表示取得进展。progress 通常不可数。过程写 process，进展写 progress。"},
    {"id":"w066","unit":6,"en":"progress report","zh":"进展报告","level":"会写","variants":["progress reports","a progress report"],"note":"记录项目做到哪一步，结题时提交的则是 final report。"},
    {"id":"w067","unit":6,"en":"confidential","zh":"保密的","level":"能认","variants":[],"note":"a confidential report 指一份保密报告，注意原文是否有范围限制。"},
    {"id":"w068","unit":6,"en":"serial number","zh":"序列号","level":"能认","variants":[],"note":"报告可独立成篇，同时有连续编号。"},
    {"id":"w069","unit":6,"en":"final report","zh":"最终报告","level":"能认","variants":[],"note":"项目结束时提交。中途汇报进展用 progress report。"},
    {"id":"w070","unit":6,"en":"sponsor","zh":"资助方","level":"能认","variants":[],"note":"the project sponsor 指资助或支持这一项目的机构或个人。"},
    {"id":"w071","unit":7,"en":"science news","zh":"科技新闻","level":"会写","variants":["science and technology news","scientific news"],"note":"news 虽以 s 结尾，通常不可数。The news is … 用单数谓语，一则用 a science news story。"},
    {"id":"w072","unit":7,"en":"a science news story","zh":"一则科技新闻","level":"会写","variants":["a piece of science news","a science news item","a science news report","one science news story","one piece of science news","one science news item","a news story about science"],"note":"用 story 来计数。两则可说 two science news stories。"},
    {"id":"w073","unit":7,"en":"scientific evidence","zh":"科学证据","level":"会写","variants":[],"note":"evidence 通常不可数。一条证据用 a piece of evidence。"},
    {"id":"w074","unit":7,"en":"headline","zh":"新闻标题","level":"能认","variants":[],"note":"标在新闻最上方的标题，下方开篇概括要点的是 lead。"},
    {"id":"w075","unit":7,"en":"lead","zh":"导语","level":"能认","variants":["lede"],"note":"在新闻中指开头点明关键信息的部分，也拼作 lede。"},
    {"id":"w076","unit":7,"en":"general public","zh":"公众","level":"能认","variants":["the general public"],"note":"面向普通读者可说 for the general public，注意定冠词。"},
    {"id":"w077","unit":7,"en":"jargon","zh":"专业行话","level":"能认","variants":[],"note":"指业内人士使用的术语，面向公众时可换成 plain language。"},
    {"id":"w078","unit":8,"en":"patent","zh":"专利","level":"会写","variants":["patents","a patent"],"note":"apply for a patent 是申请专利，是否获批要看 grant。"},
    {"id":"w079","unit":8,"en":"invention","zh":"发明（名词）","level":"会写","variants":["inventions","an invention"],"note":"发明本身用 invention，发明人用 inventor。"},
    {"id":"w080","unit":8,"en":"patent application","zh":"专利申请","level":"会写","variants":["application for a patent","patent applications","a patent application","an application for a patent"],"note":"file a patent application 指提交专利申请。be granted a patent 才表示获授专利。"},
    {"id":"w081","unit":8,"en":"claim","zh":"权利要求","level":"会写","variants":["claims","patent claim","patent claims","a claim","a patent claim"],"note":"在专利文献中，claims 用来界定请求保护的范围。"},
    {"id":"w082","unit":8,"en":"exclusive right","zh":"排他性权利","level":"能认","variants":[],"note":"也可译为“专有权”，读定义时留意地域和期限。"},
    {"id":"w083","unit":8,"en":"applicant","zh":"申请人","level":"能认","variants":[],"note":"applicant 看谁提出申请，inventor 看谁作出发明。"},
    {"id":"w084","unit":8,"en":"inventor","zh":"发明人","level":"能认","variants":[],"note":"invent 加 -or 表示发明人，发明人和申请人可能不同。"},
    {"id":"w085","unit":8,"en":"be granted a patent","zh":"获授专利","level":"能认","variants":["be awarded a patent","obtain a patent","receive a patent"],"note":"主语是获授者。grant 在这里是动词“授予”。"},
    {"id":"w086","unit":9,"en":"product specifications","zh":"产品规格说明","level":"会写","variants":["product specification"],"note":"常用复数列出某型号的参数。specification 的词尾是 -fication。"},
    {"id":"w087","unit":9,"en":"dimensions","zh":"尺寸（长、宽、高等，复数）","level":"会写","variants":[],"note":"规格表里的长、宽、高合称 dimensions。单指某一个维度用 dimension。"},
    {"id":"w088","unit":9,"en":"capacity","zh":"容量","level":"会写","variants":[],"note":"battery capacity 指电池容量，battery life 则可指续航时间。"},
    {"id":"w089","unit":9,"en":"rated power","zh":"额定功率","level":"能认","variants":[],"note":"看功率单位 W。rated 是“额定的”，maximum 是“最大的”。"},
    {"id":"w090","unit":9,"en":"operating temperature","zh":"工作温度","level":"能认","variants":[],"note":"设备工作时的温度条件，区别于 storage temperature（储存温度）。"},
    {"id":"w091","unit":9,"en":"up to","zh":"至多","level":"能认","variants":["at most"],"note":"up to ten hours 表示最长十小时，实际时长可能更短。"},
    {"id":"w092","unit":9,"en":"at least","zh":"至少","level":"能认","variants":["no less than"],"note":"at least ten hours 表示不少于十小时，给出的是下限。"},
    {"id":"w093","unit":10,"en":"government publication","zh":"政府出版物","level":"会写","variants":["government publications","a government publication"],"note":"先看正式发布者。government 要保留 govern 末尾的 n。"},
    {"id":"w094","unit":10,"en":"government agency","zh":"政府机构","level":"会写","variants":["government agencies","government body","government bodies","government department","a government agency","a government body"],"note":"published by a government agency 中，by 后是发布机构。"},
    {"id":"w095","unit":10,"en":"issue","zh":"发布（报告，动词）","level":"会写","variants":["publish","release","to issue","to publish","to release"],"note":"在 issue a report 中作动词“发布”。在期刊信息中作名词“期”。"},
    {"id":"w096","unit":10,"en":"statistical yearbook","zh":"统计年鉴","level":"能认","variants":[],"note":"yearbook 写成一个词，statistical 表示“统计的”。"},
    {"id":"w097","unit":10,"en":"official bulletin","zh":"官方公报","level":"能认","variants":[],"note":"bulletin 是公告或公报，注意中间的双写 l。"},
    {"id":"w098","unit":10,"en":"figures","zh":"统计数据","level":"能认","variants":["statistics","statistical data"],"note":"figures for each region 指各地区的数据。Figure 1 则是图 1。"},
    {"id":"w099","unit":11,"en":"standard","zh":"标准","level":"会写","variants":["standards"],"note":"某型号的参数看规格表，多方通用的要求或测试方法看标准。"},
    {"id":"w100","unit":11,"en":"standardization","zh":"标准化","level":"会写","variants":["standardisation"],"note":"从 standard 到 standardize，再到 standardization，英式也可用 -isation。"},
    {"id":"w101","unit":11,"en":"requirement","zh":"要求","level":"会写","variants":["requirements","a requirement"],"note":"meet a requirement 指满足一项要求，区分要求与建议。"},
    {"id":"w102","unit":11,"en":"guideline","zh":"指南","level":"能认","variants":["guidelines"],"note":"给出如何做的指导。判断是否强制还要看条文措辞。"},
    {"id":"w103","unit":11,"en":"test method","zh":"测试方法","level":"能认","variants":["testing method"],"note":"a test method for measuring power 表示测量功率的测试方法。"},
    {"id":"w104","unit":11,"en":"comply with","zh":"符合","level":"能认","variants":["conform to"],"note":"comply with a standard 表示符合某项标准，介词用 with。"},
    {"id":"w105","unit":11,"en":"consistency","zh":"一致性","level":"能认","variants":[],"note":"统一测试方法有助于保持结果的一致性，形容词为 consistent。"},
    {"id":"w106","unit":12,"en":"title","zh":"标题（论文）","level":"会写","variants":["titles","paper title","article title","a title"],"note":"论文标题便于读者判断主题和检索，新闻标题常用 headline。"},
    {"id":"w107","unit":12,"en":"author affiliation","zh":"作者所属机构","level":"会写","variants":["author affiliations","author's affiliation","author’s affiliation","authors' affiliations","affiliation","affiliations","institutional affiliation"],"note":"看作者姓名上标对应哪所学校或哪个机构，注意 affiliation 双写 f。"},
    {"id":"w108","unit":12,"en":"first author","zh":"第一作者","level":"会写","variants":["the first author"],"note":"先看署名顺序，排在第一位的作者也可能兼任通讯作者。"},
    {"id":"w109","unit":12,"en":"corresponding author","zh":"通讯作者","level":"会写","variants":["the corresponding author"],"note":"负责论文相关联系。星号的具体含义要查脚注。"},
    {"id":"w110","unit":12,"en":"descriptive","zh":"描述性的","level":"能认","variants":[],"note":"descriptive title 点明研究主题，通常不直接给出结论。"},
    {"id":"w111","unit":12,"en":"declarative","zh":"陈述性的","level":"能认","variants":[],"note":"declarative title 直接陈述主要发现，如“甲组记住了更多词”。"},
    {"id":"w112","unit":12,"en":"interrogative","zh":"疑问的","level":"能认","variants":[],"note":"interrogative title 以问题作标题，找 Does 或 How 等问句线索。"},
    {"id":"w113","unit":12,"en":"compound","zh":"复合的","level":"能认","variants":[],"note":"compound title 常由主标题与副标题组成，注意冒号或破折号。"},
    {"id":"w114","unit":13,"en":"abstract","zh":"摘要（论文开头的部分）","level":"会写","variants":["abstracts","an abstract"],"note":"论文摘要可按背景、问题、方法、结果、结论核对。summary 泛指概括或总结。"},
    {"id":"w115","unit":13,"en":"background","zh":"背景","level":"会写","variants":["research background","background of the study"],"note":"交代研究背景，如学习者为什么需要长期记住单词。"},
    {"id":"w116","unit":13,"en":"problem","zh":"问题（研究要解决的难题）","level":"会写","variants":["research problem","problems","research problems","a problem"],"note":"摘要中交代要解决的问题。research question 多指据此提出的具体研究问题。"},
    {"id":"w117","unit":13,"en":"method","zh":"方法（单数）","level":"会写","variants":["a method"],"note":"表示一种方法时用单数 method，方法章节名用 Methods。"},
    {"id":"w118","unit":13,"en":"result","zh":"结果（单数）","level":"会写","variants":["a result"],"note":"a result 是一项结果，结果章节名用 Results。"},
    {"id":"w119","unit":13,"en":"conclusion","zh":"结论","level":"会写","variants":["conclusions","a conclusion"],"note":"从发现中得出判断。具体测到了什么属于 result。"},
    {"id":"w120","unit":13,"en":"informative abstract","zh":"报道性摘要","level":"会写","variants":["informative abstracts","an informative abstract"],"note":"报道具体发现或结论。读摘要时找作者得出了什么结果。"},
    {"id":"w121","unit":13,"en":"indicative abstract","zh":"指示性摘要","level":"会写","variants":["descriptive abstract","indicative abstracts","descriptive abstracts","an indicative abstract","a descriptive abstract"],"note":"指明内容和范围，通常不详述结果。也称 descriptive abstract。"},
    {"id":"w122","unit":13,"en":"structured abstract","zh":"结构式摘要","level":"会写","variants":["structured abstracts","a structured abstract"],"note":"看是否用小标题分开各要素。结构式摘要也可报告具体结果。"},
    {"id":"w123","unit":13,"en":"graphical abstract","zh":"图形摘要","level":"会写","variants":["graphical abstracts","a graphical abstract"],"note":"用图形概括研究要点，判断依据是呈现方式。"},
    {"id":"w124","unit":13,"en":"descriptive abstract","zh":"描述性摘要","level":"能认","variants":["indicative abstract"],"note":"也称 indicative abstract，重在提示主题与范围。"},
    {"id":"w125","unit":13,"en":"subheading","zh":"小标题","level":"能认","variants":[],"note":"用来划分各部分的小标题，如结构式摘要中的 Methods。"},
    {"id":"w126","unit":13,"en":"self-contained","zh":"独立完整的","level":"能认","variants":[],"note":"a self-contained abstract 指读者不查正文也能读懂的摘要。"},
    {"id":"w127","unit":13,"en":"scope","zh":"范围","level":"能认","variants":[],"note":"the scope of the study 指研究涉及哪些对象或问题。"},
    {"id":"w128","unit":13,"en":"concise","zh":"简明的","level":"能认","variants":[],"note":"形容摘要简明可用 a concise abstract，对应名词是 conciseness。"},
    {"id":"w129","unit":13,"en":"be correlated with","zh":"与……相关","level":"能认","variants":[],"note":"A is correlated with B 只说明相关，不能直接译成“A 导致 B”。"},
    {"id":"w130","unit":14,"en":"introduction","zh":"引言","level":"会写","variants":["the introduction","introduction section"],"note":"按四步梳理引言，先确立研究领域、回顾已有研究，再指出空白、说明本文如何回应。"},
    {"id":"w131","unit":14,"en":"research gap","zh":"研究空白","level":"会写","variants":["gap in the research","gap in research","a research gap","research gaps","gaps in research","gaps in the research","gap in the literature","a gap in the literature","gaps in the literature"],"note":"little is known about 提示“所知甚少”，常用来指出空白。"},
    {"id":"w132","unit":14,"en":"previous research","zh":"先前研究","level":"会写","variants":["prior research","previous studies","prior studies","earlier research","earlier studies"],"note":"previous research 指前人研究，the present study 指本项研究。"},
    {"id":"w133","unit":14,"en":"hypothesis","zh":"假设（有待研究检验）","level":"会写","variants":["hypotheses","a hypothesis","research hypothesis","research hypotheses"],"note":"单数 hypothesis，复数 hypotheses。test a hypothesis 指检验假设。"},
    {"id":"w134","unit":14,"en":"aim to","zh":"旨在（动词短语原形，后接动词原形）","level":"会写","variants":["seek to","intend to","be intended to","be designed to"],"note":"aim to 后接动词原形，如 aim to compare two groups。一般现在时中，this study 后用 aims to。"},
    {"id":"w135","unit":14,"en":"rationale","zh":"研究理由","level":"能认","variants":["research rationale","rationale for the study","rationale for the research"],"note":"the rationale for the study 说明为什么要做这项研究。"},
    {"id":"w136","unit":14,"en":"significance","zh":"重要性","level":"能认","variants":["importance"],"note":"引言里常指研究的重要性。statistical significance 则是统计显著性。"},
    {"id":"w137","unit":14,"en":"niche","zh":"研究切入点","level":"能认","variants":["research niche"],"note":"establish a niche 表示指出尚待解决的问题，为本文找到切入点。"},
    {"id":"w138","unit":14,"en":"research territory","zh":"研究领域","level":"能认","variants":["research area","field of research","research field","area of research"],"note":"establish a research territory 指引言开头确立研究领域。"},
    {"id":"w139","unit":14,"en":"fill the gap","zh":"填补空白","level":"能认","variants":["fill a gap","fill the research gap","bridge the gap"],"note":"引言先指出还有什么未知，再说明本研究如何填补这一空白。"},
    {"id":"w140","unit":14,"en":"drawback","zh":"缺点","level":"能认","variants":[],"note":"a drawback of this method 表示这种方法的一个缺点。"},
    {"id":"w141","unit":15,"en":"methods","zh":"方法章节（标题用复数）","level":"会写","variants":["methods section","the methods section"],"note":"本组章节名用复数 Methods。正文里说“方法部分”可用 the methods section。"},
    {"id":"w142","unit":15,"en":"materials","zh":"材料","level":"会写","variants":["material"],"note":"背词实验中的单词表是材料，记录用的计时器属于工具。"},
    {"id":"w143","unit":15,"en":"instruments","zh":"仪器","level":"会写","variants":["instrument"],"note":"计时器是测量工具。方法章节常交代用了什么仪器。"},
    {"id":"w144","unit":15,"en":"participants","zh":"参与者","level":"会写","variants":["participant"],"note":"指参与研究的人。分组实验中，两组学习者都是 participants。"},
    {"id":"w145","unit":15,"en":"procedure","zh":"步骤（实验操作）","level":"会写","variants":["procedures","steps","step"],"note":"the experimental procedure 说明实验操作先后如何安排。"},
    {"id":"w146","unit":15,"en":"data collection","zh":"数据收集","level":"会写","variants":["collection of data","the collection of data"],"note":"登记每个人得了几分属于收集数据，求平均分属于分析数据。"},
    {"id":"w147","unit":15,"en":"data analysis","zh":"数据分析","level":"会写","variants":["analysis of data","the analysis of data"],"note":"比较两组均值属于分析。analysis 的复数是 analyses。"},
    {"id":"w148","unit":15,"en":"informed consent","zh":"知情同意","level":"能认","variants":[],"note":"obtain informed consent from participants 表示取得参与者的知情同意。"},
    {"id":"w149","unit":15,"en":"ethical approval","zh":"伦理审批","level":"能认","variants":["ethics approval"],"note":"看哪个机构批准研究。参与者本人同意参加用 informed consent。"},
    {"id":"w150","unit":15,"en":"assess","zh":"评估","level":"能认","variants":["evaluate"],"note":"assess the reliability of a test 表示评估一项测试的可靠性。"},
    {"id":"w151","unit":15,"en":"validate","zh":"验证","level":"能认","variants":[],"note":"validate a method 指验证方法是否适用于预定目的。"},
    {"id":"w152","unit":15,"en":"carry out","zh":"开展","level":"能认","variants":["conduct"],"note":"carry out an experiment 指开展实验，过去式为 carried out。"},
    {"id":"w153","unit":16,"en":"results","zh":"结果章节（标题用复数）","level":"会写","variants":["results section","the results section"],"note":"本组章节名用复数 Results。先看实验条件，再核对数据和主要发现。"},
    {"id":"w154","unit":16,"en":"main findings","zh":"主要发现","level":"会写","variants":["key findings","principal findings","major findings","main finding","key finding","principal finding","major finding","main results","main result","key results","key result"],"note":"甲组平均回忆出 21 个词，乙组 17 个。可概括为甲组平均多回忆出 4 个词。"},
    {"id":"w155","unit":16,"en":"figure","zh":"图（论文插图，写全称）","level":"会写","variants":["figures","a figure"],"note":"论文中的 Figure 1 指图 1。统计年鉴中的 figures 可指数据。"},
    {"id":"w156","unit":16,"en":"table","zh":"表（论文表格的编号用语）","level":"会写","variants":["tables","a table"],"note":"Table 1 指表 1。图和表各自编号，第一张表和第一幅图都可用 1。"},
    {"id":"w157","unit":16,"en":"significantly","zh":"显著地（统计检验中）","level":"会写","variants":[],"note":"significantly higher 意为“显著更高”。仅凭均值差无法断定统计显著。"},
    {"id":"w158","unit":16,"en":"figure legend","zh":"图注","level":"能认","variants":["figure caption"],"note":"figure legend 或 figure caption 说明图中内容。本组示例把图注放在图下、表题放在表上。"},
    {"id":"w159","unit":16,"en":"pie chart","zh":"饼图","level":"能认","variants":["pie graph"],"note":"用扇区大小表示各部分占总体的比例。"},
    {"id":"w160","unit":16,"en":"flow chart","zh":"流程图","level":"能认","variants":["flowchart"],"note":"展示步骤及先后关系，也可连写为 flowchart。"},
    {"id":"w161","unit":16,"en":"increase from … to …","zh":"由……增加到……","level":"能认","variants":["increase from ... to ...","increase from...to...","increase from…to…","increase from A to B","increase from X to Y","increase from …… to ……","increase from……to……"],"note":"increase from 40% to 50% 中，from 后是起点，to 后是终点。"},
    {"id":"w162","unit":16,"en":"increase by","zh":"增加了……","level":"能认","variants":[],"note":"从 40% 升至 50% 是 increase by 10 percentage points。相对增幅为 (50 − 40) ÷ 40 = 25%。"},
    {"id":"w163","unit":17,"en":"discussion","zh":"讨论（论文章节）","level":"会写","variants":["discussion section","the discussion section","the discussion"],"note":"讨论部分解释发现、比较已有研究，还可交代局限。"},
    {"id":"w164","unit":17,"en":"interpretation","zh":"解释（对结果含义的解读，名词）","level":"会写","variants":["interpretations","an interpretation"],"note":"interpretation of the results 侧重解读结果的含义。explanation 常用于说明出现这种结果的原因。"},
    {"id":"w165","unit":17,"en":"limitation","zh":"局限","level":"会写","variants":["limitations","a limitation","study limitations","limitations of the study"],"note":"只测了一周后的成绩，无法判断一个月后的表现，这就是研究局限。"},
    {"id":"w166","unit":17,"en":"implication","zh":"含义或启示","level":"会写","variants":["implications","an implication"],"note":"implications for teaching 指研究对教学实践有何启示。"},
    {"id":"w167","unit":17,"en":"be consistent with","zh":"与……一致","level":"能认","variants":[],"note":"be consistent with earlier findings 表示与以往发现相符。"},
    {"id":"w168","unit":17,"en":"be attributed to","zh":"被归因于","level":"能认","variants":[],"note":"A may be attributed to B 表示 A 可能归因于 B，别漏掉“可能”。"},
    {"id":"w169","unit":17,"en":"account for","zh":"解释原因","level":"能认","variants":[],"note":"account for the difference 指解释差异，account for 30% 指占 30%。"},
    {"id":"w170","unit":17,"en":"discrepancy","zh":"差异","level":"能认","variants":["difference","discrepancies","differences"],"note":"a discrepancy between A and B 指两者之间不一致的地方。"},
    {"id":"w171","unit":17,"en":"possible explanation","zh":"可能的解释","level":"能认","variants":["a possible explanation","one possible explanation"],"note":"one possible explanation is that 后接一种推测，保留不确定语气。"},
    {"id":"w172","unit":18,"en":"draw a conclusion","zh":"得出结论","level":"会写","variants":["reach a conclusion","come to a conclusion","draw conclusions","draw the conclusion","reach conclusions","come to conclusions","reach the conclusion","come to the conclusion","arrive at a conclusion","arrive at the conclusion","arrive at conclusions","conclude"],"note":"draw a conclusion from the data 表示根据数据得出结论。"},
    {"id":"w173","unit":18,"en":"contribution","zh":"贡献","level":"会写","variants":["contributions","a contribution"],"note":"make a contribution to the field 指对该领域作出贡献。"},
    {"id":"w174","unit":18,"en":"future research","zh":"未来研究","level":"会写","variants":["future studies"],"note":"写研究展望时常用，research 在这里通常不用复数。"},
    {"id":"w175","unit":18,"en":"recommendation","zh":"建议","level":"会写","variants":["recommendations","suggestion","suggestions","a recommendation","a suggestion"],"note":"make a recommendation 表示提出建议。注意单写 c、双写 m。"},
    {"id":"w176","unit":18,"en":"generalize","zh":"推广结论","level":"能认","variants":["generalise","generalize the findings","generalise the findings","generalize the results","generalise the results","generalize the conclusions","generalise the conclusions"],"note":"generalize the findings to other groups 指把发现推广到其他群体。"},
    {"id":"w177","unit":18,"en":"summarize","zh":"概括","level":"能认","variants":["summarise"],"note":"summarize the main findings 指概括主要发现，保留原意和限制条件。"},
    {"id":"w178","unit":18,"en":"further research","zh":"进一步的研究","level":"能认","variants":["further studies"],"note":"further research 强调继续深入研究，future research 侧重未来方向。"},
    {"id":"w179","unit":18,"en":"research objective","zh":"研究目的","level":"能认","variants":["research objectives","research aim","research purpose","aim of the study","purpose of the study","objective of the study"],"note":"the objective of the study 指这项研究打算实现的目标。"},
    {"id":"w180","unit":19,"en":"acknowledgements","zh":"致谢章节","level":"会写","variants":["acknowledgments","acknowledgements section","acknowledgments section","the acknowledgements section","the acknowledgments section"],"note":"本书标题采用英式 Acknowledgements，美式常写 Acknowledgments。"},
    {"id":"w181","unit":19,"en":"financial support","zh":"资金支持","level":"会写","variants":["funding","financial assistance","financial aid","funding support"],"note":"receive financial support from 后接提供经费的机构。"},
    {"id":"w182","unit":19,"en":"grant","zh":"研究资助金","level":"会写","variants":["research grant","grants","research grants","a research grant","a grant"],"note":"a research grant 指一笔研究经费。专利语境中 grant 还可作动词“授予”。"},
    {"id":"w183","unit":19,"en":"technical assistance","zh":"技术协助","level":"能认","variants":["technical support"],"note":"thank someone for technical assistance 表示感谢某人提供技术协助。"},
    {"id":"w184","unit":19,"en":"express gratitude","zh":"表达感激","level":"能认","variants":["express thanks","express appreciation","express one’s gratitude","express one's gratitude"],"note":"express gratitude to A for B 表示因 B 向 A 表达感谢。"},
    {"id":"w185","unit":19,"en":"thank someone for doing something","zh":"感谢某人做某事","level":"能认","variants":["thank somebody for doing something","thank sb for doing sth","thank sb. for doing sth.","thank someone for doing sth","thank somebody for doing sth","thank sb. for doing something","thank sb for doing something","thank someone for doing sth.","thank somebody for doing sth."],"note":"thank 后接人，for 后接动名词，如 thank the team for helping。"},
    {"id":"w186","unit":20,"en":"references","zh":"参考文献（文末列表）","level":"会写","variants":["reference list","list of references","the reference list","references section","the references section"],"note":"本组用复数 References 作章节标题。reference list 指文末整张参考文献表，a reference 指其中一条。"},
    {"id":"w187","unit":20,"en":"in-text citation","zh":"文内引用","level":"会写","variants":["in-text citations","an in-text citation"],"note":"出现在正文中的引用标记，如 APA 的 (Lin, 2024) 或 IEEE 的 [7]。"},
    {"id":"w188","unit":20,"en":"direct quotation","zh":"直接引用（逐字引述，名词）","level":"会写","variants":["direct quote","direct quotations","direct quotes","a direct quotation","a direct quote"],"note":"逐字引用原话，短引文通常加引号。direct quotation 指引文，in-text citation 指正文里的出处标记。"},
    {"id":"w189","unit":20,"en":"indirect citation","zh":"间接引用（本组指转述他人观点）","level":"会写","variants":["indirect citations","indirect quotation","indirect quotations","paraphrase","paraphrasing"],"note":"本组按转述理解，换用自己的话也须注明出处。若文献指南谈的是经由另一来源引用原作，则指转引。"},
    {"id":"w190","unit":20,"en":"reference list","zh":"参考文献表","level":"能认","variants":["list of references"],"note":"文末列完整条目，可用正文的作者、年份或编号查找。"},
    {"id":"w191","unit":20,"en":"paraphrase","zh":"转述","level":"能认","variants":[],"note":"换用自己的表达，保留原意，仍须注明原作者。"},
    {"id":"w192","unit":20,"en":"source","zh":"来源","level":"能认","variants":[],"note":"cite the source 指注明所用观点或数据的出处。"},
    {"id":"w193","unit":20,"en":"volume","zh":"卷","level":"能认","variants":[],"note":"在 8(4) 中，括号前的 8 表示第 8 卷。"},
    {"id":"w194","unit":20,"en":"issue","zh":"期","level":"能认","variants":[],"note":"在 8(4) 中，括号里的 4 表示第 4 期。issue a report 中则是“发布”。"}]
  const lines = [{"id":"s001","unit":1,"page":"P1","en":"Reading ten types of scientific literature, namely journals, monographs, conference documents, graduation papers, technical reports, science news, patents, product specifications, government publications and standards, can help students find and evaluate information for their research.","zh":"阅读十类科技文献，即期刊、专著、会议文献、毕业论文、技术报告、科技新闻、专利、产品规格说明、政府出版物和标准，有助于学生为研究查找和评估信息。","note":"第一部分导言。namely 引出十类名称，主语是整个 Reading 短语。","source":"本次自拟"},
    {"id":"s002","unit":1,"page":"P2","en":"The scientific literature on this topic comprises publications that report both empirical and theoretical research.","zh":"有关这一主题的科技文献包括报道实证研究和理论研究的出版物。","note":"comprises 后接 publications，that report … 修饰出版物。both … and … 连接两类研究。","source":"本次自拟"},
    {"id":"s003","unit":1,"page":"P2","en":"Documents can be classified by how they treat information. Primary sources report original findings, secondary sources synthesize earlier studies, and tertiary sources organize existing knowledge for quick reference.","zh":"文献可按信息加工方式分类。一次文献报告原创研究成果，二次文献综合前人研究，三次文献整理已有知识，便于快速查阅。","note":"这里的 primary、secondary、tertiary sources 分别对应三类文献。按 report、synthesize、organize 核对各自的作用。","source":"本次自拟"},
    {"id":"s004","unit":1,"page":"P7","en":"Researchers tend to use hedging when the available evidence may support more than one explanation.","zh":"当现有证据可能支持多种解释时，研究人员往往会用限定语使表述更审慎。","note":"tend to 说明研究者的倾向，may 表示证据可能支持多种解释。more than one 是不止一种。","source":"本次自拟"},
    {"id":"s005","unit":2,"page":"P12","en":"A journal may publish both original research articles that report the authors’ own findings and review articles that assess earlier studies.","zh":"期刊既可以刊登原创研究论文，报告作者自己的研究发现，也可以刊登综述论文，评价已有研究。","note":"both … and … 连接两类文章，两个 that 从句分别说明每类文章的作用。","source":"本次自拟"},
    {"id":"s006","unit":3,"page":"P19","en":"A scholarly monograph may have several authors who examine a single topic in depth and offer a new perspective on it.","zh":"一部学术专著可以由多位作者合写，他们深入研究同一个专题，并就此提出新见解。","note":"single 限定研究主题。may have several authors 说明可以合著。","source":"本次自拟"},
    {"id":"s007","unit":4,"page":"P22","en":"A conference paper may report preliminary findings that have yet to gain wide acceptance, even if it appears in the conference proceedings.","zh":"即使一篇会议论文已收入会议论文集，它所报告的也可能是尚未得到广泛认可的初步发现。","note":"even if 表示即使，have yet to 表示尚未。it 回指单篇论文，that 指初步发现。","source":"本次自拟"},
    {"id":"s008","unit":5,"page":"P25","en":"Students submit a graduation paper to demonstrate their research skills and meet one of the requirements for a degree.","zh":"学生提交毕业论文，既是为了展示自己的研究能力，也是为了满足获得学位的条件之一。","note":"to 后的 demonstrate 和 meet 并列。one of 后跟复数 requirements，表示其中一项。","source":"本次自拟"},
    {"id":"s009","unit":6,"page":"P29","en":"A technical report describes the process, progress and results of a project and may also include conclusions and recommendations.","zh":"技术报告说明项目的过程、进展和结果，还可能包括结论和建议。","note":"process 指过程，progress 指进展。may 只限定后半句。","source":"本次自拟"},
    {"id":"s010","unit":7,"page":"P32","en":"A science news story should report new findings promptly and accurately and explain the evidence in plain language.","zh":"一则科技新闻应及时、准确地报道新发现，并用通俗的语言解释相关证据。","note":"promptly 和 accurately 修饰报道，in plain language 修饰解释。","source":"本次自拟"},
    {"id":"s011","unit":8,"page":"P35","en":"The claims in a patent application define the scope of protection sought. Obtaining a patent in one country does not automatically give the holder patent rights in another.","zh":"专利申请中的权利要求界定了申请人请求保护的范围。在一国获得专利，并不意味着专利权人自动在另一国享有专利权。","note":"sought 是 seek 的过去分词，说明请求保护的范围。does not automatically 否定的是“自动取得”。","source":"本次自拟"},
    {"id":"s012","unit":9,"page":"P38","en":"The product specifications describe the device, identify the manufacturer and list the standards that apply to the product.","zh":"产品规格说明介绍了设备，注明了制造商，并列出了适用于该产品的标准。","note":"三个并列动词共用一个主语。that 从句修饰 standards。","source":"本次自拟"},
    {"id":"s013","unit":10,"page":"P40","en":"Government publications are issued by government agencies to inform the public about policies and services.","zh":"政府出版物由政府机构发布，旨在向公众介绍政策和服务。","note":"by 引出发布者，to inform 引出目的，about 引出内容。","source":"本次自拟"},
    {"id":"s014","unit":11,"page":"P43","en":"Standards set out requirements or guidelines that help ensure the safety, reliability and consistency of products.","zh":"标准列明了有助于保障产品安全性、可靠性和一致性的要求或指南。","note":"that 引出修饰 requirements or guidelines 的从句。help ensure 表示有助于保障。","source":"本次自拟"},
    {"id":"s015","unit":12,"page":"P47","en":"A research article reports the findings of a study. This textbook covers nine components in order, beginning with the title and author affiliation, followed by the abstract, introduction, methods, results, discussion, conclusion, acknowledgements and references.","zh":"研究论文报告一项研究的发现。本教材按顺序介绍九个组成部分，首先是标题与作者所属机构，接着是摘要、引言、方法、结果、讨论、结论、致谢和参考文献。","note":"第二部分导言。标题与作者单位合为一项，结果和结论分列。","source":"本次自拟"},
    {"id":"s016","unit":12,"page":"P48","en":"A concise, specific title helps readers find relevant papers. A descriptive title names the topic, whereas a declarative title states the main finding.","zh":"简明、具体的标题有助于读者找到相关论文。描述式标题点明主题，而陈述式标题直接说明主要发现。","note":"whereas 表对照。descriptive 对应主题，declarative 对应发现。","source":"本次自拟"},
    {"id":"s017","unit":13,"page":"P55","en":"A concise, specific and self-contained abstract can explain why a study matters, what question it addresses, how it was conducted, what it found and what the findings mean.","zh":"简明、具体、内容自足的摘要可以说明研究为何重要、要解决什么问题、如何开展、发现了什么，以及这些发现意味着什么。","note":"self-contained 表示无需查阅正文就能读懂。五个从句依次对应背景、问题、方法、结果和结论。","source":"本次自拟"},
    {"id":"s018","unit":13,"page":"P56","en":"An informative abstract reports the main findings, while an indicative abstract outlines the scope of the paper. Both help readers decide whether to read the full text.","zh":"报道性摘要说明主要发现，而指示性摘要概述论文的范围。两者都有助于读者判断是否要阅读全文。","note":"while 在此表示对照。区分 findings 和 scope。","source":"本次自拟"},
    {"id":"s019","unit":14,"page":"P63","en":"The introduction reviews previous research to explain why the present study is needed and what it aims to achieve.","zh":"引言回顾前人研究，以说明为何有必要开展本研究，以及本研究想要实现什么目标。","note":"previous research 指前人研究，the present study 指本研究。","source":"本次自拟"},
    {"id":"s020","unit":14,"page":"P64","en":"Little is known about how long the benefits of spaced practice last. This study examines whether learners still benefit after a month.","zh":"目前，人们对分散练习的益处能维持多久知之甚少。本研究考察学习者一个月后是否仍能从中受益。","note":"little is known 说明所知甚少。how long 问持续时间，whether 问一个月后是否仍有益。","source":"本次自拟"},
    {"id":"s021","unit":15,"page":"P72","en":"The methods section should provide enough detail for readers to assess the study design and repeat the experiment.","zh":"方法部分应提供足够的细节，以便读者评估研究设计并重复实验。","note":"enough … for … to … 表示足以让某人做某事。两个动作的主语都是读者。","source":"本次自拟"},
    {"id":"s022","unit":16,"page":"P85","en":"The results section reports what the researchers observed, while the discussion usually explains why it happened.","zh":"结果部分报告研究人员观察到了什么，而讨论部分通常解释这些现象为何发生。","note":"what 引出观察结果，why 引出原因。保留 usually 的语气。","source":"本次自拟"},
    {"id":"s023","unit":16,"page":"P92","en":"Groups A and B recalled an average of 21 and 17 words, respectively. On average, Group A recalled four more words than Group B.","zh":"甲组平均回忆出 21 个单词，乙组平均回忆出 17 个。甲组平均比乙组多回忆出 4 个单词。","note":"respectively 按甲、乙两组的顺序对应均值。21 − 17 = 4，差值的单位是单词。","source":"本次自拟"},
    {"id":"s024","unit":17,"page":"P98","en":"The discussion interprets the findings in light of the research question and may be combined with the results section.","zh":"讨论部分结合研究问题解释研究发现，可以与结果部分合写。","note":"in light of 表示结合、考虑到。may be combined 表示可以合写，也可以分开写。","source":"本次自拟"},
    {"id":"s025","unit":17,"page":"P99","en":"Although our findings are consistent with those of earlier studies, differences in prior knowledge may also explain the higher scores.","zh":"尽管我们的研究结果与以往研究的结果一致，但原有知识水平的差异也可能解释为什么得分更高。","note":"those 代指 findings。although 引出让步，may also explain 表示另一种可能的解释。","source":"本次自拟"},
    {"id":"s026","unit":18,"page":"P108","en":"The conclusion can restate the research question and central claim, summarize the main findings, explain their significance and suggest directions for future research.","zh":"结论可以重申研究问题和核心论点，概括主要发现，说明其意义，并提出未来的研究方向。","note":"四个动词共用 can，their 指 main findings。","source":"本次自拟"},
    {"id":"s027","unit":19,"page":"P116","en":"The acknowledgements section usually follows the conclusion and precedes the references. It identifies those who provided academic assistance or financial support.","zh":"致谢部分通常位于结论之后、参考文献之前，说明谁提供了学术帮助或经费支持。","note":"usually 同时限定 follows 和 precedes。It 回指致谢部分，those 指提供帮助或资助的人或机构。","source":"本次自拟"},
    {"id":"s028","unit":20,"page":"P119","en":"Whether you quote a source directly or paraphrase it, you should include an in-text citation that points to the full entry in the reference list.","zh":"无论直接引用还是转述，都应在正文中标明来源，让读者能在文末参考文献表中找到相应的完整条目。","note":"whether … or … 表示无论……还是……。正文标注与文末条目相对应。","source":"本次自拟"},
    {"id":"s029","unit":1,"page":"P5","en":"Nominalization can turn an action into a noun phrase. For example, “the team evaluated the device” becomes “the team’s evaluation of the device.”","zh":"名词化可以把动作转化为名词短语。例如，“团队评估了设备”可改写为“团队对设备的评估”。","note":"还原动作时，团队是评估者，设备是评估对象。","source":"本次自拟"},
    {"id":"s030","unit":2,"page":"P11","en":"A scientific journal is a periodical that publishes research findings so that other researchers can examine and discuss them.","zh":"科技期刊是刊登研究成果的定期出版物，旨在让其他研究人员审视和讨论这些成果。","note":"第一个 that 引导定语从句，so that 引出目的，them 指研究成果。","source":"本次自拟"},
    {"id":"s031","unit":2,"page":"P16","en":"A citation index helps readers find later articles in which an earlier paper was cited.","zh":"引文索引帮助读者查找引用了某篇较早论文的后续文章。","note":"较早的论文是被引用的一方。先把 was cited 还原成主动关系。","source":"本次自拟"},
    {"id":"s032","unit":3,"page":"P21","en":"In terms of structure, a monograph usually develops its argument over several chapters, while a journal article typically organizes its argument into sections.","zh":"从结构来看，专著通常分若干章展开论证，而期刊论文一般分若干节组织论证。","note":"in terms of 引出比较角度。while 译为“而”。","source":"本次自拟"},
    {"id":"s033","unit":5,"page":"P26","en":"A master’s thesis may demonstrate a student’s ability to conduct independent research, while a doctoral dissertation is generally expected to make an original contribution to the field.","zh":"硕士论文可以体现学生独立开展研究的能力，而博士论文通常应对所在领域作出原创性贡献。","note":"本句用 master’s 和 doctoral 标明学位层次。may 表可能，generally expected 表通常的期望。","source":"本次自拟"},
    {"id":"s034","unit":5,"page":"P27","en":"A student may defend a graduation paper before a committee to qualify for a degree, while a journal article is often assessed by peer reviewers before publication.","zh":"学生可能会在委员会面前进行毕业论文答辩，以取得学位资格，而期刊论文在发表前常由同行评审。","note":"before a committee 表示在委员会面前，before publication 表示发表前。may 表可能，often 表频率。","source":"本次自拟"},
    {"id":"s035","unit":6,"page":"P30","en":"Some technical reports are confidential. Each report can stand alone even when the reports in a series are numbered consecutively.","zh":"有些技术报告属于保密资料。即使同一系列的报告连续编号，每份报告仍可独立成篇。","note":"some 限定保密范围，confidential 表示保密状态。独立成篇和连续编号可以同时成立。","source":"本次自拟"},
    {"id":"s036","unit":11,"page":"P45","en":"The International Organization for Standardization (ISO) developed the ISO 9000 family of standards on quality management.","zh":"国际标准化组织（ISO）制定了有关质量管理的 ISO 9000 系列标准。","note":"ISO 是国际标准化组织的简称。the ISO 9000 family of standards 指一系列标准，on 引出主题。","source":"本次自拟"},
    {"id":"s037","unit":12,"page":"P49","en":"Superscript numbers link each author to an institution, and a footnote explains that the asterisk identifies the corresponding author.","zh":"上标数字将每位作者与所属机构对应起来，脚注说明星号标出的是通讯作者。","note":"连读下一页。上标数字标示机构，星号在本例中标示通讯作者。遇到其他论文先看脚注。","source":"本次自拟"},
    {"id":"s038","unit":13,"page":"P59","en":"In an abstract, authors usually describe their methods in the past tense but sometimes state their conclusions in the present tense.","zh":"在摘要中，作者通常用过去时描述研究方法，有时用现在时陈述结论。","note":"usually 表示通常，sometimes 表示有时，均要保留。","source":"本次自拟"},
    {"id":"s039","unit":14,"page":"P68","en":"Previous studies have compared different review schedules but have rarely examined whether the total time spent reviewing was the same for all groups.","zh":"以往研究比较过不同的复习安排，却很少考察各组的复习总时长是否相同。","note":"have rarely examined 表示很少考察。whether 引出各组总时长是否一致的问题，本句没有给出答案。","source":"本次自拟"},
    {"id":"s040","unit":15,"page":"P73","en":"Research can be classified as primary or secondary according to whether researchers collect original data or synthesize existing studies.","zh":"根据研究者是收集原始数据还是综合已有研究，可以将研究分为一次研究和二次研究。","note":"这里按资料来源举例分类。primary、secondary 修饰 research，分别对应收集原始数据和综合已有研究。","source":"本次自拟"},
    {"id":"s041","unit":15,"page":"P74","en":"After the ethics committee approved the study, the researchers explained the procedures to the participants and obtained their informed consent before collecting data.","zh":"伦理委员会批准研究后，研究人员向参与者说明了研究流程，并在收集数据前取得了他们的知情同意。","note":"按时间顺序核对审批、告知、同意和收集数据四个动作。","source":"本次自拟"},
    {"id":"s042","unit":16,"page":"P86","en":"In this example, figures and tables are numbered separately. Each figure has a caption below it, while each table has a title above it.","zh":"在这个例子中，图和表分别编号。图注位于每幅图下方，而表题位于每张表上方。","note":"separately 指各自编号。below 对应图注，above 对应表题。","source":"本次自拟"},
    {"id":"s043","unit":17,"page":"P106","en":"Not all urban parks cool the surrounding streets to the same extent, even when they have similar amounts of green space.","zh":"即使绿地面积相近，各城市公园对周边街道的降温幅度也并非都一样。","note":"not all 否定的是降温幅度完全一致。they 指公园，even when 引出绿地面积相近这一条件。","source":"本次自拟"},
    {"id":"s044","unit":18,"page":"P110","en":"A field-oriented conclusion may identify a problem in the field, propose a solution and evaluate how well it works.","zh":"领域导向的结论可以指出该领域的问题，提出解决办法，并评价这一办法的效果。","note":"三个动词依次对应问题、方案和评价。it 指解决办法。","source":"本次自拟"},
    {"id":"s045","unit":20,"page":"P120","en":"In APA style, an in-text citation usually gives the author’s surname and the year of publication, while the reference list provides full publication details.","zh":"采用 APA 格式时，正文引文标注通常给出作者姓氏和出版年份，而参考文献表提供完整的出版信息。","note":"APA 正文通常用作者和年份标明出处。若直接引用有页码的原文，还应标出页码。","source":"本次自拟"},
    {"id":"s046","unit":20,"page":"P123","en":"In IEEE style, citation numbers appear in square brackets, and references are listed in the order in which they are first cited.","zh":"采用 IEEE 格式时，引文编号放在方括号内，参考文献按首次被引用的顺序排列。","note":"square brackets 指方括号。首次引用决定编号和条目顺序，再次引用同一文献沿用原编号。","source":"本次自拟"},
    {"id":"s047","unit":2,"page":"P11","en":"The journal publishes four issues a year.","zh":"这本期刊每年出版四期。","note":"issue 是可数名词，四期要用复数 issues。","source":"讲义自拟"},
    {"id":"s048","unit":2,"page":"P11","en":"The review article appeared in the latest issue of the journal.","zh":"这篇综述发表在该期刊的最新一期上。","note":"in the latest issue of 表示在……的最新一期。分清期刊、期次和单篇综述。","source":"讲义自拟"},
    {"id":"s049","unit":3,"page":"P19","en":"This monograph examines a specific problem in urban transport in depth.","zh":"这部专著深入探讨了城市交通中的一个具体问题。","note":"a specific problem 指一个具体问题，in depth 修饰研究的深度。","source":"讲义自拟"},
    {"id":"s050","unit":3,"page":"P19","en":"The two authors offer a detailed account of how the system evolved.","zh":"两位作者详细阐述了该系统的演变过程。","note":"a detailed account of 表示对……的详细阐述。how 引出系统的演变过程。","source":"讲义自拟"},
    {"id":"s051","unit":4,"page":"P22","en":"The researchers presented their preliminary findings at the conference.","zh":"研究人员在会上报告了自己的初步研究结果。","note":"present findings 表示报告研究发现，preliminary 说明结果仍属初步。","source":"讲义自拟"},
    {"id":"s052","unit":4,"page":"P22","en":"Only the abstract was included in the conference proceedings.","zh":"会议论文集只收录了这篇论文的摘要。","note":"only 限定为摘要。in the proceedings 说明收录载体，单凭这句无法判断会上展示了多少内容。","source":"讲义自拟"},
    {"id":"s053","unit":5,"page":"P25","en":"She submitted her graduation paper to meet the requirements for graduation.","zh":"她提交了毕业论文，以满足毕业要求。","note":"submit 表示提交，meet the requirements 表示满足要求。","source":"讲义自拟"},
    {"id":"s054","unit":5,"page":"P25","en":"The proposal outlines the methods that the student plans to use.","zh":"这份计划书概述了该学生拟采用的方法。","note":"proposal 可译为“计划书”，毕业论文开题语境下也可译为“开题报告”。plans to use 表示计划采用。","source":"讲义自拟"},
    {"id":"s055","unit":6,"page":"P29","en":"The technical report describes the testing process in detail.","zh":"这份技术报告详细记录了测试过程。","note":"in detail 表示详细地。testing process 是测试过程。","source":"讲义自拟"},
    {"id":"s056","unit":6,"page":"P29","en":"The team submitted a progress report to the agency that funded the project.","zh":"团队向资助该项目的机构提交了一份进展报告。","note":"submit A to B 表示向 B 提交 A。that 从句修饰 agency。","source":"讲义自拟"},
    {"id":"s057","unit":7,"page":"P32","en":"The science news story explains the new findings in plain language.","zh":"这则科技新闻用通俗的语言解释了新发现。","note":"一则科技新闻用 a science news story。in plain language 表示用通俗的语言。","source":"讲义自拟"},
    {"id":"s058","unit":7,"page":"P32","en":"The study suggests that the material may last longer in dry conditions.","zh":"研究提示，这种材料在干燥条件下的使用寿命可能更长。","note":"last longer 比较使用时长，也可译为“更耐用”。suggests 和 may 保留推测语气，干燥环境是适用条件。","source":"讲义自拟"},
    {"id":"s059","unit":8,"page":"P35","en":"The team applied for a patent for the invention.","zh":"该团队就这项发明申请了专利。","note":"apply for a patent 表示申请专利。be granted a patent 才表示获授专利。","source":"讲义自拟"},
    {"id":"s060","unit":8,"page":"P35","en":"The application describes how the device works.","zh":"申请文件说明了该装置的工作原理。","note":"本组是专利语境，application 可译为申请书或申请文件。how the device works 指装置如何运作。","source":"讲义自拟"},
    {"id":"s061","unit":9,"page":"P39","en":"The product specifications list the dimensions and weight of the device.","zh":"产品规格说明列出了该设备的尺寸和重量。","note":"specifications 作复数主语，谓语用 list。尺寸与重量是并列宾语。","source":"讲义自拟"},
    {"id":"s062","unit":9,"page":"P38","en":"The battery lasts up to ten hours under the specified test conditions.","zh":"在规定的测试条件下，电池续航时间最长可达十小时。","note":"up to 表示上限，还要保留规定的测试条件。","source":"讲义自拟"},
    {"id":"s063","unit":10,"page":"P40","en":"The government department issues a statistical report every year.","zh":"该政府部门每年发布一份统计报告。","note":"issue 在这里作动词，意为发布。every year 表示每年。","source":"讲义自拟"},
    {"id":"s064","unit":10,"page":"P40","en":"The yearbook published by the agency gives figures for each region.","zh":"该机构出版的年鉴提供了各地区的统计数据。","note":"published by the agency 修饰 yearbook。主句谓语是 gives，figures 指数据。","source":"讲义自拟"},
    {"id":"s065","unit":11,"page":"P45","en":"The standard specifies a common method for measuring power consumption.","zh":"这项标准规定了一种测量功耗的通用方法。","note":"specifies 表示明确规定。measuring 是动名词，说明这种方法的用途。power consumption 指功耗。","source":"讲义自拟"},
    {"id":"s066","unit":11,"page":"P45","en":"Using the same test method makes the results easier to compare.","zh":"采用相同的测试方法，结果就更容易比较。","note":"Using the same test method 整体作主语，谓语用 makes。easier 是比较级。","source":"讲义自拟"},
    {"id":"s067","unit":1,"page":"P2","en":"Scientific journals publish articles that report original findings as well as reviews that bring together evidence from earlier studies.","zh":"科技期刊既刊登报告原创研究成果的论文，也刊登汇集以往研究证据的综述。","note":"09 讲义示范。articles 与 reviews 并列，两个 that 从句各有修饰对象。","source":"讲义自拟"},
    {"id":"s068","unit":1,"page":"P2","en":"Documents can be classified by form or by how their authors process existing information.","zh":"文献可以按形式分类，也可以按作者处理已有信息的方式分类。","note":"09 讲义示范。两个 by 分别引出分类依据。","source":"讲义自拟"},
    {"id":"s069","unit":13,"page":"P55","en":"The researchers compared two review schedules. A week later, the spaced-practice group remembered more words, although the two groups had performed similarly on the same-day test.","zh":"研究人员比较了两种复习安排。尽管两组在复习当天的测试中成绩相近，但一周后，分散复习组记住的单词更多。","note":"04 讲义练习。had performed 指较早的当天测试，remembered 指一周后的表现。译文可把让步从句前置。","source":"讲义自拟"},
    {"id":"s070","unit":13,"page":"P56","en":"The abstract names the main question and explains how the data were collected. Readers must consult the full article to find out which approach worked better.","zh":"摘要指出了核心问题，并说明了数据的收集方式。读者要想知道哪种方法效果更好，还得查阅全文。","note":"04 讲义练习。需要阅读全文才能了解效果，这份摘要偏指示性。","source":"讲义自拟"},
    {"id":"s071","unit":14,"page":"P64","en":"Most previous studies have examined how many words students can recall on the day of learning. It remains unclear how many they can still recall a week later. We address this question by using a delayed test.","zh":"以往研究大多考察学生在学习当天能回忆出多少单词。一周后他们还能回忆出多少，仍不清楚。我们用一次延迟测试来回答这个问题。","note":"04 讲义练习。三句话依次交代已有研究、研究空白和本文的回应。","source":"讲义自拟"},
    {"id":"s072","unit":14,"page":"P64","en":"Several teams have measured how quickly readers finish a passage. Few have asked whether faster readers can identify its central claim. We therefore compared reading speed with performance on a short summary task.","zh":"已有几个团队测量过读者读完一篇文章的速度。很少有团队探究读得更快的人能否找出文章的核心论点。因此，我们把阅读速度与读者完成一项简短摘要任务时的表现作了比较。","note":"04 讲义练习。few 表示很少有，a few 表示有几个。its 指文章，therefore 引出研究行动。","source":"讲义自拟"},
    {"id":"s073","unit":1,"page":"P7","en":"The findings suggest that shorter sessions may help.","zh":"研究结果提示，每次活动的时间短一些或许有帮助。","note":"01 讲义自测。sessions 泛指一段段活动，在学习语境下可译成“每次学习”。suggest 和 may 都保留推测语气。","source":"讲义自拟"},
    {"id":"s074","unit":15,"page":"P72","en":"We recorded each learner’s score and then calculated the mean for each group.","zh":"我们先记录了每位学习者的分数，然后计算了各组的平均分。","note":"英文见 03 讲义。记录分数属于数据收集，计算平均分属于数据分析。","source":"本次自拟"},
    {"id":"s075","unit":16,"page":"P92","en":"The recall rate was 70.0% in Group A and about 56.7% in Group B, a difference of approximately 13.3 percentage points.","zh":"甲组的回忆率为 70.0%，乙组约为 56.7%，两组相差约 13.3 个百分点。","note":"沿用 03 讲义虚构数据。按显示值相减，70.0 − 56.7 = 13.3，差值用百分点。about 和 approximately 都表示约数。","source":"本次自拟"},
    {"id":"s076","unit":17,"page":"P99","en":"The four-word advantage may reflect more opportunities to retrieve words.","zh":"多回忆出四个单词的优势，可能反映出从记忆中提取单词的机会更多。","note":"英文见 03 讲义。four-word 作定语时 word 用单数。may reflect 提出可能的解释。","source":"本次自拟"},
    {"id":"s077","unit":18,"page":"P108","en":"With 30 minutes of study time, learners in the spaced group recalled more words a week later. Whether this advantage lasts longer remains unclear.","zh":"在学习时长为 30 分钟的条件下，分散学习组的学习者一周后回忆出了更多单词。这一优势能否持续更久，目前还不清楚。","note":"英文见 03 讲义。保留学习时长、测试时间和结论的适用范围。","source":"本次自拟"},
    {"id":"s078","unit":19,"page":"P117","en":"We thank the teaching assistants for organizing the recall test.","zh":"我们感谢助教组织了这次回忆测试。","note":"英文见 03 讲义。thank someone for doing something 中 for 后接动名词。","source":"本次自拟"},
    {"id":"s079","unit":19,"page":"P118","en":"The views expressed in this paper do not necessarily reflect those of the funding agency.","zh":"本文表达的观点不一定代表资助机构的观点。","note":"not necessarily 表示不一定，仍可能一致。those 指观点，of the funding agency 说明这些观点属于谁。","source":"本次自拟"},
    {"id":"s080","unit":20,"page":"P122","en":"In an MLA citation, if the author’s surname appears in the sentence, only the page number may be needed in parentheses.","zh":"采用 MLA 格式引用时，如果句中已出现作者的姓氏，圆括号内可能只需标明页码。","note":"在这类有页码的 MLA 引用中，正文已给出作者姓氏，括号中可只写页码。保留 may 表示的可能性。","source":"本次自拟"}]
  const pages = [{"id":"l001","round":1,"unit":1,"page":"P1","where":"Part One 导言，标题下整段","task":"中译英　先找出阅读十类文献的意义，再用 namely 引出十个类别。检查列举前后的主谓能否接上。"},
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
  // A fourth or fifth question per unit is the English application exercise.
  const lessons=[
    {
      "unit": 1,
      "focus": "【自拟】按本书的加工深度分三层。一次（primary）首次报告原创发现，二次（secondary）综合前人研究，三次（tertiary）整理已有知识供查阅。",
      "contrast": "【自拟】本书把综合研究的综述归入二次，百科条目归入三次。按作者做的事分类，别只看刊名。",
      "questions": [
        {
          "prompt": "【自拟】同一期刊先登载一篇首次公布实测数据的论文，再刊登一篇综合十项既有研究的综述。按本单元“原创报告、综合评价、整理供查”的三层分类，两篇依次属于哪一类？",
          "options": [
            "一次文献、一次文献",
            "一次文献、二次文献",
            "一次文献、三次文献"
          ],
          "correct": 1,
          "why": "【自拟】首篇报告原创发现，后篇综合前人研究。同刊不等于同层。把综述判作三次混用了其他分类，本书三次侧重整理供查。"
        },
        {
          "prompt": "【自拟】研究者先用公式推导模型，再实测温度获取证据。依次补全 ___ model 和 ___ evidence。",
          "options": [
            "empirical / theoretical",
            "theoretical / theoretical",
            "theoretical / empirical"
          ],
          "correct": 2,
          "why": "【自拟】推导得到理论模型，实测提供实证证据。empirical 放在前面颠倒了依据，两处都用 theoretical 则漏了观察实验。"
        },
        {
          "prompt": "【自拟】要表达“阅读这两类文献需要时间”，请补全 Reading two types of documents, namely patents and reports, ___ time.",
          "options": [
            "takes",
            "take",
            "taking"
          ],
          "correct": 0,
          "why": "【自拟】先遮住 namely 引出的列举。Reading 引导的整个短语作主语，用 takes。take 误跟 reports 配合，taking 使句子缺谓语。"
        },
        {
          "prompt": "【自拟】Reviewers tend to question claims that may lack evidence. 哪句保留了两层限定？",
          "options": [
            "评审人往往会质疑可能缺乏证据的主张。",
            "评审人可能会质疑往往缺乏证据的主张。",
            "评审人往往会质疑确实缺乏证据的主张。"
          ],
          "correct": 0,
          "why": "【自拟】tend to 说质疑的倾向，may 说缺少证据的可能。“可能会质疑往往……”交换了限定对象，“确实”把可能写成了定论。"
        },
        {
          "prompt": "【自拟】A reviewer writes, 'The team evaluated the two filters.' Which noun phrase preserves who did what to which objects?",
          "options": [
            "the two filters’ evaluation of the team",
            "the team’s evaluation of the two filters",
            "the evaluation of the team by the two filters",
            "the two evaluations of the team’s filter"
          ],
          "correct": 1,
          "why": "【自拟】把 evaluated 化成 evaluation，保留 team 作施事、two filters 作对象。A、C 都交换了双方，D 把两个过滤器改成了两次评估。（纸书 P5）"
        }
      ]
    },
    {
      "unit": 2,
      "focus": "【自拟】从大到小读出版信息。journal 是刊物，issue 是一期，article 是一篇。查刊物可核对 ISSN，查单篇论文可用该文的 DOI。",
      "contrast": "【自拟】读引文索引，把 X was cited by Y 还原成 Y cited X。看指标先确认统计对象，期刊的影响因子不能直接代表单篇文章的质量。",
      "questions": [
        {
          "prompt": "【自拟】“这篇综述发表在该期刊的第三期。”补全 The ___ appeared in the third ___ of the ___.",
          "options": [
            "journal / issue / review article",
            "review article / journal / issue",
            "review article / issue / journal"
          ],
          "correct": 2,
          "why": "【自拟】被刊登的是 review article，第三期是 third issue，刊物是 journal。把 journal 放句首颠倒了收录关系，放第二空则变成第三份期刊。"
        },
        {
          "prompt": "【自拟】数据库写着 Paper X was cited by Paper Y. 仅凭这条记录能确定什么？",
          "options": [
            "文献 Y 引用了文献 X。",
            "文献 X 引用了文献 Y。",
            "两篇文献相互引用过。"
          ],
          "correct": 0,
          "why": "【自拟】by 后面的 Y 是引用者，改成主动句就是 Y cited X。说 X 引用 Y 读反了方向，判断互引还需要反向引用的证据。"
        },
        {
          "prompt": "【自拟】编辑要查本刊今年发表的文章在今年就被引用的情况。哪项指标同时锁定这两个“今年”？",
          "options": [
            "cited half-life",
            "immediacy index",
            "impact factor"
          ],
          "correct": 1,
          "why": "【自拟】即年指标同时限定当年发表、当年被引。被引半衰期看引用的年龄分布，影响因子通常看此前若干年发表的文章。"
        },
        {
          "prompt": "【自拟】A librarian needs one identifier for a continuing journal and another for an individual article that has a registered digital identifier. Which pair fits, in that order?",
          "options": [
            "ISSN, then DOI",
            "DOI, then ISSN",
            "ISBN, then ISSN",
            "ISBN, then DOI"
          ],
          "correct": 0,
          "why": "【自拟】先找连续出版物的 ISSN，再找这篇文章已登记的 DOI。ISBN 用于图书等出版物，不能代替题中期刊的 ISSN。（纸书 P16）"
        }
      ]
    },
    {
      "unit": 3,
      "focus": "【自拟】识别 scholarly monograph，先找贯穿各章的专门问题。single topic 限定主题，一部学术专著可以有多位合著者（co-authors）。",
      "contrast": "【自拟】名词前写 an in-depth study，动词宾语后写 study a problem in depth。比较结构时，专著常分章（chapters），期刊文章常分节（sections）。",
      "questions": [
        {
          "prompt": "【自拟】馆藏介绍中哪一项最符合“合著的学术专著”？",
          "options": [
            "三人各写一篇不同主题的论文，合编为会议论文集。",
            "三人按字母顺序整理多学科术语，编成查阅手册。",
            "三人围绕一条河的污染成因，分章展开同一项论证。"
          ],
          "correct": 2,
          "why": "【自拟】污染成因贯穿各章，三人共同论证一个专题。论文集汇集独立文章，手册按条目供查阅，两者都缺少贯穿全书的专题论证。"
        },
        {
          "prompt": "【自拟】书介写道 This is an ___ study of coastal change. It examines erosion ___. 两处如何写？",
          "options": [
            "in depth / in-depth",
            "in-depth / in-depth",
            "in-depth / in depth"
          ],
          "correct": 2,
          "why": "【自拟】study 前用带连字符的复合形容词 in-depth，修饰 examines 用 in depth。先分后连写反了位置，两处都连则把状语也当成了前置定语。"
        },
        {
          "prompt": "【自拟】书目注明 2nd ed.，封面还写着 The author is an authority on glaciers. 应如何记录？",
          "options": [
            "第二版，作者是冰川领域的专家。",
            "第二期，作者是冰川领域的专家。",
            "第二版，作者取得研究冰川的许可。"
          ],
          "correct": 0,
          "why": "【自拟】修订后的版本用 edition，第二期是期刊的 second issue。an authority on 后接领域，指权威人士，不能译成获得许可。"
        },
        {
          "prompt": "【自拟】An article and a monograph develop the same argument. Which observation specifically contrasts how the two texts are organized?",
          "options": [
            "The article is cheaper to obtain than the monograph.",
            "The article appeared a year before the monograph.",
            "The article has one author and the monograph has two.",
            "The article is divided into sections and the monograph into chapters."
          ],
          "correct": 3,
          "why": "【自拟】题干只问组织结构。sections 与 chapters 直接比较分节和分章。价格、时间与作者人数属于别的维度，也不能单独用来判断文献类型。（纸书 P21）"
        }
      ]
    },
    {
      "unit": 4,
      "focus": "【自拟】准备投稿查 call for papers（CFP，征稿通知），引用单篇研究找 conference paper，核实收录内容翻 conference proceedings（会议论文集）。",
      "contrast": "【自拟】at the conference 说现场，in the proceedings 说收录。即使论文被收录，preliminary findings 也可能仍属初步发现，have yet to 表示尚未。",
      "questions": [
        {
          "prompt": "【自拟】会议下月截止投稿。你想核对可投主题和提交期限，应先查什么？",
          "options": [
            "call for papers",
            "conference paper",
            "conference proceedings"
          ],
          "correct": 0,
          "why": "【自拟】征稿通知列出投稿主题和期限。conference paper 是具体论文，proceedings 汇集会议收录内容，两者都不是本次投稿邀请。"
        },
        {
          "prompt": "【自拟】The team presented a paper, but only its abstract appeared in the proceedings. 哪条笔记准确？",
          "options": [
            "会上报告了论文，论文集仅收录摘要。",
            "会上只报告摘要，论文集收录全文。",
            "会上报告了论文，论文集也收录全文。"
          ],
          "correct": 0,
          "why": "【自拟】presented a paper 交代现场报告，only 限定收录的摘要。“只报告摘要”挪错了限制位置，“也收录全文”漏掉了 only。"
        },
        {
          "prompt": "【自拟】日程要求每位参会者带电脑，分组操作软件并提交练习结果。按主要活动，这一场叫什么？",
          "options": [
            "panel discussion",
            "symposium",
            "workshop"
          ],
          "correct": 2,
          "why": "【自拟】每人实操并交练习，符合工作坊。panel discussion 侧重嘉宾讨论，symposium 侧重专题报告，不能仅凭分组或主题来判。"
        },
        {
          "prompt": "【自拟】At a meeting, a moderator poses questions to four invited guests. The guests respond to one another in front of an audience instead of delivering individual talks. What is the best description?",
          "options": [
            "A training workshop",
            "A series of plenary lectures",
            "A panel discussion",
            "A symposium of short presentations"
          ],
          "correct": 2,
          "why": "【自拟】主持人引导嘉宾相互讨论，线索是 respond to one another。专题研讨会选项强调分别报告，讲座侧重讲授，工作坊强调参与者实际操练。（纸书 P23）"
        }
      ]
    },
    {
      "unit": 5,
      "focus": "【自拟】按本单元用语，硕士论文是 master’s thesis，博士论文是 doctoral dissertation。submit 是提交，defend 是答辩，earn a degree 才表示取得学位。",
      "contrast": "【自拟】to meet one of the requirements 表示为满足其中一项要求。to 引出目的，one of 限定数量。开题报告中的 plan to use 指计划采用。",
      "questions": [
        {
          "prompt": "【自拟】研究生院给两份材料加标签，先是一篇硕士论文，再是一篇博士论文。按本单元的用语如何标？",
          "options": [
            "doctoral dissertation / master’s thesis",
            "master’s thesis / doctoral dissertation",
            "master’s theses / doctoral dissertation"
          ],
          "correct": 1,
          "why": "【自拟】本单元用 master’s thesis 和 doctoral dissertation 分别指硕士、博士论文。doctoral 在前颠倒了层次，theses 是复数，与单篇不符。"
        },
        {
          "prompt": "【自拟】I submitted my paper to meet one of the requirements for a degree. 哪句准确？",
          "options": [
            "我为满足一项学位要求提交了论文。",
            "我提交论文后满足了全部学位要求。",
            "我取得了学位，随后按要求补交论文。"
          ],
          "correct": 0,
          "why": "【自拟】submitted 说明提交已发生，to meet 说明目的。one of 限定为一项，不能推成全部完成，句中也没有已经获学位的时间信息。"
        },
        {
          "prompt": "【自拟】通知要求学生到委员会面前陈述毕业论文并回答提问。补全 Prepare for your ___.",
          "options": [
            "peer review",
            "thesis submission",
            "oral defence"
          ],
          "correct": 2,
          "why": "【自拟】向委员会陈述并答问对应口头答辩。peer review 指同行评阅稿件，thesis submission 指递交论文，两者都未表达现场答问。"
        },
        {
          "prompt": "【自拟】A librarian groups graduation papers by degree level, research method or subject area. Which pair uses degree level for both entries?",
          "options": [
            "A doctoral dissertation and an experimental study",
            "A master’s thesis and a doctoral dissertation",
            "A paper in chemistry and a master’s thesis",
            "A survey study and a paper in physics"
          ],
          "correct": 1,
          "why": "【自拟】B 两项都按学位层次分类。实验或调查描述方法，化学或物理描述学科，不能据此与学位层次直接并列。（纸书 P25）"
        }
      ]
    },
    {
      "unit": 6,
      "focus": "【自拟】读 technical report 时依次问怎样做（process）、做到哪一步（progress）、得到什么（results）。再看 may also include，它限定后面可能附上的结论和建议。",
      "contrast": "【自拟】项目中途向资助方（sponsor）汇报用 progress report，结题用 final report。连续编号说的是编排方式，每份报告仍可独立成篇。",
      "questions": [
        {
          "prompt": "【自拟】工程师写了两段。第一段按顺序列出三道测试工序，第二段写明已完成十批中的七批。两个小标题应怎样排？",
          "options": [
            "Progress / Results",
            "Results / Process",
            "Process / Progress"
          ],
          "correct": 2,
          "why": "【自拟】工序回答怎样做，对应 process。七批完成度回答做到哪一步，对应 progress。把工序当进展或结果都选错了角度，完成度也没有给出测试发现。"
        },
        {
          "prompt": "【自拟】The report describes the tests and may also include recommendations. 哪种理解最贴切？",
          "options": [
            "测试经过和建议都可能写入。",
            "测试经过和建议都已经写入。",
            "报告写了测试，还可能给出建议。"
          ],
          "correct": 2,
          "why": "【自拟】describes 确认报告写了测试，may 只管后面的 include。两项都说“可能”扩大了限定范围，两项都说“已经”则漏译了 may。"
        },
        {
          "prompt": "【自拟】Some reports are confidential. Each can stand alone despite consecutive numbering. 哪条笔记保留了两句话？",
          "options": [
            "全套都须保密，虽连续编号仍可独立阅读。",
            "部分报告保密，虽连续编号仍可独立阅读。",
            "部分报告保密，因连续编号须按顺序阅读。"
          ],
          "correct": 1,
          "why": "【自拟】some 只说明有些报告保密，不能推到全套。despite 表让步，stand alone 指单篇可独立阅读，连续编号不构成按序阅读的要求。"
        },
        {
          "prompt": "【自拟】An engineering team submits a confidential progress report. Why can both labels apply to this document?",
          "options": [
            "They both describe how far the project has advanced.",
            "They both describe who may read the document.",
            "The first describes the project stage and the second its readership.",
            "The first concerns access and the second concerns the project stage."
          ],
          "correct": 3,
          "why": "【自拟】confidential 指流通限制，progress 指研究进度。两项属于不同分类轴，可同时适用。C 把两个修饰语的顺序读反。（纸书 P29）"
        }
      ]
    },
    {
      "unit": 7,
      "focus": "【自拟】写 science news 时，headline 是标题，lead 是开头点明要点的导语。面向公众解释证据可用 plain language 替换行话，同时保留研究的条件和把握程度。",
      "contrast": "【自拟】news 和 evidence 通常不可数。数报道用 news stories，数证据用 pieces of evidence。看到 suggests 和 may，回译后检查是否还保留“提示”和“可能”。",
      "questions": [
        {
          "prompt": "【自拟】编辑保留了页面顶端的大字标题，只重写其下第一段，让读者一开始就知道研究发现。改的是哪一部分？",
          "options": [
            "headline",
            "lead",
            "figure legend"
          ],
          "correct": 1,
          "why": "【自拟】标题下概括要点的开头是导语 lead。headline 是保留的大字标题，figure legend 解释配图，题中没有在改图注。"
        },
        {
          "prompt": "【自拟】研究简报写着 The coating may last longer in dry air. 新闻导语怎样改写最准确？",
          "options": [
            "这种涂层在干燥空气中更耐用。",
            "这种涂层在各种环境中可能更耐用。",
            "这种涂层在干燥空气中可能更耐用。"
          ],
          "correct": 2,
          "why": "【自拟】may 要保留“可能”，in dry air 限定环境。直接说“更耐用”提高了确定性，改成“各种环境”扩展了适用范围。"
        },
        {
          "prompt": "【自拟】编辑要写“两则科技新闻给出了一条证据”。哪句的计数和主谓搭配都正确？",
          "options": [
            "Two science news stories give a piece of evidence.",
            "Two science news stories gives a piece of evidence.",
            "Two science news stories give an evidence."
          ],
          "correct": 0,
          "why": "【自拟】复数主语 stories 搭配 give，所以 gives 不合适。evidence 通常不可数，一条用 a piece of evidence，不能直接加 an。"
        },
        {
          "prompt": "【自拟】A science editor wants one detailed account of a field expedition, centered on a day in the life of its researchers. The editor asks for neither a brief announcement nor an opinion. Which genre fits best?",
          "options": [
            "A feature story",
            "A meeting notice",
            "An editorial comment",
            "A short news bulletin"
          ],
          "correct": 0,
          "why": "【自拟】深入描述一次考察的细节符合 feature story。公告和简讯重在简短传递消息，评论重在评价，均不符合编辑给出的写作任务。（纸书 P33）"
        }
      ]
    },
    {
      "unit": 8,
      "focus": "【自拟】读专利材料时先圈动作。file a patent application 是提交申请，be granted a patent 是获授专利。再看谁作出发明（inventor），谁提出申请（applicant）。",
      "contrast": "【自拟】claims 写明请求保护的范围，sought 保留“请求”的意味。判断排他性权利（exclusive right）还要核对地域和期限，一国授权不会自动延伸到另一国。",
      "questions": [
        {
          "prompt": "【自拟】两名工程师共同发明了装置，公司以自己名义提交申请。按这两种行为，应如何填写身份？",
          "options": [
            "工程师是申请人，公司是发明人。",
            "工程师是发明人，公司是申请人。",
            "工程师既是发明人，也是申请人。"
          ],
          "correct": 1,
          "why": "【自拟】作出发明的工程师是 inventors，以自己名义申请的公司是 applicant。交换两者读反了动作，把两种身份都给工程师则忽略了申请主体。"
        },
        {
          "prompt": "【自拟】档案仅写 The firm filed a patent application in May. 时间线上五月这一栏应记什么？",
          "options": [
            "公司在五月提交了专利申请。",
            "公司在五月获得了专利授权。",
            "公司在五月完成了这项发明。"
          ],
          "correct": 0,
          "why": "【自拟】filed 的宾语是 application，五月对应申请提交。授权需要 granted 等证据，发明完成日期也不能从提交日期推出。"
        },
        {
          "prompt": "【自拟】审读一份待审申请时，看到 The claims define the scope of protection sought. 应怎样理解？",
          "options": [
            "权利要求说明装置如何运转。",
            "权利要求界定已获保护的范围。",
            "权利要求界定请求保护的范围。"
          ],
          "correct": 2,
          "why": "【自拟】claims 在这里指权利要求，scope 是范围，sought 表示请求获得。“已获”提前假定了授权，“如何运转”说的是工作原理。"
        },
        {
          "prompt": "【自拟】The patent granted in Country A does not automatically confer rights in Country B. 哪项准确？",
          "options": [
            "甲国授权后，乙国随即给予同样的权利。",
            "一旦在甲国获授权，就无法再在乙国获权。",
            "仅凭甲国授权，不能推定在乙国也有权利。"
          ],
          "correct": 2,
          "why": "【自拟】does not automatically 否定的是自动取得。说“随即给予”漏了否定，说“无法再获权”又把不自动取得扩大为不可能取得。"
        },
        {
          "prompt": "【自拟】In a textbook exercise, one example concerns a technical improvement to the internal structure of a tool. Another concerns only the visual pattern on its casing. Which contrast best captures what is being described?",
          "options": [
            "A functional change versus an aesthetic change",
            "An aesthetic change versus a functional change",
            "A change in ownership versus a change in authorship",
            "A change in filing date versus a change in publication date"
          ],
          "correct": 0,
          "why": "【自拟】第一处是内部结构的功能改进，第二处只谈外观图案。先看 technical 和 visual 的指向。题目仅训练辨词，不据这两条描述判定能否授权。（纸书 P36）"
        }
      ]
    },
    {
      "unit": 9,
      "focus": "【自拟】读 product specifications，先确认型号和制造商，再把参数、单位和条件配成组。dimensions 是尺寸，battery capacity 是电池容量，battery life 可表示续航时长。",
      "contrast": "【自拟】up to 给上限，at least 给下限。rated power 是额定功率，maximum power 是最大功率。温度范围要看 operating（工作）还是 storage（储存）。",
      "questions": [
        {
          "prompt": "【自拟】规格表写着 Battery life: up to 12 hours under test conditions. 哪条销售说明保留了原意？",
          "options": [
            "在规定测试条件下，续航最长为十二小时。",
            "在规定测试条件下，续航至少为十二小时。",
            "在日常各种条件下，续航最长为十二小时。"
          ],
          "correct": 0,
          "why": "【自拟】up to 给出上限，译为“最长”。“至少”改成了下限，“日常各种条件”则超出了 under test conditions 的适用范围。"
        },
        {
          "prompt": "【自拟】标牌列出 Rated power 60 W、Maximum power 90 W、Battery capacity 50 Wh。要填“额定功率”，抄哪项？",
          "options": [
            "60 W",
            "90 W",
            "50 Wh"
          ],
          "correct": 0,
          "why": "【自拟】rated 对应额定，读出 60 W。90 W 虽也是功率，却是最大值。50 Wh 属于电池容量一栏，Wh 和 W 不能混用。"
        },
        {
          "prompt": "【自拟】设备标明 Operating temperature 0–35 °C，Storage temperature −10–45 °C。室温 40 °C 时，按表应怎样判断？",
          "options": [
            "符合工作温度，超出储存范围。",
            "符合储存温度，超出工作范围。",
            "符合工作温度，也符合储存温度。"
          ],
          "correct": 1,
          "why": "【自拟】40 高于工作上限 35，仍在储存区间内。只许工作把两栏读反了，两项都符合则把储存上限当成了工作上限。"
        },
        {
          "prompt": "【自拟】A component is listed as 18.0 ± 0.3 mm wide. If both limits are included, which pair of measurements falls entirely within the stated tolerance?",
          "options": [
            "17.6 mm and 18.2 mm",
            "17.7 mm and 18.4 mm",
            "17.6 mm and 18.4 mm",
            "17.7 mm and 18.3 mm"
          ],
          "correct": 3,
          "why": "【自拟】公差为上下各 0.3 mm，闭区间是 17.7 至 18.3 mm。A 越过下限，B 越过上限，C 两端都越界。（纸书 P39）"
        }
      ]
    },
    {
      "unit": 10,
      "focus": "【自拟】识别 government publication 先找正式发布者。读 issued by a government agency，by 后面是政府机构。再找 to inform the public，分清告知的目的和受众。",
      "contrast": "【自拟】issue 作动词可表示发布，作名词可表示期刊的一期。statistical yearbook 指统计年鉴，figures for each region 指各地区的数据，Figure 1 才是图号。",
      "questions": [
        {
          "prompt": "【自拟】下列都谈政府交通政策。按正式发布者判断，哪份可归为政府出版物？",
          "options": [
            "民营报社发布的政策专题报道。",
            "大学社团发布的政策问卷报告。",
            "交通主管部门发布的官方公报。"
          ],
          "correct": 2,
          "why": "【自拟】政府部门正式发布的公报符合条件。报社和社团都在谈论政府政策，但题材相同并不能改变实际发布者的身份。"
        },
        {
          "prompt": "【自拟】The agency issues a bulletin to inform residents about new services. 哪一项正确拆出了发布者和目的？",
          "options": [
            "机构发布，目的是告知居民新服务。",
            "居民发布，目的是告知机构新服务。",
            "机构发布，目的是征集居民的意见。"
          ],
          "correct": 0,
          "why": "【自拟】agency 是 issues 的主语，residents 是 inform 的对象。让居民发布颠倒了两者，征集意见则把告知服务改成了收集反馈。"
        },
        {
          "prompt": "【自拟】The bulletin published by the department gives monthly figures for bus use. 哪种句子分析准确？",
          "options": [
            "published 是主句谓语，figures 指统计数据。",
            "gives 是主句谓语，figures 指统计数据。",
            "gives 是主句谓语，figures 指插图编号。"
          ],
          "correct": 1,
          "why": "【自拟】去掉修饰 bulletin 的 published by the department，主干是 The bulletin gives figures。published 是分词，公交使用情况的月度 figures 指数据，句中没有图号。"
        },
        {
          "prompt": "【自拟】A ministry publishes a treaty text and a report of laboratory experiments on water quality. Under this unit’s classification by content, how do they differ?",
          "options": [
            "National versus regional",
            "Public versus confidential",
            "Administrative versus scientific and technical",
            "Preliminary versus final"
          ],
          "correct": 2,
          "why": "【自拟】同一发布者可以发布不同内容。按本单元分类，条约文本与水质实验报告分别对应行政类及科技类。其余选项在区分地域、流通权限或进度。（纸书 P40）"
        }
      ]
    },
    {
      "unit": 11,
      "focus": "【自拟】多家机构要按同一方法测试功耗，查 standard。只查某型号的功耗参数，读 product specifications。标准可以列出要求（requirements）或指南（guidelines），具体约束看条文。",
      "contrast": "【自拟】ISO 是制定标准的组织，ISO 9000 family 指质量管理标准系列。其中 ISO 9000 这项标准介绍基础和术语。表达符合某标准用 comply with a standard，满足一项要求用 meet a requirement。",
      "questions": [
        {
          "prompt": "【自拟】两家实验室想让不同品牌的功耗测试结果可比，最应共同采用什么？",
          "options": [
            "同一型号的产品规格表",
            "同一标准中的测试方法",
            "同一厂商的额定功率值"
          ],
          "correct": 1,
          "why": "【自拟】共同测试方法统一了测量步骤，便于比较。规格表只给特定型号的信息，额定功率是参数，二者都没有统一测量过程。"
        },
        {
          "prompt": "【自拟】翻译 ISO developed the ISO 9000 family of standards. 哪项保留了制定者和制定对象？",
          "options": [
            "国际标准化组织制定了 ISO 9000 系列标准。",
            "ISO 9000 委员会成立了国际标准化组织。",
            "国际标准化组织制定了名为 ISO 9000 的单项标准。"
          ],
          "correct": 0,
          "why": "【自拟】主语 ISO 是组织，宾语 family of standards 是一系列标准。把 ISO 9000 当委员会调换了角色，译成单项又漏了 family。"
        },
        {
          "prompt": "【自拟】核查报告要表达“这款设备符合该标准”。补全 The device ___ the standard.",
          "options": [
            "complies to",
            "complies for",
            "complies with"
          ],
          "correct": 2,
          "why": "【自拟】comply 与 with 搭配，单数主语 device 用 complies。to 可见于 conform to，for 可引出用途，两者都不能在这里接到 complies 后。"
        },
        {
          "prompt": "【自拟】One standard specifies dimensions and tolerances for a component. Another explains how laboratories should measure those dimensions. In the textbook’s classification by content, how do the two differ?",
          "options": [
            "Both specify manufacturing requirements.",
            "Both specify testing methods.",
            "The first specifies manufacturing requirements and the second a testing method.",
            "The first specifies a testing method and the second manufacturing requirements."
          ],
          "correct": 2,
          "why": "【自拟】规格与公差规定产品应达到什么要求，测量步骤规定怎样检验。按内容区分制造标准和方法标准，不能把测量对象与测量方法对调。（纸书 P45）"
        }
      ]
    },
    {
      "unit": 12,
      "focus": "【自拟】读论文首页，先看 title 交代主题还是陈述发现，再按姓名上标查所属机构（author affiliation）。第一作者看署名顺序，通讯作者看联系说明或脚注。",
      "contrast": "【自拟】描述性标题点题，陈述性标题给出发现，疑问式标题提出问题。主副标题组成的复合标题看结构。判断前先确认题目问的是表达功能还是结构。",
      "questions": [
        {
          "prompt": "【自拟】研究发现短休息能提高本次测试的准确率。哪条标题直接陈述了这个发现？",
          "options": [
            "Brief Breaks and Test Accuracy",
            "Do Brief Breaks Improve Test Accuracy?",
            "Brief Breaks Improve Test Accuracy"
          ],
          "correct": 2,
          "why": "【自拟】陈述句用 improve 给出了发现。and 只把两个主题并列，Do 引出的问句保留了问题，均未直接作答。"
        },
        {
          "prompt": "【自拟】署名依次是 Lin²、Wu¹*。机构 1 是工程学院，机构 2 是医学院，脚注明确星号指通讯作者。哪条登记正确？",
          "options": [
            "第一作者 Lin 属医学院，通讯作者 Wu 属工程学院。",
            "第一作者 Wu 属工程学院，通讯作者 Lin 属医学院。",
            "第一作者 Lin 属工程学院，通讯作者 Wu 属医学院。"
          ],
          "correct": 0,
          "why": "【自拟】署名顺序决定 Lin 在首位，脚注把 Wu 标为通讯作者。用星号判第一作者会交换角色，按姓名先后分配机构则忽略了上标 2 和 1。"
        },
        {
          "prompt": "【自拟】标题 Reading on Screens: A Study of Eye Movements 按主副标题结构如何判定？",
          "options": [
            "复合式，后半补充研究内容。",
            "疑问式，后半提出研究问题。",
            "陈述式，后半报告主要发现。"
          ],
          "correct": 0,
          "why": "【自拟】冒号把主标题与补充研究内容的副标题连接起来。后半是名词短语，既没提出问句，也没陈述眼动发生了什么变化。"
        },
        {
          "prompt": "【自拟】Which title has both a question as its main title and a subtitle describing the study design?",
          "options": [
            "Reading on Paper: Does It Affect Recall?",
            "Does Paper Improve Recall? A Randomized Classroom Trial",
            "Paper Improves Recall: A Randomized Classroom Trial",
            "Does Reading on Paper Improve Recall in a Classroom Trial?"
          ],
          "correct": 1,
          "why": "【自拟】B 的第一部分提出问题，第二部分说明随机课堂试验。A 的问题在副标题，C 的主标题直接陈述发现，D 只有一个完整疑问句。（纸书 P49）"
        }
      ]
    },
    {
      "unit": 13,
      "focus": "【自拟】把 abstract 拆成五问。为什么重要（Background）？研究什么（Problem，含研究目的和假设）？如何做（Method）？观察到什么（Result）？据此能推断什么（Conclusion）？比较两句：甲组多记住四个词是结果，间隔复习可能有助于记忆是结论。",
      "contrast": "【自拟】按内容，报道性摘要（informative）给出发现，指示性摘要（indicative）提示范围。按版式，有明确分项小标题的叫结构式（structured）。两种判断可同时成立。",
      "questions": [
        {
          "prompt": "【自拟】摘要分为 Methods、Results 等小标题，且报告了两组试验后的成绩差异及结论。按内容和版式，应如何同时归类？",
          "options": [
            "指示性摘要、结构式摘要",
            "报道性摘要、结构式摘要",
            "报道性摘要、图形摘要"
          ],
          "correct": 1,
          "why": "【自拟】报告结果与结论支持报道性，Methods、Results 等小标题支持结构式。题干没有描述用图概括研究。"
        },
        {
          "prompt": "【自拟】摘要已有四句，依次交代长期记忆的重要性、比较分段与集中复习的目的、等时分组步骤、分段组一周后平均得分更高的结果。哪句能补上与结果一致的结论？",
          "options": [
            "我们把学习者随机分到两个组。",
            "一周后甲组平均多答对三道题。",
            "结果提示分段复习或有助于保持记忆。"
          ],
          "correct": 2,
          "why": "【自拟】已有背景、问题、方法、结果，缺的是解释发现意义的结论。“随机分组”仍属方法，“多答对三道题”仍在报结果。"
        },
        {
          "prompt": "【自拟】摘要只介绍了研究主题、对象和收集数据的办法。要知道哪种教学法效果更好，还得读正文。按内容更接近哪类？",
          "options": [
            "指示性摘要，说明研究范围。",
            "报道性摘要，给出效果差异。",
            "图形摘要，用图展示研究过程。"
          ],
          "correct": 0,
          "why": "【自拟】摘要指明了研究范围，符合 indicative 的特征。题中明确效果差异还要查正文，不能说已报告结果。提到方法也不能推出用了图形。"
        },
        {
          "prompt": "【自拟】摘要写道 Reading time was correlated with test scores. 哪句既准确又没有额外推断？",
          "options": [
            "阅读时间越长一定会提高成绩。",
            "测试成绩越高一定会延长阅读时间。",
            "阅读时间与测试成绩之间存在相关性。"
          ],
          "correct": 2,
          "why": "【自拟】was correlated with 只说明相关，连相关方向都未给出。把阅读时间当原因或把成绩当原因，都擅自补入正向因果关系。"
        },
        {
          "prompt": "【自拟】An abstract ends with two sentences: 'Under the new schedule, the average waiting time fell from eleven minutes to five. The schedule may therefore be worth adopting at busy clinics.' Which functions do they serve, respectively?",
          "options": [
            "Method and result",
            "Conclusion and result",
            "Result and conclusion",
            "Problem and method"
          ],
          "correct": 2,
          "why": "【自拟】平均排队时间下降是观察结果。对新排班是否值得采用的判断给出这一发现的含义，属于结论。therefore 和 may 提示在据结果作有限推断。（纸书 P58）"
        }
      ]
    },
    {
      "unit": 14,
      "focus": "【自拟】引言按四步读。先确立领域（Establishing a territory），再回顾已有研究（Reviewing previous related research），接着指出空白（Establishing a niche），最后交代本研究如何回应（Occupying the niche）。",
      "contrast": "【自拟】little is known about 和 it remains unclear 常引出空白。few 或 rarely 表示很少，仍可有例外。this study aims to 后接动词原形，说的是目标。",
      "questions": [
        {
          "prompt": "【自拟】引言先说前人已测过当天成绩，接着写 Little is known about recall after a month. 后一句在做什么？",
          "options": [
            "确立记忆研究所属的领域。",
            "指出一个月后回忆表现的研究空白。",
            "报告本研究一个月后的成绩。"
          ],
          "correct": 1,
          "why": "【自拟】little is known about 意为所知甚少，把未知点落在一个月后的回忆表现。它比领域介绍更具体，也没有给出本研究的测量结果。"
        },
        {
          "prompt": "【自拟】研究空白是“以往两组练习总时长可能不等，难以分清复习安排的作用”。哪项设计最直接回应？",
          "options": [
            "让两组练习总时长相同，只改变复习安排。",
            "让两组复习安排相同，只改变练习总时长。",
            "让两组练习总时长不同，同时改变复习安排。"
          ],
          "correct": 0,
          "why": "【自拟】问题在于时长会干扰安排的比较，所以固定总时长、改变安排。固定安排只能考察时长，两者同时改变仍分不清差异来源。"
        },
        {
          "prompt": "【自拟】Previous studies have rarely checked whether the groups had equal practice time. 哪句保留了频率和疑问？",
          "options": [
            "前人从没检查过各组的练习时间是否相等。",
            "前人很少检查各组的练习时间是否相等。",
            "前人很少发现各组的练习时间确实相等。"
          ],
          "correct": 1,
          "why": "【自拟】rarely 表示很少，不能加强为从没。checked whether 是检查是否相等，“发现确实相等”把核查问题改成了核查结果。"
        },
        {
          "prompt": "【自拟】An introduction reads: 'Jones reported a gain in recall. However, Patel reported a decline under the same conditions.' What does the second sentence itself do?",
          "options": [
            "It states the present study’s purpose.",
            "It explains a new testing procedure.",
            "It explicitly identifies a question that no study has addressed.",
            "It contrasts two earlier findings."
          ],
          "correct": 3,
          "why": "【自拟】第二句仍在比较前人发现，属于文献回顾。however 能引出对照，单凭它不能断定句子已经明确指出研究空白，或交代本文目的和方法。（纸书 P63）"
        }
      ]
    },
    {
      "unit": 15,
      "focus": "【自拟】复述 Methods 时分清六项信息：材料、仪器、研究对象、步骤、数据收集、数据分析。单词表是材料（materials），计时器是测量工具（instruments），操作顺序是 procedure。",
      "contrast": "【自拟】P73 的研究分类要先看依据。研究目的、研究方法、资料来源是三个不同维度。自己访谈还是综合已有研究，看资料来源。逐人记录分数属数据收集，比较均值属数据分析。伦理审批由委员会作出，知情同意由参与者给出。",
      "questions": [
        {
          "prompt": "【自拟】实验员用秒表记录学习者读完一张词表的时间。按“参与者、材料、测量工具”排列，应选哪组？",
          "options": [
            "学习者、词表、秒表",
            "学习者、秒表、词表",
            "实验员、词表、秒表"
          ],
          "correct": 0,
          "why": "【自拟】被测的是学习者，阅读材料是词表，测量工具是秒表。交换词表和秒表混淆了刺激材料与计时工具，实验员承担记录工作。"
        },
        {
          "prompt": "【自拟】记录写着 After approval by the ethics committee, we explained the test and obtained informed consent from learners before data collection. 哪条时间线准确？",
          "options": [
            "参与者审批 → 说明测试 → 委员会同意 → 收集数据",
            "委员会审批 → 说明测试 → 收集数据 → 参与者同意",
            "委员会审批 → 说明测试 → 参与者同意 → 收集数据"
          ],
          "correct": 2,
          "why": "【自拟】after 把委员会审批放在前面，from learners 指明同意者，before 把同意放在收集之前。另两种排法分别调换了主体和最后两步。"
        },
        {
          "prompt": "【自拟】先逐人登记答题用时，再算各组平均用时。两步在 Methods 中分别归到哪一项？",
          "options": [
            "data analysis / data collection",
            "data collection / data analysis",
            "data collection / data collection"
          ],
          "correct": 1,
          "why": "【自拟】登记原始用时是收集，求均值是加工数据，属于分析。先分析后收集读反了动作，两步都判作收集则忽略了计算。"
        },
        {
          "prompt": "【自拟】Group X interviews commuters for its own study. Group Y synthesizes the findings of published travel surveys without collecting new responses. How do their sources of data differ?",
          "options": [
            "X conducts primary research and Y conducts secondary research.",
            "X conducts secondary research and Y conducts primary research.",
            "Both groups use only firsthand responses of their own.",
            "Both groups use only previously published findings."
          ],
          "correct": 0,
          "why": "【自拟】本题按资料来源分类。X 自行访谈取得一手材料，Y 综合他人已发表的调查结果。题中没有问研究目的或是否采用定量方法。（纸书 P73）"
        }
      ]
    },
    {
      "unit": 16,
      "focus": "【自拟】写 Results 先交代测试条件，再列观察数据，最后概括差异。respectively 提示按前文顺序配对。两组均值不同，只能据此写出差多少，统计显著性还须另有依据。",
      "contrast": "【自拟】increase from A to B 给起点和终点，increase by 给增量。百分率相减得到百分点（percentage points），再除以原百分率才是相对增幅。",
      "questions": [
        {
          "prompt": "【自拟】Groups B and A recalled 19 and 24 words on average, respectively. 哪句能直接从这组数据得到？",
          "options": [
            "乙组平均比甲组多记住五个词。",
            "甲组平均比乙组多记住五个词。",
            "甲组每人都比乙组每人多记住五个词。"
          ],
          "correct": 1,
          "why": "【自拟】按 B、A 的顺序，乙组 19，甲组 24，均值相差 5。说乙组更多颠倒了对应关系，均值也无法推出每个人的表现。"
        },
        {
          "prompt": "【自拟】答对率由 60% 升至 75%。分别按“百分点变化、相对增幅”填写，哪组正确？",
          "options": [
            "增加 15 个百分点，相对增长 15%。",
            "增加 25 个百分点，相对增长 15%。",
            "增加 15 个百分点，相对增长 25%。"
          ],
          "correct": 2,
          "why": "【自拟】75 − 60 得 15 个百分点，15 ÷ 60 得相对增幅 25%。把两项都写 15 忘了除以起点，把 25 写成百分点则交换了两种量。"
        },
        {
          "prompt": "【自拟】试验表中只有两组平均耗时，甲组 32 秒，乙组 37 秒。仅据此，Results 可以怎样写？",
          "options": [
            "甲组平均耗时比乙组少五秒。",
            "甲组平均耗时显著低于乙组。",
            "甲组因练习更充分而节省五秒。"
          ],
          "correct": 0,
          "why": "【自拟】两均值相减能得出五秒。“显著低于”需要统计检验等依据，“因练习更充分”提出了原因，两者都超出了这张表的信息。"
        },
        {
          "prompt": "【自拟】按本单元的排版示例，文中先出现第一幅图，接着出现第一张表。编号和说明位置怎么放？",
          "options": [
            "图 1 图注在下，表 1 表题在上。",
            "图 1 图注在上，表 1 表题在下。",
            "图 1 图注在下，表 2 表题在上。"
          ],
          "correct": 0,
          "why": "【自拟】图和表各自编号，首次出现都从 1 起，表 2 误用了连续混排。示例中图注在图下，表题在表上，把两处对调会读错 above 和 below。"
        },
        {
          "prompt": "【自拟】A completed experiment is described in a paper. Which wording presents the figure as available to readers now and the change as an event that happened last year?",
          "options": [
            "Figure 2 showed that costs fall last year.",
            "Figure 2 shows that costs fell last year.",
            "Figure 2 shows that costs have fallen last year.",
            "Figure 2 show that costs fell last year."
          ],
          "correct": 1,
          "why": "【自拟】当前可见的图用单数谓语 shows。明确结束的时间 last year 要搭配 fell。C 误用现在完成时，D 主谓不一致，A 时间关系颠倒。（纸书 P85）"
        }
      ]
    },
    {
      "unit": 17,
      "focus": "【自拟】Discussion 分三步。先回顾研究，再巩固结果，最后说明局限与后续方向。巩固结果可以直接报告结果、解释意义、对比前人或提出其他解释。结果和讨论可以合写。be consistent with 表示与以往发现相符，may be attributed to 引出一种可能的原因。",
      "contrast": "【自拟】limitation 限定目前能说到哪里，implication 说明能从中得到什么启示。account for the difference 说解释差异，account for 30% 说占比。",
      "questions": [
        {
          "prompt": "【自拟】结果已写“甲组平均快五秒”。讨论部分想提出一种解释，又不把它写成定论，选哪句？",
          "options": [
            "Group A finished five seconds faster on average.",
            "Prior training fully explains the difference.",
            "Prior training may account for the difference."
          ],
          "correct": 2,
          "why": "【自拟】may account for 把既往训练作为可能的解释。fully explains 断言完全解释了差异，five seconds faster 只重复观察结果，没有回答为什么。"
        },
        {
          "prompt": "【自拟】报告写着 Older learners accounted for 30% of the sample. Age may account for the gap. 两处 account for 分别怎么译？",
          "options": [
            "占、可能解释",
            "解释、可能占",
            "占、完全解释"
          ],
          "correct": 0,
          "why": "【自拟】30% 是份额，the gap 是待解释的差距。先译解释、后译占，混淆了两个宾语。译成完全解释又抹去了 may 的不确定性。"
        },
        {
          "prompt": "【自拟】Not all parks cool nearby streets to the same extent. 哪条解读保留了否定范围？",
          "options": [
            "所有公园都无法让附近街道降温。",
            "各公园对附近街道的降温程度并不都相同。",
            "任意两座公园对街道的降温程度都不同。"
          ],
          "correct": 1,
          "why": "【自拟】not all 否定的是全部同等程度降温。“都无法降温”否定了作用本身，“任意两座都不同”又排除了部分公园效果相同的可能。"
        },
        {
          "prompt": "【自拟】The Discussion has attributed a score difference to extra practice. Which sentence offers another possible explanation for that difference?",
          "options": [
            "The second group scored six points higher.",
            "The difference matches the pattern reported by Lee.",
            "Future studies should repeat the test with new readers.",
            "Prior familiarity with the words may also explain the difference."
          ],
          "correct": 3,
          "why": "【自拟】may also explain 引入另一种可能原因，属于巩固结果时的解释。A 报告差异，B 比较前人结果，C 提出后续方向。（纸书 P99）"
        }
      ]
    },
    {
      "unit": 18,
      "focus": "【自拟】写结论先回扣研究问题和核心主张，概括主要发现，再说明发现的意义，提出未来方向。若从领域问题入手，可按“指出问题、提出方案、评价效果”组织。",
      "contrast": "【自拟】summarize 要保留样本和测试条件，generalize 涉及能否推广。future research 侧重未来方向，further research 侧重继续深入。没有实测的时间点可写成待研究的问题。",
      "questions": [
        {
          "prompt": "【自拟】两组各练 20 分钟，分段组在两天后的测试中平均多答对两题，未做后续测试。哪句结论最稳妥？",
          "options": [
            "练习同为 20 分钟时，分段组两天后的平均成绩更好。",
            "练习同为 20 分钟时，分段组一个月后仍有同等优势。",
            "无论练习时长如何，分段组两天后的平均成绩都更好。"
          ],
          "correct": 0,
          "why": "【自拟】只测过同为 20 分钟、两天后这组条件。一个月后的优势没有测量，“无论练习时长”则推广到了未比较的时长。"
        },
        {
          "prompt": "【自拟】研究只招募了大学生，作者写道 Future research could test the method with children. 这句话承担什么作用？",
          "options": [
            "概括儿童组已测得的研究结果。",
            "提出未来可在儿童群体中检验。",
            "说明结论已经推广到儿童群体。"
          ],
          "correct": 1,
          "why": "【自拟】future 和 could 把儿童测试放在展望中。研究没有儿童组的数据可概括，也尚未验证向儿童推广的可行性。"
        },
        {
          "prompt": "【自拟】结论写道 We identify a delay, propose a new schedule and evaluate how well it works. 最后一步评价的是什么？",
          "options": [
            "延误问题有多严重。",
            "新时间安排效果如何。",
            "研究目标设定得怎样。"
          ],
          "correct": 1,
          "why": "【自拟】三个动作依次是找问题、提方案、评方案。it 指前面的 a new schedule。延误是待解决的问题，研究目标并未作为评价对象出现。"
        },
        {
          "prompt": "【自拟】Which recommendation in a Conclusion proposes a practical use of an existing finding rather than a new investigation?",
          "options": [
            "Clinics could use this checklist at intake to flag missing records.",
            "A larger trial could test whether the gain lasts a year.",
            "Researchers could compare the checklist across age groups.",
            "A follow-up study could measure effects on waiting time."
          ],
          "correct": 0,
          "why": "【自拟】A 指出已有工具在门诊登记时的实际用途。B、C、D 还要检验、比较或测量新的问题。不能仅靠 could 判断是在谈应用还是后续研究。（纸书 P109）"
        }
      ]
    },
    {
      "unit": 19,
      "focus": "【自拟】按本单元的常见顺序，致谢（Acknowledgements）在结论之后、参考文献之前。读致谢先配对提供者和帮助内容，经费是 financial support，技术协助是 technical assistance。",
      "contrast": "【自拟】thank A for doing B 和 express gratitude to A for B 都向 A 致谢。grant 在 a research grant 中指一笔资助。获得经费并不自动代表资助方赞同作者观点。",
      "questions": [
        {
          "prompt": "【自拟】致谢中想表达“感谢实验员校准设备”。哪一种写法准确？",
          "options": [
            "We thank the technicians to calibrate the equipment.",
            "We thank the technicians for calibrate the equipment.",
            "We thank the technicians for calibrating the equipment."
          ],
          "correct": 2,
          "why": "【自拟】thank 后接感谢对象，for 后用动名词 calibrating。to calibrate 把致谢缘由写成了不定式，for calibrate 又在介词后误用了动词原形。"
        },
        {
          "prompt": "【自拟】The foundation provided a grant, and the lab staff repaired the sensors. 应怎样归类两方支持？",
          "options": [
            "基金会提供经费，实验室人员提供技术协助。",
            "基金会提供技术协助，实验室人员提供经费。",
            "基金会和实验室人员共同提供了研究经费。"
          ],
          "correct": 0,
          "why": "【自拟】a grant 指一笔资助，维修传感器属于技术工作。对调两方会把出资者当维修者，将两方都列为出资者也误读了 repaired。"
        },
        {
          "prompt": "【自拟】The authors’ views do not necessarily reflect those of the sponsor. 哪种译法合适？",
          "options": [
            "作者的观点一定与资助方的观点不同。",
            "作者的观点一定能代表资助方的观点。",
            "作者的观点不一定代表资助方的观点。"
          ],
          "correct": 2,
          "why": "【自拟】those 代指 views，not necessarily 表示不一定。说一定不同排除了可能一致，说一定代表又漏掉了否定。"
        },
        {
          "prompt": "【自拟】An acknowledgement reads, 'The River Foundation supported the study through grant RF-21. We thank Lin for checking the transcripts.' Which entry records the funder, award identifier and task in that order?",
          "options": [
            "Lin / RF-21 / funding the study",
            "RF-21 / River Foundation / checking transcripts",
            "River Foundation / RF-21 / checking transcripts",
            "River Foundation / Lin / issuing RF-21"
          ],
          "correct": 2,
          "why": "【自拟】机构是 River Foundation，RF-21 是资助编号，Lin 做的是核对记录。姓名、机构与编号不能互相替换。（纸书 P118）"
        }
      ]
    },
    {
      "unit": 20,
      "focus": "【自拟】从正文的 in-text citation 找到文末 reference list 中的完整条目。直接引用原话和用自己的话转述（paraphrase）都要标来源。期刊信息 8(4) 表示第 8 卷第 4 期。",
      "contrast": "【自拟】按本单元示例，APA 正文常标姓氏与年份，IEEE 用方括号编号并按首次引用排序。MLA 若已在句中写出作者姓氏，括号内可只标页码。",
      "questions": [
        {
          "prompt": "【自拟】你读完一篇文章，用全新的措辞概括其观点。按本单元的引用原则，应如何处理？",
          "options": [
            "正文标明来源，文末列出对应条目。",
            "只在文末列条目，正文不标明来源。",
            "给改写句加引号，作为原作者原话。"
          ],
          "correct": 0,
          "why": "【自拟】转述仍借用了别人的观点，须用正文标注指向文末条目。仅列文末条目难以定位所用观点，把改写句加引号则误称逐字引用。"
        },
        {
          "prompt": "【自拟】一篇用 IEEE 格式的文章依次引用文献甲、乙、甲、丙，此前没有引文。正文标号应如何排列？",
          "options": [
            "[1]、[2]、[3]、[4]",
            "[1]、[2]、[1]、[3]",
            "[1]、[2]、[1]、[4]"
          ],
          "correct": 1,
          "why": "【自拟】首次出现才分配新编号。甲再次出现沿用 [1]，所以逐次递增不对。丙是第三个不同来源，用 [3]，用 [4] 就跳过了一个编号。"
        },
        {
          "prompt": "【自拟】某文作者姓 Lin，发表于 2024 年，所用内容在第 18 页。按本单元示例，转述时采用 APA 括号式文内引用，选哪项？",
          "options": [
            "(Lin 18)",
            "(Lin, 18)",
            "(Lin, 2024)"
          ],
          "correct": 2,
          "why": "【自拟】APA 此处取姓氏 Lin 和年份 2024。Lin 18 是 MLA 常用的姓氏加页码。Lin, 18 虽有逗号，仍把页码放到了年份的位置。"
        },
        {
          "prompt": "【自拟】你在参考文献表中看到期刊信息 12(3), 45–52。馆藏检索的卷、期两栏怎么填？",
          "options": [
            "第 12 卷，第 3 期。",
            "第 3 卷，第 12 期。",
            "第 12 卷，第 45 期。"
          ],
          "correct": 0,
          "why": "【自拟】括号前的 12 是 volume，括号内的 3 是 issue。把 3 写成卷号交换了位置，45 是起始页码，不能填进期号栏。"
        },
        {
          "prompt": "【自拟】A passage cites a source as '(Lin, 2021)'. Its full entry includes the name of an IEEE conference. Among APA, MLA and IEEE, what is the best clue to the in-text citation style here?",
          "options": [
            "The conference name points to IEEE.",
            "The surname and year point to APA.",
            "The surname without a page number points to MLA.",
            "The conference date points to IEEE."
          ],
          "correct": 1,
          "why": "【自拟】按本单元三个体系辨认，正文的姓氏和年份对应 APA。会议名称里出现 IEEE 不代表正文采用编号制，2021 也不能在这里当成 MLA 页码。（纸书 P128）"
        }
      ]
    }
  ]
  // Reviewed source c7def17e / gpt024 (paper.js).
  const paper={
  "id": "paper-a",
  "title": "英语科技文献阅读 · 原创模拟卷 A",
  "minutes": 120,
  "scope": "复习范围为 Unit 1–20。练习涵盖单选、课外科技阅读、中译英、英译中和英文总结。实际考试范围以课程说明为准。",
  "notice": "本卷为原创练习，阅读数据与两段翻译均为自拟。每篇 5 题、总结指定 Passage C 并写 80–100 词，均为模拟设定。考前请回课本练原段，正式要求以试卷为准。",
  "timing": "建议用时为单选 18 分钟、阅读 48 分钟、翻译合计 28 分钟、总结 20 分钟、核查 6 分钟。",
  "instructions": [
    "Choose the best answer to each question.",
    "Read each passage and choose the best answer based on the text."
  ],
  "questions": [
    {
      "id": 1,
      "stem": "A library subscribes to a publication that releases four issues a year under one continuing title. Each issue collects papers by different research teams. Which term refers to the publication as a whole?",
      "options": [
        "A research article",
        "A subject index",
        "An edited monograph",
        "An academic journal"
      ],
      "answer": "D",
      "explanation": "固定刊名下分期发行，每期收多篇文章。article 只指其中一篇。",
      "unit": 2,
      "unitTitle": "Journals",
      "unitPage": 11,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 2,
      "stem": "An abstract contains the sentence “We set out to determine whether background noise changes the way listeners estimate distance.” In the textbook’s five-part framework for abstracts, which part does the sentence express?",
      "options": [
        "Background",
        "Problem",
        "Method",
        "Conclusion"
      ],
      "answer": "B",
      "explanation": "set out to determine 表示研究想弄清的问题。按教材五要素，目的放在 Problem 下。句子还没有交代如何测量。",
      "unit": 13,
      "unitTitle": "Abstract",
      "unitPage": 55,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 3,
      "stem": "A reporter interviews two engineers, describes a recent discovery for general readers and links to the team’s paper. What has the reporter most likely written?",
      "options": [
        "A technical report",
        "A research article",
        "A product specification",
        "A science news story"
      ],
      "answer": "D",
      "explanation": "写作者是记者，受众是公众，文章指向另一个原始研究来源。",
      "unit": 7,
      "unitTitle": "Science news",
      "unitPage": 32,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 4,
      "stem": "A document identifies the inventor, discloses a design and includes numbered claims defining the protection sought for an invention. What kind of document is it?",
      "options": [
        "A product catalog",
        "A testing standard",
        "A patent application",
        "A project progress report"
      ],
      "answer": "C",
      "explanation": "识别 inventor 和 numbered claims。此处说的是申请中寻求的保护，未说明已获授权。",
      "unit": 8,
      "unitTitle": "Patents",
      "unitPage": 35,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 5,
      "stem": "In an introduction, a review of earlier work ends with “However, little is known about how these tools perform outside the laboratory.” What does this sentence do in the four-move framework?",
      "options": [
        "It introduces the general importance of a field.",
        "It announces the present study’s design.",
        "It reports a major finding of the present study.",
        "It identifies a gap that motivates further work."
      ],
      "answer": "D",
      "explanation": "little is known 指出已有工作尚未解释的问题，属于四步结构的第三步。第四步才说本文准备怎样研究。",
      "unit": 14,
      "unitTitle": "Introduction",
      "unitPage": 63,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 6,
      "stem": "You need the collected papers presented at a specific academic meeting, including contributions that never became journal articles. Which source would you check first?",
      "options": [
        "The conference program",
        "The conference proceedings",
        "The journal’s annual index",
        "The meeting’s call for papers"
      ],
      "answer": "B",
      "explanation": "proceedings 收会议论文，program 列日程，call for papers 用来征稿。",
      "unit": 4,
      "unitTitle": "Conference documents",
      "unitPage": 22,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 7,
      "stem": "A study found that a new design reduced energy use in two buildings in one city. Which sentence would best conclude the paper?",
      "options": [
        "The design may reduce energy use in similar buildings, but wider tests are needed.",
        "Building energy consumption has attracted growing attention over the past decade.",
        "The second building was monitored twice a day throughout the winter.",
        "Building owners in every climate can now expect the same level of savings."
      ],
      "answer": "A",
      "explanation": "观察只涉及一座城市的两栋楼。A 把推论限定在类似建筑，保留 may 并提出扩大验证。D 却断言所有气候下都能获得相同的节能效果。",
      "unit": 18,
      "unitTitle": "Conclusion",
      "unitPage": 108,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 8,
      "stem": "Several independent labs want to test different brands of glass under comparable conditions. They agree to follow a common procedure issued by a recognized standards body. What are they following?",
      "options": [
        "A manufacturer’s data sheet",
        "A laboratory’s progress report",
        "A supplier’s operating manual",
        "A testing standard"
      ],
      "answer": "D",
      "explanation": "关键是不同实验室共同遵循、由标准机构发布的测试规范。",
      "unit": 11,
      "unitTitle": "Standards",
      "unitPage": 43,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 9,
      "stem": "In a paper with separate Results and Discussion sections, which sentence most clearly reports an observation without explaining it?",
      "options": [
        "The rise may reflect a change in the material’s surface.",
        "To measure the rise, we placed a probe in each sample.",
        "The median temperature rose from 19 °C to 23 °C.",
        "The rise supports the view that our original model was incomplete."
      ],
      "answer": "C",
      "explanation": "C 只报观察值。A 推测原因，B 说明操作，D 解释理论含义。",
      "unit": 16,
      "unitTitle": "Results",
      "unitPage": 85,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 10,
      "stem": "Which source would most directly allow a reader to examine the first published account of an experiment and the data its authors collected?",
      "options": [
        "A textbook explaining the method",
        "A review comparing ten related studies",
        "The team’s original research article",
        "A subject encyclopedia entry"
      ],
      "answer": "C",
      "explanation": "第一手实验记录及其数据指向原始研究论文。综述有助于了解全貌，但需要继续追溯。",
      "unit": 1,
      "unitTitle": "Introduction of scientific literature",
      "unitPage": 2,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 11,
      "stem": "On an article’s first page, small numbers after the authors’ names match numbers before university and institute names. What do these numbers primarily indicate?",
      "options": [
        "The affiliation or affiliations of each author",
        "The order in which the authors joined the project",
        "The proportion of work completed by each author",
        "The number of publications by each author"
      ],
      "answer": "A",
      "explanation": "姓名后的上标与机构前编号一一对应。一个作者可以关联多家机构。",
      "unit": 12,
      "unitTitle": "Title and author affiliation",
      "unitPage": 48,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 12,
      "stem": "An engineer must confirm the input voltage range, dimensions and measurement tolerance of one particular sensor model. Which document from the manufacturer is most directly useful?",
      "options": [
        "Its annual research report",
        "Its press release about the sensor",
        "Its product specification sheet",
        "Its patent on the sensing principle"
      ],
      "answer": "C",
      "explanation": "单一产品型号的尺寸、允许误差和输入要求由规格表直接给出。",
      "unit": 9,
      "unitTitle": "Product specifications",
      "unitPage": 38,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 13,
      "stem": "The authors want to thank a technician for preparing samples. The technician is not an author. Which section best suits this statement of gratitude?",
      "options": [
        "References",
        "Acknowledgments",
        "Author affiliations",
        "Keywords"
      ],
      "answer": "B",
      "explanation": "题干已说明技术员未列为作者，目的在于致谢。References 用于列出处。",
      "unit": 19,
      "unitTitle": "Acknowledgements",
      "unitPage": 116,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 14,
      "stem": "A scholar develops one sustained argument about the history of a particular engineering method over nine chapters. The book is a detailed treatment of that single subject. What is it most likely to be?",
      "options": [
        "A collection of conference papers",
        "A general encyclopedia",
        "A scholarly monograph",
        "A journal issue"
      ],
      "answer": "C",
      "explanation": "九章围绕单一主题展开连续论证，符合学术专著。判断依据是主题和论证方式。",
      "unit": 3,
      "unitTitle": "Monographs",
      "unitPage": 19,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 15,
      "stem": "Which feature most clearly identifies a document as a graduation paper, such as a master’s thesis?",
      "options": [
        "It has been accepted by a journal after peer review.",
        "It is submitted to a university to meet a degree requirement.",
        "It includes a list of technical terms and references.",
        "It is presented to an audience at a professional meeting."
      ],
      "answer": "B",
      "explanation": "为满足学位要求向大学提交，是最有区分度的信息。参考文献和会议展示都不专属于学位论文。",
      "unit": 5,
      "unitTitle": "Graduation papers",
      "unitPage": 25,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 16,
      "stem": "Which question is most appropriate when reading the Discussion section?",
      "options": [
        "How do the authors account for a finding that differs from earlier studies?",
        "Which institution is named after the second author’s name?",
        "Where can I find the full details of the source cited as [12]?",
        "Which exact settings were entered before the test began?"
      ],
      "answer": "A",
      "explanation": "account for 在此指解释，作者需要解释为什么与既有研究出现差异。",
      "unit": 17,
      "unitTitle": "Discussion",
      "unitPage": 98,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 17,
      "stem": "A national statistics office releases its annual population bulletin. A newspaper later reports on the bulletin. If documents are classified by issuing body, what is the original bulletin?",
      "options": [
        "A newspaper article",
        "A government publication",
        "A commercial data sheet",
        "An academic dissertation"
      ],
      "answer": "B",
      "explanation": "题干指定按发布主体分类。统计公报由政府机构发布，后续新闻报道另算。",
      "unit": 10,
      "unitTitle": "Government publications",
      "unitPage": 40,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 18,
      "stem": "Two independent teams want to repeat a study. Which addition to its Methods section would most improve their chances of doing so?",
      "options": [
        "The selection criteria, equipment settings and sequence of measurements",
        "A broader account of competing theories about the phenomenon",
        "A fuller explanation of why the findings matter to industry",
        "A shorter account of the most surprising numerical results"
      ],
      "answer": "A",
      "explanation": "对方要重做实验，需要知道样本如何选、仪器如何设、按什么顺序测。",
      "unit": 15,
      "unitTitle": "Methods",
      "unitPage": 72,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 19,
      "stem": "Which document would most likely give a project sponsor a detailed account of tests performed, failures encountered and work completed during a contract period?",
      "options": [
        "A technical progress report",
        "An invitation to a symposium",
        "A research proposal for the next funding cycle",
        "A public notice announcing a new product"
      ],
      "answer": "A",
      "explanation": "向项目资助方交代一个合同阶段的测试、失败和进展。proposal 关注拟开展的工作。",
      "unit": 6,
      "unitTitle": "Technical reports",
      "unitPage": 29,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 20,
      "stem": "In a numbered citation system, a sentence ends with “[7]”. You need the article’s title, journal, year and page range. What should you do?",
      "options": [
        "Count seven sentences from the start of the paragraph.",
        "Look for the seventh author in the author list.",
        "Read the seventh note in the acknowledgments.",
        "Find entry 7 in the reference list."
      ],
      "answer": "D",
      "explanation": "数字引文指向文后条目编号。依该题约定，方括号中的 7 对应第 7 条文献。",
      "unit": 20,
      "unitTitle": "References",
      "unitPage": 119,
      "passage": null,
      "paragraphs": [],
      "evidence": []
    },
    {
      "id": 21,
      "stem": "Why does the author mention the pencil line in paragraph 1?",
      "options": [
        "To explain why the museum should photograph fewer works",
        "To show that pencil is more durable than ink",
        "To illustrate how a barely visible detail can provide evidence",
        "To suggest that every altered design is valuable"
      ],
      "answer": "C",
      "explanation": "第 1 段以铅笔线说明细微痕迹能揭示艺术家的改动。valuable 不等于“所有改动都提高价值”。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "A",
      "paragraphs": [
        1
      ],
      "evidence": [
        "A faint pencil line under a layer of ink can reveal that an artist changed a design."
      ]
    },
    {
      "id": 22,
      "stem": "In paragraph 3, what does “a distinction” refer to?",
      "options": [
        "A difference between two visitors’ ratings",
        "The difference in size between a phone and a monitor",
        "The difference in age between two drawings",
        "A difference in shade that separates a mark from the paper"
      ],
      "answer": "D",
      "explanation": "第 3 段前句说纸面和铅笔线被归入同一颜色组。消失的是两者之间的色差。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "A",
      "paragraphs": [
        3
      ],
      "evidence": [
        "a patch of paper and a faint line fall into the same group"
      ]
    },
    {
      "id": 23,
      "stem": "Why would enlarging the small file fail to solve the problem?",
      "options": [
        "Some information was discarded when the file was created.",
        "The museum does not let specialists use the enlargement tool.",
        "Large screens cannot display variations in the color of paper.",
        "The original drawing had already lost its pencil marks."
      ],
      "answer": "A",
      "explanation": "第 3 段说明放大只能放大保留下来的信息。被合并的颜色已无法由这份小文件复原。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "A",
      "paragraphs": [
        3
      ],
      "evidence": [
        "it cannot bring back a distinction that the file no longer records"
      ]
    },
    {
      "id": 24,
      "stem": "How does the final design balance competing needs?",
      "options": [
        "It gives specialists permanent access but restricts public access to weekends.",
        "It provides a quick overview and lets users request detail for selected areas.",
        "It replaces each drawing with two equally compressed copies.",
        "It sends the full master first and hides details until visitors request them."
      ],
      "answer": "B",
      "explanation": "第 4 段分开处理浏览和局部精看。D 把文件加载顺序倒过来了。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "A",
      "paragraphs": [
        4
      ],
      "evidence": [
        "it keeps a high-quality master and makes a small copy for browsing",
        "request that part of the master in greater detail"
      ]
    },
    {
      "id": 25,
      "stem": "Which test best reflects the principle in the last paragraph?",
      "options": [
        "Counting how many shades of white can be removed from a blank page",
        "Checking how quickly a page loads and whether readers can identify a known correction",
        "Asking designers to choose their favorite screen size",
        "Comparing the prices of two image storage systems"
      ],
      "answer": "B",
      "explanation": "第 5 段同时保留速度测试和查找修改痕迹的任务。B 同时测量这两个目标。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "A",
      "paragraphs": [
        5
      ],
      "evidence": [
        "It still measures loading time, but now asks trained readers to find known pencil marks as well."
      ]
    },
    {
      "id": 26,
      "stem": "What is the main weakness of the planner’s original comparison?",
      "options": [
        "The sensors recorded temperatures more often than necessary.",
        "The two routes attracted an equal number of volunteers.",
        "The places were usually observed at different times of day.",
        "The team used volunteers rather than professional mapmakers."
      ],
      "answer": "C",
      "explanation": "第 2 段两组人走路的时间不一致，地点差异和时段差异混在了一起。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "B",
      "paragraphs": [
        2
      ],
      "evidence": [
        "it effectively compares one place in the morning with another in the afternoon"
      ]
    },
    {
      "id": 27,
      "stem": "What does “this instrument’s bias” mean in paragraph 3?",
      "options": [
        "A volunteer’s preference for one of the two routes",
        "A consistent tendency for one device to give higher readings",
        "A lack of observations at a particular time of day",
        "An unpredictable change in weather during a walk"
      ],
      "answer": "B",
      "explanation": "第 3 段在同一地点仍稳定高出约一度，指向系统性偏差。C 是采样缺口。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "B",
      "paragraphs": [
        3
      ],
      "evidence": [
        "one instrument reads about one degree higher than the others when all of them are placed together in the shade"
      ]
    },
    {
      "id": 28,
      "stem": "Why did the volunteers exchange instruments?",
      "options": [
        "To increase the number of routes in the study",
        "To make the volunteers walk at exactly the same speed",
        "To prevent a particular device from being tied to one route",
        "To record the same route in both the morning and the evening"
      ],
      "answer": "C",
      "explanation": "第 4 段在下一轮交换仪器，降低某条路始终由同一偏高设备测量的风险。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "B",
      "paragraphs": [
        4
      ],
      "evidence": [
        "exchange instruments on the next round"
      ]
    },
    {
      "id": 29,
      "stem": "Which conclusion is supported by the follow-up exercise?",
      "options": [
        "Market Street is the cooler route in every season.",
        "The original temperature records should all be destroyed.",
        "Measuring at the same height removes every source of uncertainty.",
        "On matched afternoon walks, the temperature gap was smaller and sometimes reversed direction."
      ],
      "answer": "D",
      "explanation": "第 4 段中，两组同一时间出发，在相同高度携带同型号仪器，下一轮交换设备。这样测出的午后温差比原图小，有时冷热次序还会反转。第 3 段说明，校正仪器偏差无法补上缺失时段的观测。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "B",
      "paragraphs": [
        4
      ],
      "evidence": [
        "the difference between the two routes is much smaller and sometimes changes direction"
      ]
    },
    {
      "id": 30,
      "stem": "Which question can the original map most directly help answer?",
      "options": [
        "What temperatures did volunteers encounter as they followed their usual routines?",
        "Which route would be cooler at 3 p.m. on a day chosen next year?",
        "How much would planting trees change the two routes’ temperatures?",
        "Which route is preferred by people who did not take part?"
      ],
      "answer": "A",
      "explanation": "第 5 段承认原图仍能说明志愿者在日常活动中实际经历的温度。其余问题均需要额外数据。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "B",
      "paragraphs": [
        5
      ],
      "evidence": [
        "the temperatures the volunteers actually experienced during their normal week"
      ]
    },
    {
      "id": 31,
      "stem": "What makes the students’ scheduling idea possible in the initial model?",
      "options": [
        "The cars are parked for longer than they need to charge.",
        "Drivers are willing to take less energy each day.",
        "Each charging point can supply twice its usual power.",
        "Half the drivers agree to arrive after ten."
      ],
      "answer": "A",
      "explanation": "第 2 段停车四小时、充电只需两小时，时间差使错峰成为可能。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "C",
      "paragraphs": [
        2
      ],
      "evidence": [
        "needs two hours of charging",
        "All twenty drivers initially plan to stay until noon."
      ]
    },
    {
      "id": 32,
      "stem": "In the original comparison, which quantity stays the same under the new schedule?",
      "options": [
        "The number of cars charging at nine",
        "The maximum combined power drawn by the cars",
        "The time at which the last car finishes charging",
        "The total energy delivered to the cars"
      ],
      "answer": "D",
      "explanation": "第 2 段两方案都是 20 × 7 kW × 2 h = 280 kWh。峰值功率减半，总电量不变。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "C",
      "paragraphs": [
        2
      ],
      "evidence": [
        "In both cases the cars receive 280 kilowatt-hours of energy in total."
      ]
    },
    {
      "id": 33,
      "stem": "In the situation described in paragraph 3, what is the minimum combined power needed from eight to ten to meet all twelve early departures?",
      "options": [
        "70 kilowatts",
        "77 kilowatts",
        "84 kilowatts",
        "140 kilowatts"
      ],
      "answer": "C",
      "explanation": "第 3 段 12 辆车都只能充 8–10 点这两小时，需同时充电。12 × 7 kW = 84 kW。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "C",
      "paragraphs": [
        2,
        3
      ],
      "evidence": [
        "each car charges at a constant rate of seven kilowatts",
        "all twelve cars must now charge at once for the first two hours"
      ]
    },
    {
      "id": 34,
      "stem": "Why does the team propose recording unmet requests?",
      "options": [
        "To encourage drivers to leave at a fixed hour",
        "To check whether charging points are available at night",
        "To calculate the purchase price of a more powerful charger",
        "To reveal a cost to users that a low peak might hide"
      ],
      "answer": "D",
      "explanation": "第 4 段降低峰值可能以用户没充够电为代价。统计未满足的需求可暴露这一点。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "C",
      "paragraphs": [
        4
      ],
      "evidence": [
        "A low peak alone could make a service look successful even if it regularly disappointed its users."
      ]
    },
    {
      "id": 35,
      "stem": "Which statement best describes the status of the proposed system?",
      "options": [
        "It has reduced the campus’s total electricity consumption in a field trial.",
        "It offers a possible benefit whose size depends on actual driver schedules.",
        "It guarantees a full charge to any driver who reports a departure time.",
        "It has been rejected because early departures make scheduling impossible."
      ],
      "answer": "B",
      "explanation": "第 5 段 has yet to test 表示尚未实测。模型结论依赖真实离场时间，不能写成已实施的成效。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "C",
      "paragraphs": [
        5
      ],
      "evidence": [
        "The campus has yet to test the system in everyday use.",
        "How much of that time is genuinely available depends on the drivers."
      ]
    },
    {
      "id": 36,
      "stem": "What was missing from many of the club’s first clips?",
      "options": [
        "Evidence of how a bright spot developed before recording began",
        "A record of how much storage the camera used each night",
        "A measure of how the students rated the photographs",
        "Images taken after the brightness crossed the threshold"
      ],
      "answer": "A",
      "explanation": "第 2 段首帧已经很亮，无法看到触发前的变化过程。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "D",
      "paragraphs": [
        2
      ],
      "evidence": [
        "They cannot tell whether it appeared suddenly or grew brighter over several seconds."
      ]
    },
    {
      "id": 37,
      "stem": "What happens to an ordinary frame after eight seconds if no flash has been detected?",
      "options": [
        "It is added to a permanent record of every clear night.",
        "It is used to raise the brightness threshold automatically.",
        "A more recent frame takes its place in temporary memory.",
        "The camera sends it to the club for immediate inspection."
      ],
      "answer": "C",
      "explanation": "第 3 段临时存储只保留最近八秒，满后新画面覆盖最早的画面。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "D",
      "paragraphs": [
        3
      ],
      "evidence": [
        "each new frame replaces the oldest one"
      ]
    },
    {
      "id": 38,
      "stem": "What does “at the expense of” most nearly mean in paragraph 4?",
      "options": [
        "With financial support for",
        "At the cost of",
        "In preparation for",
        "With no need for"
      ],
      "answer": "B",
      "explanation": "第 4 段降低阈值可能捕获更多微弱事件，代价是需要人工检查更多片段。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "D",
      "paragraphs": [
        4
      ],
      "evidence": [
        "at the expense of saving many more clips for someone to inspect"
      ]
    },
    {
      "id": 39,
      "stem": "Why are some one-minute samples selected independently of the brightness rule?",
      "options": [
        "They allow the students to look for events the rule failed to select.",
        "They guarantee that all recordings contain at least one bright flash.",
        "They let the camera use a smaller temporary memory.",
        "They establish the exact number of flashes in a whole night."
      ],
      "answer": "A",
      "explanation": "第 5 段随机样本不依赖原有触发规则，能发现自动系统漏掉的事件。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "D",
      "paragraphs": [
        5
      ],
      "evidence": [
        "It can, however, expose a type of event that the automatic selection rule tends to miss."
      ]
    },
    {
      "id": 40,
      "stem": "Which statement best captures the difference between the two improvements?",
      "options": [
        "Both reduce storage by saving only the brightest events.",
        "Both replace automatic selection with continuous manual observation.",
        "The memory removes false alarms, while random sampling prevents cloudy nights.",
        "The memory adds context to selected events, while random sampling checks what was missed."
      ],
      "answer": "D",
      "explanation": "第 3 段解决已选事件缺少前情的问题，第 5 段检查哪些事件根本未被选中。",
      "unit": null,
      "unitTitle": null,
      "unitPage": null,
      "passage": "D",
      "paragraphs": [
        3,
        5
      ],
      "evidence": [
        "it copies those eight seconds into permanent storage",
        "It can, however, expose a type of event that the automatic selection rule tends to miss."
      ]
    }
  ],
  "passages": [
    {
      "id": "A",
      "title": "The line that almost disappeared",
      "paragraphs": [
        "Imagine a museum preparing twenty thousand drawings for an online exhibition. A visitor using a slow connection should not have to wait a minute for a single sketch. Yet a conservator, a specialist who studies and protects works of art, may want to examine the very marks that make a picture expensive to transmit. A faint pencil line under a layer of ink can reveal that an artist changed a design.",
        "The museum first proposes compressing each image as much as possible without making it look noticeably different from the original on a phone screen. Most of a drawing may consist of empty paper. In that area, recording each tiny variation in color costs space and may add little to a visitor’s experience. A program that groups nearly identical shades together can therefore produce a much smaller file.",
        "Trouble begins when a patch of paper and a faint line fall into the same group. The compressed picture may look perfectly clean. Enlarging it will make each remaining mark bigger, but it cannot bring back a distinction that the file no longer records. In a test, visitors give two versions of one sketch equally high ratings. Only a specialist notices that a small change in the angle of a hand can be traced in one version but not the other.",
        "The museum could simply send the largest available file to everyone. That would protect detail at the cost of making the collection harder to explore. Instead, it keeps a high-quality master and makes a small copy for browsing. A visitor who selects a region can request that part of the master in greater detail. An obvious control tells visitors that this option exists.",
        "The team also changes its test. It still measures loading time, but now asks trained readers to find known pencil marks as well. The useful question is no longer just how similar two images look. It is which questions a user can still answer with each one."
      ]
    },
    {
      "id": "B",
      "title": "An hour missing from the map",
      "paragraphs": [
        "A town wants to know which walking routes become uncomfortable on summer afternoons. Fixed weather stations are costly, so volunteers carry small temperature sensors on their usual walks. Each sensor automatically records a value and a location every minute. After a week, thousands of colored dots cover the town map. Market Street looks cooler than the riverside path. A planner suggests moving a popular walking tour to Market Street.",
        "Before the route changes, a student asks when the readings were taken. Most volunteers walk along Market Street to buy breakfast. The riverside path is popular after classes end. Although the map combines the observations into one picture, it effectively compares one place in the morning with another in the afternoon. More readings from the same routines would fill in the map without necessarily improving the comparison.",
        "The student also notices that one instrument reads about one degree higher than the others when all of them are placed together in the shade. The team can estimate and correct this instrument’s bias. That correction, however, cannot supply a missing afternoon on Market Street. A measurement error and a gap in the sampling schedule call for different remedies.",
        "In a follow-up exercise, pairs of volunteers start at the same time on the two routes. They use the same model of sensor, carry it at the same height and exchange instruments on the next round. They repeat the walks on several afternoons. In these matched observations, the difference between the two routes is much smaller and sometimes changes direction.",
        "The first map still has a purpose. It says something about the temperatures the volunteers actually experienced during their normal week. It is less useful for deciding what two groups would experience if they walked the two routes at the same hour. Both questions are reasonable, but a single map can make it surprisingly easy to confuse them."
      ]
    },
    {
      "id": "C",
      "title": "Can a campus move its electricity demand?",
      "paragraphs": [
        "At a university car park, a row of charging points stands empty at night. At eight in the morning, twenty drivers arrive within minutes of one another and plug in. The campus manager worries about the sudden demand for power. The drivers, by contrast, mainly care about whether their cars will be ready when they leave. A student team builds a simple model to see whether the difference between those priorities offers a solution.",
        "In the model, each car charges at a constant rate of seven kilowatts and needs two hours of charging. All twenty drivers initially plan to stay until noon. If every car starts at eight, the charging points together draw 140 kilowatts for two hours. The students propose a schedule. Ten cars charge from eight to ten, and the others from ten to noon. The highest combined demand falls to 70 kilowatts. In both cases the cars receive 280 kilowatt-hours of energy in total. The schedule changes when electricity is used.",
        "The model seems convincing until the students ask drivers a different question. What if some people need to leave early? Suppose twelve drivers must depart at ten and none can arrive before eight. Giving priority to those drivers is sensible, but all twelve cars must now charge at once for the first two hours. The original limit of 70 kilowatts no longer works if every driver is to receive a full charge.",
        "The team suggests letting drivers enter a departure time and revise it when plans change. If the system cannot meet a request within the preferred power limit, it should alert the driver early. The students also propose tracking how often people leave with less energy than requested. A low peak alone could make a service look successful even if it regularly disappointed its users.",
        "The campus has yet to test the system in everyday use. The model shows how managers can make use of a resource they might otherwise overlook. That resource is the time between a car’s arrival and the moment it needs to be ready. How much of that time is genuinely available depends on the drivers."
      ]
    },
    {
      "id": "D",
      "title": "Keeping the moments before a flash",
      "paragraphs": [
        "A student astronomy club wants to photograph brief flashes in the night sky. Leaving a camera running from dusk to dawn is easy. Storing high-resolution video from every clear night is harder. The club’s first program saves a clip whenever the brightness of a small region exceeds a fixed value. The clip starts as soon as the program makes that decision.",
        "On reviewing the first clips, students often find a bright spot in the opening frame. They cannot tell whether it appeared suddenly or grew brighter over several seconds. A camera that responds faster might reduce the delay between the decision and the first saved frame. It still could not show what happened before the brightness crossed the chosen threshold.",
        "To recover that history, the students let the camera write continuously to a small area of temporary memory. It holds only the most recent eight seconds of video. When it fills up, each new frame replaces the oldest one. If the program detects a flash, it copies those eight seconds into permanent storage and adds the following twelve seconds. Most of the night’s images are eventually lost, exactly as intended.",
        "This change produces more useful clips, but the list of events is still incomplete. A slowly moving cloud can brighten a large patch of sky and produce many unwanted recordings. Meanwhile, a faint flash that never crosses the threshold will leave no permanent record. Lowering the threshold might capture more of these faint events, at the expense of saving many more clips for someone to inspect.",
        "The club decides to save a few one-minute samples at times chosen at random, regardless of brightness. Students can watch these samples closely and compare the flashes they see with those recorded automatically over the same minutes. A small random sample cannot reveal exactly how many flashes occurred all night. It can, however, expose a type of event that the automatic selection rule tends to miss."
      ]
    }
  ],
  "writing": [
    {
      "id": 41,
      "title": "中译英",
      "instruction": "请将整段译成英文。保留原文中表示范围、建议和推断强度的词。",
      "prompt": "研究型论文的摘要能帮助读者判断一项研究是否与自己的工作相关。为了让读者迅速了解研究内容，作者通常会说明研究问题，简述所用方法，并报告主要发现。撰写结论时，作者应区分数据直接支持的发现与仍需进一步检验的解释。",
      "passage": null,
      "reference": "The abstract of a research article can help readers decide whether a study is relevant to their own work. To give readers a quick overview of the study, authors usually state the research problem, briefly describe the methods used and report the main findings. When writing the conclusion, authors should distinguish between findings directly supported by the data and explanations that still require further testing.",
      "checklist": [
        "第一句可写 The abstract can help readers decide，再接 whether 从句。与……相关用 be relevant to。",
        "第二句写清目的，交代三个并列动作 state、describe、report，保留 usually。语序可以调整。",
        "第三句先划清 A 和 B。A 是数据支持的发现，B 是仍需验证的解释。用 distinguish between A and B，注意 should 表建议。",
        "自查时允许同义改写。若译成“所有解释已被证实”，就改变了原文的证据强度。"
      ],
      "guide": []
    },
    {
      "id": 42,
      "title": "英译中",
      "instruction": "Translate the paragraph into Chinese.",
      "prompt": "A technical report may give a detailed account of an unsuccessful test. Such an account can be useful to a team planning a similar experiment, particularly when the report specifies the conditions under which the problem occurred. Without that information, readers may mistake a limitation of one experimental setup for a weakness of the method itself.",
      "passage": null,
      "reference": "一份技术报告可能会详细记录一次未成功的测试。这类记录可能对准备开展类似实验的团队有所帮助，尤其是在报告明确说明问题出现的条件时。缺少这些信息，读者就可能把某一种实验配置的局限误认为是方法本身的缺陷。",
      "checklist": [
        "give an account of 指叙述或记录。第二句的 Such an account 回指第一句的记录。",
        "can be useful 表示可能有帮助，particularly when 强调尤其在何种情况下有帮助。",
        "a team planning ... 中的 planning 修饰团队。under which ... 修饰条件，可译成“在什么条件下出现了问题”。",
        "mistake A for B 的方向是“把 A 误认为 B”。这里把特定配置的局限误当成普遍的方法缺陷。",
        "两处 may 都保留可能性。描述一次失败无法推出整套方法无效。"
      ],
      "guide": []
    },
    {
      "id": 43,
      "title": "英文总结",
      "instruction": "先读 Passage C，再用自己的话完成本卷总结。",
      "prompt": "Write an 80–100-word summary of Passage C in English. State the problem, explain how the schedule works, and describe the main limitation and the proposed response. Use your own words. Do not give personal opinions.",
      "passage": "C",
      "reference": "Students modeled a way to reduce peak charging demand on campus while keeping cars ready for departure. Since each car needed only two hours of a four-hour stay, two equal groups could charge in turn. This halved peak power without reducing the energy delivered. If many drivers left early, the power limit could prevent some cars from receiving enough energy. The team proposed letting drivers update departure times, warning them of conflicts and monitoring unmet requests. The system has yet to be tested in daily use.",
      "checklist": [
        "有无说明停车时间允许两组轮流充电？",
        "是否交代多人提前离开的影响，并说明至少一项应对建议？",
        "是否误把“功率峰值减半”写成“总用电量减半”？",
        "是否把模型写成了已经完成的校园实测？",
        "是否掺入自己的立场，或照抄了整段原文？",
        "是否达到题目要求的字数？考场按实际题干调整。"
      ],
      "guide": [
        "第 1 段的矛盾 · 大家同时充电，峰值高。用一句交代问题与研究对象。",
        "第 2 段的机制 · 停得久、充得短，可分批。保留一个有信息量的结果，区分 kW 和 kWh。",
        "第 3 段的限制 · 集中早走会破坏排程。省略 12 辆和具体钟点，写清因果。",
        "第 4 段的建议 · 出发时间可改、预警、未满足的需求。选有代表性的应对措施。",
        "第 5 段的边界 · 尚未实测。用 model、could、still needs testing 等避免夸大。"
      ]
    }
  ]
}
  // Reviewed source cb4305cb / gpt024 (guide.js).
  const guide={
  pages: [
    {"page":1,"scan":9,"unit":0,"title":"Part One","topic":"从十类文献开始","note":"Part One 扉页有一段总述。双向练标题下整段，先译学习 scientific literature（科技文献）对提升科技和信息素养的意义，再看 namely（即）后面列举的十类文献。遮住这串名词，按 Unit 2–11 的顺序默写，最后翻出它们对研究工作的帮助。","terms":["scientific literature · 科技文献","namely · 即"],"question":"复习时遇到 namely，后面通常接什么？请用三个英文名称示范。","answer":"namely 表示“即”，后文具体列明前面的概念。例如期刊 journals、专著 monographs、会议文献 conference documents。"},
    {"page":2,"scan":10,"unit":1,"title":"Introduction of scientific literature","topic":"科技文献有两套分类","note":"literature 在这里指某一领域已形成的文献整体。publication 指一项具体出版物。问研究来源时，实验、观察与实际记录支持的工作可以用 empirical 修饰。theoretical 则侧重理论推导和解释。两种工作都可以有原创成果。\n考形式时，在 Unit 2–11 的十类名称中选。考加工深度时，把作者做的事情说成一个动词。首次报告原始数据，归入 primary。比较和综合多项已有研究，归入 secondary。把已有知识组织成入门、查阅材料，典型例子归入 tertiary。按本教材口径答，个别学科对某些资料可能另有分类。\n你首次发布了一份测试两种背词方法的技术报告。按形式是 technical report，按加工深度是 primary literature。若另一个团队在期刊发表综述，对比你的报告及其他证据，这篇综述属于 secondary literature。journal 只告诉你刊物，不能替你判断每一篇文章。\n上部第 1 节第一段。先圈 comprise 的主语和宾语，再把关系从句提前作定语，最后分清研究性质和学科范围。若整句译成一长串“的”，就拆成两句。第二段可加练研究何时才算完整与传播有什么关系。\n下部第 2 节第二段。先译分类标准，再逐项补出三类材料各自的动作和例子。第 1 段练十类名称的拼写即可。译“按……分类”可以用 be classified according to，也可以把依据放句首，随后用 be divided into 接各类别。","terms":["scientific literature · 科技文献","scholarly · 学术的","empirical · 实证的","theoretical · 理论的","primary · 一次的","secondary · 二次的","tertiary · 三次的","disseminate · 传播","synthesize · 综合","processing depth · 加工深度"],"question":"一篇期刊文章比较、综合了 15 项既有研究，按加工深度属于哪类文献？","answer":"Secondary literature。题干重点是综合 15 项既有研究。发表载体不改变这一点。只看到“未采集新数据”并不能排除原创分析。"},
    {"page":3,"scan":11,"unit":1,"title":"Introduction of scientific literature","topic":"正式和简洁各管什么","note":"正式关注用词的语体，简洁关注字词是否都在传递信息。两个维度可以同时出现。把 got 换成 obtained，语体更正式。把 due to the fact that 换成 because，句子更紧凑。用长词堆满一句话未必更学术。\n01 标题后的总述段。拆出写作目的、依据、结论三个层次，再看 A、B 两小段如何落实。表格挑三组自己会用的词，注意 about 表示“大约”时才适合换成 approximately，表示“关于”时另选词。","terms":["formality · 正式性","conciseness · 简洁性","formal · 正式的","precise · 精确的","colloquial · 口语的","stylistic · 文体上的","circumlocution · 迂回表达"],"question":"把 We got the data in order to test the idea. 改成更正式、简练的一句。哪些改动属于精简？","answer":"We obtained the data to test the idea. obtained 改善语体，删掉 in order 实现精简。"},
    {"page":4,"scan":12,"unit":1,"title":"Introduction of scientific literature","topic":"说得直接，可以同时保留不确定性","note":"directness 说清主张，objectivity 把主张限制在证据支持的范围内。The data may indicate a delay. 说得直接，也保留了“可能”。图、表、公式等可承担部分表达任务。根据小标题回忆 P3 的两个特点，再补齐本页三个特点。\nD 小节整段。把作者要克制的几种倾向连成并列成分，再翻译这样做的原因。下半页 02 的 A 小节前两段可练“按照某一尺度划分”的表达，配合 P5 的两个表读。","terms":["directness · 直接性","objectivity · 客观性","bias · 偏见","jargon · 专业术语","non-verbal · 非言语的","morphological · 词法的","terminology · 术语"],"question":"Only a fool would reject this method. 最直接违反哪个要求？图表清楚就能自动解决这个问题吗？","answer":"客观性。人身评价替代了证据。图表也不能替这种评价提供合理依据。"},
    {"page":5,"scan":13,"unit":1,"title":"Introduction of scientific literature","topic":"同一个词在不同学科里怎么译","note":"先判断讨论的学科，再选词义。terminal 在车站、计算机和电路里可以分别指站点、终端和接线端。下一组术语的使用领域相对受限。选择题中看到一个陌生词，先看它是否跨领域出现。\n名词化就是让一个动作、性质或判断在句中承担名词的工作。The team evaluated the device. 可以压缩成 the team's evaluation of the device。谁在评估、评估谁都还在。\nB 标题后的定义段和作用段。先找“什么转化为什么”，再列出作者为什么这样写。向下接到词汇层面的三种办法，留意 P6 接着讲另外两种。","terms":["specific · 专门的","nominalization · 名词化","noun phrase · 名词短语","lexical · 词汇的","clausal · 分句的","compounding · 复合法"],"question":"把 The battery failed. 改成名词短语。把它放在一个句子中作主语。","answer":"The failure of the battery interrupted the test. 先把 failed 转为 failure，再明确电池是发生故障的对象。"},
    {"page":6,"scan":14,"unit":1,"title":"Introduction of scientific literature","topic":"看词形，还是看整块在句中做什么","note":"先看词。加后缀如 improve → improvement，词形不变但词性改变如 test the device → a test。再看一整块。What the team measured was the delay. 中，What 到 measured 共同占据主语的位置，不能把 what 译成问句。\n中部讲 conversion 的段落与分句名词化小节开头。用方括号圈出复杂主语或宾语，然后找句子的主要谓语。遇到形式主语 it，先检查真正的信息是否在句末的 that 从句里。","terms":["suffix · 后缀","conversion · 词性转换","clause · 从句","gerund · 动名词","infinitive · 不定式","suffixation · 加后缀构词"],"question":"Reducing noise improves accuracy. 这句话主语到哪个词结束？谓语为什么有 s？","answer":"主语是 Reducing noise，整体表示一件事，主句谓语用第三人称单数 improves。"},
    {"page":7,"scan":15,"unit":1,"title":"Introduction of scientific literature","topic":"把推断译成推断","note":"把 The new routine improves recall. 改成 The new routine may improve recall.，中文就要多出“可能”。限制语把作者的把握程度传递给读者。两个句子讨论的是同一件事，作者承担的断言强度不同。\nC 小节开头定义和紧随的目的段。可先译定义，再把目的段里的编号变成并列短语。看到 may、appear、likely、often，分别想清楚是可能性、推断还是频率。不要把所有词一律译成“可能”。","terms":["hedging · 谨慎限定","uncertainty · 不确定性","suggest · 提示","estimate · 估计","tend to · 倾向于","modal · 情态的","approximately · 大约","somewhat · 在一定程度上"],"question":"The findings suggest that shorter sessions may help. 如果把它译成“研究证明短时学习一定有效”，哪两处过强？","answer":"suggest 只表示提示，may 保留可能性。可译成“研究结果提示，缩短每次活动的时长或许有帮助”。"},
    {"page":8,"scan":16,"unit":1,"title":"Introduction of scientific literature","topic":"一般现在时为什么能谈旧论文","note":"判断时态要看句子正在做什么。描述今天仍成立的规律、论文现在主张的内容或仪器的一般功能，常用一般现在时。叙述某次实验实际发生了什么，转到 P9 的过去时。旧论文的年份本身不足以决定时态。\n03 的 A 小节，一般现在时标题下第一个说明段。把强调结论仍然有效的限定语保留下来。最上方两个词类要与 P7 一起读，它们仍在讨论限制语。","terms":["assumption · 假设","tendency · 趋势","syntax · 句法","tense · 时态","objective · 目标或客观的","apparatus · 仪器","valid · 仍然成立的"],"question":"The sensor measures pressure. 和 The sensor measured pressure for ten minutes yesterday. 分别回答什么问题？","answer":"前句回答仪器一般做什么。后句描述昨天一次有明确时长的操作。"},
    {"page":9,"scan":17,"unit":1,"title":"Introduction of scientific literature","topic":"按时间关系选动词","note":"先找参照点。last week 有明确终点，通常用一般过去时。since 2023 且延续到现在，可用现在完成时。比另一个过去事件更早完成，可用过去完成时。研究计划常见将来时，正在持续的动作可用进行时。研究目的可随叙述角度使用现在或过去时。\n页首一般过去时第一段，接着在原书找出方法和结果中的时间表达。对照本页完成时两段中的不同时间参照点。本页例句用来判断时间线，不需要把全部背景知识背下来。","terms":["previous · 先前的","proposal · 计划书","procedure · 步骤","perfect tense · 完成时","progressive tense · 进行时"],"question":"Last week, we ___ (test) the prototype. Since then, we ___ (repeat) the test twice.","answer":"tested 和 have repeated。过去事件有终点，随后的一段时间延续到现在。"},
    {"page":10,"scan":18,"unit":1,"title":"Introduction of scientific literature","topic":"被动、虚拟和祈使分别在做什么","note":"The results were recorded. 让读者先看记录对象。If the sample were larger, the estimate might change. 用假设条件讨论尚未发生的情况。Record the results. 是操作指令。Methods 里可以用被动突出步骤，产品说明里常见祈使。别把“常见”记成“必须”。\nD 小节第一段，用“通常省略……”“主要用于……”组织中文。选练上半页被动语态与实验步骤有关的一段。把这一页和 Unit 9 产品说明、Unit 15 方法放在一起复习。","terms":["passive voice · 被动语态","subjunctive mood · 虚拟语气","imperative sentence · 祈使句","hypothesis · 假设","omit · 省略","instruction · 指令"],"question":"把 We recorded the time. 分别改为强调记录对象的被动句和说明书中的指令。","answer":"The time was recorded. / Record the time."},
    {"page":11,"scan":19,"unit":2,"title":"Journals","topic":"刊物、单期与文章","note":"先分清 scientific journal（科技期刊）与刊内的单篇文章，再解释定期发表研究成果怎样方便同行审视和讨论。双向练第 1 节两段，先找定义，再找用途，注意 periodical 作名词指期刊。","terms":["scientific journal · 科技期刊","periodical · 期刊"],"question":"图书馆订了一种季刊，三月那一期里有八篇文章。哪一层叫 journal？","answer":"连续发行的整种刊物是 journal，三月这一期是 issue，里面每篇是 article。"},
    {"page":12,"scan":20,"unit":2,"title":"Journals","topic":"原创研究和综述","note":"先看作者做了什么。报告自己的研究对应 original research article（原创研究论文），综合前人研究、找出空白对应 review article（综述论文）。精译第 2 节第 02 项开头两段，再对照 03、04 项辨别观点评论与书评。","terms":["original research article · 原创研究论文","review article · 综述论文"],"question":"作者汇总多篇论文并指出尚未解答的问题。应选 original research article 还是 review article？","answer":"选 review article。判断依据是综合既有工作的目的。原创研究论文则重在报告作者自己的研究发现。"},
    {"page":13,"scan":21,"unit":2,"title":"Journals","topic":"读懂期刊评价指标","note":"页首收尾讲书评，接着进入期刊评价。把影响因子、按引用来源加权的指标和单篇平均影响分开记。练第 3 节第 01 项前两句，圈出 impact factor（影响因子）的统计年份和被统计论文的发表年份。","terms":["impact factor · 影响因子"],"question":"读影响因子定义时，为什么要分别圈出两个时间范围？","answer":"一个指统计引用的年份，另一个限定被引论文的发表时间。把二者混在一起会选错统计对象。"},
    {"page":14,"scan":22,"unit":2,"title":"Journals","topic":"谁的发表和被引情况","note":"做选择题先找评价对象。本页的 h-index（H 指数）把研究者的发文量与被引情况联系起来，immediacy index（即年指标）关注当年论文多快被引用。对译第 05、08 项首句，再找出第 06 项怎样考虑学科差异。","terms":["h-index · H 指数","immediacy index · 即年指标"],"question":"一道题问某期刊当年发表的文章多快受到引用，应该找 h-index 还是 immediacy index？","answer":"找 immediacy index。此页的 h-index 用来联结研究者的发文量与被引情况。"},
    {"page":15,"scan":23,"unit":2,"title":"Journals","topic":"被引年龄与标识符","note":"总被引次数、被引半衰期和影响因子百分位分别回答“多少次、多久、排在哪”。练第 10 项时说清 cited half-life（被引半衰期）按当年收到的引用次数累计到一半。页底另起一节，DOI（数字对象标识符）用于识别对象。","terms":["cited half-life · 被引半衰期","DOI · 数字对象标识符"],"question":"cited half-life 中的“一半”指论文总篇数的一半吗？","answer":"指按年份回溯累计至当年所获引用量的一半，统计的是引用次数。DOI 则用于识别对象，不衡量被引年龄。"},
    {"page":16,"scan":24,"unit":2,"title":"Journals","topic":"从引文索引追踪文章","note":"ISSN（国际标准连续出版物号）识别连续出版物，上一页的 DOI 可标识一篇具体论文。英译汉练第 5 节开头的 citation index（引文索引）定义，画出“后发表的文章 → 引用 → 较早的文章”，再核对主宾关系。","terms":["ISSN · 国际标准连续出版物号","citation index · 引文索引"],"question":"A was cited by B. 哪篇引用了哪篇？要标识整种连续出版物，应找 DOI 还是 ISSN？","answer":"B 引用了 A。连续出版物用 ISSN；某篇具体文章可通过 DOI 标识。"},
    {"page":17,"scan":25,"unit":2,"title":"Journals","topic":"四种检索与评价工具","note":"把四项按用途配对记忆。ISTP 查科技会议文献，A&HCI 和 SSCI 分别对应艺术与人文、社会科学，JCR（期刊引证报告）提供期刊评价信息。翻第 06 项末句时分清施引期刊和被引期刊。","terms":["JCR · 期刊引证报告"],"question":"期刊评价、社会科学、艺术与人文、科技会议文献分别选哪种工具？","answer":"依次是 JCR、SSCI、A&HCI、ISTP。先判用途，再选缩写。"},
    {"page":18,"scan":26,"unit":2,"title":"Journals","topic":"读指标先问对象和时间","note":"本页是课后任务，要求查找本领域的主要期刊和 journal metrics（期刊评价指标）。复习时任选一本期刊，口述一个指标的含义，能正确说出统计对象和时间范围即可。","terms":["journal metrics · 期刊评价指标"],"question":"说“这本期刊引用量很高”，还缺什么信息才便于复查？","answer":"应明确是哪种引用指标、统计对象和时间范围。例如某刊当年发表的文章当年被引用的情况，可查即年指标。"},
    {"page":19,"scan":27,"unit":3,"title":"Monographs","topic":"如何认出学术专著","note":"monograph（专著）围绕一个专题深入展开，可以合著。双向练第 1 节首段和第 2 节首段，比较普通专著与 scholarly monograph（学术专著）面向的读者和所作的学术贡献。","terms":["monograph · 专著","scholarly monograph · 学术专著"],"question":"五名学者共同写了一部书，所有章节围绕同一问题深入展开。多人署名排除了 monograph 吗？","answer":"没有。专著可以合著，判断要看主题是否集中、论述是否深入。学术专著还要看受众与学术贡献。"},
    {"page":20,"scan":28,"unit":3,"title":"Monographs","topic":"学术专著的判断线索","note":"页首续列辨别学术专著的线索，包括出版机构和参考书目。第 3 节前四项依次谈学术性、创造性、权威性、全面性，尤其要认出教材强调的 creativity（创造性）。练第 04 项，记住 lie in 表示“在于”。","terms":["creativity · 创造性"],"question":"有权威出版社和很长的参考书目，能据此断言一本书很有创造性吗？","answer":"不能。这些是判断学术性的线索。还要说明作者提出了哪些新的材料、方法或观点，才能讨论 creativity。"},
    {"page":21,"scan":29,"unit":3,"title":"Monographs","topic":"从结构与内容比较","note":"前两项补齐系统性和跨越时空的特点。重点翻第 4 节从结构、内容比较论文与专著的两段，把 in terms of 译为“从……来看”，把表对比的 while 译为“而”。合书后再补说篇幅上的差别。","terms":["in terms of · 从……来看","while · 而，表对比"],"question":"比较文章与专著时，in terms of structure 与表示对比的 while 各怎样译？","answer":"前者是“从结构来看”，后者可译成“而”。先给出比较角度，再把两个对象在该角度的差异译清。"},
    {"page":22,"scan":30,"unit":4,"title":"Conference documents","topic":"看懂会前和会后材料","note":"第 1 节整段练英译汉，注意保留对研究成果认可程度的限制。第 2 节按会前、会中、会后分类，把 call for papers（征稿通知）、会议日程和 post-conference proceedings（会后论文集）分别归位。","terms":["call for papers · 征稿通知","post-conference proceedings · 会后论文集"],"question":"想投稿和想查会后收录的论文，分别找什么文件？","answer":"投稿先查 call for papers，查会后论文找 post-conference proceedings。programme 或 program 主要列会议安排。"},
    {"page":23,"scan":31,"unit":4,"title":"Conference documents","topic":"小组讨论和专题研讨","note":"第 3 节按会议形式分类，判断时先看谁在发言、听众是否参与。对译第 04、06 项，有主持人引导多人当众讨论的是 panel（小组讨论），多位专家围绕相关主题作简短报告的是 symposium（专题研讨会）。","terms":["panel · 小组讨论","symposium · 专题研讨会"],"question":"主持人引导几位嘉宾当众讨论，与几位专家依次做短报告，分别是什么形式？","answer":"前者是 panel，后者是 symposium。抓住发言人与互动方式。"},
    {"page":24,"scan":32,"unit":4,"title":"Conference documents","topic":"工作坊与参会目的","note":"页首第 07 项的 workshop（工作坊）强调小组技能训练。练第 4 节整段，把了解新进展、建立同行联系、相互介绍研究写成三个平行短语，再默写 attend a conference（参加会议）。","terms":["workshop · 工作坊","attend a conference · 参加会议"],"question":"参会者分组动手练习一套检索方法，这场活动更像哪种会议形式？","answer":"workshop。小组实操与技能训练是线索；attend a conference 表示参加会议。"},
    {"page":25,"scan":33,"unit":5,"title":"Graduation papers","topic":"毕业论文怎么分类","note":"双向练第 1 节，说明 graduation paper（毕业论文）如何体现作者的学术能力，注意提交论文只是取得学位的条件之一。第 2 节按学位、研究方法、学科领域分类，别把“实验研究”和“博士论文”放在同一层并列。","terms":["graduation paper · 毕业论文"],"question":"一篇实验研究能同时是博士论文吗？","answer":"可以。前者按研究方法分类，后者按学位层次分类。不能把二者当成同一分类下互斥的选项。"},
    {"page":26,"scan":34,"unit":5,"title":"Graduation papers","topic":"学位层次与原创贡献","note":"上半页按开头、正文、结尾梳理论文结构，可用“报告结果”和“解释结果”区分研究发现与讨论。第 4 节第 2、3 段对照练习，按本书常用称法区分 master’s thesis（硕士论文）与 doctoral dissertation（博士论文），抓住原创贡献的要求。","terms":["master’s thesis · 硕士论文","doctoral dissertation · 博士论文"],"question":"按本教材常用称法，硕士论文和博士论文怎么说？比较时还应看什么？","answer":"master’s thesis 和 doctoral dissertation。再看研究深度和原创贡献要求，不能只看篇幅。"},
    {"page":27,"scan":35,"unit":5,"title":"Graduation papers","topic":"毕业论文与期刊文章","note":"第 5 节比较毕业论文和期刊文章，先抓写作目的，再看篇幅、摘要、方法、文献、细节、评价和署名。练写作目的段和评价方式段，看到 supervisor（导师）与 oral defence（口头答辩）要能判断在说哪一类论文。","terms":["supervisor · 导师","oral defence · 口头答辩"],"question":"题干出现导师指导和口头答辩，优先考虑哪类文献？","answer":"毕业论文。supervisor 和 oral defence 都提示学位评价过程，区别于期刊论文的投稿与评审过程。"},
    {"page":28,"scan":36,"unit":5,"title":"Graduation papers","topic":"研究深度和广度","note":"本页只有课后任务，要求找一篇硕士论文和一篇博士论文来比较。把 depth（深度）和 breadth（广度）分成两栏，各写一条证据，例如问题追得多深、覆盖多少相关主题。","terms":["depth · 深度","breadth · 广度"],"question":"只研究一个问题却细查了不同解释，这是 depth 还是 breadth 的证据？","answer":"主要说明 depth，即追究得深。若要证明 breadth，则需说明覆盖了多少相关主题或角度。"},
    {"page":29,"scan":37,"unit":6,"title":"Technical reports","topic":"技术报告的多重标签","note":"双向练第 1 节首段，分清 process（过程）与 progress（进展），并保留“可能包括建议和结论”的语气。再把第 2 节按内容、研究进度、流通范围分三栏，试着解释为什么“中期”和“保密”可以同时修饰一份报告。","terms":["process · 过程","progress · 进展"],"question":"一份保密的中期报告可否同时属于两个类别？process 与 progress 各指什么？","answer":"可以。保密说的是流通范围，中期说的是研究进度。process 指过程，progress 指进展。"},
    {"page":30,"scan":38,"unit":6,"title":"Technical reports","topic":"单独出版与连续编号","note":"页首按正式程度补分三类。第 3 节首尾两段练英译汉，解释每份报告可以独立成册、同系列又按顺序编号，记住 confidential（保密的）和 serial number（序号）。第 4 节先认 AD 与国防技术的联系。","terms":["confidential · 保密的","serial number · 序号"],"question":"一份报告有 serial number，就不能独立成册吗？","answer":"仍可独立成册。序号表示它在同一系列中的位置，不能据此判断其内容是否独立。"},
    {"page":31,"scan":39,"unit":6,"title":"Technical reports","topic":"技术报告编号速查","note":"把 PB、NASA、DOE 与上一页 AD 排在一起比较，分别抓住美国政府报告、航空航天、能源和国防这四条线索。练第 03 项开头两句，再从报告号中辨认 TR（技术报告）与 TN（技术说明）。","terms":["TR · 技术报告","TN · 技术说明"],"question":"报告号里同时出现 NASA 和 TN。两条线索分别告诉你什么？","answer":"NASA 指向航空航天领域，TN 表示技术说明。若出现 TR，表示技术报告。"},
    {"page":32,"scan":40,"unit":7,"title":"Science news","topic":"科技新闻的三项要求","note":"第 1 节前两段练双向翻译，先说报道的事件，再说新闻要求及时、科学要求有据。第 3 段追问作者怎样让读者看懂，记住 disseminate（传播）和 jargon（行话）。","terms":["disseminate · 传播","jargon · 行话"],"question":"科研结果刚发布，怎样兼顾新闻速度和科学准确性？","answer":"及时交代事件和证据来源，用读者能懂的话解释 jargon，并保留研究限制，避免把推测写成事实。"},
    {"page":33,"scan":41,"unit":7,"title":"Science news","topic":"简讯、特写与评论","note":"接上页第 01 项，把一般新闻报道与本页三类配对。面向组织成员的短讯是 newsletter（简讯），聚焦细节的是 feature story（特写），解释和评议事件的是评论。练第 4 节整段，分别译清发布机构、公众和科普作用。","terms":["newsletter · 简讯","feature story · 特写"],"question":"机构给成员发的短讯、深入描绘一位研究者工作细节的报道，分别属于哪一类？","answer":"前者是 newsletter，后者是 feature story。若重点是解释和评议事件，则要考虑评论。"},
    {"page":34,"scan":42,"unit":7,"title":"Science news","topic":"概括一则科技新闻","note":"本页是课后任务，要求查找并分享中国和世界年度十大科技新闻。可用其中一条练英文概括，依次写发生了什么、有什么依据、为什么值得关注，注意 invention（发明）和 innovation（创新）的区别。","terms":["invention · 发明","innovation · 创新"],"question":"怎样把一条科技新闻缩成三句英文提纲？","answer":"依次回答 What happened? What evidence supports it? Why does it matter? 发明可用 invention，创新可用 innovation。"},
    {"page":35,"scan":43,"unit":8,"title":"Patents","topic":"说明书与权利要求","note":"第 1 节两段练双向翻译，圈出 exclusive right（专有权）、期限的起算点和地域限制。第 2 节对比说明书与 claims（权利要求），想一想哪部分说明怎样实施，哪部分界定保护范围。","terms":["exclusive right · 专有权","claims · 权利要求"],"question":"判断专利文本中请求保护的范围，应先找说明书还是 claims？","answer":"先找 claims，即权利要求。说明书帮助读者理解技术方案及实施方法。"},
    {"page":36,"scan":44,"unit":8,"title":"Patents","topic":"结构方案与外观特征","note":"第 3 节按教材分发明、实用新型、外观设计三类。对照翻第 02、03 项，判断题干强调产品形状或结构的技术方案，还是外观的审美特点，默写 utility model（实用新型）。第 4 节首段再区分 copyright（著作权）保护的表达与表达背后的思想。","terms":["utility model · 实用新型","copyright · 著作权"],"question":"按教材三类专利区分，题干强调产品结构的技术方案并与外观设计作比较，应优先辨认哪个术语？","answer":"utility model，实用新型。外观设计关注外观的审美特点，不能仅凭两者都提到“形状”作答。"},
    {"page":37,"scan":45,"unit":8,"title":"Patents","topic":"期满与公有领域","note":"页首续讲著作权期限。翻末句时先说什么到期，再说作品进入什么状态，记住 expire（期满）和 public domain（公有领域）。本段年限有适用条件，翻译时保留原文限定。","terms":["expire · 期满","public domain · 公有领域"],"question":"翻译含 expire 和 public domain 的句子时，怎样避免把条件说满？","answer":"先找是什么权利到期、在哪些条件下到期，再交代作品进入何种状态。保留原文的时间和适用范围。"},
    {"page":38,"scan":46,"unit":9,"title":"Product specifications","topic":"读懂产品规格说明","note":"双向练第 1 节，先找 product specifications（产品规格说明书）介绍的对象，再把生产商、适用标准和设计图示等信息分组翻译。第 2 节先记真实性与科学性，genuine 在这里强调如实反映产品。","terms":["product specifications · 产品规格说明书"],"question":"想核实某型号的输入电压和适用标准，在厂家新闻和 product specifications 之间选哪项？","answer":"选 product specifications。规格说明围绕具体产品列出参数、适用标准及相关图示。"},
    {"page":39,"scan":47,"unit":9,"title":"Product specifications","topic":"尺寸、公差与正负号","note":"页首补充逻辑性和实用性，第 3 节按工业、农业、金融、保险分类。练第 4 节首句，再从长串例子里挑出 dimensions（尺寸）和 tolerance（公差），遇到正负号要译出允许的偏差。","terms":["dimensions · 尺寸","tolerance · 公差"],"question":"一项尺寸写作 12 ± 0.2 mm。允许范围是多少？这里的 tolerance 是什么意思？","answer":"11.8 至 12.2 mm。tolerance 表示允许偏差或公差，翻译时应保留正负号、数值和单位。"},
    {"page":40,"scan":48,"unit":10,"title":"Government publications","topic":"政府出版物看发布者","note":"练第 1 节整段，按“谁发布、给谁看、目的是什么”复述，记住 official publications（官方出版物）。第 2 节按行政类和科技类分，试着把条约与科研报告分别归类。","terms":["official publications · 官方出版物"],"question":"报纸报道某部门发布的统计公报，哪一份属于 official publications？","answer":"该部门正式发布的公报。报道虽然讨论政府事项，发布者仍是报社，不能混同原始公报。"},
    {"page":41,"scan":49,"unit":10,"title":"Government publications","topic":"辨认机构名称中的变更","note":"第 3 节续讲联合国和 OECD（经济合作与发展组织）的出版物，第 4 节转向美国 GPO（政府出版局）。翻第 4 节第 01 项前两句，注意机构改名前后英文里“印刷”和“出版”的差别，缩写仍相同。","terms":["OECD · 经济合作与发展组织","GPO · 政府出版局"],"question":"同为 GPO，为什么遇到 Printing 和 Publishing 都可能读得通？","answer":"本页涉及机构更名。Printing 指印刷，Publishing 指出版，更名后英文缩写仍是 GPO，需结合上下文判断。"},
    {"page":42,"scan":50,"unit":10,"title":"Government publications","topic":"技术信息与资助来源","note":"页首先讲怎样查政府出版物目录，接着介绍 NTIS（美国国家技术信息服务局）。精译第 03 项前两句，把 government-funded 译成“政府资助的”，再回看 P30，说明它与技术报告检索的联系。","terms":["NTIS · 美国国家技术信息服务局"],"question":"government-funded technical report 可以直接译成“政府撰写的技术报告”吗？","answer":"不可以。它说明政府提供资助，未说明谁撰写。这里可译为“政府资助的技术报告”。"},
    {"page":43,"scan":51,"unit":11,"title":"Standards","topic":"标准的用途与范围","note":"第 1 节首段练双向翻译，先译标准提供哪些要求或指南，再译它们怎样保障安全性、可靠性和一致性。第 2 节开始按 scope（适用范围）分类，先认 international standards（国际标准）。","terms":["scope · 适用范围","international standards · 国际标准"],"question":"某文件给多个国家的实验室规定统一检测要求。判断它属于国际标准时，用的是哪一个分类角度？","answer":"用适用范围 scope。统一要求能够帮助不同使用者保持一致性，具体检测内容属于另一个分类角度。"},
    {"page":44,"scan":52,"unit":11,"title":"Standards","topic":"区域标准和基础标准","note":"接上页，按适用范围再分区域、国家、行业和机构标准。练第 02、03 项首句，对比 regional（区域的）与 national（国家的）。页底转为按内容分类，术语、符号、计量归入基础标准。","terms":["regional · 区域的","national · 国家的"],"question":"一份区域内通用的计量标准，同时被称为区域标准和基础标准，为什么并不矛盾？","answer":"regional 按适用范围划分，基础标准按内容划分。计量、术语和符号都可以属于基础内容。"},
    {"page":45,"scan":53,"unit":11,"title":"Standards","topic":"方法标准与制造标准","note":"区分规定产品规格和公差的制造标准，与规定怎样试验、检测、分析的方法标准。翻第 3 节第 2 段开头，ISO 指国际标准化组织，ISO 9000 在本节指相关标准系列。记住 quality management（质量管理）和 quality assurance（质量保证）。","terms":["quality management · 质量管理","quality assurance · 质量保证"],"question":"规定“如何测量公差”和规定“零件允许的公差”分别是哪类标准？","answer":"按本页划分，前者是方法标准，后者是制造标准。另记 ISO 是组织，ISO 9000 指标准系列。"},
    {"page":46,"scan":54,"unit":11,"title":"Standards","topic":"留白页 · 十类文献回想","note":"扫描版这页留白，没有正文或翻译段落。可在这里合书默写 Unit 2–11 的十个英文名称，再各配一个辨认线索。","terms":["journals · 期刊","monographs · 专著","standards · 标准"],"question":"先合书，按 Unit 2–11 依次写出十类文献的英文名称。","answer":"Journals、Monographs、Conference documents、Graduation papers、Technical reports、Science news、Patents、Product specifications、Government publications、Standards。本页留白，此题为复习自测。","blank":true},
    {"page":47,"scan":55,"unit":0,"title":"Part Two","topic":"论文的九个部分","note":"Part Two 扉页有正文。双向练标题下整段，先定义 research article（研究型论文），再把九项结构按顺序背出，标题与作者单位合为第一项。用“摘要、引言、方法、结果、讨论、结论、致谢、参考文献”接龙补齐其余八项。","terms":["research article · 研究型论文"],"question":"按教材单元划分，论文从标题到文末的九部分怎样排列？","answer":"标题与作者单位、摘要、引言、方法、结果、讨论、结论、致谢、参考文献。标题与作者单位在这里合为一项。"},
    {"page":48,"scan":56,"unit":12,"title":"Title and author affiliation","topic":"陈述发现还是点出主题","note":"练第 1 节前两段，找出标题怎样帮助文献检索，以及简洁、具体等语言特点。对译 A、B 两项定义，declarative title（陈述式标题）直接给出主要发现，descriptive title（描述式标题）只点明研究主题。","terms":["declarative title · 陈述式标题","descriptive title · 描述式标题"],"question":"标题直接写“分散复习提高了延迟回忆成绩”，属于哪种标题？","answer":"declarative title，陈述式标题。它报告主要发现；只写“复习间隔与回忆成绩的关系”则偏描述式。"},
    {"page":49,"scan":57,"unit":12,"title":"Title and author affiliation","topic":"提问式与两段式标题","note":"页首再补 interrogative title（疑问式标题）和 compound title（复合式标题），后者由两部分组成。练表格里“某因素对某对象的影响”这个结构，别颠倒影响方向。第 2 节首段跨到下页，先找署名顺序，再看星号表示什么。","terms":["interrogative title · 疑问式标题","compound title · 复合式标题"],"question":"标题上半句提出问题，冒号后再交代研究场景。只看到问句，会漏掉哪条结构线索？","answer":"整条标题由两部分组成，还应辨认 compound title。疑问句说明表达方式，两段式说明组合结构。"},
    {"page":50,"scan":58,"unit":12,"title":"Title and author affiliation","topic":"上标和星号的分工","note":"看例子时，先把各作者的上标与所属单位逐一连线，再辨认星号标出的 corresponding author（通讯作者）。本例第一作者兼任通讯作者。练第 3 节首段，区分标题的核心信息和 supplementary information（补充信息）。","terms":["corresponding author · 通讯作者","supplementary information · 补充信息"],"question":"作者姓名后既有两个单位上标，又有星号，怎样核实含义？","answer":"先按编号找到两家所属机构，再看脚注确认星号是否标识通讯作者。第一作者也可能兼任通讯作者。"},
    {"page":51,"scan":59,"unit":12,"title":"Title and author affiliation","topic":"拆开标题的修饰语","note":"第 4 节样例 1 练长标题拆解。先找 removal（去除）及去除对象，再用 from 找来源、用 by means of（借助）找方法。对照下方分析，检查四位作者是否同属一个机构。","terms":["removal · 去除","by means of · 借助"],"question":"Removal of X from Y by means of Z. 被去除的、来源和方法分别是哪项？","answer":"被去除的是 X，来源是 Y，方法是 Z。可整理为“借助 Z 从 Y 中去除 X”。"},
    {"page":52,"scan":60,"unit":12,"title":"Title and author affiliation","topic":"研究关系与研究场景","note":"样例 2 先抓 insights into（对……的深入认识），再用 relationship between A and B（甲乙之间的关系）找出研究对象，最后补充研究场景。翻标题时先搭好中文主干，再处理地点修饰语。对照作者上标，找出有两个署名单位的人。","terms":["insights into · 对……的深入认识","relationship between A and B · 甲乙之间的关系"],"question":"读到 insights into the relationship between A and B，应把 A、B 直接译成原因和结果吗？","answer":"不能。它说明对 A 和 B 之间的关系有深入认识，并未断言因果。先明确两个对象，再补地点或场景。"},
    {"page":53,"scan":61,"unit":12,"title":"Title and author affiliation","topic":"首位署名和通讯职责","note":"页首接上例，随后是阅读练习。第一题先判八个标题的类型，再按重要性给词组排序，可先做第 3、6 项比较提问式和两段式结构。第二题从第 1 篇开始，分开圈出 lead author（第一作者）与通讯作者。","terms":["lead author · 第一作者"],"question":"作者排在第一位就能直接判定其为通讯作者吗？","answer":"不能。lead author 通常从署名顺序辨认，通讯作者需另查标记、脚注或联系信息。"},
    {"page":54,"scan":62,"unit":12,"title":"Title and author affiliation","topic":"从上标找到机构","note":"接上页第二题的第 2、3 篇，继续练作者与 affiliation（所属机构）的对应。先数作者，再按字母上标连线，最后单独找星号。翻第 3 篇标题时注意 experimental study（实验研究）和理论分析是并列关系。","terms":["affiliation · 所属机构","experimental study · 实验研究"],"question":"三位作者的上标分别是 a、a,b、b，共涉及几家机构？谁有双重署名单位？","answer":"两家机构。第二位同时对应 a 和 b。作者人数与所属机构数量不必相等。"},
    {"page":55,"scan":63,"unit":13,"title":"Abstract","topic":"摘要的五个问题","note":"看完摘要，读者应该能判断这篇论文值不值得继续读。试着对一项“用手机背单词”的研究提问。\nBackground 背景，为什么值得研究？Problem 问题，要检验哪件事？Method 方法，怎么检验？Result 结果，观察到了什么？Conclusion 结论，发现意味着什么？\n教材将研究目的和假设归入 Problem。单独出现 Objective 目标或 Limitation 局限也有可能。形容词 objective 还可以表示“客观的”。例句里的 an objective 与 an objective account 分别指一个目标和一段客观陈述。\n第 1 节第 1、2 段连练，先说摘要的用途，再写质量要求。重点默写 concise 简明的、specific 具体的、self-contained 能独立读懂的。第 3 段的五个编号适合合书后复述。","terms":["Background · 背景","Problem · 问题","Method · 方法","Result · 结果","Conclusion · 结论"],"question":"研究目的和假设在本教材的摘要五要素中归到哪里？五要素依次是什么？","answer":"归入 Problem。五要素依次为 Background、Problem、Method、Result、Conclusion。重点看一句话承担的任务。"},
    {"page":56,"scan":64,"unit":13,"title":"Abstract","topic":"摘要交代了哪些信息","note":"informative abstract 报道性摘要，indicative abstract 指示性摘要，后者也称 descriptive abstract 描述性摘要。scope 范围，finding 研究发现。\n甲说“本文考察复习间隔与记忆之间的关系”，乙进一步列出比较结果和主要结论。甲偏指示性，乙偏报道性。题目看信息的详略和作用，单个数字或一个动词不足以定性。\n第 2 节 01 和 02 各自标题下的说明段。先盖住两段的标题，试着从内容反推英文名。中间长例子只圈出“比较对象”和“结果”，第一轮不背专业名词。","terms":["informative abstract · 报道性摘要","indicative abstract · 指示性摘要","finding · 研究发现","descriptive abstract · 描述性摘要","scope · 范围"],"question":"摘要只说明本文考察复习间隔，必须读正文才知道结果，更像哪一类？","answer":"indicative abstract，也称 descriptive abstract。若还交代主要发现和结论，就更偏 informative abstract。"},
    {"page":57,"scan":65,"unit":13,"title":"Abstract","topic":"摘要的结构与内容","note":"structured abstract 结构式摘要，subheading 小标题，assessment 评估，accuracy 准确性。\n页首例子承接 P56 的 02。到了 03 才开始讲结构式摘要。分辨“结构式”看有没有显式分栏或小标题，分辨“报道性”看交代了多少实质信息，两种判据可以同时成立。\n03 标题下、例子之前的定义句。理解 each 指代各个段落，先有小标题，再有其下的内容。随后在例子的 Background 栏里找研究目的，体会同一栏可以承担两个功能。","terms":["structured abstract · 结构式摘要","subheading · 小标题","assessment · 评估","accuracy · 准确性"],"question":"一篇摘要分栏且详细列出研究结果，能同时是结构式和报道性摘要吗？","answer":"可以。structured 看是否显式分栏，informative 看是否提供主要发现等实质信息。"},
    {"page":58,"scan":66,"unit":13,"title":"Abstract","topic":"结果与结论怎样拆开","note":"graphical abstract 图形摘要，figure 图，gross movement 大幅动作，fine movement 精细动作。图形摘要能用一幅图概括核心发现，文中随手插入的一张图未必有这个作用。\n读页首实验，先画出哪类测量表现好、哪类较差，再看作者如何限定结论。自拟例子中，“误差由 8 秒降至 3 秒”属于结果，“这个计时器适合课堂活动”属于结论。\n04 标题下、图片上方的说明段。把图的两个来源译清楚。练 either A or B（A 或 B），再用一句话说明读者能从图里快速看懂什么。","terms":["graphical abstract · 图形摘要","figure · 图","gross movement · 大幅动作","fine movement · 精细动作"],"question":"“误差从 8 秒降到 3 秒，因此适合课堂计时。”哪半句属于结果，哪半句属于结论？","answer":"数值变化是可观察的结果，对适用场景的判断是结论。若推广到其他场景，还需要相应证据。"},
    {"page":59,"scan":67,"unit":13,"title":"Abstract","topic":"一句话能承担几种任务","note":"omit 省略，tense 时态，compare 比较，efficiency 效率。背景常用现在时，研究问题可用现在时或过去时，方法和结果常用过去时，讨论与结论也会用现在时或将来时。\n有的摘要省略了背景或结论。样例 1 的第 2 句既交代比较什么，也透露怎样比较。一句话可以兼有两个功能，别把每个句号硬分给一个部分。\n页首、第 4 节之前的两段。圈出“往往、通常、有时”一类限定语。翻成“一律、必须”会改变原意。样例读第 1、2 句和一个带比较级的结果句即可完成第一轮辨析。","terms":["omit · 省略","tense · 时态","compare · 比较","efficiency · 效率"],"question":"一段摘要缺少背景，另一句同时交代比较对象和比较方法，这两处一定是结构错误吗？","answer":"不一定。摘要有时省略某些要素，一句也可承担多个功能。时态是辅助线索，不能机械地按句号分配五个标签。"},
    {"page":60,"scan":68,"unit":13,"title":"Abstract","topic":"保留相关和推测","note":"correlation 相关性，be correlated with 与……相关，imply 暗示，may 可能。翻译中“相关”不能自动升级为“导致”。\n用下半页第二篇样例的第 1、2、7 句做定位练习。依次问“研究对象间有什么关系”“作者怎样考察”“这些发现还可能说明什么”。第 7 句有推测意味，必须保留。\n第二篇样例第 5、6 句，分别抓关联和让步。上半页第一篇样例的旁批只点到第 8 句，而正文编号延续至第 10 句，单看旁批容易漏掉最后的推测语气。","terms":["correlation · 相关性","be correlated with · 与……相关","imply · 暗示","may · 可能"],"question":"X may be correlated with Y. 译成“X 一定导致 Y”有哪两处错误？","answer":"may 表示可能；be correlated with 表示与……相关。合起来可译为“X 可能与 Y 相关”。"},
    {"page":61,"scan":69,"unit":13,"title":"Abstract","topic":"给摘要例句标功能","note":"energy consumption 能耗，driving range 续航里程，with respect to 相对于，rely on 依靠。遇到比较题先框基准，尤其别把冬季和夏季的关系读反。\n阅读练习 1，先遮住下面的判断，在 7 个句子旁写 B、P、M、R、C。参照教材五要素，我的建议是第 1 句 B、第 2 句 P、第 3 句 M、第 4–6 句 R、第 7 句 C。第 6 句仍在报告模型给出的范围。\n练习 1 第 4 句中有关季节的比较。先确定两个指标各自的升降方向，再还原数据。不要把百分比误译成百分点。本页以读懂和归类为主。","terms":["energy consumption · 能耗","driving range · 续航里程","with respect to · 相对于","rely on · 依靠"],"question":"摘要说模型估算的续航里程在某个区间内，这句更像方法还是结果？","answer":"若报告的是模型输出的范围，应归入 Result。交代怎样建模和比较才偏向 Method。"},
    {"page":62,"scan":70,"unit":13,"title":"Abstract","topic":"用指代关系给摘要排序","note":"participant 参与者，attitude 态度，in addition 此外，contribute to 有助于。排序时先找可以独立开头的背景句，再追代词和追加信息。\n把 P61 下半页和本页练习 2 合起来做。我的建议顺序为 G → E → A → B → D → F → C。A 交代受试者，B 才能说他们被问了什么。F 是对 D 的补充，C 概括结论。\n本页没有优先背诵的整段。选 E 句练“研究旨在检验是否……”，用 whether 引出研究问题。把目的误写成肯定结果会丢掉原句的疑问含义。","terms":["participant · 参与者","attitude · 态度","in addition · 此外","contribute to · 有助于"],"question":"一句先引入 participants，另一句说 They were asked ...。排序时先后如何定？","answer":"先交代参与者，再说明向他们提了什么问题。与 P61 合做练习时，再利用追加信息和结论句核对顺序。"},
    {"page":63,"scan":71,"unit":14,"title":"Introduction","topic":"引言的四步","note":"rationale 研究理由，significance 意义，territory 研究领域，niche 可切入的研究空间。move 在这里指一项写作任务，任务数和段落数不必相等。\n① Establishing a territory 交代领域与意义。② Reviewing previous related research 回顾相关研究。③ Establishing a niche 指出缺口或提出待答问题。④ Occupying the niche 说明本文如何回应。第 ③ 步的文字跨至下一页。按本教材的四步作答，文献回顾单列一步。\n第 1 节开头整段，练“为何做、目标是什么、置于何种理论背景下”。再练 Move 2 下唯一一段，辨别 previous research 前人研究和 present research 本研究。","terms":["rationale · 研究理由","significance · 意义","territory · 研究领域","niche · 可切入的研究空间"],"question":"按本教材，文献回顾是否单独算一步？请复述四步。","answer":"单独算第二步。依次是交代领域与意义、回顾已有研究、指出研究缺口、说明本文如何回应。四步不要求恰好四段。"},
    {"page":64,"scan":72,"unit":14,"title":"Introduction","topic":"提出缺口与回应缺口","note":"establish a niche 确立研究切入点，occupy the niche 用本研究回应这一缺口，hypothesis 假设，principal findings 主要发现。\n“尚不清楚哪种间隔最好”提出待解问题，归第 ③ 步。“我们将比较三种间隔”表明本文行动，归第 ④ 步。引言中也可能预告主要发现。\n从 P63 的 Move 3 开头读到 P64 页首第 2 点，再练本页 Move 4 的整段。先把后者分为目的、本文安排、主要发现三块，再分别组织中文。下方第 2 节可顺便记 syntactic 句法的、lexical 词汇的。","terms":["establish a niche · 确立研究切入点","occupy the niche · 用本研究回应这一缺口","hypothesis · 假设","principal findings · 主要发现"],"question":"“尚不清楚哪种间隔最好”和“本文比较三种间隔”，分别属于哪一步？","answer":"前者指出缺口，即第 ③ 步 establish a niche。后者说明研究行动，即第 ④ 步 occupy the niche。"},
    {"page":65,"scan":73,"unit":14,"title":"Introduction","topic":"带引用的背景句","note":"property 特性，literature 文献，drawback 缺点，unexplored 尚未探究的。作者姓名加年份常提示文献回顾，但背景知识也可能附引用。\n核对页首材料性质例子与 02 里的例子。前者即便带文献标注，主要仍在界定研究对象。后者以“某人研究了什么”为中心，才是典型的回顾。\n03 第一个圆点下第 1 个例句，先找出“什么仍不明确”，再处理长修饰语。第 2 个圆点的说明段适合练“提出问题并说明选择该问题的原因”。","terms":["property · 特性","literature · 文献","drawback · 缺点","unexplored · 尚未探究的"],"question":"材料特性的定义后附有作者和年份，能据此直接判为文献回顾吗？","answer":"不能。若核心是在介绍研究对象，则仍可能是背景。若重在说明具体研究者做过的工作，才偏向回顾。"},
    {"page":66,"scan":74,"unit":14,"title":"Introduction","topic":"第四步的三种表达","note":"aim to do 旨在做，address a need 回应需求，overall structure 整体结构，demonstrate 表明。记住 purpose、structure、findings 三种标签。\n“本文检验……”交代目的，“下一节将……”介绍行文安排，“我们发现……”预告结果，都可能出现在第 ④ 步。页首两个例句仍承接第 ③ 步，不能仅凭出现本文或第一人称就判第 ④ 步。\n04 第 2 个圆点下第 2 个例句，即交代第 2 至 4 节安排的那一句。用 first、then、finally 重述，引导词后保持动词结构平行。","terms":["aim to do · 旨在做","address a need · 回应需求","overall structure · 整体结构","demonstrate · 表明"],"question":"说明研究目的、介绍全文安排、预告主要发现，哪几种可能属于引言第四步？","answer":"三种都可能。它们分别对应 purpose、structure、findings，都是在介绍本文如何展开研究。"},
    {"page":67,"scan":75,"unit":14,"title":"Introduction","topic":"由问题影响引出必要性","note":"concern 关注或担忧，adverse 不利的，consequently 因此，potential 潜力。\n第 3 节样例 1 先交代问题的影响，再解释为什么需要改进。把第 1–3 句概括成问题，第 4–5 句概括成研究必要性，第 6–8 句概括成现有做法。按教材旁批，这些都在为第 ① 步服务。\n样例 1 第 4–5 句。画出“已有办法有局限 → 因而需要改进”的关系，保留“经常”“完全”等范围词。技术名词清单不作为第一轮背诵重点。","terms":["concern · 关注或担忧","adverse · 不利的","consequently · 因此","potential · 潜力"],"question":"某段先介绍问题带来的不利影响，再说因此需要改进。主要完成哪项引言任务？","answer":"建立研究领域及其重要性，通常归入第一步。consequently 把现有问题与改进的必要性连起来。"},
    {"page":68,"scan":76,"unit":14,"title":"Introduction","topic":"转折之后看句意","note":"scarce 稀少的，rarely 很少，investigate 研究，previously 先前。rarely 有否定意味，但仍给少数例外留了余地。\n比较样例 1 第 9 句与第 14 句。前者说现有技术的局限，仍属领域背景。后者开始指出哪些信息欠缺。教材将第 1–11、12–13、14–17、18–24 句依次归入四步，最后几句在下一页。\n样例 1 第 12–14 句，先概括已有工作的重心，再指出资料不足。单独拆第 18 句时，先抓“本研究的主要目的是比较……”，再处理列举。","terms":["scarce · 稀少的","rarely · 很少","investigate · 研究","previously · 先前"],"question":"为什么不能见到 however 就把句子定为研究缺口？","answer":"转折可以引出现有技术的一般局限，也可以转到尚缺哪些证据。只有后者直接体现研究空白，还要看上下文。"},
    {"page":69,"scan":77,"unit":14,"title":"Introduction","topic":"分清前人和本文的动作","note":"evaluate 评估，assessment 评定，suitability 适用性，be attributed to 被归因于。evaluate 和 assessment 是不同词族，前者对应名词 evaluation，后者对应动词 assess。\n上半页样例 1 结束后，样例 2 从第 1 句重新编号。对照两篇中的作者与动作，区分本文的评估和对前人工作的转述。样例 2 第 1–5 句铺背景，从第 6 句转入相关研究。\n样例 1 第 23–24 句，先找“评估的对象”和“评估的目的”，再处理被动结构。较长的技术细节可留到第二轮。","terms":["evaluate · 评估","assessment · 评定","suitability · 适用性","be attributed to · 被归因于"],"question":"“前人评估了方法的可靠性”和“本文评估它在课堂中的适用性”，分别可能属于哪一步？","answer":"前一句回顾他人工作，属第 ② 步；后一句陈述本文行动，属第 ④ 步。看主语与工作归属。"},
    {"page":70,"scan":78,"unit":14,"title":"Introduction","topic":"假设在段落里的功能","note":"nevertheless 尽管如此，hypothesize 提出假设，infer 推断，potential 潜在的。hypothesis 的复数为 hypotheses。\n“假设”并不自动对应某一步。提出一个尚待解释的问题可以建立研究空间。当作者说明本研究依据哪些假设、打算检验什么时，重心转到第 ④ 步。\n样例 2 第 15–16 句，练“关注有限，但值得研究”的转折。按教材旁批，第 6–12 句回顾研究，第 13–16 句引出缺口，第 17–19 句说明本研究的假设和目的。","terms":["nevertheless · 尽管如此","hypothesize · 提出假设","infer · 推断","potential · 潜在的"],"question":"看到 hypothesis 如何区分引言第三步和第四步？","answer":"若在提出尚待解释的问题，偏第三步。若说明本文提出什么假设并打算怎样检验，偏第四步。"},
    {"page":71,"scan":79,"unit":14,"title":"Introduction","topic":"分辨研究空白和研究目的","note":"collaboration 合作，participant 参与者，stakeholder 利益相关方，seek to do 力图做，hence 因此。\n阅读练习先独立划分。我的建议是第 1–3 句交代背景，第 4–8 句回顾已有研究与实践，第 9 句提出认识不足，第 10–11 句说明本研究目的。此为按功能推断的参考分法，未取得老师的标准答案。\n练习第 9–11 句。先划出“对谁的看法了解有限”，再说明本文要了解谁、关注哪种服务。最后检查第 11 句两个并列动作和代词所指。","terms":["collaboration · 合作","participant · 参与者","stakeholder · 利益相关方","seek to do · 力图做","hence · 因此"],"question":"在本页练习的参考划分中，第 9 句与第 10–11 句的功能差在哪里？","answer":"第 9 句指出了解不足，第 10–11 句说明本研究的目的和行动。此为根据句意整理的练习参考。"},
    {"page":72,"scan":80,"unit":15,"title":"Methods","topic":"方法部分的六类信息","note":"方法部分先认六项，分别是材料、仪器、研究对象、步骤、数据收集和数据分析。把“发问卷”和“算平均数”归类，前者是 data collection（数据收集），后者是 data analysis（数据分析）。优先双向翻译第 1 节前两段，讲清为什么要交代做法、读者能据此判断什么。","terms":["data collection · 数据收集","data analysis · 数据分析"],"question":"给参与者发问卷与计算问卷的平均分，分别属于方法中的哪项？","answer":"发问卷属于数据收集 data collection，计算平均分属于数据分析 data analysis。另四项是材料、仪器、研究对象和步骤。"},
    {"page":73,"scan":81,"unit":15,"title":"Methods","topic":"辨认研究分类的依据","note":"第 2 节按研究目的、研究方法、资料来源分三次读，做单选时先看题干按哪个标准分类。自己访谈取得一手资料属于 primary research（一次研究），综合已有研究属于 secondary research（二次研究）。优先翻译第 2 节三个分类段，试着用同一个句型表达“按……可以分为……”。","terms":["primary research · 一次研究","secondary research · 二次研究"],"question":"研究者自己访谈获取资料，另一组综合已有访谈研究，按来源各属哪类？","answer":"前者属于 primary research，后者属于 secondary research。这里比较的是资料来源。"},
    {"page":74,"scan":82,"unit":15,"title":"Methods","topic":"谁批准，谁同意","note":"谁批准研究，谁同意参加？伦理委员会负责 ethical approval（伦理审批），参与者给出 informed consent（知情同意）。优先英译汉第 3 节第 02 项标题下的定义段，圈出时间状语，交代先告知、再同意的顺序。","terms":["ethical approval · 伦理审批","informed consent · 知情同意"],"question":"伦理委员会批准了研究，能由此推出参与者都已同意吗？","answer":"不能。ethical approval 由伦理委员会提供，informed consent 来自知情后的参与者，两者主体和程序不同。"},
    {"page":75,"scan":83,"unit":15,"title":"Methods","topic":"从被动句中找研究手段","note":"方法部分常用过去时和被动语态，先找到完整谓语，再找说明手段的短语。第 4 节本页问句之后的语言特点段适合英译汉，把 by doing 译成“通过做……”，动词表里的 assess（评估）与 validate（验证）分开记。","terms":["assess · 评估","validate · 验证"],"question":"Accuracy was assessed by comparing two readings. 哪一部分是谓语，哪一部分解释手段？","answer":"was assessed 是过去时被动谓语。by comparing two readings 说明如何评估，即通过比较两次读数。"},
    {"page":76,"scan":84,"unit":15,"title":"Methods","topic":"性质和数值配对","note":"第 5 节例文 1 的 2.1 小节，先在第 1–2 句配对 property（性质）和 value（数值），再判断第 3–14 句主要交代哪类材料。选译第 8–10 句，先讲做了什么，再补充采用的手段，专业名称可先用符号占位。","terms":["property · 性质","value · 数值"],"question":"读到 density、2.4 和 g/cm³，怎样把这三项放入数据表？","answer":"density 是性质或指标，2.4 是数值，g/cm³ 是单位。数值与单位应一起对应到所测性质。"},
    {"page":77,"scan":85,"unit":15,"title":"Methods","topic":"改写时保留时态语态","note":"例文 1 的 2.2 小节第 15–25 句写实验过程，2.4 小节从第 26 句开始转入分析方法。选译第 15–16 句，找出表示“开展”的谓语，试把 conduct 和 carry out 互换，保留原句的时态和语态。","terms":["conduct · 开展","carry out · 进行"],"question":"把 The tests were conducted in May. 中的 conduct 换成 carry out，怎样保留原时态和语态？","answer":"The tests were carried out in May. 保留 were，用过去分词 carried，并保留 out。"},
    {"page":78,"scan":86,"unit":15,"title":"Methods","topic":"分别提取地点和时间","note":"上半页接着读分析方法，下半页换到例文 2，先问“研究在哪里进行”。选译例文 2 第 1–2 句，把表示地点的 located（位于）与 sampling period（取样期间）分别标出来，核对主句谓语和修饰成分。","terms":["located · 位于","sampling period · 取样期间"],"question":"The site was located near a lake. Sampling lasted two weeks. 哪些词回答哪里、多久？","answer":"near a lake 交代地点，two weeks 给出取样持续时间。不要把时间短语接到地点信息上。"},
    {"page":79,"scan":87,"unit":15,"title":"Methods","topic":"连续取样的时间范围","note":"例文 2 的 2.1 小节交代 sampling（取样），第 10–11 句里先找主语和谓语，再给地点、时间各画一条线。选译第 10 句，注意 consecutive（连续的）限定哪一个时间段，别把并列的日期全看成连续日期。","terms":["sampling · 取样","consecutive · 连续的"],"question":"在 three consecutive days in May 中，consecutive 修饰哪个词？是否说明整个五月都在取样？","answer":"它修饰 days，表示五月中连续三天，不能推出整月都取样。"},
    {"page":80,"scan":88,"unit":15,"title":"Methods","topic":"完整谓语与分词短语","note":"读 2.3 小节右栏，认清 passive voice（被动语态）和 present participle（现在分词）。第 20–23 句只做语法拆分，圈出“be 动词＋过去分词”，再框出补充方式的短语，专业段落不列为优先翻译。","terms":["passive voice · 被动语态","present participle · 现在分词"],"question":"The samples were analyzed using a microscope. 哪部分是被动谓语，哪部分补充手段？","answer":"were analyzed 是被动谓语。using a microscope 为现在分词短语，补充说明使用的工具。"},
    {"page":81,"scan":89,"unit":15,"title":"Methods","topic":"统计语境下的显著性","note":"2.4 小节讲测定，2.5 小节转入 statistical analysis（统计分析）。选译第 38 句的比较部分，先找“比较了什么”，再找“怎样才算有显著差异”。significantly 在统计语境中译为“显著地”，避免误译成“重要地”。","terms":["statistical analysis · 统计分析","significantly · 显著地"],"question":"Group A scored significantly higher than Group B. 在统计检验语境中，significantly 应怎样译？","answer":"可译为“甲组得分显著高于乙组”。显著性涉及具体检验条件，单凭这个词无法判断实际差异有多大。"},
    {"page":82,"scan":90,"unit":15,"title":"Methods","topic":"两张表如何对照","note":"上半页接例文的分析段，下半页阅读练习重新从第 1 句编号。选译练习 3.1 第 1–2 句，区别 composition（成分）和 density（密度），把 while 连接的两个表格信息译成“……，而……”。再找出转向制作过程的小标题。","terms":["composition · 成分","density · 密度"],"question":"Table 1 shows composition, while Table 2 gives density. 这里的 while 表示同时发生吗？","answer":"这里用于对照，可译为“表 1 给出成分，而表 2 给出密度”。分别核对表号和指标。"},
    {"page":83,"scan":91,"unit":15,"title":"Methods","topic":"仪器与测量任务","note":"先看第 16 句后的清单，回答用了哪些 instrument（仪器），再看 3.3 节，回答做了哪些 measurement（测量）。选译 3.3.1 第 17–19 句，给三句依次贴上“测量依据、测量时间、数据出处”的标签。","terms":["instrument · 仪器","measurement · 测量"],"question":"“电子天平”和“测量样品质量”分别回答哪个方法问题？","answer":"前者回答用了何种仪器 instrument，后者回答进行了什么测量 measurement。"},
    {"page":84,"scan":92,"unit":15,"title":"Methods","topic":"区分比较手段和数据出处","note":"做页底归类表，用“材料、过程、仪器、如何测量”四个问题回查前两页。选译第 31–33 句，比较 by comparing（通过比较）和表格引用的不同作用。第 36 句的 correspond to 译为“对应于”。","terms":["by comparing · 通过比较","correspond to · 对应于"],"question":"by comparing the two groups 与 as shown in Table 2 分别能帮你找到什么信息？","answer":"前者指出采用组间比较的方法，后者指出读者可到表 2 查相关数据。"},
    {"page":85,"scan":93,"unit":16,"title":"Results","topic":"结果段里的时间线","note":"结果部分先问“发现了什么”，解释原因通常留给讨论。优先翻译第 1 节概述，并复习第 2 节的五项特点，尤其是客观性和时态。试填空并说出原因，Figure 1 ___ (show) that costs ___ (fall) last year. 图中现在可见的内容用 shows，过去发生的下降用 fell。","terms":["results · 结果","discussion · 讨论"],"question":"Figure 1 ___ (show) that costs ___ (fall) last year. 这两个动词怎样填？","answer":"shows、fell。图中现在可见的信息用一般现在时，去年发生的下降用一般过去时。"},
    {"page":86,"scan":94,"unit":16,"title":"Results","topic":"用三步写结果","note":"第 3 节的三步要能默写，先交代必要信息，再描述图表数据，最后概括发现。练习区分“甲组 80 分，乙组 70 分”和“甲组平均高 10 分”，前者列数值，后者报告比较结果。优先翻译第 4 节第 2–3 段，记住图表独立编号，按本书说明，figure legend（图注）在图下，table legend（表题）在表上。","terms":["figure legend · 图注","table legend · 表题"],"question":"“甲组 80 分，乙组 70 分”怎样改写成比较性发现？放在结果段哪一步？","answer":"可改成“甲组比乙组高 10 分”。先交代必要信息，再描述数据，最后概括发现，改写句属于第三步。"},
    {"page":87,"scan":95,"unit":16,"title":"Results","topic":"选占比图还是流程图","note":"用上方供暖图练跨年比较，再看下方两张 pie chart（饼图），每个年份的占比各自合计为 100%。选译第 02 项首段前三句，注意“与……成正比”的表达。第 03 项的 flow chart（流程图）用箭头说明步骤次序，适合回答“接下来做什么”。","terms":["pie chart · 饼图","flow chart · 流程图"],"question":"要看一年内各项占比，又要查某流程的下一步，应分别用什么图？","answer":"占比用 pie chart，同一年各部分合计 100%。步骤用 flow chart，按箭头追踪顺序。"},
    {"page":88,"scan":96,"unit":16,"title":"Results","topic":"读季度折线图","note":"上方看流程分支，下方用 line chart（折线图）描述连续几个季度的变化。选译第 04 项首段前三句，圈出 trend（趋势），再用一句英文概括例图，如 Revenue peaked in the second quarter and then fell.","terms":["line chart · 折线图","trend · 趋势"],"question":"收入在第二季度最高，随后下降。怎样用英文一句话概括变化？","answer":"Revenue peaked in the second quarter and then fell. peaked 指峰值所在季度，then 表示之后的变化。"},
    {"page":89,"scan":97,"unit":16,"title":"Results","topic":"相关方向与因果判断","note":"读两张 scatter plot（散点图），看点群从左往右的总体走向，上图呈正相关，下图呈负相关。优先翻译第 05 项第 2 段第 2–4 句，练习“越……越……”和正负方向。correlation（相关性）本身不能证明因果关系。","terms":["scatter plot · 散点图","correlation · 相关性"],"question":"一张散点图的点群从左上走向右下，能得到什么结论？","answer":"提示总体为负相关，即一个变量增大时另一个趋于减小。仅凭散点图不能认定因果。"},
    {"page":90,"scan":98,"unit":16,"title":"Results","topic":"气泡的位置与面积","note":"area chart（面积图）突出一段时间内数量变化的幅度，bubble diagram（气泡图）还能通过圆的大小编码信息。选译第 07 项末两句，再看 P91 示例，大圆表示人数多，圆的位置才反映年龄与上网时长。","terms":["area chart · 面积图","bubble diagram · 气泡图"],"question":"在本页介绍的气泡图示例里，气泡大就表示上网时间长吗？","answer":"不一定。圆的大小编码人数，位置才反映年龄与上网时长。先读图例再解释。"},
    {"page":91,"scan":99,"unit":16,"title":"Results","topic":"示意图为何能省略细节","note":"第 08 项的 schematic diagram（示意图）用 symbol（符号）表现系统的组成与关系。选译定义段前两句，圈出表示省略和添加的动词，再回答为什么图中可以省掉某些实物细节。","terms":["schematic diagram · 示意图","symbol · 符号"],"question":"示意图省去零件的颜色和真实轮廓，仍能有效传达什么？","answer":"可以用符号和连接关系突出系统的组成与工作关系。是否保留某项细节取决于表达目的。"},
    {"page":92,"scan":100,"unit":16,"title":"Results","topic":"把百分比写成发现","note":"第 5 节第 01 项优先双向翻译前两个圆点的说明文字，例子可先跳过。data（数据）可以是原始值、均值或百分比，results（结果）概括这些数据说明了什么。自测“甲 62%，乙 48%”在列数据，“甲高于乙”在报告发现。","terms":["data · 数据","results · 结果"],"question":"甲组 62%，乙组 48%。相差多少个百分点？怎样把数据改成结果句？","answer":"相差 14 个百分点。可写“甲组比例比乙组高 14 个百分点”。两项原始比例给出数据，比较句概括发现。"},
    {"page":93,"scan":101,"unit":16,"title":"Results","topic":"account for 在比例句中的词义","note":"第 02 项先把信号词按“报数值、报发现”分两栏，account for 在比例句中译为“占”，indicate 译为“表明”。选译下方第 6 节例文 3.1 第 1–2 句，画出方向相反的比较词，检查中文里有没有体现转折。","terms":["account for · 占（比例）","indicate · 表明"],"question":"Group A accounted for 40% of the sample. 怎样译？这里指解释原因吗？","answer":"“甲组占样本的 40%。”后接比例时 account for 表示“占”，不是解释某个现象的原因。"},
    {"page":94,"scan":102,"unit":16,"title":"Results","topic":"总体与偶尔出现","note":"3.1 第 5–8 句示范发现与数据合写，试把每个判断连回表 1。选译第 5–6 句，对比 generally（总体而言）与 occasionally（偶尔）的限定作用，别把趋势写成“总是如此”。","terms":["generally · 总体而言","occasionally · 偶尔"],"question":"为什么把 generally higher 译成“始终更高”会改变研究含义？","answer":"generally 只表示总体趋势，允许例外。始终更高排除了所有例外，语气过强。"},
    {"page":95,"scan":103,"unit":16,"title":"Results","topic":"更高是否意味着显著","note":"先遮住表 2，读例文 3.2 第 15–17 句，判断两组比较结论是否一致。优先选译第 16–17 句，保留 although（尽管）与 in contrast（相比之下）表达的让步和对照，尤其要译清“数值较高”和“差异显著”的区别。","terms":["although · 尽管","in contrast · 相比之下"],"question":"两组均值一个较高，差异却未达到统计显著性。请用 although 合并成英文。","answer":"Although Group A had a higher mean, the difference was not statistically significant. 较高说的是数值方向，显著性另看统计检验。"},
    {"page":96,"scan":104,"unit":16,"title":"Results","topic":"比较方向别写反","note":"阅读练习第 1 题要求找描写结果的词。选译第 7–9 句，先画出 significant difference（显著差异）和 marked delay（明显延迟），再把每次比较的双方写在旁边，防止把比较方向译反。","terms":["significant difference · 显著差异","marked delay · 明显延迟"],"question":"A showed a marked delay relative to B. 哪个对象延迟？能确定差异通过统计检验吗？","answer":"A 相比 B 有明显延迟。marked 表示明显，不能据此直接断定存在统计显著差异。"},
    {"page":97,"scan":105,"unit":16,"title":"Results","topic":"兼顾长期与局部变化","note":"阅读练习第 2 题只有两幅图，无须背译段落。图 1 用 fluctuate（波动）兼顾总体上升与局部回落，图 2 用 decline（下降）描述海豚数量的变化。口头练一句对比，如 Dolphin numbers fell every year, while whale numbers recovered in 2019.","terms":["fluctuate · 波动","decline · 下降"],"question":"折线有升有降，但终点明显高于起点。怎样同时表达波动和总体上升？","answer":"可说 The number fluctuated but rose overall. 不能因为总体上升就写为逐年增加。"},
    {"page":98,"scan":106,"unit":17,"title":"Discussion","topic":"讨论如何回应引言","note":"双向翻译练第 1 节总述首段。给每项研究发现配一个引言问题，再为它写一句解释。记 interpret（解释）和 implication（含义、启示），本书允许结果与讨论合写。","terms":["interpret · 解释","implication · 含义、启示"],"question":"“甲组高 10 分”和“差异可能来自复习间隔”，哪一句在做讨论？","answer":"后一句尝试解释发现，属于讨论。前一句直接报告比较结果。即使两节合写，句子功能仍可区分。"},
    {"page":99,"scan":107,"unit":17,"title":"Discussion","topic":"讨论的三步","note":"把讨论的三步复述成“回顾研究 → 巩固结果 → 交代局限与后续方向”。第二步中练习分辨报告结果、解释意义、对比前人、提出其他解释四种动作。精译第 2 步中的第 2、4 小段，记 consolidate（巩固）和 alternative explanation（其他解释）。","terms":["consolidate · 巩固","alternative explanation · 其他解释"],"question":"作者在解释结果后又提出另一种可能机制，这一动作更接近讨论的哪一步？","answer":"第二步，巩固结果。这里是在提出 alternative explanation。讨论的三步为回顾研究、巩固结果、交代局限及后续方向。"},
    {"page":100,"scan":108,"unit":17,"title":"Discussion","topic":"证据与评价","note":"英译中练阅读技巧第 01 小节首段，把“能用证据查实”和“作者怎样评价”分开。圈出 opinion（观点）及 tentative（试探性的），情态词只是提示，最后仍要看整句表达什么。","terms":["opinion · 观点","tentative · 试探性的"],"question":"“耗时降低了两秒”和“这项改进很有价值”，哪一句可以直接与计时记录核对？","answer":"前一句可查记录。后一句包含价值判断，还要知道具体使用场景和评价标准。"},
    {"page":101,"scan":109,"unit":17,"title":"Discussion","topic":"相关关系与机制假设","note":"分类练页面上半部分的两组表达。correlation（相关性）不自动等于因果，hypothesize（提出假设）也不代表证实，任选一条比较句和一条表态句口译。","terms":["correlation · 相关性","hypothesize · 提出假设"],"question":"作者发现两个变量相关，又 hypothesize 某种机制。能说该机制已得到证实吗？","answer":"不能。相关是观察结果，提出机制是假设，检验该解释还需要新的证据。"},
    {"page":102,"scan":110,"unit":17,"title":"Discussion","topic":"研究范围和转折","note":"试译范例第 5、6 句，依次在旁边写下研究目标和未涉及的内容。看到 however（然而）先确认转折落在哪里，再用 aim（目的）给讨论划出范围。","terms":["however · 然而","aim · 目的"],"question":"研究目标是比较速度，随后说 however, accuracy was not assessed。哪一项超出这一研究的范围？","answer":"准确性没有接受评估，不能从速度结果推出准确性也提高了。先圈目标，再圈转折后的限制。"},
    {"page":103,"scan":111,"unit":17,"title":"Discussion","topic":"推断的把握程度","note":"第 14、15 句先提出证据上的限制，随后给出可能的解释。译出 probably（很可能）的语气，再看第 19–21 句怎样借 previous studies（既往研究）转入文献回顾。","terms":["probably · 很可能","previous studies · 既往研究"],"question":"This probably reflects a sampling bias. 为什么不宜译成“这证明了取样有偏差”？","answer":"probably 只说明可能性较高。可译成“这很可能反映了取样偏差”，避免把解释写成证实。"},
    {"page":104,"scan":112,"unit":17,"title":"Discussion","topic":"suggest 管到哪一层","note":"试译范例第 34、36 句，先读右栏提示，再找 suggest（提示、表明）管到哪个从句。把作者的判断和中间那句观测结果分开，不要把推断说成定论。","terms":["suggest · 提示、表明"],"question":"The data suggest that the delay may affect recall. 哪两个词提醒你保留推测语气？","answer":"suggest 和 may。可译为“数据提示，延迟可能影响回忆表现”。that 后是被推断的内容。"},
    {"page":105,"scan":113,"unit":17,"title":"Discussion","topic":"与前人研究对照","note":"第 39–42 句连读，圈出“了解有限、转折、与前人一致”三个位置。试译第 41 句，记 be in line with（与……一致），再指出下句的研究指谁的工作。","terms":["be in line with · 与……一致"],"question":"Our results are in line with earlier studies. 这句说明什么？能推出两组数值完全相同吗？","answer":"说明研究结果与此前工作一致。它可以指方向或总体结论相符，未必是数值完全相同。"},
    {"page":106,"scan":114,"unit":17,"title":"Discussion","topic":"部分否定的范围","note":"英译中练公园绿化例文第 1–4 句。注意 not all（并非所有）引出反例，五个练习问题分别让你找证据、与已有知识的联系、解释、启示及后续建议。记 urban heat island（城市热岛）。","terms":["not all · 并非所有","urban heat island · 城市热岛"],"question":"Not all parks reduced local temperatures. 是“所有公园都没有降低当地气温”吗？","answer":"应译成“并非所有公园都降低了当地气温”。not all 否定的是全体成立，不能直接译成一个也没有。"},
    {"page":107,"scan":115,"unit":17,"title":"Discussion","topic":"数据、意义与方法评价","note":"精译第 21–23 句，第 21 句给数据，第 22 句引出通风的意义，第 23 句评价方法。再圈出第 26–28 句中的后续研究建议，记 ventilation（通风）和 thermal comfort（热舒适度）。","terms":["ventilation · 通风","thermal comfort · 热舒适度"],"question":"公园改善通风的案例中，报告测量值、解释通风的作用、评价测量方法，分别在做什么？","answer":"依次是报告结果、说明意义、评价方法。后面若提出进一步检验的建议，再归为后续研究。"},
    {"page":108,"scan":116,"unit":18,"title":"Conclusion","topic":"结论需要回应的问题","note":"双向翻译练总述第 1、2 段。用四个问题复述结论的任务，即原问题和中心论点是什么、论文说了什么、有什么意义、以后还能做什么。记 restatement（重申）和 significance（意义）。","terms":["restatement · 重申","significance · 意义"],"question":"读完结论，如何用四个问题检查自己有没有抓住重点？","answer":"原来的问题与主张是什么？取得了什么发现？这些发现有何意义？未来还能做什么？要以文章实际提供的信息为准。"},
    {"page":109,"scan":117,"unit":18,"title":"Conclusion","topic":"实际应用与后续研究","note":"页首 C 小节适合双向翻译。读 recommendations（建议）时，问作者讲的是成果能用在哪里，还是下一步要研究什么。遇到 practical application（实际应用）就找具体使用场景。","terms":["recommendations · 建议","practical application · 实际应用"],"question":"“建议在教室试用”和“建议进一步比较不同年龄组”，分别指向什么？","answer":"前者提出实际应用场景，后者提出后续研究方向。都能是 recommendations，要看具体动作。"},
    {"page":110,"scan":118,"unit":18,"title":"Conclusion","topic":"领域导向的结论","note":"精译第 02 小节首段。field-oriented（领域导向的）结论可按“领域问题 → 解决办法 → 评价”展开，也可采用论证方式。用下方工业废料例文给这三步各标出一句，记 evaluation（评价）。","terms":["field-oriented · 领域导向的","evaluation · 评价"],"question":"一段结论先提行业难题，再介绍解决方案，最后评估效果，偏向哪一种结论？","answer":"偏向 field-oriented，领域导向。线索是以领域问题为起点，沿着问题、解决办法、评价展开。"},
    {"page":111,"scan":119,"unit":18,"title":"Conclusion","topic":"支持假设的证据强度","note":"把信号词按总结、重申假设、说明意义、指出局限分组，各口译一句。看到 support（支持）时，先确认作者支持的是哪条 hypothesis（假设），不要擅自加强为“完全证实”。","terms":["support · 支持","hypothesis · 假设"],"question":"The results support our hypothesis. 能翻译成“结果完全证实了假设”吗？","answer":"不宜。support 译为“支持”，没有给出“完全证实”的强度。还应核对 our hypothesis 指的是哪条具体假设。"},
    {"page":112,"scan":120,"unit":18,"title":"Conclusion","topic":"结论中的后续工作","note":"页首用 follow-up study（后续研究）引出下一步工作。看例 1 水处理比较，先盖住右栏，第 1 句定位研究问题，第 2–9 句划出结果及解释，注意 nevertheless（尽管如此）引出的转折。","terms":["follow-up study · 后续研究","nevertheless · 尽管如此"],"question":"上句概括了主要结果，下句出现 nevertheless 和 follow-up study。怎样判断下句在做什么？","answer":"先找转折后哪些限制仍存在，再确定后续研究拟解决什么问题。不能把拟开展的工作当成已有成果。"},
    {"page":113,"scan":121,"unit":18,"title":"Conclusion","topic":"潜力与已验证的应用","note":"英译中练例 1 第 14 句，把 potential（潜力）译成未来可能性。对照例 2，留意整段用 past tense（过去时）报告实际结果，判断结论是否必须逐项写齐所有要素。","terms":["potential · 潜力","past tense · 过去时"],"question":"A method has the potential to reduce costs. 这句话能证明方法已经降低成本吗？","answer":"不能。可译成“这一方法具有降低成本的潜力”。若要说明已经发生，还应有实际测量或应用结果。"},
    {"page":114,"scan":122,"unit":18,"title":"Conclusion","topic":"论文导向和领域导向","note":"练习第 1 题先看段落重心。A 主要回顾本次森林调查及解释，偏 thesis-oriented（论文导向的）。B 从居家测量的应用与局限切入，偏领域导向，试译开头两句，注意 accuracy（准确性）的适用范围。","terms":["thesis-oriented · 论文导向的","accuracy · 准确性"],"question":"结论 A 主要回顾本研究的调查与发现，结论 B 从实际应用的问题和局限切入，分别偏哪一类？","answer":"A 偏 thesis-oriented，论文导向。B 偏 field-oriented，领域导向。判断要看整段的组织重心。"},
    {"page":115,"scan":123,"unit":18,"title":"Conclusion","topic":"比率顺序与推测语气","note":"练习第 2 题给 PM2.5 段落标记研究问题、结果、解释、意义、局限和后续工作，缺项留空。英译中练推测硝酸盐比例原因的那一句，保留 presumably（据推测）的语气，注意 ratio（比率）中分子和分母的顺序。","terms":["presumably · 据推测","ratio · 比率"],"question":"the ratio of A to B 中谁作分母？若句中还有 presumably，应保留什么信息？","answer":"比率为 A/B，分母是 B。presumably 表示据推测，提醒读者后面的解释仍有不确定性。"},
    {"page":116,"scan":124,"unit":19,"title":"Acknowledgements","topic":"致谢的位置和对象","note":"双向翻译练总述前两段。致谢通常在结论之后、参考文献之前，阅读时分清谁给学术帮助、谁出资。记 grant（资助款）、fellowship（研究资助或奖学金）。","terms":["grant · 资助款","fellowship · 研究资助或奖学金"],"question":"通常在哪两个部分之间找致谢？一位技术员和一项 grant 分别体现什么帮助？","answer":"通常在结论后、参考文献前。技术员提供技术或学术协助，grant 体现经费支持。"},
    {"page":117,"scan":125,"unit":19,"title":"Acknowledgements","topic":"具体说明感谢的原因","note":"先读第 03 小节，检查致谢有没有说清具体对象，再到阅读技巧找出表示感谢的搭配。选两组改写同一句话，记 appreciation（感谢）和 be indebted to（感激、受惠于）。","terms":["appreciation · 感谢","be indebted to · 感激、受惠于"],"question":"怎样用 be indebted to 感谢一位协助校准仪器的同事？","answer":"可写 We are indebted to our colleague for calibrating the instruments. 用 to 引出对象，for 引出具体帮助。"},
    {"page":118,"scan":126,"unit":19,"title":"Acknowledgements","topic":"资助是否等于认同","note":"读练习 A、B 时分别圈资助者和项目，别把机构名和项目编号混写。英译中练 A 末句，not necessarily 是“不一定”，署名者的观点不一定代表资助机构。","terms":["not necessarily · 不一定"],"question":"The views do not necessarily represent the funder’s position. 是否表示资助者肯定反对作者？","answer":"不表示。作者观点“不一定代表资助方的立场”，既不能断定赞同，也不能断定反对。"},
    {"page":119,"scan":127,"unit":20,"title":"References","topic":"转述也要标明来源","note":"先译总述首段，回答查引文能看出哪些信息。再译第 2 节开头和第 01 小节的定义，分清 in-text citation（文内引文标注）与 end reference（文后参考文献条目），直接照引、间接转述均须标明来源。","terms":["in-text citation · 文内引文标注","end reference · 文后参考文献条目"],"question":"已经用自己的话改写了别人的发现，是否还需要标注？文末要提供什么？","answer":"仍需说明来源。文内用 in-text citation 标明引用，文末用 end reference 提供可检索的完整信息。"},
    {"page":120,"scan":128,"unit":20,"title":"References","topic":"APA 文内标注","note":"对照第 02 小节首句和第 3 节 APA 首段，练“完整书目信息”和“文中简写”的双向翻译。APA 例句先看姓氏、年份，作者已写进主句时，括号中可只留年份。记 publication date（出版日期）。","terms":["publication date · 出版日期"],"question":"按本页 APA 的一般转述示例，若主句里已写出作者姓氏，括号通常保留什么？","answer":"通常保留出版年份，例如 Chen (2020)。完整出版信息到文末查找，具体格式按题干要求。"},
    {"page":121,"scan":129,"unit":20,"title":"References","topic":"书目排序与多人作者","note":"用 B 小节中书、期刊和网页的条目做来源辨认，标出作者与年份。英译中练小节结尾的排序说明，记 alphabetical order（字母顺序）和 et al.（等人），作者人数规则按课堂采用的版本复习。","terms":["alphabetical order · 字母顺序","et al. · 等人"],"question":"看到作者后面的 et al. 和文末按姓氏排列的列表，各说明什么？","answer":"et al. 表示还有其他作者。alphabetical order 指按字母顺序排列。本页讨论的 APA 示例按作者姓氏等信息排序。"},
    {"page":122,"scan":130,"unit":20,"title":"References","topic":"MLA 的页码定位","note":"页上方的 MLA 例句用作者姓和页码定位，正文已说作者时，括号里可只留页码。对比 P120 的 APA，试译本页首句，记 page number（页码）、parentheses（圆括号）。","terms":["page number · 页码","parentheses · 圆括号"],"question":"按本页 MLA 例子，正文已经写出作者姓氏，括号里的 27 通常是什么信息？","answer":"页码 page number。与 APA 中常见的作者与年份组合区分，仍需结合全文格式判断。"},
    {"page":123,"scan":131,"unit":20,"title":"References","topic":"IEEE 的文献编号","note":"双向翻译练 IEEE 的 A 小节开头。正文用 square brackets（方括号）标出编号，文后按首次引用顺序排列。把 [2] 对到文后第 2 条，再与 APA 和 MLA 的字母排序对照。","terms":["square brackets · 方括号"],"question":"按 IEEE 顺序，同一篇文献第一次标为 [2]，后面再次引用时要另编一个号码吗？","answer":"不用。沿用 [2]，对应文后的第 2 条。文后条目按首次引用顺序排列。"},
    {"page":124,"scan":132,"unit":20,"title":"References","topic":"从文内标记查找来源","note":"试译阅读技巧整段，按“识别格式 → 判断来源类型 → 提取检索信息”复述。例 1 第 3 句末有两个编号，去下一页找出两条 source（来源），别把它们看成页码。","terms":["source · 来源"],"question":"看到一句话末尾有 [3], [7]，该直接去翻第 3 页和第 7 页吗？","answer":"先确认是顺序编码式引文，再到文后查第 3、7 条来源。文献编号与书中页码用途不同。"},
    {"page":125,"scan":133,"unit":20,"title":"References","topic":"两种引文怎样回查","note":"对比上半页的数字编号与例 2 的作者和年份。先把第一个括号中的 surname（姓氏）和 year（年份）圈出来，在下一页找回对应条目，并说出两例各用什么体例。","terms":["surname · 姓氏","year · 年份"],"question":"[4] 与 (Chen, 2020) 分别应带着哪些线索查文末列表？","answer":"前者用条目编号 4，后者用作者姓氏 Chen 和年份 2020。按本单元示例分别对应 IEEE、APA。"},
    {"page":126,"scan":134,"unit":20,"title":"References","topic":"分清卷、期和页码","note":"从列表开头找出相同两位作者在不同年份的两篇文章，再挑一条标出 volume（卷）和 issue（期）。本页示例中 8(4) 表示第 8 卷第 4 期，后面的数字范围才是页码。","terms":["volume · 卷","issue · 期"],"question":"某期刊条目写成 8(4), 35–49。卷号、期号、页码各是哪一部分？","answer":"第 8 卷 volume 8，第 4 期 issue 4，页码 35–49。括号里的 4 不是起始页。"},
    {"page":127,"scan":135,"unit":20,"title":"References","topic":"编号范围与页码范围","note":"练习 A 先遮住文后列表，凭正文中的连续编号预测引文格式，再打开列表复核。按本单元给出的三种体例应选 IEEE，记 citation style（引文格式），顺便分清编号范围与页码范围。","terms":["citation style · 引文格式"],"question":"若正文用 [3]–[5]，文末列表按首次引用排列，在本单元三种格式中选哪一种？","answer":"选 IEEE。[3]–[5] 指第 3 至 5 条文献，连续的文献编号不能当成页码范围。"},
    {"page":128,"scan":136,"unit":20,"title":"References","topic":"来源名称会误导判断吗","note":"练习 B 由“姓氏、年份”判断为 APA，练习 C 由“姓氏和页码”判断为 MLA。B 的会议论文集名称里也出现 IEEE，判断时要看引用方式。记 proceedings（会议论文集）。","terms":["proceedings · 会议论文集"],"question":"一条参考文献的会议名称带 IEEE，正文却用作者姓氏和年份。按教材三种格式，优先判断为何种？","answer":"优先判断为 APA。IEEE 可以只是会议或出版机构名称。若正文用作者姓氏与页码，还应考虑 MLA。"}
  ],
  translations: [
    {"id":1,"page":1,"round":1,"location":"Part One 导言，标题下整段","direction":"中译英","check":"namely 引出同位说明，先写学习意义，再补十个名称和用途。"},
    {"id":2,"page":2,"round":1,"location":"§1 第一段，科技文献的定义","direction":"英译中再回译","check":"找 comprise 的宾语及定语从句。实证与理论并列，别把后者译成前者的解释。"},
    {"id":3,"page":2,"round":1,"location":"§2 第二段，三层文献","direction":"中译英","check":"先交代分类标准，再用三个平行动词表示首次报告、综合前人、整理供查。"},
    {"id":4,"page":7,"round":1,"location":"C 的定义和目的段","direction":"双向","check":"区分频率和把握程度。tend to 说明倾向，may 保留可能。"},
    {"id":5,"page":12,"round":1,"location":"§2 的 02 开头两段","direction":"英译中","check":"辨别报告本人的研究与评价已有研究，注意综述也会刊在期刊上。"},
    {"id":6,"page":19,"round":1,"location":"§1 首段及 §2 首段","direction":"中译英","check":"专著、学术专著各有什么特点。不要把集中研究一个主题译成只能一人撰写。"},
    {"id":7,"page":22,"round":1,"location":"§1 整段","direction":"英译中","check":"保留研究成果认可程度的限制。另练 conference paper 和 proceedings。"},
    {"id":8,"page":25,"round":1,"location":"§1 毕业论文定义","direction":"中译英","check":"提交者、提交物、学位条件缺一不可。强调只是条件之一。"},
    {"id":9,"page":29,"round":1,"location":"§1 首段，技术报告","direction":"双向","check":"记 process、progress 和 results，注意建议和结论是否必有。"},
    {"id":10,"page":32,"round":1,"location":"§1 第 1–3 段","direction":"英译中","check":"区分报道时效、科学准确性和通俗表达，避免漏掉依据。"},
    {"id":11,"page":35,"round":1,"location":"§1 定义与地域性，§2 申请材料","direction":"双向","check":"分清申请、授予、权利要求。处理范围、条件、否定时放慢一点。"},
    {"id":12,"page":38,"round":1,"location":"§1 的产品说明书定义","direction":"双向","check":"把产品本身、制造商信息和适用标准分组。注意说明的对象与作用。"},
    {"id":13,"page":40,"round":1,"location":"§1 整段","direction":"中译英","check":"发布主体、受众和目的分开，辨别“由政府发布”和“关于政府的报道”。"},
    {"id":14,"page":43,"round":1,"location":"§1 首段","direction":"双向","check":"指出标准提供什么，再把安全、可靠和一致写成三个并列成分。"},
    {"id":15,"page":47,"round":1,"location":"Part Two 导言，研究论文定义和构成","direction":"双向","check":"先概括研究论文干什么，再按本书的九个单元记各部分，核对并列层次。"},
    {"id":16,"page":48,"round":1,"location":"§1 前两段及 A、B 标题类型定义","direction":"双向","check":"标题的作用和要求并列，区分只交代主题与直接陈述结论。"},
    {"id":17,"page":55,"round":1,"location":"§1 前两段及五要素","direction":"中译英","check":"简明、具体、可独立读懂。把目的和方法放到对应的位置。"},
    {"id":18,"page":56,"round":1,"location":"§2 的 01 与 02 两个定义段","direction":"双向","check":"一个交代发现，一个提示范围，先写区别再写共有目的。"},
    {"id":19,"page":63,"round":1,"location":"§1 第一段和 Move 2","direction":"中译英","check":"解释为什么研究，再区分 previous 与 present 的时间指向。"},
    {"id":20,"page":64,"round":1,"location":"接 P63 末尾的 Move 3，再看 Move 4","direction":"双向","check":"对照空白与回应。用 little is known 与 this study examines 分开。"},
    {"id":21,"page":72,"round":1,"location":"§1 前两段","direction":"双向","check":"方法提供必要信息，读者可以判断研究设计并尝试重复，注意动词并列。"},
    {"id":22,"page":85,"round":1,"location":"§1 概述","direction":"双向","check":"把观察到的事实与解释分开，再回看 P86 的三步。"},
    {"id":23,"page":92,"round":1,"location":"§5 的 01 前两点","direction":"双向","check":"报数值和概括结果分别练习。把例句中的两组数据转成一句差异描述。"},
    {"id":24,"page":98,"round":1,"location":"§1 首段","direction":"双向","check":"先说讨论回应哪个研究问题，再说它如何解释发现，保留可合写的语气。"},
    {"id":25,"page":99,"round":1,"location":"第二步里的第 2、4 小段","direction":"英译中","check":"意义、前人研究和备选解释各自标出。不要把推断改成证实。"},
    {"id":26,"page":108,"round":1,"location":"总述第 1、2 段","direction":"双向","check":"重申问题与论点、概括发现、说明意义、展望。结论与结果分开译。"},
    {"id":27,"page":116,"round":1,"location":"总述前两段","direction":"中译英","check":"位置、学术协助、经费支持三个信息点都要保留。"},
    {"id":28,"page":119,"round":1,"location":"总述首段和 §2 的 01 定义","direction":"双向","check":"区分正文标记与文末条目，直接引用和转述都要注明来源。"},
    {"id":29,"page":5,"round":2,"location":"B 开头，名词化的定义与作用","direction":"英译中","check":"动作变成名词后，补回谁做、对谁做。必要时拆成两句。"},
    {"id":30,"page":11,"round":2,"location":"§1 定义和用途","direction":"双向","check":"刊物、具体一期和单篇文章要分开。期刊常作出版物整体。"},
    {"id":31,"page":16,"round":2,"location":"§5 开头的引文索引定义","direction":"英译中","check":"读清谁引用谁，译后检查新旧文章的方向。"},
    {"id":32,"page":21,"round":2,"location":"§4 结构和内容的对照","direction":"英译中","check":"while 在对照中译成“而”，in terms of 引入比较角度。"},
    {"id":33,"page":26,"round":2,"location":"§4 第 2、3 段","direction":"双向","check":"按本书区分硕士、博士论文，区别研究要求及原创贡献。"},
    {"id":34,"page":27,"round":2,"location":"§5 目的和评价方式的说明","direction":"英译中","check":"分别勾出毕业论文和期刊文章，明确每项标准对应谁。"},
    {"id":35,"page":30,"round":2,"location":"§3 第 1、4 段","direction":"英译中","check":"分别处理保密倾向、独立成篇和连续编号，哪两者可以共存？"},
    {"id":36,"page":45,"round":2,"location":"§3 第 2 段开头","direction":"英译中","check":"分清制定标准的组织和所制定的系列，注意 ISO 与 ISO 9000。"},
    {"id":37,"page":49,"round":2,"location":"§2 首段，接到 P50","direction":"英译中","check":"用上标对应机构，再从脚注判断通讯作者。"},
    {"id":38,"page":59,"round":2,"location":"页首 §4 前的两段","direction":"英译中","check":"保留“通常”“有时”等限定词，时态规律不能绝对化。"},
    {"id":39,"page":68,"round":2,"location":"样例 1 第 12–14 句","direction":"英译中","check":"先说前人研究了什么，再转入证据不足，rarely 不要译作 never。"},
    {"id":40,"page":73,"round":2,"location":"§2 三个分类段","direction":"中译英","check":"分类标准和类别要成对，不能把不同层次的类型并列。"},
    {"id":41,"page":74,"round":2,"location":"§3 的 02 定义段","direction":"英译中","check":"批准研究的机构与同意参加的个人分开，保留先后顺序。"},
    {"id":42,"page":86,"round":2,"location":"§4 第 2、3 段","direction":"英译中","check":"分别处理图和表的编号以及标题位置。"},
    {"id":43,"page":106,"round":2,"location":"公园绿化例文第 1–4 句","direction":"英译中","check":"not all 译成“并非所有”。核对限定的对象。"},
    {"id":44,"page":110,"round":2,"location":"第 02 小节首段","direction":"英译中","check":"留意领域问题、解决办法和评价的衔接，也可能采用论证方式。"},
    {"id":45,"page":120,"round":2,"location":"02 首句及 APA 开头","direction":"英译中","check":"姓氏与年份在正文如何出现，详细出版信息去哪里找。"},
    {"id":46,"page":123,"round":2,"location":"IEEE 的 A 小节开头","direction":"双向","check":"认准方括号、编号与首次出现顺序。APA、MLA 示例按字母排序。"}
  ],
  notice: "按《英语科技文献阅读》纸书页脚定位。讲解、自测及答案为复习整理，非教材原文或教师原题。翻译方向与两轮选段为练习建议，老师未指定具体段落。扫描页码仅适用于所用版本。"
}
  // Adapted from 66de36d, gpt024/supplement.js. Keep practice separate from the timed paper.
  // 题号 201–218 避开模拟卷 A 和英文进阶题。主观题供对照自评。
  const supplement={
    id: 'reading-supplement-024',
    title: '英语科技文献阅读 · 实验与证据',
    scope: '课外科技阅读三篇、段落互译两题、英文总结一题。',
    notice: '文章、研究情境、数据和译段均为原创自拟，仅供教学练习，非押题。篇幅、题量与自评量表为练习设定。正式考试以实际要求为准。',
    instructions: [
      'Read each passage and choose the best answer to each question.',
      'Base your answers on the information in the passage.'
    ],
    passages: [
      {
        id: 'E',
        title: 'A cooler roof, a cooler classroom?',
        paragraphs: [
          'At a school on the edge of town, the art teacher kept a box of crayons in a cupboard under a flat metal roof. Each summer the crayons softened. A contractor proposed painting the roof white and showed the head teacher two thermal images of roof surfaces. One looked considerably cooler. The head teacher wanted to know how much cooler the air in the classroom would be.',
          'To investigate, a science class built six pairs of small sheds. Within each pair the sheds were identical, stood side by side and faced the same direction. A coin toss determined which shed got a white metal roof and which got a dark grey one. After five days the students exchanged the roofs within each pair. The air sensors stayed in their original sheds.',
          'For ten days, the students measured the temperature of each roof surface and of the air inside each shed at three in the afternoon. The doors remained closed. Averaged over all pairs and days, the white roofs were 8.4 degrees Celsius cooler than the grey ones. For the air inside, the corresponding difference was just 0.6 degrees.',
          'One pair caught their attention. During the first five days, the air under the white roof was on average 1.6 degrees cooler. Over the next five days, the air under the white roof was on average 0.2 degrees warmer. Photographs showed that a tree shaded the same shed every afternoon. That shed had carried the white roof first.',
          'The head teacher saw the difference of 0.6 degrees as a starting point. Even that estimate came from empty sheds with closed doors. In the art room, thirty children work beside open windows, and a fan draws air in from the corridor. The school decided to try the paint on one classroom roof and monitor indoor temperatures in several comparable rooms before ordering enough paint for the entire building.'
        ]
      },
      {
        id: 'F',
        title: 'Who gets to press pause?',
        paragraphs: [
          'If you pause a video halfway through a tricky fold, you gain time to think. You also get to choose exactly which image to study. Which part of that experience helps when you try a new design? To find out, a design instructor built a video player that could reproduce one viewer’s pauses for someone else.',
          'Ninety adults who had never folded a paper tray were randomly assigned to three groups of thirty. All watched the same four-minute film. The first group had to use exactly one minute of pause time, divided up as each viewer wished. Each person in the second group watched a replay with the pauses of one person in the first group. The third group saw the film without interruption and then studied the final frame for a minute.',
          'No one handled paper during the lesson. A day later, everyone made the tray shown in the film. Then each person received a wider sheet and a drawing of a tray with a broader base. The new shape required a change in the position of two folds. A judge who did not know how anyone had watched the film checked each tray against the drawing for that design.',
          'On the original design, 27 people in the first group succeeded, compared with 26 in the second and 27 in the third. The new design told a different story. The numbers fell to 22, 16 and 15, respectively.',
          'Perhaps the first group chose useful moments to stop. Or deciding when to pause may itself have encouraged closer attention. To explore the difference, the instructor proposes asking everyone to mark difficult moments during a first viewing. On a second viewing, half would see pauses at their own marks and half at a partner’s marks. No one would control the replay.'
        ]
      },
      {
        id: 'G',
        title: 'When the library goes dark',
        paragraphs: [
          'Halfway through a chapter, a student in a university library had to wave an arm to turn the lights back on. The ceiling sensor was working as designed. It had detected no movement for five minutes. To the sensor, a reader sitting still looked much like an empty chair.',
          'The library had recently replaced a fixed lighting schedule with motion sensors in one reading room. Under the old schedule, the lights stayed on throughout opening hours. A meter on the lighting circuit showed a drop from 100 kilowatt-hours in the last week of term to 60 in the first week of the vacation, when the sensors took over. During the same period, visits to the room fell by half.',
          'To compare two sensor settings, the team returned during the next term. For each day of the working week, they paired the first Monday with the second Monday, the first Tuesday with the second Tuesday, and so on. Within each pair, a coin toss assigned one day to a five-minute delay and the other to a fifteen-minute delay. The room opened for the same hours on all ten days.',
          'An observer recorded each occasion on which the lights went out while someone was seated in the room. Across the five days with the shorter delay, the observer counted 18 such events. The meter recorded 48 kilowatt-hours in total on those days. The corresponding figures for the longer delay were 6 and 60 kilowatt-hours.',
          'The librarian wanted to know whether the extra electricity bought readers more time to concentrate. The records could not answer that question. A reader might welcome a break or spend several minutes trying to find the right line again. In the next trial, the team plans to ask readers how long it takes them to resume reading after the lights come back on.'
        ]
      }
    ],
    questions: [
      {
        id: 201, passage: 'E', unit: null, unitTitle: null, unitPage: null,
        stem: 'What role do the softened crayons play in the opening paragraph?',
        options: [
          'They provide a way to estimate the temperature of the metal.',
          'They suggest that the cupboard itself was generating heat.',
          'They give the school a practical reason to ask about indoor heat.',
          'They illustrate how the contractor tested the proposed paint.'
        ],
        answer: 'C',
        explanation: '蜡笔在室内变软，引出校方对室内空气温度的关切。A 把现象当成屋面测温方法，B 擅自推断热源，D 把提议提前写成了已做的涂料试验。',
        paragraphs: [1],
        evidence: ['Each summer the crayons softened. A contractor proposed painting the roof white and showed the head teacher two thermal images of roof surfaces. One looked considerably cooler. The head teacher wanted to know how much cooler the air in the classroom would be.']
      },
      {
        id: 202, passage: 'E', unit: null, unitTitle: null, unitPage: null,
        stem: 'What advantage did exchanging the roofs have over leaving each roof in its original position?',
        options: [
          'It gave each air sensor a direct reading of the roof surface.',
          'It kept the weather the same in both halves of the trial.',
          'It exposed both sheds to the same amount of afternoon shade.',
          'It let each roof colour be tested in both locations of a pair.'
        ],
        answer: 'D',
        explanation: '同一对棚屋交换屋顶后，两种颜色都经历了两个位置，有助于分辨固定位置带来的影响。A 混淆两种测温对象，B 假定天气受控，C 忽略树荫一直落在同一间棚屋上。',
        paragraphs: [2, 4],
        evidence: [
          'After five days the students exchanged the roofs within each pair. The air sensors stayed in their original sheds.',
          'Photographs showed that a tree shaded the same shed every afternoon.'
        ]
      },
      {
        id: 203, passage: 'E', unit: null, unitTitle: null, unitPage: null,
        stem: 'Which statement accurately reports the average differences across the trial?',
        options: [
          'At 3 p.m., the white roofs were 8.4°C cooler and the air beneath them was 0.6°C cooler.',
          'Over a full day, the white roofs were 8.4°C cooler and the air beneath them was 0.6°C cooler.',
          'At 3 p.m., the difference between the roof and the air in each white-roofed shed was 8.4°C.',
          'Over ten days, the air in the classroom cooled by 0.6°C and its roof cooled by 8.4°C.'
        ],
        answer: 'A',
        explanation: '8.4°C 和 0.6°C 分别是两类棚屋屋面之间、室内空气之间在下午三点的平均温差。B 扩展到全天，C 改成同一棚屋内的屋面与空气之差，D 把棚屋间比较改成了教室前后变化。',
        paragraphs: [3],
        evidence: ['For ten days, the students measured the temperature of each roof surface and of the air inside each shed at three in the afternoon. The doors remained closed. Averaged over all pairs and days, the white roofs were 8.4 degrees Celsius cooler than the grey ones. For the air inside, the corresponding difference was just 0.6 degrees.']
      },
      {
        id: 204, passage: 'E', unit: null, unitTitle: null, unitPage: null,
        stem: 'For the particular pair in paragraph 4, how did the air under the white roof compare with the air under the grey roof over all ten afternoons?',
        options: [
          'It was 0.9°C cooler on average.',
          'It was 0.6°C cooler on average.',
          'It was 0.7°C cooler on average.',
          'It was 0.7°C warmer on average.'
        ],
        answer: 'C',
        explanation: '以白顶棚内气温减去灰顶棚内气温。前五天为 −1.6°C，后五天为 +0.2°C，两段等长，平均为 (−1.6 + 0.2) ÷ 2 = −0.7°C。A 忽略方向，B 误用六对棚屋的总体平均值，D 把冷暖颠倒。',
        paragraphs: [4],
        evidence: ['During the first five days, the air under the white roof was on average 1.6 degrees cooler. Over the next five days, the air under the white roof was on average 0.2 degrees warmer.']
      },
      {
        id: 205, passage: 'E', unit: null, unitTitle: null, unitPage: null,
        stem: 'Why did the school plan to monitor several classrooms before buying more paint?',
        options: [
          'It needed the classrooms to establish which shed the tree had shaded.',
          'People and ventilation could alter the indoor effect seen in the sheds.',
          'The air sensors had moved with the roofs and needed to be checked.',
          'The trial had measured the metal surfaces without recording air temperatures.'
        ],
        answer: 'B',
        explanation: '空棚关门，教室有人、开窗且有风扇，室内温差能否照搬仍需验证。A 的树荫位置已有照片说明，C 与传感器留在原处矛盾，D 漏掉了已经测量的空气温度。',
        paragraphs: [2, 5],
        evidence: [
          'The air sensors stayed in their original sheds.',
          'Even that estimate came from empty sheds with closed doors. In the art room, thirty children work beside open windows, and a fan draws air in from the corridor. The school decided to try the paint on one classroom roof and monitor indoor temperatures in several comparable rooms before ordering enough paint for the entire building.'
        ]
      },
      {
        id: 206, passage: 'F', unit: null, unitTitle: null, unitPage: null,
        stem: 'Why did the instructor give each viewer in the second group a particular set of pauses?',
        options: [
          'To see whether a longer lesson would improve the second group’s results',
          'To let the second group correct the first group’s choices of where to pause',
          'To compare choosing a pause pattern with experiencing that same pattern',
          'To identify the single pause pattern that worked best for all viewers'
        ],
        answer: 'C',
        explanation: '第一组自己分配一分钟暂停时间，第二组每人看的回放重现了第一组某人的暂停安排。C 比较的是自己选择与按相同安排观看。三组总时长都是五分钟，排除 A。第二组不能修改暂停安排，排除 B。D 要找出对所有人都最有效的一套安排，文中没有比较各种安排对所有人的效果。',
        paragraphs: [2],
        evidence: ['The first group had to use exactly one minute of pause time, divided up as each viewer wished. Each person in the second group watched a replay with the pauses of one person in the first group.']
      },
      {
        id: 207, passage: 'F', unit: null, unitTitle: null, unitPage: null,
        stem: 'Which possible source of bias was addressed by keeping the judge unaware of the viewing conditions?',
        options: [
          'Expectations about a teaching method influencing how the trays were assessed',
          'Differences in the viewers’ previous experience of folding paper trays',
          'Participants gaining extra practice by folding paper during the lesson',
          'The original task giving participants practice before the second task'
        ],
        answer: 'A',
        explanation: '评分者不知道作品对应哪种观看方式，减少了对某种教学法的预期影响评分的机会。B 在招募时已有限定，C 由课堂规则控制，D 涉及固定任务顺序，评分者不知分组无法消除这种影响。',
        paragraphs: [3],
        evidence: ['A judge who did not know how anyone had watched the film checked each tray against the drawing for that design.']
      },
      {
        id: 208, passage: 'F', unit: null, unitTitle: null, unitPage: null,
        stem: 'Which conclusion about the second group follows from the totals alone, without knowing how each individual performed?',
        options: [
          'Exactly ten people succeeded on the first task but failed on the second.',
          'Two people who failed on the first task succeeded on the second.',
          'More than half of those who failed on the first task later succeeded.',
          'The second task had ten fewer successful participants than the first.'
        ],
        answer: 'D',
        explanation: '第二组首项成功 26 人，次项 16 人，成功人数减少 10。若第二项有 2 名新成功者，则首项成功而次项失败的有 12 人，A 就不成立。首项失败的 4 人中，后来可能有 0 到 4 人成功，无法确定是 B 的 2 人或 C 的过半数。',
        paragraphs: [2, 4],
        evidence: [
          'Ninety adults who had never folded a paper tray were randomly assigned to three groups of thirty.',
          'On the original design, 27 people in the first group succeeded, compared with 26 in the second and 27 in the third. The new design told a different story. The numbers fell to 22, 16 and 15, respectively.'
        ]
      },
      {
        id: 209, passage: 'F', unit: null, unitTitle: null, unitPage: null,
        stem: 'What does the author mean by “The new design told a different story”?',
        options: [
          'The replay group moved from last place to first place on the new design.',
          'A gap in favour of the first group became clearer when the folds had to change.',
          'The first group made more successful trays on the new design than on the original.',
          'The absolute difference in success counts between the second and third groups grew on the new design.'
        ],
        answer: 'B',
        explanation: '原样制作时第一组比第二组多成功 1 人，与第三组持平。改变折法后，第一组分别领先 6 人和 7 人，选 B。第二组没有升到第一，排除 A。第一组自己从 27 人降到 22 人，排除 C。后两组从 26 对 27 变为 16 对 15，领先方互换，绝对差仍是 1 人，排除 D。文中未报告统计显著性。',
        paragraphs: [3, 4],
        evidence: [
          'The new shape required a change in the position of two folds.',
          'On the original design, 27 people in the first group succeeded, compared with 26 in the second and 27 in the third. The new design told a different story. The numbers fell to 22, 16 and 15, respectively.'
        ]
      },
      {
        id: 210, passage: 'F', unit: null, unitTitle: null, unitPage: null,
        stem: 'What would the proposed follow-up allow the instructor to investigate?',
        options: [
          'Whether viewing the film twice is more useful than viewing it once',
          'Whether pauses matched to personal difficulties help when the replay is fixed',
          'Whether using the pause button during the replay improves attention',
          'Whether marking difficult steps is more helpful than leaving them unmarked'
        ],
        answer: 'B',
        explanation: '拟议实验让所有人先标难点，回放时一半按自己的标记自动暂停，另一半按同伴的标记自动暂停。B 考察暂停位置与个人难点匹配是否有帮助。没有只看一次的组或不做标记的组，排除 A 和 D。回放时无人能按暂停键，方案也没有直接测量注意力，排除 C。单凭这个对照无法证明主动决策提高了注意力。',
        paragraphs: [5],
        evidence: ['To explore the difference, the instructor proposes asking everyone to mark difficult moments during a first viewing. On a second viewing, half would see pauses at their own marks and half at a partner’s marks. No one would control the replay.']
      },
      {
        id: 214, passage: 'G',
        stem: 'What does the opening incident illustrate about the sensor?',
        options: [
          'It responds to the amount of daylight entering the room.',
          'It can mistake a lack of movement for a lack of readers.',
          'It uses a different delay for each occupied seat.',
          'It needs several minutes to respond to a raised arm.'
        ],
        answer: 'B',
        explanation: '先找传感器实际检测的量。它看的是 movement（动作），读者静坐时仍可能被当成空座。五分钟是关灯前的等待时间，D 把它当成挥手后开灯的延迟。A 的日光和 C 的逐座设定都没有依据。',
        paragraphs: [1],
        evidence: ['It had detected no movement for five minutes. To the sensor, a reader sitting still looked much like an empty chair.']
      },
      {
        id: 215, passage: 'G',
        stem: 'Why is it difficult to attribute the entire initial fall in electricity use to the sensors?',
        options: [
          'The first meter recorded electricity use across the whole library.',
          'The library shortened its opening hours halfway through the term.',
          'The two readings were taken over periods of different lengths.',
          'The change in lighting control coincided with a drop in visits.'
        ],
        answer: 'D',
        explanation: 'initial 指放假前后两周。用电量从 100 降至 60，降幅为 40%，但同期到访量也减半，无法把全部降幅归因于传感器。电表只计照明，两次都测了一周，排除 A、C。B 所说的缩短开放时间没有记录。',
        paragraphs: [2],
        evidence: ['A meter on the lighting circuit showed a drop from 100 kilowatt-hours in the last week of term to 60 in the first week of the vacation, when the sensors took over. During the same period, visits to the room fell by half.']
      },
      {
        id: 216, passage: 'G',
        stem: 'What feature of the second study ensured that both settings were tested on a Friday?',
        options: [
          'Assigning a different delay to each day in a pair of matching weekdays',
          'Giving every visitor an equal chance of entering either study group',
          'Alternating the settings at fixed intervals throughout each day',
          'Keeping the reading room open for the same number of hours each day'
        ],
        answer: 'A',
        explanation: '配对单位是两个同为星期几的日期。两周的周五组成一对，两个设置各占一天。掷硬币决定的是哪一天用哪个设置。B 把随机分配对象换成了读者，C 改成日内切换，D 只能保证开放时长一致。',
        paragraphs: [3],
        evidence: ['For each day of the working week, they paired the first Monday with the second Monday, the first Tuesday with the second Tuesday, and so on. Within each pair, a coin toss assigned one day to a five-minute delay and the other to a fifteen-minute delay.']
      },
      {
        id: 217, passage: 'G',
        stem: 'Compared with the shorter delay, how did the longer delay affect the recorded totals in the second study?',
        options: [
          'There were 6 fewer interruptions and electricity use rose by 20%.',
          'There were 12 fewer interruptions and electricity use rose by 20%.',
          'There were 12 fewer interruptions and electricity use rose by 25%.',
          'There were 6 fewer interruptions and electricity use rose by 25%.'
        ],
        answer: 'C',
        explanation: '按 corresponding figures 的顺序对齐两组数据。有人在座时熄灯从 18 次减到 6 次，少了 12 次。用电从 48 增至 60，用短延迟的 48 作基数，增幅为 12 ÷ 48 = 25%。B 的 20% 用错了分母，A、D 把剩下的 6 次当成减少量。',
        paragraphs: [4],
        evidence: ['Across the five days with the shorter delay, the observer counted 18 such events. The meter recorded 48 kilowatt-hours in total on those days. The corresponding figures for the longer delay were 6 and 60 kilowatt-hours.']
      },
      {
        id: 218, passage: 'G',
        stem: 'Which statement belongs in a report of the findings already obtained?',
        options: [
          'Readers took several minutes on average to find their place again.',
          'With the longer delay, the lights went out less often while readers were seated. The effect on concentration is unclear.',
          'The longer delay reduced the number of individual readers who lost concentration by two thirds.',
          'Readers who welcomed a break returned to their work sooner than other readers.'
        ],
        answer: 'B',
        explanation: '先区分 Results 与后续研究计划。两组统计的是熄灯事件，同一个人可能经历多次，不能像 C 那样换算成人数。末段的 might 表示可能，plans to ask 表示将来才调查，A 的平均时长和 D 的组间比较都没有实测结果。',
        paragraphs: [4,5],
        evidence: [
          'Across the five days with the shorter delay, the observer counted 18 such events. The meter recorded 48 kilowatt-hours in total on those days. The corresponding figures for the longer delay were 6 and 60 kilowatt-hours.',
          'The librarian wanted to know whether the extra electricity bought readers more time to concentrate. The records could not answer that question.'
        ]
      }
    ],
    writing: [
      {
        id: 211,
        title: '中译英',
        instruction: '将整段译成英文。交代清楚两台仪器的相对读数、交换前后的条件和推断范围。',
        prompt: '调查街道噪声之前，研究人员把两台声级计并排放在同一扇窗外，每分钟记录一次读数。在最初的十分钟内，甲仪器的读数平均比乙仪器高两分贝。调换两台仪器的位置后，这一差异仍然存在。这表明，仪器本身的差异可能至少在一定程度上解释了这一现象。',
        passage: null,
        reference: 'Before surveying street noise, the researchers placed two sound level meters side by side outside the same window and recorded the readings once a minute. Over the first ten minutes, the readings from meter A were on average two decibels higher than those from meter B. A difference between the readings remained after the researchers switched the positions of the meters. This suggests that differences between the instruments may account for at least part of the observed gap.',
        guide: [],
        checklist: [
          '同一扇窗外、并排、每分钟一次分别用 outside the same window、side by side、once a minute 表达。',
          '比较的是两台仪器的读数。甲高于乙，差值为两分贝，保留最初十分钟和平均值。',
          '交换的是仪器所在的位置。persisted 只说明差异仍在，不能据此断定交换后仍恰好相差两分贝。',
          '用 suggests、may、at least part 保留推测和部分解释的范围。允许准确的同义表达。'
        ]
      },
      {
        id: 212,
        title: '英译中',
        instruction: 'Translate the paragraph into Chinese. Distinguish the equal-weight average from the passenger-weighted average.',
        prompt: 'The reported average waiting time at bus stops can change even when no bus arrives any earlier. In the first survey, the team gave every stop equal weight. In the second, each stop was weighted by the number of passengers using it: a stop used by twice as many passengers counted twice as much. If busy stops tend to have shorter waits, the second average may be lower even when the waiting time at each individual stop remains unchanged.',
        passage: null,
        reference: '即使没有一辆公交车更早到站，公布的平均候车时间也可能变化。第一次调查中，研究小组给每个站点相同的权重。第二次调查按各站的乘客人数加权。一个站的乘客人数如果是另一站的两倍，权重也是另一站的两倍。如果客流量大的站点通常候车时间较短，那么即使各站的候车时间都保持不变，第二次算出的平均值也可能更低。',
        guide: [],
        checklist: [
          '开头保留让步关系。公布的平均值变化不能直接推出公交车到得更早，也不能推出某个站点的候车时间改变。',
          '第一次按站点等权，第二次按各站乘客人数加权。同一比较下，客流量为另一站两倍，权重也为两倍。',
          '将 busy stops 落实为客流量大的站点，保留 tend to 的一般趋势。',
          '末句保留 if、may、even when 三层关系，区分加权平均与各站原有候车时间。'
        ]
      },
      {
        id: 213,
        title: '英文总结',
        instruction: '重读 Passage F，独立写完后再对照范文。按五项量表自评，每项 0–2 分，共 10 分，仅供练习。',
        prompt: 'Write an 80–100-word summary of Passage F in English. State the research question. Describe the three viewing conditions, their equal total duration and the results on both tasks. Identify one unresolved issue and explain what the proposed follow-up would compare and how the replay would work. Use your own words and avoid personal opinions.',
        passage: 'F',
        reference: 'An instructor asked whether choosing when to pause a video helped beginners adapt a paper tray design. All groups studied for five minutes. The first chose when to pause, the second experienced the same pauses, and the third watched without interruption before studying the final frame. The groups performed similarly when copying the tray, but the first outperformed both others on the new design. The advantage might reflect useful timing or closer attention while choosing. The instructor proposes comparing automatic pauses at difficult points marked by viewers themselves or by their partners.',
        guide: [
          '第 1 段先提炼问题。保留“把学到的折法用于新设计”这一目标。',
          '第 2 段把三种观看方式压缩成一组并列结构，交代总时长相同。',
          '第 3–4 段并列说明照做与变式两项任务。可用组间差距概括，数字不必全部抄录。',
          '第 5 段区分两种未证实的解释：暂停位置是否更合个人需要，以及主动选择是否促进注意。后续设计直接比较的是前者。',
          '结尾用 proposes、would 等表达计划。所有人先标难点，回放按本人或同伴所标位置自动暂停，无人能控制回放；该对照不能独立验证主动决策的效果。'
        ],
        checklist: [
          '是否交代研究问题和把折法用于新设计的情境？',
          '能否从总结中辨认三种等时观看条件？',
          '是否同时比较两项任务的组间表现，且没有把人数增减写反？',
          '是否把优势原因留作可能解释，并说明拟用本人或同伴标记处的自动暂停检验位置匹配？',
          '是否用自己的话客观写成 80–100 个英文单词？'
        ],
        rubric: [
          { criterion: '问题与情境', levels: ['未交代研究问题，或把研究对象写成另一项任务。', '提到视频暂停与折纸，但漏掉选择时机或适应新设计。', '交代研究者问自主选择暂停时机是否有助于适应新设计。'] },
          { criterion: '实验对照', levels: ['至多说对一种观看方式。', '只说对两种，或说对三种但未准确交代等时条件。', '交代三组等时，并分清自主暂停、重现他人暂停和连续播放后看末帧。'] },
          { criterion: '结果比较', levels: ['两项任务的组间结果都没有说对。', '只说对了一项任务的组间结果。', '说明原样制作各组接近，变式任务第一组比另两组成功人数多。'] },
          { criterion: '推断与后续', levels: ['两点都没说对，或断言原因已证实、实验已完成。', '只说对一点，即原因尚未确定或拟比较本人和同伴标记处的自动暂停，且未把推测或计划写成事实。', '说明原因未定，并交代拟比较本人和同伴标记处的自动暂停，回放由系统控制。'] },
          { criterion: '表达与篇幅', levels: ['大段照抄，或表达使主要意思无法辨认。', '意思基本清楚，但有主观评价、明显语言问题或超出字数范围。', '80–100 词，组织连贯，客观转述，措辞准确。'] }
        ],
        commonErrors: [
          {
            sample: 'The first group spent one minute longer on the lesson than the other groups.',
            feedback: '三组观看时间都是五分钟。第一组能选择如何用这一分钟，另外两组同样获得了这段时间。',
            revision: 'All three groups spent five minutes on the lesson, but they used the extra minute differently.'
          },
          {
            sample: 'The first group performed better on the new tray than on the original one.',
            feedback: '第一组自身的成功人数从 27 降到 22。新任务上的优势来自与另外两组横向比较。',
            revision: 'On the new task, more participants succeeded in the first group than in either of the other groups.'
          },
          {
            sample: 'The follow-up proved that pressing pause increased attention.',
            feedback: '后续实验仍是计划，也没有直接测量注意力。改为说明要比较的条件，保留不确定性。',
            revision: 'The instructor proposes testing whether pauses at personally chosen points help even when viewers cannot control the replay.'
          }
        ]
      }
    ]
  }
  const diagnosticQuestions=[
    {"id":301,"unit":1,"guidePages":[5],"basis":"同一词的学科义随搭配变化，按场景逐处判读。","stem":"A rail engineer writes, “At the rail terminal, I opened the test log on a computer terminal and clipped the red lead to the positive terminal.” In a glossary for translators, which meanings should be assigned to the first and last occurrences of “terminal”, respectively?","options":["A station and a computer workstation","A station and an electrical contact","A computer workstation and a station","A computer workstation and an electrical contact"],"answer":"B","explanation":"B 正确。rail terminal 是铁路终点站，computer terminal 是计算机终端，positive terminal 是正极接线端。A 把中间的设备义用到了末尾。C 把设备义放在首位，又把车站义放在末尾。D 末项正确，但首项误用了中间的设备义。"},
    {"id":302,"unit":2,"guidePages":[15],"basis":"被引半衰期按当年所获引用量由新到旧累计。","stem":"A journal received 100 citations this year. Of these, 18 were to papers published this year, 24 to papers published last year, 17 to papers published two years ago and 41 to older papers. An editor counts back from the current year to locate the halfway point for cited half-life. Which publication year contains the 50th citation in this count?","options":["Last year","This year","Three or more years ago","Two years ago"],"answer":"D","explanation":"D 正确。按被引论文由新到旧累计本年度收到的引用，前三档依次为 18、42、59。第 50 次落在两年前这一档。A 累计才 42 次，B 只有 18 次，C 从第 60 次才开始。这里定位中点所在年份，无须计算精确半衰期。"},
    {"id":303,"unit":3,"guidePages":[19,20],"basis":"专著的学术性线索与创造性证据分开判断。","stem":"A reviewer calls a monograph on medieval bridges comprehensive but questions its originality. Which detail from the book would most directly answer that criticism?","options":["It surveys every surviving bridge in the region.","It includes an extensive bibliography in six languages.","It introduces a previously unknown way to date the stonework.","It draws on accounts by the leading historians of the region."],"answer":"C","explanation":"C 正确。提出新的断代方法体现创造性。A 证明覆盖面广，B 说明参考资料丰富，D 说明所引作者具有权威性。这三项都没有指出本书新增了什么观点、材料或方法。"},
    {"id":304,"unit":4,"guidePages":[22],"basis":"论文收录与研究成果获认可的程度分开记录。","stem":"A paper in the proceedings of a conference on tidal power describes a turbine design as promising. The authors add, “Independent teams have yet to reproduce our findings.” Which note should a reviewer enter in an evidence table?","options":["The paper is in the collection, but no independent team has reproduced the findings yet.","Other teams reproduced the findings before the paper appeared in the collection.","Other teams tried to reproduce the findings and reported negative results.","The paper will enter the collection once another team confirms the findings."],"answer":"A","explanation":"A 正确。in the proceedings 表明论文已收录，have yet to reproduce 表明尚未独立复现。B 误写成已复现。C 额外断定有人尝试且报告失败，原句也容许尚无人尝试。D 把已经收录改成待收录，并虚构前提。"},
    {"id":305,"unit":5,"guidePages":[28],"basis":"论文比较时区分研究范围与探究深度。","stem":"A thesis compares three explanations for a crack in one railway tunnel. The examiner asks for greater breadth while retaining the existing analysis. Which change most directly meets the request?","options":["Recalculate the stress at the same crack using finer measurements.","Add a comparison with cracks in tunnels built in other types of rock.","Test the same three explanations against more readings from the crack.","Give a more detailed account of the strongest explanation for the crack."],"answer":"B","explanation":"B 正确。加入不同岩层中的隧道，扩展了研究对象和地质情境。A 提高测量精细程度，C 给同一裂缝增加观测，D 深挖某一种解释，都更偏向原问题的研究深度。"},
    {"id":306,"unit":6,"guidePages":[31],"basis":"报告检索分辨机构代号和文种代号。","stem":"A librarian is checking a batch of records for technical reports issued by the US Department of Energy. The archive stores agency and document type separately. Which record belongs in the batch?","options":["Agency DOE, type TN","Agency NASA, type TR","Agency DOE, type TR","Agency NASA, type TN"],"answer":"C","explanation":"C 正确。DOE 对应美国能源部，TR 表示 technical report。A 机构对，但 TN 是 technical note。B 文种对，但 NASA 对应航空航天机构。D 的机构和文种都不符。题设使用独立检索字段，不假设统一的报告号格式。"},
    {"id":307,"unit":7,"guidePages":[32],"basis":"导语兼顾通俗和准确，保留比较条件与证据边界。","stem":"Researchers tracked the same 60 homes through two storms of different strengths. In the first storm, 18 homes lost power. In the second, 12 did. Which news lead is fully supported by this information?","options":["Six fewer homes lost power in the second storm, which differed in strength from the first.","Exactly six homes that lost power in the first storm kept their power in the second.","The second storm was weaker, leaving six fewer homes without power than the first.","Power cuts were six percentage points less common in the second storm than in the first."],"answer":"A","explanation":"A 正确。两次停电户数相差 6，风暴强度不同，方向未知。B 把净减少写成恰有 6 户从停电变为未停电，缺逐户对应数据。C 断定第二次较弱并暗示原因。D 应为 30% 与 20% 相差 10 个百分点。"},
    {"id":308,"unit":8,"guidePages":[35],"basis":"区分实施例与权利要求明示的必要条件。","stem":"A folding chair has a brass pin in one example described in a patent application. The sole claim specifies that the two frames are joined by a pin made of metal. Which specification captures the stated requirements for the pin without adding a restriction?","options":["A brass pin, with its position left open","A pin of any material joining the two frames","A brass pin joining the two frames","A metal pin joining the two frames"],"answer":"D","explanation":"D 正确。权利要求同时限定金属材料和连接两框的作用。A 把示例中的黄铜当成必要条件，又漏掉连接位置。B 放宽至任意材料。C 强加了黄铜这一限制。本题只核对明写条件，不判断是否授权或侵权。"},
    {"id":309,"unit":9,"guidePages":[39],"basis":"读取公差上下限，核对配对条件与单位。","stem":"A product sheet lists a base plate as 8.0 ± 0.2 mm thick and a cover as 2.0 ± 0.1 mm thick. The cover sits directly on the base plate. Any permitted base can be paired with any permitted cover. Which range gives the smallest and largest possible total thicknesses?","options":["9.9 to 10.1 mm","9.8 to 10.2 mm","9.7 to 10.2 mm","9.7 to 10.3 mm"],"answer":"D","explanation":"D 正确。两件允许任意配对，最薄为 7.8 + 1.9 = 9.7 mm，最厚为 8.2 + 2.1 = 10.3 mm。A 只留了 0.1 mm 的总偏差，B 只留了 0.2 mm，C 下限正确却漏掉上盖向上的 0.1 mm。"},
    {"id":310,"unit":10,"guidePages":[40,42],"basis":"分清发布、撰写和资助三种关系。","stem":"A university team wrote a survey report with a grant from a ministry. A city council issued the report under its own name. A commercial database later indexed it. Which catalogue entry correctly lists the funder, the issuing body and the author, in that order?","options":["Ministry / university team / city council","Ministry / city council / university team","City council / ministry / university team","Ministry / commercial database / university team"],"answer":"B","explanation":"B 正确。grant from 指资助方，issued 指发布机构，wrote 指撰写者。A 对调了撰写与发布，C 对调了资助与发布，D 把后来的检索收录方当成发布者。"},
    {"id":311,"unit":11,"guidePages":[44,45],"basis":"适用范围与内容是两条独立分类轴。","stem":"A standards body adopts a document for use throughout one country. It defines the terms and symbols used to describe vibration but gives no instructions for testing equipment. How should a librarian classify it by scope and by content, respectively?","options":["National standard / basic standard","Regional standard / basic standard","National standard / testing standard","Regional standard / testing standard"],"answer":"A","explanation":"A 正确。全国适用对应国家标准，术语与符号属于基础标准。B 把适用范围写成区域。C 把定义符号误当成给出测试方法。D 两个维度都错。"},
    {"id":312,"unit":12,"guidePages":[51],"basis":"拆解标题，分别定位去除对象、来源和手段。","stem":"An editor revises the title “Removal of Salt from Recycled Water by Means of Solar Distillation”. Which title preserves the roles of the substance removed, the source and the technique?","options":["Removing Water from Salt by Solar Distillation","Using Solar Distillation to Remove Salt from Recycled Water","Recycling Salt to Remove Water by Solar Distillation","Using Recycled Water to Remove Salt from Solar Stills"],"answer":"B","explanation":"B 正确。of 引出去除对象盐，from 引出来源再生水，by means of 引出手段太阳能蒸馏。A 调换盐和水的角色。C 把回收对象变成盐，并把水当成去除对象。D 把再生水写成清洗工具，又把蒸馏装置当成待除盐对象。"},
    {"id":313,"unit":13,"guidePages":[55,59],"basis":"研究目的归问题，实验安排归方法，一句可以兼有两项功能。","stem":"An abstract states, “To test whether shade delays flowering, we grew matched groups of seedlings at three light levels.” Which two functions does this sentence perform in the five-part abstract framework?","options":["It provides background and reports a result.","It describes a method and draws a conclusion.","It states a research problem and reports a result.","It states a research problem and describes a method."],"answer":"D","explanation":"D 正确。To test whether 引出研究目的，按五要素归 Problem。在三种光照水平下培育幼苗属于 Method。A 把目的当背景且凭空加了结果，B 把研究问题当结论，C 把处理步骤当观察结果。一句话可承担两项功能。"},
    {"id":314,"unit":14,"guidePages":[63,66],"basis":"第四步可用论文结构介绍本研究的展开方式。","stem":"After identifying a gap in estimates of glacier loss, the authors end their introduction with “Section 2 describes our survey, and Section 3 compares our estimates with satellite records.” What is the main function of this sentence in the four-move framework?","options":["To occupy the niche by outlining the organisation of the paper","To establish a territory by explaining the importance of glacier research","To review previous research by comparing two published estimates","To establish a niche by identifying missing satellite observations"],"answer":"A","explanation":"A 正确。用章节安排介绍本文如何展开，属于第四步。B 是第一步的领域意义。C 是第二步的前人文献回顾，原句预告的是本文比较。D 是第三步的缺口，原句并未说缺少卫星观测。"},
    {"id":315,"unit":15,"guidePages":[72,79],"basis":"核对数据收集时间，保留连续性和月份限制。","stem":"The Methods section says, “At each site, we collected one sample per day for three consecutive days in April and again for three consecutive days in June.” Which log from a single site is consistent with this protocol?","options":["April 8, 10, 12 and June 8, 10, 12","April 29, 30, May 1 and June 12, 13, 14","April 8, 9, 10 and June 12, 13, 14","April 8, 9, 10 and June 12, 13, 15"],"answer":"C","explanation":"C 正确。每个地点在四月和六月各连续采三天，两个时段的日号可以不同。A 两段都隔天采样。B 第一段跨入五月。D 第二段跳过了六月十四日。这里核对的是数据收集日程。"},
    {"id":316,"unit":16,"guidePages":[90],"basis":"根据图例区分气泡大小与两轴位置编码的量。","stem":"A bubble chart shows distance travelled on the horizontal axis (increasing to the right) and average journey time on the vertical axis (increasing upwards). Bubble area represents commuter numbers. East’s bubble is larger than West’s, with its centre directly below West’s centre. How does East compare with West?","options":["More commuters, a shorter distance and the same average time","More commuters, the same distance and a shorter average time","Fewer commuters, the same distance and a shorter average time","More commuters, the same distance and a longer average time"],"answer":"B","explanation":"B 正确。面积大表示人数多，正下方表示横坐标相同、纵坐标较小。A 混淆了两轴，C 读反了人数，D 读反了平均时间。图中没有给出个人行程。"},
    {"id":317,"unit":17,"guidePages":[98,99,107],"basis":"评价方法时定位测量局限，区别于对结果的解释与比较。","stem":"The Discussion section of a paper reports that a camera recorded more nesting birds on an island this year than last year. Which sentence identifies a potential source of error in the counting procedure itself?","options":["The larger count agrees with a survey conducted on a neighbouring island.","The extra birds may have arrived because food was more plentiful this year.","The procedure could count a bird twice if it left the frame and returned.","The larger count suggests that the island may support a larger breeding colony."],"answer":"C","explanation":"C 正确。鸟返回画面可能被重复计数，指出测量方法本身的局限。A 与外部研究对照，B 给出鸟数增加的生态解释，D 推断对繁殖种群的意义，三者均未指出计数程序的误差来源。"},
    {"id":318,"unit":18,"guidePages":[108,110,114],"basis":"依据整段组织重心判断论文导向与领域导向。","stem":"A conclusion opens by recalling the authors’ prediction about how paper ages. It then reviews their three experiments and ends with a single sentence recommending that libraries store books in cooler rooms. Which reading best accounts for the organisation of the whole conclusion?","options":["It is field-oriented because its final sentence mentions an application.","It is field-oriented because it starts with a problem faced by librarians.","It is thesis-oriented because it avoids discussing practical implications.","It is thesis-oriented because it follows the authors’ prediction and experiments."],"answer":"D","explanation":"D 正确。整段沿本文的预测和实验展开，重心是论文自身。A 只看末句，忽视主体。B 把开头的研究预测换成图书馆实际难题。C 标签对，但末句确实谈了应用。"},
    {"id":319,"unit":19,"guidePages":[116,117],"basis":"核对致谢对象和具体帮助，保留动作方向。","stem":"A draft reads, “We are indebted to Dr Bell for lending the field notebooks to our team.” Which revision preserves both the direction of the loan and the reason for the acknowledgement?","options":["We thank Dr Bell for borrowing the field notebooks from our team.","We thank our team for lending the field notebooks to Dr Bell.","We thank Dr Bell for letting our team borrow the field notebooks.","We thank Dr Bell for donating the field notebooks to our team."],"answer":"C","explanation":"C 正确。be indebted to 指明致谢对象，Bell 借出，团队借入。A 颠倒借用方向。B 还把致谢对象换成团队。D 把借用写成了捐赠，改变了帮助性质。"},
    {"id":320,"unit":20,"guidePages":[120,122],"basis":"MLA 引文结合正文中是否已点名作者来补全页码标注。","stem":"An essay uses MLA style and cites two books, one by Rao and one by Bell, both published in 2019. A quotation from page 64 follows the words “Rao writes”. A later quotation from page 31 of Bell’s book has no other indication of its source. Which pair of parenthetical citations supplies the necessary information without repetition?","options":["(64) and (Bell 31)","(Rao 64) and (31)","(2019) and (Bell, 2019)","(64) and (31)"],"answer":"A","explanation":"A 正确。按本单元 MLA 示例，首处正文点名 Rao，只补页码。第二处未点名且有两位作者可选，需补 Bell 和页码。B 第一处重复姓名，第二处遗漏姓名。C 按作者和年份组织，缺少引文页码。D 第二处无法识别所引作者。"}
  ]
  const paperItems=[...paper.questions,...paper.writing]
  const itemByNumber=Object.fromEntries([...paperItems,...supplement.questions,...supplement.writing,...diagnosticQuestions].map(q=>[q.id,q]))
  const passages=[...paper.passages,...supplement.passages]
  const paperSections=[
    ['整卷',1,43],['单选',1,20],['阅读 A',21,25],['阅读 B',26,30],['阅读 C',31,35],
    ['阅读 D',36,40],['中译英',41,41],['英译中',42,42],['英文总结',43,43],
    ['阅读 E',201,205],['阅读 F',206,210],['阅读 G',214,218,10],['噪声调查 · 中译英',211,211],
    ['候车时间 · 英译中',212,212],['视频实验 · 英文总结',213,213],['单选诊断',301,320]
  ].map(([name,first,last,minutes],i)=>({
    minutes:i===0?paper.minutes:minutes,
    key:i===0?'all':first===301?'diagnostic':String(first),name,extra:first>=201&&first<301,
    ids:Array.from({length:last-first+1},(_,offset)=>first+offset)
  }))
  // Short recall prompts are independent of the scored unit questions.
  const recall=[
    ['综述、原创实验、百科条目分别属于哪一层？','secondary · primary · tertiary','按本书的划分，综述综合前人，实验首次报告发现，百科整理知识供查阅。'],
    ['Journal of Biology, 8(4) 中的 8 和 4 各指什么？','volume 8 · issue 4','第 8 卷第 4 期。期刊是 journal，其中的一篇文章是 article。ISSN 标识连续出版物，DOI 可定位单篇论文。'],
    ['三位作者合写一本研究同一课题的书，算专著吗？','scholarly monograph','可以。single topic 限定主题，作者可以有多位。专著通常分 chapters，期刊文章常分 sections。'],
    ['征稿通知、会上交流的单篇论文、会议论文集，分别怎么说？','call for papers → conference paper → proceedings','会议文献统称 conference documents。收到征稿通知可准备投稿，论文被收录也可能只报告初步发现。'],
    ['硕士和博士的毕业论文怎么说？答辩用哪个动词？','master’s thesis · doctoral dissertation','按本单元用语，毕业论文统称 graduation paper。提交用 submit，答辩用 defend，获得学位用 earn a degree。'],
    ['项目做到一半，给资助方写哪种技术报告？','progress report','技术报告 technical report 可以说明过程、进度和结果。结题时用 final report。may also include 表示可能还包括。'],
    ['科技新闻开头概括要点的段落叫什么？','lead','science news 的标题是 headline，导语是 lead。把 may 或 suggests 译给公众时，保留“可能”或“提示”的语气。'],
    ['file a patent application 算已获专利吗？保护范围看哪一部分？','application → grant · claims','file 只表示提交申请，获授权用 be granted a patent。权利要求 claims 写明请求保护的范围。'],
    ['up to 12 hours 和 at least 12 hours 差在哪里？','上限 12 小时 · 下限 12 小时','读 product specifications 要核对型号、单位和测试条件。battery life 指续航时长，battery capacity 指电池容量。'],
    ['统计年鉴的数据来自企业，如何判断它是否属于政府出版物？','government publication','核对正式发布机构。issued by a government agency 表示由政府机构发布。数据提供者和发布者可能不同。'],
    ['多家机构需要统一功耗测试方法，查标准还是产品规格？','standard','查共同测试方法用 standard，查某型号给出的参数用 product specifications。遵守标准用 comply with，满足要求用 meet。'],
    ['标题直接给出研究发现，属于哪类？如何找通讯作者？','declarative title · corresponding author','陈述性标题给出发现，描述性标题点明主题。通讯作者看联系说明或脚注，姓名上标常对应所属机构 affiliation。'],
    ['按顺序说出摘要五要素。研究目的和假设放在哪一项？','Background → Problem → Method → Result → Conclusion','背景 → 问题（含目的和假设）→ 方法 → 结果 → 结论。“多记住四个词”是结果，“可能有助于记忆”是结论。'],
    ['引言四步是什么？Little is known about… 通常落在哪一步？','Establishing a territory → Reviewing previous related research → Establishing a niche → Occupying the niche','确立领域 → 回顾已有研究 → 指出空白 → 说明本研究如何回应。Little is known about… 指向第三步，This study aims to… 常引出第四步。'],
    ['方法部分的六项信息是什么？计时器和比较均值各归哪项？','materials · instruments · subjects · procedure · data collection · data analysis','材料、仪器、对象、步骤、数据收集、数据分析。计时器是仪器，逐人记录分数是收集，比较均值是分析。'],
    ['正确率从 40% 升至 50%，增加了多少个百分点？相对增幅呢？','10 percentage points · 25%','相减得 10 个百分点，再除以原来的 40% 得 25%。from 和 to 标起止，by 标增量。仅凭均值差异无法判定统计显著性。'],
    ['讨论分哪三步？第二步有哪些写法？','Reviewing the study → Consolidating results → Limitations and future directions','回顾研究 → 巩固结果 → 局限与未来方向。巩固结果可以报告结果、解释意义、对比前人、提出其他解释。'],
    ['结论怎么收束？summarize 和 generalize 有什么区别？','研究问题与核心主张 → 主要发现 → 意义 → 未来方向','summarize 概括实测结果，要保留样本和条件。generalize 涉及能否推广。未测试的人群可列为未来研究方向。'],
    ['致谢放在哪里？如何感谢某人提供技术帮助？','Acknowledgements','常在结论之后、参考文献之前。We thank Dr Li for providing technical assistance. 经费支持用 financial support。'],
    ['转述需要标来源吗？怎样区分 APA 与 IEEE 正文引文？','in-text citation → reference list','引用和转述都要标来源。APA 常用姓氏与年份，IEEE 用方括号编号，按首次引用排序。再到文末查完整条目。']
  ]
  function paperSection(run){
    const ids=(run?.original||run)?.ids
    if(!Array.isArray(ids))return ''
    return paperSections.find(section=>ids.length===section.ids.length&&
      section.ids.every(id=>ids.includes(id)))?.key||'legacy'
  }
  function timedSection(run){
    if(run?.submitted||run?.original)return
    const section=paperSections.find(section=>section.key===paperSection(run))
    if(section?.minutes)return section
  }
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
  font:15px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;letter-spacing:0;color:var(--ink);background:var(--bg);border:0;padding:0;margin:auto;width:min(1040px,100%);max-width:none;height:min(94dvh,1050px);max-height:100%;border-radius:26px;overflow:hidden;color-scheme:light}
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
header .backupLink{padding:0 7px;color:var(--teal);font-size:14px;white-space:nowrap}
@media(max-width:365px){
  header:has(.backupLink){gap:2px;padding-inline:7px}
  header:has(.backupLink) .brand svg{display:none}
}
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
.navbar button[data-x="export"]{color:var(--teal);background:var(--mint);padding-inline:17px}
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
  article,.ans,.item,.recallCard[open] .recallAnswer,.paperResumes[open] .pick{animation:pageIn .19s ease-out both}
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
.eyebrow{font-size:13px;color:var(--sub);margin-bottom:8px}
.studyHero{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:20px;align-items:center;
  background:linear-gradient(115deg,var(--mint),var(--paper) 75%,var(--sand));border:1px solid var(--line);
  border-radius:22px;padding:24px 26px}
.studyHero figure{margin:0}
.studyHero figure svg{width:100%;height:auto}
.heroActions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.heroActions .major{gap:18px}
.heroActions .soft{min-height:44px}
.studyHero.resuming .heroActions{margin-top:10px}
.resumeActions{display:flex;flex-wrap:wrap;gap:8px;border-bottom:1px solid var(--line);padding-bottom:12px}
.resumeActions button,.heroActions button,.paperResumes .pick b{text-wrap:balance}
.heroActions .paperResumeWhole{gap:10px;justify-content:space-between}
.paperResumeWhole>span{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;text-align:left}
.paperResumeWhole b,.paperResumeWhole small{white-space:nowrap;color:inherit}
.paperResumeWhole small{opacity:.85}
.paperResumes{margin:0 0 8px}
.paperResumes summary{min-height:44px;padding:10px 0;color:var(--teal);cursor:pointer;font-weight:650}
.paperResumes .pick>span{min-width:0}
@media(max-width:365px){
  .paperResumes .pick>i{display:none}
  .resumeActions button{flex-grow:1}
  .heroActions .paperResumeWhole{width:100%}
}
.sprintHeading{display:grid;grid-template-columns:minmax(0,1fr) minmax(115px,23%);gap:20px;align-items:center;padding:18px 0 20px}
.sprintHeading figure{margin:0;justify-self:end;width:min(100%,160px)}
.sprintHeading svg{width:100%;height:auto}
.sprintHeading .track{margin-top:8px}
.sprintSteps{list-style:none;padding:0;margin:0;border-top:1px solid var(--line)}
.sprintSteps li{padding:14px 0;border-bottom:1px solid var(--line)}
.sprintSteps h2{font-size:17px;line-height:1.45;margin:0}
.sprintSteps .plan{margin-top:4px}
.sprintSteps .status{color:var(--teal);font-variant-numeric:tabular-nums}
.sprintSteps footer{margin-top:8px}
.courseChecks{display:flex;gap:4px 12px;flex-wrap:wrap;margin-top:6px}
.courseChecks label{display:flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;font-size:14px}
.courseChecks input{height:18px;min-height:18px;width:18px;margin:0;padding:0;accent-color:var(--teal)}
.courseForm{display:grid;gap:14px;margin-top:16px}
.courseForm label{display:grid;gap:6px;font-size:14px;font-weight:650}
.courseForm :is(select,textarea){min-width:0;font-weight:400;line-height:1.5}
.courseForm footer{margin:0;width:100%}
#courseBatchText{tab-size:3}
.courseBatchRows button{display:block;width:100%;text-align:left;padding:10px 3px;border-radius:0;border-top:1px solid var(--line);overflow-wrap:anywhere}
.courseBatchRows small{display:block}
.courseBatchRows .ready{color:var(--teal)}
.courseBatchRows .fix{color:var(--amber)}
.courseIndex{margin-top:15px}
.courseIndex .pick>span{min-width:0;overflow-wrap:anywhere}
.courseIndex .pick b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.courseFace{margin-top:16px;border-top:4px solid var(--teal)}
.courseFace h2,.courseFace .ans{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(18px,3.6vw,24px)}
.courseFace .ans{margin:16px 0 0;border-top:1px dashed var(--line);padding-top:15px;font-size:18px;font-weight:500}
.courseFace .ans small{display:block;margin-bottom:5px;color:var(--teal)}
header .sprintReturn{flex:none;padding:0 8px}
#paperClock{margin-right:auto;color:var(--teal);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
@media(max-width:500px){
 .sprintHeading{grid-template-columns:minmax(0,1fr) 70px;gap:8px;padding-block:10px 14px}
 .sprintHeading h1{font-size:26px}
}
@media(max-width:350px){
 header:has(.sprintReturn) .brand svg{display:none}
}
@media(max-width:380px){
 header:has(.sprintReturn) .brand{display:none}
 header .sprintReturn{margin-right:auto}
}
.examRoutes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;padding-block:13px;border-bottom:1px solid var(--line)}
.examRoutes .pick b{text-wrap:balance}
.recallCard{padding:0 15px;margin:10px 0;border:1px solid var(--line);border-radius:16px;background:var(--paper)}
.recallCard summary{cursor:pointer;padding:13px 0;list-style:none;font-size:16px;font-weight:600}
.recallCard summary::-webkit-details-marker{display:none}
.recallCard summary small{display:block;color:var(--teal);margin-bottom:5px}
.recallCard summary small::after{content:'看答案 ＋';float:right;color:var(--sub)}
.recallCard[open] summary small::after{content:'收起 －'}
.recallAnswer{padding:13px 0;border-top:1px solid var(--line)}
.recallAnswer b{color:var(--teal);font-size:17px;line-height:1.65;overflow-wrap:anywhere}
.recallAnswer p{line-height:1.75;margin:8px 0 12px}
.examRoutes .pick{border:0;padding:8px 0}
.examRoutes .pick>i{display:none}
.examRoutes .pick>span{min-width:0;overflow-wrap:anywhere}
.paperMeta{padding:12px 0;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}
.paperReading{border:1px solid var(--line);background:var(--paper);border-radius:14px;margin-top:14px;padding:12px 15px}
.paperReading summary{font-weight:650;cursor:pointer;color:var(--teal)}
.paperReading p,.paperPrompt{padding-top:14px;line-height:1.68;overflow-wrap:anywhere}
.paperReading h3{padding-top:10px}
.paperReading button{margin-top:14px}
.passageText{max-height:40dvh;overflow:auto;padding-right:6px;scrollbar-width:thin;margin-top:8px}
.passageText:focus-visible{outline:2px solid var(--teal);outline-offset:3px}
.paperSpread summary{min-height:32px}
.paperSpread details[open] summary{border-bottom:1px solid var(--line)}
.selfGrade fieldset{border:none;border-top:1px solid var(--line);padding:8px 0;margin:16px 0}
.selfGrade legend{font-weight:650;padding-right:8px}
.selfGrade label{display:flex;align-items:baseline;gap:9px;min-height:44px;padding:10px;border-radius:12px;cursor:pointer;line-height:1.55}
.selfGrade label:has(:checked){background:var(--mint);color:var(--teal)}
.selfGrade input[type=radio]{width:18px;height:18px;min-height:18px;padding:0;flex:none;accent-color:var(--teal)}
.selfGrade output{display:block;color:var(--teal);font-weight:650;margin-top:12px}
.passageText mark{background:var(--sand);color:var(--ink);box-shadow:inset 0 -2px var(--amber)}
.passageText mark[aria-current]{box-shadow:inset 0 -3px var(--teal)}
.readingTools{display:flex;gap:6px;margin-top:6px;align-items:center}
.readingTools button{margin:0;flex:1;padding:6px;font-size:14px;word-break:keep-all;text-wrap:balance}
@media(min-width:850px) and (min-height:550px){
  article.mid:has(.paperSpread>details[open]){max-width:922px}
  .paperSpread:has(>details[open]){display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start}
  .paperSpread>*{min-width:0}
  .paperSpread>details[open]{position:sticky;top:8px}
  .passageText{max-height:calc(90dvh - 230px)}
}
.paperBody{padding-top:18px}
.paperBody h2[lang=en]{font-size:clamp(20px,4.4vw,27px);line-height:1.48}
.paperBody .conceptOption[aria-pressed=true]:not(:disabled){background:var(--mint);border-color:var(--teal)}
.paperBody .conceptOption small:empty{display:none}
.paperBody textarea{display:block;margin-top:14px;min-height:140px}
.paperCount{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 10px;margin-top:6px}
.paperCount b{color:var(--teal);font-variant-numeric:tabular-nums;white-space:nowrap}
.paperCount small{white-space:nowrap}
.summaryStatus{display:flex;flex-wrap:wrap;gap:0 10px}
.summaryStatus span,.sheetTitle span,.paperPhrase{white-space:nowrap}
.sheetTitle{text-wrap:balance}
.summaryCheck{margin-top:12px}
.paperBody .conceptExplanation h3:not(:first-child){margin-top:16px}
.paperGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(52px,1fr));gap:7px;margin-top:16px}
.paperGrid button{flex-direction:column;gap:0;min-width:0;padding-inline:0;border:1px solid var(--line);font-variant-numeric:tabular-nums}
.paperGrid small{font-size:11px;pointer-events:none}
.diagnosticLinks{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.diagnosticReview{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:8px}
.paperKey{white-space:nowrap}
.paperFollowUps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}
.paperFollowUps button{min-width:0;word-break:keep-all}
.guideTerms{display:flex;flex-wrap:wrap;gap:6px}
.guideNotes{white-space:pre-line}
#guideSearch{margin-bottom:12px}
#guideSearch label{display:block;margin:8px 0;font-weight:650}
#guideSearch input{flex:1;width:auto;min-width:84px}
@media(max-width:720px){
  .examRoutes{gap:8px}
  .examRoutes .pick>svg{display:none}
  .examRoutes .pick small{line-height:1.4}
}
@media(max-height:470px){
  .studyHero{padding-block:8px;grid-template-columns:minmax(0,1fr) 68px}
  .studyHero .plan{display:none}
  .studyHero h1{font-size:26px}
  .heroActions{margin-top:8px}
  .heroActions .major{min-height:44px}
  .studyHero+.studySection,.examRoutes+.studySection{padding-block:8px}
  .examRoutes{padding-block:3px}
  .examRoutes .pick small,.coreSets .pick small{display:none}
}

.studySection{padding:26px 0;border-bottom:1px solid var(--line)}
.studySection>h2,.studySection>.row{margin-bottom:14px}
.coreSets{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.coreSets .pick{border:0;align-items:flex-start}
.coreSets .pick>i{background:var(--mint)}
.unitGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 16px}
.unitLink{display:flex;justify-content:flex-start;text-align:left;padding:14px 2px;gap:10px;border-bottom:1px solid var(--line);border-radius:0;min-width:0}
.unitLink>span:nth-child(2){min-width:0;flex:1}
.unitLink b,.unitLink small{display:block}
.unitLink b{font-size:15px;font-weight:650}
.unitLink small{font-size:12px;margin-top:4px}
.unitNumber{font:13px/1.5 ui-monospace,monospace;color:var(--sub);width:28px;flex:none}
.unitIntro{padding:20px 0 6px}
.unitFocus{font-size:18px;line-height:1.85;margin:20px 0;white-space:pre-line;overflow-wrap:anywhere}
.contrast{padding:16px 18px;background:var(--mint);border-radius:14px;margin-bottom:20px}
.contrast h2{font-size:15px;margin-bottom:6px}
.contrast p{font-size:15px;line-height:1.8;white-space:pre-line}
.unitTools{justify-content:flex-start;margin-bottom:18px!important}
.wordNotes details{border-bottom:1px solid var(--line);padding:2px 0 10px}
.wordNotes summary{cursor:pointer;display:flex;justify-content:space-between;gap:14px;padding:12px 2px;font-size:17px;list-style:none;align-items:baseline}
.wordNotes summary span{overflow-wrap:anywhere}
.wordNotes summary small{white-space:nowrap;flex:none}
.wordNotes summary small::after{content:' ＋';color:var(--teal)}
.wordNotes details[open] summary small::after{content:' −'}
.wordNotes summary::-webkit-details-marker{display:none}
.wordNotes details p{padding-inline:2px}
.pageReference{padding:16px 0;border-top:1px solid var(--line);display:flex;align-items:flex-start;gap:14px}
.pageReference>div{flex:1;min-width:0}
.pageReference b{font-size:14px;font-weight:600}
.pageReference button{flex:none;font-size:13px;padding:8px}
.referenceRow{border-bottom:1px solid var(--line);padding-bottom:10px}
.referenceRow .item{padding-bottom:6px}
.referenceRow .item>span{min-width:0}
.referenceRow .item .state{white-space:nowrap}
.referenceRow .soft{padding:7px 12px;font-size:14px}
.draftActions{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.originalDraft>label{display:block;margin:14px 0 6px;font-weight:650}
.originalDraft .eyebrow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 8px}
.originalDraft .eyebrow span{white-space:nowrap}
.restoreStatus{padding:8px 12px;background:var(--mint);color:var(--teal);border-radius:12px;text-align:center}
.saveState{display:block;min-height:1.6em;text-align:right;color:var(--sub);font-size:13px}
.recovery p{overflow-wrap:anywhere}
.recovery .navbar{flex-wrap:wrap;gap:8px}
.recovery .navbar .major{color:var(--btnText)}
.originalDraft textarea{display:block;line-height:1.6}
.draftCompare p{white-space:pre-wrap}
.draftIssues{border:0;margin:8px 0;padding:0;min-width:0}
.originalDraft .tabs button{flex:auto;white-space:nowrap}
.originalDraft .tabs{flex-wrap:wrap}
.draftCompare[hidden]{display:none}
.draftIssues legend{font-weight:650}
.draftIssues label{flex:1 1 115px}
.draftIssues input{flex:none}
.sources{font-size:13px;color:var(--sub);margin:20px 0}
.sources summary{cursor:pointer;padding:10px 0;color:var(--ink)}
.sources p{margin-top:8px;line-height:1.8}
.conceptOptions{display:grid;gap:10px;margin-top:20px}
.conceptOption{align-items:flex-start;justify-content:flex-start;gap:12px;text-align:left;background:var(--bg);border:1px solid var(--line);padding:14px;font-weight:500;line-height:1.6}
.conceptOption>span:first-child{color:var(--sub);font-variant-numeric:tabular-nums;flex:none}
.conceptOption small{display:block;margin-top:3px;color:inherit}
.conceptOption:disabled{opacity:1;cursor:default}
.conceptOption.correct{border-color:var(--teal);background:var(--mint)}
.conceptOption.incorrect{border-color:var(--hot);background:var(--sand)}
.conceptExplanation{margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
.conceptExplanation:focus{outline:none}
.conceptPractice .conceptExplanation{scroll-margin-block:12px}
.conceptExplanation h3{font-size:16px;margin-bottom:8px}
.conceptExplanation p{font-size:15px;line-height:1.85;white-space:pre-line}
.conceptPractice h2{font-size:clamp(19px,4.4vw,24px);margin-top:0}
.conceptPractice .conceptExplanation footer{margin-top:12px}
@media(max-height:560px){
 .conceptPractice{padding:12px}
 .conceptOptions{margin-top:10px;gap:7px}
 .conceptOptions .conceptOption{padding-block:9px;min-height:44px}
 .conceptPractice .conceptExplanation{padding-top:10px;margin-top:12px}
 .conceptPractice .conceptExplanation h3{margin-bottom:4px}
 .conceptPractice .conceptExplanation footer button{min-height:44px}
}
@media(max-height:470px) and (min-width:460px){
 .paperSpread:has(>details[open]){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.14fr);align-items:start;gap:14px}
 .paperSpread:has(>details[open]) .conceptOptions{grid-template-columns:1fr}
 .paperSpread>.paperReading[open]{margin-top:8px;padding:8px;position:sticky;top:2px}
 .paperSpread .paperReading[open] summary{min-height:37px;font-size:14px}
 .paperSpread .passageText{max-height:max(95px,calc(100dvh - 223px));margin-top:3px;font-size:15px}
 .paperSpread .readingTools button{padding:3px;font-size:13px}
 .paperMeta{padding:3px 0}
 .quizTop:has(+.conceptPractice){padding-block:0 6px}
 .quizTop:has(+.conceptPractice) .track{margin-top:4px}
 .conceptPractice h2,.paperBody h2[lang=en]{font-size:18px;line-height:1.4;margin:0}
 .paperBody{padding-top:8px}
 .conceptOptions{grid-template-columns:repeat(2,minmax(0,1fr))}
 .conceptOption{overflow-wrap:anywhere}
 .conceptOptions .conceptOption{padding:8px;gap:7px;line-height:1.45}
}
details summary:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
@media(max-width:720px){
 .studyHero{grid-template-columns:minmax(0,1fr) 92px;gap:8px;padding:17px}
 .studyHero h1{font-size:29px}
 .heroActions .major{font-size:15px;gap:10px}
 .studySection{padding:22px 0}
 .unitGrid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:14px}
 .coreSets{gap:14px}
 .coreSets .pick>i{display:none}
 .coreSets .pick{padding:6px 0;gap:4px}
 .coreSets .pick b{font-size:16px}
 .coreSets .pick small{font-size:13px}
 .unitLink{gap:7px;padding:13px 0;align-items:flex-start}
 .unitLink>svg{display:none}
 .unitNumber{width:25px;font-size:12px}
 .unitFocus{font-size:17px}
 .pageReference{display:block}
 .pageReference button{margin-top:8px}
}
@media(max-width:365px){
 .studyHero{grid-template-columns:1fr}
 .examRoutes{grid-template-columns:repeat(2,minmax(0,1fr))}
 .studyHero figure{display:none}
 .studyHero h1{font-size:28px}
 .unitGrid{grid-template-columns:1fr}
 .unitLink{align-items:center}
 .unitLink>svg{display:block}
 .unitLink small{margin-top:2px}
 .conceptOption{padding:12px 10px}
 .examRoutes .pick b{font-size:15px}
 .examRoutes .pick small{font-size:12px}
}
@media(max-height:470px) and (min-width:460px){
 .recallCard summary{padding:6px 0;line-height:1.4}
 .recallCard summary small{margin-bottom:3px}
 .recallAnswer{padding:6px 0}
 .recallAnswer b{display:block;font-size:16px;line-height:1.4}
 .recallAnswer p{margin:5px 0 7px;line-height:1.45;font-size:14px}
 .studyHero{padding:10px 14px;display:block}
 .studyHero figure,.studyHero .eyebrow,.studyHero .plan{display:none}
 .studyHero>div{display:flex;align-items:center;justify-content:space-between}
 .studyHero.resuming>div{flex-wrap:wrap}
 .heroActions{margin:0}
 .heroActions .major{min-height:44px}
 .examRoutes+.studySection>.row{margin-bottom:3px}
 .coreSets .pick{padding-block:4px}
}
@media(max-height:560px) and (max-width:459px){
 .studyHero{padding-block:8px 12px}
 .studyHero .plan{margin-top:4px}
 .heroActions{margin-top:8px}
 .examRoutes{padding-block:6px}
 .examRoutes+.studySection{padding-block:10px}
 .examRoutes+.studySection>.row{margin-bottom:4px}
}
.studyHero .plan{max-width:36em;line-height:1.55;text-wrap:pretty}
.studyHero .eyebrow{color:var(--teal)}
.studyHero .heroActions .major{box-shadow:0 4px 9px var(--shade)}
.studyHero+.resumeActions,.paperResumes+.resumeActions{margin-top:10px}
.resumeActions button{flex:1 1 auto}
.resumeActions .soft{background:var(--paper);border:1px solid var(--line)}
.unitLink.returned{background:var(--mint);border-radius:13px}
.conceptResult{background:linear-gradient(145deg,var(--mint),var(--paper) 70%)}
.conceptResult .eyebrow{display:flex;align-items:center;gap:6px;color:var(--teal);font-weight:650}
.conceptResult h1{font-variant-numeric:tabular-nums;text-wrap:balance}
.conceptResult .track{margin-top:14px;background:var(--line)}
.conceptResult footer button{flex:1 1 max-content;text-wrap:balance}
.conceptResult footer .major{flex-grow:2}
.conceptReview{margin-top:22px}
.conceptReview h2{margin-bottom:10px}
.conceptReview details{margin-bottom:8px;border-radius:15px;border:1px solid var(--line);background:var(--paper)}
.conceptReview summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;min-height:52px;padding:12px 14px;font-weight:650}
.conceptReview summary::-webkit-details-marker{display:none}
.conceptReview summary small{margin-left:auto;white-space:nowrap;color:var(--teal)}
.conceptReview .missed summary small,.conceptReview .missedAnswer{color:var(--hot)}
.conceptReview summary svg{color:var(--sub);transition:transform .18s ease-out}
.conceptReview details[open] summary svg{transform:rotate(90deg)}
.conceptReview summary:focus-visible{outline:3px solid var(--teal);border-radius:14px}
.conceptReview .reason{padding:0 14px 14px;overflow-wrap:anywhere;line-height:1.65}
.conceptReview .reason p{margin-top:8px}
.conceptReview .reason .comparison{margin-top:0;font-weight:650}
.conceptReview .reason strong{color:var(--teal)}
.conceptReview .reason .hint{color:var(--ink)}
.conceptReview .reason p{text-wrap:pretty}
.conceptReview .reviewTools{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.conceptReview .reviewTools button{text-wrap:balance}
.conceptReview .unitPoint{color:var(--teal)}
.unitIntro .reviewBack{margin-bottom:14px;color:var(--teal)}
@media(max-width:480px){
  .conceptResult footer{display:grid;grid-template-columns:minmax(0,1fr)}
  .conceptReview summary{flex-wrap:wrap;gap:4px 8px}
  .conceptReview summary span{flex:1 1 auto;text-wrap:balance}
}
@media(prefers-reduced-motion:no-preference){
  .unitLink.returned{animation:findUnit 1.5s ease-out forwards}
  [data-x^="conceptUnit:"].returned{animation:pointReturn .7s ease-out}
  @keyframes pointReturn{from{box-shadow:0 0 0 2px var(--teal) inset}to{box-shadow:none}}
  .conceptPractice .conceptExplanation,.conceptReview details[open] .reason{animation:pageIn .22s ease-out both}
  @keyframes findUnit{55%{background:var(--mint)}to{background:transparent}}
}

.studyHero .bookPal{display:block;width:100%;padding:0;line-height:0}
.studyHero .bookPal:hover:not(:disabled){box-shadow:none}
.studyHero .bookPal:active:not(:disabled){transform:none}
.bookPal svg{display:block;pointer-events:none}
.bpHead{transform-origin:132px 116px;animation:bpRead 8s ease-in-out infinite}
.bpGaze{transform:translateY(1.5px);transition:transform .18s ease-out}
.bpBlink{transform-origin:132px 89px;animation:bpBlink 8.2s ease-in-out infinite}
.bpLeft{transform-origin:103px 55px;animation:bpListen 9s ease-in-out infinite}
.bpRight{transform-origin:157px 55px;animation:bpListen 9s .16s ease-in-out infinite reverse}
.bpSteam{animation:bpSteam 3.6s ease-in-out infinite}
@keyframes bpRead{26%,72%{transform:none}40%{transform:translateY(2px) rotate(-2deg)}57%{transform:translateY(2px) rotate(2deg)}}
@keyframes bpBlink{28%,30.5%,82%,84.5%{transform:none}29%,83%{transform:scaleY(.09)}}
@keyframes bpListen{34%,44%,48%,55%{transform:none}38%{transform:rotate(-7deg)}46%{transform:rotate(3deg)}51%{transform:rotate(-4deg)}}
@keyframes bpSteam{50%{opacity:.33;transform:translate(1px,-4px)}}
.bpTurn .bpHead{animation:bpLift 1.4s ease-in-out}
.bpTurn .bpLeft,.bpTurn .bpRight{animation:bpPerk 1.3s ease-in-out}
.bpTurn .bpRight{animation-direction:reverse}
.bpTurn .bpPage{transform-origin:132px 142px;animation:bpFlip .84s .08s linear both}
.bpTurn .bpPaw{transform-origin:184px 118px;animation:bpReach 1s ease-in-out}
.bpTurn .bpHeart{opacity:1;transform-origin:206px 40px;animation:bpHeart 1.4s ease both}
dialog:not([data-quiet]) .bpTurn .bpGaze{transform:translateY(-2px)!important}
@keyframes bpLift{12%{transform:translateY(2px)}40%,65%{transform:translateY(-5px) rotate(-3deg)}}
@keyframes bpPerk{19%,77%{transform:rotate(-6deg)}40%{transform:rotate(9deg)}61%{transform:rotate(2deg)}}
@keyframes bpReach{26%{transform:translate(-11px,-6px) rotate(-16deg)}49%{transform:translate(-20px,-10px) rotate(-24deg)}}
@keyframes bpFlip{
  0%,100%{opacity:0}10%,82%{opacity:1}
  0%,10%{transform:scaleX(1) skewY(0)}
  35%{transform:scaleX(.58) skewY(-20deg)}
  50%{transform:scaleX(.07) skewY(-27deg)}
  69%{transform:scaleX(-.65) skewY(-18deg)}
  90%,100%{transform:scaleX(-1) skewY(0)}
}
@keyframes bpHeart{0%,24%{opacity:0;transform:translateY(8px) scale(.3)}44%,72%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-9px)}}
.bpSleep *{animation-play-state:paused!important}
dialog[data-quiet],dialog[data-quiet] *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
article.noEntry{animation:none!important}
.courseKeys{display:none}
@media(min-width:700px) and (pointer:fine){
 .courseKeys{display:block;margin-top:12px;color:var(--sub);text-align:center}
}
.courseTrace{display:flex}
.courseTrace i{flex:0 0 calc(100% / var(--count));border-radius:0;animation:none}
.courseTrace .again{background:var(--amber)}
.courseStep,.courseResult{font-variant-numeric:tabular-nums}
.courseResult h1{margin-top:16px;font-size:clamp(23px,6vw,34px)}
.courseFace h2{line-height:1.55;letter-spacing:0}
.courseFace .ans{line-height:1.65;scroll-margin-bottom:68px}
.courseFace .ans:focus-visible{outline:2px solid var(--teal);outline-offset:5px;border-radius:4px}
.courseFace .ans small{font-weight:650}
.courseFace footer button{font-size:16px;padding-inline:8px}
.courseForm,.courseForm label{grid-template-columns:minmax(0,1fr)}
@media(max-width:365px),(max-height:560px){
 .courseStep,.courseResult{padding-block:8px 0}
 .courseFace{margin-top:10px;padding:14px}
 .courseFace h2{margin-block:9px}
 .courseFace .ans{margin-top:10px;padding-top:9px;scroll-margin-bottom:58px}
 .courseFace footer{margin-top:11px}
 .courseFace footer button{min-height:46px}
 .courseForm{gap:10px;margin-top:10px}
}
@keyframes courseReveal{from{opacity:.45;transform:translateY(4px)}}
@keyframes courseMark{from{transform:scaleX(0)}}
@media(prefers-reduced-motion:no-preference){
 article:has(>.courseStep,>.courseResult){animation:none}
 .courseFace .ans,.courseFace h2,.courseResult h1{animation:courseReveal .19s ease-out}
 .courseTrace i:last-child{animation:courseMark .24s ease-out;transform-origin:left}
}
@media(prefers-reduced-motion:reduce){
 :is(.courseFace,.courseResult,.courseForm,.courseIndex) button{transition:none}
 :is(.courseFace,.courseResult,.courseForm,.courseIndex) button:active:not(:disabled){transform:none}
}

/* A short, resumable study desk. Only the selected shelf is in the tab order. */
.studyHero.studyDesk{display:grid;grid-template-columns:minmax(0,1fr) 27%;gap:12px;align-items:center;
  padding:18px 34px 18px 30px;border:1px solid #d6e4da;border-radius:26px;
  background:radial-gradient(ellipse at 88% 10%,#fff1cd 0%,transparent 45%),linear-gradient(112deg,#e2efe5,#f9f8eb)}
dialog[data-night] .studyDesk{border-color:#343434;background:radial-gradient(ellipse at 85% 8%,#38332d 0%,transparent 52%),linear-gradient(115deg,#181818,#202020)}
.studyHero.studyDesk>div{min-width:0;display:block}
.studyHero.studyDesk figure{display:block;width:100%;max-width:232px;justify-self:center}
.studyDesk .eyebrow{display:block;font-weight:670;letter-spacing:.055em;margin-bottom:6px}
.studyDesk h1{font-weight:780;letter-spacing:-.04em}
.studyDesk .plan{display:block;margin:5px 0 0}
.studyDesk .heroActions{margin-top:14px}
.studyDesk .heroActions .major{border-radius:15px}
.studyDesk .heroActions button{min-width:0;overflow-wrap:anywhere;max-width:100%}
article:has(.studyDesk) .resumeActions{border:none;padding-bottom:0}
article:has(.studyDesk) .resumeActions button{min-height:44px;font-size:15px}
.deskTabs{position:relative;isolation:isolate;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
  margin:18px 0 4px;padding:4px;background:#e9ece6;border-radius:18px}
dialog[data-night] .deskTabs{background:#1b1b1b}
.deskTabs:before{content:"";border-radius:14px;position:absolute;z-index:-1;inset:4px auto 4px 4px;
 width:calc((100% - 8px)/4);background:var(--paper);box-shadow:0 1px 4px #12251d14,0 3px 9px #12251d08;
 transform:translateX(calc(var(--at)*100%))}
dialog[data-night] .deskTabs:before{background:#373737}
.deskTabs button{padding:8px 2px;color:var(--sub);font-weight:560}
.deskTabs [aria-selected=true]{font-weight:760;color:var(--ink)}
.shelf[hidden]{display:none!important}
.shelf .examRoutes{padding:8px 0;gap:6px;border:0}
.shelf .examRoutes .pick{padding:10px 4px;justify-content:center;text-align:center;border-radius:12px}
.shelf .examRoutes .pick span{display:block}
.shelf .examRoutes .pick>svg{display:none}
.shelf .examRoutes .pick>i{display:grid;width:36px;height:36px}
.deskList{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:0 14px}
.deskList .pick{padding-block:14px}
.deskList .pick>span,.shelf .pick>span{min-width:0;overflow-wrap:anywhere}
.deskList .pick>svg{color:var(--sub)}
.deskHint{margin:14px 3px 4px;font-size:14px;color:var(--sub);line-height:1.55}
.taskGroup{padding:16px 0 4px}
.taskGroup h2{font-size:18px;margin:0 0 10px 2px}
.taskGroup>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.directTask{display:flex;justify-content:space-between;gap:8px;text-align:left;padding:12px 16px;min-width:0;
  border:1px solid var(--line);border-radius:16px;background:var(--paper);line-height:1.5;overflow-wrap:anywhere}
.directTask small,.directTask b{display:block}
.directTask small{font-size:12px}
.directTask>span+span{color:var(--teal);display:flex;align-items:center;justify-content:flex-end;gap:4px;font-size:13px;text-align:right;flex-shrink:0;max-width:55%}
.directTask .taskStatus{display:flex;flex-wrap:wrap;justify-content:flex-end;column-gap:.35em;word-break:keep-all;overflow-wrap:normal}
.taskStatus>span{white-space:nowrap}
.directTask.returned{border-color:var(--teal)}
@media(prefers-reduced-motion:no-preference){
 .deskTabs:before{transition:transform .36s cubic-bezier(.2,.85,.27,1.15)}
 .deskTabs button{transition:color .2s,transform .16s}
 @keyframes deskIn{from{opacity:.45;transform:translateX(var(--shift,0))}to{opacity:1;transform:none}}
 .shelf:not([hidden]){animation:deskIn .21s ease-out}
}
@media(max-width:720px){
 .studyHero.studyDesk{grid-template-columns:minmax(0,1fr) 34%;padding:16px 12px 16px 17px;gap:5px;border-radius:21px}
 .studyDesk .eyebrow{font-size:12px;letter-spacing:0;margin-bottom:4px}
 .studyDesk .heroActions{margin-top:10px}
 .studyDesk .heroActions .major{min-height:44px;padding:10px 13px}
 .studyDesk .plan{font-size:13px;max-width:16em}
 .shelf .examRoutes{grid-template-columns:repeat(4,minmax(0,1fr));gap:0;padding:6px 0}
 .shelf .examRoutes .pick{display:flex;flex-direction:column;gap:7px;padding:7px 1px;justify-content:flex-start}
 .shelf .examRoutes .pick small{display:none}
 .shelf .examRoutes .pick b{font-size:14px}
 .shelf .examRoutes .pick>i{width:35px;height:35px}
 .deskList{padding:0 9px;border-radius:16px}
 .deskList .pick{gap:10px;padding:11px 2px}
 .deskList .pick>i{width:34px;height:34px;border-radius:11px}
 .deskTabs{margin:11px 0 3px}
 .deskTabs button{font-size:15px}
 .taskGroup>div{grid-template-columns:minmax(0,1fr);gap:6px}
 .directTask{padding:9px 12px}
 article:has(.studyDesk) .resumeActions button{padding:8px 6px;font-size:14px;gap:5px}
}
@media(max-width:365px),(max-height:585px){
 .studyHero.studyDesk{padding:11px 10px 11px 14px;grid-template-columns:minmax(0,1fr) min(32%,145px)}
 .studyHero.studyDesk .plan{display:none}
 .studyDesk .heroActions .major{padding:9px 10px;gap:5px}
 .deskTabs{margin-top:9px}
}
@media(max-width:350px){
 .shelf .examRoutes .pick b{font-size:13px}
 .studyDesk .eyebrow{font-size:11px}
 .studyHero.studyDesk h1{font-size:25px}
 .deskTabs button{font-size:14px}
 .studyDesk .heroActions .major svg,.resumeActions button>svg{display:none}
}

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
      ['The scientific literature on this topic','范围限于这个主题的科技文献，literature 作主语时用单数谓语。'],
      ['comprises publications that report','包括的是报道研究的出版物。'],
      ['both empirical and theoretical research','实证研究、理论研究两类都要写。']
    ],
    s003:[
      ['Documents can be classified by how they treat information','文献可以按信息加工方式分类，保留“可以”的语气。'],
      ['Primary sources report original findings','一次文献直接报告原创研究成果。'],
      ['secondary sources synthesize earlier studies','二次文献把前人的研究综合起来。'],
      ['tertiary sources organize existing knowledge','三次文献整理已有知识。'],
      ['for quick reference','补上整理的用途，方便快速查阅。']
    ],
    s004:[
      ['tend to use hedging','研究人员倾向于用限定语，避免把话说得太满。'],
      ['when the available evidence','when 引出使用限定语的情形，available 限定为现有证据。'],
      ['may support more than one explanation','同一证据可能支持多种解释，保留不确定性。']
    ],
    s005:[
      ['may publish both','期刊可以刊登两类文章，未说每期都刊登。'],
      ['original research articles that report the authors’ own findings','原创研究论文报告作者本人的研究发现。'],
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
      ['Obtaining a patent in one country','先交代在一国取得专利。'],
      ['does not automatically give the holder patent rights in another','持有人在另一国无法自动取得专利权，仍有可能另行获得。']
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
      ['A concise, specific title','标题有两个特点，简明、具体。'],
      ['helps readers find relevant papers','作用是帮助读者找到相关论文。'],
      ['A descriptive title names the topic','描述式标题交代研究什么。'],
      ['a declarative title states the main finding','陈述式标题直接交代主要发现，译出两种标题的差别。']
    ],
    s017:[
      ['concise, specific and self-contained','摘要简明、具体、内容自足，读者无需查阅正文就能读懂。'],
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
      ['On average, Group A recalled four more words than Group B','甲组平均比乙组多回忆出 4 个单词。差值是两组均值之差。']
    ],
    s024:[
      ['interprets the findings','讨论部分解释研究发现的含义。'],
      ['in light of the research question','解释时要结合研究问题。'],
      ['may be combined with the results section','讨论可以和结果合写，分开写也可以。']
    ],
    s025:[
      ['Although our findings are consistent with those of earlier studies','先让步，承认本研究与前人研究的结果一致。those 代替 findings。'],
      ['differences in prior knowledge','差异在于学习者原有的知识水平。'],
      ['may also explain the higher scores','这是对得分更高的另一种可能解释。保留“也”“可能”和比较含义。']
    ],
    s026:[
      ['can restate the research question and central claim','结论可以重申问题与核心论点，后面几项也受 can 限定。'],
      ['summarize the main findings','概括主要研究发现。'],
      ['explain their significance','解释这些发现有什么意义。'],
      ['suggest directions for future research','最后提出今后的研究方向。']
    ],
    s027:[
      ['usually follows the conclusion','致谢通常排在结论之后。'],
      ['precedes the references','致谢通常排在参考文献之前，前面的 usually 仍然适用。'],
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
      ['may defend a graduation paper before a committee','学生可能会在委员会面前进行毕业论文答辩，保留 may 的语气。'],
      ['to qualify for a degree','答辩的目的是取得学位资格。'],
      ['often assessed by peer reviewers before publication','期刊论文常由同行评审，时间在发表之前。']
    ],
    s035:[
      ['Some technical reports are confidential','有些技术报告属于保密资料，避免把范围扩大到全部。'],
      ['Each report can stand alone','每份报告都可以独立成篇。'],
      ['even when the reports in a series are numbered consecutively','即使同系列报告按连续号码编排，仍能各自独立。']
    ],
    s036:[
      ['International Organization for Standardization (ISO)','制定者是国际标准化组织，简称 ISO。'],
      ['developed the ISO 9000 family of standards','制定的是 ISO 9000 系列标准，核对编号和系列含义。'],
      ['on quality management','保留标准的主题“质量管理”。']
    ],
    s037:[
      ['Superscript numbers','用上标数字建立对应关系。'],
      ['link each author to an institution','上标将每位作者与所属机构对应起来。'],
      ['a footnote explains','星号的含义由脚注说明。'],
      ['the asterisk identifies the corresponding author','在本例中，星号标出的是通讯作者。']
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
      ['Not all urban parks','部分否定。译出各公园的降温幅度“并非都一样”。'],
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
      ['presented their preliminary findings','研究人员报告的是自己的初步研究结果。'],
      ['at the conference','报告场合是会议，原句未提及出版。']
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
      ['The proposal outlines','计划书概述了相关内容。结合毕业论文语境也可译为“开题报告”。'],
      ['the methods that the student plans to use','概述的是学生计划采用的方法，保留“拟采用”的时间指向。']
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
      ['the material may last longer','材料的使用寿命可能更长，保留“可能”和比较含义。'],
      ['in dry conditions','使用寿命可能更长这一判断限于干燥环境。']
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
      ['articles that report original findings','第一类论文报告原创研究成果。'],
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
      ['how many words students can recall on the day of learning','已研究的是学生学习当天能回忆出的单词数。'],
      ['It remains unclear how many they can still recall a week later','一周后还能回忆出多少仍不清楚，how many 后省略了 words。'],
      ['by using a delayed test','本研究用延迟测试来回答这个问题。']
    ],
    s072:[
      ['Several teams have measured how quickly readers finish a passage','已有几个团队测量过读者读完一篇文章的速度。'],
      ['Few have asked whether','很少有团队探究下面的问题，答案尚未给出。'],
      ['faster readers can identify its central claim','问题是读得更快的人能否找出文章的核心论点。'],
      ['therefore compared reading speed with performance','因此本研究把阅读速度与任务表现作比较。'],
      ['a short summary task','比较的是一项简短摘要任务中的表现。']
    ],
    s073:[
      ['The findings suggest','研究结果提示，保留推测语气。'],
      ['shorter sessions may help','每次活动的时间短一些或许有帮助，比较的是单次时长。']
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
  const lessonText=text=>esc(text.replace(/^【自拟】/,''))
  const ic=(key,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`
  const btn=(key,label,cl='',title='')=>`<button type="button" data-x="${key}" class="${cl}" ${title ? 'aria-label="'+title+'" title="'+title+'"' : ''}>${label}</button>`
  const bar=(a,b)=>`<span class="track"><i style="width:${a*100/(b||1)}%"></i></span>`
  const byId=Object.fromEntries([...words,...lines,...pages].map(x=>[x.id,x]))
  const all=[...words,...lines], ids=new Set(all.map(x=>x.id))
  const pick=(action,i,title,sub)=>btn(action,`<i>${ic(i,21)}</i><span><b>${title}</b><small>${sub}</small></span>${ic('next',16)}`,'pick')
  const norm=text=>text.normalize('NFKC').toLowerCase().replace(/[‘’ʼ]/gu,"'").replace(/[‐‑–]/gu,'-').replace(/\s+/gu,' ').trim()
  const match=(w,draft)=>[w.en,...w.variants].some(x=>norm(draft)===norm(x))
  const record=()=>({v:1,marks:{},checked:[],run:null,concepts:{},lessonRun:null,paper:null,mode:'zh',night:theme==='dark'})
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
  const concepts=lessons.flatMap(({unit,questions})=>questions.map((question,index)=>({
    unit,index,key:'u'+unit+'q'+index,question,advanced:index===questions.length-1
  })))
  const conceptBank=new Map(concepts.map(item=>[item.key,item]))
  const sprintConcepts=['u1q0','u13q1','u14q0','u15q2','u17q0']
  const sprintCourses=['雨课堂','线上测试 1','线上测试 2']
  const sprintTranslations=[
    {page:'l002',dir:'zh',practice:212,title:'英译中 · P2 §1'},
    {page:'l003',dir:'en',practice:211,title:'中译英 · P2 §2'}
  ]
  // Keep numeric indices in existing unit runs. A mixed run uses stable keys across units.
  function conceptAt(run,i){
    const index=run.indices[i]
    return conceptBank.get(run.unit?'u'+run.unit+'q'+index:index)
  }
  // Earlier backups contain only the first and last choices. Count known
  // mistakes without guessing any of the intervening answers.
  function conceptHistory(mark,correct){
    if(!mark)return {misses:0,streak:0}
    if(mark.misses!==undefined)return {misses:mark.misses,streak:mark.streak}
    const misses=Number(mark.firstChoice!==correct)+Number(mark.n>1&&mark.choice!==correct)
    return {misses,streak:Number(mark.choice===correct)}
  }
  function conceptStatus(mark,correct){
    const {misses,streak}=conceptHistory(mark,correct)
    if(!misses)return ''
    if(streak===0)return misses===1?'待订正':'反复答错'
    return streak===1?'已订正，待复测':'已连续答对两次'
  }
  function validConcepts(s){
    if(s.concepts!==undefined){
      if(!isMap(s.concepts))return false
      for(const [key,mark] of Object.entries(s.concepts)){
        const q=conceptBank.get(key)?.question
        if(!q||!isMap(mark)||!Number.isSafeInteger(mark.n)||mark.n<1||
          ![mark.choice,mark.firstChoice].every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length))return false
        if(mark.misses!==undefined||mark.streak!==undefined){
          if(!Number.isSafeInteger(mark.misses)||mark.misses<0||mark.misses>mark.n||
            ![0,1,2].includes(mark.streak)||mark.streak>mark.n||
            (mark.choice===q.correct)!==(mark.streak>0)||
            !mark.misses&&(mark.choice!==q.correct||mark.firstChoice!==q.correct))return false
        }
      }
    }
    const r=s.lessonRun
    if(r===undefined||r===null)return true
    if(r.recheck!==undefined&&(typeof r.recheck!=='boolean'||r.recheck&&(r.unit!==0||r.kind!=='mistakes')))return false
    const mixed=r.unit===0&&['advanced','mistakes','sprint'].includes(r.kind)
    if(!mixed&&!lessons.some(x=>x.unit===r.unit))return false
    return Array.isArray(r.indices)&&r.indices.length>0&&r.indices.length<=concepts.length&&
      new Set(r.indices).size===r.indices.length&&r.indices.every((index,i)=>{
        const item=conceptAt(r,i)
        return !!item&&(mixed?
          (r.kind!=='advanced'||item.advanced)&&(r.kind!=='sprint'||sprintConcepts.includes(item.key)):
          Number.isInteger(index))
      })&&
      Number.isInteger(r.i)&&r.i>=0&&r.i<=r.indices.length&&Array.isArray(r.choices)&&
      [r.i,r.i+1].includes(r.choices.length)&&r.choices.length<=r.indices.length&&
      r.choices.every((choice,i)=>Number.isInteger(choice)&&choice>=0&&choice<conceptAt(r,i).question.options.length&&
        s.concepts?.[conceptAt(r,i).key]?.choice===choice)
  }
  function validPaper(r,allowOriginal=true){
    if(r===null||r===undefined)return true
    if(!isMap(r)||!Array.isArray(r.ids)||r.ids.length<1||r.ids.length>paperItems.length||
      new Set(r.ids).size!==r.ids.length||!r.ids.every(id=>Number.isInteger(id)&&itemByNumber[id])||
      !Number.isInteger(r.i)||r.i<0||r.i>=r.ids.length||!isMap(r.answers)||
      !Number.isSafeInteger(r.started)||r.started<1||
      !(r.submitted===0||Number.isSafeInteger(r.submitted)&&r.submitted>=r.started))return false
    if(r.original!==undefined&&(!allowOriginal||!validPaper(r.original,false)||!r.original?.submitted||
      !r.ids.every(id=>r.original.ids.includes(id)&&itemByNumber[id].options)))return false
    if(r.ids.some(id=>id>=201)&&paperSection(r)==='legacy')return false
    if(r.selfGrades!==undefined){
      const rubric=itemByNumber[r.ids[0]].rubric
      if(!r.submitted||!rubric||!isMap(r.selfGrades)||!Object.entries(r.selfGrades).every(
        ([i,grade])=>Number.isInteger(grade)&&rubric[i]?.levels?.[grade]))return false
    }
    return Object.entries(r.answers).every(([key,value])=>{
      const id=Number(key)
      return String(id)===key&&r.ids.includes(id)&&typeof value==='string'&&
        (itemByNumber[id].options?/^[A-D]$/.test(value):value.length<=6000)
    })
  }
  function validPaperSessions(s){
    if(!validPaper(s.paper))return false
    if(s.paperSessions===undefined)return true
    return isMap(s.paperSessions)&&Object.entries(s.paperSessions).every(([key,run])=>
      !!run&&key!==paperSection(s.paper)&&validPaper(run)&&key===paperSection(run))
  }
  const draftIssues={missing:'漏译',subject:'主语指代',scope:'限定范围',tone:'时态语气',number:'数字单位'}
  const draftDirections={en:'中译英',zh:'英译中'}
  const issueLabels={...draftIssues}
  for(const [dir,name] of Object.entries(draftDirections)){
    for(const [key,label] of Object.entries(draftIssues))issueLabels[dir+':'+key]=name+' · '+label
  }
  const draftModes={
    first:{key:'originalDrafts',title:'初稿',route:'original',hint:'请翻到纸书原段。先译一遍，遮住原文再回译。'},
    retry:{key:'retryDrafts',title:'遮稿重译',route:'retryDraft',hint:'初稿已收起。对照纸书重新翻译，重译单独保存。'},
    verify:{key:'verifyDrafts',title:'复测',route:'verifyDraft',hint:'先独立翻译。写完可展开两份旧稿，按纸书核对后取消已改对的错因。'}
  }
  function validDrafts(drafts){
    return drafts===undefined||isMap(drafts)&&Object.entries(drafts).every(([id,draft])=>
      pages.some(p=>p.id===id)&&isMap(draft)&&Object.entries(draft).every(([dir,text])=>
        ['en','zh'].includes(dir)&&typeof text==='string'&&text.length<=2000))
  }
  const courseLimit=100
  const validCourseText=c=>isMap(c)&&Number.isInteger(c.source)&&c.source>=0&&c.source<sprintCourses.length&&
    typeof c.prompt==='string'&&c.prompt.length<=600&&typeof c.answer==='string'&&c.answer.length<=900
  function valid(s){
    const cards=s?.courseCards,draft=s?.courseDraft
    if(cards!==undefined&&(!Array.isArray(cards)||cards.length>courseLimit||!cards.every(c=>
      validCourseText(c)&&c.prompt.trim()&&c.answer.trim()&&['new','again','known'].includes(c.level))))return false
    if(draft!==undefined&&(!validCourseText(draft)||!Number.isInteger(draft.index)||
      draft.index< -1||draft.index>=(cards?.length||0)))return false
    if(s?.resumeCourse!==undefined&&(s.resumeCourse!==true||!draft))return false
    const courses=s?.sprintCourses
    if(courses!==undefined&&(!Array.isArray(courses)||new Set(courses).size!==courses.length||
      !courses.every(index=>Number.isInteger(index)&&index>=0&&index<sprintCourses.length)))return false
    if(!Object.values(draftModes).every(mode=>validDrafts(s?.[mode.key])))return false
    if(s?.draftIssues!==undefined&&(!isMap(s.draftIssues)||Object.entries(s.draftIssues).some(
      ([id,issues])=>!pages.some(p=>p.id===id)||!Array.isArray(issues)||new Set(issues).size!==issues.length||
        !issues.every(key=>typeof key==='string'&&Object.hasOwn(issueLabels,key)))))return false
    if(s?.lastOriginal!==undefined&&!pages.some(p=>p.id===s.lastOriginal))return false
    if(s?.guidePage!==undefined&&(!Number.isInteger(s.guidePage)||s.guidePage<1||s.guidePage>guide.pages.length))return false
    if(!s||s.v!==1||!validReviewState(s)||!validConcepts(s)||!validPaperSessions(s)||!['en','zh'].includes(s.mode)||typeof s.night!=='boolean'||
      !Array.isArray(s.checked)||s.checked.length>pages.length||!s.checked.every(id=>pages.some(p=>p.id===id))||
      new Set(s.checked).size!==s.checked.length||!s.marks||Array.isArray(s.marks)||typeof s.marks!=='object')return false
    for(const [id,m] of Object.entries(s.marks)){
      if(!ids.has(id)||!m||![0,1,2].includes(m.grade)||![m.n,m.due,m.run].every(n=>Number.isSafeInteger(n)&&n>=0)||
        m.n<1||(m.directions!==undefined&&(!Array.isArray(m.directions)||m.directions.length>2||m.directions.some(d=>!['zh','en'].includes(d))))||m.run>m.n||m.due>8640000000000000)return false
      if(m.byDir!==undefined&&(id[0]!=='s'||!validTracks(m)))return false
    }
    const r=s.run
    if(r?.pool!==undefined&&(!Array.isArray(r.pool)||!r.pool.length||r.pool.length>all.length||
      new Set(r.pool).size!==r.pool.length||!r.pool.every(id=>ids.has(id))))return false
    if(r?.unit!==undefined&&(!Number.isInteger(r.unit)||r.unit<0||r.unit>=units.length))return false
    return r===null||!!r&&Array.isArray(r.ids)&&r.ids.length>0&&r.ids.length<=10&&new Set(r.ids).size===r.ids.length&&r.ids.every(id=>ids.has(id))&&
      (!r.pool||r.ids.every(id=>r.pool.includes(id)))&&(!r.unit||(r.pool||r.ids).every(id=>byId[id].unit===r.unit))&&
      ['en','zh'].includes(r.dir)&&Number.isInteger(r.i)&&r.i>=0&&r.i<=r.ids.length&&
      Array.isArray(r.grades)&&r.grades.length===r.i&&r.grades.every(n=>[0,1,2].includes(n))&&
      typeof r.draft==='string'&&r.draft.length<=800&&typeof r.revealed==='boolean'
  }
  function setTranslationDraft(s,mode,id,dir,text){
    const drafts=s[draftModes[mode].key]??={}
    const draft=drafts[id]??={}
    if(text)draft[dir]=text
    else delete draft[dir]
    if(!Object.keys(draft).length)delete drafts[id]
  }
  function replayDraft(s,draft){
    const {id,text}=draft
    if(draft.kind==='course'){
      if(!s.courseDraft||s.courseDraft.index!==id||!validCourseText(draft))return false
      s.courseDraft={source:draft.source,prompt:draft.prompt,answer:draft.answer,index:id}
      return true
    }
    if(typeof text!=='string')return false
    if(draft.kind==='paper'){
      const r=s.paper
      if(!r||r.submitted||r.ids[r.i]!==id||itemByNumber[id].options||text.length>6000)return false
      r.answers[id]=text
      return true
    }
    if(draft.kind!=='translation'||!Object.hasOwn(draftModes,draft.mode)||s.lastOriginal!==id||
      !pages.some(p=>p.id===id)||!Object.hasOwn(draftDirections,draft.dir)||text.length>2000)return false
    setTranslationDraft(s,draft.mode,id,draft.dir,text)
    return true
  }

  const bookPal=`<button class="bookPal" type="button" aria-label="陪读小兔，翻一页书">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264 180" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
<defs>
  <radialGradient id="bpCream" cx=".4" cy=".26" r=".76">
    <stop stop-color="#fff"/><stop offset=".7" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1dcc6"/>
  </radialGradient>
  <linearGradient id="bpEar" x2="0" y2="1">
    <stop stop-color="#ee947e"/><stop offset="1" stop-color="#ffd6bc"/>
  </linearGradient>
  <radialGradient id="bpRose"><stop stop-color="#ff8b81" stop-opacity=".85"/><stop offset="1" stop-color="#ffa282" stop-opacity="0"/></radialGradient>
  <linearGradient id="bpEye" x2="0" y2="1">
    <stop stop-color="#37272b"/><stop offset=".58" stop-color="#553c35"/><stop offset="1" stop-color="#a26142"/>
  </linearGradient>
  <linearGradient id="bpPaper">
    <stop stop-color="#fff5d9"/><stop offset=".38" stop-color="#fffef4"/><stop offset=".5" stop-color="#eddcb6"/>
    <stop offset=".6" stop-color="#fffef4"/><stop offset="1" stop-color="#fff4d6"/>
  </linearGradient>
</defs>
<g fill="#f6b64a">
  <path d="M51 44Q52 54 60 55Q52 56 51 66Q50 56 42 55Q50 54 51 44 M208 71Q209 77 214 78Q209 79 208 85Q207 79 202 78Q207 77 208 71"/>
  <circle cx="65" cy="36" r="2.5"/><circle cx="223" cy="58" r="2.5"/>
</g>
<g stroke="#397665" stroke-width="2.4">
  <path d="M209 118Q213 95 233 87" />
  <path d="M215 103Q204 98 208 86Q221 91 215 103" fill="#a9ce80"/>
  <path d="M223 94Q221 79 239 77Q239 92 223 94" fill="#79b694"/>
  <path d="M216 104Q230 92 243 101Q234 115 216 104" fill="#a5ce7a"/>
</g>
<ellipse cx="132" cy="158" rx="112" ry="12" fill="#694927" opacity=".12"/>
<rect x="7" y="132" width="250" height="23" rx="11" fill="#dc9a5b" stroke="#90613e" stroke-width="2.4"/>
<rect x="8" y="133" width="248" height="15" rx="8" fill="#ffd391"/>
<path d="M18 149h30m-25 3h14m180-3h25m-18 3h9" stroke="#bd7a49" stroke-width="1.6"/>
<ellipse cx="132" cy="150" rx="79" ry="10" fill="#ab623c" opacity=".37"/>
<g stroke="#775444" stroke-width="2.7">
  <path d="M76 135Q75 94 132 96Q187 95 188 135" fill="url(#bpCream)"/>
  <g class="bpHead">
    <g class="bpLeft">
      <path fill="url(#bpCream)" d="M96 65C82 54 68 23 80 14C92 4 111 28 117 56"/>
      <path fill="url(#bpEar)" stroke="none" d="M99 60C90 50 81 26 87 23C94 19 106 43 108 55Z"/>
    </g>
    <g class="bpRight">
      <path fill="url(#bpCream)" d="M145 56C146 30 160 4 174 12C189 20 178 50 166 64"/>
      <path fill="url(#bpEar)" stroke="none" d="M153 54C156 38 164 18 170 22C177 26 167 49 162 59Z"/>
    </g>
    <path d="M132 46C160 46 180 59 185 81C201 106 184 128 133 128C81 128 63 107 79 81C84 60 103 46 132 46" stroke="none" fill="url(#bpCream)"/>
    <path d="M112 49Q130 43 149 48M168 56Q181 65 185 81C201 106 184 128 133 128C81 128 63 107 79 81Q82 67 94 57"/>
    <path d="M109 64Q116 59 120 59M155 59l4 2" stroke="#fff" stroke-width="4"/>
    <g transform="translate(90 61) rotate(-18)" stroke-width="1.8">
      <path d="M1-4Q4-18 20-13Q16-1 1-4" fill="#79ad78" stroke="#4e7953"/>
      <path d="M0-6C3-15 13-9 9-3C18 0 13 10 6 7C4 16-7 13-6 6C-15 8-17-4-9-5C-11-14-1-14 0-6Z" fill="#ffcb5a" stroke="#a3622b"/>
      <circle r="4.5" fill="#fff9d9" stroke="#dd8332"/>
    </g>
    <g stroke="none">
      <ellipse cx="93" cy="101" rx="17" ry="11" fill="url(#bpRose)"/>
      <ellipse cx="171" cy="101" rx="17" ry="11" fill="url(#bpRose)"/>
      <path d="M89 102l1-3m5 4 1-3m72 2 1-3m5 4 1-3" stroke="#fff1d9" stroke-width="2"/>
    </g>
    <g class="bpGaze"><g class="bpBlink">
      <g stroke="#51372f" fill="url(#bpEye)" stroke-width="1.6">
        <ellipse cx="108" cy="89" rx="6" ry="7.6"/><ellipse cx="156" cy="89" rx="6" ry="7.6"/>
      </g>
      <g stroke="none" fill="#fff">
        <circle cx="106" cy="86" r="2.3"/><circle cx="154" cy="86" r="2.3"/>
        <circle cx="110.4" cy="92" r="1"/><circle cx="158.4" cy="92" r="1"/>
      </g>
    </g></g>
    <path d="M124 99Q127 104 132 98Q137 104 140 99M132 98v-3" stroke-width="2.4"/>
    <path d="M128 94C126 90 138 90 136 94Q132 100 128 94" fill="#bd7057" stroke="none"/>
  </g>
</g>
<g stroke="#a76136" stroke-width="2.4">
  <path d="M24 113C7 108 10 131 26 128" stroke-width="4"/>
  <path d="M21 109H54L52 130Q51 138 42 138H33Q24 138 23 130Z" fill="#ffba5b"/>
  <ellipse cx="37.5" cy="109" rx="16.5" ry="4.5" fill="#ffedbb"/>
  <ellipse cx="37.5" cy="110" rx="12" ry="2.5" fill="#ac613b" stroke="none"/>
  <path d="M38 130C20 120 35 114 38 121C43 114 55 121 38 130Z" fill="#fff9dc" stroke="none"/>
  <path class="bpSteam" d="M33 99C39 91 25 90 33 81M43 99C47 95 40 93 44 89" stroke="#d5a367" opacity=".7"/>
</g>
<g stroke-width="2.4">
  <path d="M246 126H208a7 7 0 0 0 0 14H246" fill="#fff1c9" stroke="#365e56"/>
  <path d="M225 133h17" stroke="#dcb880"/>
  <path d="M203 113H236a6.5 6.5 0 0 1 0 13H203Z" fill="#ef9266" stroke="#a85937"/>
  <path d="M227 119h8" stroke="#ffdd95"/>
</g>
<g stroke-linejoin="round">
  <path d="M64 124Q99 115 132 132Q165 115 200 124L209 155Q209 159 204 159Q167 155 139 168Q132 172 125 168Q97 155 60 159Q55 159 55 155Z" fill="#33836d" stroke="#285b51" stroke-width="2.8"/>
  <path d="M67 119Q99 112 132 128Q165 112 197 119L204 153Q168 148 132 165Q96 148 60 153Z" fill="#f4cd83" stroke="#98673c" stroke-width="1.8"/>
  <path d="M92 150L91 174L98 169L104 176L106 153Z" fill="#ef8052" stroke="#a35539" stroke-width="1.8"/>
  <path d="M72 112Q105 106 132 123Q159 106 192 112L200 148Q164 143 132 161Q100 143 64 148Z" fill="url(#bpPaper)" stroke="#9c7042" stroke-width="2.2"/>
  <path d="M132 124V159" stroke="#d5b688" stroke-width="2"/>
  <path d="M85 125Q107 125 121 133M84 132Q104 132 120 140M83 139Q94 139 104 142M143 133Q158 125 179 125M144 140Q160 132 180 132M144 147Q157 140 168 140" stroke="#bba67a" stroke-width="2.8"/>
  <path d="M143 133Q158 125 179 125" stroke="#e6a443" stroke-width="3.5"/>
  <path class="bpPage" opacity="0" d="M132 123Q159 106 192 112L200 148Q164 143 132 161Z" fill="#fffcdf" stroke="#bf9969" stroke-width="1.8"/>
</g>
<g fill="url(#bpCream)" stroke="#775444" stroke-width="2.5">
  <path d="M68 115C69 104 88 105 91 118C95 131 64 134 68 115Z"/>
  <path d="M81 129l-1-4m-5 3-1-4" stroke-width="1.7"/>
  <g class="bpPaw">
    <path d="M196 115C195 104 176 105 173 118C169 131 200 134 196 115Z"/>
    <path d="M183 129l1-4m5 3 1-4" stroke-width="1.7"/>
  </g>
</g>
<path class="bpHeart" opacity="0" fill="#fb8d74" stroke="#b55445" stroke-width="2" d="M206 52C177 31 198 23 205 33C212 20 237 29 206 52Z"/>
</svg></button>`
  const root=host.attachShadow({mode:'open'})
  const quiet=()=>motion?.matches??matchMedia('(prefers-reduced-motion: reduce)').matches
  root.innerHTML=`<style>${css}</style><dialog aria-label="英语期末 · 科技文献阅读" ${exit?'':'data-solo'}><header></header><aside role="alert"></aside><section id="pane"></section><div id="notice" role="status"></div><input type="file" accept="application/json,.json" hidden></dialog>`
  const dialog=$('dialog'),pane=$('#pane')
  let s=record(),raw=null,writable=true,warned='',timer,scope='all',view='home',kind='w',filter='all',query='',scroll=0
  let lastTap=null,utter=null,fromList=false,activeUnit=1,guideUnitNumber=0,clockTimer,diagnosticReview
  let originalFrom='home',originalScroll=0
  let unitReturn,conceptReturn
  let fromSprint=false
  let recallFrom=0
  const draftKey=revision=>storageKey+':draft:'+revision
  const snapshotLimit=65536
  let draftRaw=null, draftRevision=null, draftFieldKey=null
  let checkpoint=()=>{},recovery=null
  function warn(t){warned=t;$('aside').textContent=t;setReceipt('')}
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
      const split=loaded?.v===2
      const data=split?loaded.data:loaded
      if(!valid(data)||split&&(typeof loaded.revision!=='string'||!loaded.revision))throw Error()
      s=data
      if(split){
        draftRevision=loaded.revision
        draftRaw=localStorage.getItem(draftKey(draftRevision))
        const pending=JSON.parse(draftRaw)
        if(draftRaw!==null){
          if(!replayDraft(s,pending??{}))throw Error()
          draftFieldKey=draftSlot(pending)
        }
      }
    }
  }catch{endWrite('本机存档不可读，本次仅在当前页面保存')}
  function draftSlot(draft){
    if(draft.kind==='course')return 'course:'+draft.id
    return draft.kind==='paper'?'paper:'+draft.id:[draft.mode,draft.id,draft.dir].join(':')
  }
  function matchesStorage(){
    // Check the primary last so a replacement during the side read is visible.
    return (!draftRevision||localStorage.getItem(draftKey(draftRevision))===draftRaw)&&
      localStorage.getItem(storageKey)===raw
  }
  function writeSnapshot(state,revision=null,field=null,draft){
    const next=JSON.stringify(revision?{v:2,revision,data:state}:state)
    // Compare after serialization, which can take a full frame for large histories.
    if(!matchesStorage()){
      endWrite('另一页的进度已变化，已停止覆盖')
      return false
    }
    localStorage.setItem(storageKey,next)
    raw=next
    const previous=draftRevision
    draftRevision=revision
    draftFieldKey=field
    draftRaw=null
    // Once the primary snapshot commits, its predecessor's draft is unreachable.
    if(previous)try{localStorage.removeItem(draftKey(previous))}catch{}
    checkpoint(draft)
    return true
  }
  function save(draft){
    if(!writable||!safe())return
    if(draft?.kind==='course')s.resumeCourse=true
    else if(!s.courseDraft)delete s.resumeCourse
    try{
      if(!draft||!(raw?.length>=snapshotLimit))return writeSnapshot(s,null,null,draft)
      const field=draftSlot(draft)
      if(!draftRevision||field!==draftFieldKey){
        // Establish the base with this input already included. Any older draft belongs
        // to a different revision and cannot be replayed over this snapshot.
        const revision=globalThis.crypto?.randomUUID?.()
        return writeSnapshot(s,revision,field,draft)
      }
      // Store the complete active text once per input without rewriting other answers.
      const next=JSON.stringify(draft)
      if(!matchesStorage())return endWrite('另一页的进度已变化，已停止覆盖')
      localStorage.setItem(draftKey(draftRevision),next)
      draftRaw=next
      checkpoint(draft)
    }catch{endWrite('浏览器未能保存这次进度')}
  }
  // The browser can lose recent localStorage writes if the entire process dies.
  // Keep a second copy in a strict transaction. Only its completion earns a receipt.
  function openRecovery(){
    return new Promise(resolve=>{
      const request=indexedDB.open('yaji-exam-recovery',1)
      const timeout=setTimeout(()=>finish(null),2000)
      let finished=false,db
      function finish(result){
        clearTimeout(timeout)
        if(!result||finished)db?.close()
        if(finished)return
        finished=true
        resolve(result)
      }
      request.onupgradeneeded=()=>request.result.createObjectStore('copies')
      request.onerror=request.onblocked=()=>finish(null)
      request.onsuccess=()=>{
        db=request.result
        if(finished)return db.close()
        db.onversionchange=()=>db.close()
        try{
          const tx=db.transaction('copies')
          const store=tx.objectStore('copies')
          const base=store.get([storageKey,'base'])
          const edit=store.get([storageKey,'edit'])
          tx.onabort=()=>finish(null)
          tx.oncomplete=()=>finish({db,base:base.result,edit:edit.result})
        }catch{finish(null)}
      }
    })
  }
  function recoverState(base,edit){
    if(typeof base!=='string'||!edit||!Number.isFinite(edit.time))return null
    const saved=JSON.parse(base)
    const split=saved?.v===2
    const data=split?saved.data:saved
    if(!valid(data)||split&&(!saved.revision||typeof saved.revision!=='string'))return null
    if(edit.draft!==null&&(!split||typeof edit.draft!=='string'||!replayDraft(data,JSON.parse(edit.draft)??{})))return null
    return data
  }
  function setReceipt(text,field){
    if(!field)return
    for(const node of root.querySelectorAll('.saveState'))node.textContent=node.dataset.saveFor===field?text:''
  }
  const receiptField=draft=>draft&&(draft.kind==='course'?'courseDraft':draft.kind==='paper'?'paperDraft':'original-'+draft.dir)
  function trackCopies({db,base,edit}){
    let written=base,token=edit?.token,sequence=0,failed=false
    const close=()=>db.close()
    dialog.addEventListener('close',close,{once:true})
    function unavailable(field){
      failed=true
      close()
      if(!writable)return
      $('aside').textContent='恢复副本未更新，请导出进度。'
      setReceipt('副本未更新，请导出进度',field)
    }
    checkpoint=draft=>{
      const field=receiptField(draft)
      if(failed)return unavailable(field)
      const current=++sequence
      const prior=token
      const snapshot=raw
      let tx
      try{
        const last=draft?{kind:draft.kind,id:draft.id,mode:draft.mode,dir:draft.dir}:null
        const next={time:Date.now(),draft:draftRaw,last,token:crypto.randomUUID()}
        token=next.token
        setReceipt('正在保存…',field)
        tx=db.transaction('copies','readwrite',{durability:'strict'})
        if(tx.durability!=='strict')throw Error('Strict storage unavailable')
        const store=tx.objectStore('copies')
        const check=store.get([storageKey,'edit'])
        check.onsuccess=()=>{
          // Never pair a small draft with a base replaced by a different tab.
          if(check.result?.token!==prior)tx.abort()
        }
        tx.oncomplete=()=>{
          if(sequence===current&&writable&&!failed)setReceipt('已保存到本机',field)
        }
        tx.onabort=()=>unavailable(field)
        if(written!==snapshot)store.put(snapshot,[storageKey,'base'])
        store.put(next,[storageKey,'edit'])
        written=snapshot
      }catch{
        if(tx)try{tx.abort()}catch{}
        unavailable(field)
      }
    }
  }
  function recoveryPreview(state,other,last,section){
    const papers=[state.paper,...Object.values(state.paperSessions||{})].filter(Boolean)
    const count=papers.reduce((n,r)=>n+Object.keys(r.answers).length,0)
    const drafts=Object.values(draftModes).flatMap(({key})=>Object.values(state[key]||{}).flatMap(Object.values))
    const summary=count+' 题有记录 · '+drafts.length+' 份译稿'
    const sample=(label,text)=>summary+'<br>'+label+' · '+(text?
      text.length+' 字符<br>'+esc(text.length>60?'…'+text.slice(-60):text):'空白')
    if(last?.kind==='course'||JSON.stringify(state.courseDraft)!==JSON.stringify(other.courseDraft)){
      const card=state.courseDraft
      return card?sample('错题草稿 · '+sprintCourses[card.source],card.prompt+' / '+card.answer):summary+' · 无错题草稿'
    }
    if(last?.kind==='translation'&&Object.hasOwn(draftModes,last.mode)&&Object.hasOwn(draftDirections,last.dir)){
      const page=pages.find(item=>item.id===last.id)
      if(page){
        const {key,title}=draftModes[last.mode]
        return sample(esc(page.page)+' '+title+' · '+draftDirections[last.dir],state[key]?.[page.id]?.[last.dir])
      }
    }
    if(last?.kind==='paper'&&Number.isInteger(last.id)&&itemByNumber[last.id]&&!itemByNumber[last.id].options){
      const run=papers.find(r=>paperSection(r)===section)
      return sample('第 '+last.id+' 题',run?.answers[last.id])
    }
    for(const {key,title} of Object.values(draftModes)){
      for(const page of pages){
        for(const [dir,name] of Object.entries(draftDirections)){
          const text=state[key]?.[page.id]?.[dir]
          if(text!==other[key]?.[page.id]?.[dir])return sample(esc(page.page)+' '+title+' · '+name,text)
        }
      }
    }
    for(const run of papers){
      const peer=[other.paper,...Object.values(other.paperSessions||{})].find(r=>r&&paperSection(r)===paperSection(run))
      for(const id of run.ids){
        if(!itemByNumber[id].options&&run.answers[id]!==peer?.answers[id])return sample('第 '+id+' 题',run.answers[id])
      }
    }
    const cards=state.courseCards||[],peers=other.courseCards||[]
    if(cards.length!==peers.length)return summary+' · '+cards.length+' 道课内错题'
    const changed=cards.find((c,i)=>c.level!==peers[i].level||c.prompt!==peers[i].prompt||c.answer!==peers[i].answer||c.source!==peers[i].source)
    if(changed)return sample('课内错题 · '+sprintCourses[changed.source]+' · '+courseLevels[changed.level],changed.prompt+' / '+changed.answer)
    return summary+' · '+Object.keys(state.marks).length+' 张已练卡片'
  }
  async function startWithRecovery(){
    const copy=globalThis.crypto?.randomUUID?await openRecovery().catch(()=>null):null
    if(!safe()||!dialog.open||host.dataset.closing){copy?.db.close();return}
    if(!copy){
      checkpoint=draft=>setReceipt('请定期导出进度',receiptField(draft))
      return openFromEntry()
    }
    trackCopies(copy)
    if(copy.base!==raw||copy.edit?.draft!==draftRaw){
      try{recovery=recoverState(copy.base,copy.edit)}catch{recovery=null}
    }
    if(!recovery||JSON.stringify(recovery)===JSON.stringify(s)){
      recovery=null
      return openFromEntry()
    }
    view='recovery'
    dialog.toggleAttribute('data-night',s.night)
    $('header').innerHTML='<span class="brand">英语期末</span>'+(exit?btn('exit',ic('close',20),'icon','返回芽记'):'')
    pane.innerHTML=`<article class="recovery"><section class="unitIntro"><h1>发现两份不同的进度</h1>
      <p class="plan">上次保存可能中断。请核对后选择要保留的一份，也可以先分别导出。</p></section>
      <section class="studySection"><h2>本机副本</h2>
      <p>${esc(new Date(copy.edit.time).toLocaleString('zh-CN'))}</p><p>${recoveryPreview(recovery,s,copy.edit.last,paperSection(recovery.paper))}</p>
      <div class="navbar">${writable?btn('useCopy','使用副本','major'):''}${btn('exportCopy','导出副本')}</div></section>
      <section class="studySection"><h2>当前进度</h2>
      <p>${raw===null?'没有读到本机进度':recoveryPreview(s,recovery,copy.edit.last,paperSection(recovery.paper))}</p>
      <div class="navbar">${btn('keepLocal',writable?'使用当前进度':'继续临时练习','soft')}${btn('export','导出当前进度')}</div></section></article>`
  }
  function openFromEntry(){
    if(resume&&s.resumeCourse&&s.courseDraft)return courseForm(s.courseDraft.index)
    if(resume&&s.paper?.ids?.length&&!s.paper.submitted)return paperQuestion()
    if(resume&&s.lessonRun?.i<s.lessonRun?.indices?.length)return conceptQuiz()
    if(resume&&current())return quiz()
    return home()
  }
  function chooseProgress(useCopy){
    if(!recovery||!safe())return
    if(useCopy&&!writable)return toast('请先导出副本，重新打开后再选择')
    if(writable){
      if(!confirm('确定使用'+(useCopy?'本机副本':'当前进度')+'？另一份进度将被替换。'))return
      try{
        const selected=useCopy?recovery:s
        if(!writeSnapshot(selected)){
          $('[data-x="useCopy"]')?.remove()
          const current=$('[data-x="keepLocal"]')
          if(current)current.textContent='继续临时练习'
          return
        }
        s=selected
      }catch{return toast('未能保存，请先导出两份进度')}
    }
    recovery=null
    home()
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
    clearInterval(clockTimer)
    host.dataset.closing='1'
    const done=()=>{dialog.close();host.remove();exit()}
    if(!dialog.animate||quiet())return done()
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
    dialog.toggleAttribute('data-quiet',quiet())
    const timed=(view==='paperItem'||view==='paperSheet')&&timedSection(s.paper)
    $('header').innerHTML=(view==='home'?'':btn('back',ic('back',22),'icon','返回'))+
      (timed?`<span id="paperClock" role="timer" aria-label="${timed.name}建议剩余时间"></span>`:`<span class="brand">${ic('leaf',22)}英语期末</span>`)+
      (fromSprint&&view!=='sprint'?btn('sprint','冲刺路线','sprintReturn'):'')+
      (view==='home'?btn('backup','备份','backupLink','备份期末进度')+btn('library',ic('list',21),'icon','全部目录'):'')+
      btn('theme',ic(s.night?'sun':'moon',21),'icon',s.night?'日间模式':'夜间模式')+
      (exit?btn('exit',ic('close',20),'icon','返回芽记'):'')
    if(timed)updateClock()
  }
  function paint(html,mid=false){
    if(s.resumeCourse&&['paperItem','concept','quiz','original','courseQuiz'].includes(view)){
      delete s.resumeCourse
      save()
    }
    stopAudio()
    clearInterval(clockTimer)
    shell()
    if($('#paperClock'))clockTimer=setInterval(updateClock,1000)
    pane.innerHTML='<article tabindex="-1"'+(mid?' class="mid"':'')+'>'+html+'</article>'
    pane.scrollTop=0
    releaseBookPal?.()
    releaseBookPal=view==='home'?bindBookPal(pane.querySelector('.bookPal')):null
    $('article').focus({preventScroll:true})
  }
  function meter(key,text,a,b){
    return btn('list:'+key,`<span class="row">${text}${ic('next',14)}</span><span class="meterN"><strong>${a}</strong><small>/ ${b}</small></span>${bar(a,b)}`)
  }
  function bottom(){
    return `<div class="row navbar">${btn('export','导出进度')}${btn('import','导入进度')}</div>
    <p class="sm" style="text-align:center">${warned?'临时进度，请及时导出':'期末进度仅在本机保存'} · 与常规词书分开统计</p>`
  }
  // Keep the working section in this panel only. Changing tabs never writes an answer.
  const deskTabs=['备考','题型','单元','词句']
  let deskIndex=0,deskReturn
  function deskNav(){
    return `<nav class="deskTabs" role="tablist" aria-label="复习方式" style="--at:${deskIndex}">
      ${deskTabs.map((name,i)=>`<button type="button" role="tab" id="tab${i}" data-x="desk:${i}" aria-selected="${deskIndex===i}" tabindex="${deskIndex===i?0:-1}" aria-controls="shelf${i}">${name}</button>`).join('')}
    </nav>`
  }
  const shelf=i=>`<div class="shelf" id="shelf${i}" role="tabpanel" aria-labelledby="tab${i}"${i===deskIndex?'':' hidden'}>`
  function showShelf(i){
    if(view!=='home'||!deskTabs[i])return
    const nav=$('.deskTabs'),from=deskIndex
    const top=nav.getBoundingClientRect().top-pane.getBoundingClientRect().top
    const tab=$('#tab'+i)
    if(from!==i){
      const old=$('#tab'+from)
      old.setAttribute('aria-selected','false')
      old.tabIndex=-1
      tab.tabIndex=0
      tab.setAttribute('aria-selected','true')
      const next=$('#shelf'+i)
      next.style.setProperty('--shift',i>from?'10px':'-10px')
      next.hidden=false
      $('#shelf'+from).hidden=true
      nav.style.setProperty('--at',i)
      deskIndex=i
    }
    tab.focus({preventScroll:true})
    // Keep the chosen section within reach on short screens and at high text zoom.
    if(top>pane.clientHeight*.42||top<0)pane.scrollTop+=top-8
  }
  function practiceShelf(){
    const rows=keys=>keys.map(k=>{
      const section=paperSections.find(x=>x.key===k)
      const {ids,name,minutes,extra}=section,run=paperSession(k)
      const task=itemByNumber[ids[0]],multiple=!!task.options
      const count=run?.ids.filter(id=>answeredPaper(run,id)).length||0
      const status=run?.submitted?'查看结果':run?
        (run.original?'继续订正':multiple?'已答 <span>'+count+' / '+run.ids.length+'</span>':count?'继续草稿':'继续作答'):
        minutes?'开始计时 <span>'+minutes+' 分钟</span>':multiple?ids.length+' 题':isSummary(task)?'80–100 词':'段落翻译'
      const label=extra?'加练':k==='diagnostic'?'诊断':'模拟卷 A'
      return btn('direct:'+k,`<span><small>${label}</small><b>${esc(name)}</b></span><span><span class="taskStatus">${status}</span> ${ic(run?.submitted?'ok':'next',16)}</span>`,'directTask')
    }).join('')
    const group=(label,keys)=>`<section class="taskGroup"><h2>${label}</h2><div>${rows(keys)}</div></section>`
    return `<p class="deskHint">分项和整卷分开保存。模拟卷 A 的题目与整卷相同。</p>
      ${group('课外阅读',['201','206','214'])}
      ${group('段落翻译',['211','212','41','42'])}
      ${group('英文总结',['213','43'])}
      ${group('单选与辨析',['diagnostic','1'])}
      ${group('模拟卷阅读',['21','26','31','36'])}`
  }
  function directPractice(key){
    if(view!=='home'||deskIndex!==1)return
    const link=$('.directTask[data-x="direct:'+key+'"]')
    if(!link)return
    deskReturn={key:'direct:'+key,top:link.getBoundingClientRect().top}
    return startPaper(key)
  }

  function home(){
    const returning=unitReturn||deskReturn
    unitReturn=deskReturn=undefined
    conceptReturn=undefined
    view='home'
    fromSprint=false
    recallFrom=0
    diagnosticReview=undefined
    const waiting=due(),weak=trouble(),write=words.filter(isWriting),read=words.filter(x=>!isWriting(x))
    const c=current(),rest=remaining(compact)
    const action=c?'resume':waiting.length?'due':rest.length?'core':remaining(write).length?'write':remaining(read).length?'read':'translate'
    const label=c?'续练词卡 · '+(s.run.i+1)+' / '+s.run.ids.length:waiting.length?'复习到期卡片':rest.length?'核心默写':'继续复习'
    const progress=sprintProgress()
    const steps=progress.done.filter(Boolean).length
    const sprintDone=steps===progress.done.length&&!progress.wrong
    const lesson=s.lessonRun
    const active=lesson&&lesson.i<lesson.indices.length
    const mistakes=conceptMistakes(),recheck=conceptRecheck()
    const {primary,more}=paperResumeLinks()
    const diagnostic=paperSession('diagnostic')
    const diagnosticLink=diagnostic?.submitted?'查看单选诊断成绩':'单选诊断'
    const flagged=pages.filter(x=>s.draftIssues?.[x.id]?.length).length
    let practice='quickConcept',prompt='5 分钟辨析',hint='从 5 道辨析题热身，答完就看解析。'
    if(active){
      practice='conceptResume'
      prompt='继续'+conceptName(lesson)+' · 第 '+(lesson.i+1)+' 题'
      hint=lesson.choices.length>lesson.i?'已答过这题，接着看解析。':'已答 '+lesson.i+' / '+lesson.indices.length+' 题'
    }else if(mistakes.length){
      practice='mistakes'
      prompt='重做错题 · '+mistakes.length+' 题'
      const first=mistakes[0].unit
      hint='从 U'+first+' '+units[first]+' 开始，答对后再复测。'
    }else if(recheck.length){
      practice='recheck'
      prompt='订正后复测 · '+recheck.length+' 题'
      hint='再答对一次，这道题就移出复测。'
    }else if(progress.done[1]){
      prompt='再练 5 分钟辨析'
      hint='五道核心题已练过，可以再做一次。'
    }
    const suggested=btn(practice,prompt+ic('arrow'),primary?'soft':'major')
    const route=sprintDone?'回看考前冲刺':steps?'考前冲刺 · '+steps+'/5':'考前 30 分钟'
    paint(`<div class="studyHero studyDesk${primary?' resuming':''}">
      <div><p class="eyebrow">科技文献阅读 · U1–20</p><h1>期末复习</h1>
      ${primary?'':'<p class="plan">'+esc(hint)+'</p>'}
      <div class="heroActions">${primary||suggested}</div></div><figure>${bookPal}</figure>
    </div>
    ${more}
    <div class="resumeActions">${primary?suggested:''}${btn('sprint',ic('leaf',17)+route,'soft')}${btn(action,ic('write',17)+label,'soft')}</div>
    ${deskNav()}
    ${shelf(0)}
    <div class="examRoutes">
      ${pick('recall','book','考前速记','20 问')}
      ${pick('scope','list','考试范围','120 分钟')}
      ${pick('paper','write','模拟卷 A','阅读 · 总结')}
      ${pick('guide','book','逐页导读',s.guidePage?'上次 P'+s.guidePage:'纸书 P1–128')}
    </div>
    <div class="deskList">
    ${pick('course','retry','课内错题本',s.courseDraft?'继续编辑草稿':s.courseCards?.length?
      coursePending().length+' 题待练 · '+s.courseCards.length+' 题已收录':'逐题记录或批量粘贴，遮住答案回想')}
    ${!diagnostic||diagnostic.submitted?pick('paperStart:diagnostic','write',diagnosticLink,'U1–20 · 20 道英文自拟题'):''}
    ${pick('extra','book','专项练习','课外阅读 E、F、G · 段落互译 · 英文总结')}
    ${pick('list:l','book','教材原段翻译',s.checked.length+' / '+pages.length+' 处已核对')}
    ${flagged?pick('flaggedDrafts','retry','重译易错段',flagged+' 处已标记错因'):''}
    </div>
    </div>
    ${shelf(1)}${practiceShelf()}</div>
    ${shelf(2)}
    <section class="studySection"><div class="row"><h2>先过核心名称</h2><small>${seen(compact)} / 19 已练</small></div>
      <div class="coreSets">
        ${pick('coreTypes','write','十类文献','期刊、专著等')}
        ${pick('coreParts','write','九个论文章节','摘要、引言等')}
      </div>
    </section>
    <section class="studySection"><div class="row"><h2>按单元复习</h2><small>辨析已练 ${Object.keys(s.concepts||{}).length} / ${concepts.length}</small></div>
      <div class="row unitTools">
        ${btn('advanced','英文进阶 · 20 题','soft')}
        ${mistakes.length&&practice!=='mistakes'?btn('mistakes','重做错题 · '+mistakes.length,'soft'):''}
        ${recheck.length&&practice!=='recheck'?btn('recheck','订正后复测 · '+recheck.length,'soft'):''}
      </div>
      <div class="unitGrid">${units.slice(1).map((title,i)=>{
        const n=i+1,pool=words.filter(x=>x.unit===n),checks=lessons.find(x=>x.unit===n)?.questions||[]
        const completed=checks.filter((q,j)=>s.concepts?.['u'+n+'q'+j]).length
        const wrong=checks.filter((q,j)=>{const mark=s.concepts?.['u'+n+'q'+j];return mark&&mark.choice!==q.correct}).length
        return btn('unit:'+n,'<span class="unitNumber">U'+n+'</span><span><b>'+title+'</b><small>'+seen(pool)+' / '+pool.length+' 词卡已练'+(completed?' · 辨析 '+completed+'/'+checks.length:'')+'</small>'+(wrong?'<small class="flag">'+wrong+' 道辨析待巩固</small>':'')+'</span>'+ic('next',15),'unitLink')
      }).join('')}</div>
    </section>
    </div>
    ${shelf(3)}
    <section class="studySection"><h2>词卡与翻译</h2>
      <div class="part">
      <div>${pick('write','write','中文默写英文',seen(write)+' / '+write.length+' 张已练')}
      ${pick('read','book','看英文，说词义',seen(read)+' / '+read.length+' 张已练')}
      ${pick('weak','retry','复习薄弱项',weak.length+' 张待巩固')}</div>
      <div>${pick('translate','flip','双向翻译',lines.filter(x=>markFor(x,'en')).length+' 组英译中 · '+lines.filter(x=>markFor(x,'zh')).length+' 组中译英')}
      ${pick('library','list','全部词句目录','按单元、掌握情况或关键词查找')}</div>
    </div></section>
    </div>
    <details class="sources"><summary>材料来源与复习范围</summary>
      <p>词卡和教材定位来自你的《英语科技文献阅读》复习材料。80 组翻译练句和单元辨析供自测使用。教材原段请按页码回到书中核对。</p>
      <p>模拟卷 A 和解析为自拟材料，逐页导读按纸书页脚定位。教材原文和课内原题请回原材料核对。</p>
    </details>${bottom()}`)
    if(returning){
      $('article').classList.add('noEntry')
      const link=$('.shelf:not([hidden]) [data-x="'+returning.key+'"]')
      if(link){
        pane.scrollTop+=link.getBoundingClientRect().top-returning.top
        link.focus({preventScroll:true})
        link.classList.add('returned')
      }
    }
  }
  function recallPage(unit=0){
    view='recall'
    recallFrom=0
    const group=(begin,end,title)=>`<section class="studySection" id="recall${begin}">
      <h2 tabindex="-1">${title}</h2>
      ${recall.slice(begin-1,end).map(([prompt,key,why],offset)=>{
        const n=begin+offset
        return `<details class="recallCard" id="cue${n}" ${n===unit?'open':''}>
          <summary><small>U${n} · ${units[n]}</small>${esc(prompt)}</summary>
          <div class="recallAnswer"><b>${esc(key)}</b><p>${esc(why)}</p>
            ${btn('recallUnit:'+n,'去 U'+n+' 练辨析'+ic('arrow'),'soft')}</div>
        </details>`
      }).join('')}</section>`
    paint(`<p class="eyebrow">U1–20 · 自拟问答</p><h1>考前速记</h1>
      <p class="plan">先试着口答，再点题目核对。展开答案不计入做题进度。</p>
      <footer>${btn('recallJump:12','论文章节','soft')}${btn('recallJump:1','文献分类','soft')}</footer>
      ${group(12,20,'论文章节 · U12–20')}${group(1,11,'文献分类 · U1–11')}
      <footer>${btn('home','回复习首页','soft')}${btn('advanced','英文进阶 · 20 题','major')}</footer>`,true)
    if(unit){
      const cue=$('#cue'+unit)
      cue.scrollIntoView({block:'start'})
      cue.querySelector('summary').focus({preventScroll:true})
    }
  }
  function unitPage(number){
    if(!Number.isInteger(number)||number<1||number>=units.length)return
    view='unit';activeUnit=number
    const lesson=lessons.find(x=>x.unit===number)
    const pool=words.filter(x=>x.unit===number),writing=pool.filter(isWriting)
    const translated=lines.filter(x=>x.unit===number),references=pages.filter(x=>x.unit===number)
    const wrong=lesson?.questions.filter((q,i)=>{const mark=s.concepts?.['u'+number+'q'+i];return mark&&mark.choice!==q.correct}).length||0
    const active=s.lessonRun?.unit===number&&s.lessonRun.i<s.lessonRun.indices.length
    paint(`<section class="unitIntro">
      ${conceptReturn?.unit===number?btn('back',ic('back',16)+'回本组结果','soft reviewBack'):''}
      <p class="eyebrow">Unit ${number} · 自拟复习提要</p><h1>${units[number]}</h1>
      ${lesson?'<p class="unitFocus">'+lessonText(lesson.focus)+'</p><div class="contrast"><h2>容易混淆的地方</h2><p>'+lessonText(lesson.contrast)+'</p></div>':''}
      <div class="row unitTools">${lesson?.questions.length?btn(active?'conceptResume':'concept:'+number,active?'继续本单元辨析':'做 '+lesson.questions.length+' 道辨析题'+ic('arrow'),'major'):''}
      ${wrong?btn('conceptRetry:'+number,'重做 '+wrong+' 道错题','soft'):''}
      ${diagnosticReview?.unit===number?btn('back','回诊断解析','soft'):''}</div>
    </section>
    <section class="studySection"><div class="row"><h2>本单元词汇</h2><small>${writing.length} 个会写 · ${pool.length-writing.length} 个能认</small></div>
      <div class="row unitTools">${writing.length?btn('unitWrite:'+number,'默写本单元','major'):''}${pool.length>writing.length?btn('unitRead:'+number,'练习认词','soft'):''}</div>
      <div class="wordNotes">${pool.map(x=>'<details><summary><span lang="en">'+esc(x.en)+'</span><small>'+x.level+'</small></summary><p>'+esc(x.zh)+'</p><p class="plan">'+esc(x.note)+'</p></details>').join('')}</div>
    </section>
    <section class="studySection"><div class="row"><h2>翻译与原段</h2><small>${translated.length} 组双向练句</small></div>
      <div class="row unitTools">${btn('unitTranslate:'+number,'英译中','soft')}${btn('unitTranslateBack:'+number,'中译英','soft')}${btn('guideUnit:'+number,'逐页导读','soft')}</div>
      <p class="plan">以下按纸书印刷页码定位。读原段、自己翻译，再核对。</p>
      ${references.map(x=>'<div class="pageReference"><div><b>'+esc(x.page)+' · '+esc(x.where)+'</b><p class="plan">'+esc(x.task)+'</p>'+draftButton(x)+'</div>'+btn('checkPage:'+x.id,s.checked.includes(x.id)?'已核对':'标记核对',s.checked.includes(x.id)?'soft':'')+'</div>').join('')}
    </section>`,true)
  }
  function conceptName(r){
    if(r.unit)return ' U'+r.unit+' 辨析'
    if(r.kind==='advanced')return '英文进阶'
    if(r.kind==='sprint')return '冲刺辨析'
    return r.recheck?'订正后复测':'跨单元错题'
  }
  function conceptRecheck(){
    return concepts.filter(({key,question})=>{
      const {misses,streak}=conceptHistory(s.concepts?.[key],question.correct)
      return misses>0&&streak===1
    })
  }
  function conceptMistakes(){
    return concepts.filter(({key,question})=>{
      const mark=s.concepts?.[key]
      return mark&&mark.choice!==question.correct
    })
  }
  function startConcept(unit,kind='unit'){
    const active=s.lessonRun
    if(active&&active.i<active.indices.length){
      if(!unit&&!active.unit&&(active.recheck?'recheck':active.kind)===kind)return conceptQuiz()
      if(!confirm(conceptName(active)+'还没做完。开始新的一组？已作答记录会保留。'))return
    }
    let pool=concepts
    if(kind==='mistakes')pool=conceptMistakes()
    if(kind==='recheck')pool=conceptRecheck()
    if(unit)pool=pool.filter(item=>item.unit===unit)
    if(kind==='advanced')pool=pool.filter(item=>item.advanced)
    if(kind==='sprint')pool=sprintConcepts.map(key=>conceptBank.get(key))
    if(!pool.length)return toast('暂时没有需要重做的题')
    const indices=pool.map(item=>unit?item.index:item.key)
    const recheck=kind==='recheck'
    s.lessonRun={unit,kind:recheck?'mistakes':kind,recheck,indices,i:0,choices:[]}
    save();conceptQuiz()
  }
  function openConceptUnit(unit,link){
    // Keep the live result, including the native details elements and focus target.
    const article=$('article')
    article.querySelector('[data-x^="conceptUnit:"].returned')?.classList.remove('returned')
    conceptReturn={unit,link,run:s.lessonRun,article,top:pane.scrollTop}
    unitPage(unit)
  }
  function returnToConcept(){
    const {run,article,link,top}=conceptReturn
    conceptReturn=undefined
    view='concept'
    activeUnit=run.unit
    shell()
    article.classList.add('noEntry')
    pane.replaceChildren(article)
    pane.scrollTop=top
    link.focus({preventScroll:true})
    link.classList.add('returned')
    const {top:linkTop,bottom:linkBottom}=link.getBoundingClientRect()
    const bounds=pane.getBoundingClientRect()
    if(linkBottom<=bounds.top||linkTop>=bounds.bottom)
      link.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  function conceptReview(item,index,run){
    const {unit,question:q}=item
    const choice=run.choices[index]
    const correct=choice===q.correct
    const status=correct?'答对':'待订正'
    const answer=idx=>letter(idx)+' · '+esc(q.options[idx])
    return `<details class="${correct?'':'missed'}" ${run.indices.length===1?'open':''}>
      <summary><span>${index+1}. U${unit} · ${units[unit]}</span><small>${status}</small>${ic('next',16)}</summary>
      <div class="reason">
        ${correct?'':'<p class="comparison">你选 '+letter(choice)+' · <strong>正确 '+letter(q.correct)+'</strong></p>'}
        <p><strong>${correct?'你选对了':'正确答案'} ${answer(q.correct)}</strong></p>
        ${correct?'':'<p class="missedAnswer">你的答案 '+answer(choice)+'</p>'}
        <p class="hint">${lessonText(q.why)}</p>
        ${correct?'':'<div class="reviewTools">'+
          btn('conceptUnit:'+unit,ic('book',17)+'看 U'+unit+' · '+units[unit]+'要点','soft unitPoint')+
          btn('conceptRetryGroup','重做本组错题')+'</div>'}
        <p class="plan">${lessonText(q.prompt)}</p>
      </div></details>`
  }
  function conceptQuiz(focusExplanation=false){
    const r=s.lessonRun
    if(!r)return home()
    conceptReturn=undefined
    view='concept';activeUnit=r.unit
    const item=conceptAt(r,r.i)
    if(!item){
      const items=r.indices.map((_,i)=>conceptAt(r,i))
      const wrong=items.filter((item,i)=>item.question.correct!==r.choices[i])
      const score=items.length-wrong.length
      const revisit=[...new Set(wrong.map(item=>item.unit))]
      const toCheck=conceptRecheck().length
      const repeat=wrong.filter(({key,question})=>s.concepts[key].misses>1).length
      const recheckFirst=!wrong.length&&toCheck&&r.kind==='mistakes'
      const recheck=toCheck?btn('recheck','订正后复测 · '+toCheck,recheckFirst?'major':'soft'):''
      const nextStyle=recheckFirst?'soft':'major'
      const next=fromSprint?btn('sprintOpen:reading','接着练阅读 F',nextStyle):
        (r.kind==='sprint'||r.unit===0&&r.kind==='mistakes')?btn('paperStart:206','接着练阅读 F',nextStyle):
        r.unit&&words.some(x=>x.unit===r.unit&&isWriting(x))?btn('unitWrite:'+r.unit,'练本单元默写',nextStyle):btn('paper','练模拟卷',nextStyle)
      const practice=wrong.length?btn('conceptRetryGroup','重做本组错题','major'):next
      const back=r.unit?btn('unit:'+r.unit,'回本单元','soft'):btn('home','回复习首页','soft')
      paint(`<div class="practice conceptResult">
        <p class="eyebrow">${ic(wrong.length?'retry':'ok')}${conceptName(r)}</p>
        <h1>本组 ${score} / ${items.length} 答对</h1>${bar(score,items.length)}
        ${repeat?'<p class="plan">'+repeat+' 题反复答错，可以展开下方解析对照。</p>':''}
        ${r.recheck&&score?'<p class="plan">'+score+' 题已连续答对两次，移出复测。</p>':''}
        ${toCheck?'<p class="plan">共 '+toCheck+' 题已订正。再答对一次就能移出复测。</p>':''}
        <footer>${recheckFirst?recheck+practice:practice+recheck}${back}</footer></div>
        <section class="conceptReview"><h2>回看判断依据</h2>
          ${items.map((item,i)=>conceptReview(item,i,r)).join('')}
        </section>
        ${revisit.length?'<p class="plan">回看错题对应的单元要点</p>'+revisit.map(unit=>btn('conceptUnit:'+unit,'U'+unit+' · '+units[unit])).join(''):''}`,true)
      return
    }
    const q=item.question
    const answered=r.choices.length>r.i,choice=r.choices[r.i]
    const status=answered?conceptStatus(s.concepts?.[item.key],q.correct):''
    const html=`<div class="quizTop"><div class="row"><b>U${item.unit} · 自拟辨析练习</b><small>${r.i+1} / ${r.indices.length}</small></div>${bar(r.i+Number(answered),r.indices.length)}</div>
      <div class="practice conceptPractice"><h2>${lessonText(q.prompt)}</h2><div class="conceptOptions">${q.options.map((option,i)=>
        '<button data-x="conceptAnswer:'+i+'" '+(answered?'disabled':'')+' class="conceptOption '+(answered&&i===q.correct?'correct':answered&&i===choice?'incorrect':'')+'"><span>'+String.fromCharCode(65+i)+'</span><span>'+esc(option)+(answered&&i===q.correct?'<small>正确选项</small>':answered&&i===choice?'<small>你的选择</small>':'')+'</span></button>').join('')}</div>
      ${answered?'<div class="conceptExplanation" tabindex="-1" aria-label="答题解析"><h3>'+(status||(choice===q.correct?'判断正确':'再看判断依据'))+
        (choice===q.correct?'':' <small>你选 '+String.fromCharCode(65+choice)+'，正确 '+String.fromCharCode(65+q.correct)+'</small>')+
        '</h3><p>'+lessonText(q.why)+'</p><footer>'+btn('conceptNext',r.i+1===r.indices.length?'查看本组结果':'下一题'+ic('arrow'),'major')+'</footer></div>':''}
      </div><div class="navbar">${r.unit?btn('unit:'+r.unit,'返回单元'):btn('home','回复习首页')}</div>`
    if(focusExplanation&&$('.conceptPractice')){
      const template=document.createElement('template')
      template.innerHTML=html
      const options=root.querySelectorAll('.conceptPractice .conceptOption')
      for(const [index,answer] of template.content.querySelectorAll('.conceptOption').entries()){
        options[index].disabled=true
        options[index].className=answer.className
        options[index].innerHTML=answer.innerHTML
      }
      $('.conceptPractice').append(template.content.querySelector('.conceptExplanation'))
      $('.quizTop .track i').style.width=(r.i+1)*100/r.indices.length+'%'
    }else paint(html,true)
    if(answered){
      const feedback=$('.conceptExplanation')
      if(focusExplanation)feedback.focus({preventScroll:true})
      feedback.scrollIntoView({
        block:feedback.offsetHeight>pane.clientHeight-20?'start':'nearest',
        behavior:focusExplanation&&!quiet()?'smooth':'instant'
      })
    }
  }
  function answerConcept(choice){
    const r=s.lessonRun,item=r&&conceptAt(r,r.i),q=item?.question
    if(view!=='concept'||!q||r.choices.length>r.i||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return
    const key=item.key,old=s.concepts?.[key]
    s.concepts??={}
    const {misses,streak}=conceptHistory(old,q.correct)
    const n=Math.min(Number.MAX_SAFE_INTEGER,(old?.n||0)+1)
    s.concepts[key]={
      firstChoice:old?.firstChoice??choice,choice,n,
      misses:Math.min(n,misses+Number(choice!==q.correct)),
      streak:choice===q.correct?Math.min(2,streak+1):0
    }
    r.choices.push(choice)
    save();conceptQuiz(true)
  }
  function scopePage(){
    view='scope'
    paint(`<section class="unitIntro"><p class="eyebrow">建议练习时间 · 120 分钟</p>
      <h1>考什么，先练什么</h1>
      <p class="unitFocus">20 道单选和 4 篇课外科技阅读合计 60 分。另有中译英、英译中各一段和一篇英文总结。</p>
      <div class="contrast"><h2>先找出做过的课内题</h2><p>优先重做雨课堂和两次线上测试。这里收录的是自拟练习，原题请回课程平台查看。复习范围到 U20，排除 U21–26 和网课知识。</p></div>
    </section>
    <section class="studySection"><h2>单选 · 从分类到论文结构</h2>
      <p>U1–11 对照名称、定义、特点和分类。看到一次性成书、定期分卷或会议论文集，能说出区别吗？</p>
      <footer>${btn('unit:1','总论辨析','soft')}${btn('coreTypes','默写十类文献','major')}</footer>
      <p class="unitFocus">U12–20 记每部分的作用、要素与步骤。摘要按背景、问题、方法、结果、结论展开。引言先确立领域，再回顾前人、指出空白、说明本文如何回应。</p>
      <footer>${btn('unit:13','摘要五要素','soft')}${btn('unit:14','引言四步','soft')}</footer>
    </section>
    <section class="studySection"><h2>阅读 · 带着末题找证据</h2>
      <p>建议先看末题是否指定总结哪一篇。读每段时找到研究问题、做法、证据和局限，圈出表示推测和条件的词。总结用自己的话写，字数和篇目看卷面。</p>
      <footer>${btn('paper','练阅读和总结','major')}</footer>
    </section>
    <section class="studySection"><h2>翻译 · 回到教材原段</h2>
      <p>两段都取自课本，老师没有圈段。建议先查 28 处，再过 18 处。按纸书页脚找原文，遮住参考资料译完一段，检查主语、修饰关系、时态和语气。</p>
      <footer>${btn('list:l','46 处纸书定位','major')}${btn('translate','自拟练句','soft')}</footer>
    </section>`,true)
  }

  const letter=i=>String.fromCharCode(65+i)
  const paperLabel=q=>q.title||(q.passage?'阅读 '+q.passage:'单选')
  const resumeText=run=>run.ids[0]>=201?'加练 · '+paperLabel(itemByNumber[run.ids[run.i]]):'续练第 '+run.ids[run.i]+' 题'
  const wordCount=text=>(text.match(/[A-Za-z0-9]+(?:['’.-][A-Za-z0-9]+)*/g)||[]).length
  const isSummary=q=>q.title==='英文总结'
  function summaryLength(count){
    if(count<80)return '还差 '+(80-count)+' 词'
    if(count>100)return '超出 '+(count-100)+' 词'
    return '篇幅达标'
  }
  const answeredPaper=(r,id)=>!!r.answers[id]?.trim()
  const paperSession=key=>paperSection(s.paper)===key?s.paper:s.paperSessions?.[key]
  const paperNumber=(r,id)=>id<201?id:(r.original||r).ids.indexOf(id)+1
  const emptySummary=run=>!!run?.submitted&&!answeredPaper(run,213)
  function paperResumeLinks(){
    const active=paperSection(s.paper)
    const sections=[...paperSections,{key:'legacy',name:'旧答卷'}]
    const unfinished=sections.map(section=>({section,run:paperSession(section.key)}))
      .filter(({run})=>run&&!run.submitted)
      .sort((a,b)=>{
        const priority=({section})=>section.key==='all'?0:section.key===active?1:2
        return priority(a)-priority(b)||b.run.started-a.run.started
      })
    const summary=paperSession('213')
    const grades=Object.keys(summary?.selfGrades||{}).length
    const total=itemByNumber[213].rubric.length
    const followUp=summary?.submitted&&(emptySummary(summary)||grades<total)?
      btn('summaryFollowUp',emptySummary(summary)?'补写总结 · 阅读 F':'总结自评 · '+grades+' / '+total,
        unfinished.length?'soft':'major'):''
    if(!unfinished.length)return {primary:followUp,more:''}
    const [first,...others]=unfinished
    const row=({section,run})=>{
      const {key,name,extra}=section
      const id=run.ids[run.i],number=paperNumber(run,id)
      const action='paperStart:'+key
      const position='第 '+number+' 题'
      const title=key==='all'?'<span><b>继续整卷'+(run.original?'订正':'')+'</b> <small>'+position+'</small></span>':
        key==='diagnostic'?'继续单选诊断'+(run.original?'订正':'')+' · '+position:
        '续答'+(extra?'加练':key==='legacy'?'':'模拟卷')+' · '+name+(run.original?' 订正':'')
      const status=itemByNumber[id].options?position+' · 已答 '+run.ids.filter(id=>answeredPaper(run,id)).length+' / '+run.ids.length:
        answeredPaper(run,id)?'已有草稿':'待作答'
      return {action,title,status,icon:itemByNumber[id].options?'book':'write'}
    }
    const {action,title}=row(first)
    const primary=btn(action,title+ic('arrow'),first.section.key==='all'?'major paperResumeWhole':'major')+followUp
    const more=others.length?
      `<details class="paperResumes"><summary>其他未交答卷 · ${others.length} 份</summary>
      ${others.map(row).map(({action,icon,title,status})=>pick(action,icon,title,status)).join('')}</details>`:''
    return {primary,more}
  }
  function sprintProgress(){
    const course=(s.sprintCourses||[]).length
    const marks=sprintConcepts.map(key=>s.concepts?.[key])
    const answered=marks.filter(Boolean).length
    const wrong=marks.filter((mark,i)=>mark&&mark.choice!==conceptBank.get(sprintConcepts[i]).question.correct).length
    const reading=paperSession('206'),first=reading?.original||reading
    // Each retry contains every wrong or blank choice. An originally blank
    // question drops out of later retries only after a correct submission.
    const missing=first?first.ids.filter(id=>reading.ids.includes(id)&&
      !answeredPaper(reading,id)&&!answeredPaper(first,id)):[]
    const read=reading?first.ids.length-missing.length:0
    const summary=paperSession('213')
    const grades=emptySummary(summary)?0:Object.keys(summary?.selfGrades||{}).length
    const translations=sprintTranslations.map(({page,dir,practice})=>{
      const sample=paperSession(String(practice))
      return !!(s.checked.includes(page)&&s.originalDrafts?.[page]?.[dir]?.trim()||
        sample?.submitted&&answeredPaper(sample,practice))
    })
    const done=[course===sprintCourses.length,answered===sprintConcepts.length,read===5&&!!reading?.submitted,
      !!summary?.submitted&&answeredPaper(summary,213)&&grades===itemByNumber[213].rubric.length,translations.every(Boolean)]
    return {course,answered,wrong,read,missing,reading,summary,grades,translations,done}
  }
  function sprintPage(){
    conceptReturn=undefined
    view='sprint'
    fromSprint=true
    const p=sprintProgress()
    const done=p.done.filter(Boolean).length
    const step=(index,title,mins,status,note,controls)=>`<li><div class="row"><h2>${title}</h2>
      <small class="status">${p.done[index]?'已完成':mins+' 分钟'} · ${status}</small></div>
      <p class="plan">${note}</p>${controls}</li>`
    const opened=p.reading?.submitted?'看成绩与原文证据':p.reading?'继续阅读 F':'做阅读 F · 5 题'
    const misses=p.reading?.submitted?paperMisses(p.reading):[]
    const retryReading=misses.length>0
    const wrong=misses.filter(id=>answeredPaper(p.reading,id))
    const skipped=misses.filter(id=>!answeredPaper(p.reading,id))
    const numbers=ids=>ids.map(id=>paperNumber(p.reading,id)).join('、')
    const feedback=[wrong.length?'第 '+numbers(wrong)+' 题答错':'',skipped.length?'第 '+numbers(skipped)+' 题漏答':''].filter(Boolean).join('，')
    const blank=emptySummary(p.summary)
    const summaryLabel=blank?'补写总结':p.summary?.submitted?'看范文与自评':p.summary?'续写总结':'写 F 篇总结'
    const summaryStatus=blank?'交卷时留空':p.grades+' / 5 已自评'
    const resume=s.lessonRun?.kind==='sprint'&&s.lessonRun.i<s.lessonRun.indices.length
    const conceptLabel=resume?'继续第 '+(s.lessonRun.i+1)+' 题':p.done[1]?'再练五道辨析':'开始辨析'
    paint(`<div class="sprintHeading"><div><p class="eyebrow">科技文献阅读 · U1–20</p><h1>考前 30 分钟</h1>
      <p class="plan">${done} / 5 项已完成 · 参考用时</p>${bar(done,5)}</div><figure>${art}</figure></div>
      <ol class="sprintSteps">
      ${step(0,'翻一遍课内错题',4,p.course+' / 3 已回顾','打开课程平台，优先重做以前错过或蒙对的题。',
        '<div class="courseChecks">'+sprintCourses.map((title,i)=>`<label><input type="checkbox" data-course="${i}"
          ${s.sprintCourses?.includes(i)?'checked':''}>${title}</label>`).join('')+'</div><footer>'+
          (coursePending().length?btn('courseStart','练待记的 '+coursePending().length+' 题','major'):'')+
          btn('course',s.courseDraft?'继续编辑错题':s.courseCards?.length?'打开课内错题本':'记下错题，遮答再练','soft')+'</footer>')}
      ${step(1,'做五道核心辨析',5,p.answered+' / 5 已答'+(p.wrong?' · '+p.wrong+' 题待订正':''),
        '过一遍文献分层、摘要、引言、方法和讨论。答完看错题对应的单元。',
        '<footer>'+btn('sprintOpen:concept',conceptLabel,'major')+'</footer>')}
      ${step(2,'读 F 篇并找证据',8,p.read+' / 5 已答'+(retryReading?' · '+misses.length+' 题待订正':''),retryReading?feedback+'。重做错漏会保留首卷。':'每段记下研究问题、做法、结果或局限。交卷后把错误选项和原文证据对照。',
        '<footer>'+(retryReading?btn('sprintOpen:retryReading','重做错漏','major'):'')+btn('sprintOpen:reading',opened,'soft')+'</footer>')}
      ${step(3,'用同一篇文章写总结',8,summaryStatus,'本次自拟练习写 80–100 词。交卷后核对三组条件、结果和推断界限，再逐项自评。',
        '<footer>'+btn('sprintOpen:summary',summaryLabel,'soft')+'</footer>')}
      ${step(4,'双向翻译各练一段',5,p.translations.filter(Boolean).length+' / 2 已练',
        '优先用纸书 P2。写完点「标记核对」。手边没书时，可做课外自拟译题。',
        '<footer>'+sprintTranslations.map(({page,title})=>btn('sprintOpen:'+page,title,'soft')).join('')+
        '</footer><details class="paperReading"><summary>手边没书</summary><footer>'+
        sprintTranslations.map(({practice,title})=>btn('sprintOpen:'+practice,'自拟'+title.split(' · ')[0],'soft')).join('')+'</footer></details>')}
      </ol>
      <footer>${conceptMistakes().length?btn('mistakes','跨单元重做错题','soft'):''}
      ${conceptRecheck().length?btn('recheck','订正后复测','soft'):''}${btn('home','回复习目录','soft')}</footer>`,true)
  }
  // Self-rated recall stays independent of both the teacher checklist and the mock paper.
  const courseLevels={new:'待回想',again:'再练一次',known:'已记住'}
  const coursePending=()=>(s.courseCards||[]).filter(c=>c.level!=='known')
  let courseQueue=[],courseIndex=0,courseEditing=-1,courseShown=false
  // Stage the pasted text only in this view. Commit whole cards via the normal snapshot.
  function courseBatchRows(text,source){
    const cards=s.courseCards||[],answers=new Map(),pasted=new Map(),rows=[],add=[]
    const reserve=s.courseDraft?.index===-1&&!!(s.courseDraft.prompt.trim()||s.courseDraft.answer.trim())
    const draftKey=s.courseDraft?.source===source?norm(s.courseDraft.prompt):null
    const room=Math.max(0,courseLimit-cards.length-Number(reserve))
    for(const c of cards)if(c.source===source)answers.set(norm(c.prompt),c.answer.trim())
    for(const [i,line] of text.split(/\r\n?|\n/).entries()){
      if(!line.trim())continue
      const parts=line.split(line.includes('\t')?'\t':'||')
      const [prompt,answer]=parts.map(t=>t.trim())
      const row={i,line}
      rows.push(row)
      if(parts.length!==2)row.fix='请用两列或一个 || 分隔'
      else if(!prompt||!answer)row.fix='请补全问题和答案'
      else if(prompt.length>600||answer.length>900)row.fix='问题最多 600 字，答案最多 900 字'
      else{
        row.card={source,prompt,answer,level:'new'}
        row.key=norm(prompt)
        // Resolve conflicts before applying the limit so neither answer wins by row order.
        if(!pasted.has(row.key))pasted.set(row.key,answer)
        else if(pasted.get(row.key)!==answer)pasted.set(row.key,null)
      }
    }
    const seen=new Set()
    for(const row of rows){
      if(row.fix)continue
      const {key,card}=row
      if(answers.has(key)&&answers.get(key)!==card.answer)row.fix='与原题答案不同，保留原题'
      else if(answers.has(key))row.skip='已收录'
      else if(key===draftKey)row.fix='与单题草稿相同，请先核对草稿'
      else if(pasted.get(key)===null)row.fix='本批同题有不同答案'
      else if(seen.has(key))row.skip='本批重复'
      else if(add.length>=room)row.fix='剩余位置不足'
      else{seen.add(key);add.push(card)}
    }
    return {rows,add,room,reserve}
  }
  let batchFromForm=false
  function openCourseBatch(){
    batchFromForm=view==='courseForm'
    const source=batchFromForm?Number($('#courseSource').value):s.courseCards.at(-1).source
    view='courseBatch'
    paint(`<section class="unitIntro"><h1>批量粘贴</h1>
      <p class="plan">复制表格的「问题」「答案与理由」两列，每行一题。也可以这样写</p>
      <small>摘要的英文？ || abstract</small></section>
      <section class="courseForm" id="courseBatchForm">
      <label>这批题来自<select id="courseBatchSource">${sprintCourses.map((label,i)=>`<option value="${i}">${label}</option>`).join('')}</select></label>
      <label>粘贴内容<textarea id="courseBatchText" rows="4" spellcheck="false" placeholder="问题 || 答案与理由"></textarea></label>
      <small id="courseBatchCount" role="status"></small>
      <footer>${btn('back','返回')}<button type="button" data-x="courseBatchSave" class="major" disabled>确认收录</button></footer>
      <div class="courseBatchRows"></div></section>`,true)
    $('#courseBatchSource').value=String(source)
    $('#courseBatchForm').oninput=()=>previewCourseBatch()
    previewCourseBatch()
  }
  function previewCourseBatch(note=''){
    const source=Number($('#courseBatchSource').value),text=$('#courseBatchText').value
    const {rows,add,room,reserve}=courseBatchRows(text,source)
    const fix=rows.filter(r=>r.fix),skip=rows.length-add.length-fix.length
    const summary=rows.length?`可收录 ${add.length} 题 · 重复 ${skip} 行 · 待改 ${fix.length} 行。点预览行可修改。`:'只在本机处理，确认前不会保存。'
    $('#courseBatchCount').textContent=note+`还可收录 ${room} / ${courseLimit} 题。`+(reserve?'已给单题草稿留位。':'')+summary
    $('[data-x="courseBatchSave"]').disabled=!add.length
    $('.courseBatchRows').innerHTML=rows.map(({i,line,card,fix,skip})=>btn('courseBatchLine:'+i,
      `<small class="${fix?'fix':skip?'':'ready'}">第 ${i+1} 行 · ${fix||skip||'可收录'}</small>`+
      (card?esc(card.prompt)+'<small>'+esc(card.answer)+'</small>':esc(line)))).join('')
    return {source,add,fix,skip}
  }
  function courseBatchAction(act,arg){
    const field=$('#courseBatchText')
    if(act==='courseBatchLine'){
      const lines=field.value.split('\n'),i=Number(arg)
      const start=lines.slice(0,i).reduce((n,t)=>n+t.length+1,0)
      field.focus()
      field.setSelectionRange(start,start+lines[i].length)
      return field.scrollIntoView({block:'center'})
    }
    if(act!=='courseBatchSave')return
    const {source,add,fix,skip}=previewCourseBatch()
    if(!add.length||!confirm(`确认将 ${add.length} 题收录到「${sprintCourses[source]}」？\n跳过 ${skip} 行重复，保留 ${fix.length} 行待修改。`))return
    const prior=s.courseCards
    s.courseCards=(prior||[]).concat(add)
    if(!save()){
      if(prior)s.courseCards=prior
      else delete s.courseCards
      return toast('未能收录，请先复制保留原文')
    }
    const note=`已收录 ${add.length} 题。`
    if(!fix.length){courseList();return toast(note)}
    batchFromForm=false
    field.value=fix.map(row=>row.line).join('\n')
    previewCourseBatch(note)
    field.focus()
  }
  function leaveCourseBatch(){
    return !$('#courseBatchText').value.trim()||confirm('离开会清空粘贴区，已收录的题目会保留。确定离开？')
  }
  function courseList(){
    if(!s.courseCards?.length)return courseForm(-1)
    view='courseList'
    const n=coursePending().length
    paint(`<section class="unitIntro"><p class="eyebrow">自己录入 · 单独自评</p>
      <div class="row"><h1>课内错题本</h1><div class="row">${btn('courseBatch','批量粘贴')}${btn('courseAdd','＋ 记一题','soft')}</div></div>
      <p class="plan">共 ${s.courseCards.length} 题 · ${n} 题待练。点题目可修改或删除。</p>
      <footer>${n?btn('courseStart','只练待记的 '+n+' 题','major'):''}${btn('courseAll','全部回想',n?'soft':'major')}</footer>
      ${s.courseDraft?btn('course','继续编辑草稿','fill gold'):''}</section>
      <section class="courseIndex">${s.courseCards.map((c,i)=>pick('courseEdit:'+i,c.level==='known'?'book':'write',
        esc(c.prompt),sprintCourses[c.source]+' · '+courseLevels[c.level])).join('')}</section>`,true)
  }
  function courseForm(index){
    const cards=s.courseCards||[],previous=s.courseDraft
    if(index===-1&&cards.length>=courseLimit&&!previous)return toast('已收录 100 题，请先整理已记住的题目')
    if(previous&&previous.index!==index){
      if(!confirm('有一份未保存的错题草稿。放弃这份草稿，打开另一题？'))return
      delete s.courseDraft
      save()
    }
    const card=s.courseDraft||cards[index]
    view='courseForm'
    courseEditing=index
    paint(`<section class="unitIntro"><div class="row"><h1>${index<0?'记一道错题':'修改错题'}</h1>${index<0?btn('courseBatch','批量粘贴','soft'):''}</div>
      <p class="plan">用自己的话写下题意和错因。仅保存在本机，可随期末进度导出。</p></section>
      <section class="courseForm">
      <label>来自<select id="courseSource">${sprintCourses.map((label,i)=>`<option value="${i}">${label}</option>`).join('')}</select></label>
      <label>问题<textarea id="coursePrompt" rows="3" maxlength="600" placeholder="写下题干或容易混淆的知识点"></textarea></label>
      <label>答案与理由<textarea id="courseAnswer" rows="4" maxlength="900" placeholder="回想时会先遮住这一栏"></textarea></label>
      <small class="saveState" data-save-for="courseDraft" role="status"></small>
      <footer>${index>=0?btn('courseDelete','删除','bad'):''}${btn('courseSave','保存到错题本','major')}</footer>
      ${btn('courseDiscard','放弃本次编辑')}</section>`,true)
    $('#courseSource').value=String(card?.source??cards.at(-1)?.source??0)
    $('#coursePrompt').value=card?.prompt||''
    $('#courseAnswer').value=card?.answer||''
  }
  function courseFields(){
    return {source:Number($('#courseSource').value),prompt:$('#coursePrompt').value.slice(0,600),
      answer:$('#courseAnswer').value.slice(0,900)}
  }
  const courseTrace=()=>`<span class="track courseTrace" style="--count:${courseQueue.length}" aria-hidden="true">${courseQueue.slice(0,courseIndex).map(c=>`<i class="${c.level==='again'?'again':'known'}"></i>`).join('')}</span>`
  function courseNext(){
    const card=courseQueue[courseIndex]
    courseShown=false
    if(!card){
      view='courseDone'
      const remaining=coursePending().length
      return paint(`<section class="unitIntro courseResult"><p class="eyebrow">课内错题 · 本轮自评</p>
        ${courseTrace()}
        <h1>记住了 ${courseQueue.length-remaining} / ${courseQueue.length} 题</h1>
        <p class="plan">${remaining?'只重练刚才没记住的题。':'本轮已完成，下次可以再遮答回想。'}</p>
        <footer>${remaining?btn('courseStart','再练 '+remaining+' 题','major'):''}${btn('courseList','回错题本','soft')}</footer></section>`,true)
    }
    view='courseQuiz'
    paint(`<section class="unitIntro courseStep"><p class="eyebrow">课内错题 · 第 ${courseIndex+1} / ${courseQueue.length} 题</p>
      ${courseTrace()}</section>
      <section class="practice courseFace"><span class="tag">${sprintCourses[card.source]}</span>
      <h2>${esc(card.prompt)}</h2><p class="plan">先试着说出答案和理由。</p>
      <footer>${btn('courseReveal','查看答案','major')}</footer>
      <small class="courseKeys">空格揭晓　1 还要练　2 记住了</small></section>`,true)
  }
  function courseAction(act,arg){
    if(view==='courseBatch')return courseBatchAction(act,arg)
    if(act==='courseBatch'&&(view==='courseList'||view==='courseForm'&&courseEditing===-1))return openCourseBatch()
    if(act==='course')return s.courseDraft?courseForm(s.courseDraft.index):courseList()
    if(act==='courseList')return courseList()
    if(view==='courseList'){
      if(act==='courseAdd')return courseForm(-1)
      if(act==='courseEdit'&&s.courseCards[Number(arg)])return courseForm(Number(arg))
    }
    if((view==='courseList'||view==='courseDone'||view==='sprint')&&(act==='courseStart'||act==='courseAll')){
      courseQueue=act==='courseAll'?s.courseCards.slice():coursePending()
      courseIndex=0
      return courseNext()
    }
    if(view==='courseForm'){
      const old=s.courseCards?.[courseEditing]
      if(act==='courseSave'){
        if(!old&&(s.courseCards?.length||0)>=courseLimit)return toast('已收录 100 题，请先整理已记住的题目')
        const c=courseFields()
        c.prompt=c.prompt.trim()
        c.answer=c.answer.trim()
        if(!c.prompt||!c.answer){
          $(c.prompt?'#courseAnswer':'#coursePrompt').focus()
          return toast('请把问题和答案都写完')
        }
        if(s.courseCards?.some((x,i)=>i!==courseEditing&&x.prompt===c.prompt&&x.source===c.source))
          return toast('这个来源已有同一道题，请编辑原题')
        c.level=old&&old.prompt===c.prompt&&old.answer===c.answer?old.level:'new'
        if(old)s.courseCards[courseEditing]=c
        else (s.courseCards??=[]).push(c)
      }else if(act==='courseDelete'&&old){
        if(!confirm('删除这道题和它的自评记录？'))return
        s.courseCards.splice(courseEditing,1)
      }else if(act!=='courseDiscard'||(s.courseDraft&&!confirm('放弃本次编辑？')))return
      delete s.courseDraft
      save()
      return s.courseCards?.length?courseList():fromSprint?sprintPage():home()
    }
    if(view!=='courseQuiz')return
    const card=courseQueue[courseIndex]
    if(act==='courseReveal'&&!courseShown){
      courseShown=true
      const answer=$('.courseFace .plan')
      answer.className='ans'
      answer.tabIndex=-1
      answer.innerHTML='<small>我的答案与理由</small>'+esc(card.answer)
      $('.courseFace footer').innerHTML=btn('courseAgain',ic('retry',17)+'还要练','gold')+btn('courseKnown',ic('ok',18)+'记住了','major')
      answer.focus({preventScroll:true})
      answer.scrollIntoView({block:answer.offsetHeight>pane.clientHeight-80?'start':'nearest'})
    }else if(courseShown&&(act==='courseAgain'||act==='courseKnown')){
      card.level=act==='courseAgain'?'again':'known'
      save()
      courseIndex++
      courseNext()
    }
  }
  function switchPaper(next){
    const sessions={...s.paperSessions},prior=paperSection(s.paper)
    if(prior)sessions[prior]=s.paper
    delete sessions[paperSection(next)]
    s.paper=next
    s.paperSessions=sessions
    save()
  }
  function paperHome(extra=false){
    view='paper'
    const r=s.paper
    const group=paperSection(r)
    const summary=run=>!run?'':run.submitted?'已交卷 · 查看结果':run.ids[0]>=201?'继续加练':resumeText(run)
    const name=paperSections.find(section=>section.key===group)?.name||'旧答卷'
    const full=paperSession('all')
    const resume=r&&group!=='diagnostic'?btn('paperResume',name+' · '+summary(r),'major'):''
    const rows=extra=>paperSections.slice(1).filter(section=>section.key!=='diagnostic'&&section.extra===extra).map(({name,key,ids,minutes})=>{
      const task=itemByNumber[ids[0]]
      const info=task.passage&&task.options?passages.find(p=>p.id===task.passage).title:
        task.options?'20 道单选 · 文献与论文结构':task.instruction
      const run=paperSession(key)
      const status=run&&extra&&!run.submitted?'继续 · 已答 '+run.ids.filter(id=>answeredPaper(run,id)).length+' / '+run.ids.length:summary(run)
      const timing=minutes&&!status?' <span class="paperPhrase">· '+minutes+' 分钟</span>':''
      return pick('paperStart:'+key,task.options?'book':'write',name,esc(status||info)+timing)
    }).join('')
    paint(`<section class="unitIntro"><p class="eyebrow">英语科技文献阅读 · 自拟练习</p>
      <h1>模拟卷 A</h1><p class="plan">${esc(paper.notice)}</p>
      <footer>${resume}${group==='all'?'':btn('paperStart:all',full?'整卷 · '+summary(full):'整卷练习 · 120 分钟',resume?'soft':'major')}</footer>
      <p class="plan">${esc(paper.timing)} 整卷从开始时计时，退出也计时，到时可继续作答。</p></section>
      <section class="studySection"><h2>分项练习</h2>
      <p class="plan">以下分项与整卷共用原题，答案分开保存。想先自测，请先完成整卷。</p>
      ${rows(false)}</section>
      <section class="studySection" id="extra" tabindex="-1"><h2>实验与证据 · 课外加练</h2>
      <p class="plan">阅读 G 建议用 10 分钟完成 5 题，点开即计时，退出后继续计时，到时仍可作答。读完 F 篇后，可用同一篇文章练总结。</p>
      ${rows(true)}</section>
      <p class="plan">整卷和各分项各自保存答案、草稿和题号。</p>
      <div class="row navbar">${resume&&group!=='legacy'?btn('paperReset','重开'+name):''}
      ${s.paperSessions?.legacy?btn('paperStart:legacy','回到旧答卷'):''}</div>`,true)
    if(extra){
      $('#extra').focus({preventScroll:true})
      $('#extra').scrollIntoView({block:'start'})
    }
  }
  function retryPaper(previous){
    const ids=previous?.submitted&&paperMisses(previous)
    if(!ids?.length)return
    switchPaper({ids,i:0,answers:{},started:Date.now(),submitted:0,original:previous.original||previous})
    return paperQuestion()
  }
  function startPaper(group,reset=false){
    const previous=s.paper
    if(group==='retry')return retryPaper(previous)
    const existing=paperSession(group)
    if(existing&&!reset){
      if(existing!==previous)switchPaper(existing)
      return existing.submitted?paperSheet():paperQuestion()
    }
    const section=paperSections.find(section=>section.key===group)
    if(!section||reset&&!confirm('重开'+section.name+'会清除这组答卷和草稿，其他分项照常保留。继续吗？'))return
    switchPaper({ids:section.ids.slice(),i:0,answers:{},started:Date.now(),submitted:0})
    paperQuestion()
  }
  function summaryFollowUp(){
    const summary=paperSession('213')
    if(!summary?.submitted)return
    if(emptySummary(summary))return startPaper('213',true)
    if(summary!==s.paper)switchPaper(summary)
    paperQuestion()
    const next=itemByNumber[213].rubric.findIndex((_,i)=>summary.selfGrades?.[i]===undefined)
    const input=$('.selfGrade input[data-criterion="'+next+'"]')
    if(input){
      input.focus({preventScroll:true})
      input.closest('fieldset').scrollIntoView({block:'start'})
    }
  }
  function paperMisses(r){
    return r.ids.filter(id=>{
      const q=itemByNumber[id]
      return q.options&&q.answer!==r.answers[id]
    })
  }
  function updateClock(){
    const clock=$('#paperClock'),r=s.paper
    const section=timedSection(r)
    if(!clock||!section)return
    const remaining=section.minutes*60-Math.floor(Math.max(0,Date.now()-r.started)/1000)
    clock.textContent=remaining<=0?'建议时间已到':Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
  }
  function paperGrid(r){
    return '<div class="paperGrid">'+r.ids.map((id,index)=>{
      const q=itemByNumber[id]
      const state=!answeredPaper(r,id)?'未答':!r.submitted?'已答':!q.options?'自查':r.answers[id]===q.answer?'正确':'错题'
      const label=paperNumber(r,id)
      return btn('paperJump:'+index,label+'<small>'+state+'</small>',state==='错题'?'flag':state==='未答'?'':'soft')
    }).join('')+'</div>'
  }
  function readingPanel(q,review){
    const passage=passages.find(p=>p.id===q.passage)
    if(!passage)return ''
    const paragraphs=passage.paragraphs.map((text,index)=>{
      let body=esc(text)
      if(review&&q.evidence){
        for(const quote of q.evidence){
          const phrase=esc(quote)
          body=body.replace(phrase,()=>'<mark>'+phrase+'</mark>')
        }
      }
      return '<p><b>§'+(index+1)+'</b> '+body+'</p>'
    })
    const prior=$('.paperSpread details')
    const keepOpen=prior?.open&&prior.dataset.passage===passage.id
    return `<details class="paperReading" data-passage="${passage.id}" ${keepOpen?'open':''}>
      <summary>读原文 · Passage ${passage.id}</summary>
      <div class="passageText" lang="en" tabindex="0" role="region" aria-label="Passage ${passage.id}">
        <h3>${esc(passage.title)}</h3>${paragraphs.join('')}
      </div>
      <div class="readingTools">
        ${review&&q.evidence?.length>1?btn('nextEvidence','下一处证据','soft'):''}
        ${btn('readingClose',review&&q.evidence?.length>1?'收起原文':'收起原文，回到题目','soft')}
      </div></details>`
  }
  function gradeSummary(q,run){
    const grades=Object.values(run.selfGrades||{})
    return grades.length===q.rubric.length?'自评 '+grades.reduce((a,b)=>a+b,0)+' / 10 分':'已自评 '+grades.length+' / '+q.rubric.length+' 项'
  }
  function writingReview(q,run){
    if(q.rubric&&!answeredPaper(run,q.id)){
      return '<section class="conceptExplanation"><h3>总结留空</h3><p>补写并交卷后，再对照范文自评。</p>'+
        btn('paperReset','补写总结','major')+'</section>'
    }
    const rubric=q.rubric?`<section class="selfGrade"><h3>总结自评</h3>
      ${q.rubric.map(({criterion,levels},i)=>`<fieldset><legend>${esc(criterion)}</legend>
        ${levels.map((text,n)=>`<label><input type="radio" name="criterion-${i}" data-criterion="${i}" value="${n}"
          ${run.selfGrades?.[i]===n?'checked':''}><span>${n} 分 · ${esc(text)}</span></label>`).join('')}
      </fieldset>`).join('')}
      <output aria-live="polite">${gradeSummary(q,run)}</output>
      <details class="paperReading"><summary>对照三种常见错误</summary>
        ${q.commonErrors.map(item=>`<p lang="en"><s>${esc(item.sample)}</s></p><p>${esc(item.feedback)}</p>
          <p lang="en">${esc(item.revision)}</p>`).join('')}</details></section>`:''
    return `<section class="conceptExplanation"><h3>参考${q.passage?'总结':'译文'}</h3>
      <p>${esc(q.reference)}</p><h3>逐项自查</h3>
      ${[...q.guide,...q.checklist].map(t=>'<p>'+esc(t)+'</p>').join('')}${rubric}</section>`
  }
  function returnToPaper(r){
    if(paperSection(r)==='diagnostic')return btn('home','回复习首页')
    if(r.ids[0]>=201)return btn('extra','回课外加练')
    const full=paperSession('all')
    const writingSection=r.ids.length===1&&!itemByNumber[r.ids[0]].options
    const fullResult=writingSection&&(full?.submitted||full?.original?.submitted)
    return btn('paper','回模拟卷')+(fullResult?
      btn('paperStart:all',full.submitted?'回整卷成绩':'回整卷订正'):'')
  }
  function displayedPaper(){
    return view==='firstSheet'||view==='firstItem'?s.paper.original:s.paper
  }
  function paperQuestion(r=s.paper,index=r?.i){
    if(!r)return paperHome()
    const first=r!==s.paper
    view=first?'firstItem':'paperItem'
    const id=r.ids[index],q=itemByNumber[id],answer=r.answers[id]||'',review=!!r.submitted
    const diagnostic=id>=301
    const reading=readingPanel(q,review)
    const readingPosition=$('.passageText')?.scrollTop||0
    let content
    if(q.options){
      const options=q.options.map((option,i)=>{
        const selected=answer===letter(i),correct=review&&letter(i)===q.answer
        const status=correct?'正确答案':selected?'已选':''
        return `<button data-x="paperChoice:${letter(i)}" class="conceptOption ${correct?'correct':review&&selected?'incorrect':''}"
          aria-pressed="${selected}" ${review?'disabled':''}><span>${letter(i)}</span><span lang="en">${esc(option)}<small lang="zh">${status}</small></span></button>`
      }).join('')
      content=`<h2 lang="en">${esc(q.stem)}</h2><div class="conceptOptions">${options}</div>`
      const comparison=r.original?'首卷 '+(r.original.answers[id]||'未答')+' · 订正':first?'首卷':'你的答案'
      if(review&&diagnostic)content+=`<section class="conceptExplanation" tabindex="-1" aria-label="第 ${paperNumber(r,id)} 题解析"><h3>${comparison} ${answer||'未答'} · <span class="paperKey">正确答案 ${q.answer}</span></h3>
        <p>${esc(q.explanation)}</p><h3>U${q.unit} · ${units[q.unit]}</h3><p>${esc(q.basis)}</p>
        <footer class="diagnosticReview">${btn('diagnosticUnit:'+index,'去 U'+q.unit+' 复习','soft')}
          ${q.guidePages.map(page=>btn('diagnosticGuide:'+index+':'+page,'看 P'+page+' 导读','soft')).join('')}</footer></section>`
      else if(review)content+=`<section class="conceptExplanation"><h3>${comparison} ${answer||'未答'} · 正确答案 ${q.answer}</h3>
        <p>${esc(q.explanation)}</p>${q.unit?'<p class="plan">U'+q.unit+' · '+esc(q.unitTitle)+' · 单元起始 P'+q.unitPage+'</p>':
        '<h3>证据 · 第 '+q.paragraphs.join('、')+' 段</h3>'+q.evidence.map(line=>'<p lang="en">'+esc(line)+'</p>').join('')+
        btn('showEvidence','在原文中定位','soft')}</section>`
    }else{
      const summary=isSummary(q),words=wordCount(answer)
      const count=summary?`<div class="paperCount" id="summaryTarget"><b id="paperCount">${words} 词</b>
        <small>本题 80–100 词</small><small id="summaryLength">${summaryLength(words)}</small></div>`:
        q.title==='英译中'?'':'<small id="paperCount">'+words+' 词</small>'
      const check=summary&&!review?`<details class="paperReading summaryCheck"><summary>交卷前自查</summary>
        <p>${q.passage==='C'?'要解决什么问题？排程如何运作？主要局限和应对办法都写了吗？':
          '研究问题、三种条件和相同时长写清了吗？核对两项任务的结果、未解问题和后续实验的比较与回放方式。'}</p>
        <p>用自己的话写。检查样本、数字和推测的范围，删去重复信息和个人评价。</p></details>`:''
      content=`<p class="plan">${esc(q.instruction)}</p><p class="paperPrompt">${esc(q.prompt)}</p>
        <textarea id="paperDraft" aria-label="${q.title}作答" ${summary?'aria-describedby="summaryTarget" lang="en"':''}
          rows="7" maxlength="6000" spellcheck="false" ${review?'readonly':''}></textarea>${count}
        ${review?'':`<small class="saveState" data-save-for="paperDraft">${answer.trim()?'已载入草稿':''}</small>`}${check}`
      if(review)content+=writingReview(q,r)
    }
    const last=index===r.ids.length-1
    const nav=last?(review?btn('paperResult','回到成绩','major'):btn('paperSubmit',diagnostic?'提交诊断':'交卷','major')):
      btn('paperJump:'+(index+1),'下一题'+ic('arrow'),'major')
    const title=diagnostic?'单选诊断 · 第 '+paperNumber(r,id)+' / 20 题':
      id<201?'A 卷 · '+paperLabel(q)+' · 第 '+id+' 题':'课外加练 · '+paperLabel(q)+' · '+paperNumber(r,id)+' / '+(r.original||r).ids.length
    paint(`<div class="row paperMeta"><b>${first?'首卷 · ':r.original?'订正 · ':''}${title}</b></div>
      ${diagnostic&&!review&&index===0?'<p class="plan">U1–20 自拟题 · 交卷后查看错漏和复习页。</p>':''}
      <div class="paperSpread">${reading}<section class="paperBody">${content}
      <footer>${index?btn('paperJump:'+(index-1),'上一题','soft'):''}${nav}</footer>
      ${first?btn('paperResume',s.paper.submitted?'回订正':'继续订正','soft'):''}
      <div class="row navbar">${review&&last?'':btn(review?'paperResult':'paperSheet',review?'回到成绩':'答题卡 · 交卷')}${returnToPaper(r)}</div>
      </section></div>`,true)
    const reader=$('.paperReading[open] .passageText')
    if(reader)reader.scrollTop=readingPosition
    if(!q.options)$('#paperDraft').value=answer
  }
  function paperWarning(r){
    const full=paperSession('all')
    if(!full||full.submitted||full.original||paperSection(r)==='all')return ''
    return r.ids.some(id=>full.ids.includes(id))?'整卷还没交。查看本分项解析会提前看到整卷答案。':''
  }
  function summaryDraftStatus(r){
    const id=r.ids.find(id=>isSummary(itemByNumber[id]))
    if(id===undefined||!answeredPaper(r,id))return null
    const count=wordCount(r.answers[id])
    return {id,count,length:summaryLength(count),outside:count<80||count>100}
  }
  function paperSheet(r=s.paper){
    if(!r)return paperHome()
    const first=r!==s.paper
    view=first?'firstSheet':'paperSheet'
    const diagnostic=paperSection(r)==='diagnostic'
    const completed=r.ids.filter(id=>answeredPaper(r,id)).length
    const choices=r.ids.filter(id=>itemByNumber[id].options)
    const misses=paperMisses(r)
    const skipped=misses.filter(id=>!answeredPaper(r,id))
    const task=itemByNumber[r.ids[0]]
    const blankSummary=task.rubric&&emptySummary(r)
    const summary=summaryDraftStatus(r)
    const score=choices.length?'客观题答对 '+(choices.length-misses.length)+' / '+choices.length:blankSummary?'总结留空':'对照范文自查'
    const missedNumbers=skipped.map(id=>paperNumber(r,id)).join('、')
    const breakdown='<span class="paperPhrase">客观题答错 '+(misses.length-skipped.length)+' 题</span> '+
      '<span class="paperPhrase">· 漏答 '+skipped.length+' 题</span>'+(skipped.length?'（第 '+missedNumbers+' 题）':'')
    const writing=r.ids.filter(id=>!itemByNumber[id].options)
    const blanks=writing.filter(id=>!answeredPaper(r,id))
    const writingStatus=blanks.length?'主观题漏答 '+blanks.length+' 题（第 '+blanks.map(id=>paperNumber(r,id)).join('、')+' 题）':
      '主观题已答 '+writing.length+' 题，请对照参考答案自查。'
    const followUps=r.submitted&&paperSection(r)==='all'?blanks.map(id=>{
      const run=paperSession(String(id))
      const action=run?.submitted?'查看':run&&answeredPaper(run,id)?'续写':'补练'
      return btn('paperStart:'+id,action+'第 '+id+' 题 · '+itemByNumber[id].title,'soft')
    }).join(''):''
    const warning=r.submitted&&paperWarning(r)
    const reviewLabel=choices.length?'逐题看解析':task.rubric?'看范文与自评':task.passage?'看参考总结':'看参考译文'
    let guidance='点题号继续作答，交卷后才能查看答案。'
    let actions=btn('paperResume','继续答题','soft')+btn('paperSubmit',diagnostic?'提交诊断':'交卷','major')
    if(blankSummary){
      guidance='补写并交卷后，再对照范文自评。'
      actions=btn('paperReset','补写总结','major')
    }else if(r.submitted){
      guidance=choices.length?breakdown:'对照自己的作答和参考答案，逐项核对。'
      actions=btn('paperJump:0',reviewLabel,'major')
      if(first)actions+=btn('paperResume',s.paper.submitted?'回订正':'继续订正','soft')
      else if(misses.length)actions+=btn('paperStart:retry',(writing.length?'重做客观错漏 ':'重做错漏 ')+misses.length+' 题','soft')
      if(!choices.length&&!completed)actions+=btn('paperReset','这次留空了，重新作答','soft')
    }
    const label=paperScope(r)
    const title=label.split(' · ').map((part,index,parts)=>
      '<span>'+esc(part)+(index<parts.length-1?' ·':'')+'</span>').join(' ')
    paint(`<section class="unitIntro"><p class="eyebrow sheetTitle">${title}<span> · ${first?'首卷 · ':r.original?'订正 · ':''}${r.submitted?'已交卷':'答题卡'}</span></p>
      <h1>${r.submitted?score:'已答 '+completed+' / '+r.ids.length}</h1>
      ${r.selfGrades&&!blankSummary?'<p>'+gradeSummary(task,r)+'</p>':''}
      <p class="plan">${guidance}</p>
      ${diagnostic?'<p class="plan">U1–20 各一题，均为自拟。'+(r.submitted?'点题号查解析。成绩仅供复习参考。':'交卷后查看答案和对应单元。')+'</p>':''}
      ${diagnostic&&r.submitted&&misses.length?`<details class="paperResumes" ${misses.length<=3?'open':''}>
        <summary>建议复习 · ${misses.length} 个单元</summary>
        <div class="diagnosticLinks">${misses.map(id=>{
          const unit=itemByNumber[id].unit
          return btn('paperJump:'+r.ids.indexOf(id),'U'+unit+' · '+units[unit],'soft')
        }).join('')}</div></details>`:''}
      ${r.submitted&&choices.length&&writing.length?'<p class="plan">'+writingStatus+'</p>':''}
      ${summary?`<div class="row"><p class="plan summaryStatus"><span>英文总结 ${summary.count} 词</span>
        <span>${summary.length}</span><span>本题 80–100 词</span></p>
        ${btn('paperJump:'+r.ids.indexOf(summary.id),r.submitted?'查看总结':'回看总结','soft')}</div>`:''}
      ${followUps?'<footer class="paperFollowUps" aria-label="主观题分项练习">'+followUps+'</footer>':''}
      ${warning?'<p class="plan">'+warning+'</p>':''}</section>
      ${paperGrid(r)}
      <footer>${actions}</footer>
      ${r.submitted&&paperSection(r)==='206'?btn('paperStart:213','用这篇阅读练英文总结','soft'):''}
      <div class="navbar">${r.original?btn('paperOriginal','回看首卷'):''}${diagnostic&&r.submitted&&!first?btn('paperReset','重开单选诊断'):''}${returnToPaper(r)}</div>`,true)
  }
  function paperScope(run){
    const key=paperSection(run)
    const section=paperSections.find(item=>item.key===key)
    if(!section)return '旧答卷'
    if(key==='diagnostic')return section.name
    if(key==='all')return '模拟卷 A · 整卷'
    if(section.extra)return '课外加练 · '+section.name
    return 'A 卷分项 · '+section.name
  }
  function paperAction(act,arg){
    const r=displayedPaper()
    if(!r)return
    switch(act){
      case 'paperResume':return s.paper.submitted?paperSheet():paperQuestion()
      case 'paperResult':case 'paperSheet':return paperSheet(r)
      case 'paperJump':{
        const index=Number(arg)
        if(!Number.isInteger(index)||!r.ids[index])return
        if(r!==s.paper)return paperQuestion(r,index)
        r.i=index
        save()
        return paperQuestion()
      }
      case 'paperChoice':{
        const id=r.ids[r.i]
        if(view!=='paperItem'||r.submitted||!itemByNumber[id].options||!/^([A-D])$/.test(arg))return
        r.answers[id]=arg
        save()
        for(const option of root.querySelectorAll('[data-x^="paperChoice:"]')){
          const selected=option.dataset.x==='paperChoice:'+arg
          option.setAttribute('aria-pressed',String(selected))
          option.querySelector('small').textContent=selected?'已选':''
        }
        return
      }
      case 'paperSubmit':{
        if(r.submitted)return
        const empty=r.ids.filter(id=>!answeredPaper(r,id)).length
        const review=paperSection(r)==='diagnostic'?'查看错漏和对应单元？':
          r.ids.some(id=>!itemByNumber[id].options)?'查看解析和参考范文？':'查看解析？'
        const summary=summaryDraftStatus(r)
        const length=summary?.outside?'英文总结 '+summary.count+' 词，'+summary.length+'（本题 80–100 词）。\n':''
        const scope=paperScope(r)+(r.original?' · 订正':'')
        if(!confirm(scope+'\n'+(empty?'还有 '+empty+' 题未作答。':'')+length+paperWarning(r)+'交卷后锁定本组答案，'+review))return
        r.submitted=Math.max(r.started,Date.now())
        save()
        return paperSheet()
      }
    }
  }
  function guideHome(){
    view='guide'
    paint(`<section class="unitIntro"><p class="eyebrow">英语科技文献阅读 · 纸书 P1–128</p><h1>逐页导读</h1>
      <p class="plan">${esc(guide.notice)}</p><footer>${s.guidePage?btn('guidePage:'+s.guidePage,'接着读 P'+s.guidePage,'major'):''}${btn('list:l','查 46 处翻译定位',s.guidePage?'soft':'major')}</footer></section>
      <section class="studySection"><h2>先找纸书页码</h2>
      <div class="row">${btn('guidePage:1','P1 · 文献总览','soft')}${btn('guidePage:47','P47 · 论文总览','soft')}</div>
      <form id="guideSearch"><label for="guidePage">纸书页码</label><div class="row"><input id="guidePage" type="number" min="1" max="128" required placeholder="例如 55"><button class="soft">打开这一页</button></div></form>
      <div class="unitGrid">${units.slice(1).map((title,i)=>{
        const n=i+1,list=guide.pages.filter(p=>p.unit===n)
        if(!list.length)return ''
        return btn('guideUnit:'+n,`<span class="unitNumber">U${n}</span><span><b>${title}</b><small>P${list[0].page}–${list.at(-1).page}</small></span>${ic('next',15)}`,'unitLink')
      }).join('')}</div></section>`,true)
  }
  function guideUnit(n){
    const list=guide.pages.filter(p=>p.unit===n)
    if(!list.length)return guideHome()
    view='guideUnit'
    guideUnitNumber=n
    paint(`<section class="unitIntro"><p class="eyebrow">逐页导读 · U${n}</p><h1>${units[n]}</h1>
      <p class="plan">按纸书页脚定位。先看原段再做页末自测。</p></section>
      <div class="wordNotes">${list.map(p=>pick('guidePage:'+p.page,'book','P'+p.page+' · '+esc(p.topic),esc(p.terms.slice(0,2).join(' / ')))).join('')}</div>
      <footer>${btn('unit:'+n,'回本单元练习','soft')}${btn('guide','回导读目录','major')}</footer>`,true)
  }
  function guidePage(number){
    const i=guide.pages.findIndex(p=>p.page===number),p=guide.pages[i]
    if(!p)return toast('没有找到这页，请检查纸书页脚')
    view='guidePage'
    s.guidePage=number
    save()
    guideUnitNumber=p.unit
    const targets=guide.translations.filter(t=>t.page===number)
    paint(`<section class="unitIntro"><p class="eyebrow">纸书 P${p.page} · 扫描版 P${p.scan}${p.unit?' · U'+p.unit+' '+units[p.unit]:''}</p>
      <h1>${esc(p.topic)}</h1><p class="plan" lang="en">${esc(p.title)}</p>
      ${targets.length?btn('guideDrafts','本页 '+targets.length+' 处译稿 ↓','soft'):''}
      <p class="unitFocus guideNotes">${esc(p.note)}</p></section>
      ${p.terms.length?'<div class="guideTerms">'+p.terms.map(term=>'<span class="tag">'+esc(term)+'</span>').join('')+'</div>':''}
      ${targets.length?`<section class="studySection" id="guideDrafts" tabindex="-1"><h2>回纸书练原段</h2>${targets.map(t=>`<div class="pageReference">
        <div><b>第 ${t.round} 轮 · ${esc(t.direction)} · ${esc(t.location)}</b><p class="plan">${esc(t.check)}</p>${draftButton(pages[t.id-1])}</div>
        ${btn('checkPage:'+pages[t.id-1].id,s.checked.includes(pages[t.id-1].id)?'已核对':'标记核对',s.checked.includes(pages[t.id-1].id)?'soft':'')}</div>`).join('')}</section>`:''}
      <section class="studySection"><h2>合上书，自测一题</h2><p>${esc(p.question)}</p>
        <details class="paperReading"><summary>展开参考答案</summary><p>${esc(p.answer)}</p></details></section>
      <footer>${i?btn('guidePage:'+guide.pages[i-1].page,'上一页','soft'):''}
        ${i+1<guide.pages.length?btn('guidePage:'+guide.pages[i+1].page,'下一页','major'):''}</footer>
      <div class="navbar">${p.unit>0?btn('guideUnit:'+p.unit,'本单元页目'):''}${btn('guide','导读目录')}
      ${diagnosticReview?btn('back','回诊断解析','soft'):''}</div>`,true)
  }
  function draftButton(x){
    const draft=s.originalDrafts?.[x.id]
    return btn('original:'+x.id,draft?.en||draft?.zh?'继续写译稿':'写译稿','soft')
  }
  function issueChecks(dir,issues){
    const prefix=dir?dir+':':''
    const choices=Object.entries(draftIssues).filter(([key])=>dir||issues.includes(key))
    if(!choices.length)return ''
    const heading=dir?draftDirections[dir]+'错因':'旧稿错因 · 未分方向'
    return `<fieldset class="draftIssues"><legend>${heading}</legend>
      <div class="courseChecks">${choices.map(([key,label])=>`<label><input type="checkbox" data-issue="${prefix+key}" ${issues.includes(prefix+key)?'checked':''}>${label}</label>`).join('')}</div>
    </fieldset>`
  }
  function draftField(id,dir,mode,issues){
    const draft=s[draftModes[mode].key]?.[id]?.[dir]||''
    const compare=[]
    for(const [key,stage] of Object.entries(draftModes)){
      if(key===mode)break
      const text=s[stage.key]?.[id]?.[dir]
      if(text?.trim())compare.push(`<b>${key==='first'?'初稿':'重译稿'}</b><p lang="${dir}">${esc(text)}</p>`)
    }
    return `<label for="original-${dir}">${draftDirections[dir]}</label>
      <textarea id="original-${dir}" data-dir="${dir}" data-stage="${mode}" lang="${dir}" rows="5" maxlength="2000" spellcheck="false"></textarea>
      <small class="saveState" data-save-for="original-${dir}">${draft.trim()?'已载入草稿':''}</small>
      ${compare.length?`<details class="paperReading draftCompare" id="compare-${dir}" ${mode==='verify'&&!draft.trim()?'hidden':''}>
        <summary>对照${dir==='en'?'英文':'中文'}${mode==='verify'?'旧稿':'初稿'}</summary>${compare.join('')}</details>`:''}
      ${issueChecks(dir,issues)}`
  }
  function originalPage(id,mode='first'){
    const i=pages.findIndex(p=>p.id===id)
    if(i<0)return
    if(view!=='original'){
      originalFrom=view
      originalScroll=pane.scrollTop
    }
    view='original'
    s.lastOriginal=id
    save()
    const x=pages[i],target=guide.translations.find(t=>t.id===i+1)
    const stage=draftModes[mode]
    const draft=s[stage.key]?.[id]||{}
    const issues=s.draftIssues?.[id]||[]
    const draftRoute=stage.route+':'
    const flaggedOnly=originalFrom==='list'&&filter==='issues'
    const fields=target.direction.startsWith('英译')?['zh','en']:['en','zh']
    const checked=s.checked.includes(id)
    paint(`<section class="unitIntro originalDraft">
      <p class="eyebrow"><span>纸书 ${esc(x.page)} · U${x.unit}</span><span>扫描版 P${guide.pages[target.page-1].scan}</span><span>第${x.round}轮</span><span>${i+1}/${pages.length}</span></p>
      <h1>${esc(x.where)}</h1>
      <div class="tabs">${Object.entries(draftModes).map(([key,option])=>`<button data-x="draftMode:${key}" aria-pressed="${mode===key}">${option.title}</button>`).join('')}</div>
      <p class="plan">${stage.hint}</p>
      <p class="unitFocus">${esc(x.task)}</p>
      ${fields.map(dir=>draftField(id,dir,mode,issues)).join('')}
      ${issueChecks('',issues)}
      <details class="paperReading"><summary>对照教材，检查译文</summary>
        <p>${esc(target.check)}</p><p>检查主语、动作与修饰范围，再对照原文的数字、时态和语气。</p>
      </details>
      <small>勾选错因后可从首页重译。隔一会儿再点「复测」。</small>
      <footer>${btn('checkPage:'+id,checked?'已核对':'标记核对',checked?'soft':'')}
        ${flaggedOnly?btn('back','回易错段','major'):i+1<pages.length?btn(draftRoute+pages[i+1].id,'下一处','major'):btn('list:l','返回教材目录','major')}</footer>
      ${flaggedOnly?'':`<div class="navbar">${i?btn(draftRoute+pages[i-1].id,'上一处'):''}${btn('back','返回')}</div>`}
    </section>`,true)
    for(const dir of fields)$('#original-'+dir).value=draft[dir]||''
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
    <div class="filters">${select('unit',scopes,scope,'单元')}${select('status',[['all','全部条目'],['new','还没练'],...opts,...(kind==='l'?[['checked','已核对'],['issues','易错段']]:[['weak','薄弱项'],['due','到期复习']])],filter,'范围')}
    <input id="lookup" aria-label="在本类查找" placeholder="搜索词句、中文或页码" type="search" value="${esc(query)}"></div>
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
        (filter==='issues'&&s.draftIssues?.[x.id]?.length)||(filter==='weak'&&m?.grade<2)||(filter==='due'&&m?.due<=Date.now())
    })
  }
  function drawList(){
    const arr=chosen()
    const resume=s.lastOriginal&&filter!=='issues'&&arr.some(x=>x.id===s.lastOriginal)
    const guideText=filter==='issues'?'按错因重译，稍后独立复测。对照纸书改对后取消勾选。':'按纸书页脚找原段。点「写译稿」做双向翻译，点条目标记核对。'
    const guideLink=resume?btn('original:'+s.lastOriginal,'返回上次 · '+byId[s.lastOriginal].page+' · 第 '+Number(s.lastOriginal.slice(1))+' 处','soft'):''
    $('#items').innerHTML=`${kind==='l'?'<p class="plan">'+guideText+'</p>'+guideLink:''}
    <div class="row" style="margin:14px 0"><small role="status">已${kind==='l'?'核对':'练'} ${arr.filter(cleared).length} / ${arr.length}</small>${kind==='l'||!arr.length?'':btn('range','练习这组'+ic('arrow'),'soft')}</div>
    <div class="index">${arr.length?arr.map(x=>{
      const m=markFor(x)
      const status=kind==='l'?(cleared(x)?'✓ 已核对':'未核对'):!m?'未练':m.grade<2?'再练':m.due<=Date.now()?'到期':'已练'
      const item=btn('item:'+x.id,`<span><small>${unitName(x)} · ${x.level||x.page+(x.round?' · 第 '+x.round+' 轮':' · 自拟')}</small><b>${esc(x.en||x.where)}</b><small>${esc(x.zh||x.task)}</small></span><i class="state ${m?.grade<2?'flag':''}">${status}</i>`,'item')
      if(kind!=='l')return item
      const issues=s.draftIssues?.[x.id]
      const reasons=issues?.length?'<p class="plan">'+issues.map(key=>issueLabels[key]).join('<br>')+'</p>':''
      const review=issues?.length?btn('retryDraft:'+x.id,'遮稿重译','soft'):''
      const verify=s.verifyDrafts?.[x.id],retry=s.retryDrafts?.[x.id]
      const check=verify||retry?.en?.trim()||retry?.zh?.trim()?btn('verifyDraft:'+x.id,verify?'继续复测':'遮稿复测','soft'):''
      return '<div class="referenceRow">'+item+reasons+'<div class="draftActions">'+check+review+draftButton(x)+'</div></div>'
    }).join(''):'<p class="plan" style="padding-bottom:16px">没有匹配项，试试换个单元或清空关键词。</p>'}</div>`
  }
  function direction(){
    return `<div class="tabs">${[['zh','中译英'],['en','英译中']].map(([v,t])=>'<button data-x="dir:'+v+'" aria-pressed="'+(s.mode===v)+'">'+t+'</button>').join('')}</div>`
  }
  function chooseDirection(){
    view='direction'
    const practiced=lines.filter(cleared)
    const waiting=practiced.filter(x=>markFor(x).due<=Date.now()).length
    paint(`<div class="panel"><h2>先自己翻，再看参考译法</h2>
    <p class="plan">前 46 组对应教材自查表，另外 34 组练搭配和句型。练句均为自拟或补译，考试请回到教材原段。</p>
    ${direction()}<p class="plan" role="status">本方向已练 ${practiced.length} / ${lines.length} 组${waiting?' · 先复习到期的 '+waiting+' 组':' · 两个方向分开复习'}</p>
    <footer>${btn('list:s','按单元选','soft')}${btn('beginS','开始翻译','major')}</footer></div>`,true)
  }
  function start(pool,priority=true,dir=s.mode,unit=view==='unit'?activeUnit:0,continuationPool=pool){
    if(!pool?.length){toast('这组暂时没有要练的卡片');return}
    if(current()&&!confirm('还有一组没做完。改练新组会放下当前草稿，已评分的进度保留。继续吗？'))return
    const fresh=pool.filter(x=>!markFor(x,dir))
    const byTime=(a,b)=>markFor(a,dir).due-markFor(b,dir).due
    const waiting=priority?pool.filter(x=>markFor(x,dir)?.due<=Date.now()).sort(byTime):[]
    const list=!priority?pool:(waiting.length||fresh.length)?[...waiting,...fresh]:[...pool].sort(byTime)
    if(view==='list')scroll=pane.scrollTop
    if(view!=='done')fromList=view==='list'
    s.run={ids:list.slice(0,10).map(x=>x.id),pool:continuationPool.map(x=>x.id),unit,grades:[],i:0,dir,draft:'',revealed:false}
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
    if(s.run.pool)return s.run.pool.map(id=>byId[id])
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
    if(view==='courseBatch'){
      if(!leaveCourseBatch())return
      return batchFromForm?courseForm(-1):courseList()
    }
    if(view==='recovery')return closePanel()
    if(view==='courseQuiz'||view==='courseDone'||view==='courseForm'&&s.courseCards?.length)return courseList()
    if(view==='original'){
      if(originalFrom==='sprint')return sprintPage()
      if(originalFrom==='guidePage')guidePage(s.guidePage)
      else if(originalFrom==='unit')unitPage(activeUnit)
      else listing()
      pane.scrollTop=originalScroll
    }
    else if(diagnosticReview&&(view==='unit'||view==='guidePage')){
      const {run,index}=diagnosticReview
      diagnosticReview=undefined
      paperQuestion(run,index)
      const explanation=$('.conceptExplanation')
      explanation.focus({preventScroll:true})
      explanation.scrollIntoView({block:'start'})
    }
    else if(view==='unit'&&conceptReturn?.unit===activeUnit&&conceptReturn.run===s.lessonRun)returnToConcept()
    else if(view==='unit'&&recallFrom===activeUnit)recallPage(activeUnit)
    else if(view==='firstItem')paperSheet(s.paper.original)
    else if(view==='firstSheet')paperSheet()
    else if(fromSprint&&view!=='sprint')sprintPage()
    else if(view==='paperItem'&&s.paper.submitted)paperSheet()
    else if((view==='paperItem'||view==='paperSheet')&&(deskReturn||paperSection(s.paper)==='diagnostic'))home()
    else if(view==='paperItem'||view==='paperSheet')paperHome(s.paper.ids[0]>=201)
    else if(view==='guidePage')guideUnitNumber?guideUnit(guideUnitNumber):guideHome()
    else if(view==='guideUnit')guideHome()
    else if(view==='concept'&&activeUnit)unitPage(activeUnit)
    else if((view==='quiz'||view==='done')&&s.run?.unit)unitPage(s.run.unit)
    else if((view==='quiz'||view==='done')&&fromList){fromList=false;listing()}
    else if(view==='home')closePanel()
    else home()
  }
  function download(data=s){
    const a=document.createElement('a')
    const url=URL.createObjectURL(new Blob([JSON.stringify({book:'yaji-est-1',data})],{type:'application/json'}))
    a.href=url;a.download='Yaji-Exam-'+Date.now()+'.json';root.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  let importToken=0
  function importPapers(state){
    const runs=[state.paper,...Object.values(state.paperSessions||{})].filter(Boolean)
    // Keep the whole mock visible even when the current draft is a separate section.
    const whole=runs.find(run=>paperSection(run)==='all')
    const shown=whole?[whole,...runs.filter(run=>run!==whole)]:runs
    const entries=shown.slice(0,3).map(run=>{
      const time=new Date(run.submitted||run.started)
      const when=Number.isFinite(time.getTime())?time.toLocaleString('zh-CN'):'时间未知'
      const status=run.submitted?'已交卷':'未交卷'
      const dateLabel=run.submitted?'交卷于 ':'开卷于 '
      const answered=run.ids.filter(id=>answeredPaper(run,id)).length
      const paper=run.original||run
      const id=paper.ids.find(id=>id===43||id===213)
      const length=id?(run.original?' · 首卷总结 ':' · 总结 ')+wordCount(paper.answers[id]||'')+' 词':''
      return paperScope(run)+(run.original?' · 订正':'')+'\n'+status+' · 已答 '+answered+'/'+run.ids.length+length+'\n'+dateLabel+when
    })
    if(runs.length>entries.length)entries.push('另有 '+(runs.length-entries.length)+' 份答卷')
    return entries
  }
  async function restore(f){
    const token=++importToken, original=raw
    if(!f||view!=='home')return
    const currentRequest=()=>token===importToken&&original===raw&&writable&&view==='home'&&
      !host.dataset.closing&&dialog.open&&safe()
    if(!writable)return toast('本机无法安全写入，请先导出进度')
    try{
      // Up to six 2,000-character drafts per passage, with JSON escaping.
      if(f.size>5500000)throw Error()
      const text=await f.text()
      if(!currentRequest())return
      const saved=JSON.parse(text)
      if(saved?.version===1&&saved.cards)return toast('常规词书备份请在学习设置中导入')
      if(saved.book!=='yaji-est-1'||!valid(saved.data))throw Error()
      const summary=x=>{
        const counts=[
          [x.courseCards?.length||0,'道课内错题'],
          [Object.keys(x.marks).length,'张已练卡片'],[x.checked.length,'处教材自查'],
          [Object.keys(x.originalDrafts||{}).length,'处教材译稿'],[Object.keys(x.retryDrafts||{}).length,'处重译'],
          [Object.keys(x.verifyDrafts||{}).length,'处复测'],[Object.keys(x.concepts||{}).length,'道已练辨析']
        ]
        const progress=counts.filter(([n])=>n).map(([n,label])=>n+' '+label)
        if(x.courseDraft)progress.push('有错题草稿')
        if(x.run&&x.run.i<x.run.ids.length||x.lessonRun&&x.lessonRun.i<x.lessonRun.indices.length)progress.push('有未完成练习')
        return progress.join('，')
      }
      const [localPaper,...otherLocal]=importPapers(s)
      const [backupPaper,...otherBackup]=importPapers(saved.data)
      const comparePapers=localPaper||backupPaper
      const comparison=comparePapers?
        '【本机】'+(localPaper||'暂无答卷')+'\n\n【备份】'+(backupPaper||'暂无答卷'):
        '【本机】'+(summary(s)||'暂无练习记录')+'\n【备份】'+(summary(saved.data)||'暂无练习记录')
      const otherProgress=comparePapers?[
        ['本机其他进度',summary(s),...otherLocal],['备份其他进度',summary(saved.data),...otherBackup]
      ].filter(([,count,...papers])=>count||papers.length)
        .map(([label,count,...papers])=>'\n\n【'+label+'】'+[count,...papers].filter(Boolean).join('\n'))
        .join(''):''
      if(!confirm('要用备份替换本机的英语期末进度吗？\n\n'+comparison+otherProgress+'\n\n常规词书的记录不受影响。')||!currentRequest())return
      if(!writeSnapshot(saved.data))return
      s=saved.data;home()
      const status=document.createElement('p')
      status.className='restoreStatus'
      status.setAttribute('role','status')
      $('article').prepend(status)
      status.textContent='已恢复期末进度'
    }catch{if(currentRequest())toast('请检查期末进度文件与本机存储，原进度保留')}
  }
  function action(key,keyboard,shortcut=false,control){
    ++importToken
    if(!safe())return
    const [act,arg,detail]=key.split(':')
    if(view==='courseBatch'&&['sprint','exit','home'].includes(act)&&!leaveCourseBatch())return
    if(act.startsWith('course'))return courseAction(act,arg)
    if(['paperResume','paperResult','paperSheet','paperJump','paperChoice','paperSubmit'].includes(act))return paperAction(act,arg)
    switch(act){
      case 'diagnosticUnit':case 'diagnosticGuide':{
        const run=displayedPaper()
        const index=Number(arg)
        if(!run?.submitted||paperSection(run)!=='diagnostic'||!run.ids[index])return
        const question=itemByNumber[run.ids[index]]
        if(act==='diagnosticGuide'&&!question.guidePages.includes(Number(detail)))return
        diagnosticReview={run,index,unit:question.unit}
        return act==='diagnosticUnit'?unitPage(question.unit):guidePage(Number(detail))
      }
      case 'desk':return showShelf(Number(arg))
      case 'direct':return directPractice(arg)
      case 'paper':return paperHome()
      case 'extra':return paperHome(true)
      case 'paperOriginal':
        if(s.paper?.original)return paperSheet(s.paper.original)
        return
      case 'paperStart':return startPaper(arg)
      case 'summaryFollowUp':return summaryFollowUp()
      case 'paperReset':return startPaper(paperSection(s.paper),true)
      case 'showEvidence':case 'nextEvidence':{
        const quotes=[...root.querySelectorAll('.passageText mark')]
        if(!quotes.length||!displayedPaper()?.submitted)return
        const current=quotes.findIndex(mark=>mark.hasAttribute('aria-current'))
        const index=act==='showEvidence'?0:(current+1)%quotes.length
        quotes[current]?.removeAttribute('aria-current')
        const evidence=quotes[index]
        evidence.setAttribute('aria-current','true')
        $('.paperReading').open=true
        const next=$('[data-x="nextEvidence"]')
        if(next)next.textContent=(index+1)+'/'+quotes.length+' 下一处'
        const reader=$('.passageText')
        if(act==='showEvidence')reader.focus({preventScroll:true})
        $('.paperReading').scrollIntoView({block:'nearest'})
        const bounds=evidence.getBoundingClientRect()
        const offset=Math.max(5,(reader.clientHeight-bounds.height)/2)
        reader.scrollTop+=bounds.top-reader.getBoundingClientRect().top-offset
        return
      }
      case 'readingClose':{
        const reading=$('.paperReading')
        if(reading){reading.open=false;reading.querySelector('summary').focus()}
        return
      }
      case 'scope':return scopePage()
      case 'sprint':return sprintPage()
      case 'sprintOpen':
        if(view!=='sprint'&&!(fromSprint&&view==='concept'))return
        if(arg==='concept')return startConcept(0,'sprint')
        if(arg==='reading')return startPaper('206')
        if(arg==='retryReading')return retryPaper(paperSession('206'))
        if(arg==='summary')return startPaper('213',emptySummary(paperSession('213')))
        if(sprintTranslations.some(item=>item.page===arg))return originalPage(arg)
        if(sprintTranslations.some(item=>String(item.practice)===arg))return startPaper(arg)
        return
      case 'guide':return guideHome()
      case 'guideDrafts':{
        const drafts=$('#guideDrafts')
        drafts.focus({preventScroll:true})
        drafts.scrollIntoView({block:'start'})
        return
      }
      case 'guideUnit':return guideUnit(Number(arg))
      case 'guidePage':return guidePage(Number(arg))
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
      case 'coreTypes':return start(compact.slice(0,10))
      case 'coreParts':return start(compact.slice(10))
      case 'recall':return recallPage()
      case 'recallJump':{
        const title=$('#recall'+arg+' h2')
        title.scrollIntoView({block:'start'})
        title.focus({preventScroll:true})
        return
      }
      case 'recallUnit':
        recallFrom=Number(arg)
        return unitPage(recallFrom)
      case 'conceptUnit':
        if(view==='concept'&&$('.conceptResult')&&control)return openConceptUnit(Number(arg),control)
        return
      case 'unit':
        if(view==='home'){
          const link=$('.unitLink[data-x="'+key+'"]')
          if(link)unitReturn={key,top:link.getBoundingClientRect().top}
        }
        return unitPage(Number(arg))
      case 'unitWrite':return start(words.filter(x=>x.unit===Number(arg)&&isWriting(x)),true,s.mode,Number(arg))
      case 'unitRead':return start(words.filter(x=>x.unit===Number(arg)&&!isWriting(x)),true,s.mode,Number(arg))
      case 'unitTranslate':return start(lines.filter(x=>x.unit===Number(arg)),true,'en',Number(arg))
      case 'unitTranslateBack':return start(lines.filter(x=>x.unit===Number(arg)),true,'zh',Number(arg))
      case 'quickConcept':return startConcept(0,'sprint')
      case 'concept':return startConcept(Number(arg))
      case 'advanced':case 'mistakes':case 'recheck':return startConcept(0,act)
      case 'conceptRetry':return startConcept(Number(arg),'mistakes')
      case 'conceptRetryGroup':{
        if(view!=='concept'||!$('.conceptResult'))return
        const r=s.lessonRun
        const indices=r.indices.filter((index,i)=>conceptAt(r,i).question.correct!==r.choices[i])
        if(!indices.length)return
        s.lessonRun={unit:r.unit,kind:'mistakes',indices,i:0,choices:[]}
        save()
        return conceptQuiz()
      }
      case 'conceptResume':
        return conceptQuiz()
      case 'conceptAnswer':return answerConcept(Number(arg))
      case 'conceptNext':
        if(view!=='concept'||!s.lessonRun||s.lessonRun.choices.length!==s.lessonRun.i+1)return
        s.lessonRun.i++;save();return conceptQuiz()
      case 'flaggedDrafts':
        kind='l';scope='all';filter='issues';query='';scroll=0
        return listing()
      case 'retryDraft':return originalPage(arg,'retry')
      case 'verifyDraft':return originalPage(arg,'verify')
      case 'draftMode':
        if(view==='original'){
          originalPage(s.lastOriginal,arg)
          $('.originalDraft [aria-pressed="true"]').focus({preventScroll:true})
        }
        return
      case 'original':return originalPage(arg)
      case 'checkPage':{
        if(!['unit','guidePage','original'].includes(view)||!pages.some(x=>x.id===arg))return
        if(s.checked.includes(arg))s.checked=s.checked.filter(id=>id!==arg)
        else s.checked.push(arg)
        save()
        const button=$('[data-x="checkPage:'+arg+'"]')
        button.textContent=s.checked.includes(arg)?'已核对':'标记核对'
        button.classList.toggle('soft',s.checked.includes(arg))
        return
      }
      case 'weak':return startReview(true)
      case 'due':return startReview()
      case 'retry':return start(s.run.ids.filter((id,i)=>s.run.grades[i]!==2).map(id=>byId[id]),false,s.run.dir,s.run.unit||0,continuation())
      case 'reverse':
        if(view!=='done'||!s.run.ids.every(id=>isSentence(byId[id])))return
        s.mode=s.run.dir==='zh'?'en':'zh'
        return start(s.run.ids.map(id=>byId[id]),false,s.mode,s.run.unit||0)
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
      case 'more':return start(continuation(),true,s.run.dir,s.run.unit||0)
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
      case 'exportCopy':if(recovery)download(recovery);return
      case 'useCopy':return chooseProgress(true)
      case 'keepLocal':return chooseProgress(false)
      case 'backup':{
        const target=$('[data-x="export"]')
        target.focus({preventScroll:true})
        pane.scrollTo({top:pane.scrollHeight,behavior:quiet()?'instant':'smooth'})
        return
      }
      case 'export':return download()
      case 'import':$('input[type=file]').click();return
    }
  }
  dialog.addEventListener('submit',e=>{
    if(e.target.id!=='guideSearch')return
    e.preventDefault()
    guidePage(Number($('#guidePage').value))
  })
  dialog.addEventListener('input',e=>{
    if(view==='courseForm'&&e.target.closest('.courseForm')){
      s.courseDraft={...courseFields(),index:courseEditing}
      return save({kind:'course',id:courseEditing,...s.courseDraft})
    }
    if(e.target.id==='lookup'){query=e.target.value;drawList()}
    else if(view==='original'&&e.target.matches('textarea[data-dir]')){
      const mode=e.target.dataset.stage
      const id=s.lastOriginal,dir=e.target.dataset.dir
      const text=e.target.value.slice(0,2000)
      setTranslationDraft(s,mode,id,dir,text)
      if(mode==='verify'){
        const compare=$('#compare-'+dir)
        if(compare){
          compare.hidden=!text.trim()
          if(compare.hidden)compare.open=false
        }
      }
      save({kind:'translation',mode,id,dir,text})
    }
    else if(e.target.id==='paperDraft'&&view==='paperItem'&&!s.paper.submitted){
      const text=e.target.value.slice(0,6000),id=s.paper.ids[s.paper.i]
      s.paper.answers[id]=text
      const count=$('#paperCount')
      if(count){
        const words=wordCount(text)
        count.textContent=words+' 词'
        const summary=$('#summaryLength')
        if(summary)summary.textContent=summaryLength(words)
      }
      save({kind:'paper',id,text})
    }
    else if(e.target.id==='response'&&current()&&!s.run.revealed){s.run.draft=e.target.value.slice(0,800);save()}
  })
  dialog.addEventListener('change',e=>{
    if(view==='original'&&e.target.matches('[data-issue]')){
      if(!safe())return
      const id=s.lastOriginal
      const issues=Array.from(root.querySelectorAll('[data-issue]:checked'),input=>input.dataset.issue)
      s.draftIssues??={}
      if(issues.length)s.draftIssues[id]=issues
      else delete s.draftIssues[id]
      save()
      return
    }
    if(e.target.matches('.courseChecks input')){
      if(!safe()||view!=='sprint')return
      const course=Number(e.target.dataset.course)
      const checked=new Set(s.sprintCourses)
      if(e.target.checked)checked.add(course)
      else checked.delete(course)
      s.sprintCourses=[...checked].sort()
      const top=pane.scrollTop
      save()
      sprintPage()
      pane.scrollTop=top
      $('[data-course="'+course+'"]').focus({preventScroll:true})
      return
    }
    if(e.target.matches('.selfGrade input')){
      const r=s.paper,q=itemByNumber[r.ids[r.i]]
      const i=e.target.dataset.criterion,grade=Number(e.target.value)
      if(!r.submitted||!q.rubric?.[i]?.levels[grade]||!answeredPaper(r,q.id))return
      r.selfGrades??={}
      r.selfGrades[i]=grade
      save()
      $('.selfGrade output').textContent=gradeSummary(q,r)
      return
    }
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
      // Navigation can replace a button with another at the same coordinates.
      // Allow deliberate successive navigation, retaining double-tap protection
      // for choices, grading, submission and reset.
      lastTap={t,x:e.clientX,y:e.clientY,key:b.dataset.x}
      const selectingExtra=p?.key==='extra'&&t-p.t>=190&&b.closest('#extra')
      const turningPaper=p?.key.startsWith('paperJump:')&&b.dataset.x.startsWith('paperJump:')&&
        p.key!==b.dataset.x&&t-p.t>=190
      const answeringAfterReading=p?.key==='readingClose'&&b.dataset.x.startsWith('paperChoice:')
      if(!answeringAfterReading&&!selectingExtra&&!turningPaper&&p&&t-p.t<250&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<(e.pointerType==='mouse'?16:22))return
    }
    action(b.dataset.x,!e.detail,!!b.closest('.lead'),b)
  })
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.isComposing||e.keyCode===229){if(e.key==='Escape')e.preventDefault();return}
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.key==='Escape'){e.preventDefault();if(e.target.id==='lookup'&&query){e.target.value=query='';drawList();return}return back()}
    if(view==='home'&&e.target.closest('.deskTabs')){
      const n=deskTabs.length
      const dest={ArrowLeft:(deskIndex+n-1)%n,ArrowRight:(deskIndex+1)%n,Home:0,End:n-1}[e.key]
      if(Number.isInteger(dest)){e.preventDefault();showShelf(dest);return}
    }
    if(view==='courseQuiz'&&!e.target.closest('button')){
      const next=courseShown?({'1':'courseAgain','2':'courseKnown'})[e.key]:
        (e.key==='Enter'||e.key===' '?'courseReveal':null)
      if(next){e.preventDefault();action(next,true)}
      return
    }
    if(view!=='quiz'||e.target.closest('button,.checks')||e.target.matches('textarea'))return
    if(e.key==='Enter'||(e.key===' '&&!e.target.matches('input'))){
      e.preventDefault()
      if(!s.run.revealed)reveal()
      else if(isWriting(current()))grade(0,true)
    }else if(s.run.revealed&&!isWriting(current())&&/^[123]$/.test(e.key))grade(Number(e.key)-1,true)
  })
  dialog.addEventListener('cancel',e=>{e.preventDefault();back()})
  const events=new AbortController()

  let releaseBookPal
  events.signal.addEventListener('abort',()=>releaseBookPal?.(),{once:true})
  function bindBookPal(button){
    if(!button)return
    const life=new AbortController(),{signal}=life
    const media=motion||matchMedia('(prefers-reduced-motion: reduce)')
    const gaze=button.querySelector('.bpGaze')
    let frame=0,x,y,rest,turn
    function reset(){
      cancelAnimationFrame(frame)
      frame=0
      clearTimeout(rest)
      clearTimeout(turn)
      gaze.style.transform=''
      button.classList.remove('bpTurn')
    }
    function glance(){
      frame=0
      const r=button.getBoundingClientRect()
      if(!r.width||!r.height)return
      const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2
      const d=Math.max(r.width*.24,Math.hypot(dx,dy))
      gaze.style.transform='translate('+(dx*4/d).toFixed(1)+'px,'+(dy*3.4/d).toFixed(1)+'px)'
      clearTimeout(rest)
      rest=setTimeout(()=>gaze.style.transform='',1150)
    }
    function point(e){
      if(media.matches||button.classList.contains('bpSleep')||e.isPrimary===false)return
      if(e.type==='pointermove'&&e.pointerType==='touch'||e.type==='click'&&!e.detail)return
      x=e.clientX
      y=e.clientY
      if(!frame)frame=requestAnimationFrame(glance)
    }
    dialog.addEventListener('pointermove',point,{signal,passive:true})
    dialog.addEventListener('click',point,{signal,capture:true})
    button.addEventListener('click',()=>{
      if(button.classList.contains('bpTurn'))return
      button.classList.add('bpTurn')
      turn=setTimeout(()=>button.classList.remove('bpTurn'),1450)
    },{signal})
    media.addEventListener?.('change',()=>{
      reset()
      dialog.toggleAttribute('data-quiet',quiet())
    },{signal})
    const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
      button.classList.toggle('bpSleep',!entry.isIntersecting)
      if(!entry.isIntersecting)reset()
    },{root:pane}):null
    observer?.observe(button)
    return ()=>{life.abort();observer?.disconnect();reset()}
  }
  window.addEventListener('beforeunload',e=>{
    if(view==='courseBatch'&&$('#courseBatchText').value.trim()){
      e.preventDefault()
      e.returnValue=true
    }
  },{signal:events.signal})
  window.addEventListener('pagehide',stopAudio,{signal:events.signal})
  window.addEventListener('pageshow',safe,{signal:events.signal})
  window.addEventListener('storage',()=>safe(),{signal:events.signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();else safe()},{signal:events.signal})
  dialog.addEventListener('close',()=>events.abort(),{once:true})
  try{window.speechSynthesis?.getVoices()}catch{}
  dialog.showModal()
  pane.innerHTML='<article><p class="plan">正在读取期末进度…</p></article>'
  startWithRecovery()
}
