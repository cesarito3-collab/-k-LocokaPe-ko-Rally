'use strict';
const $ = id => document.getElementById(id);
const canvas = $('track'), c = canvas.getContext('2d',{alpha:false});
const fxCanvas = $('fx-overlay'), fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
const GROUND=397, HEIGHT=495, STEP=1/120;
const LEVELS=[
  {name:'Patagonia', subtitle:'Obras eternas', sky:['#16497c','#85dada','#fce1ae'], far:'#4c7ca1', near:'#2a637c', turf:'#9ee4e1', dirt:'#2a506c', gold:'#ffd77d', city:false},
  {name:'Asunción', subtitle:'Trámite exprés', sky:['#214ca1','#a696cf','#ffd8a5'], far:'#6266a3', near:'#523f75', turf:'#a8ecd1', dirt:'#285d57', gold:'#ffcd7d', city:true},
  {name:'Buenos Aires', subtitle:'Peaje sorpresa', sky:['#1d2c6e','#b16f9e','#ffd299'], far:'#785786', near:'#4c396d', turf:'#ffd28c', dirt:'#794e59', gold:'#ffe48f', city:true},
  {name:'Altiplano', subtitle:'Operativo selfie', sky:['#483b86','#e483a1','#ffdba4'], far:'#96608a', near:'#71527f', turf:'#ffd29c', dirt:'#655479', gold:'#ffe58b', city:false}
];
const MODES=[
  {name:'Paseo', speed:245, hearts:4, gap:78, hazard:1},
  {name:'Rally', speed:285, hearts:3, gap:98, hazard:2},
  {name:'Caos', speed:330, hearts:2, gap:120, hazard:3}
];
const JOKES=[
  ['OBRA ETERNA','Inauguraron el cartel. La obra sigue en estudio.'],
  ['FALTA UN SELLO','El trámite digital pide tres fotocopias.'],
  ['TASA NUEVA','Hay una tasa para consultar cuánto cuesta la tasa.'],
  ['EN VIVO','Cerraron la calle para grabar un video sobre movilidad.'],
  ['COPA DEL REBUSQUE','La feria cobra inscripción. El puesto de reclamos cobra entrada.']
];
const SIGNATURE_RIDE=GARAGE.length;
let inspecting=null;
let width=850, scale=1, dpr=1, runner=0, vehicle=railScene?SIGNATURE_RIDE:0, game=null, mode='home', now=0, last=0, accumulator=0;
let muted=load('via.muted',false)===true, sound=null, installPrompt=null, challenge=null;
const input={brake:false,fireHeld:false,held:false, buffer:0, dash:false,lane:0,slide:false,fire:false};
const day=()=>Math.floor(Date.now()/86400000);
function random(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const seconds=t=>(t/100).toFixed(2)+' s';
function load(key, fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function save(key, value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
function rutaVelocidad51(tier, stepIndex, lap=1){
  return MODES[tier].speed-16+Math.round(72*(1-Math.exp(-Math.max(0,stepIndex)/24)))+Math.max(0,(lap||1)-1)*12;
}

function layout(){
  const bounds=canvas.getBoundingClientRect();
  dpr=Math.min(window.devicePixelRatio||1,2);
  scale=bounds.height/HEIGHT;
  width=bounds.width/scale;
  if(width<460){
    scale=bounds.width/460;
    width=460;
  }
  canvas.width=Math.round(bounds.width*dpr);
  canvas.height=Math.round(bounds.height*dpr);
  if(fxCanvas){
    fxCanvas.width=canvas.width;
    fxCanvas.height=canvas.height;
  }
  draw();
}

function route(stage,tier,seed,daily){
  const rng=random(seed), diff=MODES[tier];
  const platforms=[], pickups=[], hazards=[], signs=[], safe=[{x:85,y:GROUND}];
  const loops=daily?7:10;
  const add=(x,y,w)=>platforms.push({x,y,w});
  const coins=(x,y,count,arc=0)=>{
    for(let k=0;k<count;k++)pickups.push({x:x+k*29,y:y-Math.sin(k/Math.max(1,count-1)*Math.PI)*arc,taken:false});
  };
  const hazard=(x,y)=>
    hazards.push({x,y,kind:(stage+Math.floor(rng()*3))%4,spent:false});
  add(-500,GROUND,1030);
  coins(205,GROUND-50,5,37);
  signs.push({x:365,label:'↑  SALTÁ'});
  let cursor=530;
  for(let i=0;i<loops;i++){
    const gap=diff.gap+Math.floor(rng()*20), start=cursor+gap;
    const size=478+Math.floor(rng()*92);
    add(start,GROUND,size);
    add(start+42,GROUND-69,150);
    add(start+211,GROUND-126,119);
    if(i%3!==1)add(start+355,GROUND-64,105);
    coins(cursor-46,GROUND-43,6,39);
    coins(start+55,GROUND-102,4);
    coins(start+222,GROUND-159,4);
    if(i===1||i===4||i===7){
      safe.push({x:start+44,y:GROUND});
      signs.push({x:start+44,label:'PUESTO DE CONTROL'});
    }
    if(i>=1){
      hazard(start+180,GROUND);
      if(diff.hazard>=2 && i%2===0)hazard(start+277,GROUND-126);
      if(diff.hazard>=3 && i%3!==1)hazard(start+417,GROUND-64);
    }
    if(i%2===0)signs.push({x:start+96,label:JOKES[stage][0],joke:true});
    cursor=start+size;
  }
  add(cursor,GROUND,640);
  coins(cursor+25,GROUND-42,5);
  return {platforms,pickups,hazards,signs,safe,finish:cursor+395};
}

function begin(config){
  const savedExp=config?.resumeExpedition&&typeof leerProgresoExpedicion==='function'?leerProgresoExpedicion():null;
  const world=Boolean(savedExp||config?.world);
  const pickedStart=clamp(Number($('route-start')?.value)||0,0,WORLD_STAGES.length-1);
  const stage=savedExp?savedExp.stage:world?(WORLD_OFFSET+(config?.startIdx??pickedStart)):(config?.stage??+$('level').value);
  const tier=savedExp?savedExp.tier:(config?.tier??+$('difficulty').value);
  const daily=config?.daily??false, featured=config?.featured===true;
  const seed=savedExp?savedExp.seed:(config?.seed??(54321+(world?WORLD_OFFSET:stage)*391));
  const pilot=savedExp?savedExp.pilot:(config?.pilot??runner);
  const selectedRide=savedExp?savedExp.ride:(config?.ride??vehicle);
  const diff=MODES[tier];
  const useRail=config?.rail??Boolean(railScene);
  const ride=!useRail&&selectedRide===SIGNATURE_RIDE?SIGNATURE_KARTS[pilot].chassis:selectedRide;
  const handling=vehicleHandling(ride,pilot);
  if(useRail&&!railScene){
    $('invite').textContent='Este desafío necesita WebGL.';
    return;
  }
  const legacyRoute=config?.legacyRoute===true;
  const routeSeed=(world&&DISTRICTS[stage]?.index!==undefined)?seed+DISTRICTS[stage].index*391:seed;
  const course=useRail?railRoute(stage,tier,routeSeed,daily,!legacyRoute):route(stage,tier,seed,daily);
  const machine=useRail&&!legacyRoute&&DISTRICTS[stage].index!==undefined;
  const worldStartIdx=savedExp?.worldStartIdx??(world?stage-WORLD_OFFSET:0);
  const worldStepsDone=savedExp?.worldStepsDone??0;
  const worldLap=savedExp?.worldLap??1;
  game={stage,tier,daily,featured,seed,pilot,ride,initialRide:ride,legacyRoute,handling,diff,world,machine,rail:useRail,
    worldStartIdx,worldStepsDone,worldLap,...course,
    x:85,y:GROUND,vy:0,lane:0,side:0,slide:0,
    hearts:diff.hearts+(handling.armor||0),grounded:true,coyote:0,clock:0,count:0,checkpoint:0,
    fuel:100,poorFuel:0,wear:0,gun:0,drag:0,skid:0,roadSpeed:0,rattle:0,combo:0,bestCombo:0,comboFlash:0,
    burst:0,cool:0,shots:[],shotCooldown:0,flash:0,headline:3,
    shake:0,hitStop:0,pitDip:0,pitVel:0,landSquash:0,
    screenFlash:0,screenFlashColor:'#ffce62',patrolStrobe:0,
    calloutText:'',calloutColor:'#ffdf7e',calloutTimer:0,nextHazardVoice:2.6,
    revivals:0,workshopAds:0,totalActions:0,rivalPasses:0,topSpeedKmh:0,lastLootEarned:0,lootDoubled:false,
    touchBrakeTimer:0,holdingSlideBtn:false,
    news:(useRail?'Freno + giro carga el derrape. Soltá para salir con turbo.':'Mantené el salto para llegar más alto.')+' · X: '+handling.ability+(useRail?' · C: '+PILOT_SHOTS[pilot][0]:''),
    particles:[], target:config?.target??0};
  if(machine){
    initializeMachine(game);
    game.maxHearts=world?[17,11,8][tier]+(handling.armor||0):[8,6,4][tier]+(handling.armor||0);
    game.hearts=game.maxHearts;
  }
  if(savedExp&&machine){
    Object.assign(game,{
      hearts:clamp(savedExp.hearts??game.maxHearts,1,game.maxHearts),
      oil:savedExp.oil??100,front:savedExp.front??100,tires:savedExp.tires??100,
      fuel:Math.max(35,savedExp.fuel??100),poorFuel:savedExp.poorFuel??0,
      wear:savedExp.wear??0,gun:savedExp.gun??0,gold:savedExp.gold??6,cash:savedExp.cash??0,
      count:savedExp.count??0,bestCombo:savedExp.bestCombo??0
    });
    game.oilLeak=game.wear>=.41||game.front<48;
  }
  mode='play'; clearInput(); accumulator=0;
  if(world){
    const zIndex=DISTRICTS[stage].index||0;
    game.diff={...diff,speed:rutaVelocidad51(tier,Math.max(zIndex,worldStepsDone),worldLap)};
    game.news=(savedExp?'Retomando nivel '+(zIndex+1)+'/51: ':'Nivel '+(zIndex+1)+'/51 · ')+DISTRICTS[stage].news;
    game.headline=4;
    if(typeof guardarProgresoExpedicion==='function')guardarProgresoExpedicion(game);
  }
  if(typeof Anuncios!=='undefined')Anuncios.notificarJuegoActivo(true);
  if(typeof syncViewportMode==='function')syncViewportMode(true);
  if(!load('via.onboarded',false)){
    save('via.onboarded',true);
    const touchDev=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
    game.calloutText=touchDev?'👆 DESLIZÁ ◀ ▶ · TOCÁ SALTO · ↓ DERRAPE':'⌨️ ← → CARRIL · ↑ SALTO · X TURBO · C LANZAR';
    game.calloutColor='#9af4da';
    game.calloutTimer=3.4;
  }
  $('home').hidden=true;$('result').hidden=true;$('pause-options').hidden=true;$('hud').hidden=false;$('controls').hidden=false;
  $('fire').hidden=!useRail;
  $('steering').hidden=!useRail;$('slide').hidden=!useRail;
  $('pause').textContent='II';$('pause').disabled=false;$('workshop').hidden=true;
  updateStageLabel();
  updateHUD();
  if(!muted)playVoice(pilot,0);
}
function updateStageLabel(){
  const g=game, stage=(g.rail?DISTRICTS:LEVELS)[g.stage];
  const lapTag=g.world&&(g.worldLap||1)>1?'V'+g.worldLap+' · ':'';
  $('hud-stage').textContent=(g.world?lapTag+(stage.index+1)+'/'+WORLD_STAGES.length+' · ':g.featured?'Caos del día · ':g.daily?'Sprint · ':'')+stage.name+' · '+g.handling.name;
}
function advanceWorld(){
  const g=game;
  if(!g.world)return false;
  g.worldStepsDone=(g.worldStepsDone||0)+1;
  if(g.worldStepsDone>=WORLD_STAGES.length)return false;
  const prevZone=DISTRICTS[g.stage];
  let stage=g.stage+1;
  if(stage>=DISTRICTS.length){
    stage=WORLD_OFFSET;
    g.worldLap=(g.worldLap||1)+1;
  }
  const zone=DISTRICTS[stage];
  const enterNextStage=()=>{
    g.stage=stage;
    Object.assign(g,railRoute(stage,g.tier,g.seed+zone.index*391+(g.worldLap||1)*97,false));
    Object.assign(g,{x:85,y:GROUND,vy:0,lane:0,side:0,shots:[],burst:0,slide:0,festivalBoost:0,
      checkpoint:0,flash:.8,headline:4,revivals:0,workshopAds:0,
      shake:.22,hitStop:0,pitDip:0,pitVel:0,patrolStrobe:0,
      nextHazardVoice:(g.clock||0)+2.1,
      calloutText:`${zone.flag||'🏁'} NIVEL ${zone.index+1}/51 · ${zone.name.toUpperCase()}`,calloutColor:'#9af4da',calloutTimer:1.95,
      news:(zone.flag?zone.flag+' ':'')+zone.name+' · '+zone.news});
    if(zone.heal)g.hearts=Math.min(g.maxHearts,g.hearts+2);
    g.diff={...MODES[g.tier],speed:rutaVelocidad51(g.tier,Math.max(zone.index,g.worldStepsDone),g.worldLap||1)};
    g.fuel=Math.max(33,g.fuel);g.roadSpeed=0;g.drag=0;g.skid=0;
    resetRivals(g);
    if(typeof guardarProgresoExpedicion==='function')guardarProgresoExpedicion(g);
    clearInput();updateStageLabel();updateHUD();beep(420,690,.26,'triangle');
  };

  // Transición con Aduana Fronteriza al pasar de un país/región a otro
  const crossedBorder=Boolean(prevZone?.country&&zone?.country&&prevZone.country!==zone.country);
  if(crossedBorder&&typeof openCustoms==='function'){
    // Acreditar fichas ganadas en el tramo antes de entrar a la aduana
    if(typeof perfil!=='undefined'&&perfil&&g.count>0){
      perfil.fichas+=Math.max(8,Math.round(g.count*.5));
      if(typeof guardarPerfil==='function')guardarPerfil();
    }
    openCustoms(prevZone,zone,()=>enterNextStage());
    return true;
  }

  enterNextStage();
  if(typeof Anuncios!=='undefined'&&Anuncios.disponible){
    mode='ad-break';
    stopVoice();
    Anuncios.alPasarNivel(g.worldStepsDone).finally(()=>{
      if(mode==='ad-break'){
        mode='play';
        last=0;
        activateRaceAudio();
      }
    });
  }
  return true;
}
function clearInput(){
  input.brake=false;input.fireHeld=false;input.held=false;input.buffer=0;input.dash=false;input.lane=0;input.slide=false;input.fire=false;
  if(game){game.touchBrakeTimer=0;game.holdingSlideBtn=false;}
}
function registerAction(label){
  if(!game.machine&&!game.featured)return;
  const g=game;
  g.combo++;g.totalActions=(g.totalActions||0)+1;
  g.bestCombo=Math.max(g.bestCombo,g.combo);
  g.comboFlash=1.65;
  const bonus=g.combo%4===0, fever=g.combo>=8;
  if(bonus){
    g.festivalBoost=Math.max(g.festivalBoost||0,.66);
    g.shotCooldown=Math.min(g.shotCooldown,.16);g.count+=8;
  }
  const fb=$('action-feedback');
  fb.classList.toggle('fever',fever);
  fb.textContent=(fever?'🔥 FIEBRE ×2 · ':'')+(bonus?'Turbo de racha · ':label+' · ')+g.combo+'×';
}
function updateHUD(){
  $('action-feedback').hidden=!(game.machine||game.featured)||game.comboFlash<=0;
  if(game.rail){
    $('fire').textContent=game.shotCooldown>0?'C Recarga':'C Lanzar';
    $('fire').title=typeof projectileNote==='function'?projectileNote(game.pilot):PILOT_SHOTS[game.pilot][0];
    $('fire').classList.toggle('charging',game.shotCooldown>0);
  }
  $('meters').textContent=(game.world?'Vidas '+game.hearts+'/'+game.maxHearts:'♥ '.repeat(Math.max(0,game.hearts)))+'  ·  '+game.count+(game.count===1?' ficha':' fichas');
  if(game.machine)$('meters').textContent='Nafta '+Math.round(game.fuel)+'% · Disparo '+(game.gun+1)+' · '+game.count+' fichas';
  updateMachineHUD(game);
  $('drift-hud').hidden=!game.rail;
  if(game.rail){
    const charge=clamp(game.driftCharge||0,0,1), boosting=game.driftBoost>0;
    const meter=$('drift-bar'), reading=$('drift-readout');
    meter.style.setProperty('--value',(boosting?100:Math.round(charge*100))+'%');
    meter.setAttribute('aria-valuenow',String(boosting?100:Math.round(charge*100)));
    meter.classList.toggle('boosting',boosting);
    reading.textContent=boosting?'¡Turbo de derrape!':charge>=.64?'¡Perfecto!':charge>=.21?'¡Soltá!':'Derrape';
    const kmh=Math.round((game.roadSpeed||0)*.62);
    game.topSpeedKmh=Math.max(game.topSpeedKmh||0,kmh);
    $('speed-readout').textContent=kmh+' km/h';
  }
  const deltaEl=$('duel-delta');
  if(deltaEl){
    const delta=typeof duelDeltaText==='function'?duelDeltaText(game):'';
    deltaEl.hidden=!delta;
    if(delta)deltaEl.textContent=delta;
  }
  $('dash').textContent=game.cool>0?'X Recarga':'X Turbo';
  $('dash').title=game.handling.ability;
  $('dash').classList.toggle('charging',game.cool>0);
  $('progress').value=game.world?((game.worldStepsDone||0)+game.x/game.finish)/WORLD_STAGES.length:game.x/game.finish;
  $('headline').hidden=game.headline<=0;
  $('headline').textContent=game.news;
}

function beep(freq, end, duration=.14, wave='sine'){
  if(muted || !sound)return;
  if(duration>=.16)duckMusic(duration+.13);
  const at=sound.currentTime, osc=sound.createOscillator(), volume=sound.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
  volume.gain.setValueAtTime(.075,at);volume.gain.exponentialRampToValueAtTime(.001,at+duration);
  osc.connect(volume).connect(sound.destination);osc.start(at);osc.stop(at+duration+.01);
}
function particles(x,y,color,count=9){
  for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI*2, force=45+Math.random()*150;
    game.particles.push({x,y,vx:Math.cos(angle)*force,vy:Math.sin(angle)*force-35,
      time:.32+Math.random()*.24,color,r:2+Math.random()*4});
  }
}
function hurt(fallen){
  if(!fallen && game.flash>0)return;
  game.hearts--;
  beep(150,50,.23,'triangle');
  if(typeof triggerImpactFX==='function')triggerImpactFX(game,.62,'#ff5244','💥 ¡IMPACTO!');
  if(typeof vibrar==='function')vibrar([30,20,40]);
  if(game.hearts<=0){finish(false);return;}
  game.flash=1.35;game.burst=0;
  if(fallen){
    Object.assign(game,game.safe[game.checkpoint]);game.vy=0;game.grounded=true;
    game.news='Volvés al puesto de control.';game.headline=2.5;
  }else{
    game.vy=-360;game.grounded=false;particles(game.x,game.y-20,'#ff7d75',12);
  }
}
function simulate(dt){
  const g=game, car=g.handling;
  const tuning=typeof bonosTuning==='function'?bonosTuning(g):{vel:0,nitro:1};
  g.shake=Math.max(0,(g.shake||0)-dt*2.8);
  g.screenFlash=Math.max(0,(g.screenFlash||0)-dt*2.6);
  g.calloutTimer=Math.max(0,(g.calloutTimer||0)-dt);
  g.clock+=dt;
  g.headline-=dt;g.flash-=dt;g.cool-=dt;g.burst-=dt;
  g.coyote=g.grounded?.09:g.coyote-dt;
  if(input.buffer>0 && g.coyote>0){
    g.vy=-car.jump;g.grounded=false;g.coyote=0;input.buffer=0;
    particles(g.x,g.y,'#f3fff6',5);beep(290,690,.19,'triangle');
  }
  input.buffer-=dt;
  if(input.dash && g.cool<=0){
    g.cool=car.cooldown;g.burst=car.burst*tuning.nitro;
    g.vy=Math.min(g.vy,!g.grounded&&car.lift?-car.lift:20);
    if(typeof triggerImpactFX==='function')triggerImpactFX(g,.32,'#ffb84d','🚀 ¡TURBO!');
    particles(g.x-9,g.y-20,car.accent,13);beep(340,110,.24,'triangle');
  }
  input.dash=false;
  const oldY=g.y;
  g.x+=(g.diff.speed+car.speed+tuning.vel+(g.burst>0?car.push:0))*dt;
  const gravity=(g.burst>0?390:input.held&&g.vy<0?1120:1970)*(car.gravity||1);
  g.vy+=gravity*dt;g.y+=g.vy*dt;g.grounded=false;
  if(g.vy>=0){
    for(const p of g.platforms){
      if(g.x+14<p.x || g.x-14>p.x+p.w || oldY>p.y || g.y<p.y)continue;
      g.y=p.y;g.vy=0;g.grounded=true;break;
    }
  }
  if(g.y>HEIGHT+52){hurt(true);return;}
  for(const [i,p] of g.safe.entries()){
    if(i>g.checkpoint && g.x>=p.x){
      g.checkpoint=i;
      if(i===1&&!muted)playVoice(g.pilot,1);
    }
  }
  for(const p of g.pickups){
    if(p.taken || Math.abs(g.x-p.x)>24 || Math.abs(g.y-28-p.y)>34)continue;
    p.taken=true;g.count++;
    particles(p.x,p.y,'#ffd66a',5);beep(550,930,.10);
  }
  for(const p of g.hazards){
    if(p.spent || Math.abs(g.x-p.x)>31 || g.y<=p.y-39 || g.y-57>=p.y)continue;
    if(g.burst>0 || (g.vy>0 && oldY<=p.y-34)){
      p.spent=true;g.count+=2;if(g.burst<=0)g.vy=-340;
      debris(p.x,p.y-20,car.accent);beep(190,470,.15,'triangle');
    }else{
      hurt(false);
      if(mode!=='play')return;
    }
  }
  for(const sign of g.signs){
    if(sign.joke && !sign.seen && g.x>sign.x-170){
      sign.seen=true;g.news=JOKES[g.stage][1];g.headline=3;
    }
  }
  for(const p of g.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=400*dt;p.time-=dt;}
  g.particles=g.particles.filter(p=>p.time>0);
  if(g.x>=g.finish)finish(true);
  else if(Math.floor(g.clock*30)!==Math.floor((g.clock-dt)*30))updateHUD();
}

function gradient(x0,y0,x1,y1,stops){
  const g=c.createLinearGradient(x0,y0,x1,y1);
  for(const [at,color] of stops)g.addColorStop(at,color);
  return g;
}
function pill(x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
}
function oval(x,y,rx,ry,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
function shape(color,points){
  c.fillStyle=color;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
}
function line(color,weight,points){
  c.beginPath();c.lineWidth=weight;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';
  for(const [x,y] of points)c.lineTo(x,y);
  c.stroke();
}
function textAt(text,x,y,size,color,align='center',max=width){
  c.font='900 '+size+'px system-ui';c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y,max);
}

function scenery(stage,camera){
  const b=LEVELS[stage];
  c.fillStyle=gradient(0,0,0,GROUND,[[0,b.sky[0]],[.56,b.sky[1]],[1,b.sky[2]]]);
  c.fillRect(0,0,width,HEIGHT);
  const sx=width*.78, sy=HEIGHT*.24, radius=53;
  const halo=c.createRadialGradient(sx,sy,12,sx,sy,125);
  halo.addColorStop(0,'#fff9c7c8');halo.addColorStop(1,'#fff9c700');
  oval(sx,sy,125,125,halo);oval(sx,sy,radius,radius,'#fff3c7');
  for(let i=0;i<10;i++){
    const span=width+330, x=((i*231-camera*.035+now*(3+i%3))%span+span)%span-165;
    const y=80+i%5*42;
    oval(x,y,64+i%3*19,6+i%3*3,'#fff7e62c');
    oval(x+32,y+4,82,4,'#fff6e12d');
  }
  if(!artRidge(stage,camera))for(let layer=0;layer<3;layer++){
    const unit=layer===0?255:layer===1?192:125;
    const offset=camera*(.075+.085*layer), base=284+layer*42;
    for(let id=Math.floor(offset/unit)-1;id<(offset+width)/unit+2;id++){
      const x=id*unit-offset;
      const hash=(Math.imul(id+37,16807)>>>3)%127;
      const peak=base-52-hash*(layer===0?.78:.51), apex=x+unit*(.29+(hash%21)/100);
      if(b.city && layer===2){
        const w=39+hash%32,h=25+hash%83;
        const building=gradient(x,base-h,x+w,base,[[0,stage===1?'#89719f':'#a36f93'],[1,b.near]]);
        pill(x,base-h,w,h+32,2,building);
        shape('#433855',[[x+w,base-h],[x+w+12,base-h+7],[x+w+12,base+32],[x+w,base+32]]);
        for(let wx=x+7;wx<x+w-7;wx+=13)for(let wy=base-h+13;wy<base;wy+=13){
          c.fillStyle=(Math.floor(wx+wy)%4===0)?'#ffe3a78f':'#d6b6cc52';
          c.fillRect(wx,wy,5,6);
        }
        continue;
      }
      const color=layer===0?b.far:layer===1?b.near:b.dirt;
      shape(color,[[x-45,base+37],[apex,peak],[x+unit+42,base+45]]);
      shape('#111a3d39',[[apex,peak],[x+unit+42,base+45],[apex+35,base+41]]);
      if(!b.city && layer<2)shape(stage===0?'#dbf3edbd':'#ffccb19e',
        [[apex,peak],[apex+unit*.23,peak+53],[apex+22,peak+44],[apex+11,peak+56],[apex-8,peak+31],[apex-unit*.19,peak+53]]);
    }
  }
  c.fillStyle=gradient(0,GROUND-110,0,HEIGHT,[[0,'#ffdec900'],[.46,'#ffdcc944'],[1,'#17233e']]);
  c.fillRect(0,GROUND-110,width,208);
  for(let i=0;i<10;i++){
    const span=width+120,x=((i*109-camera*.36)%span+span)%span-60,y=GROUND-7+(i%3)*9;
    if(b.city){
      line('#2d395b',3,[[x,y],[x,y-59],[x+14,y-64]]);oval(x+15,y-64,5,3,'#ffde9f');
      oval(x+15,y-64,12,7,'#ffe5ae26');
    }else{
      const tall=26+(i%4)*10;
      shape('#22485d',[[x-14,y],[x,y-tall],[x+17,y]]);
      shape('#58949b',[[x-14,y],[x,y-tall],[x-3,y]]);
    }
  }
}

function platform(p,camera,b){
  const x=p.x-camera,y=p.y,w=p.w,main=y===GROUND,h=main?HEIGHT-y+5:30;
  if(x+w<-12 || x>width)return;
  const edge=main?12:8;
  c.save();c.beginPath();c.rect(Math.max(0,x),y,Math.min(width,x+w+edge)-Math.max(0,x),h);c.clip();
  shape('#15162d',[[x,y],[x+w,y],[x+w+edge,y+edge],[x+w+edge,y+h],[x,y+h]]);
  c.fillStyle=gradient(0,y,0,y+h,[[0,b.dirt],[.25,'#3e4c64'],[.62,'#273750'],[1,'#181a34']]);
  c.fillRect(x,y,w,h);
  c.fillStyle=gradient(0,y,0,y+12,[[0,b.turf],[.22,'#ffffffb0'],[.45,b.turf],[1,'#0e2036']]);
  c.fillRect(x,y,w,12);
  shape('#ffffff22',[[x,y],[x+w,y],[x+w+edge,y+edge],[x+edge,y+edge]]);
  shape('#0009207a',[[x+w,y],[x+w+edge,y+edge],[x+w+edge,y+h],[x+w,y+h]]);
  if(main){
    for(let i=0;i<Math.ceil(w/68);i++){
      const u=x+15+i*68, depth=35+(i*17%19);
      shape('#20334e',[[u-5,y+23],[u+31,y+20],[u+44,y+36],[u+32,y+depth+21],[u+3,y+depth+18]]);
      shape('#57708898',[[u-5,y+23],[u+31,y+20],[u+39,y+28],[u-2,y+30]]);
      line('#91a5ad38',1.3,[[u+40,y+48],[u+52,y+56],[u+64,y+54]]);
      if(i%3===0)line('#58dae34e',2,[[u+7,y+14],[u+18,y+14]]);
    }
    c.fillStyle=gradient(0,y+21,0,y+h,[[0,'#00000000'],[1,'#110b2b95']]);
    c.fillRect(x,y+21,w,h-21);
  }else{
    for(let u=x+13;u<x+w-4;u+=16)oval(u,y+17,2,2,'#a5c0d78c');
    c.fillStyle='#19192d';c.fillRect(x,y+25,w,5);
  }
  c.restore();
}
function token(x,y,t,k){
  y+=Math.sin(t*5+k*.9)*3;
  const w=4+7*Math.abs(Math.cos(t*3+k*.35));
  oval(x,y,w+6,16,'#ffe9a330');
  oval(x+1.8,y+1.5,w,11,'#ba732e');
  oval(x,y,w,11,gradient(x-w,y-9,x+w,y+11,[[0,'#fff4b0'],[.55,'#ffda6d'],[1,'#d49134']]));
  if(w>6)textAt('◆',x,y+3,9,'#ae6b38');
}
function signpost(x,label,b){
  c.fillStyle='#314058';c.fillRect(x-20,GROUND-54,4,54);c.fillRect(x+16,GROUND-54,4,54);
  pill(x-58,GROUND-87,116,32,5,'#192f47');pill(x-57,GROUND-85,114,2,1,b.gold);
  textAt(label,x,GROUND-67,10,'#fff2ce','center',108);
}
function obstacle(p,b,camera){
  if(p.spent)return;
  const x=p.x-camera,y=p.y, swing=Math.sin(now*5+p.x)*2;
  if(x<-50||x>width+50)return;
  oval(x,y,31,6,'#09192c6b');
  const art=readyArt('barrier'+p.kind);
  if(art){
    const w=p.kind%2?64:74, h=w*art.naturalHeight/art.naturalWidth;
    const glow=Math.sin(now*8+p.x)*2;
    oval(x+12,y-33,8+glow,7+glow,b.gold+'40');
    c.drawImage(art,x-w/2,y-h*.87,w,h);
    return;
  }
  if(p.kind===0 || p.kind===2){
    pill(x-26,y-36,52,34,6,'#12293c');
    pill(x-24,y-35,48,14,4,p.kind===0?'#ff9850':'#ffdc73');
    for(let i=-18;i<=14;i+=12)shape('#273145',[[x+i,y-35],[x+i+6,y-35],[x+i+13,y-21],[x+i+6,y-21]]);
    textAt(p.kind===0?'OBRA':'PEAJE',x,y-9,8,'#fff0d5');
    oval(x+19,y-39,4,4+swing*.2,'#ffef9b');
  }else{
    pill(x-22,y-32,44,27,5,p.kind===1?'#86dbc5':'#dda6ea');
    pill(x-18,y-40+swing,36,20,5,'#f3ebdd');
    line('#334257',2,[[x-12,y-34+swing],[x+11,y-34+swing]]);
    oval(x-11,y-6,5,5,'#15283e');oval(x+11,y-6,5,5,'#15283e');
    textAt(p.kind===1?'FILA':'SELFIE',x,y-13,8,'#303248');
  }
}
function character(x,y,index,t,grounded,burst,hero=false){
  const p=RUNNERS[index], stride=hero?0:grounded?Math.sin(t*19):.6;
  if(!hero && grounded)oval(x,y+2,24,5,'#09132855');
  c.save();c.translate(x,y);if(hero)c.scale(2.8,2.8);
  c.rotate(burst?.15:hero?-.055:.065);
  const bob=hero?Math.sin(t*2.5)*2:grounded?-Math.abs(stride)*3:0;
  c.translate(0,bob);
  line('#26344e',12,[[-6,-27],[-8+stride*9,-15],[-10+stride*15,-3]]);
  line('#314564',12,[[7,-27],[9-stride*10,-13],[8-stride*15,-3]]);
  pill(-20+stride*15,-8,21,8,4,'#20324c');pill(-1-stride*15,-8,21,8,4,p.trim);
  line('#293750',12,[[-13,-45],[-15-stride*12,-32]]);
  oval(-15-stride*12,-30,5,5,'#d79269');
  pill(-13,-51,29,31,9,gradient(-13,-51,16,-22,[[0,p.trim],[.25,p.jersey],[1,'#413750']]));
  line(p.trim,2,[[-9,-40],[11,-33]]);
  line(p.jersey,9,[[12,-45],[18+stride*10,-35]]);
  oval(20+stride*10,-34,5.5,5.5,'#e8a17d');
  const view=hero?Math.round((Math.sin(t*1.45)+1)*1.5):burst?5:4;
  c.drawImage(faceFrame(index,view),-39,-106,78,78);
  if(burst){
    line('#91ffddbe',3,[[-28,-42],[-65,-41]]);
    line('#fce38e9a',2,[[-21,-28],[-58,-28]]);
  }
  c.restore();
}
function gate(x,b){
  c.fillStyle='#202f45';c.fillRect(x-40,GROUND-101,7,101);c.fillRect(x+35,GROUND-101,7,101);
  for(let i=0;i<8;i++)for(let j=0;j<2;j++){
    c.fillStyle=(i+j)%2?'#252b3d':'#fff3dd';c.fillRect(x-40+i*10,GROUND-105+j*10,10,10);
  }
  pill(x-41,GROUND-86,83,26,4,b.gold);textAt('META',x,GROUND-67,14,'#233241');
}
function drawFXOverlay(){
  if(!fxCtx||!fxCanvas)return;
  const w=fxCanvas.width, h=fxCanvas.height;
  fxCtx.clearRect(0,0,w,h);
  const g=game;
  if(!g||(mode!=='play'&&mode!=='wreck'&&mode!=='pause'))return;
  const boosting=g.burst>0||g.driftBoost>0||g.festivalBoost>0;
  const fever=g.combo>=8;
  const speedVal=g.rail?(g.roadSpeed||0):(g.burst>0?360:240);
  const speedNorm=clamp((speedVal-255)/175,0,1)+(boosting?.45:0);

  // 1) Líneas radiales de alta velocidad / turbo / fiebre
  if(speedNorm>.08&&mode==='play'){
    const cx=w*.5+(g.rail?(g.side||0)*w*.06:0), cy=h*.41;
    const count=Math.min(34,Math.round(12+speedNorm*22));
    fxCtx.save();
    fxCtx.lineCap='round';
    for(let i=0;i<count;i++){
      const angle=(i/count)*Math.PI*2+Math.sin(now*11+i*1.7)*.09;
      const pulse=((now*6.5+i*.37)%1);
      const innerR=Math.min(w,h)*(.30+pulse*.18);
      const outerR=Math.max(w,h)*(.52+pulse*.26);
      fxCtx.strokeStyle=fever?'rgba(255,168,76,'+(.14+speedNorm*.20)+')':
        boosting?'rgba(148,250,235,'+(.16+speedNorm*.22)+')':'rgba(255,244,218,'+(.07+speedNorm*.13)+')';
      fxCtx.lineWidth=Math.max(1.2,dpr*(1.1+speedNorm*1.8));
      fxCtx.beginPath();
      fxCtx.moveTo(cx+Math.cos(angle)*innerR,cy+Math.sin(angle)*innerR);
      fxCtx.lineTo(cx+Math.cos(angle)*outerR,cy+Math.sin(angle)*outerR);
      fxCtx.stroke();
    }
    fxCtx.restore();
  }

  // 2) Escarcha polar en tramos de hielo (Ushuaia, Antártida, Siberia)
  if(g.rail&&DISTRICTS[g.stage]?.theme==='hielo'){
    const frost=fxCtx.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.33,w*.5,h*.5,Math.max(w,h)*.68);
    frost.addColorStop(0,'rgba(165,235,255,0)');
    frost.addColorStop(1,'rgba(155,230,255,0.22)');
    fxCtx.fillStyle=frost;
    fxCtx.fillRect(0,0,w,h);
  }

  // 3) Baliza policial azul/roja cuando suena ¡Jaque, zorro / caminera / radar / control!
  if((g.patrolStrobe||0)>0){
    const redTurn=Math.floor(now*14)%2===0;
    const alpha=Math.min(.38,g.patrolStrobe*.36);
    const leftGrad=fxCtx.createRadialGradient(0,0,10,0,0,w*.48);
    leftGrad.addColorStop(0,redTurn?`rgba(255,48,68,${alpha})`:`rgba(48,140,255,${alpha})`);
    leftGrad.addColorStop(1,'rgba(0,0,0,0)');
    fxCtx.fillStyle=leftGrad;
    fxCtx.fillRect(0,0,w,h);
    const rightGrad=fxCtx.createRadialGradient(w,0,10,w,0,w*.48);
    rightGrad.addColorStop(0,redTurn?`rgba(48,140,255,${alpha})`:`rgba(255,48,68,${alpha})`);
    rightGrad.addColorStop(1,'rgba(0,0,0,0)');
    fxCtx.fillStyle=rightGrad;
    fxCtx.fillRect(0,0,w,h);
  }

  // 4) Viñeta de impacto físico (choque, bache profundo, embestida o turbo)
  if((g.screenFlash||0)>0){
    const vig=fxCtx.createRadialGradient(w*.5,h*.5,Math.min(w,h)*.24,w*.5,h*.5,Math.max(w,h)*.68);
    vig.addColorStop(0,'rgba(0,0,0,0)');
    vig.addColorStop(1,g.screenFlashColor||'#ff5244');
    fxCtx.save();
    fxCtx.globalAlpha=clamp(g.screenFlash*.52,0,.55);
    fxCtx.fillStyle=vig;
    fxCtx.fillRect(0,0,w,h);
    fxCtx.restore();
  }

  // 5) Cartel arcade emergente de alerta («¡JAQUE, BACHE!», «¡JAQUE, PINGÜINO!», etc.)
  if((g.calloutTimer||0)>0&&g.calloutText&&mode!=='pause'){
    const t=g.calloutTimer;
    const pop=t>1.05?1+(t-1.05)*1.1:1;
    const fade=clamp(t*3.5,0,1);
    const fontPx=Math.round(clamp(w*.033,17*dpr,30*dpr));
    fxCtx.save();
    fxCtx.globalAlpha=fade;
    fxCtx.translate(w*.5,h*.20);
    fxCtx.scale(pop,pop);
    fxCtx.font=`900 ${fontPx}px system-ui, sans-serif`;
    const padX=18*dpr, padY=9*dpr;
    const tw=Math.min(w*.88,fxCtx.measureText(g.calloutText).width+padX*2);
    const th=fontPx+padY*2;
    fxCtx.fillStyle='rgba(10,20,36,0.86)';
    fxCtx.strokeStyle=g.calloutColor||'#ffdf7e';
    fxCtx.lineWidth=Math.max(2,2.6*dpr);
    fxCtx.beginPath();
    if(fxCtx.roundRect)fxCtx.roundRect(-tw/2,-th/2,tw,th,999);
    else fxCtx.rect(-tw/2,-th/2,tw,th);
    fxCtx.fill();
    fxCtx.stroke();
    fxCtx.fillStyle=g.calloutColor||'#ffdf7e';
    fxCtx.textAlign='center';
    fxCtx.textBaseline='middle';
    fxCtx.fillText(g.calloutText,0,1*dpr,tw-padX);
    fxCtx.restore();
  }
}

function draw(){
  const menu=mode==='home';
  const stage=menu?Number($('level').value)||0:game.stage;
  const depth=Boolean(railScene&&(menu||game.rail));
  $('depth').hidden=!depth;
  $('screen').classList.toggle('rail-mode',depth);
  if(depth){
    if(menu&&inspecting){
      railScene.inspect(runner,vehicle,inspecting,+$('inspect-angle').value);
    }else railScene.show(menu?null:game,now,menu,stage,menu?vehicle:game.ride,menu?runner:game.pilot);
    drawFXOverlay();
    return;
  }
  const b=LEVELS[stage];
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle=gradient(0,0,0,Math.max(1,canvas.height),[[0,b.sky[0]],[.45,b.sky[0]],[.57,'#192744'],[1,'#192744']]);
  c.fillRect(0,0,canvas.width,canvas.height);
  const frameY=(canvas.height-HEIGHT*scale*dpr)/2;
  const shake2d=!menu&&game?.shake>0?game.shake*7*dpr:0;
  const jx=shake2d?Math.sin(now*73)*shake2d:0, jy=shake2d?Math.cos(now*89)*shake2d:0;
  c.save();c.setTransform(scale*dpr,0,0,scale*dpr,jx,frameY+jy);
  const camera=mode==='home'?now*22:game.x-width*.29;
  c.beginPath();c.rect(0,0,width,HEIGHT);c.clip();scenery(stage,camera);scenicProps(stage,camera);
  if(mode==='home'){
    platform({x:camera-28,y:GROUND,w:width+55},camera,b);
    if(width>620){
      const heroX=width*.73;
      const light=c.createRadialGradient(heroX,GROUND-110,15,heroX,GROUND-110,220);
      light.addColorStop(0,'#fff2ae85');light.addColorStop(1,'#ffd57a00');
      oval(heroX,GROUND-110,220,220,light);
      garageCar(heroX,GROUND-1,vehicle,runner,now,true,false,true);
      textAt(GARAGE[vehicle].name.toUpperCase(),heroX+6,GROUND+43,19,'#fff4dc','center',width*.35);
    }
  }else{
    for(const p of game.platforms)platform(p,camera,b);
    for(const s of game.signs)if(s.x-camera>-90 && s.x-camera<width+90)signpost(s.x-camera,s.label,b);
    for(const [i,p] of game.pickups.entries())if(!p.taken && p.x-camera>-20 && p.x-camera<width+20)token(p.x-camera,p.y,now,i);
    for(const p of game.hazards)obstacle(p,b,camera);
    if(game.finish-camera<width+60)gate(game.finish-camera,b);
    for(const p of game.particles){
      c.globalAlpha=Math.min(1,p.time*3);
      if(p.shard){
        c.save();c.translate(p.x-camera,p.y);c.rotate(p.angle+p.time*13);
        shape(p.color,[[-p.r,0],[0,-p.r],[p.r,p.r*.55],[-p.r*.35,p.r]]);
        c.restore();
      }else oval(p.x-camera,p.y,p.r,p.r,p.color);
    }
    c.globalAlpha=1;
    if(game.flash<=0 || Math.floor(game.flash*15)%2===0)garageCar(game.x-camera,game.y,game.ride,game.pilot,game.clock,game.grounded,game.burst>0);
    if(mode==='pause'){
      c.fillStyle='#0a172caa';c.fillRect(0,0,width,HEIGHT);
      textAt('EN PAUSA',width*.5,HEIGHT*.49,42,'#fff2d4');
    }
  }
  finishLighting();
  c.restore();
  drawFXOverlay();
}

const CREWS=[
  {name:'Virales ✨', slots:[23,24,25,26,27,28,29,30,31,32]},
  {name:'Show & Stream 📺', slots:[33,34,35,36,37,38,39,40,41]},
  {name:'Pista 🏎️', slots:[0,1,2,10,19]},
  {name:'Protocolo 🏛️', slots:[4,5,6,7,8]},
  {name:'Escenario 🎤', slots:[9,11,12,13]},
  {name:'Tarima 🎙️', slots:[3,14,15,16,17,18]},
  {name:'Leyendas 🏆', slots:[20,21,22]}
];
let crew=0;
function vehicleHandling(id,pilot){
  if(id!==SIGNATURE_RIDE)return GARAGE[id]||CLASSIC_HANDLING;
  const kart=SIGNATURE_KARTS[pilot], base=GARAGE[kart.chassis];
  return {...base,name:kart.name,detail:kart.detail};
}
function updateInspector(){
  const face=inspecting==='face';
  const pilot=RUNNERS[runner], car=vehicleHandling(vehicle,runner);
  $('inspect-face').setAttribute('aria-pressed',String(face));
  $('inspect-ride').setAttribute('aria-pressed',String(!face));
  $('inspection-name').textContent=face?pilot.name:car.name;
  $('inspection-detail').textContent=face?pilot.intro:car.detail;
}
function toggleInspector(open){
  if(open&&!railScene)return;
  inspecting=open?'face':null;
  $('showcase').hidden=!open;
  $('home').hidden=open;
  if(open){$('inspect-angle').value='-14';updateInspector();$('inspect-back').focus();}
  else $('inspect').focus();
}
$('inspect').hidden=!railScene;
$('inspect').onclick=()=>toggleInspector(true);
$('inspect-back').onclick=()=>toggleInspector(false);
$('inspect-face').onclick=()=>{inspecting='face';updateInspector();};
$('inspect-ride').onclick=()=>{inspecting='ride';updateInspector();};

function selectionUI(forceCrew=false){
  if(forceCrew)crew=CREWS.findIndex(group=>group.slots.includes(runner));
  for(const [index,pick] of [...$('crews').children].entries())pick.setAttribute('aria-pressed',String(index===crew));
  for(const [index,pick] of [...$('roster').children].entries()){
    pick.hidden=!CREWS[crew].slots.includes(index);
    pick.setAttribute('aria-pressed',String(index===runner));
  }
  for(const [index,pick] of [...$('garage').children].entries())pick.setAttribute('aria-pressed',String(index===vehicle));
  const pilot=RUNNERS[runner];
  const projInfo=typeof projectileNote==='function'?' · Disparo: '+PILOT_SHOTS[runner][0]+' ('+projectileNote(runner)+')':'';
  $('pilot-detail').textContent=pilot.name+(pilot.intro?' · '+pilot.intro:'')+projInfo;
  const car=vehicleHandling(vehicle,runner);
  $('vehicle-detail').textContent=(vehicle===SIGNATURE_RIDE?car.name:car.role)+' · '+car.detail;
  const signature=$('personal-ride');
  if(signature){
    signature.querySelector('img').src=picture('signature'+runner).src;
    signature.title=SIGNATURE_KARTS[runner].name;
  }
}
function paintRoster(){
  function options(id,list,images,pick){
    for(const [i,item] of list.entries()){
      const button=document.createElement('button'), icon=images(i).cloneNode();
      icon.alt='';button.type='button';
      button.append(icon,item.name);
      button.onclick=()=>{pick(i);setChallenge(null);selectionUI();};
      $(id).append(button);
    }
  }
  for(const [i,group] of CREWS.entries()){
    const btn=document.createElement('button');btn.type='button';btn.textContent=group.name;
    btn.onclick=()=>{crew=i;selectionUI();};
    $('crews').append(btn);
  }
  options('roster',RUNNERS,i=>pilotsArt[i],i=>{runner=i;stopVoice();});
  options('garage',GARAGE,i=>picture('vehicle'+i),i=>{vehicle=i;});
  if(railScene){
    const btn=document.createElement('button'), icon=document.createElement('img');
    btn.id='personal-ride';btn.type='button';icon.alt='';
    btn.append(icon,'Kart propio');
    btn.onclick=()=>{vehicle=SIGNATURE_RIDE;setChallenge(null);selectionUI();};
    $('garage').append(btn);
  }
  $('pilot-count').textContent=RUNNERS.length+' pilotos';
  selectionUI(true);
}

async function revivirConAnuncio(){
  const g=game;
  if(!g||mode!=='result')return;
  const btn=$('revive');
  btn.disabled=true;
  stopVoice();
  const ok=await Anuncios.recompensa('Grúa Exprés (+2 vidas y auto listo)');
  btn.disabled=false;
  if(!ok){
    $('share-status').textContent='No se completó el anuncio. Podés reintentar gratis.';
    return;
  }
  g.revivals=(g.revivals||0)+1;
  g.hearts=Math.min(g.maxHearts||4,Math.max(2,Math.ceil(g.hearts||0)+2));
  g.wrecked=false;g.engineSeized=false;g.oilLeak=false;g.criticalReason='';
  if(g.machine){
    g.oil=Math.max(85,g.oil||100);
    g.front=Math.max(85,g.front||100);
    g.tires=Math.max(85,g.tires||100);
    g.fuel=Math.max(70,g.fuel||100);
    g.wear=Math.min(.15,g.wear||0);
  }
  if(g.crashPit){
    g.x=g.crashPit.x+65;g.lane=g.crashPit.lane===0?1:0;g.side=g.lane;g.crashPit=null;
  }else if(!g.rail){
    Object.assign(g,g.safe[g.checkpoint]);
  }
  g.vy=0;g.y=GROUND;g.grounded=true;g.flash=2.2;g.roadSpeed=0;g.drag=0;g.rattle=0;
  g.news='¡Grúa Exprés en pista! +2 vidas y mecánica lista.';g.headline=3;
  $('result').hidden=true;$('hud').hidden=false;$('controls').hidden=false;$('pause').disabled=false;
  mode='play';last=0;
  if(typeof syncViewportMode==='function')syncViewportMode(true);
  Anuncios.notificarJuegoActivo(true);
  activateRaceAudio();
  updateHUD();
}

function finish(win){
  mode='result';clearInput();$('workshop').hidden=true;updateHUD();$('action-feedback').hidden=true;$('headline').hidden=true;$('controls').hidden=true;$('hud').hidden=true;
  if(typeof syncViewportMode==='function')syncViewportMode(false);
  if(typeof Anuncios!=='undefined')Anuncios.notificarJuegoActivo(false);
  const g=game, time=Math.round(g.clock*100), stage=(g.rail?DISTRICTS:LEVELS)[g.stage];
  const thresholds=g.daily?[20,40]:[32,61];
  const medal=g.featured?dailyMedal(g,time):g.count>=thresholds[1]?'Oro':g.count>=thresholds[0]?'Plata':'Bronce';
  const ride=g.initialRide;
  const vehicleKey=ride===-1?'':ride===SIGNATURE_RIDE?'.'+ride+'.'+g.pilot:'.'+ride;
  const key=(g.machine?(g.world?'tour-afondo.':'rail-afondo.'):g.world?'tour.':g.rail?'rail.':'')+(g.featured?'via.afondo.'+g.seed:g.daily?'via.sprint.'+g.seed:'via.best.'+g.stage+'.'+g.tier)+vehicleKey;
  const best=load(key,null);
  const nuevoRecord=win&&(!best||time<best.time);
  if(nuevoRecord)save(key,{time,medal});
  if(win&&g.featured&&g.seed<=day())rememberDaily(g,time,medal);
  if(win&&g.world&&typeof borrarProgresoExpedicion==='function')borrarProgresoExpedicion();
  if((win&&g.world||nuevoRecord)&&typeof Anuncios!=='undefined')Anuncios.celebrarMomento();

  $('result-mode').textContent=(g.world?'EXPEDICIÓN 51 NIVELES · ':g.featured?'CAOS DEL DÍA · ':g.daily?'SPRINT DIARIO · ':'')+stage.name+' · '+g.diff.name+' · '+g.handling.name;
  $('result-title').textContent=win?(g.world?'¡51 niveles completados!':'Vía libre'):'Corte de ruta';
  $('result-info').textContent=win?medal+' · '+g.count+' fichas · '+seconds(time)
    +(g.machine?' · Puesto '+g.place+'/4 en el tramo':'')+(g.target?' · '+(time<g.target?'¡Ganaste el duelo!':time===g.target?'Empate exacto':'Rival: '+seconds(g.target)):'')
    :(g.world?stage.name+' · nivel '+(stage.index+1)+'/'+WORLD_STAGES.length:Math.min(99,Math.floor(g.x/g.finish*100))+' % del tramo')+' · '+g.count+' fichas';
  $('result-best').textContent=(nuevoRecord?'¡Nuevo récord local!':best?'Récord local · '+seconds(best.time):'')+(g.machine&&g.criticalReason&&!win?' · '+g.criticalReason:'')+(g.bestCombo?' · Mejor racha '+g.bestCombo+'×':'')+
    (g.topSpeedKmh?' · Punta '+g.topSpeedKmh+' km/h':'')+
    (g.featured&&dailyStreak(day())?' · '+dailyStreak(day())+' d de racha diaria':'');

  const quoteEl=$('result-quote');
  if(quoteEl&&typeof dichoDe==='function'){
    quoteEl.textContent='«'+dichoDe(g.pilot,win)+'» — '+RUNNERS[g.pilot].name;
    quoteEl.hidden=false;
  }
  const lootEl=$('result-loot');
  if(typeof liquidarCarreraEnPerfil==='function'){
    const botin=liquidarCarreraEnPerfil(g,win);
    g.lastLootEarned=botin.ganadas;
    if(lootEl){
      lootEl.textContent=`+${botin.ganadas} 💰 fichas sumadas al Taller`+(botin.bonoMisiones?` · ¡Misión diaria +${botin.bonoMisiones} 💰!`:'');
      lootEl.hidden=false;
    }
  }

  // Anuncio recompensado #1: Grúa Exprés / Segunda Oportunidad (100 % voluntario)
  const reviveBtn=$('revive');
  if(reviveBtn){
    const puedeRevivir=!win&&typeof Anuncios!=='undefined'&&Anuncios.disponible&&(g.revivals||0)<Anuncios.revivirPorTramo&&!g.target&&!g.featured;
    reviveBtn.hidden=!puedeRevivir;
  }

  // Anuncio recompensado #3: Duplicar botín de fichas para el Taller Permanente
  const dblBtn=$('double-loot');
  if(dblBtn){
    const puedeDuplicar=typeof Anuncios!=='undefined'&&Anuncios.disponible&&g.lastLootEarned>0&&!g.lootDoubled;
    dblBtn.hidden=!puedeDuplicar;
    if(puedeDuplicar)dblBtn.textContent=`🎬 Ver anuncio · Duplicar botín (+${g.lastLootEarned} 💰)`;
  }

  $('next').hidden=!win||g.world||g.daily||g.stage>=(g.rail?DISTRICTS:LEVELS).length-1;
  $('share').hidden=!win||g.world;if($('share-wa'))$('share-wa').hidden=!win;$('card').hidden=!win;if($('story-card'))$('story-card').hidden=!win;$('share-code').hidden=true;$('share-status').textContent='';
  const fields=[g.stage,g.tier,g.seed,g.pilot,g.daily?1:0,time];
  const code=(g.rail?[g.featured?'VL5':g.legacyRoute?'VL3':'VL4',...fields,ride]:ride===-1?['VL1',...fields]:['VL2',...fields,ride]).join('.');
  $('share-code').value=sharedChallenge(code);
  $('result').hidden=false;$('retry').focus();
  if(win){beep(440,880,.36,'triangle');if(!muted)playVoice(g.pilot,2);}
}
function decode(code){
  const match=/^VL([12345])\.(\d{1,2})\.([0-2])\.(\d{1,9})\.(\d{1,2})\.([01])\.(\d{1,7})(?:\.([0-8]))?$/.exec(code);
  if(!match || (match[1]!=='1')!==(match[8]!==undefined))return null;
  const [stage,tier,seed,pilot,daily,target]=match.slice(2,8).map(Number);
  const ride=match[1]!=='1'?Number(match[8]):-1;
  const rail=['3','4','5'].includes(match[1]), featured=match[1]==='5';
  const legacyRoute=match[1]==='3';
  if(featured){
    const lineup=dailyLineup(seed);
    if(daily!==1||stage!==lineup.stage||pilot!==lineup.pilot||ride!==lineup.ride||tier!==lineup.tier)return null;
  }
  if(target===0 || (ride===SIGNATURE_RIDE&&!rail) || stage>=(rail?DISTRICTS:LEVELS).length || pilot>=RUNNERS.length)return null;
  return {stage,tier,seed,pilot,ride,rail,legacyRoute,featured,daily:daily===1,target};
}
function showHome(){
  mode='home';clearInput();stopVoice();
  if(typeof syncViewportMode==='function')syncViewportMode(false);
  if(typeof Anuncios!=='undefined')Anuncios.notificarJuegoActivo(false);
  for(const id of ['result','hud','headline','controls','pause-options','action-feedback','workshop','pit-access','customs']){
    if($(id))$(id).hidden=true;
  }
  $('home').hidden=false;
  dailyLabel();
  if(typeof renderizarPanelViral==='function')renderizarPanelViral();
  $('start').focus();
}
function pause(){
  if(mode==='play'){
    mode='pause';clearInput();stopVoice();updateHUD();$('pause').textContent='▶';$('pause-options').hidden=false;
  }else if(mode==='pause'){
    mode='play';$('pause').textContent='II';$('pause-options').hidden=true;updateHUD();
  }
}
function pressJump(){
  if(mode!=='play')return;
  input.held=true;input.buffer=.12;
}
function bindTouch(id,press,release=()=>{}){
  const button=$(id);
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);press();};
  button.onpointerup=release;button.onpointercancel=release;button.onlostpointercapture=release;
  button.onclick=e=>{if(e.detail===0){press();release();}};
}
bindTouch('jump',pressJump,()=>input.held=false);
bindTouch('dash',()=>input.dash=true);
bindTouch('left',()=>input.lane=-1);
bindTouch('right',()=>input.lane=1);
bindTouch('slide',()=>{
  input.slide=true;input.brake=true;
  if(game)game.holdingSlideBtn=true;
},()=>{
  input.brake=false;
  if(game){game.holdingSlideBtn=false;game.touchBrakeTimer=0;}
});
bindTouch('fire',()=>{input.fire=true;input.fireHeld=true;},()=>input.fireHeld=false);
let railTouch=null;
$('depth').onpointerdown=e=>{
  if(mode!=='play')return;
  $('depth').setPointerCapture(e.pointerId);
  railTouch={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
};
$('depth').onpointermove=e=>{
  if(mode!=='play'||railTouch?.id!==e.pointerId||railTouch.moved)return;
  const x=e.clientX-railTouch.x,y=e.clientY-railTouch.y;
  if(Math.max(Math.abs(x),Math.abs(y))<28)return;
  railTouch.moved=true;
  if(Math.abs(x)>Math.abs(y))input.lane=Math.sign(x);
  else if(y>0){
    // Gesto táctil de 1 dedo: deslizar abajo activa freno temporal para derrapar al girar
    input.slide=true;input.brake=true;
    if(game)game.touchBrakeTimer=.88;
  }else pressJump();
};
$('depth').onpointerup=e=>{
  if(railTouch?.id!==e.pointerId)return;
  if(!railTouch.moved)pressJump();
  input.held=false;railTouch=null;
};
$('depth').onpointercancel=$('depth').onlostpointercapture=()=>{railTouch=null;input.held=false;};
canvas.onpointerdown=e=>{
  if(mode!=='play')return;
  canvas.setPointerCapture(e.pointerId);pressJump();
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>input.held=false;
window.addEventListener('keydown',e=>{
  if(inspecting&&e.code==='Escape'){e.preventDefault();toggleInspector(false);return;}
  if(e.code==='KeyT'&&mode==='play'&&game.machine){e.preventDefault();if(!e.repeat)enterRoadsideWorkshop();return;}
  if((mode!=='play'&&mode!=='pause') || e.target instanceof HTMLInputElement)return;
  const jumping=['Space','ArrowUp','KeyW'].includes(e.code);
  const launch=['KeyC','KeyZ'].includes(e.code);
  const turbo=['KeyX','ShiftLeft','ShiftRight'].includes(e.code);
  if((e.ctrlKey||e.metaKey||e.altKey))return;
  if(typeof markDesktopKeyboard==='function')markDesktopKeyboard();
  if(jumping||launch||turbo||['ArrowDown','ArrowLeft','ArrowRight','KeyP','Escape'].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyP'||e.code==='Escape')pause();
  if(jumping)pressJump();
  if(turbo&&mode==='play')input.dash=true;
  if(launch&&mode==='play'&&game.rail){input.fire=true;input.fireHeld=true;}
  if(mode==='play'&&game.rail){
    if(e.code==='ArrowDown'||e.code==='KeyS'){input.slide=true;input.brake=true;}
    if(e.code==='ArrowLeft'||e.code==='KeyA')input.lane=-1;
    if(e.code==='ArrowRight'||e.code==='KeyD')input.lane=1;
  }
});
window.addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))input.held=false;if(['ArrowDown','KeyS'].includes(e.code))input.brake=false;if(['KeyC','KeyZ'].includes(e.code))input.fireHeld=false;});
window.addEventListener('blur',()=>{if(mode==='play')pause();});
$('pause').onclick=pause;
$('pit-access').onclick=enterRoadsideWorkshop;
$('workshop-exit').onclick=closeWorkshop;
$('resume').onclick=()=>{activateRaceAudio();pause();};
$('quit').onclick=showHome;
$('start').onclick=()=>{
  activateRaceAudio();
  if(!challenge&&railScene&&typeof borrarProgresoExpedicion==='function')borrarProgresoExpedicion();
  begin(challenge||(railScene?{world:true}:{rail:false}));
};
if($('continue-expedition')){
  $('continue-expedition').onclick=()=>{
    activateRaceAudio();
    begin({resumeExpedition:true});
  };
}
$('practice').onclick=()=>{activateRaceAudio();begin();};
$('daily').onclick=()=>{
  activateRaceAudio();
  const seed=day();
  begin(railScene?dailyLineup(seed):{daily:true,seed,stage:seed%LEVELS.length,tier:1,pilot:0,ride:0,rail:false});
};
$('retry').onclick=()=>begin({world:game.world,stage:game.stage,tier:game.tier,daily:game.daily,featured:game.featured,seed:game.seed,pilot:game.pilot,ride:game.initialRide,rail:game.rail,legacyRoute:game.legacyRoute,target:game.target});
if($('revive'))$('revive').onclick=revivirConAnuncio;
if($('double-loot')){
  $('double-loot').onclick=async()=>{
    const g=game;
    if(!g||g.lootDoubled||!g.lastLootEarned)return;
    const btn=$('double-loot');
    btn.disabled=true;
    stopVoice();
    const ok=await Anuncios.recompensa('Duplicar botín (+'+g.lastLootEarned+' fichas)');
    btn.disabled=false;
    if(ok){
      g.lootDoubled=true;
      duplicarBotinRecompensa(g.lastLootEarned);
      btn.hidden=true;
      $('result-loot').textContent=`🎉 ¡Botín duplicado! +${g.lastLootEarned*2} 💰 fichas acreditadas en tu Taller.`;
    }
  };
}
$('next').onclick=async()=>{
  const stage=game.stage+1,tier=game.tier,pilot=game.pilot,ride=game.ride,rail=game.rail;
  if(typeof Anuncios!=='undefined'&&Anuncios.disponible){
    $('next').disabled=true;
    stopVoice();
    await Anuncios.alPasarNivel(stage);
    $('next').disabled=false;
  }
  $('level').value=String(stage);
  begin({stage,tier,pilot,ride,rail});
};
$('menu').onclick=showHome;
function syncAudioButton(){
  $('audio').setAttribute('aria-pressed',String(!muted));
  $('audio').textContent=muted?'♪':'♫';
}
syncAudioButton();
for(const field of document.querySelectorAll('#personal-music input[type=file]')){
  field.addEventListener('change',()=>{$('music-status').textContent=selectPersonalTrack(field.dataset.track,field.files[0]);});
}
if($('custom-avatar-input')){
  $('custom-avatar-input').addEventListener('change',e=>{
    cargarAvatarPropio(e.target.files?.[0],runner,msg=>{$('avatar-status').textContent=msg;});
  });
}
if($('custom-avatar-pack')){
  $('custom-avatar-pack').addEventListener('change',e=>{
    if(typeof cargarPackAvatares==='function'){
      cargarPackAvatares(e.target.files,runner,msg=>{$('avatar-status').textContent=msg;});
    }
  });
}
if($('clear-avatar')){
  $('clear-avatar').onclick=()=>{
    if($('custom-avatar-input'))$('custom-avatar-input').value='';
    if($('custom-avatar-pack'))$('custom-avatar-pack').value='';
    cargarAvatarPropio(null,runner,()=>{$('avatar-status').textContent='Avatares originales restaurados.';});
    if($('roster')){
      [...$('roster').children].forEach((btn,idx)=>{
        const img=btn.querySelector('img');
        if(img&&pilotsArt[idx])img.src=pilotsArt[idx].src;
      });
    }
  };
}
if($('haptics-toggle')){
  const syncHaptics=()=>{
    const on=load('via.haptics',true)!==false;
    $('haptics-toggle').setAttribute('aria-pressed',String(on));
    $('haptics-toggle').textContent=on?'📳 Vibración: Sí':'📴 Vibración: No';
  };
  syncHaptics();
  $('haptics-toggle').onclick=()=>{
    const next=!(load('via.haptics',true)!==false);
    save('via.haptics',next);
    if(typeof cargarPerfil==='function')cargarPerfil();
    syncHaptics();
    if(next&&typeof vibrar==='function')vibrar(20);
  };
}
if($('gfx-toggle')){
  const syncGfx=()=>{
    const hd=load('via.gfx.hd',true)!==false;
    $('gfx-toggle').setAttribute('aria-pressed',String(hd));
    $('gfx-toggle').textContent=hd?'✨ Gráficos: HD':'⚡ Gráficos: Fluido';
    if(railScene?.setQuality)railScene.setQuality(hd);
  };
  syncGfx();
  $('gfx-toggle').onclick=()=>{
    const next=!(load('via.gfx.hd',true)!==false);
    save('via.gfx.hd',next);
    syncGfx();
  };
}
$('audio').onclick=()=>{
  muted=!muted;save('via.muted',muted);
  if(muted)stopVoice();
  else{activateRaceAudio();beep(370,620);}
  syncAudioButton();
};
$('voice-preview').onclick=()=>playVoice(runner,0);
if($('jingle-preview'))$('jingle-preview').onclick=()=>{if(typeof playPilotJingle==='function')playPilotJingle(runner);};
function viralShareText(){
  const zone=(game.rail?DISTRICTS:LEVELS)[game.stage];
  const flag=zone.flag?zone.flag+' ':'';
  return '🔥 ¡Corrí en k-LocokaPe ko Rally! (Probá cómo conduce tu ídolo) '+flag+zone.name+' con '+RUNNERS[game.pilot].name+' en '+seconds(Math.round(game.clock*100))+
    (game.topSpeedKmh?' · '+game.topSpeedKmh+' km/h':'')+(game.bestCombo?' · Racha '+game.bestCombo+'×':'')+' 🏎️💨 ¿Me ganás?';
}
if($('share-wa')){
  $('share-wa').onclick=()=>{
    const extra=!game.world&&$('share-code').value?'\n'+$('share-code').value:'';
    const text=encodeURIComponent(viralShareText()+extra);
    window.open('https://wa.me/?text='+text,'_blank','noopener,noreferrer');
    $('share-status').textContent='Abriendo WhatsApp para retar a tus amigos...';
  };
}
$('share').onclick=async()=>{
  const value=$('share-code').value;
  const message=viralShareText();
  try{
    if(navigator.share)await navigator.share({title:'k-LocokaPe ko Rally',text:message+'\n'+value});
    else{await navigator.clipboard.writeText(message+'\n'+value);$('share-status').textContent='¡Desafío copiado! Pegalo en WhatsApp, TikTok o Discord.';}
  }catch(error){
    if(error?.name==='AbortError')return;
    $('share-code').hidden=false;$('share-code').select();
    $('share-status').textContent='Copiá el desafío seleccionado.';
  }
};
function exportViralCard(format='square'){
  const story=format==='story';
  const W=1080, H=story?1920:1080;
  const card=document.createElement('canvas');card.width=W;card.height=H;
  const pen=card.getContext('2d'), stage=(game.rail?DISTRICTS:LEVELS)[game.stage];
  const capture=game.rail?$('depth'):canvas;
  const bg=pen.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#0f1f3a');bg.addColorStop(1,'#1c1130');
  pen.fillStyle=bg;pen.fillRect(0,0,W,H);
  const photoH=story?760:420;
  const shot=Math.max(W/Math.max(1,capture.width),photoH/Math.max(1,capture.height));
  pen.save();pen.beginPath();pen.rect(0,0,W,photoH);pen.clip();
  pen.drawImage(capture,W/2-capture.width*shot/2,photoH/2-capture.height*shot/2,capture.width*shot,capture.height*shot);pen.restore();
  pen.fillStyle='#ffce62';pen.fillRect(0,photoH,W,14);
  const rango=typeof rangoActual==='function'?rangoActual().nombre:'Piloto';
  const y0=photoH+72;
  pen.font='900 30px system-ui';pen.fillText('PROBÁ CÓMO CONDUCE TU ÍDOLO · '+rango.toUpperCase(),60,y0,750);
  pen.fillStyle='#fff2d4';pen.font='italic 900 78px system-ui';pen.fillText('k-LocokaPe ko Rally',60,y0+96,760);
  pen.drawImage(readyArt('pilot'+game.pilot)||faceFrame(game.pilot,2),830,photoH+26,190,190);
  pen.font='800 38px system-ui';pen.fillText((stage.flag?stage.flag+' ':'')+stage.name+' · '+game.diff.name,60,y0+196,960);
  pen.fillStyle='#9af4da';pen.font='700 32px system-ui';pen.fillText('Piloto: '+RUNNERS[game.pilot].name+' · '+game.handling.name,60,y0+248,960);
  pen.fillStyle='#ffe29c';pen.font='900 38px system-ui';pen.fillText($('result-info').textContent,60,y0+320,960);
  if($('result-quote')?.textContent){
    pen.fillStyle='#e5d8f4';pen.font='italic 700 30px system-ui';
    pen.fillText($('result-quote').textContent,60,y0+396,960);
  }
  const ctaY=story?H-330:y0+462;
  pen.fillStyle='#ffbf5b';pen.font='900 40px system-ui';
  pen.fillText('¿PODÉS BATIR MI MARCA?',60,ctaY,960);
  pen.fillStyle='#9af4da';pen.font='800 34px system-ui';
  pen.fillText((game.topSpeedKmh?'⚡ Punta '+game.topSpeedKmh+' km/h':'⚡ A Fondo')+(game.bestCombo?' · 🔥 Racha '+game.bestCombo+'×':''),60,ctaY+58,960);
  pen.fillStyle='#b8d0e8';pen.font='600 24px system-ui';
  const host=location.protocol==='https:'?location.hostname:'k-LocokaPe ko Rally · 51 Niveles';
  pen.fillText(host+(!game.world&&$('share-code').value?'  ·  '+$('share-code').value.slice(-36):''),60,H-56,960);
  card.toBlob(async blob=>{
    if(!blob)return;
    const fname=story?'k-LocokaPe-ko-Rally-Historia-9x16.png':'k-LocokaPe-ko-Rally-Tarjeta-1x1.png';
    const file=new File([blob],fname,{type:'image/png'});
    if(navigator.share&&navigator.canShare?.({files:[file]})){
      try{
        const ch=game.world?'':$('share-code').value;
        await navigator.share({title:'k-LocokaPe ko Rally',text:viralShareText()+(ch?' '+ch:''),files:[file]});
        return;
      }catch(error){if(error?.name==='AbortError')return;}
    }
    const link=document.createElement('a'), url=URL.createObjectURL(blob);
    link.href=url;link.download=file.name;link.click();
    $('share-status').textContent=story?'📱 Historia 9:16 descargada (lista para TikTok, Reels y WhatsApp).':'🖼️ Tarjeta 1:1 descargada.';
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  },'image/png');
}
$('card').onclick=()=>exportViralCard('square');
if($('story-card'))$('story-card').onclick=()=>exportViralCard('story');

