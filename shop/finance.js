// 喵喵鎮小店長：💼 理財中心（儲蓄、股票、基金、債券、房地產、保險）
(function(){
'use strict';
// 遊戲裡的一天只有 3 分鐘，所以利率、漲跌都「放大」了；現實世界的利率是以「一年」計算。
const STOCKS={
  // 低價股（$30 以下）
  POWR:{n:'喵喵電力',e:'⚡',sec:'power',p0:15,vol:.02,drift:.006,div:.01,d:'供應全鎮的電，很少大漲大跌，股利比較多。'},
  MEOW:{n:'喵喵食品',e:'🥫',sec:'food',p0:20,vol:.04,drift:.012,div:.006,d:'做罐罐和零食的公司，生意穩定，每天發一點股利。'},
  BUS:{n:'喵喵客運',e:'🚌',sec:'transport',p0:12,vol:.04,drift:.008,div:.006,d:'載大家上學上班的公車公司，油價變貴會影響它。'},
  MILK:{n:'牧場乳業',e:'🥛',sec:'food',p0:25,vol:.035,drift:.01,div:.005,d:'賣牛奶和起司，飼料價格會影響它的成本。'},
  PAPR:{n:'紙箱包裝',e:'📦',sec:'industry',p0:8,vol:.06,drift:.008,div:.003,d:'做紙箱的工廠，網購越多它越忙，股價便宜但起伏大。'},
  RICE:{n:'稻香米業',e:'🌾',sec:'agri',p0:18,vol:.03,drift:.008,div:.006,d:'種稻和賣米的公司，天氣好壞會影響收成。'},
  TOY:{n:'毛球玩具',e:'🧸',sec:'consumer',p0:22,vol:.07,drift:.012,div:.002,d:'做玩具的公司，過年過節和流行風潮時特別好賣。'},
  // 中價股（$30～150）
  FISH:{n:'鮪魚航運',e:'🚢',sec:'ship',p0:35,vol:.07,drift:.015,div:.004,d:'用大船運貨到世界各地，油價和觀光客會影響它。'},
  BANK:{n:'鮪魚銀行',e:'🏦',sec:'bank',p0:30,vol:.045,drift:.012,div:.006,d:'借錢、存錢的銀行，利率變高時賺比較多。'},
  YARN:{n:'毛線科技',e:'💻',sec:'tech',p0:50,vol:.11,drift:.03,div:0,d:'做 AI 和機器人的新公司，可能大漲也可能大跌。'},
  HOME:{n:'貓窩建設',e:'🏗️',sec:'build',p0:60,vol:.05,drift:.012,div:.004,d:'蓋房子的建設公司，房價和利率會影響它。'},
  TEL:{n:'喵喵電信',e:'📱',sec:'telecom',p0:45,vol:.02,drift:.006,div:.009,d:'手機和網路公司，大家天天都要用，股價很穩。'},
  HOSP:{n:'喵喵醫院',e:'🏥',sec:'health',p0:80,vol:.03,drift:.01,div:.005,d:'醫院和藥品公司，流感季節時比較忙。'},
  GAME:{n:'肉球遊戲',e:'🎮',sec:'game',p0:120,vol:.1,drift:.025,div:.002,d:'做手機遊戲的公司，一款遊戲爆紅就大漲，沒人玩就大跌。'},
  OIL:{n:'鮪魚石油',e:'🛢️',sec:'energy',p0:70,vol:.06,drift:.01,div:.007,d:'賣石油的公司，國際油價漲它就賺。'},
  // 高價股（$150 以上）
  CHIP:{n:'喵喵晶片',e:'🔲',sec:'semi',p0:580,vol:.07,drift:.02,div:.003,d:'做電腦晶片的大公司，全世界的手機和 AI 都要用它的晶片。'},
  OWL:{n:'貓頭鷹 AI',e:'🦉',sec:'tech',p0:320,vol:.12,drift:.03,div:0,d:'做人工智慧的明星公司，大家都很看好，但股價起伏很大。'},
  CAR:{n:'喵電動車',e:'🚗',sec:'auto',p0:260,vol:.1,drift:.02,div:0,d:'做電動車的公司，電池技術和油價都會影響它。'},
  LUX:{n:'金鈴精品',e:'👜',sec:'lux',p0:450,vol:.05,drift:.012,div:.004,d:'賣名牌包和珠寶，景氣好、觀光客多時特別好賣。'},
  AIR:{n:'喵喵航空',e:'✈️',sec:'air',p0:180,vol:.07,drift:.012,div:.002,d:'飛機公司，觀光客多就賺錢，油價變貴就辛苦。'}
};
const BAND=k=>STOCKS[k].p0<30?'low':STOCKS[k].p0<=150?'mid':'high';
// ---------- 基金（14 檔） ----------
// type: basket＝一籃股票平均；mix＝一半大盤＋一半固定收益；fixed＝固定收益加一點點波動
const FUNDS={
  all:{n:'喵喵大盤基金',e:'🧺',type:'basket',m:'*',fee:.02,risk:2,d:'一次投資全部 20 家公司，漲跌跟著整個股市走。'},
  etf:{n:'大型權值 ETF',e:'📊',type:'basket',m:['CHIP','OWL','LUX','CAR','AIR'],fee:.003,risk:2,d:'買最大的 5 家公司，手續費超便宜（0.3%），適合長期存。'},
  div:{n:'高股息基金',e:'💰',type:'basket',m:['POWR','TEL','MEOW','BANK','MILK','RICE'],fee:.015,risk:1,d:'專買穩定發股利的公司，漲跌比較小，每天配息。',yield:.004},
  tech:{n:'科技成長基金',e:'🚀',type:'basket',m:['YARN','OWL','CHIP','GAME'],fee:.025,risk:3,d:'專買科技公司，看好未來成長，但起伏很大。'},
  semi:{n:'半導體基金',e:'🔲',type:'basket',m:['CHIP','OWL','YARN'],fee:.025,risk:3,d:'專買晶片和 AI 公司，AI 新聞一出來就大漲大跌。'},
  life:{n:'民生消費基金',e:'🛒',type:'basket',m:['MEOW','MILK','RICE','TOY','LUX'],fee:.018,risk:2,d:'買吃的、用的、玩的公司，大家每天都要消費。'},
  trans:{n:'交通運輸基金',e:'🚚',type:'basket',m:['BUS','FISH','AIR','CAR'],fee:.02,risk:2,d:'公車、船、飛機、汽車公司，油價和觀光客影響最大。'},
  energy:{n:'能源基金',e:'🔋',type:'basket',m:['OIL','POWR'],fee:.02,risk:2,d:'石油和電力公司，油價上漲時通常會漲。'},
  health:{n:'醫療健康基金',e:'🩺',type:'basket',m:['HOSP','TEL','POWR'],fee:.018,risk:1,d:'醫院和民生必需的公司，景氣不好時也比較穩。'},
  esg:{n:'ESG 永續基金',e:'🌱',type:'basket',m:['POWR','HOSP','TEL','CAR'],fee:.018,risk:2,d:'只投資重視環保、照顧員工、經營透明的公司。'},
  fin:{n:'金融基金',e:'🏦',type:'basket',m:['BANK','TEL','HOME'],fee:.018,risk:2,d:'銀行和建設公司，利率變化影響很大。'},
  bal:{n:'平衡基金',e:'⚖️',type:'mix',fee:.015,risk:1,d:'一半買股票、一半買債券，漲的時候少漲一點，跌的時候也少跌一點。'},
  bondf:{n:'債券基金',e:'📃',type:'fixed',rate:.011,noise:.004,fee:.01,risk:1,d:'把錢分散借給很多政府和公司，收利息，很少大起大落。'},
  mmf:{n:'貨幣市場基金',e:'🪙',type:'fixed',rate:.006,noise:0,fee:0,risk:0,d:'像比較好一點的存款，幾乎不會賠錢，隨時可以拿回來。'}
};
// ---------- 債券（12 種） ----------
const BONDS={
  sav:{n:'喵喵儲蓄債券',e:'🐷',rate:.017,days:3,risk:0,min:100,d:'政府發給小朋友買的小額債券，$100 就能買，最安全。'},
  gov:{n:'喵喵政府公債（5 天）',e:'📜',rate:.02,days:5,risk:0,min:500,d:'借錢給政府，利息固定，幾乎不會還不出錢。'},
  gov10:{n:'長期政府公債（10 天）',e:'📜',rate:.024,days:10,risk:0,min:500,d:'借得越久，利息越高，但錢要放比較久。'},
  muni:{n:'喵喵市政債',e:'🏛️',rate:.022,days:5,risk:.003,min:500,d:'借錢給喵喵市蓋公園、修馬路，很安全。'},
  green:{n:'綠色債券（喵喵電力）',e:'🌿',rate:.023,days:7,risk:.005,min:500,d:'借錢蓋太陽能和風力發電，愛地球又能收利息。'},
  bank:{n:'鮪魚銀行金融債',e:'🏦',rate:.026,days:5,risk:.01,min:500,d:'借錢給銀行，利息比公債高一點。'},
  chip:{n:'喵喵晶片公司債',e:'🔲',rate:.028,days:7,risk:.015,min:1000,d:'借錢給賺很多錢的大公司，風險低、利息不錯。'},
  usd:{n:'美國公債（美元）',e:'🇺🇸',rate:.026,days:7,risk:0,min:1000,fx:1,d:'借錢給美國政府很安全，但用美元計算，換回台幣會受匯率影響。'},
  corp:{n:'鮪魚航運公司債',e:'📃',rate:.035,days:5,risk:.06,min:500,d:'利息比較高，但公司經營不好可能還不出錢。'},
  conv:{n:'毛線科技可轉換債',e:'🔄',rate:.015,days:7,risk:.03,min:1000,conv:'YARN',d:'利息比較低，但到期時如果毛線科技股價上漲，可以多分到一筆獎勵。'},
  em:{n:'新興市場債券',e:'🌏',rate:.042,days:7,risk:.08,min:1000,fx:1,d:'借錢給發展中的國家，利息很高，但風險和匯率起伏也大。'},
  junk:{n:'高收益債（毛球玩具）',e:'⚠️',rate:.05,days:5,risk:.15,min:500,d:'又稱「垃圾債」：利息最高，但公司很可能還不出錢，要小心！'}
};
// ---------- 房地產（13 種） ----------
const HOUSES={
  reit:{n:'不動產投資信託 REITs',e:'🏢',price:100,rent:.9,tier:2,unit:1,risk:1,d:'很多人一起出錢買大樓收租金，$100 就能當小房東。'},
  park:{n:'停車位',e:'🅿️',price:1200,rent:32,tier:2,risk:1,d:'租給開車的人停車，便宜好入門。'},
  studio:{n:'小套房',e:'🏠',price:2500,rent:70,tier:2,risk:1,d:'租給上班族，每天收租金。'},
  dorm:{n:'學生宿舍',e:'🎒',price:4000,rent:120,tier:2,risk:1,d:'租給大學生，開學時一位難求。'},
  farm:{n:'農地',e:'🌾',price:6000,rent:110,tier:3,risk:1,app:.01,d:'租給農夫種菜，租金不高，但地價漲得比較快。'},
  flat:{n:'公寓',e:'🏘️',price:7000,rent:210,tier:3,risk:1,d:'三房公寓，租給一家人。'},
  house:{n:'透天厝',e:'🏡',price:12000,rent:330,tier:3,risk:1,d:'有院子的三層樓房子，租給大家庭。'},
  bnb:{n:'海邊民宿',e:'🏖️',price:18000,rent:520,tier:4,risk:2,tour:1,d:'觀光客多時生意超好，觀光客少時常常空房。'},
  shop:{n:'街角店面',e:'🏬',price:16000,rent:520,tier:4,risk:1,d:'熱鬧街角的店面，租給別的老闆開店。'},
  office:{n:'辦公室',e:'🏢',price:25000,rent:760,tier:4,risk:2,d:'租給公司當辦公室，景氣不好時容易空租。'},
  ware:{n:'物流倉庫',e:'📦',price:30000,rent:950,tier:5,risk:1,d:'網購越多，倉庫越搶手。'},
  mall:{n:'購物中心',e:'🛍️',price:120000,rent:3800,tier:7,risk:2,d:'一整棟商場，租給上百家店。'},
  tower:{n:'商辦大樓',e:'🌆',price:400000,rent:12500,tier:9,risk:2,d:'市中心的整棟大樓，是控股公司等級的大投資。'}
};
// ---------- 保險（12 種） ----------
const INS={
  fire:{n:'火災保險',e:'🔥',prem:t=>8*t,cover:.9,d:'廚房失火、電線走火的損失賠 9 成。'},
  storm:{n:'颱風洪水險',e:'🌀',prem:t=>8*t,cover:.9,d:'颱風、淹水造成的損失賠 9 成。'},
  quake:{n:'地震險',e:'🏚️',prem:t=>6*t,cover:.9,d:'地震震壞店面、碗盤的損失賠 9 成。'},
  biz:{n:'營業中斷險',e:'⏸️',prem:t=>6*t,cover:1,d:'停電、停水不能營業時，賠償少賺的錢。'},
  cargo:{n:'貨物運輸險',e:'🚚',prem:t=>5*t,cover:.9,d:'坍方、塞港、運輸意外造成食材損壞時理賠。'},
  crop:{n:'農作物保險',e:'🌾',prem:t=>4*t,cover:1,d:'颱風、寒害、乾旱讓田裡作物損失時理賠。'},
  staff:{n:'員工意外險',e:'🩹',prem:()=>6*Math.max(1,Object.keys(S.staff).length),cover:1,d:'員工工作受傷的醫藥費全額給付。'},
  med:{n:'員工團體醫療險',e:'🩺',prem:()=>5*Math.max(1,Object.keys(S.staff).length),cover:1,d:'員工生病看醫生、住院的費用由保險公司付。'},
  liab:{n:'食品責任險',e:'🍽️',prem:t=>5*t,cover:1,d:'客人吃了不舒服要賠償時，保險公司幫你付。'},
  bike:{n:'外送機車險',e:'🛵',prem:t=>4*t,cover:1,d:'外送途中發生車禍，修車和賠償由保險公司付。'},
  theft:{n:'竊盜險',e:'🔒',prem:t=>4*t,cover:.8,d:'店裡遭小偷時，賠償被偷的錢 8 成。'},
  life:{n:'儲蓄型壽險',e:'💝',prem:t=>15*t,cover:0,save:.8,d:'保障店長的家人，而且保滿 10 天可以領回已繳保費的 8 成。保障＋儲蓄，但報酬不高。'}
};
// 新聞造成的損失：哪一種保險負責
const LOSS={typhoon:{ins:'storm',msg:'颱風把招牌和遮雨棚吹壞了',k:1},flood:{ins:'storm',msg:'淹水讓倉庫和冰箱泡水了',k:1},quake:{ins:'quake',msg:'地震震破了櫥窗和碗盤',k:1},
  landslide:{ins:'cargo',msg:'貨車進不來，一批食材壞掉了',k:.6},canal:{ins:'cargo',msg:'進口食材卡在海上，一批壞掉了',k:.5},portstrike:{ins:'cargo',msg:'港口罷工，一批進口食材放到壞了',k:.5},
  blackout:{ins:'biz',msg:'停電半天不能營業',k:.7},watercut:{ins:'biz',msg:'停水不能營業',k:.6},plum:{ins:'storm',msg:'梅雨讓倉庫發霉',k:.3}};
const CROPLOSS={typhoon:'颱風吹倒了田裡的作物',flood:'淹水泡壞了田裡的作物',frost:'寒害凍壞了田裡的作物',drought:'乾旱讓田裡的作物枯萎了',coldwave:'寒流凍傷了田裡的作物'};
const RISK=['🟢 幾乎不會賠','🟢 低風險','🟡 中風險','🔴 高風險'];
const RLAB=r=>`<span style="font-size:12px;font-weight:900">${RISK[r]||''}</span>`;
const MOVE={fincrisis:{all:-25,BANK:-30,house:-10},covid:{all:-15,HOSP:15,s_tech:8,s_air:-25,FISH:-12},boom:{all:6,s_lux:10},recession:{all:-5},stockcrash:{all:-13,s_tech:-20,s_semi:-18,s_game:-16},rateup:{BANK:5,all:-3,house:-4,s_build:-6},ratedown:{all:3,house:5,s_build:6},inflation:{house:5,MEOW:2},deflation:{house:-3,all:-2},
  oil:{FISH:-8,MEOW:-3,s_energy:9,s_air:-9,s_transport:-5,s_auto:6},oildown:{FISH:6,s_energy:-7,s_air:7,s_transport:4},tourist:{FISH:5,MEOW:3,s_air:7,s_lux:6},cruise:{FISH:6,s_lux:4},visafree:{FISH:4,s_air:6},vouchers:{all:3},subsidy:{},layoff:{all:-3},newfactory:{YARN:6,all:1},
  ai:{s_tech:12,s_semi:9},smartfarm:{YARN:5,MEOW:2},electric:{POWR:5},blackout:{POWR:-7},quake:{all:-4,house:-3},typhoon:{MEOW:-3,FISH:-3},canal:{FISH:-9},portstrike:{FISH:-7},
  fxup:{FISH:-3,MEOW:2},fxdown:{FISH:4,MEOW:-2},tariffdown:{MEOW:3},foodscandal:{MEOW:-6},birdflu:{MEOW:-4},housing:{house:4,s_build:6},rentup:{house:6,s_build:3},mrt:{house:7,s_build:5,BUS:-3},bonus:{all:3},
  taxrefund:{all:2},digitalpay:{BANK:4,YARN:3},minwage:{MEOW:-2,all:-1},laborshort:{all:-2},worldcup:{MEOW:3},concert:{MEOW:2},expo:{all:2},heatwave:{POWR:4},coldwave:{POWR:4},flu:{s_health:6},worldcup:{MEOW:3,s_game:5,TEL:3},childrensday:{TOY:8},newyear:{TOY:6,s_lux:5},christmas:{TOY:8},harvest:{RICE:5},drought:{RICE:-6},riceboom:{RICE:4},feedprice:{MILK:-5},milkprice:{MILK:4},shrimpban:{},typhoon:{MEOW:-3,FISH:-3,s_air:-4,RICE:-4},cowsick:{MILK:-4},fxdown:{FISH:4,MEOW:-2,s_semi:4}};
const LESSON={
  save:'錢放在銀行，每天都會長出一點<b>利息</b>。<b>定存</b>要放滿幾天才能領，利息比<b>活存</b>高。先存一筆「<b>緊急預備金</b>」，遇到意外才不會慌。',
  stock:'買<b>股票</b>就是買下一家公司的一小部分，變成小股東！公司賺錢，股價可能上漲，有時還會發<b>股利</b>。但股價每天都在變，可能賺也可能賠，<b>不要把所有錢都買同一家</b>。',
  fund:'<b>基金</b>就像一個大籃子，裡面一次裝了很多家公司的股票或債券。專家幫你管理，風險比只買一家公司小，這叫<b>分散風險</b>。要付一點手續費喔。<b>ETF</b> 是手續費很低的基金；<b>定期定額</b>就是每天固定買一點，不用猜什麼時候買最好。',
  bond:'買<b>債券</b>就是把錢借給政府或公司，他們會定期付你利息，到期再把本金還你。政府公債最安全；公司債利息比較高，但公司經營不好可能還不出錢。',
  house:'買<b>房子</b>可以租給別人，每天收<b>租金</b>；房價也可能慢慢上漲。但房子很貴、買賣要手續費，也不能馬上換成現金。',
  ins:'<b>保險</b>是每天付一點點<b>保費</b>，萬一發生大意外（颱風、火災、受傷），保險公司幫你付大部分的錢。用小錢換大保障，生意才不會一次被打倒。',
  mix:'聰明的理財：先存<b>緊急預備金</b>、買好<b>保險</b>，再把多的錢<b>分散</b>到股票、基金、債券、房地產。<b>風險越高，可能的報酬越高，但也可能賠越多</b>。'
};
function init(){
  S.fin=S.fin||{};const F0=S.fin;
  F0.cur=F0.cur||0; F0.td=F0.td||[]; F0.stocks=F0.stocks||{}; F0.funds=F0.funds||{}; F0.bonds=F0.bonds||[]; F0.houses=F0.houses||[]; F0.ins=F0.ins||{}; F0.seen=F0.seen||{}; F0.hist=F0.hist||[]; F0.dca=F0.dca||{}; F0.life=F0.life||{paid:0,days:0};
  if(F0.fund&&F0.fund.u){F0.funds.all={u:F0.fund.u,cost:F0.fund.cost};} delete F0.fund;
  if(F0.ins.fire===true&&F0.ins.storm===undefined){F0.ins.storm=true;F0.ins.quake=true;}
  if(S.bank&&S.bank.dep){F0.cur+=S.bank.dep;S.bank.dep=0;}
  S.mkt=S.mkt||{}; Object.entries(STOCKS).forEach(([k,s])=>{ if(!S.mkt[k])S.mkt[k]={p:s.p0,h:[s.p0]}; });
  Object.keys(FUNDS).forEach(k=>{const id='F_'+k; if(!S.mkt[id])S.mkt[id]={p:k==='all'&&S.mkt.fund?S.mkt.fund.p:10,h:[10]};});
  if(!S.mkt.house)S.mkt.house={p:1,h:[1]}; if(!S.mkt.usd)S.mkt.usd={p:1,h:[1]};
  F0.houses.forEach(h=>{if(!h.u)h.u=1;});
}
const F=()=>S.fin, M=k=>S.mkt[k];
const curRate=()=>{const e=EV();return e&&e.int?e.int*.5:.005;}, tdRate=()=>{const e=EV();return e&&e.int?e.int:.015;};
const hp=k=>Math.round(HOUSES[k].price*S.mkt.house.p*(HOUSES[k].app?Math.pow(1+HOUSES[k].app,Math.max(0,S.day-1)*.2):1));
function hv(h){return hp(h.k)*(h.u||1);}
function worth(){init();const f=F();let w=Math.floor(S.coin)+f.cur+f.td.reduce((a,t)=>a+t.amt,0);
  Object.entries(f.stocks).forEach(([k,s])=>w+=s.n*M(k).p); Object.entries(f.funds).forEach(([k,s])=>w+=s.u*M('F_'+k).p);
  w+=f.bonds.reduce((a,b)=>a+b.amt,0); w+=f.houses.reduce((a,h)=>a+hv(h),0); w-=S.bank.loan; return Math.round(w);}
function kinds(){init();const f=F();let n=0;if(f.cur+f.td.length)n++;if(Object.values(f.stocks).some(s=>s.n))n++;if(Object.values(f.funds).some(s=>s.u))n++;if(f.bonds.length)n++;if(f.houses.length)n++;if(Object.values(f.ins).some(Boolean))n++;return n;}
function spark(h,w=110,hh=34){if(!h||h.length<2)return '';const mn=Math.min(...h),mx=Math.max(...h),r=mx-mn||1;const pts=h.map((v,i)=>`${(i/(h.length-1)*w).toFixed(1)},${(hh-(v-mn)/r*(hh-4)-2).toFixed(1)}`).join(' ');
  const up=h[h.length-1]>=h[0];return `<svg width="${w}" height="${hh}" style="vertical-align:middle"><polyline points="${pts}" fill="none" stroke="${up?'#d23c2e':'#2f9e58'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;}
const chg=h=>{if(!h||h.length<2)return '';const a=h[h.length-2],b=h[h.length-1],c=(b-a)/a*100;return c>=0?`<b style="color:#d23c2e">▲${c.toFixed(1)}%</b>`:`<b style="color:#2f9e58">▼${(-c).toFixed(1)}%</b>`;};
const money=n=>'$'+Math.round(n).toLocaleString();
const pl=v=>v>=0?`<b style="color:#d23c2e">賺 ${money(v)}</b>`:`<b style="color:#2f9e58">賠 ${money(-v)}</b>`;

// ---------- 介面 ----------
const TABS=[['save','🐷 儲蓄',1],['stock','📈 股票',2],['fund','🧺 基金',2],['bond','📜 債券',2],['house','🏠 房地產',2],['ins','🛡️ 保險',1]];
let tab='save', mEl=null, band='all';
function open(t){init(); tab=t||tab; draw();}
function draw(){
  const f=F(); const sc=mEl&&mEl.querySelector('.box')?mEl.querySelector('.box').scrollTop:0;
  const html=`<span class="x">✕</span><h2>💼 喵喵理財中心</h2>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><span class="pill coin">總資產 ${money(worth())}</span><span class="pill">現金 ${money(S.coin)}</span>${S.bank.loan?`<span class="pill" style="color:#d23c2e">負債 ${money(S.bank.loan)}</span>`:''}<span class="pill">理財種類 ${kinds()}/6</span></div>
  <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">${TABS.map(([k,n,tr])=>`<button class="tab ${tab===k?'on':''} ${S.tier<tr?'lockt':''}" data-ft="${k}" style="flex:none;padding:6px 10px">${n}</button>`).join('')}</div>
  <div id="fbody">${body()}</div>`;
  const keep=mEl&&document.body.contains(mEl); if(keep){mEl.querySelector('.box').innerHTML=html;} else {mEl=modal(html);}
  if(keep)mEl.querySelector('.box').scrollTop=sc;
  const x=mEl.querySelector('.x'); if(x)x.onclick=()=>{mEl.remove();mEl=null;};
  mEl.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>{const tb=TABS.find(t=>t[0]===b.dataset.ft);if(S.tier<tb[2]){A.sfx('bad');toast(`升級成「${TIERS[tb[2]].n}」才會開放`);return;}tab=b.dataset.ft;A.sfx('click');mEl.querySelector('.box').scrollTop=0;draw();});
  mEl.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,b.dataset.k,+b.dataset.v||0));
  mEl.querySelectorAll('[data-band]').forEach(b=>b.onclick=()=>{band=b.dataset.band;A.sfx('click');draw();});
  if(!f.seen[tab]){f.seen[tab]=1;save();const L=LESSON[tab];setTimeout(()=>grandpa(L),150);}
}
const B=(a,k,v,txt,cls='buy',dis=false)=>`<button class="${cls}" data-a="${a}" data-k="${k||''}" data-v="${v||''}" ${dis?'disabled':''}>${txt}</button>`;
function card(icon,title,sub,right){return `<div class="up"><div class="e">${icon}</div><div><b>${title}</b><br><small>${sub}</small></div><div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">${right}</div></div>`;}
const bands=list=>`<div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap">${list.map(([b,n])=>`<button class="tab ${band===b?'on':''}" data-band="${b}" style="flex:none;padding:4px 10px;font-size:13px">${n}</button>`).join('')}</div>`;
const RB=[['all','全部'],['r0','🟢 低風險'],['r2','🟡 中風險'],['r3','🔴 高風險'],['own','我持有的']];
const rOK=(r,own)=>band==='all'||(band==='own'?own:band==='r0'?r<=1:band==='r2'?r===2:band==='r3'?r>=3:true);
function body(){
  const f=F(), c=S.coin;
  if(tab==='save') return `<p class="note" style="margin:0 0 6px">遊戲裡一天只有 3 分鐘，所以利率是「每天」算；真實世界的利率是「每年」算，而且低很多喔。</p>`+
    card('🐷','活期存款',`隨時可以存、隨時可以領。每天利息 <b>${(curRate()*100).toFixed(2)}%</b><br>目前存款 <b>${money(f.cur)}</b>`,B('dep','',100,'存 $100','buy',c<100)+B('dep','',-1,'全部存','buy',c<1)+B('wd','',0,'全部領出','buy',!f.cur))+
    card('🔒','定期存款（5 天）',`要放滿 5 天才能領，每天利息 <b>${(tdRate()*100).toFixed(2)}%</b>（比活存高）。提早解約就拿不到利息。<br>${f.td.map((t,i)=>`第${i+1}筆 ${money(t.amt)}，還剩 ${Math.max(0,t.end-S.day)} 天，利息已累積 ${money(t.got)}`).join('<br>')||'目前沒有定存'}`,
      B('td','',500,'定存 $500','buy',c<500)+B('td','',2000,'定存 $2000','buy',c<2000)+(f.td.length?B('tdout','',0,'提早解約','buy'):''))+
    card('💳','借款（貸款）',`可以先借錢擴店，但每天要付 <b>5%</b> 利息。最多可借 ${money(S.tier*1000)}，目前欠 <b style="color:#d23c2e">${money(S.bank.loan)}</b>`,B('loan','',500,'借 $500','buy',S.bank.loan+500>S.tier*1000)+B('repay','',0,'還錢','buy',!S.bank.loan||c<1));
  if(tab==='stock') return (S.tier>=6&&typeof ownPrice==='function'?card('🐱',`斑斑飲食 BANBAN　$${ownPrice()}`,`這是<b>你自己的公司</b>！${S.tier>=8?'已在證券交易所上市':S.tier>=7?'已在櫃買中心上櫃':'在興櫃市場交易'}。外部股東持有 ${Math.round((S.corp&&S.corp.float||0)*100)}%，你持有 ${100-Math.round((S.corp&&S.corp.float||0)*100)}%。<br>公司總資產越多、越穩定賺錢，股價就越高。`,''):'')+
    `<p class="note" style="margin:0 0 6px">每天收店時股價會變動，新聞也會影響股價。紅色是漲、綠色是跌。<b>股價高低不代表好壞</b>：要看公司會不會賺錢、風險大不大。</p>`+
    bands([['all','全部 20 檔'],['low','低價股 $30 以下'],['mid','中價股 $30～150'],['high','高價股 $150 以上'],['own','我持有的']])+
    Object.entries(STOCKS).filter(([k])=>band==='all'||(band==='own'?(f.stocks[k]&&f.stocks[k].n):BAND(k)===band)||!['all','low','mid','high','own'].includes(band)).sort((a,b)=>M(a[0]).p-M(b[0]).p).map(([k,s])=>{const m=M(k),h=f.stocks[k]||{n:0,cost:0};
    return card(s.e,`${s.n} <small>${k}</small>　$${m.p.toFixed(1)} ${chg(m.h)}`,`${s.d}${s.div?`（股利每天 ${(s.div*100).toFixed(1)}%）`:''}<br>${spark(m.h)} ${h.n?`持有 <b>${h.n}</b> 股，${pl(h.n*m.p-h.cost)}`:'尚未持有'}`,
      B('sb',k,1,'買 1 股','buy',c<m.p)+B('sb',k,10,'買 10 股','buy',c<m.p*10)+B('ss',k,1,'賣 1 股','buy',h.n<1)+B('ss',k,-1,'全賣','buy',!h.n));}).join('');
  if(tab==='fund') return `<p class="note" style="margin:0 0 6px">基金用「金額」買，買到的是「單位」。每天都會公布淨值（一單位值多少錢）。勾選「定期定額」，每天收店會自動幫你買 $100，漲跌都買，長期下來成本會平均。</p>`+bands(RB)+
    Object.entries(FUNDS).filter(([k,u])=>rOK(u.risk,f.funds[k]&&f.funds[k].u)).map(([k,u])=>{const m=M('F_'+k),h=f.funds[k]||{u:0,cost:0},d=!!f.dca[k];
    return card(u.e,`${u.n}　淨值 $${m.p.toFixed(2)} ${chg(m.h)}`,`${RLAB(u.risk)}　手續費 ${(u.fee*100).toFixed(1)}%${u.yield?`　配息每天 ${(u.yield*100).toFixed(1)}%`:''}<br>${u.d}<br>${spark(m.h)} ${h.u?`持有 <b>${h.u.toFixed(1)}</b> 單位，${pl(h.u*m.p-h.cost)}`:'尚未持有'}`,
      B('fb',k,100,'買 $100','buy',c<100)+B('fb',k,1000,'買 $1000','buy',c<1000)+B('fs',k,0,'全部贖回','buy',!h.u)+B('dca',k,0,d?'✔ 定期定額中':'定期定額 $100','buy'));}).join('')+
    `<div class="speech" style="font-size:14px">🧺 比一比：「半導體基金」可能一天漲 15%，也可能跌 15%；「貨幣市場基金」幾乎不會跌，但也賺得少。<b>風險和報酬是一對好朋友</b>，想多賺就要承受多一點起伏。</div>`;
  if(tab==='bond') return `<p class="note" style="margin:0 0 6px">債券每天付利息（直接進現金），到期時把本金還你。利息越高的債券，通常風險也越高。</p>`+bands(RB)+
    Object.entries(BONDS).filter(([k,b])=>{const r=b.risk>=.08?3:b.risk>=.02||b.fx?2:b.risk>0?1:0;return rOK(r,f.bonds.some(x=>x.k===k));}).map(([k,b])=>{const r=b.risk>=.08?3:b.risk>=.02||b.fx?2:b.risk>0?1:0;const mine=f.bonds.filter(x=>x.k===k);
    return card(b.e,b.n,`${RLAB(r)}　每天利息 <b>${(b.rate*100).toFixed(1)}%</b>・${b.days} 天到期・最少 ${money(b.min)}${b.risk?`・違約機率約 ${(b.risk*100).toFixed(1)}%/天`:''}<br>${b.d}${mine.length?`<br>持有 ${mine.map(x=>`${money(x.amt)}（剩 ${Math.max(0,x.end-S.day)} 天，已領 ${money(x.got)}）`).join('、')}`:''}`,
      B('bb',k,b.min,'買 '+money(b.min),'buy',c<b.min)+B('bb',k,b.min*5,'買 '+money(b.min*5),'buy',c<b.min*5));}).join('');
  if(tab==='house'){const m=M('house');return `<p class="note" style="margin:0 0 6px">房價指數 ${(m.p*100).toFixed(0)} ${chg(m.h)} ${spark(m.h)}　買賣要付 3% 手續費，每天要付房屋稅；偶爾會<b>空租</b>（沒人租、收不到租金）或要<b>修繕</b>。</p>`+bands(RB)+
    Object.entries(HOUSES).filter(([k,h])=>rOK(h.risk,f.houses.some(x=>x.k===k))).map(([k,h])=>{const lock=S.tier<h.tier,p=hp(k),own=f.houses.filter(x=>x.k===k);
      const rent=h.unit?`每天配發約 ${h.rent}% 的租金收益，可以小額買賣`:`每天租金 <b>${money(h.rent)}</b>，房屋稅 ${money(h.price*.002)}`;
      return card(h.e,`${h.n}　${h.unit?'每單位 '+money(p):money(p)}`,`${RLAB(h.risk)}${h.tour?'　🏖️ 受觀光客影響':''}${h.app?'　📈 地價成長快':''}<br>${h.d}${rent}${own.length?`<br>我有 <b>${h.unit?own.reduce((a,x)=>a+x.u,0)+' 單位':own.length+' 間'}</b>`:''}`,
        lock?`<small>🔒${TIERS[h.tier].n}</small>`:(h.unit?B('hb',k,5,'買 5 單位','buy',c<p*5*1.01)+B('hb',k,50,'買 50 單位','buy',c<p*50*1.01):B('hb',k,1,'買','buy',c<p*1.03))+(own.length?B('hs',k,0,h.unit?'全部賣出':'賣一間','buy'):''));}).join('');}
  if(tab==='ins') return `<p class="note" style="margin:0 0 6px">保險不是越多越好：要想清楚「哪些意外最可能發生、發生了最付不起」，再挑需要的買。每天的保費都是成本喔。</p>`+
    Object.entries(INS).map(([k,i])=>card(i.e,i.n,`${i.d}<br>保費每天 <b>${money(i.prem(S.tier))}</b>${k==='life'&&f.ins.life?`　已繳 ${f.life.days} 天、共 ${money(f.life.paid)}`:''}`,f.ins[k]?B('io',k,0,'✔ 已投保（取消）','buy'):B('ii',k,0,'投保','buy'))).join('')+
    `<div class="speech" style="font-size:14px">🛡️ 颱風、地震、淹水、停電這些新聞出現時，店裡可能會受損；平常也可能遇到火災、小偷、員工受傷、外送車禍。有買對應的保險，大部分費用就由保險公司付。</div>`;
  return '';
}
function act(a,k,v){
  const f=F();
  if(a==='dep'){const n=v<0?Math.floor(S.coin):v;if(S.coin<n||n<=0)return;S.coin-=n;f.cur+=n;}
  if(a==='wd'){S.coin+=f.cur;f.cur=0;}
  if(a==='td'){if(S.coin<v)return;S.coin-=v;f.td.push({amt:v,end:S.day+5,got:0});}
  if(a==='tdout'){f.td.forEach(t=>S.coin+=t.amt);f.td=[];toast('提早解約，利息拿不到了……');}
  if(a==='loan'){if(S.bank.loan+500>S.tier*1000)return;S.coin+=500;S.bank.loan+=500;}
  if(a==='repay'){const r=Math.min(S.bank.loan,Math.floor(S.coin));S.coin-=r;S.bank.loan-=r;}
  if(a==='sb'){const p=M(k).p*v;if(S.coin<p)return;S.coin-=p;const h=f.stocks[k]||(f.stocks[k]={n:0,cost:0});h.n+=v;h.cost+=p;S.stat.stock=(S.stat.stock||0)+1;}
  if(a==='ss'){const h=f.stocks[k];if(!h||!h.n)return;const n=v<0?h.n:Math.min(v,h.n);const avg=h.cost/h.n;S.coin+=M(k).p*n;h.cost-=avg*n;h.n-=n;}
  if(a==='fb'){if(S.coin<v)return;buyFund(k,v);}
  if(a==='fs'){const h=f.funds[k];if(!h)return;S.coin+=h.u*M('F_'+k).p;delete f.funds[k];}
  if(a==='dca'){f.dca[k]=!f.dca[k];}
  if(a==='bb'){if(S.coin<v)return;S.coin-=v;const b=BONDS[k];f.bonds.push({k,amt:v,end:S.day+b.days,got:0,ref:b.conv?M(b.conv).p:0,fx:b.fx?M('usd').p:0});}
  if(a==='hb'){const H=HOUSES[k],p=hp(k)*v*(H.unit?1.01:1.03);if(S.coin<p)return;S.coin-=p;if(H.unit){const e=f.houses.find(x=>x.k===k);if(e)e.u+=v;else f.houses.push({k,u:v,day:S.day});}else f.houses.push({k,u:1,day:S.day});A.sfx('fanfare');}
  if(a==='hs'){const i=f.houses.findIndex(h=>h.k===k);if(i<0)return;S.coin+=Math.round(hv(f.houses[i])*.97);f.houses.splice(i,1);}
  if(a==='ii'){f.ins[k]=true;}
  if(a==='io'){f.ins[k]=false;if(k==='life'&&f.life.days<10&&f.life.paid)toast('儲蓄型壽險提早解約，已繳的保費拿不回來……');if(k==='life')f.life={paid:0,days:0};}
  A.sfx(a==='dep'||a==='td'?'piggy':'coin'); save(); render(); draw();
  if(kinds()>=4&&!f.seen.mix){f.seen.mix=1;save();setTimeout(()=>grandpa(LESSON.mix),200);}
}
function buyFund(k,amt){const f=F(),u=FUNDS[k],nav=M('F_'+k).p;S.coin-=amt;const units=amt*(1-u.fee)/nav;const h=f.funds[k]||(f.funds[k]={u:0,cost:0});h.u+=units;h.cost+=amt;}

// ---------- 每天結算 ----------
function endDay(){
  init(); const f=F(), rows=[]; let inc=0, exp=0;
  const add=(icon,txt,v,cash=true)=>{if(!v)return;if(cash)S.coin+=v;rows.push(`<tr><td>${icon} ${txt}</td><td style="color:${v>0?'#2f9e58':'#d23c2e'}">${v>0?'+':'−'}${money(Math.abs(v))}</td></tr>`);if(v>0)inc+=v;else exp-=v;};
  const ci=Math.round(f.cur*curRate()); f.cur+=ci; add('🐷','活存利息（存進存款）',ci,false);
  f.td.forEach(t=>{t.got+=Math.round(t.amt*tdRate());});
  const due=f.td.filter(t=>S.day+1>=t.end); due.forEach(t=>{S.coin+=t.amt;}); if(due.length){add('🔒','定存到期利息',due.reduce((a,t)=>a+t.got,0));} f.td=f.td.filter(t=>S.day+1<t.end);
  const li=Math.round(S.bank.loan*.05); S.bank.loan+=li; add('💳','貸款利息（加到欠款）',-li,false);
  // 股價
  const e=S.ev, mv=MOVE[e]||{}, RET={};
  Object.entries(STOCKS).forEach(([k,s])=>{const m=M(k);let r=s.drift+(Math.random()*2-1)*s.vol*1.6+((mv[k]??mv['s_'+s.sec]??mv.all??0)/100);m.p=Math.max(1,+(m.p*(1+r)).toFixed(2));m.h.push(m.p);m.h=m.h.slice(-20);RET[k]=r;});
  const avgAll=Object.values(RET).reduce((a,b)=>a+b,0)/Object.keys(RET).length;
  // 基金淨值
  Object.entries(FUNDS).forEach(([k,u])=>{const m=M('F_'+k);let r;
    if(u.type==='basket'){const ks=u.m==='*'?Object.keys(STOCKS):u.m;r=ks.reduce((a,x)=>a+RET[x],0)/ks.length;}
    else if(u.type==='mix'){r=avgAll*.5+.011*.5;} else {r=u.rate+(Math.random()*2-1)*u.noise;}
    m.p=+(m.p*(1+r)).toFixed(4);m.h.push(m.p);m.h=m.h.slice(-20);});
  // 匯率、房價
  const um=M('usd'); um.p=+(Math.max(.8,Math.min(1.25,um.p*(1+(Math.random()*2-1)*.02+(e==='fxup'?-.04:e==='fxdown'?.04:0))))).toFixed(4); um.h.push(um.p); um.h=um.h.slice(-20);
  const hm=M('house'); hm.p=+(hm.p*(1+.006+(Math.random()*2-1)*.015+((mv.house||0)/100))).toFixed(4); hm.h.push(hm.p); hm.h=hm.h.slice(-20);
  // 股利、基金配息
  let dv=0; Object.entries(f.stocks).forEach(([k,h])=>{dv+=Math.round(h.n*M(k).p*STOCKS[k].div);}); add('📈','股票股利',dv);
  let fy=0; Object.entries(f.funds).forEach(([k,h])=>{if(FUNDS[k].yield)fy+=Math.round(h.u*M('F_'+k).p*FUNDS[k].yield);}); add('💰','基金配息',fy);
  // 定期定額
  let dcaN=0; Object.keys(f.dca).forEach(k=>{if(f.dca[k]&&S.coin>=100){buyFund(k,100);dcaN+=100;}}); if(dcaN)rows.push(`<tr><td>🧺 定期定額買基金（轉成投資，不算花掉）</td><td>${money(dcaN)}</td></tr>`);
  // 債券
  let bi=0, lost=0, bonus=0; f.bonds.forEach(b=>{const B0=BONDS[b.k];if(B0.risk&&Math.random()<B0.risk*(e==='recession'||e==='stockcrash'?3:1)){b.dead=true;const back=Math.round(b.amt/2);lost+=b.amt-back;S.coin+=back;return;}
    const g=Math.round(b.amt*B0.rate);b.got+=g;bi+=g;});
  add('📜','債券利息',bi);
  const bdue=f.bonds.filter(b=>!b.dead&&S.day+1>=b.end);
  bdue.forEach(b=>{const B0=BONDS[b.k];let back=b.amt;if(B0.fx&&b.fx){back=Math.round(b.amt*M('usd').p/b.fx);}if(B0.conv&&b.ref){const up=M(B0.conv).p/b.ref-1;if(up>0)bonus+=Math.round(b.amt*up*.5);}S.coin+=back;if(back!==b.amt)add('💱','外幣債券匯差',back-b.amt,false);});
  add('🔄','可轉債轉換獎勵',bonus);
  f.bonds=f.bonds.filter(b=>!b.dead&&S.day+1<b.end);
  if(lost){add('⚠️','債券違約（只拿回一半本金）',-lost,false);F._news=(F._news||[]).concat(['📃 有一家發債的公司經營出問題，<b>債券違約</b>了，只拿回一半的本金……<br>利息比較高的債券，風險也比較高。'])}
  // 房租（空租、觀光、修繕）、房屋稅
  let rent=0,tax=0,vac=0,fix=0; f.houses.forEach(h=>{const H=HOUSES[h.k];if(H.unit){rent+=Math.round(hv(h)*H.rent/100);return;}
    if(Math.random()<(H.risk>=2?.12:.06)){vac++;return;} let r=H.rent; if(H.tour){const tv=['tourist','cruise','visafree','festival','summer','concert'].includes(e);r=Math.round(r*(tv?1.6:Math.random()<.3?.4:1));} rent+=r; tax+=Math.round(H.price*.002); if(Math.random()<.04)fix+=Math.round(H.price*.03);});
  add('🏠','房租收入',rent); add('🏠','房屋稅',-tax); if(fix)add('🔧','房屋修繕費',-fix); if(vac)rows.push(`<tr><td colspan="2" style="color:#8a7a6a">🏚️ 今天有 ${vac} 間房子空租，收不到租金</td></tr>`);
  // 保費
  let pr=0; Object.entries(f.ins).forEach(([k,on])=>{if(on)pr+=INS[k].prem(S.tier);}); add('🛡️','保險費',-pr);
  if(f.ins.life){f.life.paid+=INS.life.prem(S.tier);f.life.days++;if(f.life.days>=10){const back=Math.round(f.life.paid*INS.life.save);add('💝','儲蓄型壽險期滿領回',back);F._news=(F._news||[]).concat([`💝 儲蓄型壽險保滿 10 天，領回 ${money(back)}（已繳 ${money(f.life.paid)} 的 8 成）。<br>這種保險有保障又能存錢，但領回的比繳的少，<b>想存錢的話，存款或基金可能更划算</b>。`]);f.life={paid:0,days:0};}}
  // 隨機意外
  const acc=(p,ins,cost,txt,ok,no)=>{if(S.day<=3||Math.random()>=p)return; /* 2026-11-19：前 3 天新手保護 */const pay=f.ins[ins]?Math.round(cost*INS[ins].cover):0;add('💥',txt,-cost);if(pay)add('🛡️',INS[ins].n+'理賠',pay);F._news=(F._news||[]).concat([`${txt}，損失 ${money(cost)}。<br>`+(pay?`幸好有<b>${INS[ins].n}</b>，保險公司賠了 ${money(pay)}！`:no)]);};
  if(Object.keys(S.staff).length){acc(.06,'staff',150*S.tier,'🩹 員工搬貨時扭到腳','', '沒有員工意外險，醫藥費只好自己付……'); if(e==='flu')acc(.6,'med',120*S.tier,'🤧 流感季，員工生病看醫生','', '沒有員工醫療險，醫藥費只好自己付……');}
  acc(.04,'liab',120*S.tier,'🍽️ 有位客人吃完肚子不舒服要賠償','', '沒有食品責任險，只好自己賠……記得食材要新鮮喔！');
  acc(.03,'fire',300*S.tier,'🔥 廚房油鍋起火，燒壞了爐子','', '沒有火災保險，修理費只好自己付……');
  if(S.tier>=2)acc(.04,'bike',100*S.tier,'🛵 外送途中發生小車禍','', '沒有外送機車險，修車費只好自己付……');
  acc(.03,'theft',120*S.tier,'🦝 晚上店裡遭小偷','', '沒有竊盜險，被偷的錢拿不回來……');
  const net=inc-exp;
  f.hist.push(worth()); f.hist=f.hist.slice(-20);
  save();
  return {rows:rows.join(''),inc,exp,net,worth:worth()};
}
// 新聞事件：災害損失、作物損失
function onNews(){
  init(); const k=S.ev; if(!k)return; const f=F();
  const L=LOSS[k];
  if(L&&S.day>3){const cst=Math.round((180+Math.random()*220)*S.tier*L.k), pay=f.ins[L.ins]?Math.round(cst*INS[L.ins].cover):0;
    S.coin-=cst-pay; S.today.loss=(S.today.loss||0)+cst-pay; save();
    queue(()=>grandpa(`${NEWS[k].e} ${L.msg}！損失 <b>${money(cst)}</b>。<br>`+(pay?`幸好有買<b>${INS[L.ins].n}</b>，保險公司賠了 <b>${money(pay)}</b>，你只付 ${money(cst-pay)}。這就是保險的用處！`:`沒有買<b>${INS[L.ins].n}</b>，全部都要自己付……<br>到「💼 理財 → 🛡️ 保險」看看吧！`)));}
  if(CROPLOSS[k]){let n=0;S.plots.forEach((p,i)=>{if(p.k&&!p.fake&&Math.random()<.5){S.plots[i]={last:p.k};n++;}});
    if(n){const cst=n*25*S.tier,pay=f.ins.crop?cst:0;if(pay){S.coin+=pay;S.today.inc+=pay;}save();
      queue(()=>grandpa(`${NEWS[k].e} ${CROPLOSS[k]}，有 ${n} 塊田的作物沒了！`+(pay?`<br>幸好有<b>農作物保險</b>，賠了 ${money(pay)}。`:'<br>沒有農作物保險，只能重新種了……')));}}
}
function queue(fn){const t=setInterval(()=>{if(!document.querySelector('.modal,.cine')){clearInterval(t);fn();}},400);}
function popNews(){const L=(F._news||[]);F._news=[];L.forEach(m=>queue(()=>grandpa(m)));}
window.FIN={open,endDay,onNews,worth,kinds,init,popNews};
})();
