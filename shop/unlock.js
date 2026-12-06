// 喵喵鎮小店長｜試玩與買書解鎖（勝元 2026-12-02）
// 沒買書：可以玩「路邊攤」和「小店」（試玩，不用登入；勝元 2026-12-06 開放到第二關）。買了書：點書最後一頁的連結（或掃 QR code），家長登入後解鎖全部關卡，不用打字。
// 連結格式：網址 + ?k=代碼（GitHub 正式版）或 #k-代碼（目前的 Claude 頁面）。每一輯一個代碼，任一輯都能解鎖全部。
(function () {
  // 各輯代碼的 SHA-256（代碼本身只印在書上，不放在程式裡）
  const KEYS = {
    v1: 'ec6aaddf6b775e02a595a0f0476e33ea9319992e475a8ebaa529cc5d910b3cd8',
    v2: '4b819b606ecbbb64c1edd3ce17f80ec0aebaf556556041531d411e9e73e8caae',
    v3: '18e11067184b2f0377f32dccf1363f50410d521ac90cd8202327c6d96f16b127',
    v4: '435a219364f64759bf1ac142a6fdd4b089d35ea9a153bcaa5b6a8f055934fc8f',
    v5: '038aec89171b71bb327e5f9b65da30e1358b9e91f28708c9fd39adbd920e31db',
    v6: '79f01fc4c3b7cb8c517f37784535bd28f3eaea63102c00cbb1392aaac817dda0',
  };
  const $u = s => document.querySelector(s);
  const unlocked = () => !!(S.unlock && S.unlock.by);
  window.UNLOCK = { unlocked };

  // 一般用瀏覽器內建的 SHA-256；不支援時（非 https）用下面的備用版
  function sha256js(str) {
    const K = [], H = []; let n = 2, c = 0; const frac = x => (x - Math.floor(x)) * 4294967296 | 0;
    while (c < 64) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c++] = frac(Math.pow(n, 1 / 3)); } n++; }
    const bytes = [...new TextEncoder().encode(str)], l = bytes.length * 8; bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    const r = (x, y) => (x >>> y) | (x << (32 - y)), h = H.slice();
    for (let o = 0; o < bytes.length; o += 64) { const w = [];
      for (let i = 0; i < 64; i++) { if (i < 16) w[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
        else { const a = w.at(i - 15), b = w.at(i - 2); w[i] = (w.at(i - 16) + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w.at(i - 7) + (r(b, 17) ^ r(b, 19) ^ (b >>> 10))) | 0; } }
      let [a, b, cc, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) { const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & cc) ^ (b & cc))) | 0; hh = g; g = f; f = e; e = (d + t1) | 0; d = cc; cc = b; b = a; a = (t1 + t2) | 0; }
      [a, b, cc, d, e, f, g, hh].forEach((v, i) => { h[i] = (h[i] + v) | 0; }); }
    return h.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }
  async function sha(t) {
    if (window.crypto && crypto.subtle) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) {} }
    return sha256js(t);
  }
  function readKey() {
    try { const q = new URLSearchParams(location.search).get('k'); if (q) return q.trim(); } catch (e) {}
    const h = (location.hash || '').replace(/^#/, ''); if (h.startsWith('k-')) return h.slice(2).trim();
    return '';
  }
  function cleanUrl() { try { const u = new URL(location.href); u.searchParams.delete('k'); if ((u.hash || '').startsWith('#k-')) u.hash = ''; history.replaceState(null, '', u.toString()); } catch (e) {} }
  async function tryLink() {
    const k = readKey(); if (!k) return;
    let hit = null; try { const h = await sha(k); hit = Object.keys(KEYS).find(v => KEYS[v] === h) || null; } catch (e) {}
    cleanUrl();
    if (!hit) { setTimeout(() => toast('這個解鎖連結好像不對，請重新點書最後一頁的連結'), 1200); return; }
    if (unlocked()) return;
    // 2026-12-02 改：連結正確後，要家長登入才正式解鎖（照規劃書：正式玩家要登入）。先記下「待解鎖」，登入後由 cloud.js 完成。
    try { localStorage.setItem('mmz_pending', JSON.stringify({ by: hit, at: new Date().toISOString() })); } catch (e) {}
    try { window.gcEvent && gcEvent('shop-link-' + hit); } catch (e) {}
    setTimeout(() => { try { window.CLOUD && CLOUD.onUnlock(); } catch (e) {} }, 3000);   // cloud.js 比這支晚載入，等一下再通知
  }
  const pendingKey = () => { try { const p = JSON.parse(localStorage.getItem('mmz_pending') || 'null'); return p && p.by ? p : null; } catch (e) { return null; } };

  function paywall() {
    const pd = pendingKey();
    if (pd) {   // 已經點過書末連結，只差家長登入
      const q = modal(`<span class="x">✕</span><h2>🔑 差一步就解鎖了！</h2>
        <div class="grand"><img src="img/banban.webp" style="height:96px" alt=""><div class="speech" style="font-size:16px">已經收到第 ${pd.by.slice(1)} 輯的解鎖連結了！👏<br>最後一步：<b>登入帳號</b>（小朋友請找爸爸媽媽幫忙），就能把小店升級成餐廳、一路變成斑斑飲食集團。<br><small>登入後存檔會放到雲端，換裝置也能接著玩，以後不用再點連結。</small></div></div>
        <div class="row"><button class="btn blue" id="pwLogin">☁️ 登入</button><button class="btn ghost" id="pwOk2">繼續玩小店</button></div>`);
      q.querySelector('#pwLogin').onclick = () => { q.remove(); if (window.CLOUD) CLOUD.open(); };
      q.querySelector('#pwOk2').onclick = () => q.remove();
      return;
    }
    const m = modal(`<span class="x">✕</span><h2>🔓 試玩到這裡囉！</h2>
      <div class="grand"><img src="img/banban.webp" style="height:96px" alt=""><div class="speech" style="font-size:16px">你已經把小店經營得很好了！👏<br>想把它升級成<b>餐廳</b>、一路變成<b>斑斑飲食集團</b>嗎？<br><br>📖 打開《喵喵鎮理財冒險》<b>任何一輯</b>的最後一頁，點「斑斑邀請你來開店」的連結（紙本書可以掃 QR code），再登入帳號（小朋友請找爸爸媽媽幫忙），就能解鎖全部關卡！<br><small>你現在的進度都會留著，解鎖後接著玩。</small></div></div>
      <div class="row"><button class="btn" id="pwShelf">📚 看看是哪幾本書</button><button class="btn ghost" id="pwOk">繼續玩小店</button></div>`);
    m.querySelector('#pwShelf').onclick = () => { m.remove(); if (window.BOOKSHELF) BOOKSHELF.open(); };
    m.querySelector('#pwOk').onclick = () => m.remove();
  }
  // 升級成餐廳（第 2 級 → 第 3 級）時檢查有沒有解鎖；在原本的按鈕動作之前攔下來，錢不會被扣
  document.addEventListener('click', e => {
    const b = e.target.closest('.modal #go'); if (!b || S.tier !== 2 || unlocked()) return;
    e.stopPropagation(); e.preventDefault(); const md = b.closest('.modal'); if (md) md.remove(); paywall();
  }, true);
  // 升級清單上標示「需要解鎖」
  const up = $u('#bUp'); if (up) up.addEventListener('click', () => setTimeout(() => {
    if (S.tier !== 2 || unlocked()) return; const g = document.querySelector('.modal #go'); if (g && !g.dataset.lk) { g.dataset.lk = 1; g.textContent = '🔓 ' + g.textContent; }
  }, 30));
  tryLink();
  window.addEventListener('hashchange', tryLink);
})();
