const C='hr-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const OFF=()=>new Response('<meta charset=utf-8><body style="font-family:system-ui;text-align:center;padding:40px" dir=rtl>ما فيه اتصال بالإنترنت. تأكد من الاتصال وحاول مرة ثانية.</body>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // مكتبات وخطوط ثابتة: من الجهاز مباشرة
  if(u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}))));return}
  // صفحة التطبيق: تفتح فوراً من الجهاز وتتحدث بالخلفية
  if(r.mode==='navigate'){
    e.respondWith(caches.open(C).then(async c=>{const key=new URL('./',self.registration.scope).href;const m=await c.match(key);
      const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok)c.put(key,res.clone());return res});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return net.catch(()=>OFF())}));return}
});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){d={title:'الموارد البشرية',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'الموارد البشرية',{body:d.body||'',tag:d.tag||undefined,renotify:!!d.tag,dir:'rtl',lang:'ar',vibrate:[200,100,200],requireInteraction:/^pres-/.test(d.tag||'')}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(c.url);return c.focus()}}return self.clients.openWindow('./')}))});
