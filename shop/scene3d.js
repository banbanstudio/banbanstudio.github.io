// 喵喵鎮小店長：3D 場景（Three.js，卡通渲染）
(function(){
'use strict';
const T=window.THREE;
let R,scene,cam,el,W=1,H=1,clock=new T.Clock(),gT=0;
const world=new T.Group(), dyn=new T.Group();
const actors=new Map();
let GRAD, sun, hemi, sky, rain=null, snow=null, wxNow='', bldKey='', dishSprites=[], shelfKey='', winMats=[], celebrateT=0, confetti=null;
const CAMT=new T.Vector3(0,1.8,1.8);let CAML=CAMT.clone(); /* 2026-11-27：放大小店；背景風景圖拉近到店後方（半徑36→19），省掉中間草地 */
let camBase=new T.Vector3(0,7,15);

// ---------- 工具 ----------
function grad(){const d=new Uint8Array([70,150,255]);const t=new T.DataTexture(d,3,1,T.RedFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t;}
const MC={};
function mat(c,o){const k=c+JSON.stringify(o||{});if(MC[k])return MC[k];const m=new T.MeshToonMaterial(Object.assign({color:c,gradientMap:GRAD},o||{}));MC[k]=m;return m;}
function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);return o;}
function box(w,h,d,c,x,y,z,o){return mesh(new T.BoxGeometry(w,h,d),typeof c==='string'?mat(c,o):c,x,y,z);}
function sph(r,c,x,y,z,ws=18,hs=14){return mesh(new T.SphereGeometry(r,ws,hs),typeof c==='string'?mat(c):c,x,y,z);}
function cyl(rt,rb,h,c,x,y,z,s=16){return mesh(new T.CylinderGeometry(rt,rb,h,s),typeof c==='string'?mat(c):c,x,y,z);}
function cone(r,h,c,x,y,z,s=16){return mesh(new T.ConeGeometry(r,h,s),typeof c==='string'?mat(c):c,x,y,z);}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
function signTex(text,o={}){return canvasTex(512,128,(x,w,h)=>{x.fillStyle=o.bg||'#8d5a32';rr(x,4,4,w-8,h-8,22);x.fill();x.lineWidth=8;x.strokeStyle=o.border||'#f6d18b';x.stroke();
  x.fillStyle=o.fg||'#fff3c4';x.font='900 '+(o.size||62)+'px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';x.textAlign='center';x.textBaseline='middle';
  if(o.glow){x.shadowColor=o.glow;x.shadowBlur=18;}/* 2026-11-28：字太長自動縮小，招牌字不會超出框 */const sz0=o.size||62,tw=x.measureText(text).width,mx=w-44;if(tw>mx)x.font='900 '+Math.floor(sz0*mx/tw)+'px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';x.fillText(text,w/2,h/2+4);});}
function emojiTex(e,sz=128,label){
  if(String(e).charAt(0)==='<'){ /* 2026-12-02：圖示是圖片（<img src>）時，先畫價錢標籤，圖載入後再補畫 */
    const src=(String(e).match(/src="([^"]+)"/)||[])[1],c=document.createElement('canvas');c.width=sz;c.height=label?sz*1.3:sz;const x=c.getContext('2d'),w=c.width;
    if(label){x.textAlign='center';x.textBaseline='middle';x.font='900 '+(sz*.22)+'px sans-serif';x.fillStyle='#8d5a32';rr(x,w*.18,sz*1.02,w*.64,sz*.26,10);x.fill();x.fillStyle='#fff';x.fillText(label,w/2,sz*1.15);}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    if(src){const im=new Image();im.onload=()=>{x.drawImage(im,sz*.08,sz*.08,sz*.84,sz*.84);t.needsUpdate=true;};im.src=src;}
    return t;}
  return canvasTex(sz,label?sz*1.3:sz,(x,w,h)=>{x.font=(sz*.78)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,w/2,sz/2+4);
  if(label){x.font='900 '+(sz*.22)+'px sans-serif';x.fillStyle='#8d5a32';rr(x,w*.18,sz*1.02,w*.64,sz*.26,10);x.fill();x.fillStyle='#fff';x.fillText(label,w/2,sz*1.15);}});}
/* 2026-11-28：還沒有 GPT 圖的角色＝表情符號當頭＋程式畫的身體（有手有腳），不再只有一顆頭 */
const FACEEMO=/^(🐶|🐱|🐭|🐹|🐰|🦊|🐻|🐼|🐨|🐯|🦁|🐮|🐷|🐸|🐵|🐔|🐧|🐺|🐗|🐴|🦄|🐲|🐻‍❄️|🐙)/u;
function chibiTex(e,tool){const W=256,Hh=420;return canvasTex(W,Hh,(x,w,h)=>{
  const o=document.createElement('canvas');o.width=o.height=96;const ox=o.getContext('2d');ox.font='80px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ox.textAlign='center';ox.textBaseline='middle';ox.fillText(e,48,52);
  let r=0,g=0,b=0,n=0;try{const d=ox.getImageData(0,0,96,96).data;for(let i=0;i<d.length;i+=4){if(d[i+3]>200){const l=d[i]+d[i+1]+d[i+2];if(l>60&&l<720){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}}}}catch(_){}
  const c=n?[r/n,g/n,b/n].map(v=>Math.round(v)):[200,160,120];const col='rgb('+c+')',dk='rgb('+c.map(v=>Math.round(v*.72))+')',lt='rgb('+c.map(v=>Math.round(v+(255-v)*.6))+')';
  x.lineWidth=6;x.strokeStyle=dk;
  // 腳
  x.fillStyle=dk;[[w*.36],[w*.64]].forEach(([fx])=>{x.beginPath();x.ellipse(fx,h-26,30,20,0,0,Math.PI*2);x.fill();});
  // 身體
  x.fillStyle=col;x.beginPath();x.ellipse(w/2,h-120,82,100,0,0,Math.PI*2);x.fill();x.stroke();
  x.fillStyle=lt;x.beginPath();x.ellipse(w/2,h-108,50,66,0,0,Math.PI*2);x.fill();
  // 手
  x.fillStyle=col;[-1,1].forEach(sd=>{x.save();x.translate(w/2+sd*80,h-150);x.rotate(sd*.5);x.beginPath();x.ellipse(0,0,22,46,0,0,Math.PI*2);x.fill();x.stroke();x.restore();});
  if(tool){x.font='78px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tool,w/2+70,h-150);}
  // 頭
  x.font='210px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,w/2,118);});}
function sprite(tex,s){const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sp.scale.set(s,s*(tex.image.height/tex.image.width),1);return sp;}
function blobShadow(r){const m=new T.Mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.18,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.02;return m;}

// ---------- GPT 背景圖（有圖就用，沒有就用程式畫的） ----------
const BG={}; const TL=new T.TextureLoader();
function loadBG(name,cb){ const ok=t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;BG[name]=t;cb&&cb(t);};
  TL.load('bg/'+name+'.webp',ok,undefined,()=>TL.load('bg/'+name+'.png',ok,undefined,()=>{})); }
function rep2(t,x,y){const c=t.clone();c.wrapS=c.wrapT=T.RepeatWrapping;c.repeat.set(x,y);c.needsUpdate=true;return c;}
// ---------- 角色設定 ----------
const CH={
  banban:{sp:'cat',c:'#b07a4a',b:'#f6e3c6',pat:'tabby',s:'#6b4423',acc:['apron','scarf'],fur:1},
  xiaodou:{sp:'cat',c:'#f5ecdd',b:'#fffaf2',pat:'point',s:'#8a6a52',acc:['bow','dress'],eye:'#3b7bd6'},
  dingding:{sp:'cat',c:'#f0a050',b:'#fff4e6',pat:'tabby',s:'#d27a2c',acc:['bowtie']},
  feifei:{sp:'cat',c:'#d9c2a0',b:'#fbf3e6',pat:'tabby',s:'#a58660',acc:['jacket'],fur:1},
  laicai:{sp:'cat',c:'#7f8792',b:'#a9b0b9',pat:'',acc:['redcoat'],eye:'#d9a21b'},
  dudu:{sp:'cat',c:'#ffffff',b:'#ffffff',pat:'calico',acc:['overalls2'],small:1},
  axian:{sp:'cat',c:'#f1e4cf',b:'#fbf3e6',pat:'point',s:'#5a3b26',acc:['overalls'],eye:'#3b7bd6'},
  zhaocai:{sp:'cat',c:'#ffffff',b:'#ffffff',pat:'calico',acc:['bell'],old:1},
  shiba:{sp:'dog',c:'#e0a060',b:'#fff2df',acc:['tie']},
  bear:{sp:'bear',c:'#8b5a3c',b:'#d9b48f',acc:['hat']},
  bunny:{sp:'bunny',c:'#ffffff',b:'#ffe9ef',acc:['bow']},
  panda:{sp:'panda',c:'#ffffff',b:'#ffffff',acc:[]},
  turtle:{sp:'turtle',c:'#7fbf6a',b:'#e9e2a8',acc:['cane']},
  peacock:{sp:'bird',c:'#2f7fd6',b:'#9fe3ff',acc:['fan','sunglass']},
  fox:{sp:'fox',c:'#f08a3a',b:'#fff4e6',acc:['robe']}
};

// ---------- 臉（可變表情） ----------
function drawFace(a){
  const x=a.fctx,cfg=a.cfg,sp=cfg.sp,m=a.mood,bl=a.blink,fr=a.chomp;x.clearRect(0,0,256,256);
  const E=[[86,122],[170,122]];
  if(cfg.pat==='point'&&sp==='cat'){const g=x.createRadialGradient(128,150,10,128,150,95);g.addColorStop(0,cfg.s);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(128,150,95,80,0,0,7);x.fill();}
  if(sp==='panda'){x.fillStyle='#222';E.forEach(([ex,ey],i)=>{x.beginPath();x.ellipse(ex,ey+4,30,36,i?-.4:.4,0,7);x.fill();});}
  if(sp==='bird'){x.fillStyle='#fff';E.forEach(([ex,ey])=>{x.beginPath();x.arc(ex,ey,26,0,7);x.fill();});}
  const ink=(sp==='panda')?'#fff':'#2b2220', iris=cfg.eye||'#2b2220';
  x.lineCap='round';x.lineJoin='round';
  const blush=['happy','cheer','eat','love','wow','shy'].includes(m);
  if(blush){x.fillStyle='rgba(255,120,140,.55)';[[62,160],[194,160]].forEach(([bx,by])=>{x.beginPath();x.ellipse(bx,by,20,12,0,0,7);x.fill();});}
  // eyes
  const drawEye=(ex,ey,i)=>{
    x.strokeStyle=ink;x.fillStyle=ink;x.lineWidth=9;
    if(bl&&!['happy','cheer','eat','love'].includes(m)){x.beginPath();x.moveTo(ex-16,ey);x.quadraticCurveTo(ex,ey+8,ex+16,ey);x.stroke();return;}
    if(m==='happy'||m==='cheer'||m==='eat'){x.beginPath();x.moveTo(ex-17,ey+6);x.quadraticCurveTo(ex,ey-16,ex+17,ey+6);x.stroke();return;}
    if(m==='love'){x.fillStyle='#ff3d6e';x.beginPath();x.moveTo(ex,ey+16);x.bezierCurveTo(ex-30,ey-4,ex-12,ey-26,ex,ey-10);x.bezierCurveTo(ex+12,ey-26,ex+30,ey-4,ex,ey+16);x.fill();return;}
    if(m==='sleep'){x.beginPath();x.moveTo(ex-15,ey+2);x.lineTo(ex+15,ey+2);x.stroke();return;}
    if(m==='dizzy'){x.lineWidth=6;x.beginPath();for(let k=0;k<14;k++){const a2=k*.9,r=2+k*1.1;x.lineTo(ex+Math.cos(a2)*r,ey+Math.sin(a2)*r);}x.stroke();return;}
    const big=(m==='wow')?1.3:1, ry=(m==='wait')?13:21*big, rx=15*big;
    x.fillStyle=iris;x.beginPath();x.ellipse(ex,ey+(m==='wait'?6:0),rx,ry,0,0,7);x.fill();
    if(m==='wait'){x.fillStyle=a.lidColor;x.fillRect(ex-20,ey-22,40,18);}
    x.fillStyle='#fff';x.beginPath();x.arc(ex+5,ey-7*(m==='wait'?0:1),5.5*big,0,7);x.fill();x.beginPath();x.arc(ex-5,ey+7,2.8*big,0,7);x.fill();
    if(m==='wow'){x.fillStyle='#ffe066';x.font='22px sans-serif';x.fillText('✦',ex-8,ey-2);}
    if(m==='angry'||m==='cook'){x.strokeStyle=ink;x.lineWidth=8;x.beginPath();const s=i?-1:1;x.moveTo(ex-18*s,ey-34+(m==='angry'?-6:0));x.lineTo(ex+14*s,ey-24+(m==='angry'?6:0));x.stroke();}
    if(m==='sad'){x.strokeStyle=ink;x.lineWidth=7;x.beginPath();const s=i?-1:1;x.moveTo(ex-16*s,ey-26);x.lineTo(ex+14*s,ey-34);x.stroke();}
  };
  E.forEach(([ex,ey],i)=>drawEye(ex,ey,i));
  // nose / mouth
  const my=168;x.strokeStyle=ink==='#fff'?'#2b2220':ink;x.lineWidth=7;
  if(sp==='bird'){x.fillStyle='#ffb020';x.beginPath();x.moveTo(110,150);x.lineTo(146,150);x.lineTo(128,182);x.closePath();x.fill();if(['happy','cheer','wow','eat'].includes(m)||(m==='eat'&&fr)){x.fillStyle='#c2410c';x.fillRect(116,158,24,5);}}
  else{
    x.fillStyle=sp==='cat'||sp==='bunny'?'#ff8fa3':'#3a2a22';x.beginPath();
    if(sp==='dog'||sp==='bear'||sp==='panda'||sp==='fox'){x.ellipse(128,150,13,9,0,0,7);}else{x.moveTo(118,146);x.lineTo(138,146);x.lineTo(128,157);x.closePath();}x.fill();
    x.strokeStyle='#3a2a22';
    const open=(m==='happy'||m==='cheer'||m==='wow'||(m==='eat'&&fr));
    if(open){x.fillStyle='#b5273b';x.beginPath();x.moveTo(108,my-6);x.quadraticCurveTo(128,my+(m==='wow'?36:30),148,my-6);x.closePath();x.fill();x.fillStyle='#ff8fa3';x.beginPath();x.ellipse(128,my+10,9,6,0,0,7);x.fill();}
    else if(m==='angry'||m==='sad'){x.beginPath();x.moveTo(108,my+10);x.quadraticCurveTo(128,my-8,148,my+10);x.stroke();}
    else if(m==='wait'||m==='cook'||m==='sleep'){x.beginPath();x.moveTo(114,my+2);x.lineTo(142,my+2);x.stroke();}
    else{x.beginPath();x.moveTo(108,my-4);x.quadraticCurveTo(118,my+8,128,my-2);x.quadraticCurveTo(138,my+8,148,my-4);x.stroke();}
    if(sp==='cat'||sp==='fox'){x.lineWidth=3;x.strokeStyle='rgba(60,40,30,.55)';[[-1],[1]].forEach(([s])=>{for(let k=-1;k<=1;k++){x.beginPath();x.moveTo(128+s*44,152+k*9);x.lineTo(128+s*92,146+k*16);x.stroke();}});}
  }
  if(m==='angry'){x.strokeStyle='#e0323c';x.lineWidth=7;const cx=200,cy=60;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy])=>{x.beginPath();x.moveTo(cx+dx*6,cy+dy*6);x.lineTo(cx+dx*20+dy*6,cy+dy*20+dx*6);x.stroke();});}
  if(m==='wait'){x.fillStyle='#7cc7ff';x.beginPath();x.moveTo(206,74);x.quadraticCurveTo(222,104,206,108);x.quadraticCurveTo(190,104,206,74);x.fill();}
  if(m==='sad'){x.fillStyle='#7cc7ff';x.beginPath();x.ellipse(80,150,6,10,0,0,7);x.fill();}
  if(m==='sleep'){x.fillStyle='#4c8fd6';x.font='900 34px sans-serif';x.fillText('z',196,80);x.font='900 24px sans-serif';x.fillText('z',220,56);}
  a.ftex.needsUpdate=true;
}

