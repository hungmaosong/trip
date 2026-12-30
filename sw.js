'use strict';

// 發佈新版靜態檔案時遞增版本號。作用域隔離可保留同一 GitHub 帳號的其他網站快取。
const BASE = self.registration.scope;
const PREFIX = 'tabi:' + BASE + ':';
const CACHE = PREFIX + 'v2';
const FILES = [
  './','./index.html','./style.css','./app.js','./sheets.js','./manifest.json',
  './assets/kyoto.webp','./assets/fuji.svg','./assets/icon-192.png','./assets/icon-512.png',
  './vendor/leaflet.js','./vendor/leaflet.css',
  './vendor/images/marker-icon.png','./vendor/images/marker-icon-2x.png',
  './vendor/images/marker-shadow.png','./vendor/images/layers.png','./vendor/images/layers-2x.png'
].map(path => new URL(path,BASE).href);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

// 只攔截本網站列出的靜態檔。行程、金鑰、外部地圖圖磚都不會進 Cache Storage。
self.addEventListener('fetch',event=>{
  const req=event.request;
  if (req.method!=='GET') return;
  const url=new URL(req.url);
  url.search='';
  if (!FILES.includes(url.href)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(url.href);
    if (cached) return cached;
    try {return await fetch(req);}
    catch {return new Response('離線檔案不存在，請重新連線再開啟。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});}
  })());
});
