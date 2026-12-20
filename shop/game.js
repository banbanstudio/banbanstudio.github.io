'use strict';
const IT = {
  rice:{n:'稻米',e:'🍚',seed:4,t:12,y:3,stg:['🌱','🌾','🍚'],tier:1},
  carrot:{n:'紅蘿蔔',e:'🥕',seed:5,t:15,y:2,stg:['🌱','🌿','🥕'],tier:1},
  cabbage:{n:'高麗菜',e:'🥬',seed:6,t:18,y:2,stg:['🌱','🌿','🥬'],tier:1},
  tomato:{n:'番茄',e:'🍅',seed:8,t:22,y:2,stg:['🌱','🪴','🍅'],tier:1},
  corn:{n:'玉米',e:'🌽',seed:8,t:24,y:3,stg:['🌱','🌾','🌽'],tier:1},
  potato:{n:'馬鈴薯',e:'🥔',seed:10,t:26,y:3,stg:['🌱','🌿','🥔'],tier:2},
  garlic:{n:'大蒜',e:'🧄',seed:10,t:26,y:3,stg:['🌱','🌿','🧄'],tier:3},
  berry:{n:'草莓',e:'🍓',seed:15,t:32,y:3,stg:['🌱','☘️','🍓'],tier:3},
  tea:{n:'茶葉',e:'🍵',seed:18,t:36,y:3,stg:['🌱','🌿','🍵'],tier:4},
  egg:{n:'雞蛋',e:'🥚',p:6,tier:1},milk:{n:'牛奶',e:'🥛',p:8,tier:1},
  flour:{n:'麵粉',e:'🍞',p:5,tier:2},soy:{n:'醬油',e:'🍶',p:4,tier:2},pork:{n:'豬肉',e:'🥓',p:14,tier:2},beef:{n:'牛肉',e:'🥩',p:24,tier:2},
  chicken:{n:'雞肉',e:'🍗',p:16,tier:3},fish:{n:'鮮魚',e:'🐟',p:20,tier:3},shrimp:{n:'鮮蝦',e:'🦐',p:22,tier:3},
  duck:{n:'鴨肉',e:'🦆',p:38,tier:4},sugar:{n:'糖',e:'🍬',p:3,tier:4},
  duckegg:{n:'鴨蛋',e:'🥚',p:9,tier:2},goatmilk:{n:'羊奶',e:'🍼',p:10,tier:2},quailegg:{n:'鵪鶉蛋',e:'🥚',p:12,tier:3},honey:{n:'蜂蜜',e:'🍯',p:16,tier:3},cheese:{n:'起司',e:'🧀',p:26,tier:4},
  wool:{n:'羊毛',e:'🧶',sell:40},alpacawool:{n:'羊駝毛',e:'☁️',sell:90},silk:{n:'蠶絲',e:'🎀',sell:130}
};
const CROPS=Object.keys(IT).filter(k=>IT[k].seed), MARKET=Object.keys(IT).filter(k=>IT[k].p);
/* 2026-12-08：每天的房租水電（固定成本），依店面等級 */
const RENT=[0,10,40,120,250,450,700,1000,1500,2200,3000];
/* 市場分區：依食材種類，而不是依等級 */
const MKT_SEC=[['🥚 蛋・奶',['egg','milk','duckegg','goatmilk','quailegg','cheese']],['🧂 雜貨・調味',['flour','soy','sugar','honey']],['🥩 肉舖',['pork','beef','chicken','duck']],['🐟 魚市',['fish','shrimp']]];
const ANI = {hen:{n:'母雞',e:'🐔',buy:80,feed:'corn',make:'egg',y:3,t:20,tier:2},cow:{n:'乳牛',e:'🐄',buy:240,feed:'cabbage',make:'milk',y:3,t:30,tier:3},
  /* 2026-11-28 擴充到 10 種：只產蛋、奶、蜜、毛，不宰殺 */
  duck:{n:'鴨子',e:'🦆',buy:120,feed:'rice',make:'duckegg',y:3,t:22,tier:2},goat:{n:'山羊',e:'🐐',buy:180,feed:'carrot',make:'goatmilk',y:3,t:25,tier:2},
  quail:{n:'鵪鶉',e:'🐦',buy:110,feed:'rice',make:'quailegg',y:4,t:18,tier:3},sheep:{n:'綿羊',e:'🐑',buy:260,feed:'cabbage',make:'wool',y:2,t:35,tier:3},
  bee:{n:'蜜蜂',e:'🐝',buy:220,feed:'berry',make:'honey',y:3,t:30,tier:3},buffalo:{n:'水牛',e:'🐃',buy:420,feed:'corn',make:'cheese',y:2,t:40,tier:4},
  alpaca:{n:'羊駝',e:'🦙',buy:520,feed:'carrot',make:'alpacawool',y:2,t:45,tier:4},silkworm:{n:'蠶寶寶',e:'🐛',buy:360,feed:'cabbage',make:'silk',y:2,t:40,tier:4}};
const aniT=k=>ANI[k].t*(S.staff&&S.staff.rancher2?.75:1);
const FIBER=['wool','alpacawool','silk'];
const DI = {
  onigiri:{n:'飯糰',e:'🍙',in:{rice:1},b:18,t:4,tier:1},
  corncob:{n:'烤玉米',e:'🌽',in:{corn:1},b:22,t:5,tier:1},
  salad:{n:'蔬菜沙拉',e:'🥗',in:{cabbage:1,tomato:1},b:32,t:5,tier:1,tag:'cold'},
  omelet:{n:'番茄炒蛋',e:'🍳',in:{tomato:1,egg:1},b:30,t:6,tier:1},
  bento:{n:'喵喵便當',e:'🍱',in:{rice:1,carrot:1,egg:1},b:48,t:7,tier:2},
  soup:{n:'玉米濃湯',e:'🍲',in:{corn:1,milk:1},b:42,t:8,tier:2,tag:'hot'},
  curry:{n:'咖哩飯',e:'🍛',in:{rice:1,potato:1,carrot:1},b:58,t:8,tier:2},
  luroufan:{n:'滷肉飯',e:'🥘',in:{rice:1,pork:1,soy:1},b:55,t:7,tier:2},
  beefnoodle:{n:'紅燒牛肉麵',e:'🍜',in:{flour:1,beef:1,cabbage:1},b:95,t:10,tier:2,tag:'hot'},
  sanbei:{n:'三杯雞',e:'🍗',in:{chicken:1,garlic:1,soy:1},b:115,t:10,tier:3,tag:'hot'},
  steamfish:{n:'清蒸鮮魚',e:'🐟',in:{fish:1,garlic:1},b:125,t:10,tier:3},
  steak:{n:'炭烤牛排',e:'🥩',in:{beef:1,potato:1,garlic:1},b:160,t:12,tier:3},
  tempura:{n:'炸蝦定食',e:'🍤',in:{shrimp:1,flour:1,rice:1},b:135,t:10,tier:3},
  berrymilk:{n:'草莓牛奶',e:'🥤',in:{berry:1,milk:1},b:65,t:5,tier:3,tag:'cold'},
  roastduck:{n:'北京烤鴨',e:'🦆',in:{duck:1,flour:1,cabbage:1},b:320,t:16,tier:4},
  sushi:{n:'壽司拼盤',e:'🍣',in:{rice:1,fish:1,shrimp:1},b:270,t:12,tier:4},
  cake:{n:'草莓蛋糕',e:'🍰',in:{berry:1,milk:1,flour:1,egg:1},b:230,t:14,tier:4,tag:'cold'},
  bubbletea:{n:'珍珠奶茶',e:'🧋',in:{tea:1,milk:1,sugar:1},b:95,t:6,tier:4,tag:'cold'},
  saltyegg:{n:'鹹蛋炒飯',e:'🍚',in:{rice:1,duckegg:1,carrot:1},b:62,t:6,tier:2},
  goatpudding:{n:'羊奶布丁',e:'🍮',in:{goatmilk:1,egg:1},b:60,t:6,tier:2,tag:'cold'},
  quailskewer:{n:'鵪鶉蛋串',e:'🍢',in:{quailegg:1,soy:1},b:52,t:5,tier:3},
  honeycake:{n:'蜂蜜鬆餅',e:'🥞',in:{flour:1,honey:1,egg:1},b:96,t:7,tier:3},
  cheeserice:{n:'起司焗飯',e:'🧀',in:{rice:1,cheese:1,tomato:1},b:150,t:10,tier:4,tag:'hot'},
  feast:{n:'喵喵滿漢宴',e:'🎉',in:{beef:1,duck:1,fish:1,shrimp:1},b:720,t:20,tier:5},
  /* 2026-12-08 聖誕限定料理（12/1～1/1 才會出現在菜單） */
  xm_milk:{n:'聖誕熱牛奶',e:'☕',in:{milk:1,corn:1},b:30,t:4,tier:1,tag:'hot',xmas:1},
  xm_cookie:{n:'聖誕貓咪餅乾',e:'🍪',in:{egg:1,corn:1,milk:1},b:46,t:5,tier:1,xmas:1},
  xm_stew:{n:'暖呼呼聖誕燉菜',e:'🍲',in:{potato:1,carrot:1,milk:1},b:88,t:8,tier:2,tag:'hot',xmas:1},
  xm_cake:{n:'聖誕樹蛋糕',e:'🎂',in:{flour:1,egg:1,milk:1},b:128,t:10,tier:2,xmas:1},
  /* 2026-12-09 春節年菜限定（除夕前 14 天～元宵，才會出現在菜單） */
  cn_greens:{n:'長年菜',e:'🥬',in:{cabbage:1,carrot:1},b:34,t:4,tier:1,tag:'hot',cny:1},
  cn_goatcake:{n:'羊年羊奶甜年糕',e:'🍡',in:{rice:1,goatmilk:1},b:72,t:6,tier:2,cny:1},
  cn_dumpling:{n:'元寶水餃',e:'🥟',in:{flour:1,pork:1,cabbage:1},b:92,t:8,tier:2,tag:'hot',cny:1},
  cn_fish:{n:'年年有餘蒸魚',e:'🐟',in:{fish:1,garlic:1,soy:1},b:165,t:11,tier:3,cny:1}
};
const XMAS=()=>{const d=new Date(),m=d.getMonth()+1,dd=d.getDate();if(/[?&]cny=1/.test(location.search))return false;return m===12||(m===1&&dd<=1)||/[?&]xmas=1/.test(location.search);};
/* 春節：除夕前 14 天到元宵（除夕＋15 天）；?cny=1 可預覽 */
const CNY_EVE={2027:'2027-02-05',2028:'2028-01-25',2029:'2029-02-12',2030:'2030-02-02'};
const CNY=()=>{if(/[?&]cny=1/.test(location.search))return true;const d=new Date(),e=CNY_EVE[d.getFullYear()];if(!e)return false;const t=new Date(e+'T00:00:00'),x=(new Date(d.getFullYear(),d.getMonth(),d.getDate())-t)/864e5;return x>=-14&&x<=15;};
const CATS = {
  xiaodou:{n:'小荳',tol:1.25,pat:26,say:['今天想吃這個！','謝謝～','好好吃！']},
  dingding:{n:'丁丁',tol:1.3,pat:18,say:['快快快我好餓！','讚啦！','下次再來！']},
  feifei:{n:'飛飛',tol:1.2,pat:24,say:['弟弟有好好工作嗎？','嗯，及格。','很不錯喔！']},
  laicai:{n:'來財',tol:1.05,pat:22,say:['價錢我算過了喔。','合理的價格。','哼，還不錯。'],picky:1},
  dudu:{n:'嘟嘟',tol:1.5,pat:30,say:['哥哥我要這個！','好好吃喔！','嘟嘟還要！']},
  axian:{n:'阿暹',tol:1.2,pat:24,say:['同行來交流一下～','生意興隆！','很用心喔！']}
};
const NPCS = {
  shiba:{n:'阿柴',e:'🐶',tol:1.2,pat:24,say:['汪！吃飯囉！','好吃汪！']},
  bear:{n:'熊店長',e:'🐻',tol:1.35,pat:26,say:['大份一點！','吃飽了～']},
  bunny:{n:'兔兔',e:'🐰',tol:1.15,pat:20,say:['有蔬菜嗎？','謝謝你～']},
  panda:{n:'胖達',e:'🐼',tol:1.4,pat:28,say:['我很餓很餓','再來一份！']},
  turtle:{n:'龜爺爺',e:'🐢',tol:1.2,pat:45,say:['慢慢來，不急～','好味道啊']},
  peacock:{n:'孔雀姐姐',e:'🦚',tol:1.6,pat:22,vip:1,tier:4,say:['我要拍照打卡！','五星推薦！','粉絲們快來！']},
  /* 2026-11-28 新客人 10 位 */
  squirrel:{n:'松鼠阿姨',e:'🐿️',tol:1.05,pat:24,picky:1,say:['算一算，划算！','橡實換來的錢要花在刀口上','嗯，好吃！']},
  hedgehog:{n:'刺刺',e:'🦔',tol:1.2,pat:30,say:['那個……我想要這個','謝、謝謝！','好好吃喔～']},
  lamb:{n:'咩咩',e:'🐑',tol:1.25,pat:28,say:['請給我一份，謝謝','咩～好香','下次還要來']},
  otter:{n:'水水',e:'🦦',tol:1.3,pat:20,tier:2,say:['游過來吃飯囉！','讚啦！','再來一份！']},
  penguin:{n:'企企',e:'🐧',tol:1.2,pat:26,tier:2,say:['搖搖擺擺來吃飯','好冰涼～','嘎嘎好吃']},
  raccoon:{n:'浣熊大叔',e:'🦝',tol:1.1,pat:26,tier:2,say:['價錢公道嗎？','不錯不錯','老闆有前途！']},
  koala:{n:'拉拉',e:'🐨',tol:1.3,pat:40,tier:3,say:['呼……慢慢來','吃飽想睡了','嗯……好吃']},
  owl:{n:'貓頭鷹爺爺',e:'🦉',tol:1.25,pat:36,tier:3,say:['嗯，學問就在一粥一飯裡','做得好啊','好味道']},
  hippo:{n:'河河',e:'🦛',tol:1.45,pat:24,tier:3,say:['大份的！','再來再來！','吃飽飽～']},
  lion:{n:'獅王老闆',e:'🦁',tol:1.8,pat:24,vip:1,tier:6,vipMsg:'👑 獅王老闆來了！他出手大方，讓他滿意人氣大增！',say:['給我最好的！','有氣魄，我喜歡！','找零不用了！']}
};
const STAFF = {
  waiter:{who:'dingding',n:'服務生 丁丁',role:'自動把櫃台上的菜送給客人',hire:250,sal:40,tier:2},
  farmer:{who:'dudu',n:'農夫 嘟嘟',role:'作物長好自動收成，再種一樣的',hire:220,sal:40,tier:2},
  chef:{who:'feifei',n:'主廚 飛飛',role:'自動煮客人想吃的菜，煮好放上櫃台',hire:450,sal:80,tier:2},
  rancher:{who:'axian',n:'牧場員 阿暹',role:'自動餵動物、收雞蛋和牛奶',hire:300,sal:50,tier:3},
  accountant:{who:'xiaodou',n:'會計 小荳',role:'精打細算：買種子、買材料都打 9 折',hire:350,sal:60,tier:3},
  manager:{who:'laicai',n:'店長 來財',role:'把每道菜調到客人肯買的好價錢；開分店一定要有店長',hire:1200,sal:150,tier:4},
  /* 2026-11-28 新員工 14 位（書裡的角色） */
  cashier:{who:'amei',e:'🐱',t:'💰',n:'收銀員 阿美',role:'結帳又快又親切，客人願意多等 25%',hire:300,sal:45,tier:2},
  cleaner:{who:'juzi',e:'🐱',t:'🧹',n:'清潔員 橘子',role:'店裡乾乾淨淨，每賣出一份人氣多 +1',hire:250,sal:35,tier:2},
  delivery:{who:'magpie',e:'🐦',t:'🛵',n:'外送員 喜鵲',role:'每天收店多一筆外送收入（店越大賺越多）',hire:400,sal:60,tier:2},
  sous:{who:'mama',e:'🐱',t:'🍳',n:'副主廚 斑斑媽媽',role:'跟主廚一起自動做菜，爐子用得更滿',hire:600,sal:90,tier:3},
  pastry:{who:'bobo',e:'🐱',t:'🧁',n:'甜點師 波波',role:'冰品甜點類（🧊）的菜，煮的時間少一半',hire:500,sal:70,tier:3},
  buyer:{who:'duantui',e:'🐱',t:'🛒',n:'採購員 短腿',role:'菜單要用的市場材料快用完時，自動補貨',hire:450,sal:60,tier:3},
  marketing:{who:'parrot',e:'🦜',t:'📣',n:'行銷企劃 喳喳',role:'到處宣傳，客人來得快 20%',hire:800,sal:110,tier:4},
  guard:{who:'police',e:'🐺',t:'🔦',n:'保全 狼犬警長',role:'看好店面，災害和意外的損失少 30%',hire:900,sal:100,tier:4},
  vet:{who:'ama',e:'🐱',t:'🩺',n:'獸醫 阿嬤',role:'動物健健康康，每次收成多 1 個',hire:700,sal:90,tier:4},
  farmer2:{who:'amian',e:'🐱',t:'🌾',n:'農夫 阿緬',role:'田裡每次收成多 1 個',hire:600,sal:80,tier:4},
  rancher2:{who:'xiaohei',e:'🐱',t:'🪣',n:'牧場員 小黑',role:'動物生產時間縮短 25%',hire:650,sal:80,tier:4},
  legal:{who:'baba',e:'🐱',t:'⚖️',n:'法務 斑斑爸爸',role:'幫你看穿騙局：狐大仙一來就被請出去',hire:1000,sal:120,tier:5},
  hr:{who:'xiaolan',e:'🐯',t:'📋',n:'人資 班長小豹',role:'排班更聰明：全體員工薪水打 9 折',hire:2000,sal:200,tier:6},
  advisor:{who:'xiaoliu',e:'🐱',t:'📈',n:'理財顧問 小溜',role:'幫你把錢顧好：每天多一筆「總資產 0.1%」的理財收益',hire:3000,sal:300,tier:6}
};
const SE={waiter:'🐱',farmer:'🐱',chef:'🐱',rancher:'🐱',accountant:'🐱',manager:'🐱'}; /* 2026-11-28：動物世界，不用人的圖案 */ Object.keys(STAFF).forEach(k=>{STAFF[k].e=STAFF[k].e||SE[k]||'🐱';});
const FB=e=>`onerror="this.outerHTML='<div class=&quot;e&quot; style=&quot;font-size:46px;line-height:1.2&quot;>${e}</div>'"`;
const TIERS = [null,
  {n:'路邊攤',sign:'斑斑小攤',cost:0,plots:3,pens:0,stoves:1,shelf:2,queue:2,tables:0,spawn:9},
  {n:'小店',sign:'斑斑小店',cost:500,plots:6,pens:2,stoves:2,shelf:3,queue:3,tables:0,spawn:7},
  {n:'餐廳',sign:'斑斑食堂',cost:2500,plots:9,pens:4,stoves:3,shelf:4,queue:4,tables:4,spawn:5.5},
  {n:'大飯店',sign:'斑斑大飯店',cost:9000,plots:9,pens:6,stoves:4,shelf:5,queue:5,tables:6,spawn:4.5},
  {n:'連鎖集團',sign:'斑斑飲食集團',cost:25000,plots:9,pens:6,stoves:4,shelf:6,queue:5,tables:6,spawn:4},
  {n:'興櫃公司',sign:'斑斑飲食（興櫃）',cost:200000,plots:9,pens:6,stoves:4,shelf:6,queue:5,tables:6,spawn:3.8,req:{worth:500000,streak:3,branches:2},
   perk:'公司股票開始在「興櫃市場」買賣，財報要公開給大家看。理財中心會出現自己公司的股價！',lesson:'公司長大後可以「<b>公開發行</b>」。興櫃是上市前的練習場：股票可以買賣，但規定比較寬，大家先認識你的公司。'},
  {n:'上櫃公司',sign:'斑斑飲食股份有限公司',cost:600000,plots:9,pens:6,stoves:4,shelf:6,queue:5,tables:6,spawn:3.6,req:{worth:2000000,streak:5,rep:150},fund:1500000,float:.2,
   perk:'第一次<b>募資</b>：賣出公司 20% 的股份，換到 $1,500,000 擴大經營。分店上限增加到 8 家。',lesson:'「<b>募資</b>」就是把公司的一部分（股份）賣給投資人，換來一大筆錢擴大經營。代價是：賺的錢以後要分給股東。'},
  {n:'上市公司',sign:'斑斑集團（上市）',cost:1500000,plots:9,pens:6,stoves:4,shelf:6,queue:5,tables:6,spawn:3.4,req:{worth:6000000,streak:7,branches:5},fund:5000000,float:.4,
   perk:'<b>IPO 上市</b>！再募資 $5,000,000，外部股東持有 40%。每天賺錢時要<b>發股利</b>給股東。分店上限 10 家。',lesson:'上市公司的股票在證券交易所買賣，全國的人都能當你的股東。要定期公布財報、開股東會，賺錢時要分<b>股利</b>給股東。'},
  {n:'跨國企業',sign:'BANBAN Global 斑斑國際',cost:4000000,plots:9,pens:6,stoves:4,shelf:6,queue:5,tables:6,spawn:3.2,req:{worth:15000000,streak:7,staff:6},
   perk:'可以到東京、紐約、新加坡、曼谷開<b>海外分店</b>，收入用外幣計算，會受<b>匯率</b>影響。分店上限 12 家。',lesson:'跨國企業在很多國家做生意。賺到的外幣換回台幣時，<b>匯率</b>會讓收入變多或變少，所以要分散在不同國家。'},
  {n:'控股公司',sign:'斑斑控股',cost:10000000,plots:9,pens:6,stoves:4,shelf:6,queue:5,tables:6,spawn:3,req:{worth:40000000,overseas:2},
   perk:'可以<b>收購子公司</b>（喵喵食品、鮪魚航運……），子公司每天賺的錢都會分給控股公司。分店上限 15 家。',lesson:'<b>控股公司</b>自己不一定開店，而是買下很多公司超過一半的股份來「控制」它們，用子公司的獲利再去投資，像一棵越長越大的樹。'}];