function furTex(cfg){return canvasTex(256,128,(x,w,h)=>{x.fillStyle=cfg.c;x.fillRect(0,0,w,h);
  if(cfg.pat==='tabby'){x.strokeStyle=cfg.s;x.globalAlpha=.75;x.lineWidth=11;for(let i=0;i<9;i++){const u=110+i*17;x.beginPath();x.moveTo(u,8);x.quadraticCurveTo(u+10,h*.45,u-4,h*.8);x.stroke();}x.globalAlpha=1;}
  if(cfg.pat==='calico'){[['#f0a050',150,40,34],['#3a2f2a',200,70,26],['#f0a050',30,30,22],['#3a2f2a',236,24,18]].forEach(([c,X,Y,r])=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,r*1.3,r,0,0,7);x.fill();});}
  x.fillStyle=cfg.b;x.beginPath();x.ellipse(64,86,34,46,0,0,7);x.fill();});}
function headTex(cfg){return canvasTex(256,128,(x,w,h)=>{x.fillStyle=cfg.c;x.fillRect(0,0,w,h);
  if(cfg.pat==='tabby'){x.strokeStyle=cfg.s;x.lineWidth=8;x.globalAlpha=.8;[54,64,74].forEach(u=>{x.beginPath();x.moveTo(u,10);x.lineTo(u,34);x.stroke();});for(let i=0;i<6;i++){const u=120+i*20;x.beginPath();x.moveTo(u,6);x.lineTo(u+4,50);x.stroke();}x.globalAlpha=1;}
  if(cfg.pat==='calico'){x.fillStyle='#f0a050';x.beginPath();x.ellipse(34,30,26,20,0,0,7);x.fill();x.fillStyle='#3a2f2a';x.beginPath();x.ellipse(96,26,22,16,0,0,7);x.fill();}
  if(cfg.sp==='fox'||cfg.sp==='dog'){x.fillStyle=cfg.b;x.beginPath();x.ellipse(64,92,40,34,0,0,7);x.fill();}
  if(cfg.sp==='bear'){x.fillStyle=cfg.b;x.beginPath();x.ellipse(64,90,30,24,0,0,7);x.fill();}});}

