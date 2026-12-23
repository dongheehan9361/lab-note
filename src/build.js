// 실행: node src/build.js  → 저장소 맨 위에 배포 파일 생성
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..'),O=R;
let h=fs.readFileSync(path.join(__dirname,'app.html'),'utf8');
const rep=(a,b)=>{if(h.split(a).length!==2)throw Error('치환 실패: '+a);h=h.replace(a,()=>b)};
h=h.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/,'').replace(/<meta name="claude:search"[^>]*>\n/,'');
rep('<style>',`<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<meta name="theme-color" content="#0b4f8a"><meta name="apple-mobile-web-app-title" content="실험 노트">
<script src="offline.js"></script>
<style>
#inst{background:var(--tint);font-size:15px}#inst>div{max-width:1400px;margin:auto;padding:10px max(16px,2.5vw);display:flex;flex-wrap:wrap;gap:12px;align-items:center}#inst p{margin:0;flex:1 1 260px}`);
rep('<div class="app">',`<div id="inst" hidden><div><p><span id="ready"></span>기록하기 전에 홈 화면에 추가하세요. 아이폰은 Safari의 공유 버튼, 안드로이드는 Chrome 메뉴에서 "홈 화면에 추가"를 누릅니다.</p><button id="add" hidden>앱 설치</button></div></div>
<div class="app">`);
rep('<button id="del" class="danger">실험 삭제</button></div>',`<button id="del" class="danger">실험 삭제</button></div>
<h2 style="margin-top:28px">전체 기록 백업</h2><p class="help">기록은 이 기기에만 저장됩니다. 앱을 지우면 함께 사라지므로 가끔 백업하세요.</p>
<div class="row"><button id="out">백업 내보내기</button><button id="in">백업 불러오기</button><input id="file" type="file" accept=".txt,.json,text/plain,application/json" hidden></div><p id="bk" class="help" role="status"></p>`);
// 앱을 닫거나 전환할 때 입력 중인 내용을 즉시 저장
rep("/* ---- 시작 ---- */","document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});\naddEventListener('lab-restore',()=>gone.clear());\n/* ---- 시작 ---- */");
fs.writeFileSync(path.join(O,'index.html'),h);fs.copyFileSync(path.join(__dirname,'offline.js'),path.join(O,'offline.js'));
fs.writeFileSync(path.join(O,'manifest.webmanifest'),JSON.stringify({name:'간이 실험 노트',short_name:'실험 노트',lang:'ko',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#ffffff',theme_color:'#0b4f8a',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1));
const files=['index.html','offline.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'],v=crypto.createHash('sha256');files.forEach(f=>v.update(fs.readFileSync(path.join(O,f))));
fs.writeFileSync(path.join(O,'sw.js'),`const C='lab-note-${v.digest('hex').slice(0,12)}',F=${JSON.stringify(['./',...files])};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('lab-note-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(caches.open(C).then(async c=>await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('./'))||fetch(e.request)))});
`);
