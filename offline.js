// 오프라인판: 기록을 이 기기의 IndexedDB에 보관하고, 앱이 쓰는 db/downloads 인터페이스를 제공합니다.
{
const opened=new Promise((ok,no)=>{const r=indexedDB.open('lab-note',1);r.onupgradeneeded=()=>r.result.createObjectStore('experiments');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
opened.catch(()=>{});
const tx=async(mode,f)=>{const d=await opened;return new Promise((ok,no)=>{const t=d.transaction('experiments',mode),r=f(t.objectStore('experiments'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})};
const all=async()=>{const d=await opened;return new Promise((ok,no)=>{const t=d.transaction('experiments'),s=t.objectStore('experiments'),k=s.getAllKeys(),v=s.getAll();t.oncomplete=()=>ok(k.result.map((id,i)=>[id,v.result[i]]));t.onerror=()=>no(t.error)})};
let cb=null;
const emit=async()=>{if(cb)cb({metadata:{fromCache:false},docs:(await all()).map(([id,d])=>({id,data:()=>d}))})};
const db={doc:p=>{const id=p.split('/')[1];return{set:async v=>{await tx('readwrite',s=>s.put(v,id));emit()},delete:async()=>{await tx('readwrite',s=>s.delete(id));emit()}}},
 collection:()=>({onSnapshot:(f,bad)=>{cb=f;emit().catch(bad)}})};
const downloads={save:async({filename,data})=>{const f=new File([data],filename,{type:data.type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return{status:'saved'}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'}}};
window.claude={use:async n=>n==='db'?(await opened,db):n==='downloads'?downloads:null};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)emit().catch(()=>{})});

addEventListener('DOMContentLoaded',()=>{
 const $=i=>document.getElementById(i),say=s=>$('bk').textContent=s;
 $('out').onclick=async()=>{try{const items=await all();const d=new Date,n=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('');
  // 공유 시트가 받아들이도록 txt로 저장
  await downloads.save({filename:`실험노트-백업-${n}.txt`,data:new Blob([JSON.stringify({app:'lab-note',version:1,items})],{type:'text/plain'})});say(`${items.length}개 실험을 백업 파일로 내보냈습니다.`)}catch{say('백업을 저장하지 않았습니다.')}};
 $('in').onclick=()=>$('file').click();
 $('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{
  const b=JSON.parse(await f.text());const str=v=>typeof v==='string',good=([id,d])=>str(id)&&/^[\w-]+$/.test(id)&&d&&Array.isArray(d.series)&&d.series.length>0&&d.series.length<=4&&d.series.every(s=>s&&str(s.name)&&[0,1,2,3].includes(s.c))&&Array.isArray(d.rows)&&d.rows.length>0&&d.rows.every(r=>r&&str(r.x)&&Array.isArray(r.v)&&r.v.length===d.series.length&&r.v.every(str))&&['line','scatter','bar'].includes(d.type)&&['sd','se','none'].includes(d.err);
  if(b.app!=='lab-note'||!Array.isArray(b.items)||!b.items.every(good))throw 0;
  const have=new Map(await all());let add=0,skip=0;
  // 이 기기의 기록이 더 최신이면 그대로 둡니다.
  await tx('readwrite',s=>{for(const[id,d]of b.items){const h=have.get(id);if(h&&(h.at||0)>=(d.at||0)){skip++;continue}d.rev='in'+Date.now()+Math.random();s.put(d,id);add++}});
  dispatchEvent(new Event('lab-restore'));await emit();say(`${add}개를 불러왔습니다.${skip?` ${skip}개는 이 기기의 기록이 같거나 더 최신이라 그대로 두었습니다.`:''}`)}catch{say('백업 파일을 읽지 못했습니다. 기존 기록은 그대로입니다.')}};
 const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;$('inst').hidden=!!app;
 let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('add').hidden=false});
 $('add').onclick=async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;$('add').hidden=true};
 addEventListener('appinstalled',()=>$('inst').hidden=true);
 navigator.storage?.persist?.().catch(()=>{});
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('ready').textContent='오프라인 준비 완료. ').catch(()=>$('ready').textContent='오프라인 준비에 실패했습니다. https 주소로 열었는지 확인하세요. ');
});
}
