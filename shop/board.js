// 喵喵鎮小店長｜開始畫面的「人次看板」與斑斑工作室連結（2026-12-02）
// 人次＝GoatCounter 記到的 /shop/ 頁面瀏覽次數（不放 cookie、不辨識個人）。
(function () {
  const st = document.querySelector('.start'); if (!st || document.getElementById('stFoot')) return;
  const pill = 'display:inline-flex;align-items:center;gap:4px;background:rgba(255,248,236,.92);color:#4a3a30;border-radius:999px;padding:6px 14px;font-size:15px;font-weight:900;box-shadow:0 4px 0 rgba(74,58,48,.18);text-decoration:none;white-space:nowrap';
  const bar = document.createElement('div'); bar.id = 'stFoot';
  bar.style.cssText = 'position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;padding:0 10px;z-index:2';
  bar.innerHTML = `<span id="vc" hidden style="${pill}">👀 已有 <b id="vcn" style="color:#ef6351;font-size:17px"></b> 人次來玩</span>
    <a id="toSite" href="https://banbanstudio.github.io/" target="_blank" rel="noopener" style="${pill}">🐾 斑斑工作室｜看更多書和遊戲 ↗</a>`;
  st.appendChild(bar);
  bar.addEventListener('pointerdown', e => e.stopPropagation());
  bar.querySelector('#toSite').addEventListener('click', () => { try { window.gcEvent && gcEvent('shop-to-site'); } catch (e) {} });
  try {
    if (location.hostname.indexOf('github.io') >= 0) fetch('https://chengyu.goatcounter.com/counter/' + encodeURIComponent('/shop/') + '.json')
      .then(r => r.ok ? r.json() : null).then(d => {
        const n = d && parseInt(String(d.count).replace(/\D/g, ''), 10); if (!n) return;
        bar.querySelector('#vcn').textContent = n.toLocaleString(); bar.querySelector('#vc').hidden = false;
      }).catch(() => {});
  } catch (e) {}
})();
