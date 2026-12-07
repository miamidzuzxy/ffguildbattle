// Сервис-воркер: нужен, чтобы уведомления сайта показывались и на телефонах
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();const to=(e.notification.data||{}).to;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){c.postMessage({to});return c.focus()}return self.clients.openWindow('/')}))});