const BRCAP=[5,5,5,5,5,5,5,8,10,12,15];
/* 2026-11-28：總資產目標拉到 1 億——分店收入和開店成本跟著公司等級放大 */
const BRMULT=[1,1,1,1,1,3,10,22,40,80,150]; const brM=()=>BRMULT[S.tier]||1;
const OVERSEAS={tokyo:{n:'東京分店',e:'🇯🇵',cur:'日圓',base:36000,cost:800000},ny:{n:'紐約分店',e:'🇺🇸',cur:'美元',base:52000,cost:1500000},sg:{n:'新加坡分店',e:'🇸🇬',cur:'新幣',base:40000,cost:1000000},bkk:{n:'曼谷分店',e:'🇹🇭',cur:'泰銖',base:28000,cost:600000}};
const SUBS={MEOW:{n:'喵喵食品',e:'🥫',mult:50000},FISH:{n:'鮪魚航運',e:'🚢',mult:50000},YARN:{n:'毛線科技',e:'💻',mult:50000},POWR:{n:'喵喵電力',e:'⚡',mult:80000},BANK:{n:'鮪魚銀行',e:'🏦',mult:50000}};
function corp(){S.corp=S.corp||{float:0,ov:{},subs:{},fx:{}};return S.corp;}
function reqCheck(t){const r=TIERS[t].req||{},out=[];const w=window.FIN?FIN.worth():S.coin;
  if(r.worth)out.push([`總資產 $${r.worth.toLocaleString()}`,w>=r.worth,`目前 $${Math.round(w).toLocaleString()}`]);
  if(r.streak)out.push([`連續 ${r.streak} 天賺錢`,(S.stat.streak||0)>=r.streak,`目前 ${S.stat.streak||0} 天`]);
  if(r.branches)out.push([`分店 ${r.branches} 家`,S.branches>=r.branches,`目前 ${S.branches} 家`]);
  if(r.rep)out.push([`人氣 ${r.rep}`,S.rep>=r.rep,`目前 ${S.rep}`]);
  if(r.staff)out.push([`6 位員工都到齊`,Object.keys(S.staff).length>=6,`目前 ${Object.keys(S.staff).length} 位`]);
  if(r.overseas)out.push([`海外分店 ${r.overseas} 家`,Object.keys(corp().ov).length>=r.overseas,`目前 ${Object.keys(corp().ov).length} 家`]);
  return out;}
const reqOK=t=>reqCheck(t).every(x=>x[1]);
function ownPrice(){return Math.max(5,+((Math.sqrt(Math.max(0,window.FIN?FIN.worth():S.coin))/20)+((S.stat.streak||0)*.3)).toFixed(2));}
const DECOS = [
  {k:'flower',e:'🌷',n:'門口花盆',c:60},{k:'cat',e:'🐱',n:'金色招財貓擺飾',c:180},{k:'neon',e:'🌈',n:'閃亮霓虹招牌',c:300},
  {k:'fountain',e:'⛲',n:'門口噴水池',c:1200,tier:3},{k:'piano',e:'🎹',n:'大廳鋼琴',c:3000,tier:4}];
const WX = {sun:{e:'☀️',n:'晴天',d:'一般的好天氣'},hot:{e:'🔥',n:'大熱天',d:'冷飲、沙拉、蛋糕特別好賣'},rain:{e:'🌧️',n:'下雨天',d:'客人比較少，熱湯熱麵比較好賣'},cold:{e:'❄️',n:'寒流',d:'熱湯、牛肉麵、三杯雞特別好賣'}};
const DAY_LEN=180;
const VEG=['carrot','cabbage','tomato','corn','potato','garlic','berry'];
const GRP={_veg:VEG,_meat:['pork','beef','chicken','duck'],_sea:['fish','shrimp'],_imp:['beef','duck','shrimp','sugar']};
function pickNews(){ S.seenNews=S.seenNews||[]; let ks=Object.keys(NEWS).filter(k=>(!NEWS[k].need||S.tier>=NEWS[k].need)&&!S.seenNews.includes(k)); if(!ks.length){S.seenNews=[];ks=Object.keys(NEWS).filter(k=>!NEWS[k].need||S.tier>=NEWS[k].need);} if(Math.random()<.2)return null; const k=R(ks); S.seenNews.push(k); return k; }
const EV=()=>S.ev?NEWS[S.ev]:null;
/* 2026-12-08：員工年資加薪（每做滿 30 天加薪 5%，最多 +50%）＋雇主負擔勞健保・勞退（約薪水的 19%） */
const RAISE_DAYS=30, RAISE_PCT=.05, RAISE_MAX=10, INS_RATE=.19;
const staffYears=k=>{const h=S.staff[k];if(!h)return 0;if(h.since==null)h.since=S.day;return Math.min(RAISE_MAX,Math.floor((S.day-h.since)/RAISE_DAYS));};
const wageOf=k=>Math.round(STAFF[k].sal*(1+RAISE_PCT*staffYears(k)));
const evMul=k=>evMul0(k)*(window.RISK?RISK.modMkt(k,!!IT[k].seed):1);
function evMul0(k){ const e=EV(); if(!e||!e.p)return 1; if(e.p[k])return e.p[k]; for(const g in GRP){ if(e.p[g]&&GRP[g].includes(k))return e.p[g]; } if(IT[k].seed&&e.p._seed)return e.p._seed; if(IT[k].p&&e.p._mkt)return e.p._mkt; return 1; }
const pr=k=>Math.ceil((IT[k].seed||IT[k].p)*disc()*evMul(k));
function arrow(k){ const m=evMul(k); return m>1?` <span style="color:#d23c2e;font-weight:900">↑${Math.round((m-1)*100)}%</span>`:m<1?` <span style="color:#2f9e58;font-weight:900">↓${Math.round((1-m)*100)}%</span>`:''; }
function newsAffects(e){ const out=[]; if(e.p)Object.entries(e.p).forEach(([k,m])=>{const nm={_seed:'所有種子',_mkt:'市場所有食材',_veg:'蔬菜',_meat:'肉類',_sea:'海鮮',_imp:'進口食材'}[k]||IT[k].e+IT[k].n; out.push(`${nm} ${m>1?'<b style="color:#d23c2e">漲 '+Math.round((m-1)*100)+'%</b>':'<b style="color:#2f9e58">降 '+Math.round((1-m)*100)+'%</b>'}`);});
  if(e.dem)Object.entries(e.dem).forEach(([k,m])=>{const nm=k==='hot'?'熱食':k==='cold'?'冷飲冰品':DI[k].e+DI[k].n; out.push(`${nm} ${m>1?'<b style="color:#2f9e58">更好賣</b>':'<b style="color:#d23c2e">不好賣</b>'}`);});
  if(e.spawn)out.push(e.spawn<1?'客人<b style="color:#2f9e58">變多</b>':'客人<b style="color:#d23c2e">變少</b>'); if(e.mod&&e.mod.days)out.push(`⏳ 影響會<b style="color:#d23c2e">持續 ${e.mod.days} 天</b>`); if(e.tol)out.push(e.tol>0?'客人<b style="color:#2f9e58">比較能接受高價</b>':'客人<b style="color:#d23c2e">對價錢更敏感</b>');
  if(e.sal)out.push('員工薪水 <b style="color:#d23c2e">增加 '+Math.round((e.sal-1)*100)+'%</b>'); if(e.cook)out.push(e.cook>1?'煮菜<b style="color:#d23c2e">變慢</b>':'煮菜<b style="color:#2f9e58">變快</b>'); if(e.int)out.push('存款日利率變成 <b>'+(e.int*100).toFixed(1)+'%</b>');
  if(e.gift)out.push('<b style="color:#2f9e58">獲得 $'+e.gift+'</b>'); if(e.lose)out.push('庫存損失：'+Object.keys(e.lose).map(k=>IT[k].e+IT[k].n).join('、')); if(e.biz)out.push('分店收入 <b style="color:#d23c2e">減少</b>'); if(e.rep)out.push('人氣 '+(e.rep>0?'<b style="color:#2f9e58">+'+e.rep+'</b>':'<b style="color:#d23c2e">'+e.rep+'</b>')); return out; }
function newsStart(){ const e=EV(); if(!e)return; if(e.gift){S.coin+=e.gift;S.today.inc+=e.gift;} if(e.rep)S.rep=Math.max(0,S.rep+e.rep); if(e.lose)Object.entries(e.lose).forEach(([k,f])=>{if(S.stock[k])S.stock[k]=Math.floor(S.stock[k]*(1-f));}); save(); }
const stT=s=>s.T||DI[s.d].t;
function paper(){ const e=EV(); if(!e){ modal(`<span class="x">✕</span><h2>📰 喵喵日報．第 ${S.day} 天</h2><p style="font-size:18px">今天風平浪靜，沒有什麼大新聞。物價正常，好好做生意吧！</p>`); return; }
  modal(`<span class="x">✕</span><div style="border-bottom:3px double #4a3a30;margin-bottom:8px;display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:24px">📰 喵喵日報</b><small>第 ${S.day} 天．頭版</small></div>
  <h2 style="font-size:24px">${e.e} ${e.t}</h2><p style="font-size:16px;line-height:1.7">${e.body}</p>
  <div class="speech" style="margin:8px 0"><b>對小店的影響：</b><br>${newsAffects(e).join('<br>')}</div>
  <div class="grand"><img src="img/zhaocai.webp" style="height:80px"><div class="speech">💡 ${e.lesson}</div></div>`); collect('n:'+S.ev,e.e+e.t.split('，')[0]); }
const QUESTS = [
  {k:'harv',n:'收成 15 個作物',g:15,r:60},{k:'sell',n:'賣出 10 份料理',g:10,r:80},{k:'t2',n:'升級成「小店」',g:2,r:150},
  {k:'hire',n:'聘請第一位員工',g:1,r:120},{k:'sell2',n:'賣出 40 份料理',g:40,r:300},{k:'t3',n:'升級成「餐廳」',g:3,r:600},
  {k:'fox',n:'識破狐大仙的騙局',g:1,r:200},{k:'save1',n:'在銀行存款或定存',g:1,r:100},{k:'ins1',n:'買第一份保險',g:1,r:150},{k:'stock1',n:'第一次買股票',g:1,r:200},{k:'kinds',n:'擁有 4 種理財工具',g:4,r:800},{k:'worth',n:'總資產達到 $50,000',g:50000,r:3000},{k:'profit',n:'單日淨利超過 $1000',g:1000,r:800},{k:'t4',n:'升級成「大飯店」',g:4,r:2000},{k:'br',n:'開第一家分店',g:1,r:5000},{k:'t6',n:'公司登上興櫃',g:6,r:8000},{k:'t8',n:'公司 IPO 上市',g:8,r:30000},{k:'t9',n:'成為跨國企業',g:9,r:60000},{k:'t10',n:'成立控股公司',g:10,r:150000}];

/* 2026-11-28：多位玩家各自存檔，同一台裝置也不會互相蓋掉進度 */
const PROF=(()=>{let p=null;try{p=JSON.parse(localStorage.getItem('mmz_profiles')||'null');}catch(e){}
  if(!p||!Array.isArray(p.list))p={cur:'main',list:[{id:'main',n:'小店長',e:'🐱'}]};
  if(!p.list.length)p.list=[{id:'main',n:'小店長',e:'🐱'}];
  if(!p.list.find(x=>x.id===p.cur))p.cur=p.list[0].id;
  try{localStorage.setItem('mmz_profiles',JSON.stringify(p));}catch(e){} return p;})();