// ---------- GPT 角色立繪（有圖就用立繪；沒有的動物才用程式模型） ----------
const STK={}, EXPR={}, EMO={angry:'💢',wait:'💦',wow:'✨',eat:'😋',love:'❤️',cheer:'🎉',sad:'💧',cook:'🔥',sleep:'💤'};
const EMOT={}; function emoT(e){return EMOT[e]||(EMOT[e]=emojiTex(e,96));}
['banban','xiaodou','dingding','feifei','laicai','dudu','axian','zhaocai'].forEach(k=>{STK[k]=TL.load('img/'+k+'.webp',t=>{t.colorSpace=T.SRGBColorSpace;});});
const NPCK=['shiba','bear','bunny','panda','turtle','peacock','fox','squirrel','hedgehog','lamb','otter','penguin','raccoon','koala','owl','hippo','lion'];
/* 2026-11-28：員工也用書裡角色的立繪；沒有圖之前用表情符號立牌 */
const ARTV='20261128d'; /* 新圖上線時改這個，避開瀏覽器舊的「找不到圖」快取 */
const STAFFWHO=['mama','bobo','magpie','amei','juzi','duantui','parrot','police','baba','ama','amian','xiaohei','xiaoliu','xiaolan'];
STAFFWHO.forEach(k=>{STK[k]=TL.load('img/'+k+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;t.userData.ok=1;},undefined,()=>{});});
const emoOf=k=>{try{if(typeof NPCS!=='undefined'&&NPCS[k])return NPCS[k].e;if(typeof STAFF!=='undefined'){const s=Object.values(STAFF).find(x=>x.who===k);if(s)return s.e;}}catch(e){}return '🐾';};
const toolOf=k=>{try{if(typeof STAFF!=='undefined'){const s=Object.values(STAFF).find(x=>x.who===k);if(s)return s.t||'';}}catch(e){}return '';};
/* 走路兩格：有 GPT 畫的走路圖就左右腳輪流換 */
const WALKT={}; function walkTex(k,f){const id=k+'_'+f; if(WALKT[id]!==undefined)return WALKT[id]; WALKT[id]=null; TL.load('img/walk/'+id+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;WALKT[id]=t;},undefined,()=>{WALKT[id]=false;}); return null;}
NPCK.forEach(k=>{const tx=TL.load('img/npc/'+k+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;t.userData.ok=1;},undefined,()=>{});STK[k]=tx;});
const LOADK=new Set([...NPCK,...STAFFWHO]);
function exprTex(key,m){const id=key+'_'+m; if(EXPR[id]!==undefined)return EXPR[id]; EXPR[id]=null; TL.load('img/expr/'+id+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;EXPR[id]=t;},undefined,()=>{EXPR[id]=false;}); return null;}
const LEGH=.2;function partGeo(x0,x1,y0,y1){const g=new T.PlaneGeometry(x1-x0,y1-y0);g.translate((x0+x1)/2,(y0+y1)/2,0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,x0+.5+uv.getX(i)*(x1-x0),y0+uv.getY(i)*(y1-y0));return g;}
function makeSpriteActor(key){
  const g=new T.Group(), inner=new T.Group(); g.add(inner); g.add(blobShadow(.75));
  const mat0=new T.MeshBasicMaterial({map:STK[key],transparent:true,alphaTest:.05,side:T.DoubleSide}); const sp=new T.Mesh(partGeo(-.5,.5,LEGH-.03,1),mat0); inner.add(sp);
  /* 2026-11-28：腳分成左右兩塊，走路時左右腳輪流抬起往前踩 */const legL=new T.Mesh(partGeo(-.5,0,0,LEGH+.004),mat0),legR=new T.Mesh(partGeo(0,.5,0,LEGH+.004),mat0);sp.add(legL,legR);
  const badge=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false})); badge.center.set(.5,0); badge.scale.set(.7,.7,1); badge.visible=false; inner.add(badge);
  const dummy=()=>({visible:false}); const A={chefhat:dummy(),straw:dummy(),crown:dummy(),glasses:dummy(),pan:dummy(),tray:dummy()};
  return {key,sprite:sp,legL,legR,badge,g,inner,A,cfg:CH[key]||{},mood:'normal',pos:g.position,target:null,speed:2.4,faceY:0,act:null,actT:0,phase:Math.random()*10,onArrive:null,H:key==='zhaocai'?2.4:2.9,flip:1,paws:[],legs:[],tail:{rotation:{}}};
}
function updSprite(a,dt,t){
  if(a.actT>0){a.actT-=dt;if(a.actT<=0)a.act=null;}
  let walking=false;
  if(a.target){const d=new T.Vector3().subVectors(a.target,a.pos);d.y=0;const L=d.length();
    if(L>.05){walking=true;const st=Math.min(L,a.speed*dt);a.pos.addScaledVector(d.normalize(),st);if(Math.abs(d.x)>.02)a.flip=d.x>0?-1:1;}
    else{a.target=null;const cb=a.onArrive;a.onArrive=null;if(cb)cb(a);}}
  const m=a.act||a.mood, ph=t+a.phase, tex=a.sprite.material.map, img=tex&&tex.image;
  const wf=(walking&&!a.emo)?walkTex(a.key,1+(Math.floor((ph*9)/Math.PI)%2)):null;
  const ex=(m!=='normal'&&!a.emo&&!walking)?exprTex(a.key,m):null; const want=(wf&&walkTex(a.key,1)&&walkTex(a.key,2))?wf:(ex||(a.emo?STK['emo_'+a.key]:STK[a.key]));
  if(a.emo&&STK[a.key]&&STK[a.key].userData.ok){a.emo=0;a.H=a.key==='zhaocai'?2.4:2.9;} /* 2026-11-28：GPT 圖載入完成就從暫代圖換成正式圖 */
  if(a.emo&&a.key!==a._k0){a._k0=a.key;} if(a.sprite.material.map!==want){a.sprite.material.map=want;a.sprite.material.needsUpdate=true;}
  const im=want&&want.image; const asp=im&&im.width?im.width/im.height:.62;
  let sy=1,sx=1,y=0,rot=0,x=0;
  if(walking){/* 2026-11-28：走路＝左右腳輪流抬起往前踩，身體跟著一步一步輕輕起伏、微微前傾 */const c=Math.sin(ph*8),s2=Math.abs(c);y=s2*.07;sy=1-(1-s2)*.025;rot=a.flip*.05;if(a.legL){a.legL.position.set(c*.03,Math.max(0,c)*.035,.002);a.legL.rotation.z=-Math.max(0,c)*.12;a.legR.position.set(-c*.03,Math.max(0,-c)*.035,.002);a.legR.rotation.z=Math.max(0,-c)*.12;}}
  else if(m==='cheer'||m==='love'){y=Math.abs(Math.sin(ph*9))*.5;sy=1+Math.sin(ph*18)*.04;}
  else if(m==='happy'||m==='wow'){rot=Math.sin(ph*4)*.06;y=m==='wow'?Math.abs(Math.sin(ph*8))*.15:0;}
  else if(m==='angry'){x=Math.sin(ph*40)*.05;y=Math.max(0,Math.sin(ph*6))*.08;sy=.97;}
  else if(m==='wait'){rot=Math.sin(ph*1.6)*.08;}
  else if(m==='eat'){sy=1+Math.max(0,Math.sin(ph*10))*.05;rot=Math.sin(ph*5)*.04;}
  else if(m==='cook'){y=Math.abs(Math.sin(ph*14))*.06;rot=Math.sin(ph*14)*.05;}
  else if(m==='sad'){sy=.95;rot=.05;}
  else {sy=1+Math.sin(ph*2.2)*.025;sx=1-Math.sin(ph*2.2)*.015;}
  if(!walking&&a.legL){a.legL.position.set(0,0,.002);a.legR.position.set(0,0,.002);a.legL.rotation.z=a.legR.rotation.z=0;}
  const H=a.H*(a.g.userData.s||1); /* 2026-11-28：側面走路圖本身朝右，往右走不要翻面 */const sideW=!!(wf&&want===wf);a.sprite.scale.set(H*asp*sx*(sideW?-a.flip:a.flip),H*sy,1);if(sideW&&a.legL){a.legL.position.set(0,0,.002);a.legR.position.set(0,0,.002);a.legL.rotation.z=a.legR.rotation.z=0;} /* 2026-11-28：站在櫃檯後面的員工墊高，不被櫃檯擋住 */const lw=(a.staff&&a.pos.z<POS.counterZ-.3&&Math.abs(a.pos.x)<5.2)?(a.emo?.7:.35):0;a._lv=(a._lv||0)+(lw-(a._lv||0))*Math.min(1,dt*6);y+=a._lv; a.sprite.position.set(x,y,0);/* 2026-11-28：走路時身體轉向前進方向（還沒有側面走路圖時），不再正面橫著滑 */const ryW=(walking&&want!==wf)?-a.flip*.4:0;a._ry=(a._ry||0)+(ryW-(a._ry||0))*Math.min(1,dt*8); a.sprite.rotation.set(0,a._ry,rot);
  const e=ex?null:EMO[m]; a.badge.visible=!!e; if(e){a.badge.material.map=emoT(e);a.badge.material.needsUpdate=true;a.badge.position.set(H*asp*.42,H*.86+y+Math.sin(ph*5)*.06,0.01);}
}
function makeActor(key,opt={}){
  if(STK[key]&&(!LOADK.has(key)||STK[key].userData.ok))return makeSpriteActor(key);
  if(!CH[key]){const em='emo_'+key;const eo=emoOf(key),hd=FACEEMO.test(eo);if(!STK[em])STK[em]=hd?chibiTex(eo,toolOf(key)):emojiTex(eo,256);const a=makeSpriteActor(em);a.key=key;a.emo=1;a.H=hd?2.6:2.2;return a;}
  const cfg=Object.assign({},CH[key]||CH.banban,opt.cfg||{}); const sp=cfg.sp;
  const g=new T.Group(), inner=new T.Group(); g.add(inner); g.add(blobShadow(.7));
  const sc=cfg.small?.85:cfg.old?.95:1; inner.scale.setScalar(sc);
  const bodyM=new T.MeshToonMaterial({map:furTex(cfg),gradientMap:GRAD});
  const body=mesh(new T.SphereGeometry(.62,22,16),bodyM,0,.78,0);body.scale.set(1.05,1.05,.95);inner.add(body);
  if(sp==='turtle'){const sh=mesh(new T.SphereGeometry(.7,20,14,0,Math.PI*2,0,Math.PI/2),mat('#4f8a3c'),0,.65,-.18);sh.rotation.x=-.5;inner.add(sh);}
  const legC=cfg.pat==='point'?cfg.s:cfg.c;
  const legs=[];[[-.3,.2],[.3,.2],[-.3,-.22],[.3,-.22]].forEach(([lx,lz])=>{const l=sph(.2,legC,lx,.17,lz);l.scale.y=.8;inner.add(l);legs.push(l);});
  const paws=[];[-1,1].forEach(s=>{const p=sph(.17,legC,s*.55,.95,.22);inner.add(p);paws.push(p);});
  // tail
  const tail=new T.Group();tail.position.set(0,.55,-.55);inner.add(tail);
  if(sp==='cat'||sp==='fox'||sp==='dog'){const n=sp==='fox'?7:6;for(let i=0;i<n;i++){const r=(sp==='fox'?.2:.11)*(1-i*.06)+(cfg.fur?.03:0);const s=sph(r,(sp==='fox'&&i>=n-2)?'#ffffff':(cfg.pat==='point'?cfg.s:(cfg.pat==='tabby'&&i%2?cfg.s:cfg.c)),0,i*.13,-Math.sin(i*.35)*.25-i*.04);tail.add(s);}}
  else if(sp==='bunny'||sp==='bear'||sp==='panda'){tail.add(sph(.16,sp==='panda'?'#222':cfg.c,0,0,0));}
  else if(sp==='bird'){const fan=mesh(new T.CircleGeometry(1.1,24,0,Math.PI),new T.MeshBasicMaterial({map:canvasTex(256,128,(x,w,h)=>{for(let i=0;i<14;i++){const a2=Math.PI*i/13;const X=w/2+Math.cos(a2)*-110,Y=h-Math.sin(a2)*110;x.fillStyle='#1f9e6e';x.beginPath();x.ellipse(X,Y,14,22,-a2+Math.PI/2,0,7);x.fill();x.fillStyle='#1d4ed8';x.beginPath();x.arc(X,Y,8,0,7);x.fill();x.fillStyle='#fde047';x.beginPath();x.arc(X,Y,3,0,7);x.fill();}}),transparent:true,side:T.DoubleSide}),0,.4,-.1);tail.add(fan);tail.userData.fan=fan;fan.scale.setScalar(.3);}
  // head
  const head=new T.Group();head.position.set(0,1.78,0);inner.add(head);
  const hm=new T.MeshToonMaterial({map:headTex(cfg),gradientMap:GRAD});
  const hs=mesh(new T.SphereGeometry(.62,24,18),hm);hs.scale.set(1.08,.94,.96);hs.rotation.y=-Math.PI/2+Math.PI/2;head.add(hs);
  hs.rotation.y=0;
  const earC=cfg.pat==='point'?cfg.s:cfg.c;
  if(sp==='cat'||sp==='fox'){[-1,1].forEach(s=>{const e=cone(.2,.36,earC,s*.36,.52,0);e.rotation.z=-s*.35;head.add(e);const ei=cone(.11,.22,'#ffb6c4',s*.35,.5,.07);ei.rotation.z=-s*.35;head.add(ei);});if(cfg.fur){[-1,1].forEach(s=>head.add(sph(.18,cfg.b,s*.55,-.25,.12)));}}
  if(sp==='dog'){[-1,1].forEach(s=>{const e=cone(.18,.3,earC,s*.34,.52,0);e.rotation.z=-s*.3;head.add(e);});}
  if(sp==='bear'){[-1,1].forEach(s=>head.add(sph(.18,cfg.c,s*.42,.44,0)));}
  if(sp==='panda'){[-1,1].forEach(s=>head.add(sph(.18,'#222',s*.42,.44,0)));}
  if(sp==='bunny'){[-1,1].forEach(s=>{const e=mesh(new T.CapsuleGeometry(.12,.55,6,10),mat('#ffffff'),s*.2,.85,0);e.rotation.z=-s*.12;head.add(e);const ei=mesh(new T.CapsuleGeometry(.06,.45,6,8),mat('#ffc2d1'),s*.2,.85,.07);ei.rotation.z=-s*.12;head.add(ei);});}
  if(sp==='bird'){[-.12,0,.12].forEach((dx,i)=>{const f=cyl(.02,.02,.4,'#1d4ed8',dx,.75,0,6);f.rotation.z=dx*2;head.add(f);head.add(sph(.07,'#16a34a',dx*1.8,.95,0));});}
  // face plane
  const fc=document.createElement('canvas');fc.width=fc.height=256;const ftex=new T.CanvasTexture(fc);ftex.colorSpace=T.SRGBColorSpace;
  const face=mesh(new T.PlaneGeometry(1.06,1.06),new T.MeshBasicMaterial({map:ftex,transparent:true}),0,-.02,.6);head.add(face);
  // accessories
  const acc=cfg.acc||[]; const A={};
  if(acc.includes('bow')){const b=new T.Group();b.position.set(.32,.5,.12);[-1,1].forEach(s=>{const c2=cone(.12,.24,'#e0435a',s*.12,0,0,8);c2.rotation.z=s*Math.PI/2;b.add(c2);});b.add(sph(.07,'#c4223a'));head.add(b);}
  if(acc.includes('bowtie')){const b=new T.Group();b.position.set(0,1.18,.5);[-1,1].forEach(s=>{const c2=cone(.1,.2,'#e0435a',s*.1,0,0,8);c2.rotation.z=s*Math.PI/2;b.add(c2);});inner.add(b);}
  if(acc.includes('tie')){const t2=cone(.08,.4,'#2563eb',0,1.0,.58,4);t2.rotation.x=Math.PI+.2;inner.add(t2);}
  if(acc.includes('scarf')){const s2=mesh(new T.TorusGeometry(.42,.09,8,20),mat('#e0435a'),0,1.22,0);s2.rotation.x=Math.PI/2;inner.add(s2);}
  if(acc.includes('bell')){const s2=mesh(new T.TorusGeometry(.4,.06,8,20),mat('#d62828'),0,1.22,0);s2.rotation.x=Math.PI/2;inner.add(s2);inner.add(sph(.1,'#ffc93c',0,1.1,.42));}
  if(acc.includes('apron')){const ap=mesh(new T.CylinderGeometry(.55,.66,.75,20,1,true,-Math.PI/2.6,Math.PI/1.3),mat('#ffffff',{side:T.DoubleSide}),0,.7,.04);inner.add(ap);}
  if(acc.includes('dress')){inner.add(mesh(new T.CylinderGeometry(.5,.75,.6,20,1,true),mat('#f78fb3',{side:T.DoubleSide}),0,.55,0));}
  if(acc.includes('jacket')){inner.add(mesh(new T.CylinderGeometry(.6,.66,.55,20,1,true,Math.PI*.6,Math.PI*1.8),mat('#4c7fc0',{side:T.DoubleSide}),0,.98,0));}
  if(acc.includes('redcoat')){inner.add(mesh(new T.CylinderGeometry(.6,.7,.8,20,1,true),mat('#b4232f',{side:T.DoubleSide}),0,.7,0));}
  if(acc.includes('overalls')||acc.includes('overalls2')){inner.add(mesh(new T.CylinderGeometry(.62,.68,.5,20,1,true),mat(acc.includes('overalls')?'#3b6fb0':'#6aa84f',{side:T.DoubleSide}),0,.55,0));}
  if(acc.includes('robe')){inner.add(mesh(new T.CylinderGeometry(.6,.8,.9,20,1,true),mat('#6b3fa0',{side:T.DoubleSide}),0,.62,0));}
  if(acc.includes('hat')){const h2=new T.Group();h2.position.set(0,.55,0);h2.add(cyl(.5,.5,.05,'#3a2a22',0,0,0));h2.add(cyl(.3,.32,.3,'#3a2a22',0,.17,0));head.add(h2);}
  if(acc.includes('cane')){const c3=cyl(.04,.04,1.2,'#8d5a32',.65,.6,.2,6);inner.add(c3);}
  if(acc.includes('sunglass')){const s3=new T.Group();s3.position.set(0,.08,.62);[-1,1].forEach(s=>s3.add(mesh(new T.CircleGeometry(.14,16),new T.MeshBasicMaterial({color:'#111'}),s*.17,0,0)));s3.visible=false;head.add(s3);A.sg=s3;}
  // dynamic accessories
  A.chefhat=new T.Group();A.chefhat.position.set(0,.55,0);A.chefhat.add(cyl(.33,.33,.35,'#ffffff',0,.15,0));A.chefhat.add(sph(.4,'#ffffff',0,.42,0));A.chefhat.visible=false;head.add(A.chefhat);
  A.straw=new T.Group();A.straw.position.set(0,.5,0);A.straw.add(cyl(.75,.75,.04,'#e8c46a',0,0,0,20));A.straw.add(sph(.38,'#e8c46a',0,.08,0));A.straw.visible=false;head.add(A.straw);
  A.crown=cone(.25,.3,'#ffc93c',0,.68,0,5);A.crown.visible=false;head.add(A.crown);
  A.glasses=new T.Group();A.glasses.position.set(0,.1,.63);[-1,1].forEach(s=>{const t3=mesh(new T.TorusGeometry(.13,.025,6,16),mat('#222'),s*.2,0,0);A.glasses.add(t3);});A.glasses.visible=false;head.add(A.glasses);
  A.pan=new T.Group();A.pan.add(cyl(.22,.18,.06,'#444',0,0,0));A.pan.add(box(.06,.04,.45,'#8d5a32',0,0,-.3));A.pan.position.set(.55,1.05,.5);A.pan.visible=false;inner.add(A.pan);
  A.tray=cyl(.32,.32,.04,'#c0c0c0',-.55,1.25,.3);A.tray.visible=false;inner.add(A.tray);
  const a={key,cfg,g,inner,body,head,legs,paws,tail,A,face,fc,fctx:fc.getContext('2d'),ftex,mood:'normal',blink:0,chomp:0,fk:'',
    lidColor:cfg.pat==='point'?cfg.s:cfg.c,pos:g.position,target:null,speed:2.4,faceY:0,act:null,actT:0,nextBlink:Math.random()*3,phase:Math.random()*10,onArrive:null,remove:false};
  drawFace(a); return a;
}
function setMood(a,m){a.mood=m;}
function act(a,name,dur=1.2){a.act=name;a.actT=dur;}
function updActor(a,dt,t){
  if(a.sprite)return updSprite(a,dt,t);
  // blink
  a.nextBlink-=dt; if(a.nextBlink<0){a.blink=a.blink?0:1;a.nextBlink=a.blink?.12:2+Math.random()*3;}
  const ph=t+a.phase, eating=a.mood==='eat'; a.chomp=eating?(Math.sin(ph*10)>0?1:0):0;
  const m=a.act==='cheer'?'cheer':a.act==='love'?'love':a.act==='angry'?'angry':a.act==='sad'?'sad':a.mood;
  const fk=m+a.blink+a.chomp; if(fk!==a.fk){a.fk=fk;const old=a.mood;a.mood=m;drawFace(a);a.mood=old;}
  if(a.actT>0){a.actT-=dt;if(a.actT<=0)a.act=null;}
  // move
  let walking=false;
  if(a.target){const d=new T.Vector3().subVectors(a.target,a.pos);d.y=0;const L=d.length();
    if(L>.05){walking=true;const st=Math.min(L,a.speed*dt);a.pos.addScaledVector(d.normalize(),st);a.faceY=Math.atan2(d.x,d.z);}
    else{a.target=null;const cb=a.onArrive;a.onArrive=null;if(cb)cb(a);}}
  const want=walking?a.faceY:(a.restY??0); let dy=want-a.g.rotation.y; while(dy>Math.PI)dy-=Math.PI*2; while(dy<-Math.PI)dy+=Math.PI*2; a.g.rotation.y+=dy*Math.min(1,dt*8);
  const I=a.inner; I.position.set(0,0,0); I.rotation.set(0,0,0); a.head.rotation.set(0,0,0);
  const base=a.cfg.small?.85:a.cfg.old?.95:1; I.scale.set(base,base,base);
  a.paws.forEach((p,i)=>{p.position.set((i?1:-1)*.55,.95,.22);});
  a.legs.forEach(l=>l.position.y=.17);
  let wag=1.2, tailAmp=.25;
  if(walking){I.position.y=Math.abs(Math.sin(ph*12))*.14;a.legs.forEach((l,i)=>l.position.y=.17+Math.max(0,Math.sin(ph*12+(i%2?Math.PI:0)))*.12);I.rotation.z=0;I.rotation.x=.06;wag=6;}
  else{
    const br=1+Math.sin(ph*2.2)*.02; I.scale.y=base*br;
    const am=a.act||a.mood;
    if(am==='cheer'||am==='love'){const j=Math.abs(Math.sin(ph*9));I.position.y=j*.45;a.paws.forEach((p,i)=>{p.position.y=1.55+j*.1;p.position.x=(i?1:-1)*.62;});wag=10;tailAmp=.5;}
    else if(am==='happy'||am==='wow'){I.rotation.z=Math.sin(ph*4)*.08;wag=7;tailAmp=.4;if(am==='wow'){I.position.y=Math.abs(Math.sin(ph*8))*.18;}}
    else if(am==='wait'){a.head.rotation.y=Math.sin(ph*1.5)*.5;a.legs[0].position.y=.17+Math.max(0,Math.sin(ph*8))*.08;wag=2;}
    else if(am==='angry'){I.position.x=Math.sin(ph*40)*.05;a.head.rotation.x=.12;wag=12;tailAmp=.15;I.position.y=Math.max(0,Math.sin(ph*6))*.08;}
    else if(am==='sad'){a.head.rotation.x=.3;wag=.5;tailAmp=.1;}
    else if(am==='eat'){a.head.rotation.x=Math.max(0,Math.sin(ph*10))*.25;a.paws[0].position.y=1.1+Math.max(0,Math.sin(ph*10))*.2;wag=4;}
    else if(am==='cook'){a.paws[0].position.y=1.05+Math.abs(Math.sin(ph*14))*.25;a.paws[1].position.y=1.05+Math.abs(Math.cos(ph*14))*.25;a.head.rotation.x=.15;wag=3;}
    else if(am==='sleep'){a.head.rotation.z=.25;I.scale.y=base*(1+Math.sin(ph*1.2)*.04);wag=.4;}
    else {a.head.rotation.y=Math.sin(ph*.6)*.25;a.head.rotation.z=Math.sin(ph*.9)*.05;}
  }
  a.tail.rotation.z=Math.sin(ph*wag)*tailAmp; a.tail.rotation.x=-.2;
  if(a.tail.userData.fan){const f=a.tail.userData.fan;const open=(a.mood==='happy'||a.act==='cheer'||a.mood==='wow')?1:.3;f.scale.setScalar(f.scale.x+(open-f.scale.x)*dt*4);f.position.z=-.1;f.rotation.y=Math.PI;}
  if(a.A.sg)a.A.sg.visible=a.mood==='happy'||a.mood==='normal';
}

