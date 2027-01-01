const prefix = 'vocabulary-garden:' + self.registration.scope + ':'
// Rebuilds can share module URLs. Stage them outside the active cache so
// an interrupted install cannot mix new files with the previous release.
const shellRevision = /* shell revision */ ''
const cacheName = prefix + 'app-v37tide24pages1' + shellRevision
// A changed pack must receive a new filename. The other downloads stay valid.
const audioCache = prefix + 'audio-v1'
const sentenceCache = prefix + 'sentences-v1'
const shell = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'exam.js',
  'startup.js',
  'data/starter.json',
  'tide.js',
  'buddy.js',
  'appearance.js',
  'engine.js',
  'sound.js',
  'storage.js',
  'cloud/panel.mjs',
  'cloud/profile.mjs',
  'cloud/auth.mjs',
  'cloud/access.mjs',
  'cloud/project.mjs',
  'cloud/rpc.mjs',
  'cloud/sync.mjs',
  'cloud/vendor/supabase.js',
  'manifest.webmanifest',
  'data/words.json',
  'data/uk.tsv',
  'data/audio.json',
  'data/voice-us.json',
  'data/voice-gb.json',
  'data/lines-us.json',
  'data/lines-gb.json',
  'assets/field.webp',
  'assets/chestnut-body.webp',
  'assets/chestnut-face.webp',
  'assets/chestnut-foot.webp',
  'assets/chestnut-left.webp',
  'assets/chestnut-paw.webp',
  'assets/chestnut-right.webp',
  'assets/chestnut-sprig.webp',
  'assets/daisy-body.webp',
  'assets/daisy-face.webp',
  'assets/daisy-foot.webp',
  'assets/daisy-left.webp',
  'assets/daisy-paw.webp',
  'assets/daisy-right.webp',
  'assets/daisy-sprig.webp',
  'assets/reader-book.webp',
  'assets/moon.webp',
  'assets/DMSerifText.woff2',
  'assets/Nunito.woff2',
  'assets/bud.png',
  'assets/covers.webp',
  'assets/mark.png',
  'assets/pwa192.png',
  'assets/pwa512.png',
  'assets/icons.svg',
  'assets/budRegular.woff2',
  'assets/budBold.woff2',
  'assets/spell.png',
  'assets/listen.png',
  'assets/random.png',
  'assets/errors.png',
  'assets/blank.png',
  'SOURCES.md',
]
// Preload replacements only for voice packs a learner already downloaded.
// Wait for all active loads if any pack fails. The current worker stays active.
const voiceUpdates = {
  "garden-gb-315dd4ae3fff85ac.bin": [
    "garden-gb-3ffdd6248af1dc7b.bin",
    "3ffdd6248af1dc7b5d5394c400e66db4ef281c22052d93fa5e4720a68ad6758e"
  ],
  "garden-gb-f03f85621f5594a9.bin": [
    "garden-gb-15039f9043027db7.bin",
    "15039f9043027db7b9c62d64dcd8c07f25086b52f3d1227a693edb163079e61a"
  ],
  "garden-gb-05ce0e78eb78474a.bin": [
    "garden-gb-5857a054d5ccac35.bin",
    "5857a054d5ccac35cea49cf52082ba4dfae21fb1e5c374de0d9f0ee0b9ec8baf"
  ],
  "garden-gb-1666bf9edf304cc8.bin": [
    "garden-gb-f6f9065e14a25241.bin",
    "f6f9065e14a25241751fe7e824dc6d8ffcc4c5c63d085eef405e16a79822a2be"
  ],
  "garden-gb-2603df617e82e0dc.bin": [
    "garden-gb-daf219e29fb313fc.bin",
    "daf219e29fb313fcca4e2ef6d7024f8f189ad9c10aeb7fe5e51bf95c7cce9df4"
  ],
  "garden-gb-2e4b348eadb9a8e9.bin": [
    "garden-gb-1b745526d7030b02.bin",
    "1b745526d7030b02886d9f632ac34e219238a24b438c608b94e0f1e2a2bc191b"
  ],
  "garden-gb-331446d496129ca4.bin": [
    "garden-gb-01bab0a2ea55f343.bin",
    "01bab0a2ea55f3435845c910c8cc9e236c6a663bccd438474949579807b3cfa4"
  ],
  "garden-gb-425b8686540195bb.bin": [
    "garden-gb-2f1c1825357bf276.bin",
    "2f1c1825357bf27648ac87bfc5ba8fdb073f8b7feff11b3e28532ec1f479d376"
  ],
  "garden-gb-43f4afc1d4765950.bin": [
    "garden-gb-d72e23214e806505.bin",
    "d72e23214e8065055001fbab9e458d9c88c4f2a21368e310f3a5c01fa6ea64ef"
  ],
  "garden-gb-44702557d2346c41.bin": [
    "garden-gb-41254486a871c6ac.bin",
    "41254486a871c6aca39cc4683062492be73383d9edf3d645f800d92261dab8bf"
  ],
  "garden-gb-46c26b9e10c7359d.bin": [
    "garden-gb-01c2a7e4c2aebc5b.bin",
    "01c2a7e4c2aebc5b4c06ab2f7eea685401bbbb09a0e15ae8a958fee4f18e4021"
  ],
  "garden-gb-4bdc4fe5c500e272.bin": [
    "garden-gb-ab770757a36a1e5d.bin",
    "ab770757a36a1e5d50f54d4a4bfb09d5d831bc818ce711b3a4e4f16d7cda3610"
  ],
  "garden-gb-4d653509d2230e24.bin": [
    "garden-gb-69d4aeef7bf97dce.bin",
    "69d4aeef7bf97dce55efdac474ac62f03fa765b5855c6436b1c88a325cd9bf2b"
  ],
  "garden-gb-5acf269428212c08.bin": [
    "garden-gb-3b72e37d621bd072.bin",
    "3b72e37d621bd07274a7ec22661dbe294ee852ce96558ffc0f5268ea3cd98d8f"
  ],
  "garden-gb-5d556b7f60400851.bin": [
    "garden-gb-c6bdcd4037d0b110.bin",
    "c6bdcd4037d0b11003b91db0bebb2b3bc1c73f7294ba561848909754d3434758"
  ],
  "garden-gb-64204ced37e229a5.bin": [
    "garden-gb-8311bb7242e2e1c1.bin",
    "8311bb7242e2e1c1c71b8c75d2e35f03cb3f5e1d831cd940424abcd8b479f05f"
  ],
  "garden-gb-662e6a763712ddc0.bin": [
    "garden-gb-e46d18d40e7a9d37.bin",
    "e46d18d40e7a9d376202332d2787996a411829a52321ab0636e5efb806b78ccb"
  ],
  "garden-gb-6d29718c93e3cbd8.bin": [
    "garden-gb-5936f526c6acbc1d.bin",
    "5936f526c6acbc1d8db1f2a356b87eef66ac3e605ac8a0474ba7202eae679c9f"
  ],
  "garden-gb-701975a8d396a923.bin": [
    "garden-gb-90ef1b7e32398b3d.bin",
    "90ef1b7e32398b3d25d4292af419197cb348e8b2fadb2477c6f62f9b597bb7b9"
  ],
  "garden-gb-8e7d37e5d2f6f2c3.bin": [
    "garden-gb-df5db808e315914e.bin",
    "df5db808e315914e4d487b03061e71c1a0f1382507cc82e4dc7dc4726a897549"
  ],
  "garden-gb-ac6e0b70fc3aaa03.bin": [
    "garden-gb-eace52709d42e66e.bin",
    "eace52709d42e66ead8c9427fc2269af01e026662b8df5e56267106832afee09"
  ],
  "garden-gb-b1b0f86edd9220eb.bin": [
    "garden-gb-2a87a00968b59034.bin",
    "2a87a00968b59034efc21d9f940960b0c905e73bd13627ff2edeebcd505061dc"
  ],
  "garden-gb-b603fd5fe4776a73.bin": [
    "garden-gb-1c450a860c540ebf.bin",
    "1c450a860c540ebfc91d8bb115f8b9a075c12169dc2fd3483b7481a0d6c2ed27"
  ],
  "garden-gb-bf5591f2d8561f4e.bin": [
    "garden-gb-9e95c2728ac536f2.bin",
    "9e95c2728ac536f2e891a89e52e8168802dab7f10719eebcee90ec62fb5442ae"
  ],
  "garden-gb-c075f6942d82b759.bin": [
    "garden-gb-a68b70b1b786d4f8.bin",
    "a68b70b1b786d4f80a015e7c772795c91954c4cb435e6841a5111642a9fc7c93"
  ],
  "garden-gb-c5b62bbf5f3421c8.bin": [
    "garden-gb-5cda579e4e646bb6.bin",
    "5cda579e4e646bb6e1963e2e166874c221ce620e16d7259abc9694e288bccf1c"
  ],
  "garden-gb-ca8f95dd639dfeac.bin": [
    "garden-gb-59f1f6e9de5b00ca.bin",
    "59f1f6e9de5b00ca6d79567cf5a0663d576e9a422e2f683370b1399b1da5fb21"
  ],
  "garden-gb-d1a5056318ee19fd.bin": [
    "garden-gb-ab2c9332dc6ecd15.bin",
    "ab2c9332dc6ecd151182f50564e14dc3d2787d9384ec24ea55bd3be69f930159"
  ],
  "garden-gb-dc16cd1124c61df1.bin": [
    "garden-gb-94c9281ec33f9b37.bin",
    "94c9281ec33f9b372cad011275b6bb8fc51fc46840f2643b18c193e3986fb8cc"
  ],
  "garden-gb-de2166543e39baa2.bin": [
    "garden-gb-ea8b054d304308b8.bin",
    "ea8b054d304308b88fa96e528eede6aa13e930561cf72677f7d67fff948faca5"
  ],
  "garden-gb-e85e08d6331ec232.bin": [
    "garden-gb-2ccfdaf779531d3e.bin",
    "2ccfdaf779531d3ef47abf0ac2e26b0550adcc5628674ad55d19420a31a4375e"
  ],
  "garden-gb-eaff382bfe0f1e9d.bin": [
    "garden-gb-be10f044e66e7c43.bin",
    "be10f044e66e7c433c3598e62b7deb5ddb1a5b72bf9faa47e52f5445450b5de2"
  ],
  "garden-gb-ee3194069f3c2f18.bin": [
    "garden-gb-037a8c055b2d2e2d.bin",
    "037a8c055b2d2e2d3d1e1ff14855c75be12e5c0c49cd65ee9612ee66b0e751f1"
  ],
  "garden-gb-f04a46916eff6b74.bin": [
    "garden-gb-cae2f3f837958d89.bin",
    "cae2f3f837958d894ea6e84082958fcb3e1bc4fcafb9c73bc549cbc6c8c7565a"
  ],
  "garden-gb-f6ea383cfa7928e3.bin": [
    "garden-gb-c3dde2bf12d00e32.bin",
    "c3dde2bf12d00e32cac9aa0e969e05db06e63240b0d4fe3031d9491532c6674f"
  ],
  "garden-gb-f9659cfb9a8a7e93.bin": [
    "garden-gb-2a3a436b3b2c00bd.bin",
    "2a3a436b3b2c00bd65361789993dc8e77a032324a2693134593e5bc7c707a917"
  ],
  "garden-us-153c9aee8ba6a8f0.bin": [
    "garden-us-d8f0effee0dd0e8f.bin",
    "d8f0effee0dd0e8f84908a829ba8f06d2dc0f3fed3fd816cc218edf8a218c454"
  ],
  "garden-us-4487199765ca54fa.bin": [
    "garden-us-7f1e167636f6ce24.bin",
    "7f1e167636f6ce248de838816878328a240e44efe8de6d4a9b179140a2017f80"
  ],
  "garden-us-50af9eb8ffa0df8f.bin": [
    "garden-us-2a9a246d6dcbbec2.bin",
    "2a9a246d6dcbbec2ac5c6bf6e181d18e8f01d56bb18cddd72c4f1abcb95da51b"
  ],
  "garden-us-91d9acd40ddafe4c.bin": [
    "garden-us-6b24595d3fbab925.bin",
    "6b24595d3fbab925bc46c609d4cb87fef070a96983a02a573c7a691c1a136b14"
  ],
  "garden-gb-07972b8c649fdb1c.bin": [
    "garden-gb-d72e23214e806505.bin",
    "d72e23214e8065055001fbab9e458d9c88c4f2a21368e310f3a5c01fa6ea64ef"
  ],
  "garden-us-cee468335cf12b1a.bin": [
    "garden-us-6bb6742b38b06468.bin",
    "6bb6742b38b06468a6f60acda746a2c837875ad2f39d1d325e72737e9c0ee234"
  ],
  "garden-us-78eeb75092fe60fd.bin": [
    "garden-us-c2d99c6389b55313.bin",
    "c2d99c6389b5531381262b66687ed37aa7c8d6a2715ffd5d462871097f8e3129"
  ],
  "garden-us-0a3b365ec17f1898.bin": [
    "garden-us-9e5b27dd34a45216.bin",
    "9e5b27dd34a45216a6d4dacff47a2c8eac3327c88766a8471acb0da655896a2c"
  ],
  "garden-us-005a61ef87f00029.bin": [
    "garden-us-0a4c7fcb9fc22718.bin",
    "0a4c7fcb9fc22718bb4b0bac32f14fb6242d18bc44ab529b4683b418c768eb29"
  ],
  "garden-us-2ae2d8512d79ed9b.bin": [
    "garden-us-cfbe670a89e64056.bin",
    "cfbe670a89e6405681584935d09093b55da65cd77bc16aa60fa1d7efc76baf38"
  ],
  "garden-us-7ca2933d6aa53ab3.bin": [
    "garden-us-ffa3bad49cab19db.bin",
    "ffa3bad49cab19dbc0768125b2a71afc7cf0d640a6cc390ed03895f212df8aab"
  ],
  "garden-us-682c1f3a7d335625.bin": [
    "garden-us-61395f0aeac2ef48.bin",
    "61395f0aeac2ef48e4c8f84fa4a6d76b3c7ed543fe25ab197b39626b1a3db7a7"
  ],
  "garden-us-3cba9482c2751d97.bin": [
    "garden-us-3c6cca4daa50fbff.bin",
    "3c6cca4daa50fbfff264d726cc332dd136394a400f70f69b9479b3b478df856f"
  ],
  "garden-us-300a455825feb9c2.bin": [
    "garden-us-1ed63e8cea0c0fe0.bin",
    "1ed63e8cea0c0fe0a4d46d735f00db6b09fda224646bdafdf70fe40b9d5eb59d"
  ],
  "garden-us-247b29d4315ba3b4.bin": [
    "garden-us-81beed93afe1c160.bin",
    "81beed93afe1c1608406d69966ce0fea9273b6e050d4fae12c04ca2d0a3fd29f"
  ],
  "garden-us-f7ce5559b8ddaf2d.bin": [
    "garden-us-f9a0e55d3bf674a2.bin",
    "f9a0e55d3bf674a25f1c6d0d7b0eede7c2dff670b536b5915e169377e90ac1ec"
  ],
  "garden-us-365d467e27639755.bin": [
    "garden-us-428b920f01dd4dd4.bin",
    "428b920f01dd4dd433828d954ad619cf2edc5db8d5962f6b5d70e2c71ee79658"
  ],
  "garden-us-2e0948fa0e1795cf.bin": [
    "garden-us-b00faed89ecf81bd.bin",
    "b00faed89ecf81bd483b71d9f7c209dacad84287f2bc234219a028148f2ae0b4"
  ],
  "garden-us-954f5c209ce30d14.bin": [
    "garden-us-da0e73b9c2cbe55c.bin",
    "da0e73b9c2cbe55c04732f87b188db6e9d06b328ee4a99400b324d4077b71783"
  ],
  "garden-us-04852d577e1ee9f2.bin": [
    "garden-us-d249d2a24514db50.bin",
    "d249d2a24514db50e3d558e825e3f2d473728d9f9036cf5c5d4317466ba24d3e"
  ],
  "garden-us-631d8dde3b0adb29.bin": [
    "garden-us-db985cb75cc2d504.bin",
    "db985cb75cc2d5043bd3241fae5c4af91b5616e305ebdcacf714d579330a5075"
  ],
  "garden-us-2a83dd9260189686.bin": [
    "garden-us-4ebb6fb3dd910e8c.bin",
    "4ebb6fb3dd910e8c7fba61c650add40a84026712be0fd491ecbcfe56741de111"
  ],
  "garden-us-cd0e87b73b93a1db.bin": [
    "garden-us-c965dc22af0a3141.bin",
    "c965dc22af0a31412e2f0ea0158fb69568794667583d16418c813bb4d6780690"
  ],
  "garden-us-b0e75f0fa6b60f70.bin": [
    "garden-us-e7edc22d16c03258.bin",
    "e7edc22d16c032589ae3c2b1bb39ac165119c48a34683fa301d4e6e232a51709"
  ],
  "garden-us-eb80b413803f214f.bin": [
    "garden-us-e5ca4a497a8ff8c7.bin",
    "e5ca4a497a8ff8c7fe21049301d974f21ca5472dd8bfe8e6a467b939d9ccd889"
  ],
  "garden-us-a55c332c2c5d2ffd.bin": [
    "garden-us-c82dce245076e687.bin",
    "c82dce245076e687fe813513b82edccd2d6badd8e88a07039d97bac996ca9fad"
  ],
  "garden-us-60b7d545dbfb316a.bin": [
    "garden-us-e22c24f5cdc3a5e6.bin",
    "e22c24f5cdc3a5e66b40db1c0260a1eab0db02023561f18a3ee222c302e82c61"
  ],
  "garden-us-f1cbc76dfb49fb96.bin": [
    "garden-us-6239ca279085ae26.bin",
    "6239ca279085ae26536f094b534c354f660cc8592f8a8cd20553b818e14a15ca"
  ],
  "garden-us-94a75509711e8e40.bin": [
    "garden-us-39bbe33271012205.bin",
    "39bbe33271012205d695b013789871eee380c18bcfa3dd1f633cae7db2c1763d"
  ],
  "garden-us-ca972cbe68ecfc9d.bin": [
    "garden-us-1da9a3608a372e53.bin",
    "1da9a3608a372e53fb1e885aaa2bddba0b66c25e2a9118d5e73f2db8c6889080"
  ],
  "garden-us-04b827499d4cc77c.bin": [
    "garden-us-7d7717b9b359cd12.bin",
    "7d7717b9b359cd1277cda37c3dcf28debba632d208f965d3d965c4541e5f5f66"
  ],
  "garden-us-cb43bed932a68ac4.bin": [
    "garden-us-a6f9dbc6cbf17706.bin",
    "a6f9dbc6cbf17706e79da48fd35c8f70fb0b25f9d72b1838b5be8d389d0e5394"
  ],
  "garden-us-d09e18706b86b778.bin": [
    "garden-us-f8465e7afcc0e6a6.bin",
    "f8465e7afcc0e6a6fc6d5a8c7b7d42ae3efec982d3710a340f406708d647a073"
  ],
  "garden-us-c6cd3b6166838537.bin": [
    "garden-us-35b1ebf9466d5c20.bin",
    "35b1ebf9466d5c20dbaadd37e0ab3b37261f5a2dde1b78c89bb4b28808dac71b"
  ],
  "garden-us-0272fdb62a1d1c14.bin": [
    "garden-us-40eab26f98dbfbfd.bin",
    "40eab26f98dbfbfd2b2c58ed5f44221b8f9c6db9d51f1736241d0a80b669e925"
  ],
  "garden-us-6e06b9dac937567f.bin": [
    "garden-us-ddc93f36260f8ae9.bin",
    "ddc93f36260f8ae9cc20a4922b216dbce1655ac40cdf57029146c3519b456219"
  ],
  "garden-us-056df014fe4e318c.bin": [
    "garden-us-ada4c5058ba4720a.bin",
    "ada4c5058ba4720abec2b3b2e235dd57313053ff6c38835dea00b74a423c4947"
  ],
  "line-us-f7a7bda0c3b0d3ff.bin": [
    "line-us-cd193adb2aa21c98.bin",
    "cd193adb2aa21c9831251002c8717320169a696e2e049fc538cbf586c44b64e6"
  ],
  "line-us-df1029ba2d97a752.bin": [
    "line-us-e795fb4081fcac18.bin",
    "e795fb4081fcac18d7d4d708d394d0205b744da57bed98cbfa9f1381463537fc"
  ],
  "line-us-79aad45952157347.bin": [
    "line-us-eae7590abba1fd09.bin",
    "eae7590abba1fd097b476e6431d98304e632086e8802c78b70607bfab4818965"
  ],
  "line-us-37daaeaa89c07051.bin": [
    "line-us-a79b9d0350c27989.bin",
    "a79b9d0350c27989141bf1afb24f5ce0edf36d8cb40d3e4b8cde3a0d80badb39"
  ],
  "line-us-42fb99a749095b02.bin": [
    "line-us-38dcaade425c9e81.bin",
    "38dcaade425c9e811a541cc98107c833b84f811d14f1e3bd92bb19f9dcc77fbd"
  ],
  "line-us-601de58d86c1d8d2.bin": [
    "line-us-f2a29b7d8ac5a9ad.bin",
    "f2a29b7d8ac5a9ad2261722c4fc3bfa9b8dcdede6e15b2f928b31f36696a7819"
  ],
  "line-us-5c4b00de9c3e3456.bin": [
    "line-us-79216128c3059c4d.bin",
    "79216128c3059c4d74dc7f9aa5c5f0daefc288c01933f92bd0773d4dcf6ac85c"
  ],
  "line-us-cba6c8d08f7e180d.bin": [
    "line-us-df036713c5f99c76.bin",
    "df036713c5f99c767368fe805e398a03bb6df9ecd16d86b13f478b0e0ce0ca7e"
  ],
  "line-us-5f563c739ef7c17c.bin": [
    "line-us-5f663c0cc7910d7c.bin",
    "5f663c0cc7910d7c3f930a9aee1cb0dab24e038a506ad6215f0f9920dbbbd632"
  ],
  "line-us-dcb5b7e8dab2d4f1.bin": [
    "line-us-bd8430d3a125d3c9.bin",
    "bd8430d3a125d3c93f6b57b8f16591b020862ffa206cae3d54e12268d2a29dc9"
  ],
  "line-us-89969811f8ebc302.bin": [
    "line-us-c64a8ac9a890ffa2.bin",
    "c64a8ac9a890ffa23b1e56f2508d30a28e923e8c83d74773a1d4f078d620360a"
  ],
  "line-us-efb08350cc0933fc.bin": [
    "line-us-95c11e41262e8bf0.bin",
    "95c11e41262e8bf032f7e75ba5788a2a4267c83b63bebac7b040215029ffa72a"
  ],
  "line-us-e1059ea2124cd057.bin": [
    "line-us-631b32a6bb4db4a0.bin",
    "631b32a6bb4db4a0cb51f8f49a7a560dcab35c178d0fd14495eccb3fbd9f1400"
  ],
  "line-us-b7415149f8ab598a.bin": [
    "line-us-2a9c0296829350c9.bin",
    "2a9c0296829350c9eb74ccb202922b6e223c91762365dc8550e3aa12c990d5f2"
  ],
  "line-us-d73a0dc4abd1ca42.bin": [
    "line-us-6c202b3dd86a707e.bin",
    "6c202b3dd86a707ed50117a5421542c776f56cd6fdfec36d0a4ce4dc24191861"
  ],
  "line-us-72d5ef6437406263.bin": [
    "line-us-3ac10ae975acbfb2.bin",
    "3ac10ae975acbfb2a6cdeb988029c9d6a429093ff6ce107a4dfc9b82e4e7c5c3"
  ],
  "line-us-56fac567a300d9d5.bin": [
    "line-us-81d92744085be83f.bin",
    "81d92744085be83f24cc607829d9ae69cb31db26e4eef01dd991070977634d90"
  ],
  "line-us-f51833461e9dd63e.bin": [
    "line-us-6d952cdea016b6b2.bin",
    "6d952cdea016b6b289d27ab63a852a96c9ab3df59e993c058581c3f3be701a65"
  ],
  "line-us-1e2945352b3ae204.bin": [
    "line-us-f03ab7fb10b54d8b.bin",
    "f03ab7fb10b54d8b6f98d845ec8375ea67f887cd8a0e5cc62a593f50f8708575"
  ],
  "line-us-912ab9b86602fe3a.bin": [
    "line-us-b0ddea48cbed190c.bin",
    "b0ddea48cbed190c8b5811e2f6eae9fb1676928823f79a73001e2593ad37a424"
  ],
  "line-us-831f6df4966ecee0.bin": [
    "line-us-2995ab783af797c6.bin",
    "2995ab783af797c6ee6b7ac5e7b0f704982cddc3c4f4fa4d5aaa71187fb44185"
  ],
  "line-us-72a0ec83fc0d990c.bin": [
    "line-us-2f2e1efdce5843c6.bin",
    "2f2e1efdce5843c6b2e9fb5b6baee9e016b789efc48da0d708d49ca380545ed7"
  ],
  "line-us-0e94de14ab7248d5.bin": [
    "line-us-a94609b587eb9e61.bin",
    "a94609b587eb9e61ddff619745ddf0e1d32b133fff2d140ce988787ef5647483"
  ],
  "line-us-72b859e38e708e09.bin": [
    "line-us-5368cc68d45bdddc.bin",
    "5368cc68d45bdddc150d2f5683cf89a1ff97cfd589fb5ce4c9ac4c9ee45b4670"
  ],
  "garden-gb-75934434e352e131.bin": [
    "garden-gb-cc1002d3b20bb799.bin",
    "cc1002d3b20bb7998dae842a8808887b2c167cb6239d81b1617e513522dd5b8f"
  ],
  "garden-gb-6fa63283c80959f8.bin": [
    "garden-gb-ec5d521adde984d0.bin",
    "ec5d521adde984d08157c941c4ae4b955cf15efb3cd8df12eadd4c115a21ce9f"
  ],
  "garden-gb-b3bcc63c06c190d3.bin": [
    "garden-gb-f70974a8efb89b2e.bin",
    "f70974a8efb89b2e5f402d723a2e096f8be81c6e6a837405e0ca6dea6e5558bd"
  ],
  "garden-gb-f5c1bec49296cf78.bin": [
    "garden-gb-f95edc1b64c0a9dc.bin",
    "f95edc1b64c0a9dc0b50f398a797a5cce5066cf4cc4bf034bae9caa38dc89f85"
  ],
  "garden-gb-4ff8e72ae9754e83.bin": [
    "garden-gb-73ec3a5c8f23073b.bin",
    "73ec3a5c8f23073bec17e46d1eb9dc11e180b5598b52f0f2425047beadffffb3"
  ],
  "garden-gb-6b2126b1d477f859.bin": [
    "garden-gb-9b9ea0ea4fd0f301.bin",
    "9b9ea0ea4fd0f301b2afa9f8485223a4b340f8b8f10622955856c35cf2dc594e"
  ],
  "garden-gb-a56a0c6b85631d93.bin": [
    "garden-gb-4a77757f071438d7.bin",
    "4a77757f071438d7c9ce8e1dad1dbc14d833c196c119eea94fb713be5a523306"
  ],
  "garden-gb-f43109f4c7bc5180.bin": [
    "garden-gb-7dc842572b9fd86d.bin",
    "7dc842572b9fd86d17cf689e968cec6cc429a123fce5a934858345b5bd928c41"
  ],
  "garden-gb-be9bf074bb577f84.bin": [
    "garden-gb-1edb6c7041dd805b.bin",
    "1edb6c7041dd805b35b5b6780ee81ae4af20305f2c39d1b3dc5d07f70197503c"
  ],
  "garden-gb-2568c26c9cd28054.bin": [
    "garden-gb-678481ebf3f3d3c3.bin",
    "678481ebf3f3d3c3cf1865d0c7715362e8e3c405fbac37a070b0d937012f7490"
  ],
  "garden-gb-14caf0ab61f5a641.bin": [
    "garden-gb-69fe6d5e8fb775aa.bin",
    "69fe6d5e8fb775aab90c4d433bf46bbea808b356837d8653c9d5270e65878a2b"
  ],
  "garden-gb-537c13bbcfef472e.bin": [
    "garden-gb-3d839a8da982551a.bin",
    "3d839a8da982551addea9e4e7db67e22622035fc5c68e5f928ede12391579400"
  ],
  "garden-gb-43b27c1081a20f40.bin": [
    "garden-gb-1a86472933f5c698.bin",
    "1a86472933f5c698b213cc4c62fedf4aa2ed8f2675be5879b2fcc38419dbc407"
  ],
  "garden-gb-d68b7e9a1db1844c.bin": [
    "garden-gb-5f4eb1e113b4d80c.bin",
    "5f4eb1e113b4d80cdfc0d5c9e340e07ce0efe4c3d3fcd1e7a7e11f625332a2e9"
  ],
  "garden-gb-dd4f89803a458f34.bin": [
    "garden-gb-87ff09fa610dc566.bin",
    "87ff09fa610dc566f372ac58ee7aecc2925548b1777169c09923722f7a12d684"
  ],
  "garden-gb-28fdf5768287e53b.bin": [
    "garden-gb-41224647f6ed026e.bin",
    "41224647f6ed026e8314c2a5b5384967fbbcfc703f4d6bcefb6cc205a2b4357b"
  ],
  "garden-gb-eb82ac38a4d0842d.bin": [
    "garden-gb-88ed1b88111e998b.bin",
    "88ed1b88111e998be1435e5720dc0614b1111605295dc5a8d35720fd27540fbf"
  ],
  "garden-gb-30d7dcb68c57ae2c.bin": [
    "garden-gb-c5807b71ba6cc80c.bin",
    "c5807b71ba6cc80c3024366f44c710bb668023f74d0441804617e3a9d16b438e"
  ],
  "garden-gb-fa7fa7cb5c4d45d2.bin": [
    "garden-gb-7bb58f1687cbe394.bin",
    "7bb58f1687cbe3940e6a131ee9898117866fa028cd73808d7e5ac804ac78e746"
  ],
  "garden-gb-77af716ffb46b94f.bin": [
    "garden-gb-bc96c17b13eb386c.bin",
    "bc96c17b13eb386c3469e57edaf71a8440e40b2f93debc12b7b8ae35b99ec367"
  ],
  "garden-gb-40ea8c2f67ce3d5a.bin": [
    "garden-gb-ac73f2abaaa5821e.bin",
    "ac73f2abaaa5821e4b106cf8ddcfd71f3e27c18aafc8f274e97f5c7ff05ad4b3"
  ],
  "garden-gb-9f1a8b0f7fec6da0.bin": [
    "garden-gb-9dd23a4995ef1971.bin",
    "9dd23a4995ef1971a7653857cf1abf1c48050c530ddcb8af2ed32c8edfc30afa"
  ],
  "garden-gb-760c1ec06088afef.bin": [
    "garden-gb-e9ff9439e632801f.bin",
    "e9ff9439e632801f424951f62b516aa4b379ecf0e1a5633a9dc9a5efa6dcec05"
  ],
  "garden-gb-526fbc6be71351b2.bin": [
    "garden-gb-3ffdd6248af1dc7b.bin",
    "3ffdd6248af1dc7b5d5394c400e66db4ef281c22052d93fa5e4720a68ad6758e"
  ],
  "garden-gb-8828c1ac19434dd4.bin": [
    "garden-gb-e8d85b9e1567fcf0.bin",
    "e8d85b9e1567fcf00cfd6374b00d7820f41560f0eda62e22ff35de1ac9cd119a"
  ],
  "garden-gb-bd9801b253d46e49.bin": [
    "garden-gb-6a0b02983929f4cc.bin",
    "6a0b02983929f4cc5bd74606817e146cd1fe5d7b810c71c1322c7e7e311377b3"
  ],
  "garden-gb-d3e281e7da23227e.bin": [
    "garden-gb-2f1c1825357bf276.bin",
    "2f1c1825357bf27648ac87bfc5ba8fdb073f8b7feff11b3e28532ec1f479d376"
  ],
  "garden-gb-067e6d45f17d8f53.bin": [
    "garden-gb-2ccfdaf779531d3e.bin",
    "2ccfdaf779531d3ef47abf0ac2e26b0550adcc5628674ad55d19420a31a4375e"
  ],
  "garden-gb-f7b74bb79b5ef90e.bin": [
    "garden-gb-c3dde2bf12d00e32.bin",
    "c3dde2bf12d00e32cac9aa0e969e05db06e63240b0d4fe3031d9491532c6674f"
  ],
  "garden-gb-72c594107ea1860e.bin": [
    "garden-gb-3f846f9c5423f90b.bin",
    "3f846f9c5423f90b9eefad3f65c0df01c518e8a0d28c4254bcab10ed33a49d11"
  ],
  "garden-gb-075994ed301c4af0.bin": [
    "garden-gb-6b300368db2228f5.bin",
    "6b300368db2228f5cbd2b7d8cd419193c5e771c956ec0ab81df15ec9e725a6b6"
  ],
  "garden-gb-f0cb1a7c64f7d558.bin": [
    "garden-gb-9d52800f21a2358f.bin",
    "9d52800f21a2358f9ae71aec19229a5212d7c04032f2ba5136f544789904dbdc"
  ],
  "garden-gb-4d97943351e5172e.bin": [
    "garden-gb-c9ed3d03a1ba70c4.bin",
    "c9ed3d03a1ba70c46fde71507c9c43282aaae1414e9c04b47f3960a99e0bec21"
  ],
  "garden-gb-9b5e0dd1dcd59c0a.bin": [
    "garden-gb-2a16ec4893903a2e.bin",
    "2a16ec4893903a2e81f6f9f319b215026848c8ae392ba1f6fd55a75f2d2cd4ac"
  ],
  "garden-gb-f0057a41f02ce1ba.bin": [
    "garden-gb-d88a6d705dbb66ba.bin",
    "d88a6d705dbb66ba6c9fea07a950031eb99e32319091d52e4ec91232799ed034"
  ],
  "garden-gb-90a6c32af86f35fb.bin": [
    "garden-gb-48307972460f8a38.bin",
    "48307972460f8a38659f02ff7fca64e81ec707e758044947dff70348a2c0edda"
  ],
  "garden-gb-3ad07d1ab8ba590b.bin": [
    "garden-gb-8d6484ac49c1c154.bin",
    "8d6484ac49c1c154bcdcfa8ad66b8335d6a2e666caa4656f413575aae20be24d"
  ],
  "garden-gb-0eb55ff2d1d571a6.bin": [
    "garden-gb-9263b802fba2f51f.bin",
    "9263b802fba2f51f26e0950652bfebd9445d50bf2234da07e0e6fb540b406a25"
  ],
  "garden-gb-c496871fcfe2218d.bin": [
    "garden-gb-0331c404bf318c03.bin",
    "0331c404bf318c03da99016d165ccd91a81752fc061f41106cdc26e1f9ace619"
  ],
  "garden-gb-05a361aaaab56f7b.bin": [
    "garden-gb-f3ce1ddbae170251.bin",
    "f3ce1ddbae170251710618badd222405b5af394f08aaeec82fc7c3600f1a091e"
  ],
  "garden-gb-d66177f1cb4a1c35.bin": [
    "garden-gb-c97a32a6b9aecce4.bin",
    "c97a32a6b9aecce40a53c36cf59572b5aca4fa69990f71e913656febc5becaf5"
  ],
  "garden-gb-c23326996bbeee65.bin": [
    "garden-gb-d727d40274aef66c.bin",
    "d727d40274aef66c1ae173cebc2d9c6f0e63aa92ce979a6bd4ce9bdaaf0264d4"
  ],
  "garden-gb-af1496956488b73d.bin": [
    "garden-gb-9dadadd0ef5483c4.bin",
    "9dadadd0ef5483c420e17ee867020891a8aa19b6b46be9af617128588f524e65"
  ],
  "garden-gb-971ff08a7221be14.bin": [
    "garden-gb-eba65b5547e08831.bin",
    "eba65b5547e08831b6d748fc0c65c4617a227b77519116049e18e257534865c9"
  ],
  "garden-gb-c4edc409bbab1b3c.bin": [
    "garden-gb-ae7dcfd74b022127.bin",
    "ae7dcfd74b022127c10e9d1522a351ab9814ddb901534a86a0e862b38e53fe1a"
  ],
  "garden-gb-479ab802c9d0de3c.bin": [
    "garden-gb-4a9f619f5f5ff666.bin",
    "4a9f619f5f5ff66653b2a141c09584872cbd5c2b128ddec32f48cc5ecacd9d56"
  ],
  "garden-gb-ede562ba419be15a.bin": [
    "garden-gb-ba86d01c901d9fd5.bin",
    "ba86d01c901d9fd50fdcf6cf259941bcbbf4f56c6fce3d32599ff612d5ebb790"
  ],
  "garden-gb-5cb416e3d3890258.bin": [
    "garden-gb-4985baf8c4b558a1.bin",
    "4985baf8c4b558a1f12fd60b1298fa725a98d522b6aa590fcd0be6b1dace3552"
  ],
  "garden-gb-824e2d2f21f1d216.bin": [
    "garden-gb-7754fe7b639d118b.bin",
    "7754fe7b639d118bfc5e522057218ecaa08fb8b6c58feb8d1044e9c20e7abc02"
  ],
  "garden-gb-36ddb8c8b6d5a524.bin": [
    "garden-gb-a98164e57dc511e0.bin",
    "a98164e57dc511e0e8f5be7ab3c022d60dea67bf0dc1fb2815d45a93f65957c1"
  ],
  "garden-gb-cc2e479a3ca2b47f.bin": [
    "garden-gb-d17435a51531b7fd.bin",
    "d17435a51531b7fd141668f8210604f8b6db09088bfda72869e358fed874c54e"
  ],
  "garden-gb-8572bd8613fb6c46.bin": [
    "garden-gb-44528c6ecf2812ec.bin",
    "44528c6ecf2812ec744e09a2de34c7a5d68bbf6c0174deca27d582e5761fd4ed"
  ],
  "garden-gb-7bb72645afb537ac.bin": [
    "garden-gb-24c3264e3e64a6e9.bin",
    "24c3264e3e64a6e9d94c09e85355415ccf2b775a5769c974acc3836d4ad48814"
  ],
  "garden-gb-8d735e5de65804a5.bin": [
    "garden-gb-00e57aac7b1980b9.bin",
    "00e57aac7b1980b90f92482200ced6ede8bb7b3132bb78ce2aec9bed09e2fa55"
  ],
  "garden-gb-3f02801d4038dd3d.bin": [
    "garden-gb-06399b3f3b67578c.bin",
    "06399b3f3b67578cc7e4993db184fdeceba32c894b60a067de68ef1311ab3b9e"
  ],
  "garden-gb-f722dd92a319a4a8.bin": [
    "garden-gb-0281a470e3073fea.bin",
    "0281a470e3073fead5687d70c99892be6b66f3fabba5b3965579b6d3b03e3cee"
  ],
  "garden-gb-bc72a0db8d9e7a32.bin": [
    "garden-gb-c3df04c4ca5ba0d5.bin",
    "c3df04c4ca5ba0d5a148edb09ddd233fc5a85a51ff056d384af6dadc4164bd7e"
  ],
  "garden-gb-347b1b24f3832b7d.bin": [
    "garden-gb-1107df72f0256f67.bin",
    "1107df72f0256f67de83b3e7f14bef40b8bcc97a72f6b3ebad2500881e56b34b"
  ],
  "garden-gb-42606a63939e0dda.bin": [
    "garden-gb-d70a6b4dedd036ff.bin",
    "d70a6b4dedd036ff97c15d776b270deeaab170a2766f95a003ad3d6f85725940"
  ],
  "garden-gb-40ae6e35b528dc92.bin": [
    "garden-gb-ef9ae6ab16c685cb.bin",
    "ef9ae6ab16c685cb3c07d2965a2fbe77370010f6c8056b965aa6e9e03e08b43b"
  ],
  "garden-gb-b3e3331f784c7806.bin": [
    "garden-gb-006bcd3cb6bc3dd0.bin",
    "006bcd3cb6bc3dd083f0795cc93a55ea92a2cb802faaa272e6c57890bcabff24"
  ],
  "garden-gb-3c32841ab669d8bb.bin": [
    "garden-gb-b2a91a1521aaecad.bin",
    "b2a91a1521aaecad90d221422b97275ff0baf70d4860339157312784312bec44"
  ],
  "garden-gb-69d88a6a69c48ac4.bin": [
    "garden-gb-096341ab63be1cec.bin",
    "096341ab63be1ceccd7f7cb9d5aaa956be9c1e3008c83821fa6454c54b6f9531"
  ],
  "garden-gb-41a4755291f9dd35.bin": [
    "garden-gb-c1d95d199817f2a7.bin",
    "c1d95d199817f2a7af3ecd506a878bdc62c7b5102eb87e550f8dc4c44fdbdfd6"
  ],
  "garden-gb-7fada17b183011b1.bin": [
    "garden-gb-e2c3cb4d74497da6.bin",
    "e2c3cb4d74497da6e12cd4e68660a99ff1c5282c635413eade3a9f876450f008"
  ],
  "garden-gb-2fc8f09bedd32c02.bin": [
    "garden-gb-4cc3b421d8ff2492.bin",
    "4cc3b421d8ff2492e23447b42fb53c1f578fa3b5260d23f6c104b769309e8864"
  ],
  "garden-gb-2040e5dd58cd6107.bin": [
    "garden-gb-3b11ce45d800c866.bin",
    "3b11ce45d800c866f30ced2f44bf1accc7c29697bf196035e0f4fedd668516b2"
  ],
  "garden-gb-5990367a19771725.bin": [
    "garden-gb-4082170eabb9f55d.bin",
    "4082170eabb9f55da8b9a02b4c3b0f3a2afb21104359fe7ce148a9293f71c976"
  ],
  "garden-gb-405c437b6c59f4b9.bin": [
    "garden-gb-ce7d402ac900df49.bin",
    "ce7d402ac900df496aea277c2794657c359c36970ba5ea83fc391d9d90119984"
  ],
  "garden-gb-dd13ac77f7282a8b.bin": [
    "garden-gb-7e3d08ae5177ea9d.bin",
    "7e3d08ae5177ea9d944da49fd7f0f03b7a21d492f6e83840c73c7a572914fc2a"
  ],
  "garden-gb-199a0854e74b907b.bin": [
    "garden-gb-b6fb5979af93e3ed.bin",
    "b6fb5979af93e3edba4af1a940f3c1134c9b61b15b16a9ffdae841b62edf6b12"
  ],
  "garden-gb-9ba705af5e15d9f3.bin": [
    "garden-gb-4c8b3d99c898a1a6.bin",
    "4c8b3d99c898a1a6cb05deceb1d9887d84df5d701d1ac2147241705d4b1707eb"
  ],
  "garden-gb-4e59670061813bb4.bin": [
    "garden-gb-f971ce49cf744e8a.bin",
    "f971ce49cf744e8a1e9606ad8b071ca9cc8a85c739ee261c9fbef5d435d9eb39"
  ],
  "garden-gb-c24b4cbf1e29d4bb.bin": [
    "garden-gb-f79ecacc09488040.bin",
    "f79ecacc0948804095f6157fa51f27a0a8def6f679ec475576b7d3f65671b53e"
  ],
  "garden-gb-142f507318ef303e.bin": [
    "garden-gb-81f1dd71836a8f3f.bin",
    "81f1dd71836a8f3fd52fefc2f24bb1fea077fee50e6390077728bb504c5593f9"
  ],
  "garden-gb-2a35f9e081358380.bin": [
    "garden-gb-a99854fcf52395f0.bin",
    "a99854fcf52395f0d41ad8b0cdd8080e9ef7411d3a8b41e0edd2543b85cc52d0"
  ],
  "garden-gb-2eb214842d9b06e3.bin": [
    "garden-gb-bd98d862c57ce11c.bin",
    "bd98d862c57ce11c9314e258809cb81478f40436b7ff9962bf78c066a9c532b1"
  ],
  "garden-gb-0f9c7280ad0da409.bin": [
    "garden-gb-9c0392d01e06fd4c.bin",
    "9c0392d01e06fd4c0735bcaea4dc342308afb92416a15a4685ee972741407568"
  ],
  "garden-gb-2290fa238763c1bb.bin": [
    "garden-gb-d56bad8bf44952ad.bin",
    "d56bad8bf44952adc0613f226a8d8b1d21f08e78403329295a3053cddd7f3aea"
  ],
  "garden-gb-89d6770072bebbc7.bin": [
    "garden-gb-da060ea21d595de3.bin",
    "da060ea21d595de373e5becfb79ea9004c88bf473f1d5cd8305e959c52cd8001"
  ],
  "garden-gb-b9cfa9f50a5d8ef2.bin": [
    "garden-gb-a258f3cbf8cd3ca3.bin",
    "a258f3cbf8cd3ca3e07393be57503ef859c420a99b0df0d7d1eb4059a514ce9c"
  ],
  "garden-gb-36a44621133a9a43.bin": [
    "garden-gb-964bceef6163b6b6.bin",
    "964bceef6163b6b6275182ff94b22339d1b0cd5a2483830b810c01fbd4d07540"
  ],
  "garden-gb-2770d1a4a7487e96.bin": [
    "garden-gb-46f7fe669c8ec851.bin",
    "46f7fe669c8ec8517e9f23c61abae6c5568992ae8a696e3c0aaf877daad0a79a"
  ],
  "garden-gb-34d64f5b5f12dd0e.bin": [
    "garden-gb-604df92a8374c5d7.bin",
    "604df92a8374c5d74615c91adbc5d6f6b8221f977062c892f3e4c6fbd9c3574c"
  ],
  "line-gb-014c25810850c785.bin": [
    "line-gb-274bc11a20734599.bin",
    "274bc11a20734599badcbc6fe455e24b624705220d925adb594c880552c31464"
  ],
  "line-gb-57353431f8f682a5.bin": [
    "line-gb-28432ebf05b3bc5d.bin",
    "28432ebf05b3bc5d8877a2cdbc7c4b6b88196f4469ae5efe8bf4ce677434e78a"
  ],
  "line-gb-a92c899c65141914.bin": [
    "line-gb-733dac1d74071007.bin",
    "733dac1d74071007e9162d7f848dee27d5e6deab62f765abb42365f477e28b25"
  ],
  "line-gb-5598827075635bb4.bin": [
    "line-gb-1db1210d7383dcfe.bin",
    "1db1210d7383dcfeb0a2354abfb79381dd7a0bddbb16fec7f793fc38a3d6066f"
  ],
  "line-gb-76b8e4db2dbee114.bin": [
    "line-gb-06072c8feb926114.bin",
    "06072c8feb926114f9102a0c4df31c2b5a8c259964ceeed0e1805c00a7849857"
  ],
  "line-gb-d425476736b96977.bin": [
    "line-gb-ed642710c8adc89e.bin",
    "ed642710c8adc89eeca873396cc6708c91786d929811a6cf12d1c505af9332db"
  ],
  "line-gb-5571acf864bc78b9.bin": [
    "line-gb-66126907032d8e39.bin",
    "66126907032d8e3942f67f733f4cf913ba13afb36fc208293618dddbe975151e"
  ],
  "line-gb-6245b6c3b3a80ee3.bin": [
    "line-gb-e29ddcef79b8928f.bin",
    "e29ddcef79b8928faee211a8bc016e4d96adc4c9f39ad79d886226ce8ed96421"
  ],
  "line-gb-b971c8f9096876cb.bin": [
    "line-gb-67c171300d312c38.bin",
    "67c171300d312c38982d4b2936fc6d6a930fc4471c5c06128d251c8d3aa1dbdc"
  ],
  "line-gb-2a334c392e8eb310.bin": [
    "line-gb-135e1071a08a74f7.bin",
    "135e1071a08a74f72419aaac1d367365a2fa6008b7c59a91424cc6db7e27fade"
  ],
  "line-gb-721faf240bf43f8b.bin": [
    "line-gb-93edb6dcf15bb0fd.bin",
    "93edb6dcf15bb0fde29e93c0c44df0fc33e0f2410b14f31f30250faa270311b4"
  ],
  "line-gb-67c6595aa8a26ab9.bin": [
    "line-gb-debe806bd3ada024.bin",
    "debe806bd3ada0241ec3453be05ef116edba7b253027b72cd63cf12d6f05002e"
  ],
  "line-gb-e8f61894a10863f9.bin": [
    "line-gb-7d63d509f0b4089a.bin",
    "7d63d509f0b4089a6a9299d22cb257fde04cc34642422a99a3999ddf06c0bd15"
  ],
  "line-gb-e9f66844bd80e8fe.bin": [
    "line-gb-8de6e6d807b0f8ee.bin",
    "8de6e6d807b0f8ee746d029e7f8f81a390c8a3495736fbdd0c4a3491b0d86315"
  ],
  "line-gb-b2ee13ee7bd74a9c.bin": [
    "line-gb-cdfda13f39396d3f.bin",
    "cdfda13f39396d3f8baae6a0a9082d8d0a54418a8435053180f566d999d93c25"
  ],
  "line-gb-23251b6ad5133114.bin": [
    "line-gb-192faf01e4544d89.bin",
    "192faf01e4544d89e5fd7ca57c2217ab2102b53a48b3a355c3313087959b0cbe"
  ],
  "line-gb-1ea07bd96b7a215e.bin": [
    "line-gb-2cf2d8485bc667ba.bin",
    "2cf2d8485bc667ba430fc6b4f0f8021c5a9ff2162522497e0260d81162dfc7b4"
  ],
  "line-gb-63c2269619ecd352.bin": [
    "line-gb-959625360de0d293.bin",
    "959625360de0d293f9bb9fde6dbf1165a10e3fb07b3e987db103d63a684557f7"
  ],
  "line-gb-383f6733c65b4321.bin": [
    "line-gb-78a408a2159a2fb7.bin",
    "78a408a2159a2fb78bdfb59cfe56b4a466afb451e5d0234be6baa88fe6e8f382"
  ],
  "line-gb-1cfac9cff51d26ec.bin": [
    "line-gb-5a1eb2ede97ccb2c.bin",
    "5a1eb2ede97ccb2c7f3d267abc4567c0ac0fdf25757c499ae9f24e47a98165e8"
  ],
  "line-gb-462033aa1f4d3aca.bin": [
    "line-gb-dbd7f82915809d40.bin",
    "dbd7f82915809d4067cda8fbb1319244d0027e905304b260ac48ded7260ea487"
  ],
  "line-gb-4f9885ee75c8c9ae.bin": [
    "line-gb-addd470914f587fa.bin",
    "addd470914f587fadd096438ad7e0238f3c85a7504d7d8e95a5ab3ed26e6dba7"
  ],
  "line-gb-0c6f91678c8402ff.bin": [
    "line-gb-92ba990d29c2af40.bin",
    "92ba990d29c2af400dd46847665bb970c6c41a389e4264215e2aadf222e43eff"
  ],
  "line-gb-eb7f4264dba75268.bin": [
    "line-gb-44fc2a63d0b1aa6a.bin",
    "44fc2a63d0b1aa6ad9fc52af65b5d6793c72a0643f860f5b6e1213313a4690a0"
  ],
  "garden-gb-4459dcfa7b988206.bin": [
    "garden-gb-bce5b9104d8ab911.bin",
    "bce5b9104d8ab91145f38c8410332c3c3adba5201043cd85f5a71cba7a1cc376"
  ],
  "garden-gb-2853503cafb88ef2.bin": [
    "garden-gb-f70e1c9b82bcf239.bin",
    "f70e1c9b82bcf23901fa74e048c84e0c5ef2873e4c9c5ed2c3ec66c4a43d55dd"
  ],
  "garden-gb-2db0ad4bf067692d.bin": [
    "garden-gb-97a3e09b6e6cc805.bin",
    "97a3e09b6e6cc805694150b1a1e3e35d4812a0fd91f5bc1f448c578e6ddb836b"
  ],
  "garden-gb-f47cea698691eb2c.bin": [
    "garden-gb-3ca8c33261204975.bin",
    "3ca8c332612049758517d0258a1fb627b2b63d86e18fef8ade455f303d62d2bf"
  ],
  "garden-gb-e1325150e1651751.bin": [
    "garden-gb-b38c7cdf547d8eca.bin",
    "b38c7cdf547d8eca6e310e6d4565000e9cb63f477c852e6eb29ea065a05ce835"
  ],
  "garden-gb-6254d809872600c7.bin": [
    "garden-gb-e6470f1729571205.bin",
    "e6470f17295712051463bb854ffd48636daf0531405ba8e9e3b179267661f623"
  ],
  "garden-gb-577cfdfd0db76129.bin": [
    "garden-gb-e35ef8471025a66a.bin",
    "e35ef8471025a66a9bd595687118184afe0515c7025c18b4250a851deb532810"
  ],
  "garden-gb-115991450b8633cd.bin": [
    "garden-gb-030f6adcbae0a73f.bin",
    "030f6adcbae0a73fb92cecb2318ac9600ca43cb600b1087b89e99ef94152566c"
  ],
  "garden-gb-02fe09dba74f974a.bin": [
    "garden-gb-596874ef5691115d.bin",
    "596874ef5691115d3cf573439752737682220f73cd01a4d8569a39f15be936ed"
  ],
  "garden-gb-8fd08f6a74af95b3.bin": [
    "garden-gb-b69ef7f7c6fe51e7.bin",
    "b69ef7f7c6fe51e7a250562f03c52617fd22c9830edcaddeb7fe684f83d81a15"
  ],
  "garden-gb-102ec53a50fa8982.bin": [
    "garden-gb-726d640cd25e47d3.bin",
    "726d640cd25e47d3a599b2e5d66d5b1b8f1d4bef4454357d707348140ca59ecd"
  ],
  "garden-gb-fe6b552a05d4cd00.bin": [
    "garden-gb-484b57d835e57018.bin",
    "484b57d835e57018bd359105c11e6d5bd1379e1a412ff24a2ba48f5191456271"
  ],
  "garden-gb-2b3c7a80c8ea4c1b.bin": [
    "garden-gb-3d1c2d68894c624e.bin",
    "3d1c2d68894c624e6054a8ff09c0445fc3134a73203b48356ca70cc29cc6ae6e"
  ],
  "garden-gb-19a1000ac1327c53.bin": [
    "garden-gb-79d66949509d6bd6.bin",
    "79d66949509d6bd6f2ad927e78e3928246c9adeeefc89dd55edd94210a70951f"
  ],
  "garden-gb-9c9f2e9471e5f8da.bin": [
    "garden-gb-3359c0ea2676ef02.bin",
    "3359c0ea2676ef0250ed120caa44751cfaeca82ef2927a84aa0c87555488675e"
  ],
  "garden-gb-83b72668fd01eab4.bin": [
    "garden-gb-fe29692d53a3f036.bin",
    "fe29692d53a3f0360fe835fc1d0b36a3a67baadba4c963613d5a7ac879ecf01b"
  ],
  "garden-gb-d209da56d46c34ec.bin": [
    "garden-gb-ed3f190a415a4830.bin",
    "ed3f190a415a48305aaca5534cc87ac05339ba53a23244de6491cea78996ac36"
  ],
  "garden-gb-813524670590cc92.bin": [
    "garden-gb-dac21899986ed352.bin",
    "dac21899986ed352b2ed25e64cbdf0871474cc205f704794f5ff508c334a97cf"
  ],
  "garden-gb-74841c1d2236abef.bin": [
    "garden-gb-33d5431051998d3d.bin",
    "33d5431051998d3d08a09dd44e4f5cd24e4dff659f5a038c37f76e9458b562db"
  ],
  "garden-gb-d24d4d1d8f7ee775.bin": [
    "garden-gb-efa33ba86eac5e5a.bin",
    "efa33ba86eac5e5a9758014853ce9326fc881d9a9056d04f59abea2fbabbf797"
  ],
  "garden-gb-fa6b5c916cc55de1.bin": [
    "garden-gb-9b404da460bb9b8d.bin",
    "9b404da460bb9b8d342947877978ff4414df871cde2f05e1605e80fdfbf4da58"
  ],
  "garden-gb-f74f12ec24b2d0ff.bin": [
    "garden-gb-58489297e64300fa.bin",
    "58489297e64300fac1ee3a7df2daf37ee8ae083606b7ea509169dba5a473cc43"
  ],
  "garden-gb-b217d10a10ea49a7.bin": [
    "garden-gb-470961c8f007c625.bin",
    "470961c8f007c62583c7812b0f224493f46df82523647620bda3c5db9887cbf0"
  ],
  "garden-gb-ffc59d26fe1f1715.bin": [
    "garden-gb-968b0251fe8bdb17.bin",
    "968b0251fe8bdb17986ba4fe6a502cb4662025fca0ffaaa651b7cdaece300e23"
  ],
  "garden-gb-74150cc18749fc66.bin": [
    "garden-gb-c1b45e752c39bfa8.bin",
    "c1b45e752c39bfa8f1e1ac58f2c056e2b7eb78cdfbbed5e77209b6c426f5fec1"
  ],
  "garden-gb-bf3ba05ed7911950.bin": [
    "garden-gb-1ab2b6544c9ca833.bin",
    "1ab2b6544c9ca8334f14464e2d74fed51517d87ddc0f9940377e72b31308f412"
  ],
  "garden-gb-2521a48986f62654.bin": [
    "garden-gb-8aa7d2fb6a2ed676.bin",
    "8aa7d2fb6a2ed676000e697c9b5d864fa75228873b2e9ad7d1c0d1fab8fd175c"
  ],
  "garden-gb-eed34acf76787b7b.bin": [
    "garden-gb-3a3b5153f0e288e6.bin",
    "3a3b5153f0e288e66a31dcb434055eec82c19d65723514a70f3db900e480ecaa"
  ],
  "garden-gb-3bb82556a8e2050d.bin": [
    "garden-gb-5a35672e06101778.bin",
    "5a35672e06101778dce1b8ef0df0153ac47b4a75f5c64bf78350ce27bac1d42f"
  ],
  "garden-gb-899d87c9b1e32e59.bin": [
    "garden-gb-4beb39549d487dab.bin",
    "4beb39549d487dab68a791492f0cec03d09e5e3dd78bf5817e0f9325483640e2"
  ],
  "garden-gb-6dc935b35929b606.bin": [
    "garden-gb-89f17478838842fe.bin",
    "89f17478838842fef5ab6353d9f6c7a8197fed42b221c822601359a539487488"
  ],
  "garden-gb-3d292d47d95ceebf.bin": [
    "garden-gb-05a19df3f9d6f527.bin",
    "05a19df3f9d6f527cb2b5560fa3c13a7a4c1e132eaaed7bf55b9e5e905b9495e"
  ],
  "garden-gb-35cbd177d8ca3d1c.bin": [
    "garden-gb-3ee24f511083d744.bin",
    "3ee24f511083d744b9141dd26775b3108b741f78fd41dbbe7f0cc25d409b15f4"
  ],
  "garden-gb-42629d663f66411f.bin": [
    "garden-gb-2c0fb1622fbcdafb.bin",
    "2c0fb1622fbcdafba3a6d099e4923036cfa877092061b80bb4d96b87045ecdb2"
  ],
  "garden-gb-1cde21e350bf2475.bin": [
    "garden-gb-6ce584684ec26308.bin",
    "6ce584684ec26308197ec0300e5dcad252db9aee473cf5628a7f3e2e15a5c75f"
  ],
  "garden-gb-530b5db0778bca6e.bin": [
    "garden-gb-9ce3ef3b9b42a8a6.bin",
    "9ce3ef3b9b42a8a67ed2fbf7991f38aed957d3cdba0374f1957d9745686c0785"
  ],
  "garden-gb-703f007ac4d810d2.bin": [
    "garden-gb-65642fa5dbb6e96a.bin",
    "65642fa5dbb6e96a907a28039a19bd70056e927060ce9043a46363339cc45e45"
  ],
  "garden-gb-b37b557736d83d05.bin": [
    "garden-gb-f12934ec278a7a66.bin",
    "f12934ec278a7a6658afd0951360ee62d03caa02ce18b30605a06b03ed496db7"
  ],
  "garden-gb-7394db9f9eb47caa.bin": [
    "garden-gb-cf102cb334c72474.bin",
    "cf102cb334c72474d02a19983e15428b0afea6433ec2d5f92fc64ca6429f6c39"
  ],
  "garden-gb-65f19a164cceecba.bin": [
    "garden-gb-f7a89aafb5c246c6.bin",
    "f7a89aafb5c246c6e98da6294a3aa53145a1eb0dd9a2911e532f759c2817c469"
  ],
  "garden-gb-324c893506f2ddaf.bin": [
    "garden-gb-cf31ee911a6e70d9.bin",
    "cf31ee911a6e70d98bdfe0d80815e3d25ea5adde7e199ebc24e3055985dc04a0"
  ],
  "garden-gb-db2d5cea2adfc0e7.bin": [
    "garden-gb-6a0c2c1a302a5a92.bin",
    "6a0c2c1a302a5a9273aaec61cd777c74d01dd3e871130f2fdaf2ea6ba5ca13b6"
  ],
  "garden-gb-7989135a1fd64079.bin": [
    "garden-gb-4c636a3289caee4c.bin",
    "4c636a3289caee4c4127e3a9666f33f859b3d846ef26a100cd6ad7537daabbd1"
  ],
  "garden-gb-4d076b51fda76b9a.bin": [
    "garden-gb-e77beab25cfad574.bin",
    "e77beab25cfad57461bc9f22e05bac205582664ed5d2eb677a79d1b77c1cddf5"
  ],
  "garden-gb-a2dae8f499e8e711.bin": [
    "garden-gb-5e2dd36383a694b1.bin",
    "5e2dd36383a694b1c43459762adcc8d279ec970a56ea191628d67697c3f7559e"
  ],
  "garden-gb-5f9cc210bcc477dd.bin": [
    "garden-gb-48bfa79c0cca7d10.bin",
    "48bfa79c0cca7d104df95449d3824971bfe620e64cdc57e1abd5d5d8a67a64b5"
  ],
  "garden-gb-2fc754785920c432.bin": [
    "garden-gb-eadb69351e2e51bd.bin",
    "eadb69351e2e51bdded802b8367e7626c826222b59c86f066947681d46c9c312"
  ],
  "garden-gb-3ed4a1f6c25dbce3.bin": [
    "garden-gb-3bd84173079d1184.bin",
    "3bd84173079d1184f68bd87eaf4dfa1f305b2ec0fa5db4a0dceafab80e7b37d2"
  ],
  "garden-gb-c20b4c5c3cba41b6.bin": [
    "garden-gb-ccd63f18561e6912.bin",
    "ccd63f18561e69120ac693ede1ee4304682a0e31e24d858ba94f617bb3a25351"
  ],
  "garden-gb-45ce0eb70d446edf.bin": [
    "garden-gb-ae585fa1ab57670f.bin",
    "ae585fa1ab57670fb2bcafbd0d32f9050b1abeddf2e0b90c34aac77fe014fc14"
  ],
  "garden-gb-4e0dd33c9fc196f7.bin": [
    "garden-gb-d5def87461a90a0e.bin",
    "d5def87461a90a0e728f8cb3e0525ed393173eddedbacc816ebea71bee0f0967"
  ],
  "garden-gb-ea459e9536632dac.bin": [
    "garden-gb-69cb19630d06403b.bin",
    "69cb19630d06403b362b8439599ecb05a81566de5cc35011760f76d29fc308a5"
  ],
  "garden-gb-d8a41f99d3b3a244.bin": [
    "garden-gb-2c60485bcaeb4c5b.bin",
    "2c60485bcaeb4c5bac041377b03e5fbac91d55885ce8e3945597ceef1611bcd8"
  ],
  "garden-gb-c70a5441492023ac.bin": [
    "garden-gb-3a5eb892adb1deb1.bin",
    "3a5eb892adb1deb1a5db5ae797672f5d3f6838251cd93eaf2fca11367e36ee05"
  ],
  "garden-gb-17f6c475d6988c59.bin": [
    "garden-gb-0400971977ce1290.bin",
    "0400971977ce1290f92f15cde0b21e6b3a499b4ee6523a7ee5681b9250481ed6"
  ],
  "garden-gb-16dd2e2af9075d4c.bin": [
    "garden-gb-f61f1f6847d98280.bin",
    "f61f1f6847d9828077ba660370e863d63a5c39860908ce57b70ff6ea2e6bb3aa"
  ],
  "garden-gb-d02d80b26dd7c09e.bin": [
    "garden-gb-1f9b5ed83608d4bb.bin",
    "1f9b5ed83608d4bb46b8167ff1a499fb08c2cf6075c75791e504b02ab4ec12e1"
  ],
  "garden-gb-0c26ee1d00f095e7.bin": [
    "garden-gb-bab2479eb6e2cb00.bin",
    "bab2479eb6e2cb00b0c6e5dd4cb67a048f5c086a0108d72d000b1dc73a322952"
  ],
  "garden-gb-11d2dd7d34af9e63.bin": [
    "garden-gb-2516b074358e81ca.bin",
    "2516b074358e81cafc7111f27fc445dc7c1ac27c30994acfc889b0d95d5e6c43"
  ],
  "garden-gb-a0aa6b84d489a6b2.bin": [
    "garden-gb-122d7a49d4cdf884.bin",
    "122d7a49d4cdf8849026f4fefd24c79914934c4a72904a8f2cbae3ca75bc03da"
  ],
  "garden-gb-ebbd56c1f64dbca8.bin": [
    "garden-gb-f6cd67de62d66ea9.bin",
    "f6cd67de62d66ea9e552dce60f5942d961039855d9738a9f6d9ada21d5ce7a44"
  ],
  "garden-gb-ed154ddc2937ae1c.bin": [
    "garden-gb-e54151a592ec275e.bin",
    "e54151a592ec275ed739bf97cffd80878817e3e5ba4da50d7c1d4ad1a555ac8e"
  ],
  "garden-gb-c56b8d0a9d54ad3f.bin": [
    "garden-gb-d83e1d4a419255dc.bin",
    "d83e1d4a419255dc8063f673279b0bfc6f93d6a46f588e1c1d2afc7f93a0b219"
  ],
  "garden-gb-558c2fc5d3aea24a.bin": [
    "garden-gb-449f9445a6cc811e.bin",
    "449f9445a6cc811ede9b5e5b3ef09ffeb2bf8c192a30e4a8ba4a5ac4043da954"
  ],
  "garden-gb-c94059b820e48ca4.bin": [
    "garden-gb-7161e5487f1a1677.bin",
    "7161e5487f1a16772b986ddd780c730a6b56b73323ca54fde1c720977296f0ad"
  ],
  "garden-gb-56c11ab961855b8d.bin": [
    "garden-gb-df9bf8673c475d0d.bin",
    "df9bf8673c475d0d7c649621d725857dbabf0a51e9dbeee4940057a6e8898129"
  ],
  "garden-gb-0a3b8f9a405d976c.bin": [
    "garden-gb-ff8c846d08efbe7c.bin",
    "ff8c846d08efbe7cad26b2009d5bc48604983190469e784c15e216d68d62ceef"
  ],
  "garden-gb-caad117a7fb815fe.bin": [
    "garden-gb-e3ff9167f08df9e5.bin",
    "e3ff9167f08df9e50f5195a16e57d12e9e651e7c334e7b5d8cd2730ccfdf931e"
  ],
  "garden-gb-dc5014e1a1900557.bin": [
    "garden-gb-6d8eb619b73ea736.bin",
    "6d8eb619b73ea736107468f9f8916caecf1d303ac0ba515fe1896bd967615c01"
  ],
  "garden-gb-6b59a455a7d744a6.bin": [
    "garden-gb-dafa1f65a5c044d2.bin",
    "dafa1f65a5c044d2f1b6269f7b3689bef65e4c8b76d3d3604b441c69c2ee4a5e"
  ],
  "garden-gb-7787d44288f6d9d1.bin": [
    "garden-gb-6e20f4ce4edf00ac.bin",
    "6e20f4ce4edf00ac1011a3ff3d11d571259a8bda6883e751f157ef6da452fef0"
  ],
  "garden-gb-ae6925637b8dcbfa.bin": [
    "garden-gb-44eb567ce199d976.bin",
    "44eb567ce199d97659be5c9c14ef991e1b464e8dc59db92547f977e40dbab992"
  ],
  "garden-gb-b2f2493b6cadbc2f.bin": [
    "garden-gb-fd7f0807d97cb03e.bin",
    "fd7f0807d97cb03e782301f4a3c24dbeb012a106a3672c75017231357bc7772f"
  ],
  "garden-gb-7c2c53471337a925.bin": [
    "garden-gb-a0f4b0cc87f5f734.bin",
    "a0f4b0cc87f5f7340cd2a95db279b29bb87924d6722bb825c34c4f5ed1262248"
  ],
  "garden-gb-7c76516e6e7aad1f.bin": [
    "garden-gb-cfc76c884c091e70.bin",
    "cfc76c884c091e704cb04b42ed958e0e381ecd6fbbcc63a322ae3ef0740c5ba2"
  ],
  "garden-gb-d49027099f920f42.bin": [
    "garden-gb-5a1b89ccb0e53d87.bin",
    "5a1b89ccb0e53d875210b7cd0514697f23bbeff8fff72a0f6d6c72fb7035ad84"
  ],
  "garden-gb-a30a6e48d71b1fa1.bin": [
    "garden-gb-0a6c2ba4168b53bd.bin",
    "0a6c2ba4168b53bd628cc6c38566c155e375e8d9576e15ba86a2b1134483309b"
  ],
  "garden-gb-599ec69989d41829.bin": [
    "garden-gb-fa62bfc5367a9f70.bin",
    "fa62bfc5367a9f70db098b04ab6045f1137e8b4314c315f3ca93a6a1103a3de5"
  ],
  "garden-gb-f677db488ad776c7.bin": [
    "garden-gb-3481019853941b43.bin",
    "3481019853941b43739df5b018e97c85a702110c4a1600bc356d4a4b1510aaba"
  ],
  "garden-gb-8a122edd993c1d53.bin": [
    "garden-gb-4931788acb12280b.bin",
    "4931788acb12280b1748e690bbf73881c61e2d593a72cb5741fc3d224f716251"
  ],
  "garden-gb-45ed2fa7ee642ea0.bin": [
    "garden-gb-0f607d6a740110eb.bin",
    "0f607d6a740110ebcf8bb2ad0c423bde64c869b74e3840855b7b3bb81fa98e3f"
  ],
  "garden-gb-336e7f0eb3131617.bin": [
    "garden-gb-e3409894da6fccf4.bin",
    "e3409894da6fccf430fa185c316965c017d10b899c9fb13b71b239322859abe5"
  ],
  "garden-gb-b8988cb9600dc679.bin": [
    "garden-gb-9a6df4916183c11f.bin",
    "9a6df4916183c11f21e1f57e4f3022e92bc0237d7d3d7e9e60c63cdc615cfc8e"
  ],
  "garden-gb-b8075bbc92617676.bin": [
    "garden-gb-3f8a027fdff7465a.bin",
    "3f8a027fdff7465a0a8e237a3dc0d2699c17dfa92a02b91cb21da3124fdd6522"
  ],
  "garden-gb-8eb1c5d0dc42e29c.bin": [
    "garden-gb-7abb032639dbc516.bin",
    "7abb032639dbc516e6bcd44ffdd095a07afb7a66bc7d58eb5578e5641813f9b0"
  ],
  "garden-gb-ff0d1ba2a8fbab58.bin": [
    "garden-gb-20c9e17b8299eaee.bin",
    "20c9e17b8299eaeeecc4ca3dba3081a3cf2794753c22a3072d0f6c1a11399e91"
  ],
  "garden-gb-e0e70cb3e7bbafd0.bin": [
    "garden-gb-24f8e6142a7465e3.bin",
    "24f8e6142a7465e3345e239b0b33ff4b36910bb054d96095577f33c446fd88b1"
  ],
  "garden-gb-cd5059381d8051c6.bin": [
    "garden-gb-95d6eba614d0000b.bin",
    "95d6eba614d0000bce8303111f6c60f34d654a6005a887fd150e45cb11c02661"
  ],
  "garden-gb-27f39c9eb0c2196e.bin": [
    "garden-gb-3f916de68d9c6565.bin",
    "3f916de68d9c6565a1d8b5be72b937738f2b8cadda466c8c96302cd8ec4b28cb"
  ],
  "garden-gb-bfa23adec80d12ac.bin": [
    "garden-gb-b6b2b5c98561a5d3.bin",
    "b6b2b5c98561a5d3c3c22b33e1a52d2abb056e2f788ff289a03677ab1632140e"
  ],
  "garden-gb-5c45e5c3b4e37f1a.bin": [
    "garden-gb-701afaa69cdf577f.bin",
    "701afaa69cdf577f8ab55d7562cd9c8907ea5fcaf194d4dc8e32bf33c582141b"
  ],
  "garden-gb-c6f416f58dfd087e.bin": [
    "garden-gb-82f8942709c4f24e.bin",
    "82f8942709c4f24ec547fee1e647ee57a8252edcdf411f43059b63132bda32c7"
  ],
  "garden-gb-2f08f2ed31393b2b.bin": [
    "garden-gb-8830722079048c63.bin",
    "8830722079048c636e750383eb66c5387944e43f8812d056f40561a67d1e6d8d"
  ],
  "garden-gb-0a9b6c4a98de87bc.bin": [
    "garden-gb-ab3b1354fa9ebb99.bin",
    "ab3b1354fa9ebb99ce1362430be56d00b6b51d01b4cbd242567e322746368012"
  ],
  "garden-gb-1e935e82edb6d1bf.bin": [
    "garden-gb-f652a5c78d7d6d8f.bin",
    "f652a5c78d7d6d8fb3cccda08121db13fb177c8653f1193c1d2b7255b71c1bfc"
  ],
  "garden-gb-f5572a9af43f8295.bin": [
    "garden-gb-897a93a1f6aceb64.bin",
    "897a93a1f6aceb64667e06f0ccf05d3856f367e8bb9623f6fda170c41da16084"
  ],
  "garden-gb-dcf14444a032907f.bin": [
    "garden-gb-e9584d7efe8e4547.bin",
    "e9584d7efe8e4547ccd65f8aab87f88151625ab642aa32af04164bce8252dd96"
  ],
  "garden-gb-bded8257e65ac014.bin": [
    "garden-gb-15c436356f5fc39d.bin",
    "15c436356f5fc39dade77cf6b9a3ee35ac48f234a99d8640d7728eec010265b0"
  ],
  "garden-gb-b2d2797ea0c1d477.bin": [
    "garden-gb-658307892605617f.bin",
    "658307892605617fd13e797f2b3194ef6454f30423bdb051fa3c0b12a00fcd3a"
  ],
  "garden-gb-487865bb230c4ef3.bin": [
    "garden-gb-690e1175fe0827ab.bin",
    "690e1175fe0827ab3971cb295f8559d1276e5d0e39feb96465379d0e86078a53"
  ],
  "garden-gb-6c270c3bec46a2d4.bin": [
    "garden-gb-7aafc6a7a24f326a.bin",
    "7aafc6a7a24f326a77686d0f875c7c1922248d6ae29fd20e26c7eccfa1a46b67"
  ],
  "garden-gb-ff7a2a9d003801f9.bin": [
    "garden-gb-ac55c0d41db91015.bin",
    "ac55c0d41db910159b695b17026c4a72489393196a5f31f95ad85f5e69200bae"
  ],
  "garden-gb-1645252f6cecd278.bin": [
    "garden-gb-fcae457aba6d44ab.bin",
    "fcae457aba6d44ab7262af2fda04c0e68ddcd1c1e1160e7a2087fa7ae621e130"
  ],
  "garden-gb-628ae0a36156f61d.bin": [
    "garden-gb-1a273ae1c8ab9dfd.bin",
    "1a273ae1c8ab9dfdd42d753d637e063b3ccb8f2576eafdd39518864c39ae8478"
  ],
  "garden-gb-2bc39aeb073eea10.bin": [
    "garden-gb-e929817b5bfebf2b.bin",
    "e929817b5bfebf2b206e1485a35988300a711c30ca4b6829f66b62a16e737439"
  ],
  "garden-gb-c02f4a148b44283a.bin": [
    "garden-gb-dfc1aec81e252b60.bin",
    "dfc1aec81e252b60b594a35cfa243cf96c541d971463602467e1fb148e72691e"
  ],
  "garden-gb-31e351f49d5f15a0.bin": [
    "garden-gb-71beed733926b77d.bin",
    "71beed733926b77d8ba6475d44832eaac72734611af7aed0ff51411d330a5bb2"
  ],
  "garden-gb-f609c7605e8a5382.bin": [
    "garden-gb-5891f7783aaa2d56.bin",
    "5891f7783aaa2d56c9931defe4315d542f4613799b4b869a861529e40d8b8b69"
  ],
  "garden-gb-c06b34e0cdce5083.bin": [
    "garden-gb-43e48c7e4d078e09.bin",
    "43e48c7e4d078e09a1c6867e66af72d556da917c2e5986d184211ddd743ebea1"
  ],
  "garden-gb-52fcc5b645166c2b.bin": [
    "garden-gb-e20d6cc8764d52a0.bin",
    "e20d6cc8764d52a0c604ff094d9bce3b48972501dbcfdbdfb968f02723374d7e"
  ],
  "garden-gb-11d5d4c21bc6b43a.bin": [
    "garden-gb-4b8f9e2dc1ccbb73.bin",
    "4b8f9e2dc1ccbb733192a6540eb79fc8090dee0dad10cc263794c93a4df952ee"
  ],
  "garden-gb-48251041fdd8ab5e.bin": [
    "garden-gb-ca3d4b382186662b.bin",
    "ca3d4b382186662b69f8319a2f3a96dc1a41823441c315555a50b4d6a3a2bcc9"
  ],
  "garden-gb-91ae76b3587862c5.bin": [
    "garden-gb-a4d1990bb3041ac3.bin",
    "a4d1990bb3041ac3bb2434559fa648cbd9a327626b97e4285ff7efba7dec29ad"
  ],
  "garden-gb-7c4b890967a0467b.bin": [
    "garden-gb-f23015e217628eb2.bin",
    "f23015e217628eb2a7121581bde8c66bf11f1a63f7d2544f29a44c9ea6a48ca9"
  ],
  "garden-gb-98b4a620f57c5b64.bin": [
    "garden-gb-c49ada141e8999c7.bin",
    "c49ada141e8999c772b2cf4e4026aac5b49fa3e764caea775d70f5d21c1d903d"
  ],
  "garden-gb-8a21a7a3b73006de.bin": [
    "garden-gb-240212e69d09b9b6.bin",
    "240212e69d09b9b614947c51bffaaa1e64cf71efc7cdf2aaa199d51f81cb958e"
  ],
  "garden-gb-b7fbac4fdf88a52e.bin": [
    "garden-gb-f31e130931c8b23f.bin",
    "f31e130931c8b23f00dd45133111fde0554236d01f9899c4a6460a34dc3841f7"
  ],
  "garden-gb-646e73727924f08f.bin": [
    "garden-gb-4808638daa97b4e9.bin",
    "4808638daa97b4e93e43946e868fdcc223da45a78e1447662f87a26b0ce7be83"
  ],
  "garden-gb-68e00d9fd0628d7a.bin": [
    "garden-gb-ce5528cd0856df8e.bin",
    "ce5528cd0856df8ee4c59811e79dd56455fe4e2db0b00270e71eb730950a5686"
  ],
  "garden-gb-63a48d98b11c5594.bin": [
    "garden-gb-0d3faae601c866f9.bin",
    "0d3faae601c866f92151300763841b45fb8d4eb61e5286e5033c1234e1766be2"
  ],
  "garden-gb-b95dc918fa28a09e.bin": [
    "garden-gb-0b05bcd299ac6547.bin",
    "0b05bcd299ac654775a7a0caa3aa9d9a37135fd4ee75c741ea1df0819e41af91"
  ],
  "garden-gb-953514d8f64ce5ba.bin": [
    "garden-gb-cd8d299a6c4d527c.bin",
    "cd8d299a6c4d527c533e2f10b9ed5c0b3283ca9d6c8b4954a21e863e3b15d93e"
  ],
  "garden-gb-611b60df56f37c8d.bin": [
    "garden-gb-c6fb21755883de72.bin",
    "c6fb21755883de72a3abd61ae12359c03af856125f534962f7f81f15e8133c55"
  ],
  "garden-gb-e056cb0849437a83.bin": [
    "garden-gb-5785db964b88c224.bin",
    "5785db964b88c224923dd01b6f0e631fa845ea5aedbabe7ff682cf710fc904ac"
  ],
  "garden-gb-d1357165290cf2b4.bin": [
    "garden-gb-22b7f76db00270e2.bin",
    "22b7f76db00270e254f262244dac8cb081bf846a42c4baec3c207b3bf8ea27f6"
  ],
  "garden-gb-efdd538a26efacf9.bin": [
    "garden-gb-864f84332f0dca7c.bin",
    "864f84332f0dca7cdc3833e3569152ce6ccc80ac8ae570ab7110d6478c85d911"
  ],
  "garden-gb-fb596cc4b5d457e8.bin": [
    "garden-gb-bf66879936006c63.bin",
    "bf66879936006c63337653658e05ccc18665bc08e49478468582b75232e68d7f"
  ],
  "garden-gb-37af478d3deaf599.bin": [
    "garden-gb-5a2bcd449cf52f2f.bin",
    "5a2bcd449cf52f2f5b1dff959f6d9040426caa81745a4b8bf401ffd016540dda"
  ],
  "garden-gb-8b2a97d61a8f4908.bin": [
    "garden-gb-40e751efbde20098.bin",
    "40e751efbde200986a4c3ae6e5757cdc6c567cca6d481635523b92c187e243db"
  ],
  "garden-gb-7da75aeb9a8ecbb8.bin": [
    "garden-gb-14bd9409136ddf7a.bin",
    "14bd9409136ddf7a4b73fc4dcd60d1c0f0f6800b36918a802d51b87e42e6f549"
  ],
  "garden-gb-e1a09aa7c1d8ef2e.bin": [
    "garden-gb-436273a38a870f38.bin",
    "436273a38a870f38b9f61bdc20377521a5e73a2b6acf070c54b81cb32da5c3ec"
  ],
  "garden-gb-724b5dfcdd1994d8.bin": [
    "garden-gb-1ac706c9a51e6d2c.bin",
    "1ac706c9a51e6d2c783214648210311eeff180f6fa339c60378c161fae52b285"
  ],
  "garden-gb-76f69408d4b75614.bin": [
    "garden-gb-1518651394560326.bin",
    "1518651394560326a776a48746e90f95d6b9e8dac435399ba83ca27b57651747"
  ],
  "garden-gb-4f1f0d151d747a7f.bin": [
    "garden-gb-a6cc8c168b29257d.bin",
    "a6cc8c168b29257dc6ad7460ccb5d435ca7a2e63f558a7b7ad3c42f81b8e9eba"
  ],
  "garden-gb-529a22f84c2577fe.bin": [
    "garden-gb-ad7f32992ff7e7da.bin",
    "ad7f32992ff7e7da867070956bd07021316548c14d734cea9688d524edd7958e"
  ],
  "garden-gb-f2ae54248aa450b5.bin": [
    "garden-gb-83100869d0fb2d5d.bin",
    "83100869d0fb2d5db83d048c9dc6f479eaa9f5c51b19a4ac2584591453054b33"
  ],
  "garden-gb-0f0af5f01b2f3c59.bin": [
    "garden-gb-4ff8df2dbe0175ca.bin",
    "4ff8df2dbe0175caeb41def9e43c2cb2270458424d3ea3121a28238c1370382c"
  ],
  "garden-gb-d67d06eefa45eda0.bin": [
    "garden-gb-c8bdfbead725e58e.bin",
    "c8bdfbead725e58e7304992a42e96ae42f14732188ac53f58069958b878ca86b"
  ],
  "garden-gb-43d0457062a49acc.bin": [
    "garden-gb-4ae9c613d5da10cd.bin",
    "4ae9c613d5da10cd582e9188d748f4bf8c804d73d8aa63be5429a1054642c464"
  ],
  "garden-gb-e3f5ca4588165ebb.bin": [
    "garden-gb-d8ff933e17196f5f.bin",
    "d8ff933e17196f5fbf7b5ece8be3fa2e538d0bbfd635cb49313f90aef5157f06"
  ],
  "garden-gb-eaa48f3321b09da6.bin": [
    "garden-gb-ba53e1f6a7071222.bin",
    "ba53e1f6a7071222d30af7dc85a6c5f5c3931b25e0b47ca681260e68ed94f811"
  ],
  "garden-gb-9ead7849ca303f2a.bin": [
    "garden-gb-1648b3b5525e7875.bin",
    "1648b3b5525e78756c39619256635840eeff05944c46777658a2a648affc3835"
  ],
  "garden-gb-cf276289cc62cc85.bin": [
    "garden-gb-35506a4f93796acf.bin",
    "35506a4f93796acf9bf1e21c218821508baff195c061d7f4626ad150ac422964"
  ],
  "garden-gb-1dd1547ccf9e518e.bin": [
    "garden-gb-0bd4972a1c8b0043.bin",
    "0bd4972a1c8b00433e4a36e9adeb265e93f7a0186190085a4ebb573ae96f6fce"
  ],
  "garden-gb-2b76dbce9b038a93.bin": [
    "garden-gb-2f236ecac26d8b99.bin",
    "2f236ecac26d8b998d3be9866545294b2c8d340d7c6f341b0ded23bf1567f69e"
  ],
  "garden-gb-d423c48f7a8f4736.bin": [
    "garden-gb-3508c5e792a7da74.bin",
    "3508c5e792a7da74e392b91af0c184c7c88bc568e17b04b510d150c6c2d6633a"
  ],
  "garden-gb-157ab843e3b8be35.bin": [
    "garden-gb-e97f081ac7848a0f.bin",
    "e97f081ac7848a0ff3d1bd7a9bbc8e4db3246f6c72556a9989f3770b8b1d8a6c"
  ],
  "garden-gb-c18e3f6217974515.bin": [
    "garden-gb-f59534440dcf6194.bin",
    "f59534440dcf6194a46611942a287c97253f68a89c93dab9732f7d5dc9ad06ee"
  ],
  "garden-gb-de1df49da71ef499.bin": [
    "garden-gb-96fbf7d69672cda0.bin",
    "96fbf7d69672cda00dfedc5cd11a77144bf6d6186dbbd976a0f2f7e3ba91dab3"
  ],
  "garden-gb-dd435a2011020998.bin": [
    "garden-gb-ac9cbcf8e24209b4.bin",
    "ac9cbcf8e24209b439050d72f6a555e47fea6ca2c857333abb0e8e2e0dc7a9d1"
  ],
  "garden-gb-a5aba2551f32c3dc.bin": [
    "garden-gb-86d3c0e7b0f33177.bin",
    "86d3c0e7b0f33177f145036414b822b5bc755f96a039676adef9006a7386f59b"
  ],
  "garden-gb-eac582c92dae5ae7.bin": [
    "garden-gb-536b2c62e2a88d34.bin",
    "536b2c62e2a88d348e0d069bc6c0db0d6a1e7c0a35641d6e14d850b88c36511a"
  ],
  "garden-gb-59aae96c536b5360.bin": [
    "garden-gb-bb9adf3513988907.bin",
    "bb9adf3513988907e85bc927939ab7672fe230f424a134bc30f27bc5ecd56a80"
  ],
  "garden-gb-41fd1efdb18bc536.bin": [
    "garden-gb-0ae911e60086f73e.bin",
    "0ae911e60086f73ea1d9a8122b6d291547b1445b15a652288009dc34fac9bf40"
  ],
  "garden-gb-aaeceed2f05c7f62.bin": [
    "garden-gb-2e2ba420e65e6088.bin",
    "2e2ba420e65e60884fe2e04a64fc22ab05076cf66839c95c11c4e498b3d6d7a6"
  ],
  "garden-gb-1962bed157e3b3d6.bin": [
    "garden-gb-6e8a6ec677b4bfa0.bin",
    "6e8a6ec677b4bfa0d350e4d628b119b62ee84a97c4fd10f6c7f9409afb40e3e2"
  ],
  "garden-gb-88fe9603f5fdf4ab.bin": [
    "garden-gb-52d6a9be2b52afd9.bin",
    "52d6a9be2b52afd9a5683337acd8d9b22d6c8884f36b611c4159466fbfc91b8d"
  ],
  "garden-gb-1fb610dfa6a80f14.bin": [
    "garden-gb-c0261fb41778ace4.bin",
    "c0261fb41778ace41aab29fbd7790180b867aa7ac0595e34a613f51e06772deb"
  ],
  "garden-gb-3a969854d767c708.bin": [
    "garden-gb-459e01c7c2579894.bin",
    "459e01c7c2579894e7293f00e871216f329ea36a6019169fa2d5eed31e4f3e6c"
  ],
  "garden-gb-6c0de6b3adb0ee94.bin": [
    "garden-gb-7b3cc788da4ec29f.bin",
    "7b3cc788da4ec29fc072fa6e543b68dfb5b74d951943b7d63bf69c7cbd8fbf80"
  ],
  "garden-gb-43b2a122e430a3c1.bin": [
    "garden-gb-ede5d9f7fc989b68.bin",
    "ede5d9f7fc989b68708dd4dd588f3460a7c80e5b3a2a2370e7ec426f925aaeda"
  ],
  "garden-gb-b6b090e678975c73.bin": [
    "garden-gb-26a09392050fb3f9.bin",
    "26a09392050fb3f98b1ffb4c65a81be823048fe0593cbec1cba252cc79db1921"
  ],
  "garden-gb-b7310a5dc2ab2c75.bin": [
    "garden-gb-aad8b13e0b9ddd0d.bin",
    "aad8b13e0b9ddd0d6e90b6a16b7969a5c7c249fffab3c7d8fecd47e9abf377b2"
  ],
  "garden-gb-f1434a5ee981ddab.bin": [
    "garden-gb-65b510e7468044d6.bin",
    "65b510e7468044d68f498d60557f6ed6c462d1e85a8ec164dbf23cdd76c29a19"
  ],
  "garden-gb-e7e0cf4701d94bde.bin": [
    "garden-gb-dab849c59fdeabfb.bin",
    "dab849c59fdeabfb14507e047fc7ad2eb78136566897242ade329ee9eb6df141"
  ],
  "garden-gb-832d8a143916e7e1.bin": [
    "garden-gb-b63818ca02b7223a.bin",
    "b63818ca02b7223aeba9a266e9d0fe76b88205eb954163165c93f8c893b3d353"
  ],
  "garden-gb-c0bd2d6822d69759.bin": [
    "garden-gb-1b5ac90c40c78889.bin",
    "1b5ac90c40c788896744fe498e373d361cac75ae821617e1f998380b3dbd89d1"
  ],
  "garden-gb-4bada23cb96b8496.bin": [
    "garden-gb-5e677cef50d8f758.bin",
    "5e677cef50d8f758990e01d785a72904b7a5c6df14aa1172882255feb12d1b0d"
  ],
  "garden-gb-e67bb01a4bad657d.bin": [
    "garden-gb-1d8a2becfa8caab1.bin",
    "1d8a2becfa8caab1707f09bffac07c86331602c3d4adfcee3dfcc59d1f80b729"
  ],
  "garden-gb-1c5233d27fba3dfe.bin": [
    "garden-gb-4ba9b7b331c44d47.bin",
    "4ba9b7b331c44d4734c59c2426c1621dfb24080306c2de933ed5e0c88ba38e3d"
  ],
  "garden-gb-94f4e5658042182d.bin": [
    "garden-gb-6b7e31d36986acfe.bin",
    "6b7e31d36986acfea62c797f4492463e64986c25c6ae4b2dfc1c9acb91fac88f"
  ],
  "garden-gb-386cef10c10a5f60.bin": [
    "garden-gb-59c1e04703fc5694.bin",
    "59c1e04703fc5694f2cb0690fb653d23524856c2bbd9270b033cfb11570a7765"
  ],
  "garden-gb-9d808bdee152b4f6.bin": [
    "garden-gb-df0dfe4f8d7651d6.bin",
    "df0dfe4f8d7651d6a9ec14fe59cc776fe4b337cabedbd2dd455664d8161d6c1b"
  ],
  "garden-gb-702cba33509c364d.bin": [
    "garden-gb-9196de94fee0b598.bin",
    "9196de94fee0b59821de45824897f28adf5635f702f3825f79020a56ec5939bd"
  ],
  "garden-gb-6142e3f6eef78618.bin": [
    "garden-gb-27aaa384de69072f.bin",
    "27aaa384de69072f05b4992b11ee1751f7122af1b4272212b50448f87de5ca82"
  ],
  "garden-gb-8c1ea70c4d55864f.bin": [
    "garden-gb-c0e3ec004405919b.bin",
    "c0e3ec004405919b2c9897009f28430e4d7fa5d7bd758977da90dcde27bdc7f0"
  ],
  "garden-gb-4121aa2561f5ab69.bin": [
    "garden-gb-715c1925ccdbbaa4.bin",
    "715c1925ccdbbaa4d6785280d72dc327bd56fb2cbd3363fcc20df54c7b5c360d"
  ],
  "garden-gb-5483e14d9e1f61b0.bin": [
    "garden-gb-9d00d52b42eb4c8d.bin",
    "9d00d52b42eb4c8da0263a271a1eb10b5a5350971abc71bd126c07317fc3d4d6"
  ],
  "garden-gb-b7071b6d9b3f5dc9.bin": [
    "garden-gb-7bf46be475fa00d4.bin",
    "7bf46be475fa00d4905d016f93a4385888a6c2601896562c632b7fbc9ecdadbb"
  ],
  "garden-gb-744f7de7ae72e6b1.bin": [
    "garden-gb-6748c11f611ac1c4.bin",
    "6748c11f611ac1c4fa9891b5ae76ffe60d731387241b0f2c236098a4bca2c610"
  ],
  "garden-gb-c25ce8e9ad5eb7ab.bin": [
    "garden-gb-e10bd4c2c67b10f9.bin",
    "e10bd4c2c67b10f943c562567da92d388aae944e27fc7ee1dde582ab33ec97a1"
  ],
  "garden-gb-7d08534c53aaef05.bin": [
    "garden-gb-19212fef91be9b5f.bin",
    "19212fef91be9b5f4310aec2a1937e5ade5a551186874b8cb86ece239e0d765c"
  ],
  "garden-gb-2ae4018fab269956.bin": [
    "garden-gb-3d17e7ceeec82657.bin",
    "3d17e7ceeec826575e3798aaa4d6ce6f49275ebfaf971587682630fc681d9eda"
  ],
  "garden-gb-3f545c8ea6b7c80e.bin": [
    "garden-gb-335537ed2a1ec002.bin",
    "335537ed2a1ec0027b72a7d0d449c52637e858d52d15357d2fc0d77c9667fb85"
  ],
  "garden-gb-29de2e50c8b87497.bin": [
    "garden-gb-3e8473885d993006.bin",
    "3e8473885d993006e26a429e1dc9b3b77b00db54295b71e105e7279746a49432"
  ],
  "garden-gb-63ea3dce2aa7af5f.bin": [
    "garden-gb-864c4f3af2491463.bin",
    "864c4f3af2491463fb8b96b3f74955c511c12813d150e837ea033a2302f6a289"
  ],
  "garden-gb-770b447eea8d75bd.bin": [
    "garden-gb-2eadd144928da523.bin",
    "2eadd144928da5239799badbcaf04273311d3e89590197b361acca422aa9082e"
  ],
  "garden-gb-0b8ff177c7092643.bin": [
    "garden-gb-da4ecf1dbd1de822.bin",
    "da4ecf1dbd1de8221e4c92c878a9738cfd51468c8115d2ea5caf16a6efb19cac"
  ],
  "garden-gb-de0b33585a9e4811.bin": [
    "garden-gb-ae056cffe6a37ff5.bin",
    "ae056cffe6a37ff58f18034c25ab33cbb0dd8999ba0423740697610bdad064d0"
  ],
  "garden-gb-bc1113f1e980c733.bin": [
    "garden-gb-e1ce4000370266fe.bin",
    "e1ce4000370266fe74daa6542803a4fdff04e228c18375abcfca930de4454cb8"
  ],
  "garden-gb-cf2444be5f73e9b3.bin": [
    "garden-gb-266ebe7cb0a80784.bin",
    "266ebe7cb0a80784953748d51c1f18d48ac3f86bfa9e79bab82da2ccd049caf1"
  ],
  "garden-gb-91023a50f5f197b0.bin": [
    "garden-gb-1d951c046df09b7b.bin",
    "1d951c046df09b7bd22a95d8402be9edbea15bbf86be18b9fa42f2baac720c56"
  ],
  "garden-gb-696451def2b50d6c.bin": [
    "garden-gb-2b8a382a6040f4f3.bin",
    "2b8a382a6040f4f3e4fefe2a2ec6480b5c49eb1498032027412d8ea05e1bd2b9"
  ],
  "garden-gb-1f8cc27b2ef10d5f.bin": [
    "garden-gb-45d856721ed5960e.bin",
    "45d856721ed5960e95ed41a35b5e7160a586da6e5c3466527d3033ac303161ff"
  ],
  "garden-gb-727ee6216a07fc90.bin": [
    "garden-gb-a7ec3b28c0e23653.bin",
    "a7ec3b28c0e23653860eef3e6f54d8fa66cbf65ae6c3b4b4e7274ca3baed17f4"
  ],
  "garden-gb-3334cb98ac4b3171.bin": [
    "garden-gb-3999ffd854ad24ad.bin",
    "3999ffd854ad24ad8757540a31034da19d621d7e2a6767a649c18c6bba455cf9"
  ],
  "garden-gb-d9948a6873f63d5f.bin": [
    "garden-gb-82fff4a132a6d06f.bin",
    "82fff4a132a6d06f833b8c835811a44571491a535a9cc74121b6830019be611e"
  ],
  "garden-gb-d18416307eb63d38.bin": [
    "garden-gb-f439d4718f236fb1.bin",
    "f439d4718f236fb15831dbb8acd4a880b685048e86998e23d81bd60ff1ced355"
  ],
  "garden-gb-d93c7abc5958624f.bin": [
    "garden-gb-503256ce0da0d328.bin",
    "503256ce0da0d3284f6da91d5b3b8a1293b1769c724e99818439dd9d0cbdbd25"
  ],
  "garden-gb-c745bd80da199d71.bin": [
    "garden-gb-c45bb728a286ea05.bin",
    "c45bb728a286ea054a057ae3a6fc44fbd3c059d32023420209f8f3ce118574c6"
  ],
  "garden-gb-071fb1f132a81c8b.bin": [
    "garden-gb-75000622896d0531.bin",
    "75000622896d053188552eb2e7ca5838c1f46114dd7f9115020dedc1fec03c17"
  ],
  "garden-gb-f1ed729625c04611.bin": [
    "garden-gb-61229fca67647a8c.bin",
    "61229fca67647a8c4dd2664948fcd90f25444368234a9ef9d7fed6a97fc7c8dd"
  ],
  "garden-gb-41270e374ac6005c.bin": [
    "garden-gb-a7a21572374bc53b.bin",
    "a7a21572374bc53bfc6b6778802cff601135bfc24a0cf53043d5fee91e06b1ae"
  ],
  "garden-gb-a8bef5c46f7c0aa3.bin": [
    "garden-gb-4675c3a3a95ca2dc.bin",
    "4675c3a3a95ca2dcaf33d9a0ca6a5f73abaf24eaf5a495058c95b74a3065f624"
  ],
  "garden-gb-09bb5b934bf43b4e.bin": [
    "garden-gb-4727c544eb6badea.bin",
    "4727c544eb6badead60a38610959b807a1421829e1bf2e764fdfd54bba162f1a"
  ],
  "garden-gb-9eba0f59ae1632c8.bin": [
    "garden-gb-609e141b6e8591d9.bin",
    "609e141b6e8591d94a669fa0fec3997ce580ff16d5a8b9249dc729525bde54db"
  ],
  "garden-gb-6ba61e598938fa58.bin": [
    "garden-gb-9309e2c5a0a54417.bin",
    "9309e2c5a0a54417de113b17c9fd9b1e793076f99c2809e6492a127d2d5c3ae8"
  ],
  "garden-gb-67334847f7a5bec6.bin": [
    "garden-gb-649971fd1b888a26.bin",
    "649971fd1b888a26ad19e3c0c4cda9476dc21ed0d424851fb4827af28bd649af"
  ],
  "garden-gb-cf12fd73ca721782.bin": [
    "garden-gb-fd42b1f47091374f.bin",
    "fd42b1f47091374f217a201619e3a55fd8cd22e329aecffe0776bdab5c853b9d"
  ],
  "garden-gb-1099a16ccae57181.bin": [
    "garden-gb-d5b8c494da62b148.bin",
    "d5b8c494da62b1486c09f7b2434f6cf19c5a8fc3699736c56dcd910ea5da7fbf"
  ],
  "garden-gb-8be7fdcc8a1fe30a.bin": [
    "garden-gb-bfadbebdac6ef02f.bin",
    "bfadbebdac6ef02fc077a05b9a01d0a39f7bb2a20ac147c260a8f73102d18d78"
  ],
  "garden-gb-b0acdeed84ff0466.bin": [
    "garden-gb-6e2ec85711e11a8f.bin",
    "6e2ec85711e11a8f894cac3aac6d9fc28de62df62146572da0fa0ab89a2c2273"
  ],
  "garden-gb-677fea252d630c25.bin": [
    "garden-gb-ad562d2d4f442304.bin",
    "ad562d2d4f44230427ff87fa0644e1f52bb96147822c19dabbac17203cea32fd"
  ],
  "garden-gb-92524342f24080fa.bin": [
    "garden-gb-01bcd3ceb7b54949.bin",
    "01bcd3ceb7b54949279bc9e62dced4a4e64c9f3d21c54609e7f00e306f2d7f8a"
  ],
  "garden-gb-65ae82733a04958b.bin": [
    "garden-gb-59855d0b8c788800.bin",
    "59855d0b8c788800bc8020ea8c0a5a794acc459b4b6041f9629a9024928b58b1"
  ],
  "garden-gb-0e84918431627d13.bin": [
    "garden-gb-d0975ef65a34e1a7.bin",
    "d0975ef65a34e1a701e90f58b1aa7a4095a8bfd755a52bd37bef392490e36a93"
  ],
  "garden-gb-11f9e21291cef1ec.bin": [
    "garden-gb-a087dc918edf404b.bin",
    "a087dc918edf404b45e07c906191f58ce6dc4ec8f3d2c1511b4430a1a1033d87"
  ],
  "garden-gb-29957b995ff92181.bin": [
    "garden-gb-23fc5ec107b9b4c6.bin",
    "23fc5ec107b9b4c65f7f93af1a5c0a2f409e7f1a579f0d24a416e49a639f8bb8"
  ],
  "garden-gb-96d66160e65dadb0.bin": [
    "garden-gb-470a886a0834e002.bin",
    "470a886a0834e002cccdbc0ed2db94816593282b619efaa297295f728ab207f6"
  ],
  "garden-gb-2022bf62b08c2a45.bin": [
    "garden-gb-7a4772824819ff85.bin",
    "7a4772824819ff8542d5a449c8bd7aaae91d38413f791c1581b46be1ef6bdb2a"
  ],
  "garden-gb-b64347e54e695801.bin": [
    "garden-gb-acbb80e5b41a1251.bin",
    "acbb80e5b41a12510000f5a31efd86fe936f1bdfee88dc906eff886385588e89"
  ],
  "garden-gb-a4e5b6ff7d1dcf84.bin": [
    "garden-gb-d366622138f14921.bin",
    "d366622138f1492115dd88fcdf759b0c0b9125689b63ab9841e4cb3f62a129cc"
  ],
  "garden-gb-ccee9ad9d80b29df.bin": [
    "garden-gb-bafa232998148cab.bin",
    "bafa232998148cab6273acf0acf388ea4387e2fce83efa42f84c7b4c733ca7c8"
  ]
}
async function prepareVoiceUpdates() {
  if (!(await caches.has(audioCache))) return
  const cache = await caches.open(audioCache)
  // A device may have both generations cached. Fetch the shared target once.
  const cached = new Set((await cache.keys()).map(request => new URL(request.url).pathname))
  const queue = Object.entries(voiceUpdates).filter(([old]) =>
    cached.has(new URL('data/' + old, self.registration.scope).pathname),
  )
  const pending = new Set()
  let failure
  async function migrate() {
    try {
      while (!failure && queue.length) {
        const [, [file, expected]] = queue.shift()
        if (pending.has(file)) continue
        pending.add(file)
        const path = 'data/' + file
        const valid = async response => {
          if (response?.status !== 200) return false
          const bytes = await response.clone().arrayBuffer()
          const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
          return Array.from(hash, x => x.toString(16).padStart(2, '0')).join('') === expected
        }
        if (await valid(await cache.match(path))) continue
        const response = await fetch(path, {cache: 'reload'})
        if (!await valid(response)) throw Error('Incomplete speech update')
        await cache.put(path, response)
      }
    } catch (error) {
      failure = error || Error('Voice migration stopped')
    }
  }
  await Promise.all([migrate(), migrate(), migrate()])
  if (failure) throw failure
}
const shellHashes = /* shell hashes */ null
function shellURL(path) {
  if (['data/uk.tsv',
    'cloud/access.mjs'].includes(path) || /^data\/(audio|voice-|lines-)/.test(path))
    return path + '?v=34yaji1'
  if (['app.js', 'exam.js', 'appearance.js', 'startup.js', 'data/starter.json', 'data/words.json', 'style.css', 'buddy.js', 'tide.js',
    'engine.js', 'sound.js', 'storage.js', 'cloud/profile.mjs', 'cloud/panel.mjs', 'cloud/auth.mjs'].includes(path))
    return path + '?v=37tide24pages1'
  return path
}

