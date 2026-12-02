// 喵喵鎮小店長：⚠️ 經營危機（社會上真的會發生的經營風險，要做選擇）
(function(){
'use strict';
// 金額 c 以「店面等級」放大：實際金額 = c × 等級
// eff：c 金額、rep 人氣、mod 持續效果{days,mkt,spawn,tol,cook,wage,fee,noDine}、lose 庫存損失、quit 員工離職、price 菜單售價倍率、ins 可理賠的保險、gamble 機率結果、dep 存款損失(銀行倒閉)
const R=[
 {k:'supplier',e:'🏚️',t:'長期合作的肉舖老闆倒閉了！',body:'每天幫你送豬肉、牛肉的「阿明肉舖」突然倒閉，明天開始沒人送肉了。',need:2,
  ch:[{t:'馬上找別家肉舖（比較貴）',eff:{mod:{days:3,mkt:{pork:1.3,beef:1.3,chicken:1.3}}},msg:'新的肉舖比較貴，這 3 天肉類進貨成本多 30%。'},
      {t:'先付一大筆訂金給一家超便宜的新肉舖',eff:{gamble:{p:.5,win:{mod:{days:3,mkt:{pork:.9,beef:.9}}},lose:{c:-250},winMsg:'運氣好，對方很老實，肉又便宜！',loseMsg:'對方收了訂金就不見了，訂金拿不回來……'}},msg:''}],
  lesson:'只靠<b>一家供應商</b>很危險！平常就要有 2～3 家可以叫貨，自己種、自己養也是一種保險。不熟的人要先付大筆訂金，要特別小心。'},
 {k:'debt',e:'🧾',t:'大客戶訂了便當卻付不出錢',body:'附近一家公司訂了 50 個便當說「月底再付」，結果公司倒閉，錢收不回來了。',need:2,
  ch:[{t:'只能認賠',eff:{c:-150},msg:'這筆錢就這樣沒了。'},
      {t:'花錢請人去催收',eff:{c:-40,gamble:{p:.5,win:{c:80},lose:{},winMsg:'追回了一半的錢！',loseMsg:'對方真的沒錢，什麼都沒追回來。'}},msg:''}],
  lesson:'讓客人「先吃後付」就是<b>賒帳</b>，有收不回來的風險，叫做<b>呆帳</b>。大訂單可以先收一部分<b>訂金</b>。'},
 {k:'poach',e:'🕵️',t:'隔壁餐廳想挖走你的員工！',body:'對手出更高的薪水，想把你的員工挖過去。',need:2,cond:()=>Object.keys(S.staff).length>0,
  ch:[{t:'發一筆獎金留住他',eff:{c:-120},msg:'員工很感動，決定留下來！'},
      {t:'讓他走，再找新人',eff:{quit:1},msg:'員工跳槽了，要重新聘請和訓練新人。'}],
  lesson:'好員工是店裡最重要的資產。留住人才要<b>合理的薪水</b>和<b>好的工作環境</b>；換人也有訓練成本。'},
 {k:'embezzle',e:'💸',t:'收銀機的錢對不起來',body:'關店對帳時發現，收銀機裡的錢比帳本少了一些。',need:2,
  ch:[{t:'裝監視器、每天對帳',eff:{c:-60,rep:2},msg:'從此以後每天對帳，錢再也沒有不見了。'},
      {t:'算了，應該是算錯了',eff:{c:-150},msg:'第二天又少了錢……原來有人偷偷拿走。'}],
  lesson:'每天<b>對帳</b>、錢和帳本由不同的人管，這叫<b>內部控制</b>，可以防止錢被偷拿。'},
 {k:'fakebill',e:'💵',t:'收到了一張假鈔！',body:'晚上整理收銀機，發現有一張千元鈔票是假的。',need:1,
  ch:[{t:'交給警察，以後學會驗鈔',eff:{c:-80,rep:1},msg:'這張假鈔不能用，損失了。但學會了看浮水印、防偽線。'}],
  lesson:'收到大鈔要<b>看、摸、傾</b>：看浮水印、摸凹凸、傾斜看變色。也可以多用行動支付。'},
 {k:'scamcall',e:'📞',t:'「我是你的供應商，銀行帳戶換了喔！」',body:'有人打電話說自己是菜商，要你把貨款匯到新的帳戶。',need:1,
  ch:[{t:'照他說的匯過去',eff:{c:-250},msg:'真正的菜商根本沒換帳戶，錢被騙走了！'},
      {t:'掛掉，打平常的電話跟菜商確認',eff:{rep:2},msg:'菜商說根本沒這回事，你識破了詐騙！'}],
  lesson:'只要對方說「帳戶換了」「要你匯錢」，一定要<b>用原本的聯絡方式確認</b>。這是最常見的商業詐騙。'},
 {k:'phish',e:'🎣',t:'收到「恭喜中獎」的簡訊',body:'簡訊說你中了 iPhone，只要點連結、輸入銀行密碼就能領獎。',need:1,
  ch:[{t:'點連結領獎',eff:{c:-200},msg:'帳戶的錢被盜領了！根本沒有中獎。'},
      {t:'刪掉，不理它',eff:{rep:1},msg:'安全過關！'}],
  lesson:'沒參加抽獎卻「中獎」，又要你輸入密碼——這就是<b>釣魚詐騙</b>。密碼永遠不能給別人。'},
 {k:'ransom',e:'🦠',t:'收銀電腦中毒，被駭客鎖住了！',body:'螢幕跳出：「付錢才幫你解鎖，不然資料全部刪掉！」',need:3,
  ch:[{t:'付贖金',eff:{c:-400,gamble:{p:.5,win:{},lose:{mod:{days:1,spawn:1.5}},winMsg:'駭客真的解鎖了……但下次可能還會再來。',loseMsg:'付了錢，駭客還是沒解鎖！只好重灌，今天少做很多生意。'}},msg:''},
      {t:'不付錢，重灌電腦、用備份還原',eff:{c:-80,mod:{days:1,spawn:1.3}},msg:'因為平常有備份，半天就恢復營業了。'}],
  lesson:'重要資料要定期<b>備份</b>，電腦要更新、不亂點連結。付贖金不一定拿得回資料，還會讓壞人更猖狂。'},
 {k:'payout',e:'📵',t:'行動支付系統當機了',body:'今天行動支付整天當機，很多客人身上沒帶現金。',need:2,
  ch:[{t:'只收現金，順便推薦附近的提款機',eff:{mod:{days:1,spawn:1.35}},msg:'今天客人少了一些。'},
      {t:'讓熟客先賒帳，明天再付',eff:{gamble:{p:.7,win:{rep:4},lose:{c:-100},winMsg:'熟客隔天都來付錢了，還很感謝你！',loseMsg:'有些客人忘了來付錢……'}},msg:''}],
  lesson:'收款方式要<b>不只一種</b>：現金、刷卡、行動支付都準備，才不怕某一種壞掉。'},
 {k:'bankfail',e:'🏦',t:'喵喵小銀行經營不善倒閉了！',body:'你存錢的那家小銀行倒閉了。幸好政府有「存款保險」。',need:2,cond:()=>S.fin&&S.fin.cur>0,
  ch:[{t:'去辦理存款保險理賠',eff:{dep:1},msg:''}],
  lesson:'<b>存款保險</b>會保障每個人在一家銀行的存款到一個上限，超過的部分可能拿不回來。所以大筆的錢要<b>分散在不同銀行</b>。'},
 {k:'landlord',e:'🏠',t:'房東說要漲房租',body:'房東說附近房價變高了，店面房租每天要多收一些。',need:2,
  ch:[{t:'接受漲價',eff:{mod:{days:5,fee:50}},msg:'接下來 5 天，每天多付房租。'},
      {t:'跟房東好好談',eff:{gamble:{p:.6,win:{mod:{days:5,fee:20}},lose:{mod:{days:5,fee:60}},winMsg:'房東同意只漲一點點！',loseMsg:'房東不肯讓步，還多漲了一點……'}},msg:''},
      {t:'搬到便宜一點的地方',eff:{c:-200,rep:-3},msg:'搬家花了一筆錢，有些老客人找不到新店。'}],
  lesson:'房租是<b>固定成本</b>，不管生意好不好都要付。簽長期租約可以鎖住租金，但也比較難搬走。'},
 {k:'inspect',e:'📋',t:'衛生局突擊檢查！',body:'衛生局人員突然來檢查廚房和冰箱。',need:1,
  ch:[{t:'平常就有打掃，大方讓他們檢查',eff:{gamble:{p:.75,win:{rep:5},lose:{c:-150},winMsg:'檢查全部通過，還拿到「衛生優良」貼紙！',loseMsg:'有幾樣食材過期了，被罰款……'}},msg:''},
      {t:'先花錢請人來大掃除',eff:{c:-50,rep:4},msg:'檢查通過！'}],
  lesson:'<b>食品安全</b>是餐廳的生命。平常就要檢查食材期限、保持乾淨，不要等檢查才做。'},
 {k:'lawsuit',e:'⚖️',t:'客人在店門口滑倒，要求賠償',body:'下雨天地板濕滑，一位客人滑倒受傷，要你賠醫藥費。',need:2,
  ch:[{t:'誠心道歉，和解賠償',eff:{c:-200,ins:'liab',rep:2},msg:''},
      {t:'不賠，上法院',eff:{gamble:{p:.35,win:{},lose:{c:-500,rep:-5},winMsg:'法官判你不用賠，但花了很多時間。',loseMsg:'法院判你要賠更多，名聲也變差了……'}},msg:''}],
  lesson:'店家有責任保持環境<b>安全</b>（雨天放止滑墊）。<b>責任保險</b>可以幫忙付賠償；誠心處理通常比打官司好。'},
 {k:'law',e:'📜',t:'新法規：餐廳禁止提供塑膠吸管',body:'政府為了環保，規定餐廳不能再用塑膠吸管和塑膠袋。',need:2,
  ch:[{t:'改用紙吸管、環保袋',eff:{c:-80,rep:3},msg:'客人覺得你很有環保意識！'},
      {t:'偷偷繼續用塑膠的',eff:{gamble:{p:.5,win:{},lose:{c:-300,rep:-5},winMsg:'這次沒被抓到……但良心不安。',loseMsg:'被檢舉罰款，還上了新聞！'}},msg:''}],
  lesson:'<b>遵守法規</b>是做生意的基本。法規改變時，要調整做法，也要把新成本算進去。'},
 {k:'tax',e:'🧮',t:'國稅局來查帳',body:'國稅局要看你的收入和支出紀錄，確認有沒有誠實報稅。',need:3,
  ch:[{t:'拿出每天記好的帳本',eff:{rep:2},msg:'帳本清清楚楚，一下就檢查完了！'},
      {t:'說帳本弄丟了',eff:{c:-300},msg:'沒有帳本，被認定少報收入，補稅又罰款……'}],
  lesson:'每天<b>記帳</b>不只是知道賺多少，也是<b>誠實報稅</b>的證明。繳稅讓政府有錢蓋學校、修馬路。'},
 {k:'pricewar',e:'🏷️',t:'對面餐廳開始打折大戰！',body:'對面的餐廳全部菜色打 7 折，想把你的客人搶走。',need:2,
  ch:[{t:'跟著降價',eff:{price:.85},msg:'菜單售價全部降 15%，客人留住了，但每份賺得少。'},
      {t:'不降價，把服務和味道做得更好',eff:{mod:{days:3,spawn:1.3},rep:5},msg:'短期客人變少，但老客人更喜歡你了。'}],
  lesson:'<b>削價競爭</b>會讓大家都賺得少。除了降價，也可以靠<b>特色、品質、服務</b>讓客人選你。'},
 {k:'chain',e:'🏬',t:'大型連鎖速食店開在對面！',body:'有名的連鎖速食店在對面開幕，排隊人潮好長。',need:2,
  ch:[{t:'推出喵喵鎮限定特色菜',eff:{c:-100,rep:6},msg:'特色菜吸引了很多老客人！'},
      {t:'推出會員集點卡',eff:{c:-50,mod:{days:5,tol:.05}},msg:'客人為了集點，願意多花一點錢。'}],
  lesson:'面對大企業，小店的優勢是<b>特色、人情味和彈性</b>。要找出「只有我有」的東西。'},
 {k:'strike',e:'🪧',t:'員工們集體要求加薪',body:'員工說最近物價上漲，薪水不夠用，希望加薪。',need:3,cond:()=>Object.keys(S.staff).length>=2,
  ch:[{t:'加薪 15%',eff:{mod:{days:7,wage:1.15},rep:2},msg:'員工很開心，工作更有幹勁。'},
      {t:'拒絕',eff:{gamble:{p:.5,win:{},lose:{quit:1},winMsg:'員工雖然不開心，但留下來了。',loseMsg:'有一位員工生氣地離職了……'}},msg:''}],
  lesson:'薪水是員工的生活費，也是店的成本。<b>合理調薪</b>可以留住人才，要和營收一起考慮。'},
 {k:'sick',e:'🤒',t:'主力員工生病住院',body:'有一位員工突然生病住院，要休息好幾天。',need:2,cond:()=>Object.keys(S.staff).length>0,
  ch:[{t:'讓他好好休息，大家分攤工作',eff:{mod:{days:2,cook:1.4},c:-100,ins:'med'},msg:''}],
  lesson:'員工生病是隨時可能發生的風險。<b>團體醫療險</b>幫員工付醫藥費；平常也要讓每個人都會做幾樣工作，叫做<b>職務代理</b>。'},
 {k:'fridge',e:'🧊',t:'冰箱壞了！',body:'半夜冰箱突然壞掉，裡面的牛奶、肉、魚都不冰了。',need:2,
  ch:[{t:'修理舊冰箱（便宜）',eff:{c:-80,lose:{milk:.6,pork:.6,beef:.6,fish:.6,shrimp:.6,chicken:.6},gamble:{p:.6,win:{},lose:{c:-80},winMsg:'修好了！',loseMsg:'過兩天又壞了一次……'}},msg:''},
      {t:'直接換一台新冰箱',eff:{c:-200,lose:{milk:.6,pork:.6,beef:.6,fish:.6,shrimp:.6,chicken:.6}},msg:'新冰箱又省電又耐用。'}],
  lesson:'設備用久了會壞，這叫<b>折舊</b>。要預留一筆<b>設備汰換基金</b>；修理便宜但可能再壞，換新貴但比較安心。'},
 {k:'recall',e:'🚫',t:'醬油工廠宣布產品回收',body:'工廠發現有一批醬油品質有問題，請大家停止使用。',need:2,
  ch:[{t:'全部丟掉，並貼公告告訴客人',eff:{lose:{soy:1},rep:4},msg:'客人覺得你很負責任！'},
      {t:'偷偷繼續用',eff:{gamble:{p:.4,win:{},lose:{c:-300,rep:-10},winMsg:'沒有人發現……但你知道這樣不對。',loseMsg:'有客人吃壞肚子，事情鬧大了！'}},msg:''}],
  lesson:'<b>誠信</b>比一時的損失更重要。發生問題時<b>主動公開、負起責任</b>，客人反而會更信任你。'},
 {k:'leak',e:'🔓',t:'會員資料外洩了',body:'店裡的會員系統被駭客入侵，客人的電話和生日外洩。',need:4,
  ch:[{t:'馬上公開道歉、通知客人、加強資安',eff:{c:-200,rep:-2},msg:'客人雖然不開心，但感謝你誠實告知。'},
      {t:'先不要說',eff:{gamble:{p:.5,win:{},lose:{c:-500,rep:-15},winMsg:'暫時沒人知道……',loseMsg:'媒體報導後大家很生氣，還被政府罰款！'}},msg:''}],
  lesson:'收集客人的個人資料，就有責任<b>保護它</b>。出事時隱瞞只會讓事情更糟。'},
 {k:'rumor',e:'📱',t:'網路謠言：「那家店的菜不新鮮」',body:'有人在網路上亂傳你的店食材不新鮮，其實根本不是真的。',need:2,
  ch:[{t:'公開食材進貨證明和檢驗報告',eff:{c:-80,rep:3},msg:'謠言不攻自破，大家更信任你了！'},
      {t:'不理它，謠言會自己消失',eff:{rep:-6,mod:{days:3,spawn:1.3}},msg:'謠言越傳越廣，客人變少了……'}],
  lesson:'面對謠言要<b>拿出證據</b>、清楚說明。平常把資料保存好，需要時才拿得出來。'},
 {k:'partner',e:'🤝',t:'合夥人想退股拿回錢',body:'當初一起出錢的合夥人想退出，要把他的股份換成現金。',need:6,
  ch:[{t:'用現金買回他的股份',eff:{c:-1500},msg:'公司又完全是你的了，但花了一大筆現金。'},
      {t:'找新的投資人接手',eff:{gamble:{p:.6,win:{rep:3},lose:{c:-800},winMsg:'找到好的新股東，還帶來新點子！',loseMsg:'一時找不到人，只好自己先付一部分……'}},msg:''}],
  lesson:'和別人合夥做生意，要先寫清楚<b>合約</b>：誰出多少錢、怎麼分紅、想退出時怎麼辦。'},
 {k:'exclusive',e:'📝',t:'大公司想簽「獨家供餐合約」',body:'一家大公司想每天跟你訂員工午餐，但要求你只能幫他們做。',need:3,
  ch:[{t:'簽約，收入穩定',eff:{mod:{days:5,fee:-150,spawn:1.2}},msg:'接下來 5 天每天多一筆穩定收入，但能接的散客變少。'},
      {t:'不簽，保持彈性',eff:{rep:2},msg:'繼續服務所有客人。'}],
  lesson:'大客戶帶來穩定收入，但太依賴一個客人，萬一他不訂了就很慘，這叫<b>客戶集中風險</b>。'},
 {k:'copycat',e:'🎭',t:'有人仿冒你的招牌開店！',body:'隔壁鎮出現一家「喵喵小店」，招牌和你的幾乎一模一樣。',need:4,
  ch:[{t:'申請商標，請律師處理',eff:{c:-300,gamble:{p:.7,win:{c:500,rep:4},lose:{},winMsg:'法院判對方侵權，要賠償你！',loseMsg:'因為之前沒註冊商標，很難證明是你的……'}},msg:''},
      {t:'不理它',eff:{rep:-4},msg:'有客人吃了仿冒店覺得難吃，以為是你的店……'}],
  lesson:'店名、招牌、標誌可以申請<b>商標</b>保護。這是看不見但很值錢的<b>無形資產</b>。'},
 {k:'epidemic',e:'😷',t:'傳染病流行，政府限制內用',body:'為了防疫，政府規定這幾天餐廳不能內用，只能外帶。',need:3,
  ch:[{t:'加開外送服務',eff:{c:-120,mod:{days:3,noDine:1,spawn:1.1}},msg:'外送讓生意沒有掉太多。'},
      {t:'只做外帶，撐過去',eff:{mod:{days:3,noDine:1,spawn:1.6}},msg:'這 3 天生意少了很多。'}],
  lesson:'遇到大環境變化，要<b>快速調整</b>經營方式。平常存好<b>緊急預備金</b>，才撐得過不景氣的日子。'},
 {k:'parade',e:'🚧',t:'附近道路封閉辦活動',body:'今天附近的道路封閉，客人很難開車過來。',need:1,
  ch:[{t:'到活動現場擺攤賣飯糰',eff:{c:-30,mod:{days:1,spawn:.8}},msg:'把握人潮，賣得比平常還好！'},
      {t:'照常營業',eff:{mod:{days:1,spawn:1.6}},msg:'今天客人很少。'}],
  lesson:'危機有時候也是<b>轉機</b>！人潮在哪裡，生意就在哪裡。'},
 {k:'invscam',e:'📈',t:'有人拉你進「投資群組」',body:'群組裡的「老師」說跟著他買股票，保證每個月賺 30%，還貼了很多賺錢截圖。',need:2,
  ch:[{t:'加入，把錢交給老師操作',eff:{c:-500},msg:'老師拿了錢就退群了，錢全部被騙走！'},
      {t:'退出群組並檢舉',eff:{rep:3},msg:'你識破了投資詐騙！'}],
  lesson:'投資<b>沒有保證賺錢</b>這回事。「保證高報酬」「穩賺不賠」「老師帶操作」都是詐騙常見話術。'},
 {k:'late',e:'⏰',t:'供應商延遲交貨',body:'菜商的貨車壞了，今天的蔬菜要晚好久才到。',need:1,
  ch:[{t:'去市場臨時買（比較貴）',eff:{mod:{days:1,mkt:{_seed:1.3,_mkt:1.2}}},msg:'今天成本變高了一點。'},
      {t:'用倉庫裡的存貨先撐著',eff:{rep:1},msg:'幸好平常有存一些食材！'}],
  lesson:'倉庫留一點<b>安全庫存</b>，就不怕供應商偶爾出狀況。'},
 {k:'wage',e:'💼',t:'員工說別家給的薪水比較高',body:'員工發現附近店家的薪水漲了，希望你也調薪。',need:2,cond:()=>Object.keys(S.staff).length>0,
  ch:[{t:'調薪 10%',eff:{mod:{days:7,wage:1.1}},msg:'員工安心留下來了。'},
      {t:'不調薪',eff:{gamble:{p:.6,win:{},lose:{quit:1},winMsg:'員工暫時留下來了。',loseMsg:'員工跳槽到薪水比較高的地方了……'}},msg:''}],
  lesson:'薪水要跟上<b>市場行情</b>，不然好員工會被別人挖走。'},
 {k:'gift',e:'🎁',t:'客人送你一個大訂單',body:'一位老客人要辦生日派對，想跟你訂一大桌菜。',need:2,
  ch:[{t:'接單，好好準備',eff:{c:150,rep:3},msg:'派對很成功，賺了一筆，還有人說下次也要找你！'},
      {t:'太忙了，婉拒',eff:{},msg:'錯過了一個機會。'}],
  lesson:'不是每個事件都是壞事！好的<b>口碑</b>會帶來更多生意。'}
];
const P=t=>Math.round(t*S.tier);
function mods(){S.mods=(S.mods||[]).filter(m=>m.until>=S.day);return S.mods;}
function modP(key){return mods().reduce((a,m)=>a*(m[key]||1),1);}
function modS(key){return mods().reduce((a,m)=>a+(m[key]||0),0);}
function modMkt(k,isSeed){return mods().reduce((a,m)=>{if(!m.mkt)return a;const x=m.mkt[k]||(isSeed?m.mkt._seed:m.mkt._mkt)||1;return a*x;},1);}
const noDine=()=>mods().some(m=>m.noDine);
const fee=()=>Math.round(mods().reduce((a,m)=>a+(m.fee||0),0)*S.tier);
let out=[];
function apply(eff){
  if(!eff)return;
  if(eff.c){let v=P(eff.c); if(v<0&&eff.ins&&S.fin&&S.fin.ins&&S.fin.ins[eff.ins]){out.push(`🛡️ 有買保險，保險公司付了 $${-v}！`);v=0;} S.coin+=v; if(v<0)S.today.loss=(S.today.loss||0)-v; else S.today.inc+=v; out.push(v<0?`💸 損失 $${-v}`:v>0?`💰 收入 $${v}`:'');}
  if(eff.rep){S.rep=Math.max(0,S.rep+eff.rep);out.push(`⭐ 人氣 ${eff.rep>0?'+':''}${eff.rep}`);}
  if(eff.mod){const m=Object.assign({},eff.mod);m.until=S.day+(m.days||1)-1;delete m.days;mods().push(m);}
  if(eff.lose)Object.entries(eff.lose).forEach(([k,f])=>{if(S.stock[k])S.stock[k]=Math.floor(S.stock[k]*(1-f));});
  if(eff.quit){const ks=Object.keys(S.staff);if(ks.length){const k=ks[Math.floor(Math.random()*ks.length)];delete S.staff[k];out.push(`😢 ${STAFF[k].n}離職了`);}}
  if(eff.price){Object.keys(S.price).forEach(d=>S.price[d]=Math.max(5,Math.round(S.price[d]*eff.price)));}
  if(eff.dep&&S.fin){const lim=2000*S.tier,c=S.fin.cur,lost=Math.max(0,c-lim);S.fin.cur=0;S.coin+=c-lost;out.push(`🏦 存款保險理賠 $${Math.min(c,lim)}（上限 $${lim}）${lost?`，超過上限的 $${lost} 拿不回來了`:'，全部拿回來了！'}`);}
  if(eff.gamble){const g=eff.gamble,win=Math.random()<g.p;out.push(win?'🍀 '+g.winMsg:'😣 '+g.loseMsg);apply(win?g.win:g.lose);}
}
function start(){
  if(S.day<3||Math.random()>.4)return;
  const pool=R.filter(r=>S.tier>=(r.need||1)&&(!r.cond||r.cond())&&!(S.riskSeen||[]).slice(-8).includes(r.k)); if(!pool.length)return;
  const r=pool[Math.floor(Math.random()*pool.length)]; S.riskSeen=(S.riskSeen||[]).concat(r.k).slice(-20); collect('r:'+r.k,r.e+r.t.slice(0,8));
  const show=()=>{const m=modal(`<div style="background:#fff1e6;border-radius:14px;padding:6px 12px;margin-bottom:8px;font-weight:900;color:#d23c2e">⚠️ 經營危機</div><h2>${r.e} ${r.t}</h2><p style="font-size:16px;line-height:1.7">${r.body}</p><p style="font-weight:900">你要怎麼做？</p>
      <div style="display:flex;flex-direction:column;gap:8px">${r.ch.map((c,i)=>`<button class="btn ${i?'ghost':''}" data-c="${i}" style="text-align:left">${['🅰️','🅱️','🅲'][i]} ${c.t}</button>`).join('')}</div>`);
    m.onclick=null;
    m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=r.ch[+b.dataset.c];out=[];apply(c.eff);save();render();m.remove();A.sfx(out.some(x=>/損失|離職|😣/.test(x))?'bad':'up');
      grandpa(`${c.msg?c.msg+'<br>':''}${out.filter(Boolean).join('<br>')}<br><br>💡 ${r.lesson}`);});};
  const t=setInterval(()=>{if(!document.querySelector('.modal,.cine')){clearInterval(t);show();}},500);
}
window.RISK={start,modP,modS,modMkt,noDine,fee,list:R};
})();