// ---------- 場景 ----------
const POS={chef:new T.Vector3(0,0,-.35),counterZ:.8,queueZ:3.4,exitX:11,enterX:11};
function queueSlot(i,n){const gap=Math.min(2.7,13/Math.max(n,1));const side=i%2?1:-1,k=Math.floor(i/2);return new T.Vector3(side*(k+.62)*gap,0,POS.queueZ+k*.12);} // 2026-11-27：中間留給斑斑，客人左右排開不重疊
const SEATP=[];
function seatPos(i){return SEATP[i];}
function buildEnv(){
  const env=new T.Group();
  const ground=mesh(new T.PlaneGeometry(140,120),mat('#9fd06e'),0,0,0);ground.name='ground';ground.rotation.x=-Math.PI/2;env.add(ground);
  const plaza=mesh(new T.PlaneGeometry(26,7.2),mat('#f1e3c4'),0,.01,3);plaza.name='plaza';plaza.rotation.x=-Math.PI/2;env.add(plaza);
  for(let i=-6;i<=6;i++){const t2=mesh(new T.PlaneGeometry(1.9,1.9),mat(i%2?'#ead7b0':'#f6ead0'),i*2,.012,4.6);t2.rotation.x=-Math.PI/2;t2.name='tile';env.add(t2);}
  const road=mesh(new T.PlaneGeometry(140,3.2),mat('#8a8f98'),0,.011,8.6);road.name='road';road.rotation.x=-Math.PI/2;env.add(road);
  for(let i=-10;i<=10;i++){const l=mesh(new T.PlaneGeometry(1.2,.16),mat('#ffffff'),i*3,.02,8.6);l.rotation.x=-Math.PI/2;env.add(l);}
  const tree=(x,z,s=1)=>{const g=new T.Group();g.add(cyl(.18,.24,1.2,'#8d5a32',0,.6,0,8));g.add(sph(.95,'#5cae4a',0,1.7,0,12,10));g.add(sph(.7,'#6cc05a',.45,2.2,.2,12,10));g.position.set(x,0,z);g.scale.setScalar(s);return g;};
  [[-12,-6,1.3],[-9.5,-8,1],[12,-6,1.2],[9.8,-8.5,1.1],[-14,1,1],[14,1.5,1.1],[-16,-3,1.2],[16,-3,1],[-5,-11,1.4],[5,-11,1.3],[0,-13,1.5]].forEach(a=>env.add(tree(...a)));
  const lamp=(x)=>{const g=new T.Group();g.add(cyl(.06,.08,2.6,'#3a3a44',0,1.3,0,8));const b=sph(.22,new T.MeshBasicMaterial({color:'#fff3c4'}),0,2.7,0);g.add(b);winMats.push(b.material);g.position.set(x,0,6.6);return g;};
  [-9,9].forEach(x=>env.add(lamp(x)));
  // clouds
  for(let i=0;i<6;i++){const c=new T.Group();[0,.8,1.6].forEach((dx,k)=>c.add(sph(.8-k*.12,new T.MeshBasicMaterial({color:'#ffffff'}),dx,0,0,10,8)));c.position.set(-15+i*6,6.5+Math.random()*2,-13-Math.random()*3);c.userData.cloud=.3+Math.random()*.3;env.add(c);}
  return env;
}
let back=null, backDusk=null;
function applyBG(){
  const set=(n,t,x,y)=>{const o=envG&&envG.getObjectByName(n);if(o&&t)o.material=new T.MeshToonMaterial({map:rep2(t,x,y),gradientMap:GRAD});};
  set('ground',BG.tex_grass,24,20); set('plaza',BG.tex_plaza,8,2.2); set('road',BG.tex_road,40,1);
  if(BG.tex_plaza&&envG)envG.children.filter(o=>o.name==='tile').forEach(o=>o.visible=false);
  const sk={sun:'sky_day',hot:'sky_hot',rain:'sky_rain',cold:'sky_snow'}[wxNow||'sun'];
  const t=BG[sk]||BG.sky_day;
  if(t){ if(!back){back=mesh(new T.CylinderGeometry(19,19,11.1,64,1,true,Math.PI-1.45,2.9),new T.MeshBasicMaterial({side:T.BackSide,fog:false}),0,4.65,0);world.add(back);
      backDusk=mesh(new T.CylinderGeometry(18.8,18.8,11.1,64,1,true,Math.PI-1.45,2.9),new T.MeshBasicMaterial({side:T.BackSide,fog:false,transparent:true,opacity:0}),0,4.65,0);backDusk.renderOrder=-1;world.add(backDusk);}
    const m=t.clone();m.wrapS=T.MirroredRepeatWrapping;m.repeat.x=-3;m.offset.x=0;m.needsUpdate=true;back.material.map=m;back.material.needsUpdate=true;
    if(BG.sky_dusk){const d=BG.sky_dusk.clone();d.wrapS=T.MirroredRepeatWrapping;d.repeat.x=-3;d.offset.x=0;d.needsUpdate=true;backDusk.material.map=d;backDusk.material.needsUpdate=true;}
    envG&&envG.children.forEach(o=>{if(o.userData.cloud)o.visible=false;}); }
}
function fieldGroup(plots){const g=new T.Group();g.position.set(-10.2,0,-1.5);
  plots.forEach((p,i)=>{const r=Math.floor(i/3),c=i%3;const s=mesh(new T.BoxGeometry(1.3,.18,1.3),BG.tex_soil?new T.MeshToonMaterial({map:BG.tex_soil,gradientMap:GRAD}):mat('#8a5d37'),c*1.5,.09,r*1.5);g.add(s);
    const im=p&&p.img?BG['a_'+p.img]:(!p?BG.a_plot_empty:null); if(im){s.visible=false;const sp3=sprite(im,1.75);sp3.position.set(c*1.5,.55,r*1.5);g.add(sp3);} else if(p&&p.e){const sp2=sprite(emojiTex(p.e,96),.9);sp2.position.set(c*1.5,.65,r*1.5);g.add(sp2);}});return g;}
