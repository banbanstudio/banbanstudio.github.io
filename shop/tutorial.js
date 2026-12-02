// 喵喵鎮小店長｜2026-12-02 修正（試玩回饋）
// ① 櫃台被沒人點的菜塞滿會卡住：客人優先點櫃台上的菜＋「特價出清」按鈕
// ② 新手漸進式教學：跟著亮起來的地方一步一步做（賺錢 → 帳本 → 建設升級 → 任務闖關 → 理財與破產）
(function () {
  const $t = s => document.querySelector(s);
  const busy = () => !!document.querySelector('.modal,.cine,.start');
  const shelfFull = () => S.shelf.length >= T().shelf;
  const wanted = () => new Set(Q.map(c => c.want));

  // ---------------------------------------------------------------- ① 櫃台卡住
  // 櫃台滿了的時候，新來的客人優先點櫃台上已經有的菜（前 7 天一定會，之後 6 成機率）
  const origSpawn = window.spawnCust;
  window.spawnCust = function () {
    const n = Q.length; origSpawn();
    if (Q.length <= n) return;
    const c = Q[Q.length - 1]; if (S.shelf.includes(c.want) || !S.shelf.length) return;
    const teach = typeof S.tut === 'number' && S.tut >= 5 && S.tut <= 9; // 教學時，客人一定點櫃台上的菜
    if (!teach && !shelfFull()) return;
    if (!teach && S.day > 7 && Math.random() > .6) return;
    const w = wanted(); const free = S.shelf.filter(d => !w.has(d));
    const pick = (free.length ? free : S.shelf)[Math.floor(Math.random() * (free.length ? free.length : S.shelf.length))];
    if (pick) c.want = pick;
  };
  const origShelf = window.toShelf;
  window.toShelf = function (i, el) {
    if (shelfFull() && el) { A.sfx('bad'); toast('櫃台滿了！按下面的「🏷️ 特價出清」清出位子，或等客人來買'); return false; }
    return origShelf(i, el);
  };
  // 有沒人要的菜佔住櫃台超過 4 秒，就出現「特價出清」按鈕
  const css = document.createElement('style');
  css.textContent = `#clearBtn{position:absolute;left:50%;bottom:132px;transform:translateX(-50%);z-index:26;background:#ef6351;color:#fff;border-radius:16px;padding:8px 14px;font-weight:900;font-size:15px;box-shadow:0 4px 0 #b8392c;white-space:nowrap;animation:bob 1s ease-in-out infinite}
  .main.open #clearBtn{opacity:0;pointer-events:none}
  #tutRing{position:fixed;z-index:90;border:4px solid #ffc93c;border-radius:16px;box-shadow:0 0 0 9999px rgba(40,28,20,.38),0 0 18px #ffc93c;pointer-events:none;transition:all .25s;animation:tutp 1.1s ease-in-out infinite}
  @keyframes tutp{50%{border-color:#fff;box-shadow:0 0 0 9999px rgba(40,28,20,.38),0 0 30px #ffc93c}}
  #tutBub{position:fixed;z-index:95;left:50%;transform:translateX(-50%);width:min(92vw,440px);background:#fff8ec;border:3px solid #ffc93c;border-radius:18px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:10px;align-items:flex-start;font-weight:700;font-size:16px;line-height:1.55;color:#4a3a30}
  #tutBub img{width:56px;flex:0 0 56px}
  #tutBub .st{font-size:12px;color:#a07b4a;font-weight:900}
  #tutBub .row{justify-content:flex-end;margin-top:6px}
  #tutBub .skip{font-size:13px;color:#a07b4a;text-decoration:underline;margin-right:auto;align-self:center}
  .tutHide{display:none!important}
  #tutBub[hidden],#tutRing[hidden]{display:none!important}`; /* 2026-12-02：#tutBub 的 display:flex 會蓋掉 hidden，教學結束後空白框還留在畫面上方 */
  document.head.appendChild(css);
  const cb = document.createElement('button'); cb.id = 'clearBtn'; cb.hidden = true; $t('.main').appendChild(cb);
  let deadSince = 0, deadDish = null;
  cb.onclick = () => {
    if (!deadDish) return; const i = S.shelf.indexOf(deadDish); if (i < 0) return;
    const got = Math.max(1, Math.round((S.price[deadDish] || DI[deadDish].b) * .5));
    S.shelf.splice(i, 1); earn(got); A.sfx('coin');
    toast(`${DI[deadDish].e}${DI[deadDish].n} 半價賣給路人，收回 $${got}。菜做太多、沒人點，就只能少賺一點清掉。`);
    if (!S.tipClear) { S.tipClear = 1; setTimeout(() => grandpa('💡 這叫做<b>出清庫存</b>。<br>先看客人點什麼再做，比較不會浪費；做太多賣不掉，就只能便宜賣、少賺錢。'), 400); }
    deadSince = 0; deadDish = null; cb.hidden = true; save(); render();
  };
  setInterval(() => {
    if (busy()) return;
    const w = wanted(); const dead = shelfFull() ? S.shelf.find(d => !w.has(d)) : null;
    if (!dead) { deadSince = 0; deadDish = null; cb.hidden = true; return; }
    if (!deadSince) deadSince = Date.now();
    if (Date.now() - deadSince > 4000) {
      deadDish = dead; const got = Math.max(1, Math.round((S.price[dead] || DI[dead].b) * .5));
      const txt = `🏷️ 櫃台滿了！${DI[dead].e} 沒人點，特價出清（+$${got}）`; if (cb.dataset.txt !== txt) { cb.dataset.txt = txt; cb.innerHTML = txt; } cb.hidden = false;
    }
  }, 500);

  // ---------------------------------------------------------------- ② 新手教學
  const panelOpen = () => $t('.main').classList.contains('open');
  const tabIs = k => { try { return TAB === k && panelOpen(); } catch (e) { return false; } };
  const firstText = (sel, txt) => [...document.querySelectorAll(sel)].find(e => e.textContent.includes(txt));
  let base = {}; const hit = {};
  ['bLedger', 'bUp', 'bQuest'].forEach(k => { const e = $t('#' + k); if (e) e.addEventListener('click', () => { hit[k] = 1; }, true); });
  const openTab = k => { const b = $t(`#dock button[data-t="${k}"]`); if (b && !tabIs(k)) b.click(); };
  const closePanel = () => { const c = $t('.pclose'); if (c && panelOpen()) c.click(); };
  const STEPS = [
    { m: '斑斑，阿嬤把路邊攤交給你了！<br>開店的祕訣只有一句：<b>賣出去的錢，要比花掉的錢多</b>。<br>阿嬤一步一步教你，跟著<b>亮起來的地方</b>做就好！', btn: '開始！' },
    { m: '第一步：先種菜。<br>點下面的 <b>🌱 田地</b>。', sel: '#dock button[data-t="farm"]', done: () => tabIs('farm') },
    { m: '點一塊<b>「＋ 種植」</b>，選一種種子種下去。<br>💡 買種子要花錢，這叫做<b>成本</b>。', sel: () => firstText('#body .plot', '種植'), done: () => S.plots.some(p => p.k) },
    { m: '種子正在長大，等進度條跑完，再點一下<b>收成</b>！', sel: () => $t('#body .plot.ready') || $t('#body .plot .bar'), done: () => S.stat.harv > base.harv, enter: () => { base.harv = S.stat.harv; } },
    { m: '有材料了！點 <b>🍳 廚房</b>，用材料做料理。', sel: '#dock button[data-t="kitchen"],#tabs .tab[data-t="kitchen"]', done: () => tabIs('kitchen') },
    { m: '選一道材料夠的菜，按<b>「開煮」</b>。', sel: '#body .cook:not([disabled])', done: () => S.stoves.some(x => x.d) || S.shelf.length > 0 },
    { m: '菜煮好會變綠色，點一下<b>放上櫃台</b>。<br>💡 櫃台位子有限，<b>先做客人點的菜</b>，才不會塞滿。', sel: '#body .stove[data-s]', done: () => S.shelf.length > 0 || S.stat.sell > base.sell, enter: () => { base.sell = S.stat.sell; } },
    { m: '看客人頭上的泡泡，那是他想吃的菜。<br>泡泡變綠色的客人，<b>點他</b>就能賣出！', sel: '#queue .cust.can', done: () => S.stat.sell > base.sell, enter: () => { base.sell = S.stat.sell; closePanel(); } },
    { m: '賣出去了！🎉<br>💡 <b>賣價 − 材料成本 = 賺到的錢（利潤）</b>。', btn: '好！' },
    { m: '客人下面那條是<b>耐心</b>：綠色很有耐心，變黃、變紅就快生氣了。<br>等太久客人會走掉、<b>人氣下降</b>；很快就賣給他，還會給<b>小費</b>！', sel: '#queue .cust', btn: '知道了' },
    { m: '這是 <b>⭐ 人氣</b>。賣得越多、越快，人氣越高，<b>客人就來得越快</b>。<br>讓客人等太久，人氣會扣分喔。', sel: () => { const r = $t('#rep'); return r && r.closest('.pill'); }, btn: '知道了' },
    { m: '你可以自己決定<b>售價</b>！按 <b>＋ －</b> 調價錢，綠色的字是<b>每份賺多少</b>。<br>💡 太便宜賺很少；太貴客人會嫌貴不買。試試看調一下！', sel: '#body .price', done: () => JSON.stringify(S.price) !== base.price, btn: '先不改', enter: () => { openTab('kitchen'); base.price = JSON.stringify(S.price); } },
    { m: '材料不夠的時候，可以到 <b>🛒 市場</b>買。點市場看看。', sel: '#dock button[data-t="market"],#tabs .tab[data-t="market"]', done: () => tabIs('market') },
    { m: '按<b>「買1」</b>買一份材料試試。<br>💡 市場買很方便，但<b>比自己種貴</b>；材料成本越高，每份菜賺得越少。', sel: '#body .buy:not([disabled])', done: () => (S.today.mkt || 0) > base.mkt, btn: '先不買', enter: () => { base.mkt = S.today.mkt || 0; } },
    { m: '上面這條是<b>今天的時間</b>，跑完就收店，阿嬤會幫你<b>結算帳本</b>。<br>收店時員工要領薪水、借的錢要付利息，所以要留一點現金喔。', sel: '.daybar', btn: '知道了', enter: closePanel },
    { k: 'ledger', enter: () => { delete hit.bLedger; }, m: '按上面的 <b>📒 帳本</b>，看看今天收入多少、花掉多少。<br><b>收入 − 支出 = 今天賺的錢</b>。', sel: '#bLedger', done: () => !!hit.bLedger, show: ['bLedger'] },
    { enter: () => { delete hit.bUp; }, m: '存到錢就能<b>建設</b>：按 <b>🏗️ 升級</b>，看看把路邊攤變成小店要多少錢。<br>店越大，田地、爐子、櫃台和客人都會變多，還會開放牧場和員工！', sel: '#bUp', done: () => !!hit.bUp, show: ['bUp'] },
    { enter: () => { delete hit.bQuest; }, m: '<b>📋 任務</b>是一關一關的挑戰，完成就有獎勵。<br><b>🏆 排行</b>可以看你和狐狸速食、孔雀餐廳、老牛麵館誰比較厲害，還有 4 種結局可以收集！', sel: '#bQuest', done: () => !!hit.bQuest, show: ['bQuest', 'bRank'] },
    { m: '最後兩件重要的事：<br>💼 <b>理財</b>：多的錢可以存銀行賺利息，也可以借錢，但借錢要付利息。<br>⚠️ <b>破產</b>：如果現金<b>連續 3 天是負的</b>，就會上破產法庭，店可能會倒閉！<br>📚 <b>書櫃</b>裡有《喵喵鎮理財冒險》每一輯的故事。<br>之後遇到新東西，阿嬤會再出來教你。加油，小店長！', btn: '開始經營！', show: ['bBank', 'bNews', 'bBook', 'bShelf'], sel: '#bShelf' },
  ];
  const LEDGER = STEPS.findIndex(s => s.k === 'ledger');
  // 之後遇到新東西才跳出來的「小教學」（每種只教一次）
  const WX = { rain: '🌧️ 下雨天：客人會比較多，<b>熱的料理</b>特別好賣！', hot: '☀️ 大熱天：<b>冰的料理</b>特別好賣，客人點冰品的機會是平常的 3 倍！', cold: '❄️ 好冷：<b>熱的料理</b>特別好賣！' };
  const TIPS = [
    { k: 'ranch', n: '牧場和員工', when: () => S.tier >= 2, steps: [
      { m: '🎉 升級成小店了！<b>🐮 牧場</b>開放了，點牧場看看。', sel: '#dock button[data-t="ranch"]', done: () => tabIs('ranch'), btn: '等一下再看' },
      { m: '點<b>「＋ 買動物」</b>。動物要先<b>餵飼料</b>，過一陣子會生蛋、牛奶。<br>💡 買動物要先花一筆錢，但之後自己生產比市場買便宜，這叫<b>長期投資</b>。', sel: () => firstText('#body .pen', '買動物') || $t('#body .pen'), btn: '知道了', enter: () => openTab('ranch') },
      { m: '<b>👥 員工</b>也開放了！員工會自動種田、煮菜、賣菜。<br>💡 但<b>每天收店要付薪水</b>。請人之前先想想：他幫你多賺的錢，有沒有比薪水多？', sel: '#dock button[data-t="staff"]', btn: '知道了', enter: closePanel } ] },
    { k: 'fox', n: '小心詐騙', when: () => !!$t('.fox'), steps: [
      { m: '🦊 狐大仙來了！他常推銷「超便宜」「保證賺大錢」的東西。<br>點他聽聽看他說什麼。💡 <b>太好康的事，通常是騙局</b>，要想清楚再決定！', sel: '.fox', btn: '知道了' } ] },
    { k: 'wx', n: '天氣', when: () => !!WX[S.wx], steps: [
      { m: () => `${WX[S.wx]}<br>💡 天氣會改變客人想吃什麼，<b>看天氣決定先做哪道菜</b>，比較好賣。`, sel: '#wx', btn: '知道了' } ] },
    { k: 'news', n: '新聞', when: () => !!S.ev, steps: [
      { m: '📰 今天有新聞！新聞會影響生意，例如某道菜突然流行、材料變貴。<br>💡 點 <b>📰 新聞</b>看看，跟著新聞調整要做的菜。', sel: '#bNews', btn: '知道了' } ] },
    { k: 'bank', n: '理財', when: () => S.tier >= 2 && S.coin >= 400, steps: [
      { m: '你存了不少錢了！💰<br>按 <b>💼 理財</b>可以把錢存銀行賺<b>利息</b>。<br>💡 但記得<b>留一點現金</b>：收店要付薪水，買材料也要錢。', sel: '#bBank', btn: '知道了' } ] },
    { k: 'tables', n: '內用', when: () => S.tier >= 3, steps: [
      { m: '🍽️ 升級成餐廳，有桌子了！客人可以<b>內用</b>：付的錢是外帶的 <b>1.25 倍</b>，但要等他吃完才收到錢。<br>💡 桌子坐滿的時候，客人就會改外帶。', btn: '知道了' } ] },
  ];
  const HIDE = ['bLedger', 'bUp', 'bQuest', 'bRank', 'bBank', 'bNews', 'bBook', 'bShelf'];
  const ring = document.createElement('div'); ring.id = 'tutRing'; ring.hidden = true; document.body.appendChild(ring);
  const bub = document.createElement('div'); bub.id = 'tutBub'; bub.hidden = true; document.body.appendChild(bub);
  const active = () => typeof S.tut === 'number' && S.tut < STEPS.length;
  let tip = null; // {k, i}
  const cur = () => active() ? { seq: STEPS, i: S.tut, main: true } : tip ? { seq: TIPS.find(t => t.k === tip.k).steps, i: tip.i, main: false, name: TIPS.find(t => t.k === tip.k).n } : null;
  function shown() { const out = new Set(); for (let i = 0; i <= Math.min(S.tut, STEPS.length - 1); i++)(STEPS[i].show || []).forEach(k => out.add(k)); return out; }
  function applyHide() { const s = active() ? shown() : null; HIDE.forEach(k => { const e = $t('#' + k); if (e) e.classList.toggle('tutHide', !!s && !s.has(k)); }); ['hint', 'hintF'].forEach(k => { const e = $t('#' + k); if (e) e.classList.toggle('tutHide', !!s); }); }
  function finish() { S.tut = 'done'; save(); ring.hidden = bub.hidden = true; applyHide(); drawn = ''; }
  function endTip() { if (tip) { S.tipsDone = S.tipsDone || {}; S.tipsDone[tip.k] = S.day; tip = null; save(); } ring.hidden = bub.hidden = true; drawn = ''; }
  let drawn = '';
  function drawBub(c) {
    const st = c.seq[c.i]; drawn = (c.main ? 'm' : tip.k) + c.i;
    const label = c.main ? `新手教學 ${c.i + 1}/${c.seq.length}` : `小教學：${c.name}${c.seq.length > 1 ? ` ${c.i + 1}/${c.seq.length}` : ''}`;
    const msg = typeof st.m === 'function' ? st.m() : st.m;
    bub.innerHTML = `<img src="img/zhaocai.webp" alt=""><div style="flex:1"><div class="st">${label}</div>${msg}<div class="row"><button class="skip" id="tutSkip">${c.main ? '跳過教學' : '不用教了'}</button>${st.btn ? `<button class="btn" id="tutOk">${st.btn}</button>` : ''}</div></div>`;
    bub.querySelector('#tutSkip').onclick = c.main ? finish : endTip;
    const ok = bub.querySelector('#tutOk'); if (ok) ok.onclick = () => next();
    if (st.enter) st.enter();
  }
  function next() {
    const c = cur(); if (!c) return;
    if (c.main) { S.tut++; save(); if (!active()) return finish(); }
    else { tip.i++; if (tip.i >= c.seq.length) return endTip(); }
    drawn = ''; applyHide(); tick();
  }
  function tick() {
    applyHide();
    if (!active() && !tip && S.tut === 'done' && !busy()) { const t = TIPS.find(t => !(S.tipsDone && S.tipsDone[t.k]) && t.when()); if (t) tip = { k: t.k, i: 0 }; }
    const c = cur();
    if (!c) { ring.hidden = bub.hidden = true; return; }
    const st = c.seq[c.i];
    if (drawn !== (c.main ? 'm' : tip.k) + c.i) drawBub(c);
    // 教學還沒教到帳本之前，先不要讓一天結束
    if (c.main && S.tut < LEDGER && typeof S.dayT === 'number' && S.dayT > DAY_LEN - 8) S.dayT = DAY_LEN - 8;
    if (st.done && st.done()) { next(); return; }
    const hide = !!document.querySelector('.cine,.start') || (!!document.querySelector('.modal') && !st.btn);
    bub.hidden = hide;
    const el = !hide && st.sel ? (typeof st.sel === 'function' ? st.sel() : $t(st.sel)) : null;
    if (el && el.offsetParent !== null) {
      const r = el.getBoundingClientRect(), p = 6;
      Object.assign(ring.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + p * 2 + 'px', height: r.height + p * 2 + 'px' }); ring.hidden = false;
      const below = r.top < window.innerHeight * .45;
      bub.style.top = below ? Math.min(window.innerHeight - 200, r.bottom + 16) + 'px' : ''; bub.style.bottom = below ? '' : Math.min(window.innerHeight - 160, window.innerHeight - r.top + 16) + 'px';
    } else {
      ring.hidden = true; bub.style.top = ''; bub.style.bottom = '96px';
    }
  }
  // 新玩家：取代原本一大段的說明視窗，改成一步一步的教學
  document.addEventListener('click', e => {
    if (!e.target.closest('#go')) return;
    if (!S.seen && S.tut === undefined) { S.seen = true; S.tut = 0; save(); }
  }, true);
  if (S.tut === undefined && S.seen) S.tut = 'done'; // 舊玩家不打擾
  // 舊玩家已經會的東西，小教學不再重教（已經升級過、已經遇過的）
  if (S.seen && !S.tipsDone && S.day > 3) { S.tipsDone = {}; TIPS.forEach(t => { try { if (t.when()) S.tipsDone[t.k] = S.day; } catch (e) {} }); }
  applyHide();
  setInterval(tick, 300);
  // 設定裡可以重看教學
  const set = $t('#bSet'); if (set) set.addEventListener('click', () => setTimeout(() => {
    const box = document.querySelector('.modal .box'); if (!box || box.querySelector('#tutAgain')) return;
    const b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'tutAgain'; b.textContent = '📘 重看新手教學'; b.style.marginTop = '10px';
    b.onclick = () => { document.querySelector('.modal').remove(); S.tut = 0; S.tipsDone = {}; tip = null; base = {}; save(); applyHide(); };
    box.appendChild(b);
  }, 60));

  // ---------------------------------------------------------------- ③ 破產前的預警（倒閉邏輯在 endgame.js：現金連續 3 天是負的就上破產法庭）
  const origEnd = window.endDay;
  window.endDay = function () {
    origEnd();
    const d = S.broke && S.broke.days;
    if (d === 1 || d === 2) {
      const left = 3 - d;
      const warn = () => { if (busy()) return setTimeout(warn, 800); grandpa(`⚠️ 現金是負的（${S.coin < 0 ? '−$' + Math.abs(Math.round(S.coin)) : ''}）！<br>再 <b>${left} 天</b>還是負的，就要上<b>破產法庭</b>了。<br>💡 快救店：多賣菜、先別擴店和請人、把<b>沒人點的菜特價出清</b>，或到 💼 理財把存款領出來。`); };
      setTimeout(warn, 1500);
    }
  };

  // ---------------------------------------------------------------- ④ 首頁（開店畫面）也能關音樂（勝元 2026-12-02）
  const stp = document.querySelector('.start');
  if (stp && !stp.querySelector('#stMus')) {
    const m = document.createElement('button'); m.id = 'stMus'; m.type = 'button'; m.className = 'btn ghost';
    m.style.cssText = 'position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;font-size:16px;padding:7px 14px;z-index:2';
    const paint = () => { m.textContent = S.music ? '🔊 音樂開' : '🔇 音樂關'; m.setAttribute('aria-label', S.music ? '關掉背景音樂' : '打開背景音樂'); };
    m.onclick = e => { e.stopPropagation(); const b = $t('#bMute'); if (b) b.click(); else { S.music = !S.music; BGM.refresh(); save(); } paint(); };
    m.addEventListener('pointerdown', e => e.stopPropagation());
    paint(); stp.appendChild(m);
  }
})();