const KEY=PROF.cur==='main'?'mmz_shop_v2':'mmz_shop_v2_'+PROF.cur;
const profName=()=>{const x=PROF.list.find(y=>y.id===PROF.cur);return x?(x.e||'🐱')+' '+x.n:'';};
const MAX_PLAYERS=10; /* 2026-12-02：每台裝置（每個帳號）最多 10 位玩家；可以刪除（第一位「小店長」保留） */
const escP=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function pickPlayer(){const full=PROF.list.length>=MAX_PLAYERS;
  const m=modal(`<span class="x">✕</span><h2>👤 選擇玩家</h2><p class="set-note">每位玩家有自己的店和存檔，互相不影響。最多 ${MAX_PLAYERS} 位（現在 ${PROF.list.length} 位）。</p>
  <div style="display:grid;gap:8px">${PROF.list.map(x=>`<div style="display:flex;gap:8px"><button class="btn${x.id===PROF.cur?'':' ghost'}" data-pl="${escP(x.id)}" style="font-size:20px;flex:1">${escP(x.e||'🐱')} ${escP(x.n)}${x.id===PROF.cur?'（現在）':''}</button>${x.id==='main'?'':`<button class="btn ghost" data-del="${escP(x.id)}" title="刪除這位玩家" style="flex:none;padding:8px 14px;font-size:18px">🗑️</button>`}</div>`).join('')}</div>
  ${full?`<p class="set-note" style="margin-top:10px;text-align:center">玩家已經 ${MAX_PLAYERS} 位，滿了。要新增請先按 🗑️ 刪掉不用的玩家。</p>`:`<div class="set-row" style="margin-top:10px"><input id="np" maxlength="8" placeholder="新玩家的名字" style="flex:1;font-size:18px;padding:8px;border-radius:12px;border:2px solid #e0c9a6;user-select:text;-webkit-user-select:text"><button class="btn red" id="add">＋ 新增玩家</button></div>`}`);m.style.zIndex=9999;
  m.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const id=b.dataset.pl;if(id===PROF.cur){m.remove();return;}try{save();}catch(e){}PROF.cur=id;try{localStorage.setItem('mmz_profiles',JSON.stringify(PROF));}catch(e){}try{if(A.ctx)A.ctx.close();}catch(e){}location.reload();});
  m.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>delPlayer(b.dataset.del,m));
  const add=m.querySelector('#add');if(add)add.onclick=()=>{const n=(m.querySelector('#np').value||'').trim();if(!n){toast('請先輸入名字');return;}if(PROF.list.length>=MAX_PLAYERS){toast('玩家已經滿了');return;}const id='p'+Date.now().toString(36);PROF.list.push({id,n,e:['🐶','🐰','🐻','🐼','🦊','🐨'][PROF.list.length%6]});PROF.cur=id;try{localStorage.setItem('mmz_profiles',JSON.stringify(PROF));}catch(e){}location.reload();};}
function delPlayer(id,parent){const x=PROF.list.find(y=>y.id===id);if(!x||id==='main'||PROF.list.length<2)return;
  const c=modal(`<h2>確定要刪除「${escP(x.e||'🐱')} ${escP(x.n)}」嗎？</h2><p style="font-size:16px;line-height:1.7">這位玩家的店和存檔會<b>一起刪掉，不能復原</b>${window.CLOUD&&CLOUD.signedIn()?'（雲端上的存檔也會刪除）':''}。</p><div class="row"><button class="btn red" id="y">確定刪除</button><button class="btn ghost" id="n">取消</button></div>`);c.style.zIndex=10000;
  c.querySelector('#n').onclick=()=>c.remove();
  c.querySelector('#y').onclick=async()=>{const y=c.querySelector('#y');y.disabled=true;y.textContent='刪除中…';const wasCur=id===PROF.cur;if(wasCur)window.__noSave=true;
    PROF.list=PROF.list.filter(p=>p.id!==id);if(wasCur)PROF.cur=PROF.list[0].id;
    try{localStorage.removeItem('mmz_shop_v2_'+id);localStorage.setItem('mmz_profiles',JSON.stringify(PROF));}catch(e){}
    try{if(window.CLOUD&&CLOUD.removeKid)await CLOUD.removeKid(id);}catch(e){}
    if(wasCur){try{if(A.ctx)A.ctx.close();}catch(e){}location.reload();return;}
    c.remove();if(parent)parent.remove();toast('已刪除玩家');pickPlayer();};}
function fresh(){return {coin:150,rep:0,tier:1,day:1,dayT:0,wx:'sun',plots:[],pens:[],stoves:[],shelf:[],stock:{rice:3,egg:2},price:{},staff:{},deco:{},book:{},stat:{harv:0,sell:0,fox:0,best:0},qdone:{},bank:{dep:0,loan:0},branches:0,today:{inc:0,seed:0,mkt:0,sal:0,inv:0,int:0,br:0},hist:[],free:0,seen:false,music:true};}
let S; try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){S=fresh();}
window.__L0=S.savedAt||0; /* 2026-12-02：雲端存檔用——這次開啟時，本機存檔的時間 */
/* 2026-11-28：設定——遊戲速度（虛擬時鐘：慢速時作物、動物、客人耐心都一起變慢）、字體大小 */
let _anc=Date.now()/1000; const SPD=()=>S.speed||1;
function foldClock(){const r=Date.now()/1000;S.vOff=(S.vOff||0)+(r-_anc)*(SPD()-1);_anc=r;}
function setSpeed(v){foldClock();S.speed=v;}
const sfxG=()=>S.sfxOff?0:.55*(S.sfxVol==null?1:S.sfxVol);
document.documentElement.style.setProperty('--uiz',S.uiz||1);
(()=>{const st=document.createElement('style');st.textContent='.modal .box,.main>.panel,#hint{zoom:var(--uiz,1)}.set-sec{font-weight:900;margin:12px 0 6px;font-size:17px;text-align:left}.set-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0}.set-row .btn{padding:8px 14px;font-size:16px}.set-row .on{background:#f6c85f}.set-row input[type=range]{flex:1;min-width:140px;accent-color:#e06c5a}.set-note{font-size:13px;color:#7a6a5a;text-align:left;margin:2px 0 4px}';document.head.appendChild(st);})();
const T=()=>TIERS[S.tier];
function fit(){ while(S.plots.length<T().plots)S.plots.push({}); while(S.pens.length<T().pens)S.pens.push({}); while(S.stoves.length<T().stoves)S.stoves.push({}); Object.keys(DI).forEach(d=>{if(!S.price[d])S.price[d]=DI[d].b;}); }
fit();
const save=()=>{if(window.__noSave)return;try{foldClock();S.savedAt=Date.now();localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const disc=()=>S.staff.accountant?.9:1;
const unitCost=k=>IT[k].seed?pr(k)/IT[k].y:pr(k);
const dishCost=d=>Object.entries(DI[d].in).reduce((s,[k,c])=>s+c*unitCost(k),0);
const menu=()=>Object.keys(DI).filter(d=>DI[d].tier<=S.tier&&(!DI[d].xmas||XMAS())&&(!DI[d].cny||CNY()));

const A={ctx:null,out:null,fx:null,step:0,next:0,
  init(){if(this.ctx){this.ctx.resume&&this.ctx.resume();return;}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();this.out=this.ctx.createGain();this.out.gain.value=S.music?.3:0;this.out.connect(this.ctx.destination);this.fx=this.ctx.createGain();this.fx.gain.value=sfxG();this.fx.connect(this.ctx.destination);this.next=this.ctx.currentTime+.1;setInterval(()=>this.tick(),60);},
  t(f,t,d,type='triangle',v=.2,dst){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dst||this.out);o.start(t);o.stop(t+d+.05);},
  mel:[64,null,67,69,67,null,64,62, 60,null,62,64,67,null,null,null, 65,null,69,72,69,null,67,65, 64,null,62,60,62,null,null,null],
  ch:[[48,55,64],[45,52,60],[41,48,57],[43,50,59]],
  tick(){if(!this.ctx||BGM.ok)return;const mf=n=>440*Math.pow(2,(n-69)/12),bpm=Q.length>=3?120:96;while(this.next<this.ctx.currentTime+.25){const t=this.next,s=this.step%32,b=Math.floor(s/8),spb=60/bpm/2;
    if(s%8===0)this.ch[b].forEach((n,i)=>this.t(mf(n),t+i*.03,spb*7,'sine',.05));
    if(s%4===2)this.t(mf(this.ch[b][2]+12),t,spb*1.5,'triangle',.04);
    if(bpm>100&&s%2===0)this.t(mf(this.ch[b][0]),t,spb,'triangle',.06);
    const m=this.mel[s];if(m!=null){this.t(mf(m+12),t,spb*2.2,'triangle',.07);this.t(mf(m+24),t,spb*1.2,'sine',.02);}
    this.next+=spb;this.step++;}},
  sfx(k,x=1){if(!this.ctx)return;const t=this.ctx.currentTime+.01,f=this.fx,mf=n=>440*Math.pow(2,(n-69)/12);
    if(k==='coin'){this.t(mf(88),t,.07,'square',.08,f);this.t(mf(95),t+.06,.25,'square',.08,f);}
    if(k==='pop'){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(900,t+.08);g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(f);o.start(t);o.stop(t+.15);}
    if(k==='ding'){this.t(mf(84),t,.6,'sine',.18,f);this.t(mf(91),t+.08,.6,'sine',.12,f);}
    if(k==='plant'){this.t(mf(60),t,.1,'triangle',.15,f);this.t(mf(67),t+.06,.12,'triangle',.12,f);}
    if(k==='up'){[60,64,67,72,76,79,84].forEach((n,i)=>this.t(mf(n),t+i*.07,.35,'triangle',.15,f));}
    if(k==='fanfare'){[60,64,67,72,67,72,76,79,84,88].forEach((n,i)=>{this.t(mf(n),t+i*.12,.5,'square',.08,f);this.t(mf(n-12),t+i*.12,.5,'triangle',.1,f);});}
    if(k==='bad'){this.t(mf(50),t,.25,'sawtooth',.1,f);this.t(mf(46),t+.12,.3,'sawtooth',.1,f);}
    if(k==='click')this.t(mf(76),t,.05,'triangle',.1,f);
    if(k==='moo'){this.t(130,t,.6,'sawtooth',.08,f);this.t(120,t+.2,.5,'sawtooth',.08,f);}
    if(k==='cluck'){[0,.12,.2].forEach(d=>this.t(900,t+d,.06,'square',.06,f));}
    if(k==='meow'){const c=this.ctx,o=c.createOscillator(),g=c.createGain(),bp=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(520*x,t);o.frequency.linearRampToValueAtTime(820*x,t+.12);o.frequency.linearRampToValueAtTime(430*x,t+.45);bp.type='bandpass';bp.frequency.value=1200;bp.Q.value=3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(bp);bp.connect(g);g.connect(f);o.start(t);o.stop(t+.55);}
  }};
/* 2026-11-21：背景音樂改用 Gemini 生成的 mp3（audio/），依場景自動換曲；檔案載不到才退回合成音樂 */
const BGM={ok:false,vol:(S.bgmVol==null?.45:S.bgmVol),cur:'',els:{},rush:false,rushT:0,duck:1,
  el(k){if(!this.els[k]){const a=new Audio('audio/'+k+'.mp3');a.preload='auto';a.loop=k.startsWith('bgm_');a.volume=0;a.addEventListener('playing',()=>{this.ok=true;});this.els[k]=a;}return this.els[k];},
  target(){return S.music?this.vol*this.duck:0;},
  fade(a,to,ms=900,done){const from=a.volume,t0=performance.now();clearInterval(a._f);a._f=setInterval(()=>{const r=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*r));if(r>=1){clearInterval(a._f);done&&done();}},40);},
  play(k){if(k===this.cur)return;const old=this.cur&&this.els[this.cur];this.cur=k;
    if(old)this.fade(old,0,900,()=>{if(this.cur!==k||old!==this.els[this.cur])old.pause();});
    const a=this.el(k);try{a.currentTime=0;}catch(e){}const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{});this.fade(a,this.target(),1200);},
  refresh(){const a=this.cur&&this.els[this.cur];if(a)this.fade(a,this.target(),300);},
  jingle(k,ms){const j=this.el(k);j.volume=S.music?Math.min(1,this.vol*1.6):0;try{j.currentTime=0;}catch(e){}const pr=j.play();if(pr&&pr.catch)pr.catch(()=>{});
    this.duck=.15;this.refresh();clearTimeout(this._j);this._j=setTimeout(()=>{this.duck=1;this.refresh();},ms||5000);},
  scene(){if(document.querySelector('.start'))return 'bgm_theme';
    if(document.querySelector('.cine.ending'))return Date.now()>=(this.themeAt||0)?'bgm_theme':(this.cur||'bgm_day');
    if(S.coin<0)return 'bgm_crisis';
    if(S.dayT<0||S.dayT>DAY_LEN*.85)return 'bgm_night';
    const n=Q.length,t=now();if(!this.rush&&n>=Math.max(3,T().queue-1)){this.rush=true;this.rushT=t;}
    else if(this.rush&&n<=1&&t-this.rushT>20)this.rush=false;
    if(this.rush)return 'bgm_rush';
    if(S.wx==='rain')return 'bgm_rain';
    return S.tier>=4?'bgm_city':'bgm_day';},
  update(){this.play(this.scene());}};
const MEOW={xiaodou:1.25,dingding:1.1,feifei:1.15,laicai:.95,dudu:1.4,axian:1.05,banban:1};
document.addEventListener('pointerdown',()=>{if(!document.querySelector('.start'))A.init();});
// 切到別的分頁、縮小視窗、關掉面板時，音樂自動暫停；回來再繼續
document.addEventListener('visibilitychange',()=>{if(!A.ctx)return;if(document.hidden)A.ctx.suspend();else if(!document.querySelector('.start'))A.ctx.resume();});
window.addEventListener('pagehide',()=>{if(A.ctx)A.ctx.close();});

