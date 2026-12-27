'use strict';
const CACHE='gran-carrera-distrito-caos-viral-8';
const SHELL=[
  './','./index.html','./outrun.html','./via.css','./via.js','./driving-audio.js','./race-music.js','./race-service.js','./race-challenge.js','./progreso-viral.js','./anuncios-config.js','./anuncios.js','./dichos.js','./world-tour.js','./faces.js','./garage.js','./likeness-data.js','./face-likeness.js','./pilot-profiles.js','./pilot-model.js','./signature-karts.js','./living-obstacles.js','./rail.js','./vendor/three.min.js','./manifest.webmanifest',
  './privacidad.html','./creditos.html',
  './art/likeness10.webp','./art/likeness11.webp','./art/likeness12.webp','./art/likeness13.webp','./art/likeness14.webp','./art/likeness15.webp','./art/likeness16.webp','./art/likeness17.webp','./art/likeness18.webp','./art/likeness19.webp','./art/likeness5.webp','./art/likeness6.webp','./art/likeness7.webp','./art/likeness8.webp','./art/likeness9.webp',
  './voice/control.mp3','./voice/alerta-bache.mp3','./voice/alerta-zorro.mp3',
  './voice/jaque-bache.mp3','./voice/jaque-pinguino.mp3','./voice/jaque-hielo.mp3','./voice/jaque-zorro.mp3','./voice/jaque-caminera.mp3','./voice/jaque-radar.mp3','./voice/jaque-control.mp3','./voice/jaque-moto.mp3','./voice/jaque-vaca.mp3',
  './voice/jaque-raudal.mp3','./voice/jaque-catarata.mp3','./voice/jaque-derrumbe.mp3','./voice/jaque-aduana.mp3',
  './voice/1-5.mp3',
  './music/polca.mp3','./music/villera.mp3','./music/samba.mp3','./music/andina.mp3','./music/caribe.mp3','./music/corrido.mp3','./music/usa-neon.mp3','./music/europa.mp3',
  './music/cumbia.mp3','./music/regueton.mp3','./music/rock.mp3','./music/tribuna.mp3','./music/neon.mp3',
  './via192.png','./via512.png','./rally.html','./clasico.html','./recorrido.js',
  './patrocinio.js','./rally.webp','./icon192.png','./icon512.png',
  ...[0,1,2,3].flatMap(i=>[
    './art/vehicle'+i+'.webp','./art/scenic'+i+'.webp','./art/ridge'+i+'.webp','./art/barrier'+i+'.webp'
  ]),
  ...Array.from({length:23},(_,i)=>[
    './art/pilot'+i+'.webp','./art/signature'+i+'.webp',
    ...[0,1,2,3,4].map(j=>'./voice/'+i+'-'+j+'.mp3')
  ]).flat(),
  ...Array.from({length:10},(_,k)=>
    [0,1,2,3,4].map(j=>'./voice/'+(23+k)+'-'+j+'.mp3')
  ).flat()
];
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(key=>
    key!==CACHE && (key.startsWith('gran-carrera-distrito-caos-') || key.startsWith('gran-carrera-via-libre-') || /^ruta-mundial-\d/.test(key))
  ).map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const urlObj=new URL(event.request.url);
    const pathname=urlObj.pathname;
    const isLocalDev=urlObj.hostname==='localhost'||urlObj.hostname==='127.0.0.1';
    if(isLocalDev||pathname.endsWith('/patrocinio.js')||pathname.endsWith('/anuncios-config.js')){
      try{
        const response=await fetch(event.request,{cache:'no-cache'});
        if(response.ok){
          await cache.put(event.request,response.clone());
          return response;
        }
      }catch{}
      return await cache.match(event.request,{ignoreSearch:true})||Response.error();
    }
    const copy=await cache.match(event.request,{ignoreSearch:true});
    if(event.request.mode!=='navigate'&&copy){
      const range=event.request.headers.get('Range');
      const bytes=range && /^bytes=(\d+)-(\d*)$/.exec(range);
      if(!bytes)return copy;
      const blob=await copy.blob(), start=Number(bytes[1]);
      const end=Math.min(blob.size-1,bytes[2]?Number(bytes[2]):blob.size-1);
      if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
      return new Response(blob.slice(start,end+1,blob.type),{status:206,headers:{
        'Content-Type':blob.type,'Content-Length':String(end-start+1),
        'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Accept-Ranges':'bytes'
      }});
    }
    try{return await fetch(event.request);}
    catch{return copy || (event.request.mode==='navigate'?await cache.match('./index.html'):null) || Response.error();}
  }));
});
