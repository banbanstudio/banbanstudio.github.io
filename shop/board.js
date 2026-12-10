// 喵喵鎮小店長｜開始畫面的「人次看板」與斑斑工作室連結（2026-12-02）；2026-12-10 加成語闖關遊戲連結
// 人次＝GoatCounter 記到的 /shop/ 頁面瀏覽次數（不放 cookie、不辨識個人）。
(function () {
  const st = document.querySelector('.start'); if (!st || document.getElementById('stFoot')) return;
  const pill = 'display:inline-flex;align-items:center;gap:4px;background:rgba(255,248,236,.92);color:#4a3a30;border-radius:999px;padding:6px 14px;font-size:15px;font-weight:900;box-shadow:0 4px 0 rgba(74,58,48,.18);text-decoration:none;white-space:nowrap';
  const bar = document.createElement('div'); bar.id = 'stFoot';
  bar.style.cssText = 'position:absolute;left:12px;top:12px;display:flex;flex-direction:column;align-items:flex-start;gap:8px;z-index:2';   // 左上角：工作室按鈕在上、人次在下
  bar.innerHTML = `<a id="toSite" href="https://banbanstudio.github.io/" target="_blank" rel="noopener"><img src="img/expr/banban_happy.webp" alt=""><span><small>更多書和遊戲都在這裡</small><b>斑斑工作室 ↗</b></span></a>
    <a id="toCy" href="https://yuan0520.github.io/chengyu-game/" target="_blank" rel="noopener" style="${pill}">🎮 玩斑斑成語闖關遊戲 ↗</a>
    <span id="vc" hidden style="${pill}">👀 已有 <b id="vcn" style="color:#ef6351;font-size:17px"></b> 人次來玩</span>`;
  const css = document.createElement('style');
  css.textContent = `    #toSite{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(#ffd86b,#ffb93c);color:#4a3a30;border:3px solid #fff;border-radius:999px;padding:4px 20px 4px 6px;text-decoration:none;box-shadow:0 5px 0 #c98a16,0 8px 18px rgba(0,0,0,.25);animation:toSitePulse 2.4s ease-in-out infinite;white-space:nowrap}
    #toSite img{height:44px;width:44px;object-fit:contain;background:#fff8ec;border-radius:50%}
    #toSite span{display:flex;flex-direction:column;line-height:1.15;text-align:left}
    #toSite small{font-size:12px;font-weight:700;opacity:.85}
    #toSite b{font-size:19px;font-weight:900}
    #toSite:active{transform:translateY(3px);box-shadow:0 2px 0 #c98a16}
    @keyframes toSitePulse{50%{transform:scale(1.05)}}
    @media (prefers-reduced-motion:reduce){#toSite{animation:none}}
    @media (max-width:900px){.start.keyart{padding-top:112px!important}#stFoot{left:8px;top:8px;gap:6px}#toSite{padding:3px 14px 3px 5px}#toSite img{height:36px;width:36px}#toSite b{font-size:16px}#toSite small{font-size:11px}#vc{font-size:13px!important;padding:4px 10px!important}}`;
  document.head.appendChild(css);
  st.appendChild(bar);
  bar.addEventListener('pointerdown', e => e.stopPropagation());
  bar.querySelector('#toSite').addEventListener('click', () => { try { window.gcEvent && gcEvent('shop-to-site'); } catch (e) {} });
  bar.querySelector('#toCy').addEventListener('click', () => { try { window.gcEvent && gcEvent('shop-to-chengyu'); } catch (e) {} });
  try {
    if (location.hostname.indexOf('github.io') >= 0) fetch('https://chengyu.goatcounter.com/counter/' + encodeURIComponent('/shop/') + '.json')
      .then(r => r.ok ? r.json() : null).then(d => {
        const n = d && parseInt(String(d.count).replace(/\D/g, ''), 10); if (!n) return;
        bar.querySelector('#vcn').textContent = n.toLocaleString(); bar.querySelector('#vc').hidden = false;
      }).catch(() => {});
  } catch (e) {}
})();