const $=s=>document.querySelector(s);
const now=()=>{const r=Date.now()/1000;return r+(S.vOff||0)+(r-_anc)*(SPD()-1);};
const R=a=>a[Math.floor(Math.random()*a.length)];
function toast(t){const d=document.createElement('div');d.className='toast';d.innerHTML=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600);}
function floatAt(el,txt,color){if(!el)return;const r=el.getBoundingClientRect();const d=document.createElement('div');d.className='float';d.style.cssText=`left:${r.left+r.width/2-24}px;top:${r.top}px;color:${color}`;d.textContent=txt;document.body.appendChild(d);setTimeout(()=>d.remove(),1000);}
function emo(el,e){if(!el)return;const r=el.getBoundingClientRect();const d=document.createElement('div');d.className='emo';d.style.left=(r.left+r.width/2-15)+'px';d.style.top=(r.top-10)+'px';d.textContent=e;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);}
function flyTo(a0,b0,e,n=1){if(!a0||!b0)return;const a=a0.getBoundingClientRect(),b=b0.getBoundingClientRect();for(let i=0;i<n;i++){const d=document.createElement('div');d.className='fly';if(String(e).charAt(0)==='<')d.innerHTML=e;else d.textContent=e;d.style.left=(a.left+a.width/2-14+Math.random()*30-15)+'px';d.style.top=(a.top+a.height/2-14)+'px';document.body.appendChild(d);setTimeout(()=>{d.style.left=(b.left+b.width/2-14)+'px';d.style.top=b.top+'px';d.style.transform='scale(.5)';d.style.opacity='.6';},30+i*70);setTimeout(()=>d.remove(),800+i*70);}}
function modal(html){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box">${html}</div>`;m.onclick=e=>{if(e.target===m)m.remove();};document.body.appendChild(m);const x=m.querySelector('.x');if(x)x.onclick=()=>m.remove();return m;}
function grandpa(msg,cb){const m=modal(`<div class="grand"><img src="img/zhaocai.webp"><div class="speech">${msg}</div></div><div class="row"><button class="btn" id="ok">好的！</button></div>`);m.querySelector('#ok').onclick=()=>{m.remove();cb&&cb();};}
const ICO=new Set(['rice','egg','milk','carrot','cabbage','tomato','corn']), STGIMG=new Set(['carrot','cabbage','tomato','corn','berry']);
const aniIco=k=>`<img src="a/ani_${k}.webp?v=20261128b" alt="${ANI[k].n}" style="height:1.5em;width:1.5em;object-fit:contain" onerror="this.outerHTML='${ANI[k].e}'">`;
const NEWICO=new Set(['duckegg','goatmilk','quailegg','honey','cheese','wool','alpacawool','silk','flour','duck']);
function ico(k,sz=1.2){if(NEWICO.has(k))return `<img src="a/${k}.webp?v=20261128b" alt="${IT[k].n}" style="height:${sz}em;width:${sz}em;object-fit:contain;vertical-align:-.25em" onerror="this.outerHTML='${IT[k].e}'">`;return ICO.has(k)?`<img src="a/${k}.webp?v=20261128b" alt="${IT[k].n}" style="height:${sz}em;width:${sz}em;object-fit:contain;vertical-align:-.25em">`:IT[k].e;}
function tierPic(t,h=60){const u=t<=3?`a/shop_${t}.webp`:`bg/facade_t${t}.webp`;return `<img src="${u}" onerror="this.onerror=null;this.src='bg/facade_t5.webp'" style="height:${h}px;max-width:${h*1.3}px;object-fit:contain;border-radius:8px">`;}
function collect(key,label){if(!S.book[key]){S.book[key]=1;toast(`📖 圖鑑新增：${label}！`);}}
function earn(n){S.coin+=n;S.today.inc+=n;}
function spend(n,cat){S.coin-=n;S.today[cat]=(S.today[cat]||0)+n;}
function chefAct(cls){ if(window.G3&&G3.ready)G3.chef(cls); }

function bldHTML(t){
  const sign=`<span class="sign ${t>=4?'gold':''} ${S.deco.neon?'neon':''}">${TIERS[t].sign}</span>`;
  if(t===1) return `<div class="bld t1">${sign}<div class="umb"></div><div class="pole"></div></div>`;
  if(t===2) return `<div class="bld t2"><div class="roof"></div><div class="wall">${sign}<div class="win"></div><div class="door"></div><div class="win"></div></div></div>`;
  if(t===3) return `<div class="bld t3"><div class="roof"></div><div class="wall">${sign}<span class="lant" style="left:8%">🏮</span><span class="lant" style="right:8%">🏮</span><div class="win lit"></div><div class="win lit"></div><div class="door"></div><div class="win lit"></div><div class="win lit"></div></div></div>`;
  const fl=n=>`<div class="fl">${'<div class="win lit"></div>'.repeat(n)}</div>`;
  return `<div class="bld t4"><div class="top">${t===5?'🏢':'⭐⭐'} ${sign} ${t===5?'🏢':'⭐⭐'}</div>${fl(6)}${fl(6)}${t===5?fl(6):''}<div class="lobby"><div class="win lit"></div><div class="door"></div><div class="win lit"></div><div class="carpet"></div></div></div>`;
}
let BLDKEY='';
function renderScene(){
  if(!window.G3||!G3.ready)return;
  const t=now();
  G3.setWorld({tier:S.tier,deco:S.deco,branches:S.branches,wx:S.wx,staff:S.staff,
    plots:S.plots.map(p=>{if(!p.k)return null;const sg=t>=p.at+IT[p.k].t?2:(t-p.at)/IT[p.k].t>.45?1:0;return {e:p.fake?(sg===2?'🪨':'❓'):IT[p.k].stg[sg],img:!p.fake&&STGIMG.has(p.k)?p.k+'_'+(sg+1):null};}),
    pens:S.pens.map(p=>p.a||null),houses:S.fin?S.fin.houses.filter(h=>h.k!=='reit').map(h=>h.k).slice(0,12):[],shelf:[...Array(T().shelf)].map((_,i)=>S.shelf[i]?{e:DI[S.shelf[i]].e,p:S.price[S.shelf[i]]}:null),shelfN:T().shelf});
}
/* 2026-12-02：空爐子畫空的平底鍋（原本的 🍳 鍋裡有一顆蛋，看起來像還有東西） */
const EMPTY_PAN='<svg viewBox="0 0 72 64" width="1.3em" height="1.15em" style="vertical-align:-.15em" aria-hidden="true"><g transform="rotate(18 28 32)"><rect x="46" y="27" width="26" height="10" rx="5" fill="#2b2b31" stroke="#9a9aa4" stroke-width="2"/><circle cx="66" cy="32" r="2" fill="#9a9aa4"/><circle cx="28" cy="32" r="22" fill="#2b2b31" stroke="#9a9aa4" stroke-width="3"/><circle cx="28" cy="32" r="15.5" fill="#1d1d22" stroke="#44444c" stroke-width="1.5"/></g></svg>';
/* 2026-12-02：表情符號和菜名對不上的菜，改用自己畫的圖（a/dish_*.svg）。e 仍可直接放進 innerHTML；畫到 3D 櫃台時 scene3d 的 emojiTex 會讀圖 */
/* 2026-12-02 晚：改用 GPT 畫的料理圖示 a/dish_*.webp（8 道） */ const DISH_IMG={omelet:1,luroufan:1,steamfish:1,roastduck:1,saltyegg:1,cheeserice:1,steak:1,feast:1,xm_milk:1,xm_cookie:1,xm_stew:1,xm_cake:1};
Object.keys(DISH_IMG).forEach(k=>{if(DI[k]){DI[k].e0=DI[k].e;DI[k].e=`<img class="dimg" src="a/dish_${k}.webp?v=1202d" alt="${DI[k].n}">`;}});
const TABS=[['farm','🌱 田地'],['ranch','🐮 牧場',2],['kitchen','🍳 廚房'],['market','🛒 市場'],['staff','👥 員工',2]];
let TAB='farm';
function renderTabs(){ $('#tabs').innerHTML=TABS.map(([k,n,tr])=>`<button class="tab ${TAB===k?'on':''} ${tr&&S.tier<tr?'lockt':''}" data-t="${k}">${n}</button>`).join('');
  document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{const tb=TABS.find(x=>x[0]===t.dataset.t);if(tb[2]&&S.tier<tb[2]){A.sfx('bad');toast(`升級成「${TIERS[tb[2]].n}」才會開放`);return;}TAB=t.dataset.t;A.sfx('click');renderTabs();renderBody();}); }
function render(){
  $('#coin').textContent=Math.floor(S.coin); $('#rep').textContent=S.rep; $('#day').textContent=S.day; $('#wx').textContent=WX[S.wx].e; $('#newsT').textContent=EV()?EV().e+' '+EV().t.split('，')[0]:'新聞';
  $('#stock').innerHTML='🧺 '+(Object.entries(S.stock).filter(([k,v])=>v>0).map(([k,v])=>`<span>${ico(k)}×${v}</span>`).join('')||'<small style="color:#aaa">倉庫是空的</small>');
  const nt=TIERS[S.tier+1]; $('#bUp').classList.toggle('has',!!nt&&S.coin>=nt.cost);
  $('#bQuest').classList.toggle('has',QUESTS.some(q=>!S.qdone[q.k]&&qp(q)>=q.g));
  renderScene(); renderBody();
}
let SIG='';
function bodySig(){const t=now();return TAB+'|'+S.tier+'|'+Math.floor(S.coin/50)+'|'+S.plots.map(p=>p.k?(p.k+(t>=p.at+IT[p.k].t?'R':'g')):'_').join(',')+'|'+S.pens.map(p=>p.a?(p.a+(p.at?(t>=p.at+aniT(p.a)?'R':'g'):'H')):'_').join(',')+'|'+S.stoves.map(s=>s.d?(s.d+(t>=s.at+stT(s)?'R':'g')):'_').join(',')+'|'+Object.keys(S.staff).join()+'|'+JSON.stringify(S.stock);}
function renderBody(){
  const b=$('#body'), t=now(); SIG=bodySig(); const sc=b.scrollTop;
  if(TAB==='farm'){
    b.innerHTML=`<div class="plots">${S.plots.map((p,i)=>{ if(!p.k)return `<div class="plot" data-i="${i}" style="font-size:15px;color:#fff;font-weight:900;background:url(a/plot_empty.webp) center/contain no-repeat,repeating-linear-gradient(0deg,#9a6b42 0 12px,#8a5d37 12px 24px);text-shadow:0 1px 3px #000">＋ 種植</div>`;
      const C=IT[p.k], left=Math.max(0,p.at+C.t-t), pr=1-left/C.t;
      if(p.fake) return `<div class="plot" data-i="${i}">${pr>=1?'🪨':'❓'}<div class="bar"><i style="width:${Math.min(100,pr*100)}%"></i></div></div>`;
      const sg=pr>=1?2:pr>.45?1:0; return `<div class="plot ${pr>=1?'ready':''}" data-i="${i}">${STGIMG.has(p.k)?`<img class="stgi" src="a/${p.k}_${sg+1}.webp" style="width:92%;height:92%;object-fit:contain">`:C.stg[sg]}${pr<1?`<div class="bar"><i style="width:${pr*100}%"></i></div><span class="t">${Math.ceil(left)}s</span>`:'<span class="tap">收成！</span>'}</div>`;}).join('')}
      ${[...Array(9-S.plots.length)].map(()=>`<div class="plot lock">🔒 店升級開放</div>`).join('')}</div>`;
    b.querySelectorAll('.plot[data-i]').forEach(el=>el.onclick=()=>tapPlot(+el.dataset.i,el));
  }
  if(TAB==='ranch'){
    b.innerHTML=`<div class="plots">${S.pens.map((p,i)=>{ if(!p.a)return `<div class="pen" data-i="${i}" style="font-size:15px;font-weight:900;color:#6b8a3a">＋ 買動物</div>`;
      const AN=ANI[p.a]; if(!p.at) return `<div class="pen hungry" data-i="${i}"><span class="a">${aniIco(p.a)}</span><span class="tap">餓了！餵${IT[AN.feed].e}</span></div>`;
      const left=Math.max(0,p.at+aniT(p.a)-t),pr=1-left/aniT(p.a);
      return `<div class="pen ${pr>=1?'ready':''}" data-i="${i}"><span class="a">${aniIco(p.a)}</span>${pr<1?`<div class="bar"><i style="width:${pr*100}%"></i></div><span class="t">${Math.ceil(left)}s</span>`:`<span class="tap">收${IT[AN.make].e}！</span>`}</div>`;}).join('')}</div>
      <p style="font-size:13px;color:#8a7a6a">動物要先餵飼料，一段時間後生產蛋、奶、蜂蜜、毛料。自己養比去市場買便宜！</p>
      ${FIBER.some(k=>S.stock[k]>0)?`<div class="sec">🧶 毛料可以賣錢</div>${FIBER.filter(k=>S.stock[k]>0).map(k=>`<div class="up"><div class="e">${ico(k,1.4)}</div><div><b>${IT[k].n}</b> ×${S.stock[k]}<br><small>一個賣 $${IT[k].sell}</small></div><button class="buy" data-sell="${k}">全部賣出 $${IT[k].sell*S.stock[k]}</button></div>`).join('')}`:''}`;
    b.querySelectorAll('[data-sell]').forEach(el=>el.onclick=e=>{e.stopPropagation();const k=el.dataset.sell,n=S.stock[k]||0;if(!n)return;S.stock[k]=0;earn(IT[k].sell*n);A.sfx('coin');floatAt(el,'+$'+IT[k].sell*n,'#c98a00');save();render();});
    b.querySelectorAll('.pen').forEach(el=>el.onclick=()=>tapPen(+el.dataset.i,el));
  }
  if(TAB==='kitchen'){
    b.innerHTML=`<div class="stoves">${S.stoves.map((s,i)=>{if(!s.d)return `<div class="stove"><div class="e">${EMPTY_PAN}</div>空爐子</div>`;const D=DI[s.d],DT=stT(s),left=Math.max(0,s.at+DT-t);
      return left>0?`<div class="stove busy"><div class="e">${D.e}</div><div class="bar"><i style="width:${(1-left/DT)*100}%"></i></div>${Math.ceil(left)}s</div>`:`<div class="stove ready" data-s="${i}"><span class="stvhand">👆</span><div class="e">${D.e}</div>✅ 好了！點我上架</div>`;}).join('')}</div>
      ${S.shelf.length?`<div class="sec">櫃台上的菜</div><div class="shelfrow">${S.shelf.map((d,i)=>`<div class="shelfit"><span class="big">${DI[d].e}</span><b>${DI[d].n}</b><button class="toss" data-x="${i}">🗑️ 丟掉</button></div>`).join('')}</div><div class="need" style="margin:2px 4px 6px">沒有客人要買的菜可以丟掉，把櫃台空出來；但做菜花的材料成本就浪費了。</div>`:''}
      ${[0,1,2,3,4,5].map(tr=>{const ds=Object.keys(DI).filter(d=>tr===0?((DI[d].xmas&&XMAS())||(DI[d].cny&&CNY())):(DI[d].tier===tr&&!DI[d].xmas&&!DI[d].cny)); if(!ds.length)return ''; return `<div class="sec">${tr===0?(CNY()&&!XMAS()?'🧧 春節年菜限定（到元宵，客人特別愛點）':'🎄 聖誕限定菜單（到 1/1，客人特別愛點）'):TIERS[tr].n+'菜單 '+(S.tier<tr?'🔒':'')}</div>`+ds.map(k=>{const D=DI[k],lock=S.tier<D.tier,ok=!lock&&Object.entries(D.in).every(([i,c])=>(S.stock[i]||0)>=c),c=dishCost(k),p=S.price[k];
        return `<div class="recipe ${lock?'lock':''}"><div class="big">${D.e}</div><div><b>${D.n}</b>${D.tag==='hot'?' 🔥':D.tag==='cold'?' 🧊':''}<div class="need">${Object.entries(D.in).map(([i,c2])=>`<span class="${(S.stock[i]||0)>=c2?'':'no'}">${ico(i)}${IT[i].n}</span>`).join(' ＋ ')}</div>
        ${lock?'':`<div class="price">售價 <button data-p="${k}" data-v="-1">－</button>$${p}<button data-p="${k}" data-v="1">＋</button> <span style="color:${p-c>0?'#2f9e58':'#d23c2e'}">成本$${c.toFixed(0)}・每份賺$${(p-c).toFixed(0)}</span></div>`}</div>
        ${lock?'':`<button class="cook" data-c="${k}" ${ok&&S.stoves.some(s=>!s.d)?'':'disabled'}>開煮</button>`}</div>`;}).join('');}).join('')}`;
    b.querySelectorAll('.cook').forEach(el=>el.onclick=()=>cook(el.dataset.c));
    b.querySelectorAll('[data-s]').forEach(el=>el.onclick=()=>toShelf(+el.dataset.s,el));
    b.querySelectorAll('.toss').forEach(el=>el.onclick=()=>tossDish(+el.dataset.x));
    b.querySelectorAll('[data-p]').forEach(el=>el.onclick=()=>{const k=el.dataset.p,st=Math.max(1,Math.round(DI[k].b*.05));S.price[k]=Math.max(5,Math.min(DI[k].b*3,S.price[k]+st*(+el.dataset.v)));A.sfx('click');save();renderBody();renderScene();});
  }
  if(TAB==='market'){
    b.innerHTML=MKT_SEC.map(([nm,ks0])=>{const ks=ks0.filter(k=>IT[k]&&IT[k].p);if(!ks.length)return '';return `<div class="sec">${nm}</div><div class="mk">${ks.map(k=>{const g=IT[k],p=pr(k),lock=S.tier<g.tier;return `<div class="mkc" style="${lock?'opacity:.4':''}"><div class="e">${(ICO.has(k)||NEWICO.has(k))?ico(k,1):g.e}</div><b>${g.n}</b> $${p}${arrow(k)}<br>${lock?`<small>🔒 ${TIERS[g.tier].n}開放</small>`:`<button class="buy" data-b="${k}" data-n="1" ${S.coin>=p?'':'disabled'}>買1</button> <button class="buy" data-b="${k}" data-n="5" ${S.coin>=p*5?'':'disabled'}>買5</button>`}</div>`;}).join('')}</div>`;}).join('')+(S.staff.accountant?'<p style="font-size:13px;color:#2f9e58;font-weight:900">📒 會計小荳幫你殺價：全部 9 折！</p>':'');
    b.querySelectorAll('.buy').forEach(el=>el.onclick=()=>{const k=el.dataset.b,n=+el.dataset.n,c=pr(k)*n;if(S.coin<c)return;spend(c,'mkt');S.stock[k]=(S.stock[k]||0)+n;A.sfx('coin');floatAt(el,'-$'+c,'#d23c2e');save();render();});
  }
  if(TAB==='staff'){
    const sal=Object.keys(S.staff).reduce((s,k)=>s+wageOf(k),0), insT=Math.round(sal*INS_RATE);
    b.innerHTML=`<p style="margin:2px 0 8px;font-size:14px">員工會幫你自動做事，但<b>每天收店要付薪水</b>。現在每天薪水 <b>$${sal}</b>，另外老闆還要幫員工付<b>勞保、健保和勞退</b>（約薪水的 19%）<b>$${insT}</b>。員工每做滿 ${RAISE_DAYS} 天會<b>加薪 5%</b>。付不出薪水，員工會不開心，兩天沒領就離職！</p>`+
      Object.entries(STAFF).map(([k,s])=>{const h=S.staff[k],lock=S.tier<s.tier;const mood=h?(h.unpaid?'😟 上次沒領到薪水':'😊 認真工作中'):'';
      return `<div class="staff ${lock?'lock':''}"><img src="img/${s.who}.webp?v=20261128b" ${FB(s.e)}><div><b>${s.n}</b> ${h?`<span>${mood}</span>`:''}<br><small>${s.role}</small><br><small>簽約金 $${s.hire}・日薪 $${h?wageOf(k):s.sal}${h&&staffYears(k)?`（年資加薪 +${staffYears(k)*5}%）`:''}＋勞健保約 $${Math.round((h?wageOf(k):s.sal)*INS_RATE)}</small></div>
      ${h?`<button class="buy" style="background:#aaa" data-f="${k}">解雇</button>`:lock?`<small>🔒${TIERS[s.tier].n}</small>`:`<button class="buy" data-h="${k}" ${S.coin>=s.hire?'':'disabled'}>聘請</button>`}</div>`;}).join('');
    b.querySelectorAll('[data-h]').forEach(el=>el.onclick=()=>hire(el.dataset.h));
    b.querySelectorAll('[data-f]').forEach(el=>el.onclick=()=>{const k=el.dataset.f;delete S.staff[k];toast(`${STAFF[k].n.split(' ')[1]}離開了……`);save();render();});
  }
  b.scrollTop=sc;
}
function tickBody(){
  const sig=bodySig(); if(sig!==SIG){renderBody();return;}
  const t=now(),b=$('#body');
  const upd=(el,at,dur)=>{if(!el)return 0;const left=Math.max(0,at+dur-t),bar=el.querySelector('.bar i');if(bar)bar.style.width=Math.min(100,(1-left/dur)*100)+'%';const tt=el.querySelector('.t');if(tt)tt.textContent=Math.ceil(left)+'s';return 1-left/dur;};
  if(TAB==='farm')S.plots.forEach((p,i)=>{if(!p.k)return;const el=b.querySelector(`.plot[data-i="${i}"]`);const pr=upd(el,p.at,IT[p.k].t);const si=el&&el.querySelector('img.stgi'); if(si){const sg=pr>=1?3:pr>.45?2:1, u=`a/${p.k}_${sg}.webp`; if(!si.src.endsWith(u))si.src=u;} if(el&&!p.fake&&el.firstChild&&el.firstChild.nodeType===3){const st=IT[p.k].stg[pr>=1?2:pr>.45?1:0];if(el.firstChild.textContent!==st)el.firstChild.textContent=st;}});
  if(TAB==='ranch')S.pens.forEach((p,i)=>{if(p.a&&p.at)upd(b.querySelector(`.pen[data-i="${i}"]`),p.at,aniT(p.a));});
  if(TAB==='kitchen')S.stoves.forEach((s,i)=>{if(!s.d)return;const el=b.querySelectorAll('.stove')[i];if(!el)return;const D=DI[s.d],DT=stT(s),left=Math.max(0,s.at+DT-t);if(!el.classList.contains('busy'))return; /* 2026-12-02：煮好的爐子不再被改寫成「0s」 */ if(left<=0){render();return;} const bar=el.querySelector('.bar i');if(bar)bar.style.width=(1-left/DT)*100+'%';if(el.lastChild&&el.lastChild.nodeType===3)el.lastChild.textContent=Math.ceil(left)+'s';});
}