const ANIE={hen:'🐔',cow:'🐄',duck:'🦆',goat:'🐐',quail:'🐦',sheep:'🐑',bee:'🐝',buffalo:'🐃',alpaca:'🦙',silkworm:'🐛'}, ANITX={};
Object.keys(ANIE).forEach(k=>TL.load('a/ani_'+k+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;ANITX[k]=t;if(typeof G3!=='undefined')G3._pk='';},undefined,()=>{}));
function penGroup(pens){const g=new T.Group();g.position.set(8.2,0,-1.2);if(!pens.length)return g;
  const w=3.6,d=3.2;[[0,-d/2,w,.1],[0,d/2,w,.1],[-w/2,0,.1,d],[w/2,0,.1,d]].forEach(([x,z,ww,dd])=>{g.add(box(ww,.5,dd,'#c49a6c',x,.25,z));});
  const fl=mesh(new T.PlaneGeometry(w,d),mat('#cfe9a0'),0,.02,0);fl.rotation.x=-Math.PI/2;g.add(fl);
  pens.forEach((a,i)=>{if(!a)return;const m=new T.Group();m.position.set(-1.2+(i%3)*1.2,0,-.8+Math.floor(i/3)*1.4);
    const AT=ANITX[a]; if(AT||(a!=='hen'&&a!=='cow')){const sp=sprite(AT||emojiTex(ANIE[a]||'🐾',128),AT?1.1:.8);sp.position.y=AT?.5:.45;m.add(sp);m.userData.bob=Math.random()*6;g.add(m);return;}
    if(a==='cow'){const b=box(.9,.55,.5,'#ffffff',0,.6,0);m.add(b);m.add(box(.35,.3,.3,'#ffffff',.55,.85,0));m.add(sph(.12,'#222',.1,.75,.26));m.add(sph(.1,'#222',-.25,.62,.26));[[-.3,-.15],[.3,-.15],[-.3,.15],[.3,.15]].forEach(([x,z])=>m.add(cyl(.06,.06,.35,'#ffffff',x,.17,z,6)));m.add(box(.15,.1,.2,'#ffb6c4',.73,.8,0));}
    else{m.add(sph(.3,'#ffffff',0,.35,0));m.add(sph(.18,'#ffffff',.2,.62,0));m.add(cone(.06,.14,'#e0323c',.2,.82,0,6));m.add(cone(.05,.12,'#ffb020',.38,.62,0,6).rotateZ(-Math.PI/2));}
    m.userData.bob=Math.random()*6;g.add(m);});return g;}

function building(tier,deco,branches){
  const g=new T.Group(); winMats.length=0;
  const sign=(t,o,w=3.4,h=.85)=>{const m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:signTex(t,o),transparent:true}));return m;};
  const FAC=BG['facade_t'+tier]||(tier>5?BG.facade_t5:null); const facade=(w,h,y,z)=>{const p=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:FAC}),0,y,z);g.add(p);};
  const winM=()=>{const m=new T.MeshBasicMaterial({color:'#bfe6ff'});winMats.push(m);return m;};
  const NAMES=[null,'斑斑小攤','斑斑小店','斑斑食堂','斑斑大飯店','斑斑飲食集團','斑斑飲食（興櫃）','斑斑飲食股份有限公司','斑斑集團（上市）','BANBAN Global','斑斑控股'];
  const neon=!!deco.neon;
  const so=tier>=4?{bg:'#3a2810',fg:'#ffd36b',border:'#ffd36b',glow:'#ffb300'}:neon?{bg:'#2b1d4a',fg:'#ff8fe0',border:'#8be9ff',glow:'#ff8fe0'}:{};
  if(tier===1&&BG.stall_t1){
    /* 2026-12-02：路邊攤改用 GPT 畫的正面小吃車（bg/stall_t1.webp，中間開口透明，斑斑站在裡面）；圖沒載到才用下面程式畫的攤子 */
    const ST=BG.stall_t1, sw=4.6, sh=sw*ST.image.height/ST.image.width;
    const pl=mesh(new T.PlaneGeometry(sw,sh),new T.MeshBasicMaterial({map:ST,alphaTest:.5}),0,sh/2,POS.counterZ+.1);g.add(pl);
    const s=sign(NAMES[1],{bg:'rgba(0,0,0,0)',border:'rgba(0,0,0,0)',fg:'#6b3c1a',size:88},1.72,.43);s.position.set(0,sh*.263,POS.counterZ+.13);g.add(s);
  } else if(tier===1){
    const cart=new T.Group();cart.add(box(4.2,1.1,1.3,'#c98a4b',0,.75,POS.counterZ));cart.add(box(4.4,.12,1.5,'#8d5a32',0,1.36,POS.counterZ));
    [-1.6,1.6].forEach(x=>{const w2=mesh(new T.TorusGeometry(.42,.1,8,18),mat('#5a3b22'),x,.42,POS.counterZ+.7);cart.add(w2);});
    cart.add(cyl(.06,.06,3,'#8d5a32',0,2.7,POS.counterZ-.5,8));
    const umb=mesh(new T.ConeGeometry(2.8,1.1,16,1,true),new T.MeshToonMaterial({map:canvasTex(256,16,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#ffffff':'#ef6351';x.fillRect(i*16,0,16,h);}}),gradientMap:GRAD,side:T.DoubleSide}),0,4.5,POS.counterZ-.5);cart.add(umb);
    const s=sign(NAMES[1],so,2.6,.65);s.position.set(0,1.0,POS.counterZ+.67);cart.add(s);g.add(cart);
    g.add(box(1.4,1,1,'#d9b48f',-3.6,.5,-.4));g.add(box(1.1,.8,.9,'#c49a6c',3.5,.4,-.6));
  }
  if(FAC&&tier>=2){
    const a=FAC.image.width/FAC.image.height, P={2:[8,null,.81,.4,0],3:[10,null,.55,.3,0],4:[null,11.5,.945,.42,0],5:[null,14,.93,.44,.06],6:[null,15,.93,.44,0],7:[null,16,.93,.46,0],8:[null,17,.93,.46,0],9:[null,18,.93,.46,0],10:[null,18,.93,.46,0]}[tier];
    const w=P[0]||P[1]*a, h=P[1]||P[0]/a, d=tier>=4?4:3.6, zc=-.8-d/2;
    g.add(box(w,h,d,tier===3?'#c96a4a':tier===2?'#ffe9c9':'#f4ead8',0,h/2,zc)); g.add(box(w+.3,.3,d+.3,tier===3?'#7a3b2e':tier===2?'#d0573f':'#c9952a',0,h+.15,zc));
    facade(w,h,h/2,-.79);
    const s=sign(NAMES[tier],so,w*P[3],w*P[3]/4);s.position.set(w*P[4],Math.min(h*P[2],4.3),-.76);g.add(s);
    if(tier>=4){const cp=mesh(new T.PlaneGeometry(1.6,3.6),mat('#c62f3a'),0,.02,.8);cp.rotation.x=-Math.PI/2;g.add(cp);}
    if(tier>=8){const tk=mesh(new T.PlaneGeometry(w*.9,.7),new T.MeshBasicMaterial({map:canvasTex(1024,80,(x,W2,H2)=>{x.fillStyle='#111';x.fillRect(0,0,W2,H2);x.font='900 50px sans-serif';x.textBaseline='middle';x.fillStyle='#ff4d4d';x.fillText('MEOWG ▲2.8%   喵喵食品 ▲1.2%   鮪魚航運 ▼0.6%   毛線科技 ▲3.1%',12,H2/2);})}),0,5.6,-.75);tk.userData.ticker=1;g.add(tk);}
    if(tier>=9){const gl=sph(1.3,'#4c8fd6',0,h+2.2,-2.6,24,18);gl.userData.spin=1;g.add(gl);const rg=mesh(new T.TorusGeometry(1.7,.08,8,40),mat('#ffc93c'),0,h+2.2,-2.6);rg.rotation.x=1.2;g.add(rg);
      ['#e0323c','#2563eb','#16a34a','#f59e0b'].forEach((c2,i)=>{const x2=-w/2+.6+i*(w-1.2)/3;g.add(cyl(.05,.05,2.4,'#aaa',x2,h+1.2,-1,6));g.add(mesh(new T.PlaneGeometry(.8,.5),mat(c2,{side:T.DoubleSide}),x2+.4,h+2.1,-1));});}
    if(tier===10){[-9.4,9.4].forEach(x=>{const tw=box(4.5,13,4,'#e9dfcf',x,6.5,-4.5);g.add(tw);for(let y=1.5;y<12.5;y+=1.5)for(let k=-1;k<=1;k++)g.add(mesh(new T.PlaneGeometry(.9,1),winM(),x+k*1.3,y,-2.49));g.add(box(4.7,.4,4.2,'#c9952a',x,13.1,-4.5));});}
    if(tier>=5&&tier<10){[-7.6,7.6].forEach(x=>{g.add(box(4,6,3.6,'#ece0c8',x,3,-3.4));for(let y=1.5;y<6;y+=1.4)for(let k=-1;k<=1;k++)g.add(mesh(new T.PlaneGeometry(.8,.9),winM(),x+k*1.2,y,-1.59));});}
  }
  else if(tier===2){
    g.add(box(8,3.4,3.6,'#ffe9c9',0,1.7,-2.6));
    [1,-1].forEach(d=>{const sl=box(8.8,.22,2.35,'#d0573f',0,3.95,-2.6+d*.98);sl.rotation.x=d*.55;g.add(sl);});const gab=mesh(new T.CylinderGeometry(1.3,1.3,7.9,3),mat('#ffe9c9'),0,3.75,-2.6);gab.rotation.z=Math.PI/2;gab.rotation.x=Math.PI/2;gab.scale.set(1,1,.62);g.add(gab);
    const aw=mesh(new T.PlaneGeometry(8.2,1.4),new T.MeshToonMaterial({map:canvasTex(256,32,(x,w,h)=>{for(let i=0;i<12;i++){x.fillStyle=i%2?'#ffffff':'#ef6351';x.fillRect(i*w/12,0,w/12,h);}}),gradientMap:GRAD,side:T.DoubleSide}),0,3.1,-.45);aw.rotation.x=-1.0;g.add(aw);
    [-2.6,2.6].forEach(x=>g.add(mesh(new T.PlaneGeometry(1.5,1.2),winM(),x,1.9,-.79)));
    if(FAC)facade(8,3.4,1.7,-.79); else g.add(box(1.2,2.1,.1,'#8d5a32',0,1.05,-.78));
    const s=sign(NAMES[2],so);s.position.set(0,3.9,-.7);g.add(s);
  }
  else if(tier===3){
    g.add(box(10,4.4,4,'#c96a4a',0,2.2,-2.8));g.add(box(10.6,.5,4.6,'#7a3b2e',0,4.6,-2.8));g.add(box(9.2,.9,3.6,'#7a3b2e',0,5.2,-2.8));
    [-3.6,-1.8,1.8,3.6].forEach(x=>g.add(mesh(new T.PlaneGeometry(1.3,1.4),winM(),x,2.4,-.79)));
    if(FAC)facade(10,4.4,2.2,-.79); else g.add(box(1.6,2.6,.1,'#5a2a1e',0,1.3,-.78));
    [-4.4,-1,1,4.4].forEach(x=>{const l=sph(.3,new T.MeshBasicMaterial({color:'#ff5b4a'}),x,3.7,-.5);l.userData.sway=Math.random()*5;g.add(l);});
    const s=sign(NAMES[3],so,4,1);s.position.set(0,4.2,-.7);g.add(s);
  }
  else if(tier>=4){
    const hgt=tier===5?13:9, w=tier===5?8:10;
    g.add(box(w,hgt,4,'#f4ead8',0,hgt/2,-3));
    for(let y=3;y<hgt-.5;y+=1.6)for(let x=-w/2+1;x<w/2-.5;x+=1.4)g.add(mesh(new T.PlaneGeometry(.9,1),winM(),x,y,-.99));
    g.add(box(w+.4,.4,4.4,'#c9952a',0,hgt,-3));g.add(box(w+.4,.3,4.4,'#c9952a',0,2.4,-3));
    g.add(box(3.4,.25,1.4,'#c9952a',0,3.1,-1.2));[-1.5,1.5].forEach(x=>g.add(cyl(.08,.08,3.1,'#c9952a',x,1.55,-.6,8)));
    if(FAC)facade(w,hgt,hgt/2,-.985); else g.add(mesh(new T.PlaneGeometry(1.8,2),new T.MeshBasicMaterial({color:'#9fd8ff'}),0,1,-.98));
    const cp=mesh(new T.PlaneGeometry(1.6,3.6),mat('#c62f3a'),0,.02,.8);cp.rotation.x=-Math.PI/2;g.add(cp);
    const s=sign(NAMES[tier],so,tier===5?5:4.4,1.1);s.position.set(0,hgt+.85,-1);g.add(s);
    [-w/2-.3,w/2+.3].forEach(x=>{g.add(cyl(.05,.05,3,'#999',x,hgt+1.5,-1,6));const f=mesh(new T.PlaneGeometry(.9,.55),mat('#ef6351',{side:T.DoubleSide}),x+.45,hgt+2.6,-1);g.add(f);});
    if(tier===5){[-7.5,7.5].forEach(x=>{g.add(box(4,6,3.6,'#ece0c8',x,3,-3.4));for(let y=1.5;y<6;y+=1.4)for(let k=-1;k<=1;k++)g.add(mesh(new T.PlaneGeometry(.8,.9),winM(),x+k*1.2,y,-1.59));});}
  }
  if(tier>=2){const ct=box(Math.min(9,3+ (tier+1)*1.1),1.05,1.1,tier>=3?'#e8d6b4':'#c98a4b',0,.53,POS.counterZ);g.add(ct);g.add(box(Math.min(9.3,3.3+(tier+1)*1.1),.12,1.3,tier>=3?'#f7f1e6':'#8d5a32',0,1.1,POS.counterZ));}
  // tables
  SEATP.length=0; const nT=[0,0,0,4,6,6,6,6,6,6,6][tier];
  for(let i=0;i<nT;i++){const side=i%2?1:-1,row=Math.floor(i/2);const x=side*(6.2+ (row%2)*1.4),z=1.2+row*1.7;
    const tb=new T.Group();tb.add(cyl(.6,.6,.08,'#ffffff',0,.85,0));tb.add(cyl(.07,.07,.8,'#8d5a32',0,.42,0,8));tb.add(cyl(.32,.32,.06,'#8d5a32',0,.03,0,12));tb.position.set(x,0,z);g.add(tb);
    g.add(cyl(.28,.28,.4,'#c96a4a',x+side*.95,.2,z,10));SEATP.push(new T.Vector3(x+side*.95,0,z));}
  // deco
  if(deco.flower&&BG.a_deco_flower)[-4.6,4.6].forEach(x=>{const sp=sprite(BG.a_deco_flower,1.4);sp.position.set(x,.7,.3);g.add(sp);});
  else if(deco.flower)[-4.6,4.6].forEach(x=>{g.add(cyl(.32,.25,.45,'#c96a4a',x,.22,.3,10));for(let k=0;k<4;k++)g.add(sph(.13,['#f78fb3','#ffc93c','#ef6351','#b57be0'][k],x+Math.cos(k*1.6)*.16,.55,.3+Math.sin(k*1.6)*.16,8,6));});
  if(deco.cat){const c=makeActor('zhaocai');c.g.position.set(-3.4,0,1.2);c.H=1.3;c.mood='happy';g.add(c.g);g.userData.lucky=c;}
  /* 2026-11-28：噴水池、鋼琴有 GPT 圖就用圖 */
  if(deco.fountain&&BG.a_deco_fountain){const sp=sprite(BG.a_deco_fountain,2.6);sp.position.set(-6.4,sp.scale.y/2,5.2);g.add(sp);}
  else if(deco.fountain){const f=new T.Group();f.add(cyl(1,1.1,.4,'#cfd8e3',0,.2,0,20));f.add(cyl(.85,.85,.05,'#7cc7ff',0,.41,0,20));f.add(cyl(.12,.15,1,'#cfd8e3',0,.9,0,10));f.add(sph(.25,'#9fd8ff',0,1.5,0));f.position.set(-6.4,0,5.2);g.add(f);}
  if(deco.piano&&BG.a_deco_piano){const sp=sprite(BG.a_deco_piano,1.9);sp.position.set(-5,sp.scale.y/2,-.2);g.add(sp);}
  else if(deco.piano){const p=new T.Group();p.add(box(1.4,.8,.7,'#111',0,.75,0));p.add(box(1.4,.06,.3,'#fff',0,1.18,.38));p.position.set(-5,0,-.2);g.add(p);}
  // branches background
  for(let i=0;i<(branches||0);i++){const b=new T.Group();b.add(box(2.6,2,2,'#ffe9c9',0,1,0));b.add(box(2.8,.3,2.2,'#ef6351',0,2.1,0));b.add(mesh(new T.PlaneGeometry(2,.5),new T.MeshBasicMaterial({map:signTex('喵喵分店'+(i+1),{size:52})}),0,1.6,1.01));b.position.set(-14+i*7,0,-12);g.add(b);}
  return g;
}

// ---------- 天氣 ----------
function setWeather(wx){if(wx===wxNow)return;wxNow=wx;setTimeout(applyBG,0);
  if(rain){scene.remove(rain);rain=null;} if(snow){scene.remove(snow);snow=null;}
  const SK={sun:'#9fd8ff',hot:'#ffcf7a',rain:'#8aa0b8',cold:'#c9dcef'}; scene.background=new T.Color(SK[wx]||SK.sun); sky=scene.background.clone();
  scene.fog=new T.Fog(scene.background,70,160);
  sun.intensity=wx==='rain'?1.4:wx==='hot'?3.2:2.4; hemi.intensity=wx==='rain'?1.1:1.6;
  if(wx==='rain'||wx==='cold'){const n=wx==='rain'?1400:700,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*40;p[i*3+1]=Math.random()*18;p[i*3+2]=(Math.random()-.5)*30;}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));
    const pts=new T.Points(geo,new T.PointsMaterial({color:wx==='rain'?'#dbe9ff':'#ffffff',size:wx==='rain'?.08:.16,transparent:true,opacity:.85}));pts.userData.v=wx==='rain'?16:2;
    if(wx==='rain')rain=pts;else snow=pts;scene.add(pts);}
}

