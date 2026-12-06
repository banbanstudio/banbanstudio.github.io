// 喵喵鎮小店長｜家長帳號與雲端存檔（2026-12-02）
// ・不登入也能玩：進度存在這台裝置。
// ・家長登入（Google 或 email 收信，不用密碼）後：存檔放到 Firebase，換裝置也能接著玩；解鎖跟著帳號走。
// ・試玩（路邊攤、小店）不用登入；點了書末連結後，要家長登入才解鎖全部關卡（mmz_pending → 登入 → S.unlock）。
// ・帳號是家長的，小玩家只有暱稱和頭像。雲端只存：解鎖紀錄、小玩家暱稱、各小玩家的遊戲進度。
// ・沒登入的玩家：按「開店」後由 Firebase 給這台裝置一個匿名編號（不含姓名、email），只記玩到第幾天、等級，用來算「有幾個人試玩」。
// ・Firebase 載不到（沒網路）時遊戲照常，只是不同步。
(function () {
  const CFG = {
    apiKey: 'AIzaSyAWRliVPehFnRTX1kJAHOrNleDN7IgXc54',
    authDomain: 'banban-shop.firebaseapp.com',
    projectId: 'banban-shop',
    storageBucket: 'banban-shop.firebasestorage.app',
    messagingSenderId: '1009889827409',
    appId: '1:1009889827409:web:f4ad96586fba4453863670',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';
  const PUSH_EVERY = 120;            // 有變動時，最多每幾秒上傳一次
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const gc = p => { try { window.gcEvent && gcEvent(p); } catch (e) {} };
  const L0 = +window.__L0 || 0;      // 這次開啟時本機存檔的時間
  let DEV = LS.get('mmz_dev'); if (!DEV) { DEV = 'd' + Math.random().toString(36).slice(2, 10); LS.set('mmz_dev', DEV); }

  let fb = null, auth = null, db = null, user = null, loading = null;
  let anon = null, wantStart = false, dayTrial = 0;   // anon＝沒登入玩家的匿名身分
  let state = 'idle';                // idle 還沒連線｜load 連線中｜out 未登入｜in 已登入｜err 連不上
  let busy = false, lastSync = 0, lastErr = '', note = '', pushedAt = 0, panel = null;

  // ------------------------------------------------------------ 這台裝置記住「已解鎖」（重新開始、換小玩家都不用再點連結）
  function deviceUnlock() {
    try {
      if (S.unlock && S.unlock.by) { if (!LS.get('mmz_unlock')) LS.set('mmz_unlock', JSON.stringify({ by: S.unlock.by, at: S.unlock.at || new Date().toISOString() })); return; }
      const u = JSON.parse(LS.get('mmz_unlock') || 'null');
      if (u && u.by) { S.unlock = { by: u.by, at: u.at, day: S.day }; save(); }
    } catch (e) {}
  }
  deviceUnlock();
  setTimeout(() => { try { unlockMsg(); } catch (e) {} }, 1500);

  // ------------------------------------------------------------ 小工具
  const pending = () => { try { const p = JSON.parse(LS.get('mmz_pending') || 'null'); return p && typeof p.by === 'string' && /^v\d+$/.test(p.by) ? p : null; } catch (e) { return null; } };
  function unlockMsg() {               // 解鎖成功的畫面（可能隔一次重新整理才顯示）
    const by = LS.get('mmz_unlock_msg'); if (!by) return;
    if (document.querySelector('.modal,.cine,.start')) return setTimeout(unlockMsg, 800);
    LS.del('mmz_unlock_msg'); try { A.sfx('fanfare'); } catch (e) {}
    grandpa(`🎉 解鎖成功！謝謝你買了《喵喵鎮理財冒險》第 ${esc(by.slice(1))} 輯！<br>現在可以把小店一路升級成<b>餐廳、大飯店、連鎖集團</b>，所有關卡都開放了！<br><small>解鎖已經記在帳號裡，換裝置登入也不用再點連結。</small>`);
  }
  function needLogin() {               // 點了書末連結但還沒登入
    if (document.getElementById('needLogin') || state === 'in') return;
    if (document.querySelector('.cine') || (panel && document.body.contains(panel))) return setTimeout(needLogin, 1500);
    const pd = pending(); if (!pd) return;
    const m = top(modal(`<span class="x">✕</span><h2>✅ 連結正確！還差一步</h2><div class="grand"><img src="img/banban.webp" style="height:90px" alt=""><div class="speech" style="font-size:16px">收到第 ${esc(pd.by.slice(1))} 輯的解鎖連結了！<br><b>登入帳號</b>就會解鎖全部關卡（小朋友請找爸爸媽媽幫忙）：<br>・存檔放到雲端，換裝置也能接著玩<br>・解鎖跟著帳號走，以後不用再點連結<br><small>還沒登入之前，可以先玩路邊攤和小店。</small></div></div>
      <div class="row"><button class="btn blue" id="lg">☁️ 登入</button><button class="btn ghost" id="lt">等一下再登入</button></div>`));
    m.id = 'needLogin';
    m.querySelector('#lg').onclick = () => { m.remove(); openAcct(); };
    m.querySelector('#lt').onclick = () => m.remove();
  }
  const kid = () => PROF.cur;
  const mk0 = id => 'mmz_sync_' + user.uid + '_' + id;
  const mk = () => mk0(kid());
  const isFresh = () => S.day === 1 && S.tier === 1 && !(S.stat && (S.stat.harv || S.stat.sell));
  const worth = () => { try { return Math.round(window.FIN ? FIN.worth() : S.coin) || 0; } catch (e) { return Math.round(S.coin || 0); } };
  const sig = () => [S.day, Math.floor(S.coin), S.rep, S.tier, S.stat && S.stat.sell, S.stat && S.stat.harv, S.unlock && S.unlock.by].join('|');
  let sigPushed = '';
  const when = t => { if (!t) return ''; const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const top = m => { m.style.zIndex = 9999; return m; };
  const errText = c => ({
    'auth/popup-blocked': '瀏覽器擋住了登入視窗，請允許彈出視窗後再按一次。',
    'auth/popup-closed-by-user': '登入視窗被關掉了，沒有登入。',
    'auth/cancelled-popup-request': '登入視窗被關掉了，沒有登入。',
    'auth/invalid-email': 'email 好像打錯了，請再檢查一次。',
    'auth/missing-email': '請先輸入 email。',
    'auth/invalid-action-code': '這個登入連結已經用過或過期了，請再寄一次。',
    'auth/expired-action-code': '這個登入連結過期了，請再寄一次。',
    'auth/network-request-failed': '網路好像不通，請稍後再試。',
    'auth/too-many-requests': '嘗試太多次了，請過幾分鐘再試。',
    'auth/unauthorized-domain': '這個網址還沒有開放登入。',
    'auth/operation-not-allowed': '這種登入方式還沒有開放。',
    'auth/quota-exceeded': '今天寄出的登入信太多了，請改用 Google 登入或明天再試。',
    'permission-denied': '雲端拒絕了這次存取，請重新登入再試。',
  })[c] || '出了一點問題（' + esc(c || '未知') + '），請稍後再試。';

  // ------------------------------------------------------------ 載入 Firebase（用到才載）
  function load() {
    if (loading) return loading;
    state = 'load'; paint();
    loading = (async () => {
      const [A1, A2, A3] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore-lite.js')]);
      fb = Object.assign({}, A2, A3);
      const app = A1.initializeApp(CFG);
      auth = A2.getAuth(app); db = A3.getFirestore(app);
      try { auth.languageCode = 'zh-TW'; } catch (e) {}
      await finishEmailLink();
      await new Promise(res => {
        let first = true;
        A2.onAuthStateChanged(auth, u => {
          const real = !!u && !u.isAnonymous;
          user = real ? u : null; anon = (u && u.isAnonymous) ? u : null; state = real ? 'in' : 'out'; paint();
          if (real) { LS.set('mmz_acct', '1'); onSignIn().catch(fail); }
          else {
            LS.del('mmz_acct');
            if (anon) { LS.set('mmz_anon', anon.uid); if (wantStart) { wantStart = false; trackTrial(true); } }
            // 這台裝置還沒有匿名編號、也還沒解鎖 → 發一個（之後同一台裝置都是同一個編號）
            else if (!LS.get('mmz_anon') && !(S.unlock && S.unlock.by)) A2.signInAnonymously(auth).catch(e => { try { console.warn('[cloud] anon', e); } catch (x) {} });
          }
          if (first) { first = false; res(); }
        });
      });
    })().catch(e => { loading = null; state = 'err'; lastErr = (e && e.code) || 'load'; paint(); throw e; });
    return loading;
  }
  // 試玩家的紀錄：只有匿名編號、時間、玩到第幾天與等級（沒有任何個人資料）
  async function trackTrial(isStart) {
    if (!anon || !fb) return;
    try {
      const p = { lastAt: fb.serverTimestamp(), day: S.day | 0, tier: S.tier | 0, unlocked: !!(S.unlock && S.unlock.by), pending: (pending() || {}).by || null, ver: 1 };
      if (isStart) p.starts = fb.increment(1);
      if (LS.get('mmz_trial_first') !== anon.uid) p.firstAt = fb.serverTimestamp();
      await fb.setDoc(fb.doc(db, 'trials', anon.uid), p, { merge: true });
      LS.set('mmz_trial_first', anon.uid); dayTrial = S.day;
    } catch (e) { try { console.warn('[cloud] trial', e); } catch (x) {} }
  }
  function startHit() {                // 按了「開店」：算一次遊玩
    if (anon) { trackTrial(true); return; }
    if (state === 'in') return;
    wantStart = true; load().catch(() => {});
  }
  function fail(e) { lastErr = (e && e.code) || 'net'; try { console.warn('[cloud]', e); } catch (x) {} paint(); }

  // ------------------------------------------------------------ 登入後：合併小玩家、解鎖，再同步存檔
  async function onSignIn() {
    const uref = fb.doc(db, 'users', user.uid);
    const snap = await fb.getDoc(uref), d = snap.exists() ? snap.data() : null;
    // 已刪除的玩家：tomb＝這台裝置沒登入時刪的（還沒告訴雲端）；gone＝帳號上記錄的（別台裝置刪的也算）
    let tomb = []; try { tomb = (JSON.parse(LS.get('mmz_kids_del') || '[]') || []).filter(x => typeof x === 'string' && x !== 'main').slice(0, 50); } catch (e) {}
    const gone = new Set([...((d && Array.isArray(d.gone)) ? d.gone : []), ...tomb].filter(x => x !== 'main'));
    let curGone = false;
    PROF.list.filter(x => gone.has(x.id)).forEach(x => { LS.del('mmz_shop_v2_' + x.id); LS.del(mk0(x.id)); if (x.id === PROF.cur) curGone = true; });
    if (PROF.list.some(x => gone.has(x.id))) { const keep = PROF.list.filter(x => !gone.has(x.id)); if (keep.length) { PROF.list = keep; if (curGone) { window.__noSave = true; PROF.cur = keep[0].id; } LS.set('mmz_profiles', JSON.stringify(PROF)); } else curGone = false; }
    // 玩家名單：雲端有、這台沒有的，加進來（最多 10 位）
    let added = false;
    ((d && Array.isArray(d.kids)) ? d.kids : []).forEach(k => {
      if (k && typeof k.id === 'string' && k.id.length <= 40 && !gone.has(k.id) && PROF.list.length < 10 && !PROF.list.find(x => x.id === k.id)) { PROF.list.push({ id: k.id, n: String(k.n || '小店長').slice(0, 8), e: String(k.e || '🐱').slice(0, 4) }); added = true; }
    });
    if (added) LS.set('mmz_profiles', JSON.stringify(PROF));
    // 點過書末連結、等家長登入的：現在正式解鎖
    const pd = pending();
    if (pd && !(S.unlock && S.unlock.by)) { S.unlock = { by: pd.by, at: pd.at || new Date().toISOString(), day: S.day }; save(); deviceUnlock(); LS.set('mmz_unlock_msg', pd.by); gc('shop-unlock-' + pd.by); }
    if (pd) LS.del('mmz_pending');
    // 解鎖：跟著家長帳號走
    let unlock = d && d.unlock && d.unlock.by ? { by: String(d.unlock.by), at: String(d.unlock.at || '') } : null;
    if (unlock && !(S.unlock && S.unlock.by)) { S.unlock = { by: unlock.by, at: unlock.at, day: S.day }; save(); deviceUnlock(); note = '已用帳號解鎖全部關卡'; try { toast('☁️ 已用帳號解鎖全部關卡'); } catch (e) {} }
    else if (!unlock && S.unlock && S.unlock.by) unlock = { by: S.unlock.by, at: S.unlock.at || new Date().toISOString() };
    const patch = { kids: PROF.list.slice(0, 20).map(x => ({ id: x.id, n: x.n, e: x.e || '🐱' })), lastAt: fb.serverTimestamp(), ver: 1 };
    if (unlock) patch.unlock = unlock;
    const aid = LS.get('mmz_anon'); if (aid && /^[A-Za-z0-9]{10,60}$/.test(aid)) patch.trialIds = fb.arrayUnion(aid);   // 這個帳號是從哪個試玩編號變來的（算試玩轉正式）
    if (tomb.length) { patch.gone = fb.arrayUnion(...tomb); for (const id of tomb) { try { await fb.deleteDoc(fb.doc(db, 'users', user.uid, 'saves', id)); } catch (e) {} } }
    if (!d) { patch.firstAt = fb.serverTimestamp(); patch.consentAt = LS.get('mmz_consent') || new Date().toISOString(); gc('shop-account-new'); }
    await fb.setDoc(uref, patch, { merge: true });
    if (tomb.length) LS.del('mmz_kids_del');
    if (curGone) { try { if (A.ctx) A.ctx.close(); } catch (e) {} location.reload(); return; }   // 現在這位玩家在別台裝置被刪了 → 換成第一位
    await syncSave();
    unlockMsg();
  }

  // 決定用哪一份存檔。C＝雲端存檔時間，M＝這台裝置上次同步時的時間，L0＝這次開啟時本機存檔的時間
  async function syncSave() {
    const snap = await fb.getDoc(fb.doc(db, 'users', user.uid, 'saves', kid()));
    const mRaw = LS.get(mk()), hasM = mRaw !== null, M = +mRaw || 0;
    if (!snap.exists()) return push(true);
    const c = snap.data(), C = +c.savedAt || 0;
    if (hasM && C === M) {                               // 雲端沒被別的裝置動過
      if (L0 !== M || (sigPushed && sig() !== sigPushed)) return push(true);   // 這台有還沒上傳的進度
      sigPushed = sig(); pushedAt = Date.now(); lastSync = Date.now(); paint(); return;
    }
    const early = !!document.querySelector('.start');     // 還在開始畫面＝這次還沒開始玩
    if (!hasM) return isFresh() ? adopt(c) : ask(c);      // 這台裝置第一次用這個帳號
    if (C > L0) return early ? adopt(c) : ask(c);         // 別的裝置玩得比較新
    return push(true);                                    // 這台比較新
  }

  async function push(force) {
    if (!user || busy || window.__noSave) return;
    if (!force && sig() === sigPushed) return;
    busy = true; paint();
    try {
      save();
      const t = S.savedAt || Date.now(), k = kid(), p = PROF.list.find(x => x.id === k) || {};
      await fb.setDoc(fb.doc(db, 'users', user.uid, 'saves', k), {
        s: JSON.stringify(S), savedAt: t, dev: DEV, n: p.n || '', e: p.e || '',
        day: S.day | 0, tier: S.tier | 0, worth: worth(), runs: S.runs | 0,
        ends: Array.isArray(S.ends) ? S.ends.length : 0, broke: (typeof S.broke === 'number' ? S.broke : (S.broke ? 1 : 0)),
        unlocked: !!(S.unlock && S.unlock.by), updatedAt: fb.serverTimestamp(),
      });
      LS.set(mk(), String(t)); sigPushed = sig(); pushedAt = Date.now(); lastSync = Date.now(); lastErr = '';
    } catch (e) { lastErr = (e && e.code) || 'net'; try { console.warn('[cloud] push', e); } catch (x) {} }
    busy = false; paint();
  }

  function adopt(c) {
    let d = null; try { d = JSON.parse(c.s); } catch (e) {}
    if (!d || typeof d !== 'object' || d.day == null || d.coin == null) return push(true);
    window.__noSave = true;
    LS.set(KEY, c.s); LS.set(mk(), String(+c.savedAt || 0));
    if (LS.get(KEY) !== c.s) { window.__noSave = false; lastErr = 'storage'; paint(); return; }   // 存不進這台裝置就不要一直重整
    try { if (A.ctx) A.ctx.close(); } catch (e) {}
    location.reload();
  }

  function ask(c) {
    if (document.getElementById('cloudAsk')) return;
    const m = top(modal(`<h2>☁️ 兩邊都有進度，要用哪一個？</h2>
      <p class="set-note" style="text-align:center">這個帳號在雲端有存檔，這台裝置上也有進度。<b>沒被選到的那一份會被取代。</b></p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div class="card"><div class="e">☁️</div><b>雲端的存檔</b><small>第 ${Number(c.day) || 1} 天・總資產 $${(Number(c.worth) || 0).toLocaleString()}<br>${esc(when(+c.savedAt))} 存的</small><button class="btn blue" id="useC" style="margin-top:8px">用雲端的</button></div>
        <div class="card"><div class="e">📱</div><b>這台裝置的</b><small>第 ${S.day} 天・總資產 $${worth().toLocaleString()}<br>現在的進度</small><button class="btn" id="useL" style="margin-top:8px">用這台的</button></div>
      </div>`));
    m.id = 'cloudAsk'; m.onclick = null;
    m.querySelector('#useC').onclick = () => { m.remove(); adopt(c); };
    m.querySelector('#useL').onclick = () => { m.remove(); push(true); };
  }

  // ------------------------------------------------------------ email 登入連結
  const cleanAuthUrl = () => { try { const u = new URL(location.href); ['apiKey', 'oobCode', 'mode', 'lang', 'continueUrl', 'tenantId'].forEach(k => u.searchParams.delete(k)); history.replaceState(null, '', u.toString()); } catch (e) {} };
  function askEmail() {
    return new Promise(res => {
      const m = top(modal(`<h2>✉️ 請再輸入一次 email</h2><p class="set-note" style="text-align:center">你是在另一台裝置（或另一個瀏覽器）打開登入信的，請輸入剛剛收信的 email 來確認。</p>
        <input id="em2" type="email" inputmode="email" autocomplete="email" placeholder="你的 email" style="${INP}">
        <div class="row"><button class="btn red" id="ok">確認登入</button><button class="btn ghost" id="no">取消</button></div>`));
      m.onclick = null;
      m.querySelector('#ok').onclick = () => { const v = m.querySelector('#em2').value.trim(); if (!v) return; m.remove(); res(v); };
      m.querySelector('#no').onclick = () => { m.remove(); res(''); };
    });
  }
  async function finishEmailLink() {
    let is = false; try { is = fb.isSignInWithEmailLink(auth, location.href); } catch (e) {}
    if (!is) return;
    const href = location.href;
    const email = LS.get('mmz_email') || await askEmail();
    if (email) {
      try { await fb.signInWithEmailLink(auth, email, href); LS.del('mmz_email'); note = '登入成功！'; gc('shop-login-email'); setTimeout(() => { try { openAcct(); } catch (e) {} }, 600); }
      catch (e) { lastErr = (e && e.code) || 'auth'; setTimeout(() => { try { openAcct(); } catch (x) {} }, 600); }
    }
    cleanAuthUrl();
  }

  // ------------------------------------------------------------ 帳號視窗
  const INP = 'width:100%;font-size:18px;padding:10px 12px;border-radius:12px;border:2px solid #e0c9a6;user-select:text;-webkit-user-select:text;font-family:inherit';
  const skipLink = () => document.querySelector('.start') ? '<p style="text-align:center;margin:14px 0 2px"><a href="#" id="skip" style="font-size:16px;font-weight:900;color:#8a6d4f">先不登入，直接玩 →</a></p>' : '';
  function body() {
    const msg = (note ? `<p style="background:#e9ffe0;border-radius:12px;padding:8px 12px;font-weight:900;margin:8px 0">✅ ${esc(note)}</p>` : '')
      + (lastErr && state !== 'err' ? `<p style="background:#ffe9e5;border-radius:12px;padding:8px 12px;font-weight:900;margin:8px 0">⚠️ ${errText(lastErr)}</p>` : '');
    if (state === 'idle' || state === 'load') return `<h2>☁️ 帳號</h2><p style="font-size:17px;text-align:center;padding:20px 0">連線中…</p>${skipLink()}`;
    if (state === 'err') return `<h2>☁️ 帳號</h2><div class="grand"><img src="img/banban.webp" style="height:80px" alt=""><div class="speech" style="font-size:16px">現在連不上雲端（可能沒有網路）。<br>遊戲可以照常玩，進度會存在這台裝置。</div></div><div class="row"><button class="btn" id="retry">🔄 再試一次</button></div>${skipLink()}`;
    if (state === 'out') return `<h2>☁️ 帳號</h2>
      <div class="grand"><img src="img/banban.webp" style="height:80px" alt=""><div class="speech" style="font-size:15px"><b>登入後，存檔會放到雲端：</b><br>換手機、平板、電腦都能接著玩，解鎖也跟著帳號走。<br>小朋友請找爸爸媽媽幫忙登入；大人可以直接登入。<br><small>不登入也可以玩，進度只存在這台裝置。</small></div></div>
      ${msg}${pending() ? `<p style="background:#fff3c4;border-radius:12px;padding:8px 12px;font-weight:900;margin:8px 0">🔑 已收到第 ${esc(pending().by.slice(1))} 輯的解鎖連結，登入後就會解鎖全部關卡。</p>` : ''}
      <label style="display:flex;gap:8px;align-items:flex-start;font-size:15px;font-weight:700;margin:10px 2px;cursor:pointer"><input type="checkbox" id="agree" style="width:22px;height:22px;flex:none;margin-top:1px" ${LS.get('mmz_consent') ? 'checked' : ''}><span>我是成年人（小朋友請由家長登入），並同意<a href="privacy.html" target="_blank" rel="noopener">隱私權說明</a>：只會保存登入的 email、玩家暱稱和遊戲進度。</span></label>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:8px">
        <div class="card" style="display:flex;flex-direction:column;gap:6px;text-align:center;padding:12px">
          <b style="font-size:17px">方式一：Google 帳號</b>
          <small style="font-size:13px">按一下、選帳號就登入</small>
          <button class="btn blue" id="gg" style="margin-top:auto;width:100%;font-size:16px">🔑 用 Google 登入</button>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:6px;text-align:center;padding:12px">
          <b style="font-size:17px">方式二：任何 email</b>
          <small style="font-size:13px">Yahoo、Hotmail、iCloud、公司信箱都可以，不用設密碼</small>
          <input id="em" type="email" inputmode="email" autocomplete="email" placeholder="你的 email" style="${INP};font-size:16px;padding:8px 10px">
          <button class="btn blue" id="sendLink" style="width:100%;font-size:16px">✉️ 寄登入連結給我</button>
        </div>
      </div>${skipLink()}`;
    const sync = busy ? '同步中…' : lastErr ? '⚠️ 上次同步沒成功，等一下會再試' : lastSync ? `已同步（${esc(when(lastSync))}）` : '準備同步…';
    const p = PROF.list.find(x => x.id === kid()) || {};
    return `<h2>☁️ 帳號</h2>
      ${msg}
      <table class="ledger" style="margin:6px 0"><tr><td>登入帳號</td><td style="word-break:break-all">${esc(user.email || '（Google 帳號）')}</td></tr>
        <tr><td>現在的玩家</td><td>${esc((p.e || '🐱') + ' ' + (p.n || ''))}</td></tr>
        <tr><td>雲端存檔</td><td>${sync}</td></tr>
        <tr><td>關卡</td><td>${S.unlock && S.unlock.by ? '🔓 已解鎖全部' : '試玩（路邊攤、小店）'}</td></tr></table>
      <p class="set-note">遊戲會自動把進度存到雲端（每次收店、離開時，以及每隔幾分鐘）。在別的裝置用同一個帳號登入，就能接著玩。</p>
      <div class="row"><button class="btn" id="syncNow">☁️ 立即同步</button><button class="btn ghost" id="out">登出</button></div>
      <p class="set-note" style="text-align:center;margin-top:14px"><a href="privacy.html" target="_blank" rel="noopener">隱私權說明</a>　｜　<a href="#" id="del" style="color:#b8392c">刪除帳號和雲端資料</a></p>`;
  }
  function paint() {
    const b = document.getElementById('bAcct');
    if (b) { b.textContent = state === 'in' ? (busy ? '☁️ …' : lastErr ? '☁️ ⚠️' : '☁️ ✓') : '☁️ 登入'; b.title = state === 'in' ? '帳號（已登入）' : '登入（雲端存檔）'; }
    const s = document.getElementById('acctStart'); if (s) s.textContent = state === 'in' ? '☁️ 已登入' : '☁️ 登入';
    startCard();
    if (panel && document.body.contains(panel)) fill();
  }
  function fill() {
    const box = panel.querySelector('.box'); if (!box) return;
    const em = box.querySelector('#em'), keep = em ? em.value : '', hadFocus = em && document.activeElement === em;
    box.innerHTML = '<span class="x">✕</span>' + body();
    box.querySelector('.x').onclick = close;
    const on = (id, fn) => { const el = box.querySelector(id); if (el) el.onclick = fn; };
    const em2 = box.querySelector('#em'); if (em2 && keep) { em2.value = keep; if (hadFocus) em2.focus(); }
    const agreed = () => { const a = box.querySelector('#agree'); if (a && a.checked) { if (!LS.get('mmz_consent')) LS.set('mmz_consent', new Date().toISOString()); return true; } lastErr = ''; note = ''; try { toast('請先勾選同意隱私權說明'); } catch (e) {} const t = document.querySelector('.toast:last-of-type'); if (t) t.style.zIndex = 10000; return false; };
    on('#retry', () => { lastErr = ''; load().catch(() => {}); });
    on('#gg', async () => {
      if (!agreed()) return; note = ''; lastErr = '';
      try { const p = new fb.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await fb.signInWithPopup(auth, p); note = '登入成功！'; gc('shop-login-google'); }
      catch (e) { lastErr = (e && e.code) || 'auth'; }
      paint();
    });
    on('#sendLink', async () => {
      if (!agreed()) return; note = ''; lastErr = '';
      const v = (box.querySelector('#em').value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { lastErr = 'auth/invalid-email'; paint(); return; }
      const btn = box.querySelector('#sendLink'); btn.disabled = true; btn.textContent = '寄送中…';
      try { await fb.sendSignInLinkToEmail(auth, v, { url: location.origin + location.pathname, handleCodeInApp: true }); LS.set('mmz_email', v); note = '登入信寄出了！請到 ' + v + ' 收信，點信裡的連結就會登入（找不到請看垃圾信匣）。'; gc('shop-login-email-sent'); }
      catch (e) { lastErr = (e && e.code) || 'auth'; }
      paint();
    });
    on('#syncNow', async () => { note = ''; lastErr = ''; try { await syncSave(); if (!lastErr) note = '同步完成'; } catch (e) { fail(e); } paint(); });
    on('#out', async () => { note = ''; try { await push(true); } catch (e) {} try { await fb.signOut(auth); note = '已登出。進度還留在這台裝置。'; } catch (e) { fail(e); } paint(); });
    on('#del', e => { e.preventDefault(); confirmDelete(); });
    on('#skip', e => { e.preventDefault(); close(); const g = document.querySelector('.start #go'); if (g) g.click(); });
  }
  function close() { if (panel) { panel.remove(); panel = null; } note = ''; if (state !== 'err') lastErr = lastErr === 'load' ? '' : lastErr; }
  function openAcct() {
    try { A.sfx('click'); } catch (e) {}
    if (panel && document.body.contains(panel)) return;
    panel = top(modal('<span class="x">✕</span>')); panel.onclick = e => { if (e.target === panel) close(); };
    fill();
    if (state === 'idle' || state === 'err') load().catch(() => {});
  }
  function confirmDelete() {
    const m = top(modal(`<h2>確定要刪除帳號嗎？</h2><p style="font-size:16px;line-height:1.7">會刪掉雲端上的<b>所有玩家存檔、解鎖紀錄和這個登入帳號</b>，不能復原。<br>這台裝置上的進度不會被刪，還可以繼續玩。</p>
      <div class="row"><button class="btn red" id="y">確定刪除</button><button class="btn ghost" id="n">取消</button></div>`));
    m.querySelector('#n').onclick = () => m.remove();
    m.querySelector('#y').onclick = async () => {
      m.querySelector('#y').disabled = true; m.querySelector('#y').textContent = '刪除中…';
      const uid = user.uid;
      try {
        const qs = await fb.getDocs(fb.collection(db, 'users', uid, 'saves'));
        for (const d of qs.docs) await fb.deleteDoc(d.ref);
        await fb.deleteDoc(fb.doc(db, 'users', uid));
        try { Object.keys(localStorage).filter(k => k.indexOf('mmz_sync_' + uid + '_') === 0).forEach(k => LS.del(k)); } catch (e) {}
        try { await fb.deleteUser(user); note = '帳號和雲端資料都刪除了。'; }
        catch (e) { if (e && e.code === 'auth/requires-recent-login') { await fb.signOut(auth); note = '雲端資料已經刪除。登入帳號本身因為登入太久沒辦法直接移除：請重新登入一次，再按「刪除帳號」就會完成。'; } else throw e; }
        gc('shop-account-delete');
      } catch (e) { fail(e); }
      m.remove(); paint();
    };
  }

  // ------------------------------------------------------------ 按鈕
  const hud = document.querySelector('.hud'), ref = document.getElementById('bSet');
  if (hud && !document.getElementById('bAcct')) {
    const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'bAcct'; b.textContent = '☁️ 登入'; b.onclick = openAcct;
    if (ref) hud.insertBefore(b, ref); else hud.appendChild(b);
  }
  const stRow = document.querySelector('.start #swp');
  if (stRow && !document.getElementById('acctStart')) {
    const b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'acctStart'; b.style.cssText = 'font-size:16px;padding:6px 14px;margin-left:6px'; b.textContent = '☁️ 登入';
    b.onclick = e => { e.stopPropagation(); openAcct(); }; stRow.insertAdjacentElement('afterend', b);
  }
  // 2026-12-06 勝元：開始畫面改成一個登入框，兩個大按鈕「登入」「先不登入，直接玩」（登入方式不變）
  function startCard() {
    const st = document.querySelector('.start'), g = st && st.querySelector('#go'); if (!st || !g) return;
    let c = document.getElementById('loginCard');
    if (!c) {
      c = document.createElement('div'); c.id = 'loginCard';
      c.innerHTML = `<div class="lc-h">☁️ 登入，進度存雲端</div>
        <div class="lc-s">換手機、平板、電腦都能接著玩，買書解鎖也跟著帳號走。<br>小朋友請找爸爸媽媽幫忙登入。</div>
        <button class="btn blue lc-b" id="lcIn">登入</button>
        <button class="btn red lc-b" id="lcGo"></button>
        <div class="lc-n">不登入也能玩，進度只存在這台裝置</div>`;
      const css = document.createElement('style');
      css.textContent = `#loginCard{background:rgba(255,248,236,.97);border:3px solid #e0c9a6;border-radius:22px;padding:14px 18px 12px;width:min(92vw,380px);box-shadow:0 6px 0 rgba(74,58,48,.18);text-align:center;margin:6px auto 4px;position:relative;z-index:3}
        #loginCard .lc-h{font-size:21px;font-weight:900;color:#4a3a30}#loginCard .lc-s{font-size:14px;font-weight:700;color:#6b5544;margin:4px 0 10px;line-height:1.5}
        #loginCard .lc-b{display:block;width:100%;font-size:21px;padding:12px 0;margin:8px 0;border-radius:16px}#loginCard .lc-n{font-size:13px;color:#8a6d4f;font-weight:700}`;
      document.head.appendChild(css);
      g.insertAdjacentElement('beforebegin', c);
      c.querySelector('#lcIn').onclick = e => { e.stopPropagation(); openAcct(); };
      c.querySelector('#lcGo').onclick = e => { e.stopPropagation(); g.click(); };
    }
    c.querySelector('#lcGo').textContent = S.seen ? '先不登入，回到我的小攤' : '先不登入，直接玩';
    const out = state !== 'in', a = document.getElementById('acctStart');
    c.style.display = out ? '' : 'none'; g.style.display = out ? 'none' : ''; if (a) a.style.display = out ? 'none' : '';
  }
  startCard();
  const go = document.querySelector('.start #go'); if (go) go.addEventListener('click', () => { gc('shop-start-' + (S.unlock && S.unlock.by ? 'full' : 'trial')); startHit(); });

  // ------------------------------------------------------------ 自動同步：換天（收店）馬上傳；其餘有變動時每隔一陣子傳；切到背景時傳
  let dayPushed = S.day;
  setInterval(() => {
    deviceUnlock();
    if (anon && dayTrial && S.day !== dayTrial && !document.hidden) { dayTrial = S.day; trackTrial(false); }   // 試玩家換天時更新玩到第幾天
    if (state !== 'in' || busy || document.hidden || document.querySelector('.start')) return;
    if (S.day !== dayPushed) { dayPushed = S.day; push(true); return; }
    if (Date.now() - pushedAt > PUSH_EVERY * 1000) push(false);
  }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'in') push(false); });
  window.addEventListener('pagehide', () => { if (state === 'in') push(false); });
  window.addEventListener('online', () => { if (state === 'err') load().catch(() => {}); else if (state === 'in' && lastErr) push(true); });

  window.CLOUD = {
    open: openAcct,
    async removeKid(id) {              // 刪除玩家：已登入就連雲端存檔一起刪，並記在帳號上；沒登入就先記在這台裝置，下次登入再處理
      if (!id || id === 'main') return;
      if (state === 'in' && user) {
        LS.del(mk0(id));
        try { await fb.deleteDoc(fb.doc(db, 'users', user.uid, 'saves', id)); } catch (e) { fail(e); }
        try { await fb.setDoc(fb.doc(db, 'users', user.uid), { kids: PROF.list.slice(0, 20).map(x => ({ id: x.id, n: x.n, e: x.e || '🐱' })), gone: fb.arrayUnion(id) }, { merge: true }); } catch (e) { fail(e); }
        return;
      }
      let t = []; try { t = JSON.parse(LS.get('mmz_kids_del') || '[]') || []; } catch (e) {}
      if (t.indexOf(id) < 0) t.push(id); LS.set('mmz_kids_del', JSON.stringify(t.slice(-50)));
    },
    signedIn: () => state === 'in',
    onUnlock() {                       // unlock.js 驗證過書末連結後呼叫：已登入就直接解鎖，沒登入就請家長登入
      if (!pending()) return;
      if (state === 'in') { onSignIn().catch(fail); return; }
      if (state === 'load' && loading) { loading.then(() => { if (state !== 'in') needLogin(); }, () => needLogin()); return; }
      needLogin();
    },
  };

  // 之前登入過、或是從登入信的連結回來：一開啟就連線；否則等家長按「登入」才載入 Firebase
  const fromMail = /[?&]oobCode=/.test(location.search) && /[?&]mode=signIn/.test(location.search);
  if (LS.get('mmz_acct') || fromMail) load().catch(() => {});
})();