function tapPlot(i,el){
  const p=S.plots[i];
  if(!p.k){ const m=modal(`<span class="x">✕</span><h2>🌱 要種什麼？</h2>${S.free>0?`<p style="color:#2f9e58;font-weight:900">爺爺送的免費種子還有 ${S.free} 包！</p>`:''}${CROPS.map(k=>{const C=IT[k],lock=C.tier>S.tier,c=pr(k);return `<div class="up ${lock?'done':''}"><div class="e">${ICO.has(k)?ico(k,1):C.e}</div><div><b>${C.n}</b><br><small>種子 $${c}${arrow(k)}・${C.t} 秒・收成 ${C.y} 個</small></div><button class="buy" data-k="${k}" ${!lock&&(S.free>0||S.coin>=c)?'':'disabled'}>${lock?'🔒'+TIERS[C.tier].n:'種！'}</button></div>`;}).join('')}`);
    m.querySelectorAll('[data-k]').forEach(bt=>bt.onclick=()=>{plant(i,bt.dataset.k);m.remove();render();}); return; }
  const C=IT[p.k]; if(now()<p.at+C.t){A.sfx('click');toast(`${C.n}還要 ${Math.ceil(p.at+C.t-now())} 秒`);return;}
  if(p.fake){S.plots[i]={};A.sfx('bad');grandpa('狐大仙的「神奇種子」只長出了石頭！<br>「一秒長大、收成十倍、限時特價」——太好康的事，常常是騙局。');save();render();return;}
  harvest(i,el); save(); setTimeout(render,200);
}
function plant(i,k){ const c=pr(k); if(S.free>0)S.free--; else { if(S.coin<c)return false; spend(c,'seed'); } S.plots[i]={k,at:now(),last:k}; A.sfx('plant'); save(); return true; }
function harvest(i,el){ const p=S.plots[i],C=Object.assign({},IT[p.k],{y:IT[p.k].y+(S.staff.farmer2?1:0)}); S.stock[p.k]=(S.stock[p.k]||0)+C.y; S.stat.harv+=C.y; S.plots[i]={last:p.k}; A.sfx('pop'); setTimeout(()=>A.sfx('pop'),90); if(el){flyTo(el,$('#stock'),C.e,C.y);floatAt(el,'+'+C.y+C.n,'#2f9e58');} collect('c:'+p.k,C.e+C.n); }
function tapPen(i,el){
  const p=S.pens[i];
  if(!p.a){ const m=modal(`<span class="x">✕</span><h2>🐮 買動物</h2>${Object.entries(ANI).map(([k,a])=>{const lock=a.tier>S.tier;return `<div class="up ${lock?'done':''}"><div class="e">${a.e}</div><div><b>${a.n}</b><br><small>吃 ${IT[a.feed].e}${IT[a.feed].n}，每 ${a.t} 秒生產 ${a.y} 個${IT[a.make].e}${IT[a.make].n}</small></div><button class="buy" data-a="${k}" ${!lock&&S.coin>=a.buy?'':'disabled'}>${lock?'🔒'+TIERS[a.tier].n:'$'+a.buy}</button></div>`;}).join('')}`);
    m.querySelectorAll('[data-a]').forEach(bt=>bt.onclick=()=>{const k=bt.dataset.a;spend(ANI[k].buy,'inv');S.pens[i]={a:k};A.sfx(k==='cow'?'moo':'cluck');collect('a:'+k,ANI[k].e+ANI[k].n);m.remove();save();render();}); return; }
  const AN=ANI[p.a];
  if(!p.at){ if(!feed(i)){A.sfx('bad');toast(`沒有${IT[AN.feed].e}${IT[AN.feed].n}了，先去田地種！`);return;} emo(el,'😋'); render(); return; }
  if(now()<p.at+aniT(p.a)){A.sfx(p.a==='cow'?'moo':'cluck');emo(el,'💤');return;}
  collectPen(i,el); render();
}
function feed(i){ const p=S.pens[i],AN=ANI[p.a]; if((S.stock[AN.feed]||0)<1)return false; S.stock[AN.feed]--; p.at=now(); A.sfx(p.a==='cow'?'moo':'cluck'); save(); return true; }
function collectPen(i,el){ const p=S.pens[i],AN=ANI[p.a]; const yy=AN.y+(S.staff.vet?1:0); S.stock[AN.make]=(S.stock[AN.make]||0)+yy; p.at=0; A.sfx('pop'); if(el){flyTo(el,$('#stock'),IT[AN.make].e,yy);emo(el,'❤️');} save(); }
function cook(k){ const D=DI[k],s=S.stoves.findIndex(x=>!x.d); if(s<0)return false; if(!Object.entries(D.in).every(([i,c])=>(S.stock[i]||0)>=c))return false;
  Object.entries(D.in).forEach(([i,c])=>S.stock[i]-=c); S.stoves[s]={d:k,at:now(),T:Math.round(D.t*(S.staff.pastry&&D.tag==='cold'?.5:1)*((EV()&&EV().cook)||1)*(window.RISK?RISK.modP('cook'):1))}; A.sfx('plant'); chefAct('cook'); save(); render(); return true; }
/* 2026-12-02：櫃台上沒人買的菜可以丟掉（材料成本已經花掉，等於浪費），空出櫃台 */
function tossDish(i){ const d=S.shelf[i]; if(!d)return; const c=Math.round(dishCost(d));
  const m=modal(`<div class="grand"><img src="img/zhaocai.webp"><div class="speech">要把 ${DI[d].e}<b>${DI[d].n}</b> 丟掉嗎？<br>做這道菜花掉的材料成本大約 <b style="color:#d23c2e">$${c}</b>，丟掉就<b>收不回來</b>了。</div></div><div class="row"><button class="btn" id="tossNo" style="background:#9aa3a8">先留著</button><button class="btn" id="tossYes">丟掉</button></div>`);
  m.querySelector('#tossNo').onclick=()=>m.remove();
  m.querySelector('#tossYes').onclick=()=>{ m.remove(); const j=S.shelf[i]===d?i:S.shelf.indexOf(d); if(j<0)return; S.shelf.splice(j,1); S.today.waste=(S.today.waste||0)+c; S.stat.waste=(S.stat.waste||0)+1; A.sfx('bad');
    toast(`🗑️ ${DI[d].n} 丟掉了，浪費了大約 $${c} 的材料成本。`);
    if(!S.tipWaste){S.tipWaste=1;setTimeout(()=>grandpa('💡 做好卻賣不掉的菜，材料錢已經花出去、拿不回來了，這叫做<b>浪費（損失）</b>。<br>下次先看客人頭上想吃什麼再煮，就不會白白花成本。'),500);}
    save(); render(); };
}
function toShelf(i,el){ if(S.shelf.length>=T().shelf){A.sfx('bad');if(el)toast('櫃台滿了！先賣給客人');return false;} const d=S.stoves[i].d; S.shelf.push(d); S.stoves[i]={}; A.sfx('ding'); chefAct('cheer'); if(el)flyTo(el,$('#counter'),DI[d].e); collect('d:'+d,DI[d].e+DI[d].n); save(); setTimeout(render,150); return true; }
function hire(k){ const s=STAFF[k]; if(S.coin<s.hire)return; spend(s.hire,'inv'); S.staff[k]={unpaid:0,since:S.day}; Q=Q.filter(c=>c.k!==s.who); A.sfx('fanfare'); A.sfx('meow',MEOW[s.who]); collect('s:'+k,s.n); save(); render();
  grandpa(`${s.n}加入了！🎉<br>${s.role}。<br>每天收店要付 <b>$${s.sal}</b> 薪水，另外還要幫他付<b>勞保、健保和勞退</b>約 <b>$${Math.round(s.sal*INS_RATE)}</b>。做滿 ${RAISE_DAYS} 天會加薪。員工會幫你賺更多錢，但薪水和保險也是<b>成本</b>喔。`); }

/* 2026-12-10 新手放慢（玩家反應開頭節奏太快）：路邊攤前幾天客人比較有耐心、來得比較慢，之後慢慢恢復 */
function EASE(){ if(S.tier>1)return{pat:1,gap:1}; const d=S.day||1; return d<=2?{pat:1.8,gap:1.5}:d<=4?{pat:1.5,gap:1.3}:d<=7?{pat:1.3,gap:1.15}:{pat:1.15,gap:1}; }
let Q=[], SEATS=[], nextCust=now()+6;
function spawnCust(){
  const hiredWho=Object.keys(S.staff).map(k=>STAFF[k].who);
  const pool=[...Object.keys(CATS).filter(k=>!hiredWho.includes(k)).map(k=>({k,img:1,...CATS[k]})),...Object.entries(NPCS).filter(([k,v])=>!v.tier||S.tier>=v.tier).map(([k,v])=>({k,...v}))].filter(c=>!Q.some(q=>q.k===c.k)&&!SEATS.some(s=>s&&s.k===c.k));
  if(!pool.length)return; let c=R(pool); if(c.vip&&Math.random()<.6){const nv=pool.filter(x=>!x.vip);if(nv.length)c=R(nv);}
  const m=menu(); const w=m.map(d=>{let x=1+DI[d].tier*.3; if(S.wx==='hot'&&DI[d].tag==='cold')x*=3; if(S.wx==='cold'&&DI[d].tag==='hot')x*=3; if(S.wx==='rain'&&DI[d].tag==='hot')x*=2; if(S.shelf.includes(d)||canMake(d))x*=2.5; if(DI[d].xmas||DI[d].cny)x*=2.2; const e=EV(); if(e&&e.dem){ if(e.dem[d])x*=e.dem[d]; if(DI[d].tag&&e.dem[DI[d].tag])x*=e.dem[DI[d].tag]; } return x;});
  let r=Math.random()*w.reduce((a,b)=>a+b,0),want=m[0]; for(let i=0;i<m.length;i++){r-=w[i];if(r<=0){want=m[i];break;}}
  Q.push({...c,pat:c.pat*(S.staff.cashier?1.25:1)*EASE().pat,want,born:now(),id:Math.random()}); if(c.img)A.sfx('meow',MEOW[c.k]); else A.sfx('pop'); collect('u:'+c.k,(c.e||'')+c.n);
  if(c.vip)toast(c.vipMsg||'👑 網紅孔雀姐姐來了！讓她滿意，人氣大增！');
}
function moodOf(c){ const left=1-(now()-c.born)/c.pat; return left<.3?'angry':left<.6?'wait':S.shelf.includes(c.want)?'wow':'normal'; }
function layoutOverlays(){ const sc=$('#scene').getBoundingClientRect();
  document.querySelectorAll('#queue .cust').forEach(el=>{ const r=G3.rectOf('cust',el.dataset.id); if(!r)return; el.style.left=(r.left-sc.left)+'px'; el.style.top=(r.top-sc.top)+'px'; el.style.width=r.width+'px'; el.style.height=r.height+'px'; });
  if(fox){ const r=G3.rectOf('fox'); if(r){ fox.style.left=(r.left-sc.left)+'px'; fox.style.top=(r.top-sc.top)+'px'; fox.style.width=r.width+'px'; fox.style.height=r.height+'px'; } } }
function renderQueue(){
  const q=$('#queue'); if(window.G3&&G3.ready)G3.syncQueue(Q,moodOf);
  if([...q.children].map(c=>c.dataset.id).join()!==Q.map(c=>String(c.id)).join()){
    q.innerHTML=Q.map(c=>`<div class="cust ${c.vip?'vip':''}" data-id="${c.id}"><div class="bub"><span class="mood">😊</span>${DI[c.want].e}<small>$${S.price[c.want]}</small></div><div class="pat"><i></i></div></div>`).join('');
    q.querySelectorAll('.cust').forEach(el=>el.onclick=()=>serve(el.dataset.id,el));
  }
  Q.forEach(c=>{const el=q.querySelector(`[data-id="${c.id}"]`);if(!el)return;const left=1-(now()-c.born)/c.pat,i=el.querySelector('.pat i');i.style.width=Math.max(0,left*100)+'%';i.style.background=left<.3?'#ef6351':left<.6?'#ffc93c':'#5cb85c';
    const has=S.shelf.includes(c.want); const md=left<.3?'😠':left<.6?'😐':has?'🤩':'😊'; const me=el.querySelector('.mood'); if(me.textContent!==md)me.textContent=md;
    el.classList.toggle('mad',left<.3); el.classList.toggle('can',has); const sm=el.querySelector('.bub small'),pt='$'+S.price[c.want]; if(sm.textContent!==pt)sm.textContent=pt;});
}
function say(el,t){if(!el)return;const r=el.getBoundingClientRect();const d=document.createElement('div');d.className='say';d.textContent=t;d.style.cssText=`position:fixed;left:${r.left+r.width/2}px;top:${r.top-30}px;transform:translateX(-50%);z-index:60`;document.body.appendChild(d);setTimeout(()=>d.remove(),1800);}
function serve(id,el){
  const c=Q.find(x=>String(x.id)===String(id)); if(!c)return false; const D=DI[c.want];
  const si=S.shelf.indexOf(c.want); if(si<0){ if(el){say(el,`我要${D.n}！`);emo(el,'❓');} return false; }
  const p=S.price[c.want], limit=D.b*(c.tol+(S.tier-1)*.04+((EV()&&EV().tol)||0)+(window.RISK?RISK.modS('tol'):0)+(window.RIVAL?RIVAL.tol():0));
  if(p>limit){ A.sfx('bad'); G3.setExitMood(c.id,'angry'); G3.react(c.id,'angry'); if(el){say(el,c.picky?`$${p}？太貴了，我算過了！`:'好貴喔……不買了');emo(el,'💸');} Q=Q.filter(x=>x!==c); renderQueue(); return true; }
  S.shelf.splice(si,1); S.stat.sell++;
  const fast=(now()-c.born)<c.pat*.4, tip=fast?Math.round(p*.15):0;
  let seat=-1; if(!(window.RISK&&RISK.noDine()))for(let i=0;i<T().tables;i++){ if(!SEATS[i]){seat=i;break;} }
  if(seat>=0){ SEATS[seat]={...c,d:c.want,pay:Math.round(p*1.25)+tip,until:now()+8}; G3.seat(c.id,seat); if(el){say(el,'我要內用！');emo(el,'😋');} }
  else { earn(p+tip); if(el){flyTo(el,$('.pill.coin'),'🪙',3);floatAt(el,'+$'+(p+tip)+(tip?' 含小費':''),'#c98a00');say(el,R(c.say));emo(el,R(['❤️','😋','🥰']));} A.sfx('coin'); }
  S.rep+=(c.vip?8:(fast?2:1))+(S.staff.cleaner?1:0); A.sfx('meow',MEOW[c.k]||1.2); chefAct('cheer'); if(seat<0)G3.setExitMood(c.id,'happy');
  Q=Q.filter(x=>x!==c); save(); render(); renderQueue(); return true;
}
function tickSeats(){ const t=now(); let ch=false; SEATS.forEach((s,i)=>{ if(s&&t>=s.until){ earn(s.pay); A.sfx('coin'); const el=G3.anchor('seat',i); floatAt(el,'+$'+s.pay+' 內用','#c98a00');emo(el,'❤️'); G3.unseat(s.id); SEATS[i]=null; ch=true; } }); }