// ---------- 主要 API ----------
let envG=null,bldG=null,fieldG=null,penG=null,chef=null,staffA={},fox=null,dishG=new T.Group();
/* 2026-11-28：員工依職務走動做事（[x,z,動作,秒數]，依序循環） */
const ROUT={
 chef:[[2,-.35,'cook',5],[1.2,-.55,'cook',3]], sous:[[3.4,-.35,'cook',5],[4,-.6,'cook',3]], pastry:[[-2.2,-.35,'cook',5],[-1.5,-.6,'wow',2]],
 cashier:[[-3.45,-.4,'happy',5],[-3,-.4,'cheer',1.5]], accountant:[[-4.7,-.5,'wait',6],[-4.3,-.7,'happy',3]],
 manager:[[4.7,-.5,'happy',4],[6.4,2.6,'happy',2],[-6.4,2.6,'happy',2],[0,2.2,'cheer',1.5]],
 waiter:[[-6.6,1.9,'happy',2],[-5.4,4.4,'happy',1.5],[5.4,4.4,'happy',1.5],[6.6,1.9,'happy',2]],
 cleaner:[[-5.2,2.7,'cook',3],[-2.4,2.3,'cook',3],[2.4,2.3,'cook',3],[5.2,2.7,'cook',3],[0,6.2,'cook',3]],
 guard:[[-5.8,.3,'wait',4],[-6.8,4.8,'wait',2],[6.8,4.8,'wait',2],[5.9,.4,'wait',2]],
 delivery:[[5.6,2.4,'happy',3],[14,5,'',5],[5.6,2.4,'cheer',1.5]], buyer:[[-3.2,2.6,'happy',3],[-15,5,'',5],[-3.2,2.6,'cheer',1.5]],
 marketing:[[2.6,5.4,'cheer',3],[-4,6.2,'cheer',2.5],[4.5,6.2,'cheer',2.5]],
 legal:[[-6.8,-.4,'wait',6],[-5.8,1.6,'happy',2]], hr:[[6.8,-.4,'happy',4],[2.8,-.9,'happy',2],[-2.8,-.9,'happy',2]],
 advisor:[[-7.4,-2.8,'wait',5],[3,5.6,'happy',2],[7.4,-2.8,'wait',4]],
 farmer:[[-8.6,1.6,'cook',3],[-10.2,0,'cook',3],[-7.2,-1.5,'cook',3]], farmer2:[[-10,.6,'cook',3],[-8.7,-1.5,'cook',3],[-11.4,1.6,'cook',3]],
 rancher:[[6.6,1.4,'happy',3],[8.2,.9,'cook',3],[9.8,1.1,'happy',2]], rancher2:[[7.6,2.4,'cook',3],[9.2,-.4,'cook',3],[7.2,-.6,'happy',2]],
 vet:[[9.6,0,'wait',3],[7.4,-1.4,'wow',2],[8.8,-2.2,'wait',3]]};
