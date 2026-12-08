// 喵喵鎮小店長｜競爭對手、倒閉、結局（2026-11-19）
// 掛在 endDay 後面：每天收店後更新對手、檢查有沒有快倒閉、有沒有達成結局。
(function () {
  const $m = s => document.querySelector(s);
  const money = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString();
  const W = () => (window.FIN ? FIN.worth() : S.coin);
  const PEND = []; const later = fn => PEND.push(fn);
  const flush = () => { if (PEND.length && !document.querySelector('.modal,.cine,.start')) PEND.shift()(); };

  // ---------------------------------------------------------------- 競爭對手
  const RIV = [
    { k: 'fox', img: 'img/npc/fox.webp', n: '狐狸速食', e: '🦊', boss: '狐大仙', style: '便宜大碗、常常削價競爭', g: .13, vol: .10, crash: .035, w0: 260 },
    { k: 'peacock', img: 'img/npc/peacock.webp', n: '孔雀餐廳', e: '🦚', boss: '孔雀姐姐', style: '走高檔路線、很會打廣告', g: .085, vol: .05, crash: .004, w0: 520 },
    { k: 'ox', img: 'img/npc/ox.webp', n: '老牛麵館', e: '🐮', boss: '牛爺爺', style: '開了三十年的老店，穩紮穩打', g: .065, vol: .02, crash: 0, w0: 900 },
  ];
  function rivals() {
    if (!S.rivals) S.rivals = RIV.map(r => ({ k: r.k, w: r.w0, alive: true, peak: r.w0, hist: [] }));
    return S.rivals;
  }
  const info = k => RIV.find(r => r.k === k);
  let today = { tol: 0, spawn: 1, msg: '' };
  // 一般玩家的總資產成長曲線（用自動試玩機器人跑出來的中位數，2026-11-19）
  // 2026-11-28：總資產目標拉到 1 億後，用新的機器人結果重算（約認真玩家的 6 成）
  const BASE = [[1, 150], [5, 400], [10, 3500], [15, 9000], [20, 12000], [30, 80000], [40, 180000], [50, 290000], [60, 420000], [80, 900000], [100, 2000000], [120, 4500000], [140, 5500000], [160, 11000000], [180, 19000000], [200, 30000000], [220, 46000000], [240, 64000000], [260, 82000000], [400, 250000000]];
  const base = d => { for (let i = 1; i < BASE.length; i++) { const [d1, w1] = BASE[i], [d0, w0] = BASE[i - 1]; if (d <= d1) return Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * (d - d0) / (d1 - d0)); } return BASE[BASE.length - 1][1]; };
  // 各家的實力（相對一般玩家）：狐狸前期衝很快、後勁不足；孔雀越來越強；老牛穩穩的
  const STR = { fox: d => d < 25 ? 1.5 : Math.max(.7, 1.5 - (d - 25) * .02), peacock: d => Math.min(1.25, .55 + d * .006), ox: () => .95 };
  const HAZ = { fox: d => d > 18 ? .03 : 0, peacock: d => d > 60 ? .004 : 0, ox: () => 0 };
  function stepRivals() {
    const out = [];
    today = { tol: 0, spawn: 1, msg: '' };
    rivals().forEach(r => {
      if (!r.alive) return;
      const R0 = info(r.k);
      /* 2026-11-28 修正：隨機波動原本存在 r.n，跟店名欄位撞名，排行榜名字變成小數 */if (typeof r.n === 'number') { r.nz = r.n; delete r.n; }
      r.nz = Math.max(-.25, Math.min(.25, (r.nz || 0) + (Math.random() * 2 - 1) * R0.vol));
      r.w = Math.max(50, Math.round(base(S.day) * STR[r.k](S.day) * (1 + r.nz)));
      r.peak = Math.max(r.peak, r.w); r.hist.push(r.w); r.hist = r.hist.slice(-14);
      if (Math.random() < HAZ[r.k](S.day)) {
        r.alive = false; r.deadDay = S.day;
        out.push(`${R0.e} <b>${R0.n}倒閉了！</b><br>${r.k === 'fox' ? '一直削價競爭，賣越多賠越多，最後撐不下去。<b>便宜不等於會賺錢</b>：售價要高過成本，生意才做得久。' : '擴張得太快、借了太多錢，一遇到景氣不好就周轉不過來。'}<br>他們的客人有一部分跑到你的店了！`);
        S.rivalBonus = (S.rivalBonus || 0) + 1;
      }
    });
    // 今天對手的動作（最多一件）
    const live = rivals().filter(r => r.alive);
    if (live.length && S.day > 2 && Math.random() < .35) {
      const r = live[Math.floor(Math.random() * live.length)], R0 = info(r.k);
      if (r.k === 'fox') { today.tol = -.1; today.msg = `🦊 狐狸速食今天全面打 7 折！客人覺得你的菜有點貴，<b>太貴的菜比較容易被嫌</b>。`; }
      else if (r.k === 'peacock') { today.spawn = 1.18; today.msg = `🦚 孔雀餐廳今天請網紅來直播，很多客人跑去排隊，<b>你的客人會比較少</b>。`; }
      else { today.spawn = 1.1; today.msg = `🐮 老牛麵館推出「三十週年紀念麵」，老客人都去捧場了，<b>今天客人少一點</b>。`; }
      out.push(today.msg + '<br><small>不用跟著削價：把菜做好、讓客人不用等，人氣會幫你把客人帶回來。</small>');
    }
    return out;
  }
  window.RIVAL = {
    flush,
    tol: () => today.tol,
    spawn: () => today.spawn * Math.pow(.95, S.rivalBonus || 0),
    list: () => rivals(),
    rank() { const all = [{ k: 'me', w: W() }, ...rivals().filter(r => r.alive).map(r => ({ k: r.k, w: r.w }))]; all.sort((a, b) => b.w - a.w); return all.findIndex(x => x.k === 'me') + 1; },
  };

  function board() {
    const me = { k: 'me', img: 'img/banban.webp', n: (typeof T === 'function' ? T().sign : '我的店'), e: '🐱', w: W(), alive: true };
    const all = [me, ...rivals().map(r => ({ ...r, ...info(r.k) }))].sort((a, b) => (b.alive - a.alive) || (b.w - a.w));
    const done = S.ends || {};
    modal(`<span class="x">✕</span><h2>🏆 喵喵鎮商業排行榜．第 ${S.day} 天</h2>
      <table class="ledger">${all.map((x, i) => `<tr style="${x.k === 'me' ? 'background:#fff3c4;font-weight:900' : ''}${x.alive ? '' : ';opacity:.5'}"><td style="display:flex;align-items:center;gap:8px"><span>${x.alive ? i + 1 : '—'}</span>${x.img ? `<img src="${x.img}" style="height:46px;width:40px;object-fit:contain">` : `<span style="font-size:30px">${x.e}</span>`}<span>${x.n}${x.k === 'me' ? '（你）' : ''}<br><small style="font-weight:400;color:#8a7a6a">${x.k === 'me' ? '總資產＝現金＋存款＋投資＋房子−負債' : x.alive ? x.style : `第 ${x.deadDay} 天倒閉`}</small></span></td><td>${x.alive ? money(x.w) : '倒閉'}</td></tr>`).join('')}</table>
      <div class="sec" style="margin-top:10px">🏅 結局收集 ${Object.keys(done).length}/${ENDS.length}</div>
      <div style="display:grid;grid-template-columns:1fr;gap:6px">${ENDS.map(e => `<div class="pill" style="justify-content:flex-start;flex-wrap:wrap;font-size:14px;${done[e.k] ? '' : 'opacity:.55'}">${done[e.k] ? e.e : '🔒'} <b>${e.n}</b><br><small>${done[e.k] ? '第 ' + done[e.k] + ' 天達成' : e.how}</small></div>`).join('')}</div>`);
  }
  const b = $m('#bRank'); if (b) b.onclick = board;

  // ---------------------------------------------------------------- 結局
  const ENDS = [
    { k: 'rich', e: '🏆', n: '喵喵鎮首富', how: '總資產超過所有對手，而且達到 $5,000,000', ok: () => W() >= 5000000 && RIVAL.rank() === 1,
      t: '你成為喵喵鎮首富了！', d: '從路邊攤開始，一步一步存錢、投資、擴店，現在你的總資產是全鎮第一。', lesson: '致富的祕訣不是一夕暴富，而是「<b>收入大於支出</b>，再把多的錢拿去讓錢變多」。' },
    { k: 'world', e: '🌏', n: '世界第一', how: '升到「控股公司」、總資產破 1 億，並且排行榜第一', ok: () => S.tier >= 10 && W() >= 100000000 && RIVAL.rank() === 1,
      t: '斑斑控股——世界第一！', d: '你的公司上市、開到海外、收購子公司，成為全世界最大的餐飲集團。', lesson: '大企業靠的是<b>分工、分散風險、長期經營</b>：好的員工、好的制度、不同國家的市場。' },
    { k: 'star', e: '💝', n: '人氣王', how: '人氣達到 10000', ok: () => S.rep >= 10000,
      t: '全鎮最受歡迎的店！', d: '客人都說：「去斑斑的店，吃得開心又不用等！」', lesson: '<b>信用和口碑</b>是最有價值的資產，花錢也買不到，要靠每一天把事情做好。' },
    { k: 'free', e: '🏝️', n: '財務自由', how: '開到「餐廳」以上，連續 3 天「被動收入」（利息、股利、房租、海外分店、子公司）大於每天的開銷（含房租水電、薪水、勞健保）', ok: () => (S.freeDays || 0) >= 3 && S.tier >= 3 && !!(window.UNLOCK && UNLOCK.unlocked()),
      t: '你達成財務自由了！', d: '就算今天不開店，錢也會自己幫你賺錢，足夠付所有開銷。', lesson: '<b>財務自由</b>＝被動收入 ≥ 生活開銷。秘訣是：越早開始存錢投資，<b>複利</b>的力量就越大。' },
  ];
  function cert(e) {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 850; const g = c.getContext('2d');
    const F = (w, s) => `${w} ${s}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`;
    g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 1200, 850); g.strokeStyle = '#c99a2e'; g.lineWidth = 14; g.strokeRect(30, 30, 1140, 790); g.lineWidth = 3; g.strokeRect(52, 52, 1096, 746);
    g.textAlign = 'center'; g.fillStyle = '#2b2b2b'; g.font = F(900, 70); g.fillText('喵喵鎮經營證書', 600, 170);
    g.font = '150px serif'; g.fillText(e.e, 600, 350);
    g.font = F(900, 64); g.fillStyle = '#d23c2e'; g.fillText(e.n, 600, 450);
    g.font = F(500, 32); g.fillStyle = '#4a3a30'; g.fillText(`${T().sign}．第 ${S.day} 天達成`, 600, 520);
    g.fillText(`總資產 ${money(W())}　人氣 ${S.rep}　賣出 ${S.stat.sell.toLocaleString()} 份料理`, 600, 575);
    g.font = F(500, 26); g.fillStyle = '#8a7a6a'; g.fillText(new Date().toLocaleDateString('zh-TW') + '　喵喵鎮商會 頒發', 600, 740);
    return c.toDataURL('image/png');
  }
  function showEnd(e) {
    S.ends = S.ends || {}; S.ends[e.k] = S.day; save();
    try { BGM.themeAt = Date.now() + 12500; BGM.jingle('jingle_ending', 13000); } catch (x) { try { A.sfx('fanfare'); } catch (y) {} }
    const url = cert(e);
    const c = document.createElement('div'); c.className = 'cine ending';
    c.innerHTML = `<div style="position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:10px;max-height:96vh;overflow:auto;padding:10px"><h1 style="font-size:clamp(26px,5vw,44px);margin:0;position:static">${e.e} ${e.t}</h1><img src="${url}" style="max-width:min(520px,86vw);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.3)">
      <div class="speech" style="max-width:560px;flex:none">${e.d}<br>💡 ${e.lesson}</div>
      <div class="row" style="gap:10px;flex-wrap:wrap;justify-content:center"><a class="btn" download="喵喵鎮證書_${e.n}.png" href="${url}" style="text-decoration:none">💾 存證書</a>
      <button class="btn red" id="goOn">繼續經營</button><button class="btn" id="again">挑戰其他結局（重新開店）</button></div></div>`;
    for (let i = 0; i < 40; i++) { const f = document.createElement('span'); f.className = 'conf'; f.textContent = ['🎉', '✨', '🪙', '⭐', '🎊', '💖'][i % 6]; f.style.left = Math.random() * 100 + '%'; f.style.animationDelay = Math.random() * 1.5 + 's'; c.appendChild(f); }
    document.body.appendChild(c);
    c.querySelector('#goOn').onclick = () => { c.remove(); render(); };
    c.querySelector('#again').onclick = () => restart();
  }

  // ---------------------------------------------------------------- 倒閉
  function restart() {
    const keep = { book: S.book, ends: S.ends, seen: true, runs: (S.runs || 0) + 1 };
    S = fresh(); Object.assign(S, keep); save(); location.reload();
  }
  function cause() {
    const h = S.hist || [], sum = k => h.reduce((a, x) => a + (x[k] || 0), 0);
    const c = [['loan', S.bank.loan, '借太多錢，利息越滾越大', '借錢要先算好還不還得起，<b>利息會一直加到欠款裡</b>。'],
      ['sal', sum('sal'), '員工薪水太高、賺的錢付不起', '請人之前先算算：員工幫你多賺的錢，要比薪水多。'],
      ['inv', sum('inv'), '一下子花太多錢擴店、買東西', '投資要量力而為，<b>要留一筆緊急預備金</b>。'],
      ['loss', sum('loss'), '意外和危機損失太大', '買<b>保險</b>、留<b>預備金</b>，意外來了才不會一次被打倒。'],
      ['mkt', sum('mkt') + sum('seed'), '材料成本太高', '自己種、自己養，成本比較低；售價也要高過成本。']];
    const top = c.sort((a, b) => b[1] - a[1])[0];
    return top[1] > 0 ? top : ['inc', 0, '收入一直比支出少', '每天記帳，看看錢花到哪裡；<b>收入要大於支出</b>，店才開得下去。'];
  }
  function court() {
    try { BGM.jingle('jingle_bankrupt', 7000); } catch (x) {}
    const debt = -Math.min(0, S.coin), worth = W();
    const animals = (S.pens || []).filter(p => p.a).reduce((a, p) => a + Math.round(ANI[p.a].buy * .5), 0);
    const decos = DECOS.filter(d => S.deco[d.k]).reduce((a, d) => a + Math.round(d.c * .3), 0);
    const brs = (S.branches || 0) * 2500, dep = S.fin ? (S.fin.cur || 0) : 0;
    const sell = animals + decos + brs + dep;
    const canNeg = !S.broke.neg && S.bank.loan + debt <= S.tier * 3000;
    const m = modal(`<h2>⚖️ 破產法庭</h2><p style="font-size:16px;line-height:1.7">${S.broke.days>=3?`你的店已經連續 <b>${S.broke.days} 天</b>現金是負的`:'你欠的錢已經比全部家當還多'}，現金缺口 <b style="color:#d23c2e">${money(debt)}</b>${S.bank.loan ? `，銀行貸款還有 <b style="color:#d23c2e">${money(S.bank.loan)}</b>` : ''}。<br>總資產：${money(worth)}。再這樣下去，店就要倒閉了！</p>
      <p style="font-weight:900">你要怎麼救這家店？</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${S.coin > 0 && S.bank.loan > 0 ? `<button class="btn" data-o="repay" style="text-align:left">💳 先用手上的現金 ${money(S.coin)} 還銀行貸款</button>` : ''}
        ${sell > 0 ? '' : '<!--'}<button class="btn" data-o="sell" style="text-align:left">🅰️ 變賣資產：動物、裝潢、分店、存款，可以換回約 ${money(sell)}</button>${sell > 0 ? '' : '-->'}
        ${canNeg ? '' : '<!--'}<button class="btn ghost" data-o="neg" style="text-align:left">🅱️ 跟銀行協商：把欠的錢變成貸款（只能用一次，每天還是要付 5% 利息）</button>${canNeg ? '' : '-->'}
        <button class="btn ghost" data-o="close" style="text-align:left">🅲 宣告倒閉，重新開始</button></div>`);
    m.onclick = null;
    const br = m.querySelector('[data-o="repay"]'); if (br) br.onclick = () => {
      const r = Math.min(S.bank.loan, Math.floor(S.coin)); S.coin -= r; S.bank.loan -= r; S.broke.days = 0; save(); m.remove(); render();
      grandpa(`還了 ${money(r)} 的貸款！${S.bank.loan ? `還欠 ${money(S.bank.loan)}。` : '貸款全部還清了！'}<br>💡 貸款的利息每天都會加到欠款裡（<b>複利</b>），越晚還、要還的越多。有錢的時候先還高利息的債，是最划算的「投資」。`);
    };
    const bs = m.querySelector('[data-o="sell"]'); if (bs) bs.onclick = () => {
      (S.pens || []).forEach((p, i) => { if (p.a) S.pens[i] = {}; }); DECOS.forEach(d => { delete S.deco[d.k]; });
      S.branches = 0; if (S.fin) S.fin.cur = 0; S.coin += sell; S.broke.days = 0; S.broke.sold = (S.broke.sold || 0) + 1; save(); m.remove(); render();
      grandpa(`賣掉了一些東西，換回 ${money(sell)}。${S.coin >= 0 ? '店保住了！' : '可是還是不夠……'}<br>💡 生意不好的時候，<b>先保住現金</b>最重要。手上有現金，才撐得過難關。`);
    };
    const bn = m.querySelector('[data-o="neg"]'); if (bn) bn.onclick = () => {
      S.bank.loan += debt; S.coin = 0; S.broke.neg = 1; S.broke.days = 0; save(); m.remove(); render();
      grandpa('銀行答應讓你把欠款變成貸款。<br>但是利息每天都會加到欠款裡，要趕快多賺錢把錢還掉！<br>💡 這叫「<b>債務協商</b>」：可以爭取時間，但債還是要還。');
    };
    m.querySelector('[data-o="close"]').onclick = () => { m.remove(); closing(); };
  }
  function closing() {
    const [, , why, tip] = cause();
    const m = modal(`<h2>🏚️ 斑斑小店關門了</h2>
      <div style="font-size:64px;text-align:center">😿</div>
      <table class="ledger"><tr><td>經營天數</td><td>${S.day} 天</td></tr><tr><td>最高等級</td><td>${TIERS[S.tier].n}</td></tr><tr><td>最高總資產</td><td>${money(S.stat.peak || 0)}</td></tr><tr><td>總共賣出</td><td>${S.stat.sell.toLocaleString()} 份料理</td></tr>
      <tr class="sum"><td>倒閉主因</td><td>${why}</td></tr></table>
      <div class="grand" style="margin-top:8px"><img src="img/zhaocai.webp" style="height:80px"><div class="speech">失敗沒關係，很多大老闆都倒閉過！<br>💡 ${tip}</div></div>
      <div class="row"><button class="btn red" id="again">重新開店 💪</button></div>`);
    m.onclick = null; m.querySelector('#again').onclick = () => restart();
  }

  // ---------------------------------------------------------------- 每天收店後
  const orig = window.endDay;
  window.endDay = function () {
    orig();
    S.stat.peak = Math.max(S.stat.peak || 0, W());
    // 財務自由：被動收入 ≥ 開銷
    S.freeDays = (S._exp > 0 && S._pas >= S._exp) ? (S.freeDays || 0) + 1 : 0;
    const news = stepRivals();
    // 倒閉檢查
    S.broke = S.broke || { days: 0 };
    S.broke.days = S.coin < 0 ? S.broke.days + 1 : 0;
    const deep = W() < -Math.max(3000, S.tier * 2000);
    if (S.broke.days >= 3 || deep) later(() => { if (S.coin >= 0 && W() >= -Math.max(3000, S.tier * 2000)) return; court(); });
    else {
      news.forEach(n => later(() => grandpa(n)));
      ENDS.forEach(e => { if (!(S.ends && S.ends[e.k]) && e.ok()) later(() => showEnd(e)); });
      /* 2026-12-08：試玩（路邊攤、小店）時被動收入已超過開銷，只提醒、不算財務自由結局 */
      if ((S.freeDays || 0) >= 3 && !(S.ends && S.ends.free) && !S.freeHint && !ENDS.find(x => x.k === 'free').ok()) { S.freeHint = 1; later(() => grandpa('🏝️ 你的「被動收入」已經連續 3 天超過開銷了，很厲害！<br>不過小店的開銷還很小。真正的<b>財務自由</b>，要在店越開越大、開銷越來越多時，被動收入還是夠付才算數。<br>' + (window.UNLOCK && UNLOCK.unlocked() ? '繼續升級到「餐廳」，再挑戰一次吧！' : '試玩版只到小店；<b>買書解鎖</b>升級成「餐廳」之後，就能挑戰財務自由結局！'))); }
    }
    save();
  };
})();