let staffT=0;
function staffWork(){
  const t=now(), st=S.staff, wiggle=k=>{G3.staff(k,'cheer');emo(G3.anchor('staff',k),R(['💪','✨','👍']));};
  if(st.farmer){ if(S.plots.some(p=>p.k&&!p.fake&&t>=p.at+IT[p.k].t))wiggle('farmer'); S.plots.forEach((p,i)=>{ if(p.k&&!p.fake&&t>=p.at+IT[p.k].t){harvest(i,null);const lk=S.plots[i].last;if(IT[lk]&&S.coin>20&&(S.stock[lk]||0)<12)plant(i,lk);} else if(!p.k&&S.coin>40){const k=p.last||R(CROPS.filter(c=>IT[c].tier<=S.tier));if((S.stock[k]||0)<12)plant(i,k);} }); }
  if(st.rancher){ if(S.pens.some(p=>p.a&&(!p.at||t>=p.at+aniT(p.a))))wiggle('rancher'); S.pens.forEach((p,i)=>{ if(!p.a)return; if(p.at&&t>=p.at+aniT(p.a))collectPen(i,null); if(!p.at)feed(i); }); }
  const chefTick=who=>{ S.stoves.forEach((s,i)=>{ if(s.d&&t>=s.at+stT(s)&&S.shelf.length<T().shelf){toShelf(i,null);wiggle(who);} });
    const wanted=Q.map(c=>c.want).filter(d=>!S.shelf.includes(d)&&!S.stoves.some(s=>s.d===d));
    /* 2026-11-19 修正：主廚先做客人點的菜；「先做起來放」最多只用到櫃台倒數第二格，留一格給客人點的菜，避免櫃台被沒人點的貴菜塞滿 */
    let did=false; for(const d of wanted){ if(!S.stoves.some(s=>!s.d))break; if(S.shelf.length+S.stoves.filter(s=>s.d).length>=T().shelf+1)break; if(cook(d)){did=true;break;} }
    if(!did&&S.shelf.length+S.stoves.filter(s=>s.d).length<T().shelf-1){ const spec=menu().filter(d=>!S.shelf.includes(d)&&!S.stoves.some(s=>s.d===d)&&canMake(d)).sort((a,b)=>DI[b].b-DI[a].b); for(const d of spec){ if(cook(d))break; } } };
  if(st.chef)chefTick('chef'); if(st.sous)chefTick('sous');
  if(st.waiter){ const c=Q.find(c=>S.shelf.includes(c.want)); if(c){ const el=document.querySelector(`.cust[data-id="${c.id}"]`); serve(c.id,el); wiggle('waiter'); } }
  if(st.buyer){ const need={}; menu().forEach(d=>Object.keys(DI[d].in).forEach(k=>{if(IT[k].p&&IT[k].tier<=S.tier)need[k]=1;})); const k=Object.keys(need).find(k=>(S.stock[k]||0)<2&&S.coin>=pr(k)*3+200); if(k){spend(pr(k)*3,'mkt');S.stock[k]=(S.stock[k]||0)+3;wiggle('buyer');} }
  if(st.manager){ menu().forEach(d=>S.price[d]=Math.round(DI[d].b*1.12)); }
}

function endDay(){
  const td=S.today; let sal=0; const quit=[];
  let ins=0; const raised=[];
  Object.keys(S.staff).forEach(k=>{const s=STAFF[k],y0=staffYears(k),ss=Math.round(wageOf(k)*(S.staff.hr?.9:1)*((EV()&&EV().sal)||1)*(window.RISK?RISK.modP('wage'):1)),bi=Math.round(ss*INS_RATE); if(S.coin>=ss+bi){S.coin-=ss+bi;sal+=ss;ins+=bi;S.staff[k].unpaid=0;} else {S.staff[k].unpaid++; if(S.staff[k].unpaid>=2)quit.push(k);}
    const h=S.staff[k]; if(h&&y0<RAISE_MAX&&(S.day+1-h.since)%RAISE_DAYS===0&&S.day+1>h.since)raised.push(k); });
  quit.forEach(k=>delete S.staff[k]); td.sal=sal; td.ins=ins;
  if(raised.length)setTimeout(()=>{const t=setInterval(()=>{if(!document.querySelector('.modal,.cine')){clearInterval(t);grandpa(`🎉 ${raised.map(k=>STAFF[k].n).join('、')} 在店裡做滿 ${RAISE_DAYS} 天了，明天起<b>加薪 ${Math.round(RAISE_PCT*100)}%</b>！<br>💡 員工越做越熟練，老闆也要依<b>年資</b>調薪，才留得住好人才。`);}},500);},600);
  if(S.staff.guard&&(td.loss||0)>0){const back=Math.round(td.loss*.3);S.coin+=back;td.loss-=back;}
  const dlv=S.staff.delivery?Math.round((150+S.rep*.4)*S.tier*(1+S.tier/3)):0; S.coin+=dlv; td.dlv=dlv;
  const FN=FIN.endDay(); const di=0, li=0;
  let br=0; if(S.branches){ br=Math.round((S.branches*(700+Math.round(Math.random()*400))*((EV()&&EV().biz)||1)-S.branches*200)*brM()); S.coin+=br; } td.br=br;
  const C0=corp(); let ovInc=0,subInc=0; const ovRows=[];
  Object.keys(C0.ov).forEach(k=>{const o=OVERSEAS[k];let fx=(C0.fx[k]||1)*(1+(Math.random()*2-1)*.05);if(S.ev==='fxup')fx*=.94;if(S.ev==='fxdown')fx*=1.06;fx=Math.max(.75,Math.min(1.3,fx));C0.fx[k]=fx;const v=Math.round(o.base*fx);ovInc+=v;ovRows.push(`${o.e}${o.n} $${v}（匯率 ${fx>=1?'▲':'▼'}${Math.abs((fx-1)*100).toFixed(0)}%）`);});
  Object.keys(C0.subs).forEach(k=>{subInc+=Math.round((S.mkt&&S.mkt[k]?S.mkt[k].p:20)*SUBS[k].mult*.02);});
  S.coin+=ovInc+subInc;
  const adv=S.staff.advisor?Math.round(Math.max(0,Math.min(FIN.worth()*.001,300000))):0; S.coin+=adv; td.adv=adv;
  const rent=RENT[S.tier]||0; S.coin-=rent; td.rent=rent;
  S._pas=(FN.inc||0)+ovInc+subInc; S._exp=td.seed+td.mkt+td.sal+(td.ins||0)+rent+(FN.exp||0); /* 給結局「財務自由」判斷用 */
  const rFee=window.RISK?RISK.fee():0; S.coin-=rFee;
  let profit=td.inc+br+dlv+adv+FN.net+ovInc+subInc-rFee-td.seed-td.mkt-td.sal-(td.ins||0)-rent-td.inv-(td.loss||0);
  let divOut=0; if(C0.float&&profit>0){divOut=Math.round(profit*C0.float*.3);S.coin-=divOut;profit-=divOut;}
  S.stat.streak=(profit+td.inv)>0?(S.stat.streak||0)+1:0;
  S.stat.best=Math.max(S.stat.best,profit);
  S.hist.unshift({day:S.day,...td,profit}); S.hist=S.hist.slice(0,7);
  const tip = profit<0&&(td.loss||0)>Math.abs(profit)*.5?'今天遇到意外和經營危機，損失不小。這就是為什麼要準備<b>緊急預備金</b>和<b>保險</b>：意外不能避免，但可以把傷害變小。' : profit<0&&td.inv>Math.abs(profit)*.5?'今天花錢升級、擴店或投資，所以帳面是虧的。這叫<b>投資</b>：今天花錢，是為了以後賺更多。' : profit<0&&td.sal>td.inc*.5?'今天薪水花太多了。員工能幫忙，但要確定他們幫你賺的比薪水多。'
    : profit<0&&td.inv>0?'今天買了設備、動物、裝潢或請了人，所以帳面是虧的。這叫<b>投資</b>：今天花錢，是為了以後賺更多。'
    : td.mkt>td.inc*.6?'買材料花太多錢了！自己種、自己養，成本會比較低。'
    : profit>500?'太厲害了！賺錢的關鍵是：<b>收入 − 成本 ＝ 利潤</b>。繼續加油！':'收支記下來，就知道錢花到哪裡去了。這就是記帳的好處！';
  const wx=R(['sun','sun','hot','rain','cold']); const nx=pickNews(); const fc=nx&&NEWS[nx].fc;
  S.dayT=-1; save();
  const m=modal(`<h2>📒 第 ${S.day} 天 收店結算</h2>
    <table class="ledger"><tr><td>🍽️ 賣菜收入</td><td style="color:#2f9e58">+$${td.inc}</td></tr>${br?`<tr><td>🏪 分店收入（扣租金）</td><td style="color:#2f9e58">+$${br}</td></tr>`:''}${dlv?`<tr><td>🛵 外送收入</td><td style="color:#2f9e58">+$${dlv}</td></tr>`:''}${adv?`<tr><td>📈 理財顧問收益</td><td style="color:#2f9e58">+$${adv}</td></tr>`:''}${di?`<tr><td>🏦 存款利息</td><td style="color:#2f9e58">+$${di}</td></tr>`:''}
    <tr><td>🌱 買種子</td><td style="color:#d23c2e">−$${td.seed}</td></tr><tr><td>🛒 買材料</td><td style="color:#d23c2e">−$${td.mkt}</td></tr><tr><td>👥 員工薪水</td><td style="color:#d23c2e">−$${td.sal}</td></tr>${td.ins?`<tr><td>🏥 勞健保・勞退（老闆負擔）</td><td style="color:#d23c2e">−$${td.ins}</td></tr>`:''}${td.rent?`<tr><td>🏠 房租・水電（固定成本）</td><td style="color:#d23c2e">−$${td.rent}</td></tr>`:''}
    <tr><td>🏗️ 投資（升級、設備、動物、裝潢、聘人）</td><td style="color:#d23c2e">−$${td.inv}</td></tr>${li?`<tr><td>🏦 貸款利息</td><td style="color:#d23c2e">−$${li}</td></tr>`:''}
    ${td.loss?`<tr><td>💥 災害、經營危機的損失（扣掉保險理賠）</td><td style="color:#d23c2e">−$${td.loss}</td></tr>`:''}${td.waste?`<tr><td>🗑️ 丟掉的菜（浪費的材料成本，已算在上面的種子、材料裡）</td><td style="color:#b0652a">$${td.waste}</td></tr>`:''}${FN.rows?`<tr><td colspan="2" style="background:#f4f8ff;font-weight:900">💼 理財收支</td></tr>${FN.rows}`:''}${ovInc?`<tr><td>🌏 海外分店（${ovRows.join('、')}）</td><td style="color:#2f9e58">+$${ovInc}</td></tr>`:''}${subInc?`<tr><td>🏛️ 子公司上繳獲利</td><td style="color:#2f9e58">+$${subInc}</td></tr>`:''}${rFee?`<tr><td>${rFee>0?'⚠️ 經營危機的額外支出（加租等）':'📝 合約固定收入'}</td><td style="color:${rFee>0?'#d23c2e':'#2f9e58'}">${rFee>0?'−':'+'}$${Math.abs(rFee)}</td></tr>`:''}${divOut?`<tr><td>🧾 發股利給外部股東（持股 ${Math.round(C0.float*100)}%）</td><td style="color:#d23c2e">−$${divOut}</td></tr>`:''}
    <tr class="sum"><td>今天${profit>=0?'賺了':'虧了'}</td><td style="color:${profit>=0?'#2f9e58':'#d23c2e'}">${profit>=0?'+':''}$${profit}</td></tr></table>
    ${quit.length?`<p style="color:#d23c2e;font-weight:900">😢 ${quit.map(k=>STAFF[k].n).join('、')} 兩天沒領到薪水，離職了……</p>`:''}
    ${S.tier>=6?`<p style="text-align:center;font-weight:900;margin:6px 0 0">📈 斑斑飲食股價 $${ownPrice()}（連續賺錢 ${S.stat.streak} 天）</p>`:''}<p style="text-align:center;font-weight:900;margin:8px 0 0">💼 總資產（現金＋存款＋投資＋房子−負債）：$${FN.worth.toLocaleString()}</p>
    <div class="grand" style="margin-top:10px"><img src="img/zhaocai.webp" style="height:80px"><div class="speech">${tip}</div></div>
    <p style="font-weight:900;text-align:center">明天天氣：${WX[wx].e} ${WX[wx].n}——${WX[wx].d}</p>${fc?`<div class="speech" style="background:#fff3c4">📢 <b>新聞快報</b>：${fc}<br><small>提早準備的老闆，就能賺到這波！</small></div>`:''}<div class="row"><button class="btn red" id="nx">開始第 ${S.day+1} 天 ☀️</button></div>`);
  A.sfx('fanfare');
  m.onclick=null;
  m.querySelector('#nx').onclick=()=>{m.remove();S.day++;S.dayT=0;S.wx=wx;S.ev=nx;S.today={inc:0,seed:0,mkt:0,sal:0,inv:0,int:0,br:0,loss:0};if(S.ev&&NEWS[S.ev].mod){const md=Object.assign({},NEWS[S.ev].mod);md.until=S.day+(md.days||1)-1;delete md.days;S.mods=(S.mods||[]).concat(md);}newsStart();FIN.onNews();save();render();if(S.ev)setTimeout(paper,300);FIN.popNews();if(window.RISK)RISK.start();};
}