// 上方按鈕列加「🏠」：存檔並回到開始畫面（原本藏在 ⚙️ 設定 → 存檔並離開，小朋友不容易找到）
(function () {
  const hud = document.querySelector('.hud'), ref = document.getElementById('bSet');
  if (!hud || !ref || document.getElementById('bHome')) return;
  const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'bHome'; b.textContent = '🏠'; b.title = '存檔並回到開始畫面';
  b.onclick = () => {
    if (document.querySelector('.modal,.cine')) return;
    ref.click();                                              // 開設定，再直接按裡面的「存檔並離開」，沿用同一個存檔結算畫面
    const q = document.querySelector('.modal #qt'); if (q) q.click();
  };
  hud.insertBefore(b, ref.nextSibling);
})();

// 開始畫面的書籍介紹：《喵喵鎮理財冒險》買書就能玩全部（2026-12-02）
(function () {
  const st = document.querySelector('.start'), go = st && st.querySelector('#go'); if (!st || !go || document.getElementById('bookAd')) return;
  const unlocked = !!(S.unlock && S.unlock.by);
  let onSale = false; try { onSale = BOOKSHELF.BOOKS.some(b => Object.values(b.stores || {}).some(u => /^https:\/\//.test(u || ''))); } catch (e) {}
  const ad = document.createElement('div'); ad.id = 'bookAd';
  ad.innerHTML = unlocked
    ? `<div class="ba-t">🔓 全部關卡已解鎖，謝謝你支持《喵喵鎮理財冒險》！</div>
       <div class="ba-s">遊戲裡遇到的理財難題，書裡都有完整的故事。</div><button class="btn" id="baBtn">📚 看看全套 6 輯</button>`
    : `<div class="ba-k">財商漫畫《喵喵鎮理財冒險》全 6 輯${onSale ? '' : '<i>即將上市</i>'}</div>
       <div class="ba-t">買一本書，解鎖整個喵喵鎮！</div>
       <div class="ba-s">路邊攤、小店免費玩。任何一輯在手，餐廳、大飯店到連鎖集團<b>全部開放</b>——<br>書裡讀懂理財，遊戲裡當老闆實戰。</div>
       <button class="btn" id="baBtn">📚 看看這套書</button>`;
  const css = document.createElement('style');
  css.textContent = `#bookAd{position:absolute;right:12px;top:62px;width:300px;margin:0!important;z-index:2;background:rgba(255,248,236,.96)!important;border:3px solid #ffc93c;border-radius:20px!important;padding:10px 14px 12px!important;box-shadow:0 6px 0 rgba(74,58,48,.18);text-align:center}
    #bookAd .ba-k{font-size:13px;font-weight:900;color:#8a6a4a}
    #bookAd .ba-k i{font-style:normal;background:#ef6351;color:#fff;border-radius:999px;padding:1px 8px;margin-left:4px;font-size:12px;white-space:nowrap}
    #bookAd .ba-t{font-size:20px;font-weight:900;color:#ef6351;margin:3px 0;line-height:1.3}
    #bookAd .ba-s{font-size:14px;font-weight:700;line-height:1.55;color:#4a3a30}
    #bookAd .ba-s b{color:#ef6351}
    #bookAd .ba-s br{display:none}
    #bookAd .btn{margin-top:8px;font-size:15px;padding:6px 16px}
    @media (min-width:1180px){#bookAd{top:12px;right:120px;width:320px}}
    @media (max-width:900px){#bookAd{right:8px;top:54px;width:min(46vw,210px);padding:7px 8px 9px!important;border-radius:16px!important}#bookAd .ba-k,#bookAd .ba-s{display:none}#bookAd .ba-t{font-size:15px;margin:0}#bookAd .btn{font-size:13px;padding:5px 12px;margin-top:6px}.start.keyart{padding-top:168px!important}}`;
  document.head.appendChild(css);
  st.appendChild(ad);   // 右上角（音樂按鈕下面），不遮到中間的主角
  ad.addEventListener('pointerdown', e => e.stopPropagation());
  ad.querySelector('#baBtn').onclick = e => {
    e.stopPropagation(); try { window.gcEvent && gcEvent('shop-bookad'); } catch (x) {}
    if (window.BOOKSHELF) { const m = BOOKSHELF.open(); if (m) m.style.zIndex = 9999; }
  };
})();
