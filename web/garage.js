'use strict';

const GARAGE = [
  {name:'Fórmula Chispa', role:'Velocidad', ability:'Turbo', detail:'Más aceleración. El turbo es potente y dura poco.', speed:27, jump:570, cooldown:1.45, burst:.30, push:175, accent:'#ffc274'},
  {name:'Moto Volantín', role:'Saltos', ability:'Salto aéreo', detail:'Salta más alto. Usá el impulso en el aire para ganar altura.', speed:0, jump:619, cooldown:1.24, burst:.20, push:108, lift:305, accent:'#7bf6d8'},
  {name:'Camión Rompetramas', role:'Blindaje', ability:'Embestida', detail:'Una vida extra. La embestida dura más y atraviesa barricadas.', speed:-17, jump:574, armor:1, cooldown:1.9, burst:.44, push:130, accent:'#ff879e'},
  {name:'Planeador Cometa', role:'Flotación', ability:'Planeo', detail:'Cae más despacio. El impulso sostiene el planeo sobre los huecos.', speed:-8, jump:567, gravity:.82, cooldown:1.7, burst:.44, push:110, accent:'#caa8ff'},
  {name:'Helicóptero Rasante', role:'Vuelo rasante', ability:'Turbina aérea', detail:'Sobrevuela baches comunes sin daño y cae suavemente.', speed:12, jump:610, gravity:.74, lift:260, flying:true, cooldown:1.40, burst:.34, push:135, accent:'#5eead4'},
  {name:'Cuasi 4×4 ATV', role:'Todoterreno', ability:'Tracción 4×4', detail:'Inmune a charcos, barro y hielo. Salto ágil de rally.', speed:14, jump:596, noSlip:true, cooldown:1.35, burst:.32, push:148, accent:'#a3e635'},
  {name:'Motosierra-Móvil', role:'Ataque rápido', ability:'Sierra Turbo', detail:'Dispara proyectiles un 35 % más seguido y corta barreras.', speed:21, jump:580, fastFire:true, cooldown:1.38, burst:.34, push:165, accent:'#fb923c'},
  {name:'Tanque Blindado', role:'Artillería', ability:'Cañón Doble', detail:'+1 vida extra, orugas anti-hielo y proyectil doble pesado.', speed:-12, jump:560, armor:1, noSlip:true, heavyGun:true, cooldown:1.80, burst:.46, push:150, accent:'#94a3b8'}
];
const CLASSIC_HANDLING = {name:'Clásico',ability:'Impulso',speed:0,jump:570,cooldown:1.6,burst:.28,push:150,accent:'#8ff4d8'};
const assetURL = name => window.arcadeAssets?.[name] || './'+name;
const STATIC_ART_PILOTS = 23;
// Pilotos cuyo arte se dibuja como caricatura original (sin fotos reales)
const GENERATED_ART_PILOTS = new Set([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
const STATIC_ART_VEHICLES = 4;
const imageAssets = new Map();
const generatedThumbs = new Map();

function makeProPortrait(index) {
  const key = 'pilot' + index;
  if (generatedThumbs.has(key)) return generatedThumbs.get(key);
  const p = RUNNERS[index] || RUNNERS[0];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d');
  const bg = ctx.createRadialGradient(128, 96, 18, 128, 128, 145);
  bg.addColorStop(0, p.trim || '#ffd27a');
  bg.addColorStop(0.52, p.jersey || '#2e588a');
  bg.addColorStop(1, '#0d192b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  // Aro luminoso de estudio
  ctx.strokeStyle = 'rgba(255,244,210,0.38)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.stroke();
  const face = typeof faceFrame === 'function' ? faceFrame(index, 1) : null;
  if (face) ctx.drawImage(face, 14, 16, 228, 228);
  // Brillo superior sutil
  const sheen = ctx.createLinearGradient(0, 0, 0, 120);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 256, 120);
  const img = new Image();
  img.src = cv.toDataURL('image/png');
  generatedThumbs.set(key, img);
  return img;
}

function makeProKartThumb(index) {
  const key = 'signature' + index;
  if (generatedThumbs.has(key)) return generatedThumbs.get(key);
  const spec = (typeof SIGNATURE_KARTS !== 'undefined' && SIGNATURE_KARTS[index]) || { name: 'Kart Pro', colors: [0x3884d6, 0xffd26a] };
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const c1 = hex(spec.colors[0]), c2 = hex(spec.colors[1]);
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#162842');
  bg.addColorStop(1, '#0a1424');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  // Sombra de pista
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(128, 180, 92, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Chasis estilizado
  ctx.fillStyle = c1;
  ctx.beginPath();
  ctx.roundRect(42, 114, 172, 48, 22);
  ctx.fill();
  // Franja aerodinámica y alerón
  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.roundRect(62, 102, 118, 20, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(172, 82, 42, 16, 6);
  ctx.fill();
  // Ruedas anchas
  for (const wx of [78, 176]) {
    ctx.fillStyle = '#1b1d2b';
    ctx.beginPath();
    ctx.arc(wx, 164, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.arc(wx, 164, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(spec.name.slice(0, 14).toUpperCase(), 128, 52, 228);
  const img = new Image();
  img.src = cv.toDataURL('image/png');
  generatedThumbs.set(key, img);
  return img;
}

function makeProVehicleThumb(index) {
  const key = 'vehicle' + index;
  if (generatedThumbs.has(key)) return generatedThumbs.get(key);
  const spec = GARAGE[index] || GARAGE[0];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#182c49');
  bg.addColorStop(1, '#0b1526');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(128, 188, 92, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = spec.accent || '#5eead4';
  if (index === 4) {
    // Helicóptero Rasante
    ctx.fillRect(36, 78, 184, 7);
    ctx.fillRect(122, 82, 12, 26);
    ctx.beginPath();
    ctx.ellipse(116, 134, 62, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(164, 124, 58, 14);
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(94, 130, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(64, 176);
    ctx.lineTo(172, 176);
    ctx.stroke();
  } else if (index === 5) {
    // Cuasi 4x4 ATV
    ctx.beginPath();
    ctx.roundRect(54, 108, 148, 42, 16);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(92, 86, 14, 26);
    ctx.fillRect(78, 82, 42, 8);
    for (const wx of [76, 180]) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, 164, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(wx, 164, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (index === 6) {
    // Motosierra-Móvil
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(24, 128, 66, 20, 8);
    ctx.fill();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.roundRect(78, 106, 140, 48, 16);
    ctx.fill();
    for (const wx of [98, 188]) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, 166, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(wx, 166, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Tanque Blindado
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(42, 142, 172, 40, 20);
    ctx.fill();
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.roundRect(54, 114, 146, 34, 12);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(88, 88, 76, 30, 10);
    ctx.fill();
    ctx.fillRect(28, 98, 68, 12);
  }
  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(spec.name.toUpperCase(), 128, 46, 232);
  const img = new Image();
  img.src = cv.toDataURL('image/png');
  generatedThumbs.set(key, img);
  return img;
}

function picture(file) {
  if (/^pilot\d+$/.test(file)) {
    const idx = Number(file.slice(5));
    if (idx >= STATIC_ART_PILOTS || GENERATED_ART_PILOTS.has(idx)) return makeProPortrait(idx);
  }
  if (/^signature\d+$/.test(file)) {
    const idx = Number(file.slice(9));
    if (idx >= STATIC_ART_PILOTS || GENERATED_ART_PILOTS.has(idx)) return makeProKartThumb(idx);
  }
  if (/^vehicle\d+$/.test(file)) {
    const idx = Number(file.slice(7));
    if (idx >= STATIC_ART_VEHICLES) return makeProVehicleThumb(idx);
  }
  if (!imageAssets.has(file)) {
    const art = new Image();
    art.src = assetURL('art/'+file+'.webp');
    imageAssets.set(file, art);
  }
  return imageAssets.get(file);
}
function readyArt(file) {
  if (/^pilot\d+$/.test(file)) {
    const slot = Number(file.slice(5));
    if (window.customAvatarMap?.has(slot)) return window.customAvatarMap.get(slot);
    if (window.customAvatarImage && window.customAvatarSlot === slot) return window.customAvatarImage;
  }
  const art = picture(file);
  return art.complete && art.naturalWidth ? art : null;
}
const pilotsArt = RUNNERS.map((_, i) => picture('pilot'+i));
[0, 1, 2, 3].forEach(i => {picture('vehicle'+i); picture('scenic'+i); picture('ridge'+i); picture('barrier'+i);});
for (let i = STATIC_ART_VEHICLES; i < GARAGE.length; i++) picture('vehicle'+i);

// Árbitro estricto de canal único para voces: NUNCA permite superposición entre personajes y avisos ¡Jaque!
let playingVoice = null;
let playingVoiceKind = '';
let voiceToken = 0;
let pilotVoiceLockUntil = 0;
let lastJaqueClip = '';
let lastJaqueTime = 0;
let subtitleTimeout = 0;

function hideVoiceSubtitle() {
  clearTimeout(subtitleTimeout);
  const el = $('voice-subtitle');
  if (el) el.hidden = true;
}

function showVoiceSubtitle(pilotIndex, line) {
  const el = $('voice-subtitle');
  if (!el) return;
  const key = pilotIndex + '-' + line;
  const pilot = RUNNERS[pilotIndex];
  const explicit = (typeof VOICE_SUBTITLES !== 'undefined' && VOICE_SUBTITLES[key]) ||
    (line === 3 && typeof WORLD_SHOT_LINES !== 'undefined' && WORLD_SHOT_LINES[pilotIndex] ? '«' + WORLD_SHOT_LINES[pilotIndex] + '»' : '');
  const phrase = explicit || (pilot ? '«' + pilot.intro + '»' : '');
  if (!phrase) return;
  el.innerHTML = '';
  const main = document.createElement('strong');
  main.textContent = (pilot ? pilot.name + ': ' : '') + phrase;
  const note = document.createElement('small');
  note.textContent = 'Parodia original ficticia · frase parófona humorística (no corresponde a citas reales)';
  el.append(main, note);
  el.hidden = false;
  clearTimeout(subtitleTimeout);
  subtitleTimeout = setTimeout(() => { el.hidden = true; }, 3800);
}

function isVoiceBusy() {
  if (performance.now() < pilotVoiceLockUntil) return true;
  return Boolean(playingVoice && !playingVoice.paused && !playingVoice.ended);
}

function stopVoice() {
  voiceToken++;
  pilotVoiceLockUntil = 0;
  hideVoiceSubtitle();
  if (playingVoice) {
    try {
      playingVoice.pause();
      playingVoice.currentTime = 0;
    } catch {}
  }
  playingVoice = null;
  playingVoiceKind = '';
}

// Voz propia del personaje elegido (máxima prioridad: corta avisos previos y bloquea superposiciones)
function playVoice(index, line) {
  showVoiceSubtitle(index, line);
  if (typeof muted !== 'undefined' && muted) return Promise.resolve();
  const token = ++voiceToken;
  if (playingVoice) {
    try { playingVoice.pause(); playingVoice.currentTime = 0; } catch {}
  }
  // Los pilotos 33..41 usan su jingle musical sintetizado para evitar peticiones 404 de audio
  if (index >= 33) {
    playingVoice = null;
    playingVoiceKind = 'pilot';
    pilotVoiceLockUntil = performance.now() + 1050;
    if (typeof playPilotJingle === 'function') playPilotJingle(index);
    return Promise.resolve();
  }
  const audio = new Audio(assetURL('voice/'+index+'-'+line+'.mp3'));
  audio.volume = .84;
  playingVoice = audio;
  playingVoiceKind = 'pilot';
  pilotVoiceLockUntil = performance.now() + 2100;
  audio.onended = () => {
    if (voiceToken === token) {
      playingVoice = null;
      playingVoiceKind = '';
      pilotVoiceLockUntil = 0;
    }
  };
  return audio.play().catch(() => {
    if (voiceToken === token) {
      playingVoice = null;
      playingVoiceKind = '';
      pilotVoiceLockUntil = 0;
    }
  });
}

// Aviso de copiloto vial ("¡Jaque, bache!", "¡Jaque, pingüino!", "¡Jaque, hielo!", "¡Jaque, zorro!", "¡Jaque, raudal!", etc.)
// Jamás pisa ni se superpone sobre la voz de ningún personaje.
function playRoadVoice(clip) {
  if (typeof muted !== 'undefined' && muted) return Promise.resolve();
  if (isVoiceBusy()) return Promise.resolve();
  const nowMs = performance.now();
  if (clip === lastJaqueClip && nowMs - lastJaqueTime < 4800) return Promise.resolve();
  if (nowMs - lastJaqueTime < 2600) return Promise.resolve();

  const token = ++voiceToken;
  lastJaqueClip = clip;
  lastJaqueTime = nowMs;
  const audio = new Audio(assetURL('voice/'+clip+'.mp3'));
  audio.volume = .80;
  playingVoice = audio;
  playingVoiceKind = 'copilot';
  audio.onended = () => {
    if (voiceToken === token) {
      playingVoice = null;
      playingVoiceKind = '';
    }
  };
  return audio.play().catch(() => {
    if (voiceToken === token) {
      playingVoice = null;
      playingVoiceKind = '';
    }
  });
}

function garageCar(x,y,vehicle,pilot,clock,grounded,boost,showroom=false){
  const id=vehicle ?? 0, baseId=id>=STATIC_ART_VEHICLES?[3,1,0,2][(id-STATIC_ART_VEHICLES)%4]:id;
  const car=readyArt('vehicle'+baseId), portrait=readyArt('pilot'+pilot);
  const kit=GARAGE[id]||GARAGE[0], size=showroom?2.95:1.05, hover=(id===3||id===4)?Math.sin(clock*7)*2.5-4:0;
  const lean=showroom?-.025:boost?-.10:grounded?Math.sin(clock*40)*.012:-.09;
  if(!car){
    character(x,y,pilot,clock,grounded,boost,showroom);
    return;
  }
  c.save(); c.translate(x,y); c.scale(size,size);
  if(grounded || showroom){
    oval(0,-1,50,7,'#11162467');
    oval(1,-1,41,4,'#110b2d78');
  }
  c.translate(0,hover);c.rotate(lean);
  if(boost){
    const vapor=gradient(-102,-23,-20,-23,[[0,kit.accent+'00'],[.62,kit.accent+'8c'],[1,'#fff8e6']]);
    for(let j=0;j<4;j++)line(vapor,3-j*.4,[[-96+j*7,-12-j*7],[-39,-11-j*6]]);
  }
  if(id===3||id===4){
    oval(0,-3,52,9,'#997cf659');
    oval(0,-6,34,3,'#7bffdaab');
  }
  const w=showroom?139:108, unit=w/480;
  const carY=-[289,272,296,235][baseId]*unit;
  const seatX=([179,165,190,318][baseId]-240)*unit;
  const seatY=carY+[119,126,110,134][baseId]*unit;
  const headWidth=showroom?41:38;
  if(portrait&&baseId!==2)c.drawImage(portrait,seatX-headWidth/2,seatY-headWidth*.82,headWidth,headWidth);
  const artHeight=w*car.naturalHeight/car.naturalWidth;
  c.drawImage(car,-w/2,carY,w,artHeight);
  if(baseId===2 && portrait){
    c.save();
    c.beginPath();c.roundRect(seatX-42*unit,seatY-25*unit,75*unit,40*unit,2);c.clip();
    c.globalAlpha=.92;c.drawImage(portrait,seatX-11,seatY-14,22,22);c.restore();
  }
  c.restore();
  if(showroom && portrait){
    const at=x-146, top=y-251;
    oval(at,top,49,49,'#291c37ba');oval(at,top,43,43,'#ffd2ab47');
    c.drawImage(portrait,at-49,top-58,98,98);
    textAt(RUNNERS[pilot].name.toUpperCase(),at,top+66,12,'#fff1de','center',132);
  }
}

function artRidge(stage,camera) {
  const art=readyArt('ridge'+stage);
  if(!art)return false;
  const span=stage===0||stage===3?1180:1050;
  const shift=camera*.15, h=span*art.naturalHeight/art.naturalWidth;
  const y=GROUND+24-h;
  for(let i=Math.floor(shift/span)-1;i<=(shift+width)/span+1;i++){
    c.save();c.translate(i*span-shift+(i%2?span:0),y);
    if(i%2)c.scale(-1,1);
    c.drawImage(art,0,0,span+1,h);
    c.restore();
  }
  return true;
}

function scenicProps(stage,camera){
  const art=readyArt('scenic'+stage);
  if(!art)return;
  const tile=425, shift=camera*.36;
  for(let id=Math.floor(shift/tile)-1;id<=(shift+width)/tile+1;id++){
    const x=id*tile-shift+(id%2)*45;
    const w=stage===0||stage===3?176:167, h=w*art.naturalHeight/art.naturalWidth;
    c.save();c.globalAlpha=.86+Math.abs(id%3)*.06;c.translate(x,GROUND+29);
    if(id%2)c.scale(-1,1);
    c.drawImage(art,-w/2,-h,w,h);c.restore();
  }
}

function finishLighting(){
  const wash=c.createRadialGradient(width*.54,HEIGHT*.45,Math.min(120,width*.22),width*.53,HEIGHT*.46,Math.max(HEIGHT*.56,width*.62));
  wash.addColorStop(0,'#11122b00');wash.addColorStop(.71,'#15102f10');wash.addColorStop(1,'#11122882');
  c.fillStyle=wash;c.fillRect(0,0,width,HEIGHT);
}

function debris(x,y,color){
  for(let i=0;i<13;i++){
    const angle=Math.random()*Math.PI*2, power=60+Math.random()*190;
    game.particles.push({x,y,vx:Math.cos(angle)*power,vy:Math.sin(angle)*power-70,
      time:.48+Math.random()*.3,color,r:3+Math.random()*6,shard:true,angle});
  }
}