const STAFFPOS={buyer:[-3.2,0,2.6,0],marketing:[2.6,0,5.4,0],legal:[-6.8,0,-.4,.3],hr:[6.8,0,-.4,-.3],advisor:[-7.4,0,-2.8,.3],sous:[3.4,0,-.35,0],pastry:[-2.2,0,-.35,0],cashier:[-3.45,0,-.4,0],cleaner:[-5.2,0,2.7,.2],guard:[-5.8,0,.3,.3],delivery:[5.6,0,2.4,-.3],vet:[9.6,0,0,-.5],rancher2:[7.6,0,2.4,-.4],farmer2:[-10,0,.6,.5],waiter:[-6.6,0,1.9,.3],chef:[2,0,-.35,0],manager:[4.7,0,-.5,-.4],accountant:[-4.7,0,-.5,.4],farmer:[-8.6,0,1.6,.5],rancher:[6.6,0,1.4,-.5]};
const G3={
  ready:false,
  init(container){el=container;GRAD=grad();
    R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputColorSpace=T.SRGBColorSpace;
    el.prepend(R.domElement);R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
    scene=new T.Scene();cam=new T.PerspectiveCamera(38,1,.1,200);
    hemi=new T.HemisphereLight('#ffffff','#9fd06e',1.6);scene.add(hemi);
    sun=new T.DirectionalLight('#ffffff',2.4);sun.position.set(6,12,8);scene.add(sun);
    scene.add(world);scene.add(dyn);envG=buildEnv();world.add(envG);world.add(dishG);
    chef=makeActor('banban');chef.g.position.copy(POS.chef);chef.A.chefhat.visible=false;dyn.add(chef.g);
    this.resize();addEventListener('resize',()=>this.resize());setWeather('sun');this.ready=true;
    ['sky_day','sky_dusk','sky_rain','sky_snow','sky_hot','tex_grass','tex_plaza','tex_road','tex_soil'].forEach(n=>loadBG(n,()=>{applyBG();if(n==='tex_soil')G3._fk='';}));
    [2,3,4,5,6,7,8,9,10].forEach(t=>loadBG('facade_t'+t,()=>{bldKey='';}));loadBG('stall_t1',()=>{bldKey='';});
    const AS=['plot_empty','deco_flower','deco_fountain','deco_piano'];['carrot','cabbage','tomato','corn','berry'].forEach(c=>[1,2,3].forEach(i=>AS.push(c+'_'+i)));
    AS.forEach(n=>TL.load('a/'+n+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;BG['a_'+n]=t;G3._fk='';if(n.startsWith('deco_'))bldKey='';},undefined,()=>{}));this._fk='';
    setTimeout(()=>this.buildPark&&this.buildPark(),0);
    const loop=()=>{this.frame();requestAnimationFrame(loop);};requestAnimationFrame(loop);
  },
  lowPower(on){if(R){R.setPixelRatio(on?1:Math.min(2,devicePixelRatio));this.resize();}},
  resize(){W=el.clientWidth||1;H=el.clientHeight||1;R.setSize(W,H,false);cam.aspect=W/H;
    const tv=Math.tan(T.MathUtils.degToRad(cam.fov/2)), halfW=7.4, halfH=4.3; // 2026-11-27：放大斑斑小店（犧牲後方草地，左右田地邊緣略裁）
    const d=Math.max(halfW/(tv*cam.aspect), halfH/tv);
    const dist=Math.max(8,Math.min(46,d)); const tall=Math.max(0,Math.min(1,1-cam.aspect)),yk=.36+tall*.3;camBase=new T.Vector3(0,dist*yk,dist*(1-tall*.18)).add(CAMT); CAML=CAMT.clone().add(new T.Vector3(0,tall*4.5,-tall*6));cam.position.copy(camBase);cam.lookAt(CAML);cam.updateProjectionMatrix();},
  setWorld(o){
    if(window.RIVAL&&this.setRivals){try{const L=RIVAL.list(),me=window.FIN&&window.S&&S.fin?FIN.worth():(window.S?S.coin:0);const all=[...L.filter(r=>r.alive).map(r=>({k:r.k,w:r.w})),{k:'me',w:me}].sort((a,b)=>b.w-a.w);
      this.setRivals(L.map(r=>({k:r.k,alive:r.alive,rank:r.alive?all.findIndex(x=>x.k===r.k)+1:0})),o.tier);}catch(e){}}const k=[o.tier,JSON.stringify(o.deco),o.branches].join('|');
    if(k!==bldKey){bldKey=k;if(bldG)world.remove(bldG);bldG=building(o.tier,o.deco||{},o.branches);world.add(bldG);const st1=o.tier===1&&!!BG.stall_t1;chef.g.position.set(0,st1?.5:0,o.tier===1?.0:-.35);dishG.position.y=st1?.72:0;}
    setWeather(o.wx||'sun');
    const fk=JSON.stringify(o.plots);if(fk!==this._fk){this._fk=fk;if(fieldG)world.remove(fieldG);fieldG=fieldGroup(o.plots);world.add(fieldG);}
    const pk=JSON.stringify(o.pens);if(pk!==this._pk){this._pk=pk;if(penG)world.remove(penG);penG=penGroup(o.pens);world.add(penG);}
    const hk=JSON.stringify(o.houses||[]);if(hk!==this._hk){this._hk=hk;if(this._hg)world.remove(this._hg);const hg=new T.Group();
      (o.houses||[]).forEach((k,i)=>{const h=new T.Group();const C={studio:['#ffe0b8','#c96a4a',1.6,1.6],flat:['#dfe9f5','#4c7fc0',2.2,3],shop:['#fff3c4','#d0573f',2.6,2.2]}[k]||['#fff','#c00',2,2];
        h.add(box(C[2],C[3],C[2],C[0],0,C[3]/2,0));h.add(cone(C[2]*.85,1,C[1],0,C[3]+.5,0,4).rotateY(Math.PI/4));h.add(mesh(new T.PlaneGeometry(.5,.9),mat('#8d5a32'),0,.45,C[2]/2+.01));
        const ky=sprite(emojiTex('🔑',64),.6);ky.position.y=C[3]+1.4;h.add(ky);houseTex(k,t=>{h.children.forEach(o=>{if(o!==ky)o.visible=false;});const b=sprite(t,HOUSEW[k]||3);b.position.y=b.scale.y/2-.05;h.add(b);ky.position.y=b.scale.y+.35;});h.position.set((i%2?1:-1)*(8.4+Math.floor(i/2)%3*2.8),0,-4.6-Math.floor(i/6)*3);hg.add(h);});
      this._hg=hg;world.add(hg);}
    // staff
    Object.keys(STAFFPOS).forEach(k=>{const on=o.staff&&o.staff[k];
      if(on&&!staffA[k]){const who=(typeof STAFF!=='undefined'&&STAFF[k]&&STAFF[k].who)||{waiter:'dingding',chef:'feifei',manager:'laicai',accountant:'xiaodou',farmer:'dudu',rancher:'axian'}[k];const a=makeActor(who);const p=STAFFPOS[k];a.g.position.set(11,0,p[2]);a.target=new T.Vector3(p[0],0,p[2]);a.restY=p[3];a.staff=1;
        if(k==='chef')a.A.chefhat.visible=true;if(k==='farmer')a.A.straw.visible=true;if(k==='accountant')a.A.glasses.visible=true;if(k==='waiter')a.A.tray.visible=true;
        a.onArrive=x=>act(x,'cheer',1.5);staffA[k]=a;dyn.add(a.g);}
      if(!on&&staffA[k]){const a=staffA[k];a.target=new T.Vector3(12,0,a.pos.z);a.onArrive=x=>{dyn.remove(x.g);};delete staffA[k];}});
    // dishes on counter
    const sk=JSON.stringify(o.shelf)+o.tier;if(sk!==shelfKey){shelfKey=sk;dishG.clear();const n=o.shelfN||2;const w=Math.min(8,2.6+(o.tier+1)*1.1)-.8;
      for(let i=0;i<n;i++){const x=n===1?0:-w/2+i*w/(n-1);const plate=cyl(.36,.3,.06,'#ffffff',x,1.2,POS.counterZ+.15);dishG.add(plate);
        const d=o.shelf[i];if(d){const sp2=sprite(emojiTex(d.e,128,'$'+d.p),.95);sp2.position.set(x,1.75,POS.counterZ+.2);sp2.userData.pop=0;dishG.add(sp2);}}}
  },
  syncQueue(Q,moodOf){const ids=new Set(Q.map(c=>String(c.id)));
    Q.forEach((c,i)=>{const id=String(c.id);let a=actors.get(id);
      if(!a){a=makeActor(c.k);a.g.position.set(POS.enterX,0,POS.queueZ+.6);a.cust=c;actors.set(id,a);dyn.add(a.g);if(c.vip)a.A.crown.visible=true;}
      const s=queueSlot(i,Q.length);if(!a.seated&&(!a.slot||a.slot.distanceTo(s)>.01)){a.slot=s.clone();a.target=s.clone();a.restY=0;}
      if(!a.target)a.mood=moodOf(c);});
    actors.forEach((a,id)=>{if(!ids.has(id)&&!a.leaving&&!a.seated){this.leave(id,a.exitMood||'happy');}});
  },
  leave(id,mood){const a=actors.get(id);if(!a||a.leaving)return;a.leaving=true;a.mood=mood==='angry'?'angry':mood==='sad'?'sad':'happy';if(mood==='happy')act(a,'cheer',.8);
    setTimeout(()=>{a.target=new T.Vector3(POS.exitX+2,0,POS.queueZ+1.6);a.speed=3;a.onArrive=x=>{dyn.remove(x.g);actors.delete(id);};},mood==='happy'?650:350);},
  setExitMood(id,m){const a=actors.get(String(id));if(a)a.exitMood=m;},
  seat(id,i){const a=actors.get(String(id));if(!a||!SEATP[i])return;a.seated=true;a.target=SEATP[i].clone();a.onArrive=x=>{x.mood='eat';x.restY=SEATP[i].x>0?-Math.PI/2:Math.PI/2;};},
  unseat(id){const a=actors.get(String(id));if(!a)return;a.seated=false;act(a,'love',1);this.leave(String(id),'happy');},
  react(id,name){const a=actors.get(String(id));if(a)act(a,name,1.2);},
  chef(kind){if(kind==='cook'){chef.A.pan.visible=true;chef.mood='cook';clearTimeout(this._ct);this._ct=setTimeout(()=>{chef.A.pan.visible=false;chef.mood='normal';},2200);}if(kind==='cheer')act(chef,'cheer',1);if(kind==='love')act(chef,'love',1.2);if(kind==='sad')act(chef,'sad',1.5);},
  staff(k,name){const a=staffA[k];if(a)act(a,name||'cheer',1);},
  fox(show){if(show&&!fox){fox=makeActor('fox');fox.g.position.set(12,0,2.4);fox.target=new T.Vector3(8.6,0,2.6);fox.restY=-.5;fox.mood='happy';dyn.add(fox.g);}
    if(!show&&fox){const f=fox;fox=null;f.target=new T.Vector3(14,0,2.6);f.onArrive=x=>dyn.remove(x.g);}},
  rectOf(kind,id){let v;if(kind==='cust'){const a=actors.get(String(id));if(!a)return null;v=a.g.position.clone();}
    else if(kind==='staff'){const a=staffA[id];if(!a)return null;v=a.g.position.clone();}
    else if(kind==='chef')v=chef.g.position.clone();else if(kind==='fox'){if(!fox)return null;v=fox.g.position.clone();}
    else if(kind==='seat'){if(!SEATP[id])return null;v=SEATP[id].clone();}
    else if(kind==='counter')v=new T.Vector3(0,1.2,POS.counterZ);
    const top=v.clone().add(new T.Vector3(0,2.6,0)).project(cam),bot=v.clone().project(cam),side=v.clone().add(new T.Vector3(.9,0,0)).project(cam);
    const b=el.getBoundingClientRect();const X=(top.x+1)/2*W+b.left,Y1=(1-top.y)/2*H+b.top,Y2=(1-bot.y)/2*H+b.top,hw=Math.abs(side.x-bot.x)/2*W;
    return {left:X-hw,top:Y1,width:hw*2,height:Y2-Y1,right:X+hw,bottom:Y2,x:X-hw,y:Y1};},
  anchor(kind,id){return {getBoundingClientRect:()=>G3.rectOf(kind,id)||{left:0,top:0,width:0,height:0}};},
  celebrate(){celebrateT=3.2;if(confetti)scene.remove(confetti);const n=500,p=new Float32Array(n*3),c=new Float32Array(n*3),v=[];const C=['#ef6351','#ffc93c','#4c8fd6','#5cb85c','#f78fb3','#b57be0'].map(x=>new T.Color(x));
    for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*4;p[i*3+1]=3+Math.random()*2;p[i*3+2]=(Math.random()-.5)*2;const k=C[i%6];c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b;v.push([(Math.random()-.5)*12,6+Math.random()*8,(Math.random()-.5)*8]);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(c,3));
    confetti=new T.Points(geo,new T.PointsMaterial({size:.22,vertexColors:true}));confetti.userData.v=v;scene.add(confetti);act(chef,'cheer',3);Object.values(staffA).forEach(a=>act(a,'cheer',3));},
  setDay(f){this._day=f;},
  frame(){const dt=Math.min(.05,clock.getDelta());gT+=dt;const t=gT;
    actors.forEach(a=>updActor(a,dt,t));updActor(chef,dt,t);Object.values(staffA).forEach(a=>updActor(a,dt,t));if(fox)updActor(fox,dt,t);
    if(bldG&&bldG.userData.lucky){const L=bldG.userData.lucky;updActor(L,dt,t);}
    bldG&&bldG.children.forEach(o=>{if(o.userData.sway!=null)o.position.x+=Math.sin(t*2+o.userData.sway)*.0015;if(o.userData.spin)o.rotation.y+=dt*.5;if(o.userData.ticker&&o.material.map){o.material.map.offset.x=(t*.08)%1;o.material.map.wrapS=T.RepeatWrapping;}});
    penG&&penG.children.forEach(o=>{if(o.userData.bob!=null){o.position.y=Math.abs(Math.sin(t*3+o.userData.bob))*.08;o.rotation.y=Math.sin(t*.7+o.userData.bob)*.6;}});
    envG.children.forEach(o=>{if(o.userData.cloud){o.position.x+=o.userData.cloud*dt;if(o.position.x>28)o.position.x=-28;}});
    dishG.children.forEach(o=>{if(o.isSprite){o.position.y=1.75+Math.sin(t*3+o.position.x)*.06;}});
    [rain,snow].forEach(P=>{if(!P)return;const a=P.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-P.userData.v*dt;if(y<0)y=18;a.setY(i,y);if(P===snow)a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.3);}a.needsUpdate=true;});
    // day light
    const f=this._day||0, dusk=Math.max(0,(f-.55)/.45);
    if(sky){const c=sky.clone().lerp(new T.Color('#ff9a6b'),dusk*.55).lerp(new T.Color('#2c3566'),Math.max(0,dusk-.6)*1.2);scene.background.copy(c);scene.fog.color.copy(c);}
    sun.color.setRGB(1,1-dusk*.25,1-dusk*.45); if(backDusk){backDusk.material.opacity=Math.min(1,dusk*1.4);}
    const glow=dusk>.15?1:0;winMats.forEach(m=>m.color.set(glow?'#ffd36b':'#bfe6ff'));
    const wasC=celebrateT>0; celebrateT-=dt;
    if(celebrateT>0){const a=Math.sin((1-celebrateT/3.2)*Math.PI*2)*.75;const r=camBase.distanceTo(CAMT);cam.position.set(CAMT.x+Math.sin(a)*r*.9,camBase.y+Math.sin(a*.5)*2,CAMT.z+Math.cos(a)*r*.9);cam.lookAt(CAMT.x,CAMT.y+1.5,CAMT.z-1);}
    else{cam.position.set(camBase.x+Math.sin(t*.15)*.35,camBase.y,camBase.z);cam.lookAt(CAML);}
    if(confetti){const a=confetti.geometry.attributes.position,v=confetti.userData.v;for(let i=0;i<a.count;i++){v[i][1]-=9.8*dt;a.setXYZ(i,a.getX(i)+v[i][0]*dt,Math.max(0,a.getY(i)+v[i][1]*dt),a.getZ(i)+v[i][2]*dt);}a.needsUpdate=true;if(celebrateT<=-1.5){scene.remove(confetti);confetti=null;}}
    this.tickWalkers&&this.tickWalkers(dt,t);this.tickStaff&&this.tickStaff(dt,t);this.tickPark&&this.tickPark(dt,t);
    R.render(scene,cam);
    if(this.onFrame)this.onFrame();}
};

