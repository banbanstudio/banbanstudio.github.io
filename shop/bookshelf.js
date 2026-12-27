// 喵喵鎮小店長｜斑斑書櫃（勝元 2026-12-02）：介紹《喵喵鎮理財冒險》每一輯，並連到書店
// 書上架後，把網址填進 BOOKS 各輯的 stores 就會出現購買按鈕；沒填的顯示「即將上架」。
(function () {
  const BOOKS = [
    { n: 1, t: '錢從哪裡來', e: '💪', s: '錢不是從提款機變出來的！跟著斑斑認識工作和收入。', game: '遊戲裡：種田、做菜、賣給客人', stores: { pubu: 'https://www.pubu.com.tw/ebook/715177', kobo: 'https://www.kobo.com/tw/zh/search?query=%E5%96%B5%E5%96%B5%E9%8E%AE%E7%90%86%E8%B2%A1%E5%86%92%E9%9A%AA' } },
    { n: 2, t: '需要還是想要', e: '🤔', s: '零用錢有限，先買需要的，還是想要的？學會做選擇。', game: '遊戲裡：升級清單的「需要／想要」', stores: { pubu: 'https://www.pubu.com.tw/ebook/715178', kobo: 'https://www.kobo.com/tw/zh/search?query=%E5%96%B5%E5%96%B5%E9%8E%AE%E7%90%86%E8%B2%A1%E5%86%92%E9%9A%AA' } },
    { n: 3, t: '斑斑的存錢計畫', e: '🐷', s: '想買大東西，就要訂目標、慢慢存。', game: '遊戲裡：存錢升級、銀行存款', stores: { pubu: 'https://www.pubu.com.tw/ebook/715179', kobo: 'https://www.kobo.com/tw/zh/search?query=%E5%96%B5%E5%96%B5%E9%8E%AE%E7%90%86%E8%B2%A1%E5%86%92%E9%9A%AA' } },
    { n: 4, t: '說到做到的信用', e: '🤝', s: '答應的事要做到，信用比錢還珍貴。', game: '遊戲裡：人氣和口碑', stores: { pubu: 'https://www.pubu.com.tw/ebook/715180', kobo: 'https://www.kobo.com/tw/zh/search?query=%E5%96%B5%E5%96%B5%E9%8E%AE%E7%90%86%E8%B2%A1%E5%86%92%E9%9A%AA' } },
    { n: 5, t: '錢會長大也會變小', e: '📈', s: '利息、物價、投資……錢放著也會變。', game: '遊戲裡：理財、貸款利息', stores: { pubu: 'https://www.pubu.com.tw/ebook/715181', kobo: 'https://www.kobo.com/tw/zh/search?query=%E5%96%B5%E5%96%B5%E9%8E%AE%E7%90%86%E8%B2%A1%E5%86%92%E9%9A%AA' } },
    { n: 6, t: '防詐騙小偵探', e: '🕵️', s: '太好康的事要小心！學會識破騙局。', game: '遊戲裡：識破狐大仙', stores: { pubu: 'https://www.pubu.com.tw/ebook/715182', kobo: 'https://www.kobo.com/tw/zh/search?query=%E5%96%B5%E5%96%B5%E9%8E%AE%E7%90%86%E8%B2%A1%E5%86%92%E9%9A%AA' } },
  ];
  const STORE_NAME = { pubu: 'Pubu', kobo: '樂天 Kobo', kindle: 'Amazon Kindle', gplay: 'Google Play', readmoo: 'Readmoo' };
  const OTHER = { t: '斑斑工作室的其他書：《成語原來是這樣來的》全 15 輯', url: 'https://banbanstudio.github.io/' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const okUrl = u => /^https:\/\//.test(u || '');

  function open() {
    try { A.sfx('click'); } catch (e) {}
    const cards = BOOKS.map(b => {
      const st = Object.entries(b.stores).filter(([, u]) => okUrl(u));
      const btns = st.length ? st.map(([k, u]) => `<a class="buy" href="${esc(u)}" onclick="try{gcEvent('小店長/點購書/${k}/${b.n}');gcEvent('點購書/全部')}catch(e){}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block;margin:2px">${esc(STORE_NAME[k] || k)}</a>`).join('')
        : '<span class="pill" style="font-size:13px;display:inline-flex;box-shadow:none;background:#fff3c4">📦 即將上架</span>';
      return `<div class="card" style="text-align:left;display:grid;grid-template-columns:56px 1fr;gap:8px;align-items:start">
        <div class="e" style="text-align:center">${b.e}</div>
        <div><b>第 ${b.n} 輯｜${esc(b.t)}</b><small style="font-size:13px;color:#4a3a30;margin:2px 0">${esc(b.s)}</small><small>🎮 ${esc(b.game)}</small><div style="margin-top:6px">${btns}</div></div></div>`;
    }).join('');
    const m = modal(`<span class="x">✕</span><h2>📚 斑斑書櫃</h2>
      <div class="grand" style="margin-bottom:8px"><img src="img/banban.webp" style="height:80px" alt=""><div class="speech" style="font-size:15px">這是《喵喵鎮理財冒險》全 6 輯！遊戲裡玩到的理財觀念，書裡都有完整的故事喔。<br>💡 買了任何一輯，點書<b>最後一頁的連結</b>（紙本書掃 QR code），就能解鎖全部關卡！</div></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px">${cards}</div>
      <p style="font-size:13px;margin:10px 0 0">${esc(OTHER.t)}　<a href="${esc(OTHER.url)}" target="_blank" rel="noopener">去看看 ↗</a></p>`);
    return m;
  }
  window.BOOKSHELF = { open, BOOKS };
  // 上方按鈕列加「📚 書櫃」（放在圖鑑前面）
  const hud = document.querySelector('.hud'), ref = document.getElementById('bBook');
  if (hud && !document.getElementById('bShelf')) {
    const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'bShelf'; b.textContent = '📚 書櫃'; b.onclick = open;
    if (ref) hud.insertBefore(b, ref); else hud.appendChild(b);
  }
})();