async function installShell() {
  const cache = await caches.open(cacheName)
  const previous = (await caches.keys()).filter(key => key.startsWith(prefix + 'app-'))
  const sources = await Promise.all(previous.map(key => caches.open(key)))
  // A first install can run entirely from the verified full dictionary,
  // even when the optional first-visit shortcut failed. Before replacing
  // an active release, still require the entire new release to validate.
  const upgrading = !!self.registration.active
  const queue = shell.filter(path => path !== 'data/starter.json' || (shellHashes && upgrading))
  async function copy() {
    while (queue.length) {
      const path = queue.shift()
      const url = shellURL(path)
      const tagContent = shellHashes && ['data/words.json', 'data/uk.tsv'].includes(path)
      let verifiedBytes
      async function valid(response) {
        if (response?.status !== 200) return false
        if (!shellHashes) return true
        // Tagged assets need a new Response. Reuse the exact bytes we hash
        // instead of handing a cloned stream back to the constructor.
        const bytes = await (tagContent ? response : response.clone()).arrayBuffer()
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
        if (Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') !== shellHashes[path]) return false
        if (tagContent) verifiedBytes = bytes
        return true
      }
      let response
      if (shellHashes) {
        for (const source of sources) {
          const hit = await source.match(url, { ignoreSearch: true })
          if (await valid(hit)) {
            response = hit
            break
          }
        }
        if (!response) {
          const hit = await fetch(url, { cache: 'force-cache', priority: 'low' })
          if (await valid(hit)) response = hit
        }
      }
      if (!response) {
        response = await fetch(url, { cache: 'reload', priority: 'low' })
        if (!await valid(response)) throw Error('Incomplete application asset: ' + path)
      }
      if (tagContent) {
        const headers = new Headers(response.headers)
        headers.set('X-Yaji-Content', shellHashes[path])
        response = new Response(verifiedBytes, { headers })
      }
      await cache.put(url, response)
    }
  }
  // Bound background traffic and leave connections available for playback.
  await Promise.all([copy(), copy(), copy()])
}
self.addEventListener('install', event => {
  event.waitUntil(installShell().then(prepareVoiceUpdates).then(() => self.skipWaiting()))
})
async function migrateSpeech() {
  // The v2 preview stored the same packs in a single, unscoped cache.
  const legacy = 'vocabulary-garden-20261224-v5'
  if (!(await caches.has(legacy))) return
  const old = await caches.open(legacy)
  const audio = await caches.open(audioCache)
  for (const request of await old.keys()) {
    if (!request.url.startsWith(self.registration.scope)) continue
    if (request.url.endsWith('.bin')) {
      const response = await old.match(request)
      if (response) await audio.put(request, response)
    }
    await old.delete(request)
  }
  if (!(await old.keys()).length) await caches.delete(legacy)
}
async function refreshSpeech() {
  if (!(await caches.has(audioCache))) return
  const audio = await caches.open(audioCache)
  const oldFiles = await audio.keys()
  const current = await caches.open(cacheName)
  const index = await (await current.match('data/audio.json', { ignoreSearch: true })).json()
  const packs = new Set(Object.values(index).flatMap((entry) => [entry.us[0], entry.gb[0]]))
  const available = new Set(oldFiles.map((request) => request.url.split('/').pop().split('.')[0]))
  // Only extend a complete v2 download. Other users fetch new packs on demand.
  const complete = ['us', 'gb'].every((locale) =>
    Array.from({ length: 28 }, (_, i) => locale + i).every((name) => available.has(name)),
  )
  if (complete) {
    const added = [...packs].filter((name) => !available.has(name))
    await audio.addAll(
      added.map((name) => new Request('data/' + name + '.bin', { cache: 'reload' })),
    )
  }
  for (const accent of ['us', 'gb']) {
    const voice = await (await current.match('data/voice-' + accent + '.json', { ignoreSearch: true })).json()
    const lines = await (await current.match('data/lines-' + accent + '.json', { ignoreSearch: true })).json()
    for (const name of [voice.pack, ...Object.keys(voice.studio?.packs || {}), ...Object.keys(lines.packs)]) packs.add(name.slice(0, -4))
  }
  for (const name of Object.keys(voiceUpdates)) packs.add(name.slice(0,-4))
  for (const request of oldFiles) {
    if (!packs.has(request.url.split('/').pop().split('.')[0])) await audio.delete(request)
  }
}
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      await migrateSpeech().catch(() => console.warn('旧版离线语音未能全部迁移，请重新下载'))
      await refreshSpeech().catch(() => console.warn('新增语音包稍后可在设置中下载'))
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName && key !== audioCache && key !== sentenceCache)
          await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  ),
)
async function savedSentence(request, expected) {
  const cache = await caches.open(sentenceCache)
  const hit = await cache.match(request)
  if (!hit) return
  const length = Number(hit.headers.get('Content-Length'))
  if (hit.status === 200 && length > 0 && length <= 32768) {
    const bytes = await hit.clone().arrayBuffer()
    if (bytes.byteLength === length) {
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
      if (Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') === expected) return hit
    }
  }
  await cache.delete(request)
}
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const relative = request.url.slice(self.registration.scope.length)
      const sentence = /^data\/start-([a-f0-9]{64})\.mp3$/.exec(relative)
      if (sentence) {
        // An unavailable disk cache must not suppress a live download.
        const saved = await savedSentence(request, sentence[1]).catch(() => null)
        return saved || fetch(request, { cache: 'no-store' })
      }
      const speech = new URL(request.url).pathname.endsWith('.bin')
      const cache = await caches.open(speech ? audioCache : cacheName)
      // Content-addressed packs use exact URLs. Avoid scanning the whole
      // cache on every download. Keep older query URLs playable.
      const hit = speech ? await cache.match(request) : await cache.match(request, { ignoreSearch: true })
      if (hit) return hit
      if (speech && (request.headers.get('X-Yaji-Playback') || new URL(request.url).search)) {
        const legacy = await cache.match(request, { ignoreSearch: true })
        if (legacy) return legacy
      }
      const response = await fetch(request, speech ? { cache: 'reload' } : {})
      if (!speech || response.status !== 200) return response
      async function storeRecording() {
        // Do not poison the offline cache if a rollout returns a partial file
        // or a successful HTML response in place of a recording.
        const recording = /\/(?:garden|voice|line)-(?:us|gb)-([a-f0-9]{16})\.bin$/.exec(new URL(request.url).pathname)
        if (recording) {
          const data = await response.clone().arrayBuffer()
          const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
          const prefix = [...digest.slice(0,8)].map(x => x.toString(16).padStart(2,'0')).join('')
          if (prefix !== recording[1]) return false
        }
        try {
          await cache.put(request, response.clone())
        } catch {
          // A full device can still play the live response.
        }
        return true
      }
      // Let playback observe network progress. The player only decodes once
      // the stream closes, after the same integrity check used for downloads.
      if (request.headers.get('X-Yaji-Playback') && response.body && typeof TransformStream === 'function') {
        const stream = response.clone().body.pipeThrough(new TransformStream({
          async flush() {
            if (!await storeRecording()) throw Error('Invalid recording')
          },
        }))
        return new Response(stream)
      }
      return await storeRecording() ? response : Response.error()
    })(),
  )
})