$('#bUp').onclick=()=>{
  const nt=TIERS[S.tier+1];
  const m=modal(`<span class="x">✕</span><h2>🏗️ 升級小店</h2>
    <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-bottom:8px;align-items:center">${TIERS.slice(1).map((t,i)=>`<span class="pill" style="font-size:13px;padding:3px 8px;${i+1===S.tier?'background:var(--gold)':i+1<S.tier?'opacity:.5':''}">${['🛒','🏪','🍽️','🏨','🏢','📋','📊','🔔','🌏','🏛️'][i]} ${t.n}</span>${i<TIERS.length-2?'→':''}`).join('')}</div>
    ${nt&&nt.req?`<div class="up"><div class="e">${tierPic(S.tier+1,56)}</div><div><b>升級成「${nt.n}」</b><br><small>${nt.perk}</small><div style="font-size:13px;margin-top:4px">${reqCheck(S.tier+1).map(([a,ok,c])=>`<div>${ok?'✅':'⬜'} ${a}　<span style="color:#8a7a6a">${c}</span></div>`).join('')}</div></div><button class="buy" id="go" ${S.coin>=nt.cost&&reqOK(S.tier+1)?'':'disabled'}>$${nt.cost.toLocaleString()}</button></div>`:''}
    ${nt&&!nt.req?`<div class="up"><div class="e">${tierPic(S.tier+1,56)}</div><div><b>升級成「${nt.n}」</b><span class="tag need">需要</span><br><small>田地 ${nt.plots}・牧場 ${nt.pens}・爐子 ${nt.stoves}・櫃台 ${nt.shelf} 格・客人 ${nt.queue} 位${nt.tables?'・內用 '+nt.tables+' 桌（內用多付 25%）':''}<br>新菜色：${Object.values(DI).filter(d=>d.tier===S.tier+1).map(d=>d.e+d.n).join('、')}</small></div><button class="buy" id="go" ${S.coin>=nt.cost?'':'disabled'}>$${nt.cost}</button></div>`:''}${nt?'':'<p>已經是最高等級：斑斑控股！🏛️</p>'}
    ${S.tier>=5?`<div class="up"><div class="e">🏪</div><div><b>開一家分店（${S.branches}/${BRCAP[S.tier]}）</b><span class="tag need">需要</span><br><small>每家分店每天幫你賺約 $${(700*brM()).toLocaleString()}～${(1100*brM()).toLocaleString()}，要付 $${(200*brM()).toLocaleString()} 租金（公司越大，分店越賺）。<b>必須先聘請店長來財</b>。</small></div><button class="buy" id="br" ${S.coin>=5000*brM()&&S.staff.manager&&S.branches<BRCAP[S.tier]?'':'disabled'}>$${(5000*brM()).toLocaleString()}</button></div>`:''}
    ${S.tier>=9?`<div class="sec">🌏 海外分店（收入會受匯率影響）</div>`+Object.entries(OVERSEAS).map(([k,o])=>`<div class="up ${corp().ov[k]?'done':''}"><div class="e">${o.e}</div><div><b>${o.n}</b><br><small>每天約賺 ${o.base} 元的${o.cur}收入，換回台幣看當天匯率</small></div>${corp().ov[k]?'<b>✔</b>':`<button class="buy" data-ov="${k}" ${S.coin>=o.cost?'':'disabled'}>$${o.cost.toLocaleString()}</button>`}</div>`).join(''):''}
    ${S.tier>=10?`<div class="sec">🏛️ 收購子公司（買下超過一半股份）</div>`+Object.entries(SUBS).map(([k,o])=>{const p=Math.round(((S.mkt&&S.mkt[k])?S.mkt[k].p:20)*o.mult);return `<div class="up ${corp().subs[k]?'done':''}"><div class="e">${o.e}</div><div><b>${o.n}</b><br><small>收購價依今天股價計算；子公司每天把部分獲利交給控股公司</small></div>${corp().subs[k]?'<b>✔ 子公司</b>':`<button class="buy" data-sub="${k}" ${S.coin>=p?'':'disabled'}>$${p.toLocaleString()}</button>`}</div>`;}).join(''):''}
    <div class="sec">裝潢 <span class="tag want">想要</span>（很漂亮，但不會多賺錢）</div>
    ${DECOS.map(d=>{const lock=d.tier&&S.tier<d.tier;return `<div class="up ${S.deco[d.k]?'done':''}"><div class="e">${["flower","cat","neon"].includes(d.k)?`<img src="a/deco_${d.k}.webp" style="width:52px;height:52px;object-fit:contain">`:d.e}</div><div><b>${d.n}</b></div>${S.deco[d.k]?'<b>✔</b>':`<button class="buy" data-d="${d.k}" ${!lock&&S.coin>=d.c?'':'disabled'}>${lock?'🔒':'$'+d.c}</button>`}</div>`;}).join('')}`);
  const go=m.querySelector('#go'); if(go)go.onclick=()=>{ spend(nt.cost,'inv'); m.remove(); levelUp(); };
  const br=m.querySelector('#br'); if(br)br.onclick=()=>{ spend(5000*brM(),'inv'); S.branches++; A.sfx('fanfare'); m.remove(); save(); render(); toast(`🏪 第 ${S.branches} 家分店開幕！`); };
  m.querySelectorAll('[data-ov]').forEach(b=>b.onclick=()=>{const k=b.dataset.ov,o=OVERSEAS[k];spend(o.cost,'inv');corp().ov[k]=1;A.sfx('fanfare');m.remove();save();render();grandpa(`${o.e} ${o.n}開幕了！<br>海外分店賺的是${o.cur}，每天換回台幣時，<b>匯率</b>好收入就多，匯率差收入就少。開在不同國家，可以<b>分散匯率風險</b>。`);});
  m.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{const k=b.dataset.sub,p=Math.round(S.mkt[k].p*SUBS[k].mult);spend(p,'inv');corp().subs[k]=1;A.sfx('fanfare');m.remove();save();render();grandpa(`🏛️ 收購成功！${SUBS[k].e}${SUBS[k].n}變成斑斑控股的<b>子公司</b>了。<br>以後它每天賺的錢，有一部分會交給控股公司。`);});
  m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ const d=DECOS.find(x=>x.k===b.dataset.d); spend(d.c,'inv'); S.deco[d.k]=1; A.sfx('up'); m.remove(); save(); render();
    if(TIERS[S.tier+1]&&S.coin<TIERS[S.tier+1].cost) grandpa(`${d.e} 好漂亮！<br>不過，升級店面還差一點錢喔。<b>先顧需要，再想想要</b>，小店才會越開越大。`); else toast(`${d.e} ${d.n} 擺好了！`); });
};
function levelUp(){
  S.tier++; fit(); const NT=T(); if(NT.fund){const c0=corp();c0.float=NT.float;S.coin+=NT.fund;} save();
  const c=document.createElement('div'); c.className='cine';
  c.innerHTML=`<h1>🎉 升級成「${T().n}」！</h1><div style="position:absolute;top:22vh">${tierPic(S.tier,180)}</div>    <div class="speech" style="max-width:520px;flex:none">田地 ${T().plots} 塊・牧場 ${T().pens} 欄・爐子 ${T().stoves} 個・櫃台 ${T().shelf} 格${T().tables?'・內用 '+T().tables+' 桌':''}<br>新菜色：${Object.values(DI).filter(d=>d.tier===S.tier).map(d=>d.e+d.n).join('、')}${S.tier===2?'<br>🐮 牧場、👥 員工開放了！':''}</div>
    ${NT.perk?`<div class="speech" style="max-width:560px;flex:none">💡 ${NT.lesson}${NT.fund?`<br>💰 募資入帳 <b>$${NT.fund.toLocaleString()}</b>！`:''}</div>`:''}
    <button class="btn red" id="ok" style="font-size:22px">太棒了！</button>`;
  for(let i=0;i<46;i++){const f=document.createElement('span');f.className='conf';f.textContent=R(['🎉','✨','🪙','⭐','🎊','💖']);f.style.left=Math.random()*100+'%';f.style.animationDelay=Math.random()*1.5+'s';c.appendChild(f);}
  document.body.appendChild(c); render(); G3.celebrate(); BGM.jingle('jingle_levelup',4500); setTimeout(()=>A.sfx('meow',1),700);
  c.querySelector('#ok').onclick=()=>{c.remove();renderTabs();render();};
}

$('#bNews').onclick=()=>paper();
$('#bBank').onclick=()=>FIN.open('save');
$('#bLedger').onclick=()=>{ const td=S.today;
  modal(`<span class="x">✕</span><h2>📒 帳本</h2><p style="margin:0 0 6px">今天到目前：收入 <b style="color:#2f9e58">$${td.inc}</b>　支出 <b style="color:#d23c2e">$${td.seed+td.mkt+td.inv}</b>（薪水收店時付）${td.waste?`<br>🗑️ 今天丟掉的菜，浪費了約 <b style="color:#b0652a">$${td.waste}</b> 的材料成本`:''}</p>
  <table class="ledger"><tr><td><b>天</b></td><td><b>收入</b></td><td><b>成本＋投資＋房租</b></td><td><b>薪水＋勞健保</b></td><td><b>淨利</b></td></tr>${S.hist.map(h=>`<tr><td>第${h.day}天</td><td>$${h.inc+(h.br||0)}</td><td>$${h.seed+h.mkt+h.inv+(h.rent||0)}</td><td>$${h.sal+(h.ins||0)}</td><td style="color:${h.profit>=0?'#2f9e58':'#d23c2e'}">${h.profit}</td></tr>`).join('')||'<tr><td colspan="5">還沒有過完一天</td></tr>'}</table>`); };
const qp=q=>({t6:S.tier,t8:S.tier,t9:S.tier,t10:S.tier,save1:(S.fin&&(S.fin.cur||S.fin.td.length))?1:0,ins1:(S.fin&&Object.values(S.fin.ins).some(Boolean))?1:0,stock1:S.stat.stock||0,kinds:window.FIN?FIN.kinds():0,worth:window.FIN&&S.fin?FIN.worth():0,harv:S.stat.harv,sell:S.stat.sell,sell2:S.stat.sell,t2:S.tier,t3:S.tier,t4:S.tier,hire:Object.keys(S.staff).length,fox:S.stat.fox,profit:S.stat.best,br:S.branches})[q.k]||0;
$('#bQuest').onclick=()=>{ const list=QUESTS.filter(q=>!S.qdone[q.k]).slice(0,3);
  const m=modal(`<span class="x">✕</span><h2>📋 任務</h2>${list.map(q=>{const p=Math.max(0,Math.min(q.g,qp(q)));return `<div class="quest"><b style="min-width:140px">${q.n}</b><div class="pb"><i style="width:${p/q.g*100}%"></i></div>${p>=q.g?`<button class="buy" data-q="${q.k}">領$${q.r}</button>`:`<small>🎁$${q.r}</small>`}</div>`;}).join('')||'<p>全部完成！🎉</p>'}`);
  m.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const q=QUESTS.find(x=>x.k===b.dataset.q);S.qdone[q.k]=1;earn(q.r);A.sfx('up');flyTo(b,$('.pill.coin'),'🪙',6);m.remove();save();render();}); };
$('#bBook').onclick=()=>{
  const card=(key,e,name,body,img)=>`<div class="card ${S.book[key]?'':'lock'}">${img?`<img src="${img}" ${FB(e||'❓')}>`:`<div class="e">${e}</div>`}<b>${S.book[key]?name:'？？？'}</b>${S.book[key]?body:'<small>還沒遇到</small>'}</div>`;
  const total=CROPS.length+Object.keys(ANI).length+Object.keys(DI).length+Object.keys(CATS).length+Object.keys(NPCS).length+Object.keys(STAFF).length+1+Object.keys(NEWS).length+(window.RISK?RISK.list.length:0);
  modal(`<span class="x">✕</span><h2>📖 喵喵鎮圖鑑 ${Object.keys(S.book).length}/${total}</h2>
  <div class="sec">🌱 作物</div><div class="cards">${CROPS.map(k=>{const C=IT[k];return card('c:'+k,C.e,C.n,`<div class="stg">${C.stg.join('→')}</div><small>${C.t} 秒・收成 ${C.y} 個<br>推薦：${Object.values(DI).filter(D=>D.in[k]).slice(0,3).map(D=>D.e+D.n).join('、')}</small>`);}).join('')}</div>
  <div class="sec">🐮 動物</div><div class="cards">${Object.entries(ANI).map(([k,a])=>card('a:'+k,a.e,a.n,`<small>吃${IT[a.feed].e}，生產${IT[a.make].e}${IT[a.make].n}</small>`)).join('')}</div>
  <div class="sec">🍽️ 料理</div><div class="cards">${Object.entries(DI).map(([k,D])=>card('d:'+k,D.e,D.n,`<small>${Object.keys(D.in).map(i=>IT[i].e).join('＋')}<br>成本$${dishCost(k).toFixed(0)}・建議$${D.b}</small>`)).join('')}</div>
  <div class="sec">🐱 客人</div><div class="cards">${Object.entries(CATS).map(([k,C])=>card('u:'+k,'',C.n,`<small>${C.picky?'精打細算，太貴不買':'價錢合理就買'}</small>`,'img/'+k+'.webp')).join('')}${Object.entries(NPCS).map(([k,C])=>card('u:'+k,C.e,C.n,`<small>${C.vip?'網紅 VIP，滿意了人氣大增':C.pat>40?'很有耐心':'喵喵鎮的好鄰居'}</small>`,'img/npc/'+k+'.webp')).join('')}${card('u:fox','','狐大仙','<small>騙子！「一秒長大」「保證十倍」</small>','img/npc/fox.webp')}</div>
  <div class="sec">📰 經濟新聞</div><div class="cards">${Object.entries(NEWS).map(([k,e])=>card('n:'+k,e.e,e.t,'<small>'+e.lesson.replace(/<[^>]+>/g,'')+'</small>')).join('')}</div>
  ${window.RISK?`<div class="sec">⚠️ 經營危機</div><div class="cards">${RISK.list.map(r=>card('r:'+r.k,r.e,r.t,'<small>'+r.lesson.replace(/<[^>]+>/g,'')+'</small>')).join('')}</div>`:''}
  <div class="sec">👥 員工</div><div class="cards">${Object.entries(STAFF).map(([k,s])=>card('s:'+k,s.e,s.n,`<small>${s.role}</small>`,'img/'+s.who+'.webp')).join('')}</div>`); };
const muteIco=()=>{const b=$('#bMute');if(b)b.textContent=S.music?'🔊':'🔇';};muteIco();
$('#bMute').onclick=()=>{S.music=!S.music;if(A.out)A.out.gain.value=S.music?.3:0;BGM.refresh();muteIco();save();toast(S.music?'🎵 背景音樂開':'🔇 背景音樂關');};
$('#bSet').onclick=()=>{const opt=(id,v,cur,label)=>`<button class="btn ghost${cur===v?' on':''}" data-${id}="${v}">${label}</button>`;
  const m=modal(`<span class="x">✕</span><h2>⚙️ 設定</h2>
  <div class="set-row" style="font-size:18px;font-weight:900">玩家：${profName()}<button class="btn ghost" id="swp2">👤 換玩家</button></div>
  <div class="set-sec">🔊 聲音</div>
  <div class="set-row"><button class="btn${S.music?' on':' ghost'}" id="mu">🎵 背景音樂：${S.music?'開':'關'}</button><input type="range" id="mv" min="0" max="100" value="${Math.round(BGM.vol/.9*100)}"></div>
  <div class="set-row"><button class="btn${S.sfxOff?' ghost':' on'}" id="sx">🔔 音效：${S.sfxOff?'關':'開'}</button><input type="range" id="sv" min="0" max="100" value="${Math.round((S.sfxVol==null?1:S.sfxVol)*100)}"></div>
  <div class="set-sec">⏱️ 遊戲速度</div>
  <div class="set-row">${opt('sp',.7,SPD(),'🐢 慢')}${opt('sp',1,SPD(),'🐱 標準')}${opt('sp',1.5,SPD(),'🐇 快')}</div>
  <div class="set-note">慢速時作物長大、動物生產、客人等待和一天的時間都會變慢，適合年紀小的玩家。</div>
  <div class="set-sec">🖥️ 畫面</div>
  <div class="set-row">字體：${opt('uz',1,S.uiz||1,'標準')}${opt('uz',1.15,S.uiz||1,'大')}${opt('uz',1.3,S.uiz||1,'特大')}</div>
  <div class="set-row"><button class="btn${S.noHint?' ghost':' on'}" id="hi">💡 提示列：${S.noHint?'隱藏':'顯示'}</button><button class="btn${S.lowPow?' on':' ghost'}" id="lp">🔋 省電模式：${S.lowPow?'開':'關'}</button></div>
  <div class="set-note">省電模式會降低 3D 畫面解析度，平板或舊電腦玩起來比較順、比較不燙。</div>
  <div class="set-sec">👨‍👩‍👧 家長設定</div>
  <div class="set-row">遊玩提醒：${opt('rm',0,S.remind||0,'關')}${opt('rm',20,S.remind||0,'20 分')}${opt('rm',30,S.remind||0,'30 分')}${opt('rm',60,S.remind||0,'60 分')}</div>
  <div class="set-note">連續玩到設定的時間，斑斑會提醒休息、看看遠方。</div>
  <div class="set-sec">💾 存檔</div>
  <div class="set-row"><button class="btn ghost" id="ex">📤 匯出備份碼</button><button class="btn ghost" id="im">📥 用備份碼還原</button><button class="btn ghost" id="rs">🔄 重新開始</button></div>
  <div class="set-note">換電腦、換瀏覽器時，先匯出備份碼，到新的地方貼上還原，就能接著玩。</div>
  <button class="btn red" id="qt" style="width:100%;margin-top:10px;font-size:19px">💾 存檔並離開</button>
  <div class="set-note" style="text-align:center;margin-top:8px">喵喵鎮小店長・第 ${S.day} 天・圖鑑收集 ${Object.keys(S.book||{}).length} 種</div>`);
  const re=()=>{m.remove();$('#bSet').click();};
  m.querySelector('#swp2').onclick=()=>{m.remove();pickPlayer();};
  m.querySelector('#mv').oninput=e=>{BGM.vol=+e.target.value/100*.9;S.bgmVol=BGM.vol;BGM.refresh&&BGM.refresh();save();};
  m.querySelector('#sv').oninput=e=>{S.sfxVol=+e.target.value/100;if(A.fx)A.fx.gain.value=sfxG();save();};
  m.querySelector('#sv').onchange=()=>A.sfx('coin');
  m.querySelector('#sx').onclick=()=>{S.sfxOff=!S.sfxOff;if(A.fx)A.fx.gain.value=sfxG();save();re();};
  m.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{setSpeed(+b.dataset.sp);save();toast(`遊戲速度：${b.textContent}`);re();});
  m.querySelectorAll('[data-uz]').forEach(b=>b.onclick=()=>{S.uiz=+b.dataset.uz;document.documentElement.style.setProperty('--uiz',S.uiz);save();re();});
  m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{S.remind=+b.dataset.rm;playSec=0;save();re();});
  m.querySelector('#hi').onclick=()=>{S.noHint=!S.noHint;save();hint();re();};
  m.querySelector('#lp').onclick=()=>{S.lowPow=!S.lowPow;if(window.G3&&G3.lowPower)G3.lowPower(S.lowPow);save();re();};
  m.querySelector('#ex').onclick=()=>{save();let code='';try{code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));}catch(e){}m.remove();
    const q=modal(`<span class="x">✕</span><h2>📤 備份碼</h2><p class="set-note">把下面整段文字複製起來，存到記事本或傳給自己。</p><textarea readonly style="width:100%;height:140px;font-size:12px;word-break:break-all">${code}</textarea><div class="row"><button class="btn red" id="cp">📋 複製</button></div>`);
    q.querySelector('#cp').onclick=()=>{const ta=q.querySelector('textarea');ta.select();try{navigator.clipboard.writeText(code).then(()=>toast('已複製備份碼'),()=>{document.execCommand('copy');toast('已複製備份碼');});}catch(e){document.execCommand('copy');toast('已複製備份碼');}};};
  m.querySelector('#im').onclick=()=>{m.remove();const q=modal(`<span class="x">✕</span><h2>📥 用備份碼還原</h2><p class="set-note">貼上之前匯出的備份碼。<b>目前的進度會被取代</b>。</p><textarea id="ic" style="width:100%;height:140px;font-size:12px"></textarea><div class="row"><button class="btn red" id="ok">還原</button></div>`);
    q.querySelector('#ok').onclick=()=>{let d=null;try{d=JSON.parse(decodeURIComponent(escape(atob(q.querySelector('#ic').value.trim()))));}catch(e){}
      if(!d||typeof d!=='object'||d.day==null||d.coin==null){toast('備份碼看起來不對，請整段重新貼上');return;}
      try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}toast('還原成功，重新載入中…');setTimeout(()=>{if(A.ctx)A.ctx.close();location.reload();},600);};};
  m.querySelector('#qt').onclick=()=>{m.remove();save();const td=S.today||{},w=window.FIN?FIN.worth():S.coin,cur=TIERS[S.tier]||{};
    const q=modal(`<h2>💾 存檔完成！</h2><div style="display:flex;gap:12px;align-items:center"><img src="img/banban.webp" style="height:110px"><div style="font-size:17px;line-height:1.9;text-align:left">📅 第 ${S.day} 天（今天營業 ${Math.round(Math.max(0,S.dayT)/DAY_LEN*100)}%）<br>🏪 ${cur.n||''}<br>🍽️ 今天賣菜收入：<b style="color:#2f9e58">$${Math.round(td.inc||0)}</b><br>💰 現金 $${Math.floor(S.coin)}　⭐ 人氣 ${S.rep}<br>💼 總資產 $${Math.round(w)}</div></div>
      <p style="font-weight:900">斑斑：「明天見喵～記得回來顧店喔！」</p>
      ${window.CLOUD&&CLOUD.signedIn()?'<p class="set-note" style="text-align:center;font-size:14px">☁️ 進度也存到帳號了，換裝置登入就能接著玩。</p>':'<p style="background:#fff3c4;border-radius:12px;padding:8px 12px;font-size:15px;font-weight:700;margin:8px 0">📱 進度存在這台裝置。登入後，換裝置也能接著玩。 <a href="#" id="qlogin" style="white-space:nowrap">☁️ 登入</a></p>'}<div class="row"><button class="btn red" id="bye">👋 回到開始畫面</button><button class="btn ghost" id="stay">再玩一下</button></div>`);
    q.onclick=null; q.querySelector('#stay').onclick=()=>q.remove();
    {const ql=q.querySelector('#qlogin');if(ql)ql.onclick=e=>{e.preventDefault();q.remove();if(window.CLOUD)CLOUD.open();};}
    q.querySelector('#bye').onclick=()=>{save();if(A.ctx)A.ctx.close();location.reload();};};
  m.querySelector('#mu').onclick=()=>{S.music=!S.music;if(A.out)A.out.gain.value=S.music?.3:0;BGM.refresh();muteIco();save();re();};
  m.querySelector('#rs').onclick=()=>{m.remove();const c=modal(`<h2>確定要從頭開始嗎？</h2><div class="row"><button class="btn red" id="y">確定</button><button class="btn ghost" id="n">取消</button></div>`);c.querySelector('#y').onclick=()=>{S=fresh();save();location.reload();};c.querySelector('#n').onclick=()=>c.remove();};};