const routeStartSelect=$('route-start');
if(routeStartSelect){
  if(railScene){
    for(const [i,s] of WORLD_STAGES.entries()){
      routeStartSelect.append(new Option((i+1)+'/'+WORLD_STAGES.length+' · '+s.name+' · '+s.zone,String(i)));
    }
    const savedStart=clamp(Number(load('ruta.salida51',0))||0,0,WORLD_STAGES.length-1);
    routeStartSelect.value=String(savedStart);
    routeStartSelect.onchange=()=>{
      save('ruta.salida51',Number(routeStartSelect.value)||0);
      if(railScene)$('level').value=String(WORLD_OFFSET+(Number(routeStartSelect.value)||0));
      setChallenge(null);
    };
  }else if(routeStartSelect.parentElement){
    routeStartSelect.parentElement.hidden=true;
  }
}
const menuLevels=railScene?DISTRICTS:LEVELS;
for(const [i,level] of menuLevels.entries()){
  const prefix=level.index!==undefined?'['+(level.index+1)+'/51] ':'';
  $('level').append(new Option(prefix+level.name+' · '+(level.zone||level.subtitle),i));
}
if(railScene)$('level').value=String(WORLD_OFFSET+clamp(Number(load('ruta.salida51',0))||0,0,WORLD_STAGES.length-1));
if(!railScene){
  $('edition').textContent='k-LocokaPe ko Rally · MODO LATERAL';
  $('control-help').textContent='WebGL no disponible · Circuitos laterales · Espacio para saltar';
}
function setChallenge(config, message=''){
  if(config?.rail&&!railScene){
    config=null;message='Este desafío necesita WebGL.';
  }
  challenge=config;
  if(config){
    runner=config.pilot;
    if(config.ride>=0)vehicle=config.ride;
    $('difficulty').value=String(config.tier);$('level').value=String(config.stage);
    if($('roster').children.length)selectionUI(true);
  }
  $('invite').textContent=config?'🏁 Duelo cargado · '+seconds(config.target)+' a batir':message;
  $('start').textContent=config?'Aceptar duelo →':railScene?'Expedición 51 niveles →':'Largar →';
}
function readChallengeURL(){
  const fragment=location.hash.slice(1);
  if(/^R[12]\./.test(fragment)){
    location.replace('./'+(fragment.startsWith('R1.')?'clasico.html':'rally.html')+'#'+fragment);
    return;
  }
  setChallenge(decode(fragment));
  if(challenge&&inspecting)toggleInspector(false);
  if(challenge && mode!=='home')showHome();
}
window.addEventListener('hashchange',readChallengeURL);
readChallengeURL();
$('duel').onsubmit=e=>{
  e.preventDefault();
  const value=$('duel-input').value.trim();
  const code=value.match(/VL[1-5]\.[0-9.]+$/)?.[0]||value;
  const config=decode(code);
  if(config){setChallenge(config);$('start').focus();}
  else setChallenge(null,'El código del desafío es inválido.');
};
for(const id of ['difficulty','level'])$(id).onchange=()=>setChallenge(null);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
$('install').onclick=async()=>{
  if(!installPrompt){$('install-help').showModal();return;}
  await installPrompt.prompt();installPrompt=null;
};
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});
if(matchMedia('(display-mode: standalone)').matches || navigator.standalone)$('install').hidden=true;
if(location.protocol.startsWith('http') && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
dailyHistory=load(DAILY_HISTORY_KEY,{});
if(!dailyHistory||typeof dailyHistory!=='object'||Array.isArray(dailyHistory))dailyHistory={};
if(typeof cargarPerfil==='function')cargarPerfil();
paintRoster();
if(typeof renderizarPanelViral==='function')renderizarPanelViral();
dailyLabel();bindSponsors();
if(typeof Anuncios!=='undefined')Anuncios.notificarJuegoActivo(false);
new ResizeObserver(layout).observe(canvas);

// Ergonomía automática PC / Tablet / Celular: pantalla completa, ocultado inteligente de botones táctiles en PC y Gamepad USB/Bluetooth
const isTouchPrimary=()=>matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0||window.innerWidth<=900;
let forceTouchControls=isTouchPrimary();
function syncTouchVisibility(){
  document.body.classList.toggle('desktop-kb',!forceTouchControls&&window.innerWidth>900);
  const tb=$('touch-toggle');
  if(tb){
    tb.hidden=window.innerWidth<=900;
    tb.setAttribute('aria-pressed',String(forceTouchControls));
    tb.textContent=forceTouchControls?'🎮 Táctil: Sí':'🎮 Táctil: No';
  }
}
function markDesktopKeyboard(){
  if(window.innerWidth>900&&forceTouchControls&&!matchMedia('(pointer: coarse)').matches){
    forceTouchControls=false;
    syncTouchVisibility();
  }
}
function syncViewportMode(playing){
  const mobileLike=window.innerWidth<=900||window.innerHeight<=540;
  document.body.classList.toggle('playing-immersive',Boolean(playing&&mobileLike));
  syncTouchVisibility();
  requestAnimationFrame(layout);
}
if($('touch-toggle')){
  $('touch-toggle').onclick=()=>{forceTouchControls=!forceTouchControls;syncTouchVisibility();};
}
if($('fullscreen-btn')){
  const fsBtn=$('fullscreen-btn');
  const syncFs=()=>{fsBtn.textContent=document.fullscreenElement?'🗗':'⛶';};
  fsBtn.hidden=!document.documentElement.requestFullscreen;
  fsBtn.onclick=async()=>{
    try{
      if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    }catch{}
    syncFs();
  };
  document.addEventListener('fullscreenchange',()=>{syncFs();requestAnimationFrame(layout);});
}
window.addEventListener('resize',()=>syncViewportMode(mode==='play'));
syncTouchVisibility();

const padState={axisX:0,jump:false,turbo:false,fire:false,pause:false};
function pollGamepad(){
  const pads=navigator.getGamepads?.();
  if(!pads)return;
  const gp=[...pads].find(p=>p&&p.connected);
  if(!gp)return;
  const ax=gp.axes?.[0]||0;
  const left=ax<-.45||gp.buttons?.[14]?.pressed;
  const right=ax>.45||gp.buttons?.[15]?.pressed;
  const dir=left?-1:right?1:0;
  if(dir!==0&&dir!==padState.axisX&&mode==='play'&&game?.rail)input.lane=dir;
  padState.axisX=dir;
  const brake=gp.buttons?.[6]?.pressed||gp.buttons?.[13]?.pressed||(gp.axes?.[1]||0)>.45;
  if(mode==='play'&&game?.rail){
    if(brake&&!input.brake)input.slide=true;
    input.brake=Boolean(brake);
  }
  const jump=Boolean(gp.buttons?.[0]?.pressed||gp.buttons?.[12]?.pressed);
  if(jump&&!padState.jump)pressJump();
  if(!jump&&padState.jump)input.held=false;
  padState.jump=jump;
  const turbo=Boolean(gp.buttons?.[1]?.pressed||gp.buttons?.[7]?.pressed);
  if(turbo&&!padState.turbo&&mode==='play')input.dash=true;
  padState.turbo=turbo;
  const fire=Boolean(gp.buttons?.[2]?.pressed||gp.buttons?.[5]?.pressed);
  if(fire&&!padState.fire&&mode==='play'&&game?.rail){input.fire=true;input.fireHeld=true;}
  if(!fire&&padState.fire)input.fireHeld=false;
  padState.fire=fire;
  const pauseBtn=Boolean(gp.buttons?.[9]?.pressed);
  if(pauseBtn&&!padState.pause&&(mode==='play'||mode==='pause'))pause();
  padState.pause=pauseBtn;
}

function animate(ts){
  const elapsed=last?Math.min(.08,(ts-last)/1000):0;
  last=ts;now=ts/1000;
  pollGamepad();
  if(mode==='play'){
    accumulator+=elapsed;
    while(accumulator>=STEP && mode==='play'){if(game.rail)simulateRail(STEP);else simulate(STEP);accumulator-=STEP;}
  }else{
    accumulator=0;
    if(mode==='wreck'&&game){
      game.shake=Math.max(0,(game.shake||0)-elapsed*1.8);
      game.screenFlash=Math.max(0,(game.screenFlash||0)-elapsed*1.6);
      game.calloutTimer=Math.max(0,(game.calloutTimer||0)-elapsed);
      game.patrolStrobe=Math.max(0,(game.patrolStrobe||0)-elapsed);
    }
  }
  if(mode==='wreck'&&now-game.wreckStarted>.80)openWorkshop(null);
  driveMotor(game,mode==='play');
  driveSoundtrack(game,mode==='play');
  draw();requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