// ---------- 2026-11-22 競爭對手的店＋路上人潮 ----------
const RIVP={fox:{x:-7.3,z:-6.6,c:'#ffd9b0',r:'#e2702a',n:'狐狸速食'},peacock:{x:7.3,z:-6.6,c:'#e3f1ff',r:'#1f8a8a',n:'孔雀餐廳'},ox:{x:0,z:-17,w:6.2,c:'#f3e2c2',r:'#7a4a2a',n:'老牛麵館'}};
const RIVP2={fox:{x:-11.4,z:-5.6},peacock:{x:11.4,z:-5.6},ox:{x:-10.6,z:-10.8}};let rivTier=1;
let rivG=null,rivKey='',walkers=[],walkT=0;const NPCTX={};
function npcTex(k,cb){if(NPCTX[k])return cb(NPCTX[k]);TL.load('img/npc/'+k+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;NPCTX[k]=t;cb(t);},undefined,()=>{});}
/* 2026-11-28：理財買的房子有 GPT 圖就換掉方塊＋紅屋頂 */const HOUSEW={park:2,studio:2.6,dorm:3,farm:3.2,flat:3,house:3,bnb:3,shop:3.2,office:3.2,ware:3.6,mall:4,tower:3.4};const HOUSETX={};function houseTex(k,cb){if(HOUSETX[k]===0)return;if(HOUSETX[k])return cb(HOUSETX[k]);TL.load('img/house/'+k+'.webp?v='+ARTV,t=>{t.colorSpace=T.SRGBColorSpace;HOUSETX[k]=t;cb(t);},undefined,()=>{HOUSETX[k]=0;});}
const RIVTX={};function rivTex(k,cb){if(RIVTX[k]===0)return;if(RIVTX[k])return cb(RIVTX[k]);TL.load('img/riv/'+k+'.webp',t=>{t.colorSpace=T.SRGBColorSpace;RIVTX[k]=t;cb(t);},undefined,()=>{RIVTX[k]=0;});}
function rivalShop(k,alive,rank){const P=Object.assign({},RIVP[k],(rivTier>=3?RIVP2[k]:{}));const g=new T.Group();g.position.set(P.x,P.y||0,P.z);
  if(P.y){/* 2026-11-27：老牛麵館放在店後方的小山坡上，才不會被斑斑的店擋住 */const hl=sph(7,'#8fcf62',0,-P.y,0,32,16);hl.scale.set(1,(P.y+.25)/7,.6);g.add(hl);hl.userData.hill=1;}
  const col=alive?P.c:'#b9b4ad';g.add(box(3.4,2.6,2.6,col,0,1.3,0));
  const roof=cone(2.7,1.3,alive?P.r:'#8a8580',0,3.25,0,4);roof.rotation.y=Math.PI/4;g.add(roof);
  g.add(mesh(new T.PlaneGeometry(.9,1.4),mat(alive?'#8d5a32':'#6b6560'),0,.7,1.31));
  [-1,1].forEach(s=>g.add(mesh(new T.PlaneGeometry(.8,.7),new T.MeshBasicMaterial({color:alive?'#ffe9a8':'#9a9590'}),s*1.1,1.6,1.31)));
  const label=alive?P.n:P.n+'（倒閉）';
  const st=canvasTex(512,128,(x,w,h)=>{x.fillStyle=alive?'#fffaf0':'#ddd';x.strokeStyle=alive?P.r:'#777';x.lineWidth=10;x.beginPath();x.roundRect(6,6,w-12,h-12,26);x.fill();x.stroke();
    x.fillStyle=alive?P.r:'#555';x.font='900 58px "PingFang TC","Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(label,w/2,h/2+3);});
  const sg=sprite(st,3.6);sg.position.set(0,4.5,.4);g.add(sg);
  rivTex(k,t=>{/* 2026-11-27：有 GPT 畫的餐廳圖就換掉方塊房子 */const keep=new Set([sg]);g.children.slice().forEach(o=>{if(!keep.has(o)&&!o.userData.boss&&!o.userData.hill&&o.type!=='Sprite')o.visible=false;});
    const b=sprite(t,P.w||5.2);if(!alive)b.material.color.set('#8f8a86');const h=b.scale.y;b.position.set(0,h/2-.05,0);g.add(b);sg.position.y=h+.35;});
  if(rank){const rk=sprite(emojiTex(['','🥇','🥈','🥉','4️⃣'][rank]||'',96),.7);rk.position.set(1.75,4.35,.5);g.add(rk);}
  if(alive)npcTex(k,t=>{const b=sprite(t,1.55);b.position.set(1.9,1.05,1.6);b.userData.boss=Math.random()*6;g.add(b);});
  else{const x1=box(1.2,.12,.05,'#a07040',0,.75,1.34);x1.rotation.z=.6;const x2=x1.clone();x2.rotation.z=-.6;g.add(x1,x2);}
  return g;}
G3.tickStaff=function(dt){for(const k in staffA){const a=staffA[k],R=ROUT[k];if(!R||a.target)continue;if(a.jt===undefined)a.jt=3+Math.random()*4;a.jt-=dt;if(a.jt>0)continue;
  a.ji=((a.ji===undefined?0:a.ji)+1)%R.length;const p=R[a.ji];a.target=new T.Vector3(p[0]+(Math.random()-.5)*.3,0,p[1]);a.jt=99;a.onArrive=x=>{if(p[2])act(x,p[2],p[3]);x.jt=p[3]+.8+Math.random()*2;};}};
G3.setRivals=function(list,tier){if(!this.ready)return;rivTier=tier||1;const k=JSON.stringify(list.map(r=>[r.k,r.alive,r.rank||0]))+(rivTier>=3?'B':'A');if(k===rivKey)return;rivKey=k;
  if(rivG)world.remove(rivG);rivG=new T.Group();envG&&envG.children.forEach(o=>{if(o.type==='Group'&&!o.userData.cloud&&o.children.length===3){const near=Object.keys(RIVP).map(q=>Object.assign({},RIVP[q],rivTier>=3?RIVP2[q]:{})).some(r=>Math.hypot(o.position.x-r.x,o.position.z-r.z)<4.2);o.visible=!near;}});list.forEach(r=>{if(RIVP[r.k])rivG.add(rivalShop(r.k,r.alive,r.rank));});world.add(rivG);};
const WALK=['bear','bunny','panda','shiba','turtle'];
function spawnWalker(){const k=WALK[Math.floor(Math.random()*WALK.length)];const dir=Math.random()<.5?1:-1;const z=8.1+Math.random()*1.1;
  const w={dir,x:-dir*17,z,sp:1.3+Math.random()*.8,ph:Math.random()*6,sp3:null,goal:null};
  const al=Object.keys(RIVP).filter(r=>rivKey.includes('"'+r+'",true')&&Math.abs((rivTier>=3&&RIVP2[r]?RIVP2[r].x:RIVP[r].x))>5); // 2026-11-27：路人不穿過小店前的隊伍
  if(al.length&&Math.random()<.55){const q=al[Math.floor(Math.random()*al.length)];const r=Object.assign({},RIVP[q],rivTier>=3?RIVP2[q]:{});w.goal={x:r.x,z:r.z+1.5,turn:r.x+(Math.random()-.5)*.6};}
  npcTex(k,t=>{const s=sprite(t,1.25);s.position.set(w.x,.62,w.z);dyn.add(s);w.sp3=s;});walkers.push(w);}
G3.tickWalkers=function(dt,t){if(!rivG)return;walkT-=dt;if(walkT<=0&&walkers.length<10){spawnWalker();walkT=1.2+Math.random()*2;}
  walkers=walkers.filter(w=>{if(!w.sp3)return true;const s=w.sp3;
    if(w.goal&&Math.abs(w.x-w.goal.turn)<.15){w.x=w.goal.turn;const dz=w.goal.z-w.z;w.z+=Math.sign(dz)*w.sp*dt;if(Math.abs(dz)<.2){s.material.opacity-=dt*1.5;if(s.material.opacity<=0){dyn.remove(s);return false;}}}
    else{w.x+=(w.goal?Math.sign(w.goal.turn-w.x):w.dir)*w.sp*dt;}
    {const c=Math.abs(Math.sin(t*8+w.ph));if(!w.bs)w.bs=s.scale.clone();s.position.set(w.x,.62+c*.1,w.z);s.scale.set(w.bs.x*(1+(1-c)*.04),w.bs.y*(1-(1-c)*.06),1);const mv=w.goal&&Math.abs(w.x-w.goal.turn)<.15?0:(w.goal?Math.sign(w.goal.turn-w.x):w.dir);s.material.rotation=-mv*.07;}
    if(Math.abs(w.x)>18){dyn.remove(s);return false;}return true;});
  rivG.children.forEach(g=>g.children.forEach(o=>{if(o.userData.boss!=null)o.position.y=1.05+Math.abs(Math.sin(t*2.2+o.userData.boss))*.06;}));};

// ---------- 2026-11-22 前景草地：野餐、放風箏、玩耍（熱鬧景象） ----------
let parkG=null;const PARKTX={};
function imgTex(path,cb){if(PARKTX[path])return cb(PARKTX[path]);TL.load(path,t=>{t.colorSpace=T.SRGBColorSpace;PARKTX[path]=t;cb(t);},undefined,()=>{});}
function blanket(x,z,c1,c2){const t=canvasTex(128,128,(g,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?c1:c2;g.fillRect(i*16,j*16,16,16);}});
  const m=mesh(new T.PlaneGeometry(2.4,1.8),new T.MeshBasicMaterial({map:t}),x,.03,z);m.rotation.x=-Math.PI/2;return m;}
function emo(e,s,x,y,z,k){const sp=sprite(emojiTex(e,128),s);sp.position.set(x,y,z);if(k)sp.userData[k]=Math.random()*6;return sp;}
function who(path,s,x,z,k){const g=new T.Group();imgTex(path,t=>{const sp=sprite(t,s);sp.position.y=s*.62;if(k)sp.userData[k]=Math.random()*6;g.add(sp);});g.position.set(x,0,z);return g;}
G3.buildPark=function(){if(parkG)world.remove(parkG);parkG=new T.Group();
  // 野餐區（左前）
  parkG.add(blanket(-6.5,12.2,'#ef6351','#fff6ea'));parkG.add(emo('🧺',.9,-6.9,.45,12.1));parkG.add(emo('🍉',.6,-6,.35,12.5));parkG.add(emo('🥪',.5,-7.3,.3,12.8));
  parkG.add(who('img/npc/bear.webp',1.5,-7.9,12.6,'bob'));parkG.add(who('img/npc/bunny.webp',1.3,-5.2,12.9,'bob'));
  // 野餐區（右前）
  parkG.add(blanket(6.8,13.4,'#4c8fd6','#fff6ea'));parkG.add(emo('🍰',.6,6.5,.35,13.3));parkG.add(emo('🧃',.5,7.3,.3,13.5));parkG.add(who('img/npc/panda.webp',1.5,5.6,13.8,'bob'));
  // 放風箏（中間），風箏在天上飄、有線
  [[-2.2,14.2,'img/xiaodou.webp','🪁',-5.5,17],[2.6,15.4,'img/dudu.webp','🪁',5.2,19]].forEach(([x,z,img,e,kx,ky])=>{parkG.add(who(img,1.45,x,z,'hop'));
    const k=emo(e,1.6,kx,ky,z-1.5,'kite');parkG.add(k);const L=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x+.3,1.1,z),new T.Vector3(kx,ky,z-1.5)]),new T.LineBasicMaterial({color:'#ffffff'}));L.userData.line=[x+.3,1.1,z,k];parkG.add(L);});
  // 踢球、氣球、冰淇淋車
  parkG.add(who('img/dingding.webp',1.4,-3.2,17.2,'hop'));parkG.add(who('img/npc/shiba.webp',1.35,0,17.6,'hop'));parkG.add(emo('⚽',.6,-1.5,.3,17.4,'ball'));
  parkG.add(who('img/feifei.webp',1.45,6.3,17.6,'bob'));parkG.add(emo('🎈',.9,6.8,3.1,17.4,'float'));parkG.add(emo('🎈',.8,7.3,2.8,17.6,'float'));parkG.add(emo('🎈',.8,6.4,3.4,17.3,'float'));
  parkG.add(emo('🍦',1.4,-8.2,1.0,17.4,'bob'));parkG.add(who('img/npc/turtle.webp',1.4,-7,17.8,'bob'));
  parkG.add(emo('🦋',.5,4,1.6,11.6,'fly'));parkG.add(emo('🦋',.45,-3.5,1.4,11.4,'fly'));parkG.add(emo('🌼',.5,1.5,.25,12.4));parkG.add(emo('🌷',.5,-1.2,.25,13.2));parkG.add(emo('🌻',.6,8.8,.35,11.6));
  world.add(parkG);};
G3.tickPark=function(dt,t){if(!parkG)return;parkG.traverse(o=>{const u=o.userData;
  if(u.bob!=null)o.position.y=(o.scale.y*.62)+Math.abs(Math.sin(t*1.8+u.bob))*.05;
  if(u.hop!=null)o.position.y=(o.scale.y*.62)+Math.abs(Math.sin(t*4+u.hop))*.25;
  if(u.kite!=null){o.position.x+=Math.sin(t*.9+u.kite)*.01;o.position.y+=Math.cos(t*1.3+u.kite)*.008;o.material.rotation=Math.sin(t*1.5+u.kite)*.25;}
  if(u.float!=null)o.position.y+=Math.sin(t*1.2+u.float)*.004;
  if(u.ball!=null){o.position.x=-1.5+Math.sin(t*1.6)*1.2;o.position.y=.3+Math.abs(Math.sin(t*3.2))*.7;}
  if(u.fly!=null){o.position.x+=Math.cos(t*.8+u.fly)*.012;o.position.y=1.4+Math.sin(t*2+u.fly)*.3;}
  if(u.line){const [x,y,z,k]=u.line;o.geometry.setFromPoints([new T.Vector3(x,y,z),k.position.clone()]);}});};
G3.BG=BG;window.G3=G3;
})();