let fox=null,nextFox=now()+90;
function showFox(){ if(S.staff.legal){ nextFox=now()+150+Math.random()*120; S.stat.fox++; S.rep+=2; toast('⚖️ 法務斑斑爸爸識破狐大仙的騙局，把他請出去了！'); return; } fox=document.createElement('div');fox.className='fox';fox.innerHTML='<div class="bub">超級好康！</div>';$('#queue').appendChild(fox); G3.fox(true);
  const offers=[['神奇種子','種下去一秒長大，收成十倍！',99,'seed'],['特價牛肉','市價一半！一箱只要 $120！',120,'meat'],['投資機會','給我 $300，明天還你 $3000！',300,'invest']]; const o=R(offers.filter(x=>x[3]!=='meat'||S.tier>=2));
  fox.onclick=()=>{ const m=modal(`<div class="grand"><div style="font-size:84px">🦊</div><div class="speech">狐大仙：「嘿嘿～<b>${o[0]}</b>！${o[1]} 只要 <b>$${o[2]}</b>，錯過就沒了喔～」</div></div><div class="row"><button class="btn red" id="buy">好康！買！</button><button class="btn ghost" id="no">不對勁，不買</button></div>`);
    m.querySelector('#buy').onclick=()=>{m.remove(); if(S.coin<o[2]){toast('錢不夠……幸好！');bye();return;} spend(o[2],'mkt');
      if(o[3]==='seed'){const i=S.plots.findIndex(p=>!p.k);if(i>=0)S.plots[i]={k:'carrot',at:now()-1000,fake:true};toast('種下神奇種子……真的會長大嗎？');}
      else grandpa(o[3]==='meat'?'打開箱子……裡面是發臭的肉，全部不能用！<br>便宜到不合理的東西，一定有問題。':'狐大仙拿了錢就不見了！<br>「保證高報酬」「明天還你十倍」——這是最典型的投資詐騙。');
      A.sfx('bad');bye();save();render();};
    m.querySelector('#no').onclick=()=>{m.remove();S.stat.fox++;S.rep+=5;A.sfx('up');collect('u:fox','🦊狐大仙');grandpa(`識破了！「${o[1]}」這種話，就是騙子的話術。人氣 +5！`);bye();save();render();}; };
}
function bye(){if(fox){fox.remove();fox=null;G3.fox(false);}nextFox=now()+150+Math.random()*120;}

const canMake=d=>DI[d].tier<=S.tier&&Object.entries(DI[d].in).every(([i,c])=>(S.stock[i]||0)>=c);
function hint(){
  const t=now(); let m='';
  if(S.plots.some(p=>p.k&&!p.fake&&t>=p.at+IT[p.k].t)&&!S.staff.farmer) m='🌱 田裡有作物長好了，點一下收成！';
  else if(S.pens.some(p=>p.a&&!p.at)&&!S.staff.rancher) m='🐮 動物肚子餓了，到牧場餵牠！';
  else if(S.stoves.some(x=>x.d&&t>=x.at+stT(x))&&!S.staff.chef) m='🍳 爐子上的菜好了，到廚房點一下放上櫃台！';
  else if(Q.some(c=>S.shelf.includes(c.want))&&!S.staff.waiter) m='🐱 客人要的菜在櫃台上了，<b>點那位客人</b>就能賣出！';
  else { const want=[...new Set(Q.map(c=>c.want))].concat(menu()); const ok=want.find(canMake);
    if(ok&&S.stoves.some(x=>!x.d)) m=`🍳 材料夠做「${DI[ok].e}${DI[ok].n}」了，到廚房按「開煮」！`;
    else if(!ok){ let best=null,bm=99; for(const d of want){const miss=Object.entries(DI[d].in).filter(([i,c])=>(S.stock[i]||0)<c).map(([i])=>i);if(miss.length<bm){bm=miss.length;best={d,miss};}}
      if(best){const i=best.miss[0],it=IT[i]; m=`做「${DI[best.d].e}${DI[best.d].n}」還缺 ${best.miss.map(x=>IT[x].e+IT[x].n).join('、')} → `+(it.seed?(S.plots.some(p=>p.k===i)?`${it.n}正在長`:`到田地種${it.n}`):((i==='egg'&&S.pens.some(p=>p.a==='hen'))||(i==='milk'&&S.pens.some(p=>p.a==='cow'))?'牧場正在生產':`到市場買${it.n}`));} }
    else m='🍳 爐子都在忙，等一下。'; }
  const nt=TIERS[S.tier+1]; if(nt&&S.coin>=nt.cost) m=`🏗️ 錢夠了！按上方「升級」變成「${nt.n}」！`;
  const h=$('#hint'), html='💡 '+m; h.style.display=S.noHint?'none':''; if(h.innerHTML!==html)h.innerHTML=html;
  const minSeed=Math.min(...CROPS.filter(k=>IT[k].tier<=S.tier).map(pr)); /* 2026-11-19：現金是負的、連最便宜的種子都買不起時也要救（原本要 <$5 且櫃台全空才救，會卡死） */
  const stuck=S.coin<minSeed&&S.free<=0&&!S.plots.some(p=>p.k)&&!S.stoves.some(x=>x.d)&&!menu().some(canMake)&&!SEATS.some(s=>s)&&(!S.fin||(S.fin.cur<=0&&!S.fin.td.length));
  if(stuck&&!document.querySelector('.modal')){S.free=3;save();A.sfx('up');grandpa('哎呀，錢花光了！爺爺先送你 <b>3 包免費種子</b>。<br>記住：<b>錢要先花在能幫你賺錢的地方</b>，也要留一點錢週轉喔！');}
}

let lastT=performance.now(), slow=0, playSec=0;
function restRemind(){const m=modal(`<h2>⏰ 休息一下吧！</h2><div style="display:flex;gap:12px;align-items:center"><img src="img/banban.webp" style="height:110px"><div style="font-size:18px;line-height:1.8;text-align:left">已經連續玩 ${S.remind} 分鐘囉！<br>斑斑：「起來喝口水、看看遠方，讓眼睛休息 5 分鐘喵～」</div></div><div class="row"><button class="btn red" id="rq">💾 存檔休息</button><button class="btn ghost" id="rc">再玩一下</button></div>`);m.onclick=null;m.querySelector('#rc').onclick=()=>m.remove();m.querySelector('#rq').onclick=()=>{save();m.remove();$('#bSet').click();const q=document.querySelector('#qt');if(q)q.click();};}
function loop(){
  const pn=performance.now(), rdt=Math.min(1,(pn-lastT)/1000), dt=rdt*SPD(); lastT=pn; const t=now(); playSec+=rdt; if(S.remind&&playSec>=S.remind*60&&!document.querySelector('.modal,.cine,.start')){playSec=0;restRemind();}
  if(!document.querySelector('.modal,.cine,.start')){
    if(window.RIVAL&&RIVAL.flush)RIVAL.flush(); /* 對手新聞、倒閉法庭、結局：照順序一個一個跳出來 */
    if(S.dayT>=0){ S.dayT+=dt; if(S.dayT>=DAY_LEN) endDay(); }
    const rate=T().spawn*(S.wx==='rain'?1.4:1)*(window.RISK?RISK.modP('spawn'):1)*((EV()&&EV().spawn)||1)*Math.max(.6,1-S.rep/600)*(window.RIVAL?RIVAL.spawn():1)*(S.staff.marketing?.8:1);
    if(t>=nextCust&&Q.length<T().queue){ spawnCust(); nextCust=t+(rate+Math.random()*3)*EASE().gap; }
    Q.slice().forEach(c=>{ if(t-c.born>c.pat){ const el=document.querySelector(`.cust[data-id="${c.id}"]`); if(el){emo(el,'💢');say(el,'等太久了，哼！');} G3.setExitMood(c.id,'angry'); chefAct('sad'); A.sfx('bad'); S.rep=Math.max(0,S.rep-1); Q=Q.filter(x=>x!==c); renderQueue(); } });
    if(!fox&&t>nextFox) showFox();
    staffT+=dt; if(staffT>1.6){ staffT=0; staffWork(); }
    tickSeats();
  }
  renderQueue(); if(window.G3&&G3.ready)G3.setDay(Math.max(0,S.dayT)/DAY_LEN);
  $('#dayfill').style.width=Math.max(0,Math.min(100,S.dayT/DAY_LEN*100))+'%';
  slow+=dt; if(slow>.25){ slow=0; BGM.update(); tickBody(); hint(); renderScene(); $('#coin').textContent=Math.floor(S.coin); }
  requestAnimationFrame(loop);
}
const st=document.createElement('div'); st.className='start';
st.innerHTML=`<h1>🏪 喵喵鎮小店長</h1><div style="font-size:19px;font-weight:900;max-width:640px">從路邊攤開始，種菜、養雞、做料理、請員工，<br>把斑斑的小攤變成「斑斑飲食集團」！</div>
  <div class="cats"><img src="img/xiaodou.webp"><img src="img/feifei.webp"><img src="img/banban.webp" style="height:min(23vh,160px)"><img src="img/dingding.webp"><img src="img/zhaocai.webp"></div>
  <button class="btn red" id="go" style="font-size:24px;padding:13px 34px">${S.seen?'回到我的小攤':'開店囉！'}</button>
  <div style="margin-top:10px;font-size:18px;font-weight:900;background:#fff8ec;padding:6px 14px;border-radius:999px">玩家：${profName()}　<button class="btn ghost" id="swp" style="font-size:16px;padding:6px 14px">👤 換玩家</button></div>`;
document.body.appendChild(st);
st.querySelector('#swp').onclick=e=>{e.stopPropagation();pickPlayer();};
BGM.play('bgm_theme');st.addEventListener('pointerdown',()=>{if(document.querySelector('.start')){BGM.cur='';BGM.play('bgm_theme');}},{once:true});
(()=>{const tryImg=(u,next)=>{const im=new Image();im.onload=()=>{st.classList.add('keyart');st.style.background=`url(${u}) center/cover`;};im.onerror=next||null;im.src=u;};tryImg('bg/title_key.webp',()=>tryImg('bg/title_key.png'));})();
st.querySelector('#go').onclick=()=>{A.init();if(S.lowPow&&window.G3&&G3.lowPower)G3.lowPower(true);A.sfx('up');st.remove();BGM.update();if(S.dayT<0)S.dayT=DAY_LEN;renderTabs();render();lastT=performance.now();requestAnimationFrame(loop);
  if(!S.seen){S.seen=true;save();grandpa('斑斑，阿嬤把路邊攤交給你了！<br>① 🌱 田地種稻米、蔬菜　② 🍳 廚房做料理，點一下放上櫃台<br>③ 客人頭上是他想吃的菜，<b>點客人</b>就能賣出<br>④ 每天收店會結算帳本，看看今天賺多少！<br>存到錢就升級：<b>路邊攤 → 小店 → 餐廳 → 大飯店 → 連鎖集團</b>！');}};
G3.init($('#scene')); G3.onFrame=layoutOverlays; const ld=$('#load3d'); if(ld)ld.remove();
renderTabs(); render(); setInterval(save,5000);

/* 2026-11-27：操作面板抽屜（平常收起，按下方按鈕才打開） */
(function(){
  const main=document.querySelector('.main'),dock=$('#dock'),hf=$('#hintF');
  const isOpen=()=>main.classList.contains('open');
  const setOpen=o=>{main.classList.toggle('open',o);};
  const locked=k=>{const tb=TABS.find(x=>x[0]===k);return tb&&tb[2]&&S.tier<tb[2];};
  function drawDock(){dock.innerHTML=TABS.map(([k,n,tr])=>{const i=n.indexOf(' ');return `<button data-t="${k}" class="${tr&&S.tier<tr?'lockt':''}"><b>${n.slice(0,i)}</b>${n.slice(i+1)}</button>`;}).join('');
    dock.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.t;if(locked(k)){A.sfx('bad');const tb=TABS.find(x=>x[0]===k);toast(`升級成「${TIERS[tb[2]].n}」才會開放`);return;}
      A.sfx('click');TAB=k;setOpen(true);renderTabs();renderBody();});}
  const rt=renderTabs;
  renderTabs=function(){rt();const t=$('#tabs');if(t&&!t.querySelector('.pclose')){const c=document.createElement('button');c.className='pclose';c.textContent='✕';c.title='收起';c.onclick=()=>{A.sfx('click');setOpen(false);};t.appendChild(c);}drawDock();};
  hf.onclick=()=>{A.sfx('click');setOpen(true);};
  const sync=()=>{const h=$('#hint');if(h&&hf.innerHTML!==h.innerHTML)hf.innerHTML=h.innerHTML;};
  new MutationObserver(sync).observe($('#hint'),{childList:true,subtree:true,characterData:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen())setOpen(false);});
  $('#scene').addEventListener('pointerdown',e=>{if(isOpen()&&!e.target.closest('.cust'))setOpen(false);});
  renderTabs();sync();
})();
