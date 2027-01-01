/* 斑斑工作室 中英切換（首頁與子頁共用）2026-12-15
   用法：在 <head> 裡同步載入這支檔案（要在 <body> 之前），再載入 css/i18n.css。
   - 元素的中文寫在 HTML，英文寫在 data-en（innerHTML）；屬性用 data-en-alt／data-en-title／data-en-aria-label／
     data-en-href／data-en-download／data-en-placeholder／data-en-content（例：<meta name=description>）。
   - <title data-en="..."> 也會跟著換。
   - 語言存在 localStorage「bblang」（全站共用）；沒存過就看 navigator.language（zh 開頭用中文，其他英文）；搜尋引擎爬蟲一律中文。
   - JS 產生的文字用 T('中文','English')；語言切換時要重畫的東西用 bbOnLang(fn) 註冊。
   - 切換鈕：<button class="lang" id="langBtn" type="button">…</button>，DOM 載入後自動綁定。 */
(function(){
 var l;try{l=localStorage.getItem('bblang')}catch(e){}
 /* 搜尋引擎爬蟲（Googlebot 等）一律看中文版，避免 Google 收錄成英文標題（2027-01-01） */
 var bot=/bot|crawl|spider|slurp|Google-InspectionTool|Lighthouse|facebookexternalhit/i.test(navigator.userAgent||'');
 if(bot)l='zh';
 else if(l!=='zh'&&l!=='en')l=/^zh/i.test(navigator.language||'')?'zh':'en';
 window.LANG=l;var h=document.documentElement;h.lang=l==='en'?'en':'zh-Hant';h.classList.add('l-'+l);
 setTimeout(function(){h.classList.add('i18n')},2500);
 window.T=function(zh,en){return window.LANG==='en'?en:zh};
 window.bbHooks=window.bbHooks||[];
 window.bbOnLang=function(f){window.bbHooks.push(f)};
 var ATTR=['alt','title','aria-label','href','download','placeholder','content'];
 function cam(a){return a.replace(/-(.)/g,function(_,c){return c.toUpperCase()})}
 window.applyLang=function(n){if(n)window.LANG=n;var en=window.LANG==='en';
  h.lang=en?'en':'zh-Hant';h.classList.remove('l-zh','l-en');h.classList.add('l-'+window.LANG);
  document.querySelectorAll('[data-en]').forEach(function(el){if(el.dataset.zh==null)el.dataset.zh=el.innerHTML;var v=en?el.dataset.en:el.dataset.zh;if(el.tagName==='TITLE')el.textContent=v;else el.innerHTML=v});
  ATTR.forEach(function(a){var k='en'+cam('-'+a),z='zh'+cam('-'+a);document.querySelectorAll('[data-en-'+a+']').forEach(function(el){if(el.dataset[z]==null)el.dataset[z]=el.getAttribute(a)||'';var v=en?el.dataset[k]:el.dataset[z];v?el.setAttribute(a,v):el.removeAttribute(a)})});
  window.bbHooks.forEach(function(f){try{f(window.LANG)}catch(e){console.error(e)}});
  h.classList.add('i18n')};
 /* 給 JS 建出來的元素設定雙語屬性，之後切換也會跟著換 */
 window.bbAttr=function(el,a,zh,en){el.setAttribute('data-zh-'+a,zh);el.setAttribute('data-en-'+a,en);el.setAttribute(a,window.LANG==='en'?en:zh);return el};
 function init(){window.applyLang();var b=document.getElementById('langBtn');
  if(b)b.addEventListener('click',function(){var n=window.LANG==='en'?'zh':'en';try{localStorage.setItem('bblang',n)}catch(e){}window.applyLang(n);try{window.gcEvent&&gcEvent('語言/'+n)}catch(e){}})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
