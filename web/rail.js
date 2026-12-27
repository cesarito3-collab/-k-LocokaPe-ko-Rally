'use strict';

const DISTRICTS = [
  {name:'Puerto Neón', zone:'Aduana nocturna', fog:0x26184c, sky:0x140f37, wall:[0x40326d,0x4a307c,0x236685], lit:0xffba67, edge:0x56dfec, cargo:0x315269},
  {name:'Mercado Elevado', zone:'Trámite exprés', fog:0x312560, sky:0x191034, wall:[0x59305e,0x464c8c,0x623768], lit:0xffcd8f, edge:0xff73b7, cargo:0x674071},
  {name:'Distrito Céntrico', zone:'Peaje sorpresa', fog:0x22245c, sky:0x110f29, wall:[0x32458a,0x3c2c72,0x234a70], lit:0xffd487, edge:0x9975ff, cargo:0x384f88},
  {name:'Canal Industrial', zone:'Operativo selfie', fog:0x153957, sky:0x0b192e, wall:[0x235377,0x296674,0x3e3a72], lit:0xffaa76, edge:0x71f2c8, cargo:0x375d69},
  {name:'Autódromo del Rebusque', zone:'Feria a cielo abierto', fog:0xb2eaf6, sky:0x75d9f2, daylight:true}
];
const PILOT_SHOTS=[['Bobina Saltarina', 'BOB', 16749648], ['Gambeta de Goma', 'GOL', 6344703], ['Copa con Resorte', 'COPA', 16765281], ['Tijera de Cartón', 'TIC', 11367935], ['Sello Bordado', 'BORD', 14855016], ['Saludo de Bolsillo', 'HOLA', 10012666], ['Espresso Espumoso', 'CAFÉ', 12814175], ['Hielo de Tereré', 'HIELO', 7990740], ['Paquete Sin Señal', 'OFF', 7714559], ['Bombo de Bolsillo', 'PUM', 14984437], ['Trenza Relámpago', 'ZAS', 16500845], ['Púa de Estribillo', 'BIS', 16751816], ['Tuerca Orbital', 'ORB', 14597762], ['Eco Tropical', 'ECO', 5629358], ['Ovillo Mensajero', 'HILO', 16098403], ['Megáfono de Goma', 'VOZ', 13292692], ['Cubito de Té', 'TÉ', 10996221], ['Manivela de Espuma', 'GIRA', 15442030], ['Patito a Presión', 'CUAC', 16766259], ['Caparazón de Utilería', 'PLAK', 10607485]];
DISTRICTS.push(...WORLD_STAGES);
PILOT_SHOTS[1]=['Copa Mundial de Utilería','COPA',0xffd261];
PILOT_SHOTS[3]=['Motosierra de Escenografía','LEÓN',0xffaa43];
PILOT_SHOTS[6]=['Paquete del Patrón','ESTRELLA',0xff615b];
PILOT_SHOTS[13]=['Foto Instantánea','FOTO',0x66dfcc];
PILOT_SHOTS[17]=['Esfera de Fuego de Feria','FUEGO',0xff753c];
PILOT_SHOTS.push(
  ['Balón Triple Corona','3 COPAS',0xffd165],['Botín de Zurda','ZURDA',0x88d7ff],['Balón Carretilla','GINGA',0xff9be2],
  ['Guantazo Volador','ATAJA',0x3ce88a],['Alerón Exprés','43',0x6bdcff],['Corazón Bacheta','ROSA',0xff75c3],
  ['Tuba Tumbada','COMPA',0xffd059],['Cañón Vikingo','GOL 9',0x8ce2ff],['Osito Copiloto','OSO',0xa5db4f],
  ['Teclado RGB','LIVE',0x57ff88],['Micrófono Escándalo','VIP',0xffdf75],['Pelotazo Chipa','CHIPA',0xff5b6e],
  ['Claqueta Mach 2','ACCIÓN',0xffaa52],
  ['Micrófono Fucsia TV','CHISME',0xff4da6],['Arpa Láser Pop','DIVA',0xd88cff],['Gafas Ferxxo Neón','MOR',0x5eff7a],
  ['Corona Verde Kick','KICK',0x53fc18],['Sombrero Mariachi','NORTE',0xe8b954],['Zurdazo Joya 21','JOYA',0xf7d368],
  ['Lingote Maiame 24K','MAIAME',0xffe27a],['Mate Torpedo 10','ROMÁN',0xf6c844],['Visor Holográfico','META',0x38bdf8]
);
const PROJECTILES=[
  ['rebound',.54,1110,.29,330],
  ['shock',.68,1240,.77,470],
  ['pierce',.71,1220,.85,610],
  ['pierce',.56,990,.09,162],
  ['shock',.76,980,.56,392],
  ['fork',.75,960,.48,554],
  ['shock',.72,1000,.42,248],
  ['seek',.48,1200,.40,770],
  ['seek',.61,1320,.25,221],
  ['shock',.73,1070,.50,128],
  ['seek',.49,1410,.28,717],
  ['pierce',.51,1320,.38,820],
  ['rebound',.62,1160,.67,270],
  ['fork',.68,1110,.26,1000],
  ['rebound',.58,1020,.46,286],
  ['shock',.77,1130,.35,198],
  ['pierce',.53,1190,.24,590],
  ['shock',.63,1410,.48,365],
  ['rebound',.66,975,.80,710],
  ['pierce',.65,1150,.31,290],
  ['rebound',.56,1460,.95,443],
  ['seek',.48,1390,.18,317],
  ['fork',.62,1330,1.14,654],
  ['shock',.58,1310,.55,410],
  ['pierce',.50,1450,.22,680],
  ['fork',.60,1260,.42,840],
  ['rebound',.57,1280,.50,360],
  ['pierce',.54,1420,.30,520],
  ['rebound',.61,1150,.88,490],
  ['seek',.47,1380,.28,910],
  ['shock',.64,1210,.44,760],
  ['fork',.55,1340,.58,540],
  ['pierce',.49,1490,.18,620],
  ['shock',.58,1280,.46,740],
  ['fork',.56,1360,.52,880],
  ['rebound',.55,1340,.42,620],
  ['seek',.48,1410,.30,920],
  ['rebound',.57,1290,.55,430],
  ['seek',.49,1440,.36,560],
  ['shock',.60,1320,.48,350],
  ['pierce',.52,1390,.40,480],
  ['fork',.53,1460,.26,980]
];
const PROJECTILE_MOVES={
  shock:'Onda de choque', pierce:'Perfora varias barreras', fork:'Abre dos trayectorias',
  seek:'Busca una barrera cercana', rebound:'Rebota hacia otra barrera'
};
function projectileNote(pilot){
  return PROJECTILE_MOVES[(PROJECTILES[pilot]||PROJECTILES[0])[0]];
}

function launchProjectiles(g){
  const tuning=typeof bonosTuning==='function'?bonosTuning(g):{cadencia:1,alcance:1,doble:false};
  const car=g.handling||{};
  if(g.legacyRoute){
    const extraReach=[2,11,20,22].includes(g.pilot)?.12:0;
    g.shots.push({x:g.x+19,lane:g.lane,life:.77+g.gun*.11+extraReach,age:0,hits:1+(g.gun===2?1:0)});
    beep(460,710,.11,'triangle');
    return (g.world?.91:1.55)-g.gun*.18;
  }
  const [style,cooldown,speed,arc,tone]=PROJECTILES[g.pilot]||PROJECTILES[0];
  const altLane=g.lane===0?((g.shotCount||0)%2===0?-1:1):0;
  const multi=style==='fork'||tuning.doble||car.heavyGun;
  const extraHit=car.heavyGun?1:0;
  for(const target of multi?[g.lane,altLane]:[g.lane]){
    g.shots.push({x:g.x+20,lane:g.side,origin:g.lane,aim:target,speed:speed+g.gun*105,
      life:(.69+g.gun*.11)*(tuning.alcance||1),
      arc,age:0,hits:(style==='pierce'||style==='rebound'?2+Number(g.gun===2):1+Number(g.gun===2))+extraHit,style,smokeAt:-1});
  }
  projectileSound(style,tone);
  return Math.max(.22,(cooldown-g.gun*.09)*(tuning.cadencia||1)*(car.fastFire?.65:1));
}

function advanceProjectiles(g,dt){
  if(!g.shots.length)return;
  const eligible=p=>!p.pit&&!p.spent&&!p.checked&&p.kind===0;
  const tint=PILOT_SHOTS[g.pilot][2];
  function breakBarrier(p,label,particles){
    p.spent=true;
    g.count+=g.legacyRoute?2:3;
    if(!g.legacyRoute)g.projectileHits=(g.projectileHits||0)+1;
    registerAction(label);
    railScene?.spark(0,p.lane,p.x,tint,particles+6);
    if(typeof triggerImpactFX==='function'&&Math.abs(p.x-g.x)<220)triggerImpactFX(g,.26,'#ffe082');
    if(typeof vibrar==='function')vibrar(12);
  }
  for(const shot of g.shots){
    const from=shot.x;
    shot.x+=(shot.speed||850+g.gun*165)*dt;shot.life-=dt;shot.age+=dt;
    if(shot.style==='seek'&&!shot.lock){
      const ahead=g.hazards.filter(p=>p.x>shot.x+95&&p.x<shot.x+465&&eligible(p)&&Math.abs(p.lane-shot.origin)<=1);
      const target=ahead.find(p=>p.lane===shot.origin)||ahead[0];
      if(target){shot.aim=target.lane;shot.lock=true;}
    }
    if(shot.style){
      shot.lane+=(shot.aim-shot.lane)*Math.min(1,dt*(shot.style==='fork'||shot.style==='seek'?18:11));
      if(shot.smokeAt<=shot.age){
        railScene?.spark(0,shot.lane,shot.x,tint,1);
        shot.smokeAt=shot.age+.10;
      }
    }
    const hit=g.hazards.find(p=>eligible(p)&&Math.abs(p.lane-shot.lane)<.47&&p.x>=from&&p.x<=shot.x);
    if(!hit)continue;
    breakBarrier(hit,shot.style==='pierce'?'Perforación':shot.rebound?'Rebote':'Impacto',g.legacyRoute?11:16);
    if(shot.style==='shock'){
      const nearby=g.hazards.find(p=>eligible(p)&&Math.abs(p.x-hit.x)<(g.gun===2?48:26)&&Math.abs(p.lane-hit.lane)===1);
      if(nearby)breakBarrier(nearby,'Onda de choque',13);
    }
    if(shot.style==='rebound'&&shot.hits>1){
      const next=g.hazards.find(p=>eligible(p)&&p.x>shot.x+95&&p.x<shot.x+490&&Math.abs(p.lane-hit.lane)===1);
      if(next){shot.aim=next.lane;shot.rebound=true;shot.life=Math.max(shot.life,.47);}
    }
    if(--shot.hits<=0)shot.life=0;
  }
  g.shots=g.shots.filter(shot=>shot.life>0);
}

function updateDrift(g,dt,slick,ground,turned){
  g.driftBoost=Math.max(0,(g.driftBoost||0)-dt);
  if(turned&&ground&&input.brake&&g.roadSpeed>g.diff.speed*.69){
    if(!g.driftWindow){g.driftCharge=0;roadEffect('drift');}
    g.driftWindow=.68;
    g.driftDirection=Math.sign(g.lane-g.side);
  }
  if(!g.driftWindow)return;
  const charge=g.driftCharge||0;
  if(!input.brake||!ground||g.driftWindow<=dt){
    if(charge>=.21&&ground)rewardDrift(g,charge);
    g.driftWindow=g.driftCharge=0;
    return;
  }
  g.driftWindow-=dt;
  const sideLoad=Math.max(.32,Math.abs(g.lane-g.side));
  const grip=(.75+(g.tires??100)*.003)*(slick?1.15:1);
  g.driftCharge=Math.min(1,charge+sideLoad*dt*4.85*grip);
  g.skid=Math.max(g.skid,.18);
  if(g.driftCharge>=.21&&Math.floor(g.clock*26)!==Math.floor((g.clock-dt)*26)){
    railScene?.spark((g.driftDirection||1)*-.22,g.side,g.x-16,g.driftCharge>=.64?0xff9b4a:0x5deaff,2);
  }
  if(charge<.64&&g.driftCharge>=.64){
    railScene?.spark(0,g.side,g.x-18,0xff9b4a,16);
    beep(325,615,.08,'triangle');
    if(typeof vibrar==='function')vibrar(12);
  }
}

function rewardDrift(g,charge){
  const full=charge>=.64;
  const nitroMul=typeof bonosTuning==='function'?bonosTuning(g).nitro:1;
  g.driftBoost=(full?.96:.60)*nitroMul;
  g.driftTotal=(g.driftTotal||0)+1;
  g.drag=0;g.count+=full?6:3;
  g.news=full?'¡Derrape perfecto! Mini-turbo naranja':'¡Derrape limpio! Mini-turbo';
  g.headline=Math.max(g.headline,.95);
  registerAction(full?'Derrape perfecto':'Derrape');
  if(typeof triggerImpactFX==='function')triggerImpactFX(g,full?.44:.26,full?'#ff9e3d':'#5eeeff',full?'🔥 ¡TURBO NARANJA!':'💨 ¡MINI-TURBO!');
  railScene?.spark(0,g.side,g.x-9,full?0xffaa4a:0x5deaff,22);
  roadEffect(full?'drift-perfect':'drift-release');
  if(typeof vibrar==='function')vibrar(full?[18,22,26]:15);
}

function resetDrift(g){
  g.driftWindow=g.driftCharge=g.driftBoost=0;
}

const TRACK_LANE=3.55, WORLD_SCALE=.043, ROW_LENGTH=30;
const railScene=buildRailScene();

function railRoute(stage,tier,seed,daily,extended=true){
  const rng=random(seed), hazards=[], pickups=[], signs=[], pads=[], safe=[{x:85,lane:0}];
  const zoneObj=DISTRICTS[stage];
  const world=zoneObj.index;
  const regional=extended&&world!==undefined;
  const originalRows=world!==undefined?16+Math.floor(world/11):daily?19:28;
  const count=regional?originalRows*3:originalRows;
  const hazardRows=[], stops=[];
  let originalFinish=0;
  const deepRows=zoneObj.pitHeavy?[11,36]:[Math.floor(count*.72)];
  const mediumRows=zoneObj.pitHeavy?[5,24,43]:[Math.floor(count*.24),Math.floor(count*.51)];
  const services=zoneObj.pitHeavy?[8,19,32,46]:[7,20,34,count-3];
  let x=635, prior=0;
  const addTokens=(lane,start,n,y=0)=>{
    for(let j=0;j<n;j++)pickups.push({lane,x:start+j*34,air:y,taken:false});
  };
  addTokens(0,245,6);
  for(let row=0;row<count;row++){
    const safeLane=clamp(prior+(rng()>.5?1:-1),-1,1);
    const open=row===0?-1:safeLane;
    const blocked=[-1,0,1].filter(lane=>lane!==open);
    addTokens(open,x-128,7);
    if(zoneObj.aid&&row%6===1){
      pickups.push({lane:open,x:x+105,air:0,taken:false,aid:true});
    }
    const main=row===0?0:blocked[Math.floor(rng()*blocked.length)];
    const style=row===0?0:Math.floor(rng()*3);
    const pit=regional?(deepRows.includes(row)?3:mediumRows.includes(row)?2:row%6===3?1:0):0;
    const rider=!pit&&Boolean(zoneObj.riders)&&(row%4===2||zoneObj.steals&&row%3===1);
    hazards.push({lane:main,x,pit,kind:pit?0:rider?2:style,rider,steals:rider&&Boolean(zoneObj.steals)&&row%2===0,entry:main===-1?-1:main===1?1:row%2?1:-1,spent:false,checked:false});
    if(world!==undefined){
      let loot=null;
      if(row%5===2)loot='fuel';
      else if(row%7===3)loot='weapon';
      else if(row%8===1)loot='gold';
      else if(row%8===5)loot='heart';
      else if(regional&&row%4===0)loot='cash';
      if(loot)pickups.push({lane:open,x:x-52,air:0,taken:false,loot});
    }
    if(tier===2 || (tier===1&&(world===undefined?row%3!==0:world>=2&&row%(world<24?3:2)===0))){
      const crossfire=extended&&style===0&&!pit&&!rider&&row%3===0&&row>0;
      const kind=crossfire?0:row===0?2:row%2===0?1:2;
      hazards.push({lane:blocked.find(lane=>lane!==main),x,kind,spent:false,checked:false});
    }
    if(regional){
      hazardRows.push({x,lanes:hazards.slice(-2).filter(p=>p.x===x).map(p=>p.lane)});
      if(services.includes(row))stops.push({x:x+63,lane:open,used:false,name:'Taller '+(stops.length+1)+' · '+zoneObj.name});
    }
    if(row%4===1&&pit!==3)addTokens(main,x-95,6,70);
    if(row%5===2)signs.push({x:x-74,joke:true});
    if(row%5===1)pads.push({x:x+103,lane:open,spent:false});
    if(row%7===4)safe.push({x:x+105,lane:open});
    x+=(world===undefined?[310,274,240][tier]+Math.floor(rng()*70):[233,208,192][tier]+Math.floor(rng()*43));
    prior=open;
    if(row===originalRows-1)originalFinish=x+150;
  }
  let finish=x+150;
  if(regional){
    const extendedFinish=85+(originalFinish-85)*3;
    const lengthFactor=(extendedFinish-85)/(finish-85);
    for(const list of [pickups,hazards,signs,pads,stops,hazardRows]){
      for(const item of list)item.x=85+(item.x-85)*lengthFactor;
    }
    for(const item of safe.slice(1))item.x=85+(item.x-85)*lengthFactor;
    finish=extendedFinish;
  }
  return {platforms:[],pickups,hazards,signs,pads,safe,stops,hazardRows,finish};
}

function obstacleLane(obstacle,playerX){
  if(!obstacle.rider)return obstacle.lane;
  const t=clamp((playerX-obstacle.x+288)/243,0,1);
  return obstacle.lane+obstacle.entry*1.17*(1-t*t*(3-2*t));
}
function takeSupply(g,item){
  const zone=DISTRICTS[g.stage];
  if(item==='fuel'){
    const premium=premiumFuelStop(zone.index);
    g.fuel=Math.min(100,g.fuel+(premium?53:45));
    g.poorFuel=premium?Math.max(0,g.poorFuel-.83):Math.min(1,g.poorFuel+.48);
    g.news=premium?'Nafta premium · motor más limpio':'Nafta común · aumenta el humo';
    roadEffect('fuel');
  }else{
    if(item==='gold'){
      if(g.machine){collectGold(g);return;}
      g.count+=25;g.news='Oro · +25 fichas';
    }
    if(item==='cash'){collectCash(g);return;}
    if(item==='heart'){
      if(g.machine)g.hearts=Math.min(g.maxHearts,g.hearts+1);
      g.wear=Math.max(0,g.wear-.16);g.news='Auxilio · vida y reparación';
    }
    if(item==='weapon'){
      g.gun=Math.min(2,g.gun+1);g.shotCooldown=0;
      g.news='Mejora de disparo · nivel '+(g.gun+1);
    }
    roadEffect('box');
  }
  g.headline=2.4;
}

const ZORRO_VARIANTES=[
  ['jaque-zorro','🚓 ¡JAQUE, ZORRO!','Zorro de tránsito · «¿Una colaboración a conciencia, jefe?»'],
  ['jaque-caminera','🚨 ¡JAQUE, CAMINERA!','Patrulla Caminera · «¿Matafuego, baliza y tereré al día?»'],
  ['jaque-radar','📸 ¡JAQUE, RADAR!','Radar escondido detrás del yuyo · Cuidá el carril'],
  ['jaque-control','🛑 ¡JAQUE, CONTROL!','Operativo sorpresa de documentos en plena curva']
];

function emitirAvisoJaque(g, clip, banner, color, titular=''){
  if((g.clock||0)<(g.nextHazardVoice||0))return;
  g.nextHazardVoice=g.clock+3.35;
  if(titular&&g.headline<1.4){
    g.news=titular;
    g.headline=2.4;
  }
  if(banner){
    g.calloutText=banner;
    g.calloutColor=color||'#ffdf7e';
    g.calloutTimer=1.35;
  }
  if(clip.includes('zorro')||clip.includes('caminera')||clip.includes('radar')||clip.includes('control')){
    g.patrolStrobe=1.15;
  }
  if(!muted)playRoadVoice(clip);
}

function simulateRail(dt){
  const g=game, car=g.handling;
  const zoneObj=DISTRICTS[g.stage];
  const terrain=zoneObj.theme;
  // Decaimiento suave de efectos físicos de impacto y suspensión
  g.shake=Math.max(0,(g.shake||0)-dt*2.85);
  g.screenFlash=Math.max(0,(g.screenFlash||0)-dt*2.7);
  g.calloutTimer=Math.max(0,(g.calloutTimer||0)-dt);
  g.patrolStrobe=Math.max(0,(g.patrolStrobe||0)-dt);
  g.landSquash=Math.max(0,(g.landSquash||0)-dt*5.4);
  if(g.pitDip||g.pitVel){
    g.pitVel=(g.pitVel||0)-(g.pitDip||0)*72*dt-(g.pitVel||0)*9.2*dt;
    g.pitDip=(g.pitDip||0)+g.pitVel*dt;
    if(Math.abs(g.pitDip)<.003&&Math.abs(g.pitVel)<.03){g.pitDip=0;g.pitVel=0;}
  }
  if((g.hitStop||0)>0){
    g.hitStop=Math.max(0,g.hitStop-dt);
    return;
  }

  const tuning=typeof bonosTuning==='function'?bonosTuning(g):{vel:0,blindaje:1,nitro:1,imanRadio:0};
  const fever=g.combo>=8;
  g.clock+=dt;
  g.comboFlash-=dt;g.headline-=dt;g.flash-=dt;g.cool-=dt;g.burst-=dt;g.slide-=dt;
  g.festivalBoost=Math.max(0,(g.festivalBoost||0)-dt);
  g.drag=Math.max(0,g.drag-dt);g.rattle=Math.max(0,g.rattle-dt);
  g.skid=Math.max(0,g.skid-dt);
  if(g.touchBrakeTimer>0){
    g.touchBrakeTimer=Math.max(0,g.touchBrakeTimer-dt);
    if(g.touchBrakeTimer===0&&!g.holdingSlideBtn)input.brake=false;
  }
  if(g.machine&&wearMachine(g,dt)){resetDrift(g);loseVehicle(g,false);return;}
  let turned=false;
  if(input.lane){
    const previous=g.lane;
    g.lane=clamp(g.lane+input.lane,-1,1);
    turned=g.lane!==previous;
    if(turned&&g.grounded){
      if(terrain==='hielo'){
        roadEffect('ice-slip');
        railScene?.spark(0,g.side,g.x-8,0xbaf3ff,9);
      }else if(g.skid<=0&&(g.legacyRoute||!input.brake)){
        roadEffect('skid');
        railScene?.spark(0,g.side,g.x-8,0xffe4b5,5);
      }
      g.skid=.38;
      g.shake=Math.max(g.shake||0,.11);
    }
    input.lane=0;
  }
  const boat=terrain==='barco'||terrain==='canal';
  const iceSlide=(terrain==='hielo'&&!car.noSlip)?Math.sin(g.clock*3.4)*.075:0;
  const drift=boat?Math.sin(g.clock*2.8)*.16:iceSlide;
  const slick=(terrain==='hielo'||terrain==='petróleo')&&!car.noSlip;
  const wasGrounded=g.grounded;
  const ground=g.y>=GROUND;
  if(!g.legacyRoute)updateDrift(g,dt,slick,ground,turned);
  const response=(g.driftWindow>0?(slick?5.4:6.6):slick?8.6:13.2)*(g.machine?.57+.29*g.front/100+.14*g.tires/100:1);
  g.side+=(g.lane+drift-g.side)*Math.min(1,dt*response);
  if(input.slide && ground){
    g.slide=.66;input.slide=false;g.drag=.40;
    g.skid=.48;if(!g.driftWindow)roadEffect('skid');
  }
  if(input.brake&&ground){g.drag=Math.max(g.drag,.16);g.skid=Math.max(g.skid,.14);}
  if(input.buffer>0 && ground){
    g.vy=-car.jump;
    g.slide=0;
    g.landSquash=-.18;
    input.buffer=0;
    railScene?.spark(0,g.side,g.x-6,0xfff2cf,7);
    beep(290,690,.15,'triangle');
  }
  input.buffer-=dt;
  if(input.dash && g.cool<=0){
    g.cool=car.cooldown;g.burst=(car.burst+(g.legacyRoute?0:.09))*tuning.nitro;g.drag=0;
    if(!ground)g.vy=Math.min(g.vy,car.lift?-car.lift:20);
    if(g.legacyRoute)beep(340,110,.19,'triangle');else roadEffect('turbo');
    if(typeof triggerImpactFX==='function')triggerImpactFX(g,.38,'#ffb84d','🚀 ¡TURBO A FONDO!');
    railScene?.spark(0,g.side,g.x-12,0xffb84d,18);
    if(typeof vibrar==='function')vibrar([18,16,24]);
  }
  input.dash=false;
  g.shotCooldown=Math.max(0,g.shotCooldown-dt);
  if((input.fire||input.fireHeld)&&g.shotCooldown===0){
    g.shotCooldown=launchProjectiles(g);
    g.shotCount=(g.shotCount||0)+1;
    g.shake=Math.max(g.shake||0,.09);
    if(g.shotCount%5===0&&WORLD_SHOT_LINES[g.pilot]){
      const alternate=g.pilot===1&&g.shotCount%10===0;
      g.news=alternate?'¡Por acá paso yo!':WORLD_SHOT_LINES[g.pilot];g.headline=3;
      if(!muted)playVoice(g.pilot,alternate?5:3);
    }
  }
  input.fire=false;
  advanceProjectiles(g,dt);
  const oldX=g.x;
  const drifting=g.driftWindow>0;
  const driftBoosting=g.driftBoost>0;
  const push=g.burst>0?car.push*(g.legacyRoute?1:1.28):0;
  const targetSpeed=(g.diff.speed+car.speed+tuning.vel+push+(g.festivalBoost>0?88:0)+(driftBoosting?128:0)+(fever&&!g.target&&!g.featured&&!g.legacyRoute?20:0))
    *(g.fuel<=0?.70:1)*(g.drag>0&&g.burst<=0?(drifting?.87:.73):1)*(g.rattle>0?.80:1)*(1-g.wear*(g.machine?.19:.095));
  const speed=g.roadSpeed||targetSpeed;
  const responseRate=g.legacyRoute?10:driftBoosting||g.burst>0?18:targetSpeed>speed?13:8.5;
  g.roadSpeed=speed+(targetSpeed-speed)*Math.min(1,dt*responseRate);
  g.x+=g.roadSpeed*dt;
  const subIdx=g.finish>0?Math.min(3,Math.floor((g.x/g.finish)*4)):0;
  if(subIdx!==g.lastSubzone&&zoneObj.subzones?.[subIdx]){
    g.lastSubzone=subIdx;
    if(subIdx>0&&g.headline<.7){g.news='📍 '+zoneObj.subzones[subIdx];g.headline=2.3;}
  }
  if(g.machine){
    g.activeService=findWorkshop(g);
    updateRivals(g,dt);
    g.tires=Math.max(0,g.tires-dt*(drifting?.67:g.skid>0?.40:.11));
    g.fuel=Math.max(0,g.fuel-dt*(1.02+g.roadSpeed*.0034+(g.burst>0?.72:0)));
    g.poorFuel=Math.max(0,g.poorFuel-dt*.005);
    g.wear=Math.min(1,g.wear+g.poorFuel*dt*.0027);
  }
  const gravity=((g.burst>0&&!ground)?390:input.held&&g.vy<0?1120:1970)*(car.gravity||1);
  const fallSpeed=g.vy;
  g.vy+=gravity*dt;g.y=Math.min(GROUND,g.y+g.vy*dt);
  if(g.y===GROUND&&g.vy>0)g.vy=0;
  g.grounded=g.y===GROUND;
  if(!wasGrounded&&g.grounded&&fallSpeed>180){
    g.landSquash=.30;
    g.shake=Math.max(g.shake||0,.22);
    roadEffect('land');
    railScene?.spark(0,g.side,g.x-4,terrain==='hielo'?0xbdf4ff:0xffe4b8,9);
  }
  for(const [i,p] of g.safe.entries()){
    if(i>g.checkpoint&&g.x>=p.x){
      g.checkpoint=i;
      if(i===1&&!muted)playVoice(g.pilot,1);
    }
  }
  const magnet=Math.max(tuning.imanRadio,!g.target&&!g.featured&&!g.legacyRoute&&fever?95:0);
  for(const p of g.pickups){
    if(p.taken)continue;
    if(magnet>0&&!p.loot&&!p.aid&&Math.abs(g.x-p.x)<magnet&&Math.abs(g.side-p.lane)<1.15){
      p.x+=(g.x-p.x)*Math.min(1,dt*12);
      p.lane+=(g.side-p.lane)*Math.min(1,dt*12);
    }
    if(Math.abs(g.x-p.x)>27||Math.abs(g.side-p.lane)>.34||Math.abs(GROUND-g.y-p.air)>34)continue;
    p.taken=true;
    if(p.loot)takeSupply(g,p.loot);
    else if(p.aid){
      g.count+=4;
      if(g.machine)g.hearts=Math.min(g.maxHearts,g.hearts+1);
      g.news=terrain==='montaña'?'Oxígeno en pista · +1 vida':'Bocado regional · +1 vida';
      g.headline=2.5;beep(410,810,.17);
    }else{
      g.count+=(!g.target&&!g.featured&&!g.legacyRoute&&fever)?2:1;
      beep(550,fever?1060:930,.075);
    }
    if(p.loot!=='gold')railScene?.spark(g.side*.5,p.lane,g.x,fever?0xffaa33:0xffd184,fever?7:4);
  }
  for(const p of g.hazards){
    if(!p.alerted&&!p.spent&&p.x-g.x<315&&p.x>g.x){
      p.alerted=true;
      const nearLane=Math.abs(g.side-p.lane)<1.38;
      const useAlt=(Math.abs(Math.round(p.x))%2)===1;
      const lowTag=useAlt&&zoneObj.altLowActor?zoneObj.altLowActor:zoneObj.lowActor;
      const tallTag=useAlt&&zoneObj.altTallActor?zoneObj.altTallActor:zoneObj.tallActor;
      const isOfficer=!p.rider&&p.kind===2&&(tallTag==='officer'||tallTag==='marshal');
      const isPenguin=!p.pit&&p.kind===0&&lowTag==='penguin';
      const isIceHazard=(p.pit&&terrain==='hielo')||(!p.pit&&p.kind===0&&terrain==='hielo'&&!isPenguin);
      const isCattle=!p.rider&&p.kind===2&&['cow','bull','bison'].includes(tallTag);

      if(p.pit){
        const dInfo=p.pit===3&&typeof DISASTER_INFO!=='undefined'?DISASTER_INFO[zoneObj.disaster||'bache']:null;
        if(p.pit>=2){
          const name=dInfo?dInfo.sign:(POTHOLE_NAMES[terrain]||'Bache');
          g.news=p.pit===3?'¡'+name+' letal adelante! Cambiá de carril ya.':'¡'+name+'! Protegé el tren delantero.';
          g.headline=1.7;roadEffect('pit-alert');
        }
        if(nearLane){
          if(dInfo){
            emitirAvisoJaque(g,dInfo.clip,dInfo.banner,dInfo.color);
          }else if(terrain==='hielo'){
            emitirAvisoJaque(g,'jaque-hielo','❄️ ¡JAQUE, HIELO!','#8ceeff');
          }else{
            emitirAvisoJaque(g,'jaque-bache','🕳️ ¡JAQUE, BACHE!','#ffbf59');
          }
        }
      }else if(isPenguin){
        roadEffect('bird');
        if(nearLane)emitirAvisoJaque(g,'jaque-pinguino','🐧 ¡JAQUE, PINGÜINO!','#9cf3ff','¡Pingüinos cruzando la pista!');
      }else if(isIceHazard){
        roadEffect('ice-slip');
        if(nearLane)emitirAvisoJaque(g,'jaque-hielo','❄️ ¡JAQUE, HIELO!','#8ceeff','¡Placa de hielo resbaladizo!');
      }else if(isOfficer){
        roadEffect('officer');
        if(nearLane){
          // Rota entre todos los avisos viales de zorro: zorro, caminera, radar y control
          const baseIdx=ZORRO_VARIANTES.findIndex(v=>v[0]===zoneObj.zorroClip);
          const pick=ZORRO_VARIANTES[((baseIdx>=0?baseIdx:0)+Math.floor(p.x/320))%ZORRO_VARIANTES.length];
          emitirAvisoJaque(g,pick[0],pick[1],'#b8ff57',pick[2]);
        }
      }else if(p.rider){
        roadEffect('bike');
        g.news='¡Motoqueiro cruzando! Si lo atropellás, pagás seguro o rescate.';g.headline=1.35;
        if(nearLane)emitirAvisoJaque(g,'jaque-moto','🏍️ ¡JAQUE, MOTO!','#ff9468');
      }else if(isCattle){
        roadEffect('cattle');
        if(nearLane)emitirAvisoJaque(g,'jaque-vaca','🐄 ¡JAQUE, VACA!','#ffd68a');
      }else if(lowTag==='snake'&&p.kind===0){
        roadEffect('snake');
      }else if(tallTag==='seal'&&p.kind===2){
        roadEffect('seal');
      }else if(['macaw','toucan','condor','flamingo','pelican'].includes(lowTag)&&p.kind===0){
        roadEffect('bird');
      }
    }
    const contact=p.x-(p.pit===3?36:p.pit===2?23:11);
    if(p.spent||p.checked||oldX>contact||g.x<contact)continue;
    p.checked=true;
    const lateral=Math.abs(g.side-obstacleLane(p,g.x));
    if(lateral>(p.pit===3?.52:p.pit===2?.43:p.pit?.30:.43)){
      if(lateral<.88){
        registerAction('Esquive al límite');
        g.shake=Math.max(g.shake||0,.15);
        railScene?.spark(0,g.side,g.x-4,0x84ffdf,6);
      }
      continue;
    }
    if(p.pit){
      if(p.pit===1&&car.flying){g.count+=2;registerAction('Vuelo rasante');continue;}
      if(p.pit<3&&GROUND-g.y>(p.pit===2?56:23)){g.count+=3;registerAction('Salto limpio');continue;}
      roadEffect(p.pit===3?'pit-deep':'pit-hit');
      const isWater=['raudal','catarata','oleaje'].includes(zoneObj.disaster);
      railScene?.spark(0,p.lane,g.x,isWater?0x66f0ff:terrain==='hielo'?0xa8ecff:0xb59b84,p.pit===3?36:20);
      resetDrift(g);
      g.hitStop=p.pit===3?.068:p.pit===2?.048:.028;
      if(typeof triggerImpactFX==='function'){
        triggerImpactFX(g,p.pit===3?1.50:p.pit===2?1.15:.68,p.pit===2?'#ff5263':'#ffaa4f',p.pit===2?'💥 ¡GOLPE DE BACHE!':'');
      }
      g.side=clamp(g.side+(g.side>=p.lane?.14:-.14),-1.15,1.15);
      if(typeof vibrar==='function')vibrar(p.pit===3?[55,30,85]:[34,20,38]);
      if(p.pit===3){g.crashPit=p;loseVehicle(g,true,'disaster');return;}
      g.hearts=Math.max(0,g.hearts-(p.pit===2?.5:.25));g.combo=0;g.comboFlash=0;g.burst=0;
      g.news=p.pit===2?'¡Bache fuerte! −½ vida · tren delantero golpeado':'Pozo en ruta · sacudón de suspensión';g.headline=2.8;
      machineDamage(g,p.pit);
      if(g.hearts<=0){finish(false);return;}
      continue;
    }
    const jumped=GROUND-g.y>48 && p.kind===0;
    const slid=g.slide>0 && p.kind===1;
    if(jumped||slid){g.count+=3;registerAction(jumped?'Salto limpio':'Por debajo');beep(540,855,.11);continue;}
    if(g.burst>0&&p.kind!==2&&!p.rider){
      p.spent=true;g.count+=2;registerAction('Embestida');
      g.hitStop=.032;
      if(typeof triggerImpactFX==='function')triggerImpactFX(g,.55,'#ff9b54','💥 ¡EMBESTIDA!');
      railScene?.spark(0,p.lane,g.x,0xff9563,22);beep(170,430,.18,'triangle');
      if(typeof vibrar==='function')vibrar([24,16,28]);
      continue;
    }
    if(g.flash>0)continue;
    // Atropellar a un motoqueiro abre rescate/seguro vial (monedas o publicidad voluntaria)
    if(p.rider&&g.machine){
      p.spent=true;
      g.hitStop=.065;
      roadEffect('crash');
      railScene?.spark(0,p.lane,g.x,0xff5972,32);
      g.crashPit={x:p.x,lane:p.lane};
      loseVehicle(g,false,'motoqueiro');
      return;
    }
    if(p.steals){g.count=Math.max(0,g.count-12);g.news='Motochorro de utilería · −12 fichas';g.headline=2;}
    if(g.machine)machineDamage(g,0);
    else{
      g.wear=Math.min(1,g.wear+.16);
      g.rattle=.92;
      g.pitDip=-.22;g.pitVel=2.2;
    }
    g.hitStop=.052;
    if(typeof triggerImpactFX==='function')triggerImpactFX(g,1.25,'#ff3d57','💥 ¡IMPACTO!');
    g.side=clamp(g.side+(g.side>=p.lane?.18:-.18),-1.15,1.15);
    roadEffect('crash');
    if(typeof vibrar==='function')vibrar([42,25,58]);
    g.hearts--;g.combo=0;g.comboFlash=0;g.flash=1.25;g.burst=0;g.slide=0;resetDrift(g);
    railScene?.spark(0,p.lane,g.x,0xff6b79,28);beep(150,50,.22,'triangle');
    if(g.hearts<=0){finish(false);return;}
  }
  for(const sign of g.signs){
    if(!sign.seen&&g.x>sign.x-170){
      sign.seen=true;if(g.headline<.6){g.news=zoneObj.news||(JOKES[g.stage]||JOKES[0])[1];g.headline=3;}
    }
  }
  for(const pad of g.pads){
    if(pad.spent||!g.grounded||Math.abs(g.x-pad.x)>22||Math.abs(g.side-pad.lane)>.35)continue;
    pad.spent=true;
    g.festivalBoost=.84;
    g.news='¡Sello exprés! Impulso sin trámite.';
    g.headline=2;
    if(typeof triggerImpactFX==='function')triggerImpactFX(g,.32,'#56ffe1','⚡ ¡TURBO EXPRÉS!');
    railScene?.spark(0,pad.lane,g.x,0x56ffe1,18);
    beep(310,820,.18,'triangle');
  }
  if(g.x>=g.finish){
    if(g.machine){g.place=racePosition(g);resetDrift(g);}
    if(!advanceWorld())finish(true);
  }
  else if(Math.floor(g.clock*24)!==Math.floor((g.clock-dt)*24))updateHUD();
}

function buildRailScene(){
  const el=document.getElementById('depth');
  if(!el||!window.THREE)return null;
  const T=window.THREE;
  let renderer;
  try{
    renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
  }catch{
    return null;
  }
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(58,1,.15,195);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.32;
  const ambient=new T.HemisphereLight(0xbdd5ff,0x5f2449,2.15);
  scene.add(ambient);
  const key=new T.DirectionalLight(0xffdcb3,2.65);
  key.position.set(-6,14,8);scene.add(key);
  const fill=new T.DirectionalLight(0x9c73ff,2.2);
  fill.position.set(12,6,-22);scene.add(fill);
  scene.fog=new T.FogExp2(0x251848,.0135);
  scene.background=new T.Color(0x140f37);

  const material=new Map(), geometry=new Map(), labels=new Map();
  const bendAmount={value:.004}, hillAmount={value:0};
  function bendMaterial(mat){
    mat.onBeforeCompile=shader=>{
      shader.uniforms.streetCurve=bendAmount;
      shader.uniforms.streetHill=hillAmount;
      shader.vertexShader='uniform float streetCurve;\nuniform float streetHill;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`
          vec4 streetWorld=vec4(transformed,1.0);
          #ifdef USE_INSTANCING
            streetWorld=instanceMatrix*streetWorld;
          #endif
          streetWorld=modelMatrix*streetWorld;
          float streetDepth=clamp(-streetWorld.z-6.0,0.0,126.0);
          vec4 mvPosition=viewMatrix*(streetWorld+vec4(streetDepth*streetDepth*streetCurve,streetDepth*streetDepth*streetHill,0.0,0.0));
          gl_Position=projectionMatrix*mvPosition;
        `);
    };
    return mat;
  }
  const rng=seed=>{
    let n=seed>>>0;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  };
  function paint(color,kind='satin'){
    const id=kind+color;
    if(!material.has(id)){
      material.set(id,bendMaterial(kind==='light'?
        new T.MeshBasicMaterial({color,toneMapped:false}):
        new T.MeshStandardMaterial({color,roughness:kind==='rubber'?.88:kind==='metal'?.30:.48,metalness:kind==='metal'?.62:.06,envMapIntensity:kind==='metal'?1.3:.85})));
    }
    return material.get(id);
  }
  function mesh(parent,geo,mat,x,y,z){
    const ob=new T.Mesh(geo,mat);
    ob.position.set(x,y,z);parent.add(ob);
    return ob;
  }
  const cube=new T.BoxGeometry(1,1,1), sphere=new T.SphereGeometry(1,16,12), cylinder=new T.CylinderGeometry(1,1,1,16);
  const cone=new T.ConeGeometry(1,1,16);
  function box(parent,x,y,z,w,h,d,color,kind){
    const ob=mesh(parent,cube,paint(color,kind),x,y,z);
    ob.scale.set(w,h,d);return ob;
  }
  function round(parent,x,y,z,w,h,d,r,color,kind){
    const id=[w,h,d,r].join(',');
    if(!geometry.has(id)){
      const s=new T.Shape(), a=w/2-r,b=h/2-r;
      s.moveTo(-a,-h/2+r*.55);
      s.lineTo(a,-h/2+r*.55);s.quadraticCurveTo(w/2-r*.5,-h/2+r*.55,w/2-r*.5,-b);
      s.lineTo(w/2-r*.5,b);s.quadraticCurveTo(w/2-r*.5,h/2-r*.5,a,h/2-r*.5);
      s.lineTo(-a,h/2-r*.5);s.quadraticCurveTo(-w/2+r*.5,h/2-r*.5,-w/2+r*.5,b);
      s.lineTo(-w/2+r*.5,-b);s.quadraticCurveTo(-w/2+r*.5,-h/2+r*.55,-a,-h/2+r*.55);
      const g=new T.ExtrudeGeometry(s,{depth:Math.max(.05,d-r*.52),steps:1,curveSegments:4,bevelEnabled:true,bevelSegments:2,bevelSize:r*.48,bevelThickness:r*.26});
      g.translate(0,0,-(d-r*.52)/2);geometry.set(id,g);
    }
    return mesh(parent,geometry.get(id),paint(color,kind),x,y,z);
  }
  function ell(parent,x,y,z,rx,ry,rz,color,kind){
    const ob=mesh(parent,sphere,paint(color,kind),x,y,z);ob.scale.set(rx,ry,rz);return ob;
  }
  function pipe(parent,x,y,z,r,h,color,axis='y',kind){
    const ob=mesh(parent,cylinder,paint(color,kind),x,y,z);ob.scale.set(r,h,r);
    if(axis==='x')ob.rotation.z=Math.PI/2;
    if(axis==='z')ob.rotation.x=Math.PI/2;
    return ob;
  }
  function letters(text,ink=0xfde8cf,back=0x281c51){
    const id=[text,ink,back].join('/');
    if(labels.has(id))return labels.get(id);
    const a=document.createElement('canvas');a.width=512;a.height=128;
    const p=a.getContext('2d');
    const color=x=>'#'+x.toString(16).padStart(6,'0');
    p.fillStyle=color(back);p.fillRect(0,0,512,128);
    p.strokeStyle=color(ink);p.lineWidth=7;p.strokeRect(8,9,496,109);
    p.fillStyle=color(ink);p.font='italic 900 56px system-ui';p.textAlign='center';p.textBaseline='middle';
    p.fillText(text,256,66,462);
    const texture=new T.CanvasTexture(a);texture.colorSpace=T.SRGBColorSpace;
    const mat=bendMaterial(new T.MeshBasicMaterial({map:texture,toneMapped:false}));labels.set(id,mat);return mat;
  }
  const signPlane=new T.PlaneGeometry(1,1);
  function sign(parent,text,x,y,z,w,h,ink,back,angle=0){
    const ob=mesh(parent,signPlane,letters(text,ink,back),x,y,z);
    ob.scale.set(w,h,1);ob.rotation.y=angle;
    return ob;
  }
  function shadowTexture(){
    const a=document.createElement('canvas');a.width=64;a.height=64;
    const t=a.getContext('2d'), g=t.createRadialGradient(32,32,3,32,32,31);
    g.addColorStop(0,'#0b0717d9');g.addColorStop(.6,'#0d082466');g.addColorStop(1,'#0d082400');
    t.fillStyle=g;t.fillRect(0,0,64,64);
    return new T.CanvasTexture(a);
  }
  const shadowMat=bendMaterial(new T.MeshBasicMaterial({map:shadowTexture(),transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
  function shadow(parent,x,z,w,d){
    const blob=mesh(parent,signPlane,shadowMat,x,.028,z);blob.rotation.x=-Math.PI/2;blob.scale.set(w,d,1);return blob;
  }
  function batchGroup(source){
    const items=new Map(), ret=new T.Group(), m=new T.Matrix4();
    source.updateMatrixWorld(true);
    source.traverse(node=>{
      if(!node.isMesh)return;
      const id=node.geometry.uuid+node.material.uuid;
      if(!items.has(id))items.set(id,[]);
      items.get(id).push(node);
    });
    for(const list of items.values()){
      if(list.length===1){
        const node=list[0].clone();list[0].matrixWorld.decompose(node.position,node.quaternion,node.scale);ret.add(node);
      }else{
        const merged=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
        for(const [i,node] of list.entries())merged.setMatrixAt(i,m.copy(node.matrixWorld));
        merged.instanceMatrix.needsUpdate=true;ret.add(merged);
      }
    }
    return ret;
  }
  const regionalKit=typeof createRegionalSceneryKit==='function'
    ?createRegionalSceneryKit({T,bendMaterial,paint,mesh,box,round,ell,pipe,sign,shadow,batchGroup,rng})
    :null;

  function topiary(g,x,z,scale,variant){
    const greens=[0x2d8e66,0x328259,0x438d4b];
    shadow(g,x+.48*scale,z-.29*scale,2.75*scale,1.91*scale);
    pipe(g,x,.74*scale,z,.17*scale,1.48*scale,0x8c5b44);
    ell(g,x,1.90*scale,z,.78*scale,1.02*scale,.76*scale,greens[variant%3]);
    ell(g,x-.40*scale,1.80*scale,z+.18*scale,.54*scale,.63*scale,.52*scale,0x4caa68);
    ell(g,x+.15*scale,2.44*scale,z-.13*scale,.53*scale,.55*scale,.52*scale,0x65bc61);
  }
  function flowerBed(g,x,z,tone){
    ell(g,x,-.04,z,1.76,.26,1.46,0x62ae52);
    for(let i=0;i<5;i++){
      const theta=i*Math.PI*.4, cx=x+Math.cos(theta)*.95, cz=z+Math.sin(theta)*.75;
      pipe(g,cx,.28,cz,.032,.51,0x357e4c);
      for(let n=0;n<4;n++){
        const petal=theta+n*Math.PI*.5;
        ell(g,cx+Math.sin(petal)*.13,.54,cz+Math.cos(petal)*.13,.125,.074,.125,tone);
      }
      ell(g,cx,.58,cz,.125,.087,.125,0xffc647);
    }
  }
  function stall(g,x,z,tone,caption){
    const side=Math.sign(x);
    shadow(g,x+.46,z-.28,6.98,6.46);
    box(g,x,.21,z,3.9,.50,4.75,0x8f7997);
    round(g,x,1.13,z,3.72,1.36,3.56,.16,0xffe1ac);
    for(const dz of [-1.61,1.61])pipe(g,x-side*1.48,2.05,z+dz,.109,1.79,0xe6b883);
    box(g,x-side*1.70,1.85,z,.73,.18,3.72,0xaf684f);
    for(let j=0;j<8;j++){
      const roof=box(g,x,2.86,z+(j-3.5)*.50,4.22,.17,.505,j%2?tone:0xfff1bd);
      roof.rotation.z=side*.19;
      round(g,x-side*2.05,2.43,z+(j-3.5)*.5,.23,.37,.501,.095,j%2?tone:0xfff1bd);
    }
    sign(g,caption,x-side*2.20,2.61,z,2.89,.64,0xfff6db,0x155c62,-side*Math.PI/2);
    round(g,x,1.18,z+1.82,2.77,.83,.16,.12,tone);
  }
  function festivalBanner(g,z,title){
    for(const side of [-1,1]){
      round(g,side*6.8,2.48,z,.55,4.98,.71,.14,0x236b76);
      box(g,side*6.8,.17,z,.95,.34,1.11,0xf4cc8c);
      ell(g,side*6.8,5.1,z,.36,.34,.36,0xfbc340);
      pipe(g,side*5.95,1.14,z, .135,2.30,0xf9efd2);
    }
    round(g,0,4.66,z,13.97,.42,.51,.18,0x247b86);
    round(g,0,4.04,z,7.55,1.03,.43,.17,0xe47b63);
    sign(g,title,0,4.02,z+.267,7.15,.91,0xffeeba,0x265766);
    for(let j=-5;j<=5;j++){
      const x=j*1.07, y=5.28+Math.abs(j)*.13;
      const flag=mesh(g,cone,paint([0xf58a50,0xe85a6e,0x4bc1bb,0xf3c649][(j+8)%4]),x,y,z);
      flag.scale.set(.39,.79,.116);flag.rotation.z=Math.PI;
    }
  }
  function festivalStreet(i){
    const g=new T.Group(), r=rng(9826+i*331);
    const asphalt=0x46525c, chalk=0xfaf1c5, tiles=12, stride=ROW_LENGTH/tiles;
    for(let j=0;j<tiles;j++){
      const z=-ROW_LENGTH/2+(j+.5)*stride;
      box(g,0,-.29,z,82,.46,stride+.015,0x63ac53);
      box(g,0,-.105,z,12.15,.20,stride+.013,asphalt);
      for(const side of [-1,1]){
        box(g,side*TRACK_LANE*.5,.003,z,.105,.012,1.26,chalk);
        box(g,side*5.80,.003,z,.13,.012,stride+.008,chalk);
        box(g,side*6.12,.032,z,.60,.067,stride+.006,(j%2)?0xf48f65:0xffedc4);
        box(g,side*6.86,-.02,z,.86,.05,stride+.013,0xb89569);
      }
    }
    for(const side of [-1,1]){
      ell(g,side*23,-.57,-7,13,2.28,9,i%2?0x5aab65:0x77b95e);
      ell(g,side*34,-1,-4,14,3.1,12,0x65b17a);
      for(const z of [-10,-1,11]){
        topiary(g,side*(9+r()*5),z,.88+r()*.56,(i+side+5)%3);
        flowerBed(g,side*(7.8+r()*1.6),z+2.6,(i+z+12)%2?0xfff4cb:0xff936b);
      }
      if(i===0)stall(g,side*11,-4,side<0?0xf37c72:0x3ca6a5,side<0?'TERERÉ TURBO':'TALLER DE BACHES');
      if(i===1&&side===1){
        for(let step=0;step<4;step++){
          box(g,10.0+step*.61,.22+step*.32,-2,.72,.43+step*.62,9.6,0xeee1b4);
          box(g,10.0+step*.61,.48+step*.61,-2,.62,.17,9.65,step%2?0x409f9e:0xe27671);
        }
        for(const z of [-6,2])pipe(g,12.1,2.63,z,.13,2.5,0x276669);
        round(g,11.08,3.87,-2,4.09,.25,10.12,.14,0xf7b949);
        sign(g,'TRIBUNA DEL VUELTO',8.95,3.57,-2,5.71,.61,0xffefc9,0x236d69,-Math.PI/2);
      }
      if(i===2&&side===-1){
        const balloonLost=side*14;
        for(let j=0;j<3;j++){
          const x=balloonLost+j*.57,y=5.1+j*.48;
          pipe(g,x,y*.5,3,.024,y-.40,0x9e7d63);
          ell(g,x,y,3,.49,.72,.49,[0xd86786,0xe8bc5e,0x278a93][j]);
          ell(g,x-.12,y+.26,3+.32,.133,.21,.074,0xffdfbc);
        }
        stall(g,-10.9,3,0x6887c6,'VUELTO EN CUPONES');
      }
      for(const z of [-13,4,13]){
        round(g,side*7.48,.39,z,.31,.73,.31,.064,0x268087);
        box(g,side*7.48,.46,z,.326,.13,.326,0xffd16a);
      }
    }
    for(const [x,y,z] of [[9+i*2,11,-11],[-14-i*2,13,5]]){
      ell(g,x,y,z,3.2,.64,1.25,0xf3fcff);
      ell(g,x-.68,y+.52,z,.99,.85,.99,0xf3fcff);
      ell(g,x+.54,y+.46,z,1.2,.78,1.0,0xf3fcff);
    }
    if(i===0)festivalBanner(g,-5,'AUTÓDROMO DEL REBUSQUE');
    if(i===2)festivalBanner(g,-5,'FERIA DEL REBUSQUE');
    return batchGroup(g);
  }

  function worldStreet(i,b){
    const g=new T.Group(), t=b.theme, edge=b.edge, night=!b.daylight;
    const sea=t==='barco'||t==='canal', train=t==='tren', ice=t==='hielo'||train;
    const land=b.terrain, surface=sea?0x645670:train?0x53627f:ice?0x68869b:0x4e5468;
    const r=rng(758+i*319+b.index*111);
    if(!night){
      for(let cloud=0;cloud<3;cloud++){
        const off=(r()-.5)*31,height=6.5+r()*7, depth=-12+cloud*11;
        for(let puff=0;puff<4;puff++)ell(g,off+puff*.87,height+.31*Math.sin(puff),depth,
          1.5,.38+Math.sin((puff+1)*.59)*.52,.89,0xf2f2eb);
      }
    }
    box(g,0,-.70,0,82,.57,ROW_LENGTH+.06,land);
    box(g,0,-.21,0,11.50,.41,ROW_LENGTH+.03,surface,'metal');
    for(let n=-14;n<15;n+=2.5){
      for(const x of [-5.65,5.65])box(g,x,.025,n,.36,.11,2.46,Math.floor((n+14)/2.5)%2?edge:0xffe9cf);
      for(const x of [-1.77,1.77])box(g,x,.02,n,.085,.027,1.01,0xffe7bf);
      if(ice){
        const patch=ell(g,(r()-.5)*8,.015,n,r()*1.4+.2,.032,.47,0x9cd9f3,'metal');
        patch.rotation.y=r()*6;
      }
      if(sea){
        for(const side of [-1,1]){
          const wave=ell(g,side*(7+r()*17),-.36,n+r(),2+r()*7,.12,.14,0x92dbdb,'metal');
          wave.rotation.y=.15*side;
        }
      }
    }
    for(const side of [-1,1]){
      const x=side*7.7;
      for(const z of [-10,0,10]){
        if(ice||t==='montaña'||t==='desierto'||t==='costa'){
          mesh(g,new T.ConeGeometry(1,1,ice?5:7),paint(ice?0xcceafa:land,'satin'),side*(15+r()*9),2,z)
            .scale.set(5+r()*6,4+r()*9,5+r()*5);
          if(t==='desierto'){
            pipe(g,x,.80,z,.19,1.74,0x51845a);
            pipe(g,x+side*.30,1.10,z,.11,.70,0x51845a);
            pipe(g,x+side*.15,.86,z,.11,.45,0x51845a,'x');
          }
          if(b.landmark==='moscow'&&z===0){
            for(let d=0;d<4;d++)ell(g,x,1.2+d*.69,z,1.45-d*.25,.4,1.34-d*.23,0xe29675);
          }
        }else if(t==='selva'||t==='playa'||t==='llanura'){
          const h=t==='llanura'?2:3.3+r()*2.2;
          pipe(g,x,h*.46,z,.155,h*.96,0x927248);
          for(let j=0;j<5;j++){
            const leaf=ell(g,x+Math.cos(j)*.7,h,z+Math.sin(j)*.68,t==='playa'?.99:.74,.38,.62,0x3c9565);
            leaf.rotation.y=j*1.26;
          }
          if(t==='selva')for(let j=0;j<6;j++)box(g,x+side*(3+j*.19),2.1,z,.14,4.7,.26,0x8cdae4,'metal');
          if(t==='playa'&&z===0){
            pipe(g,x+side*4,1.1,z,.035,2.18,0xe2c1a5);
            mesh(g,new T.ConeGeometry(1.08,.33,8),paint(edge),x+side*4,2.15,z);
          }
        }else if(sea||train){
          pipe(g,side*5.42,.50,z,.075,.94,0xacc5ce);
          box(g,side*5.45,.88,z,.066,.083,10.03,0x8bafc7,'metal');
          if(train){for(let j=0;j<4;j++)box(g,side*5.56,.29,z+(j-1.5)*2.4,.21,.47,1.95,0x9db4cf);}
          if(t==='canal')box(g,x,.8,z,.49,2.3,8.75,0x727d87);
        }else if(t==='muro'){
          if(side===1 && !(i===1&&z===0)){
            box(g,x,1.53,z,.53,3.64,9.93,0xba947c);
            for(let j=0;j<8;j++)box(g,x-.31,3.38,z+(j-3.5)*1.2,.16,.68,.12,0x664e52);
          }else if(z===0)sign(g,'ABERTURA',x,1.82,z,2.45,.69,edge,0x534051);
        }else if(t==='petróleo'){
          box(g,x,.2,z,2.3,.38,2.15,0x4d3e54);
          pipe(g,x,1.35,z,.14,2.51,0x59667e);
          const beam=box(g,x,2.31,z,2.43,.22,.35,0xd8936d);beam.rotation.z=.26;
          box(g,x+side*.8,1.72,z,.10,1.63,.11,0x373345);
        }else{
          const h=t==='metrópolis'?8+r()*14:t==='fútbol'?3.75:3+r()*6;
          const zwidth=t==='fútbol'?9.8:6.3+r()*2.5;
          const bx=x+side*2.8;
          round(g,bx,h*.48,z,4.7,h,zwidth,.23,night?0x6e5078:0xb592a9);
          for(let row=0;row<Math.ceil(h/2)-1;row++){
            for(let j=0;j<4;j++)box(g,bx-side*2.38,.85+row*1.72,z+(j-1.5)*1.3,.12,.46,.64,
              night?(r()>.30?0xffd283:edge):0x587b95,night?'light':undefined);
          }
          if(t==='casino')sign(g,z===0?'TODAS PIERDEN':'FICHA TRAMPA',bx-side*1.5,4.7,z+zwidth*.51,2.69,.68,edge,0x3a254e);
          if(t==='fútbol')sign(g,b.landmark==='stadium-ar'?(z<0?'ESTADIO DEL RÍO':'CALDERA AZUL'):b.landmark==='stadium-cat'?'COLISEO BLAUGRANA':'COLISEO BLANCO',bx-side*1.5,3.11,z+zwidth*.51,2.97,.72,edge,0x3a254e);
        }
      }
    }
    if(t==='parís'&&i===0){
      for(const x of [-11.1,-8.9]){
        const tower=box(g,x,4.5,-5,.46,9.3,.37,0x574658);
        tower.rotation.z=(x+10)*.15;
      }
      box(g,-10,4.36,-5,2.25,.26,.61,0xccab82);
      box(g,-10,7.7,-5,1.15,.18,.41,0xcdad82);
      pipe(g,-10,9.2,-5,.082,1.15,0xc7a690);
    }
    if(t==='metrópolis'&&i===0){
      for(const side of [-1,1])box(g,side*6.6,3.55,0,.54,7.66,.68,0x9c89b0);
      box(g,0,7.1,0,13.6,.43,.48,0x8b859a);
      pipe(g,-7.8,3.1,-9,.61,5.9,0x72b9b0);
      ell(g,-7.8,6.32,-9,.56,.66,.43,0x84c6b8);
      pipe(g,-8.65,6.77,-9,.18,1.15,0x98c7b6);
      ell(g,-8.65,7.39,-9,.16,.25,.16,0xffd18b,'light');
    }
    if(b.landmark==='hollywood'||i===1){
      const title=b.landmark==='hollywood'?'HOLLYWOOD':t==='barco'?'CUBIERTA · ATLÁNTICO':t==='tren'?'EXPRESO · SIBERIA':b.name.toUpperCase();
      for(const x of [-5.27,5.27])box(g,x,2.28,-5,.135,4.54,.16,0x9b8b9c);
      box(g,0,4.31,-5,10.63,.33,.24,0x7a6d97);
      sign(g,title,0,4.36,-4.84,5.06,.65,edge,0x332f55);
    }
    return batchGroup(g);
  }

  function worldObstacle(b,kind){
    const g=new T.Group(), t=b.theme, tint=b.edge, dark=0x3d3550;
    if(kind===0){
      round(g,0,.21,.03,2.24,.25,.96,.06,dark);
      for(const x of [-.78,0,.78]){
        if(b.lowActor==='penguin'){
          ell(g,x,.50,.07,.20,.38,.20,0x39435f);
          ell(g,x,.45,.187,.14,.24,.087,0xffead5);
          ell(g,x,.63,.25,.085,.042,.06,0xffb355);
        }else if(t==='hielo'){
          const iceBlock=round(g,x,.44,.03,.60,.48,.52,.09,0x9ce8ff,'metal');
          iceBlock.rotation.z=x*.22;
        }else if(t==='barco'){
          const fin=mesh(g,new T.ConeGeometry(.35,.65,5),paint(0x9fb6c7),x,.49,0);
          fin.rotation.z=-.30;
          ell(g,x,.20,.12,.33,.10,.37,0x86cadb);
        }else if(t==='selva'||t==='playa'){
          ell(g,x,.49,.02,.22,.29,.23,x===0?0xef9475:0x57b78c);
          ell(g,x,.63,.20,.17,.087,.13,0xffce7a);
        }else{
          const shape=round(g,x,.43,.03,.55,.43,.50,.11,tint);
          shape.rotation.z=x*.25;
        }
      }
      sign(g,b.low,0,.24,.526,1.72,.26,0xffe3c6,dark);
    }else if(kind===1){
      for(const x of [-1.27,1.27])round(g,x,1.23,0,.24,2.42,.27,.051,dark,'metal');
      round(g,0,1.86,0,2.71,.35,.44,.081,tint);
      for(const x of [-.92,.92])ell(g,x,1.67,.24,.11,.088,.065,0xffe19d,'light');
      sign(g,b.arch,0,1.86,.25,2.34,.31,0xfff2c2,dark);
    }else{
      round(g,0,1.20,-.58,2.54,2.34,1.63,.146,b.cargo);
      if(t==='llanura'||['bull','bison','cow','seal'].includes(b.tallActor)){
        ell(g,0,1.18,-.16,1.06,.91,.91,0x94746e);
        for(const x of [-.89,.89])ell(g,x,1.68,.05,.36,.18,.15,0xe8c190);
      }else if(t==='tren'||t==='ciudad'||['officer','marshal','mime','conductor'].includes(b.tallActor)){
        ell(g,0,1.71,.19,.37,.40,.29,0xe8ae8e);
        round(g,0,1.92,.19,.82,.15,.59,.05,0x454561);
        box(g,0,1.11,.29,.86,.64,.12,tint);
      }else{
        for(let i=-2;i<=2;i++)box(g,i*.39,1.41,.28,.14,1.18,.10,tint,'metal');
      }
      sign(g,b.tall,0,.57,.40,2.16,.31,0xffe3bc,dark);
    }
    return batchGroup(g);
  }

  function street(i,type){
    if(DISTRICTS[type].index!==undefined)return worldStreet(i,DISTRICTS[type]);
    if(DISTRICTS[type].daylight)return festivalStreet(i);
    const g=new T.Group(), b=DISTRICTS[type], r=rng(9301+type*111+i*73);
    box(g,0,-.24,0,13.4,.43,ROW_LENGTH+.01,0x302b4d);
    for(let lane=-1;lane<=1;lane++){
      const x=lane*TRACK_LANE;
      box(g,x,-.026,0,3.23,.05,ROW_LENGTH,0x3f3b62);
      for(const side of [-1,1]){
        box(g,x+side*.85,.066,0,.10,.11,ROW_LENGTH,0x9aacc8,'metal');
        box(g,x+side*1.55,.011,0,.052,.023,ROW_LENGTH,0x675889,'metal');
      }
      for(let n=-14;n<15;n+=1.50)box(g,x,.019,n,2.24,.055,.28,n%3===0?0x74678d:0x565376);
    }
    for(const side of [-1,1]){
      const x=side*7.75;
      box(g,x,-.04,0,2.33,.54,ROW_LENGTH,0x473962);
      box(g,side*6.56,.24,0,.18,.17,ROW_LENGTH,b.edge,'light');
      box(g,side*6.71,.14,0,.18,.16,ROW_LENGTH,0x2c244b);
      for(let z=-13;z<15;z+=3.1)box(g,x,.247,z,2.05,.035,.047,0x746187);
      for(let z=-10;z<=10;z+=10){
        const tall=[10.2,6.6,13.7,7.6][type]+r()*[9,5,11,5][type]+i*.66,w=3.3+r()*2.7;
        const color=b.wall[Math.floor(r()*b.wall.length)];
        const bx=side*(8.61+w*.45), d=8.6+r()*.86;
        box(g,bx,tall/2,z,w,tall,d,color);
        box(g,bx,.55,z,w+.32,1.1,d+.27,0x282443);
        box(g,bx,tall-.12,z,w+.37,.46,d+.34,0x806c9d);
        box(g,bx,tall*.52,z,w+.07,.15,d+.22,0x8a749e);
        const wall=bx-side*w*.501;
        for(let h=2.7;h<tall-1;h+=2.12){
          for(let dz=-d/2+.83;dz<d/2-.25;dz+=1.52){
            const glow=r()>.25;
            box(g,wall,h,z+dz,.09,1.33,1.08,0x271c3f);
            box(g,wall-side*.054,h+.025,z+dz,.029,1.12,.88,glow?(r()>.21?b.lit:b.edge):0x535073,glow?'light':undefined);
            if(glow)box(g,wall-side*.071,h+.17,z+dz-.09,.015,.64,.024,0xffffd2,'light');
          }
        }
        for(const dz of [-d*.5,d*.5])box(g,wall-side*.068,tall*.5,z+dz,.15,tall,.17,0x765e91);
        if(type===1){
          for(let j=0;j<7;j++){
            const canopy=box(g,wall-side*.62,2.33,z+(j-3)*.49,1.28,.12,.50,j%2?0xad4f99:0xeca8c2);
            canopy.rotation.z=side*.19;
          }
          box(g,wall-side*1.22,2.20,z,.075,.23,3.52,0xf2bb8f);
        }else if(type===3){
          for(const dz of [-2.3,2.1]){
            pipe(g,bx,tall+.91,z+dz,.41,1.9,0x745c8b,'y','metal');
            pipe(g,bx,tall+1.85,z+dz,.49,.19,b.edge,'y','light');
          }
        }
        if(type===2&&z===0){
          box(g,wall-side*.22,7.91,z,.40,2.20,5.0,0x653768);
          sign(g,'TRÁMITE 24 H',wall-side*.432,7.91,z,4.71,1.95,0xffb1ec,0x452154,-side*Math.PI/2);
        }
        if((i+z+side)%3===0){
          box(g,wall-side*.26,4.95,z+2,.47,1.38,3.05,0x2d214c);
          sign(g,['ADUANA','TASA 2×1','FILA VIP','SIN SISTEMA'][(Math.abs(i+z+side))%4],
            wall-side*.505,4.96,z+2,2.88,1.09,b.edge,0x2b2352,-side*Math.PI/2);
        }
      }
      for(const z of [-10,7]){
        pipe(g,side*7.1,1.9,z,.089,3.76,0x79739c);
        box(g,side*6.72,3.78,z,.85,.095,.11,0x78779e,'metal');
        round(g,side*6.31,3.69,z,.52,.22,.35,.1,0x6f658c);
        box(g,side*6.30,3.58,z,.40,.045,.25,b.lit,'light');
      }
    }
    if(i%2===0){
      box(g,0,7.42,-4,14.15,.29,.84,0x3e335d,'metal');
      box(g,0,7.25,-4,13.23,.055,.06,b.edge,'light');
      sign(g,['PUERTO / MUELLE 04','MERCADO / ACCESO B','DISTRITO / VÍA ALTA','CANAL / ZONA 08'][type],0,6.81,-3.51,5.75,.95,b.lit,0x271b4c);
    }
    const lampColor=b.edge;
    if(type===0){
      for(const x of [-9.3,9.3]){
        box(g,x,4.6,0,.36,8.6,.42,0xeca45d,'metal');
        box(g,x,8.76,-2.1,.51,.43,5.1,0xeca45d,'metal');
        pipe(g,x,7.1,-4.4,.031,2.8,0xb8b5ca);
        box(g,x,5.62,-4.4,.48,.33,.48,0xc98263);
      }
    }else if(type===1){
      for(const z of [-11,2,11]){
        box(g,-7.75,1.23,z,1.53,1.8,2.15,0x7f497d);
        for(let j=0;j<5;j++)box(g,-7.47,2.24,z+(j-2)*.40,1.95,.11,.41,j%2?0xffa96e:0xf6d6aa);
      }
    }else if(type===2){
      for(const x of [-8.7,8.7]){
        box(g,x,3.3,5,.58,5.92,1.32,0x46324c);
        sign(g,'TURNO 000',x,5.12,5.69,1.23,.66,lampColor,0x271a40);
        box(g,x,6.32,5,.66,.19,1.39,lampColor,'light');
      }
    }else{
      for(const x of [-9,9]){
        pipe(g,x,2.5,6,.91,4.67,0x466582,'y','metal');
        pipe(g,x,4.77,6,.97,.17,lampColor,'y','light');
        box(g,x,1.21,6,1.82,.18,1.76,0x8494ac);
      }
    }
    return batchGroup(g);
  }
  let hdQuality=typeof load==='function'?load('via.gfx.hd',true)!==false:true;
  // Domo Celeste 3D Ultra-HD (auroras polares, estrellas nocturnas, atardeceres cálidos)
  const skyCanvas=document.createElement('canvas');
  skyCanvas.width=512;skyCanvas.height=256;
  const skyCtx=skyCanvas.getContext('2d');
  const skyTexture=new T.CanvasTexture(skyCanvas);
  skyTexture.colorSpace=T.SRGBColorSpace;
  const skyDome=new T.Mesh(
    new T.SphereGeometry(168,24,16),
    new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false})
  );
  skyDome.visible=hdQuality;
  scene.add(skyDome);

  function paintSkyDome(district){
    const hex=n=>'#'+(n||0).toString(16).padStart(6,'0');
    const t=district.theme||'';
    const day=Boolean(district.daylight);
    const g=skyCtx.createLinearGradient(0,0,0,256);
    if(t==='hielo'){
      g.addColorStop(0,'#07142b');
      g.addColorStop(.45,'#123458');
      g.addColorStop(.78,hex(district.sky));
      g.addColorStop(1,hex(district.fog));
    }else if(t==='desierto'||t==='llanura'){
      g.addColorStop(0,day?'#2563eb':'#2b1448');
      g.addColorStop(.52,day?'#f59e0b':'#9d3b68');
      g.addColorStop(.85,hex(district.fog));
      g.addColorStop(1,hex(district.fog));
    }else if(day){
      g.addColorStop(0,'#1d74d8');
      g.addColorStop(.55,hex(district.sky));
      g.addColorStop(1,hex(district.fog));
    }else{
      g.addColorStop(0,'#07061a');
      g.addColorStop(.52,hex(district.sky));
      g.addColorStop(.88,hex(district.fog));
      g.addColorStop(1,hex(district.fog));
    }
    skyCtx.fillStyle=g;
    skyCtx.fillRect(0,0,512,256);
    if(!day||t==='hielo'){
      const sr=rng(4099+(district.index||0)*97);
      for(let s=0;s<110;s++){
        const sx=sr()*512, sy=sr()*138, rad=.6+sr()*1.3;
        skyCtx.fillStyle=`rgba(255,250,235,${(.35+sr()*.6).toFixed(2)})`;
        skyCtx.beginPath();skyCtx.arc(sx,sy,rad,0,Math.PI*2);skyCtx.fill();
      }
    }
    if(t==='hielo'){
      for(let band=0;band<3;band++){
        const ag=skyCtx.createLinearGradient(0,42+band*22,0,98+band*24);
        ag.addColorStop(0,'rgba(74,255,196,0)');
        ag.addColorStop(.5,band===1?'rgba(110,231,255,0.28)':'rgba(74,255,176,0.24)');
        ag.addColorStop(1,'rgba(168,85,247,0)');
        skyCtx.fillStyle=ag;
        skyCtx.beginPath();
        skyCtx.moveTo(0,72+band*18);
        for(let x=0;x<=512;x+=32){
          skyCtx.lineTo(x,66+band*18+Math.sin(x*.022+band*1.7)*14);
        }
        skyCtx.lineTo(512,118+band*18);skyCtx.lineTo(0,118+band*18);skyCtx.closePath();
        skyCtx.fill();
      }
    }else if(day){
      const sun=skyCtx.createRadialGradient(376,78,6,376,78,68);
      sun.addColorStop(0,'rgba(255,250,220,0.92)');
      sun.addColorStop(.35,'rgba(255,216,138,0.36)');
      sun.addColorStop(1,'rgba(255,216,138,0)');
      skyCtx.fillStyle=sun;skyCtx.fillRect(300,10,152,140);
    }
    skyTexture.needsUpdate=true;
  }

  // Sistema GPU 3D de Clima Dinámico (nieve, lluvia de raudal, arena de desierto y confeti de estadio/carnaval)
  const WEATHER_COUNT=220;
  const weatherPos=new Float32Array(WEATHER_COUNT*3);
  const weatherSeed=new Float32Array(WEATHER_COUNT);
  for(let i=0;i<WEATHER_COUNT;i++){
    weatherPos[i*3]=(Math.random()-.5)*28;
    weatherPos[i*3+1]=Math.random()*14;
    weatherPos[i*3+2]=-Math.random()*72+6;
    weatherSeed[i]=.6+Math.random()*.8;
  }
  const weatherGeo=new T.BufferGeometry();
  weatherGeo.setAttribute('position',new T.BufferAttribute(weatherPos,3));
  const weatherSpriteCanvas=document.createElement('canvas');
  weatherSpriteCanvas.width=weatherSpriteCanvas.height=32;
  const wCtx=weatherSpriteCanvas.getContext('2d');
  const wGrad=wCtx.createRadialGradient(16,16,1,16,16,15);
  wGrad.addColorStop(0,'rgba(255,255,255,1)');
  wGrad.addColorStop(.55,'rgba(255,255,255,0.65)');
  wGrad.addColorStop(1,'rgba(255,255,255,0)');
  wCtx.fillStyle=wGrad;wCtx.fillRect(0,0,32,32);
  const weatherMat=new T.PointsMaterial({
    size:.30,
    map:new T.CanvasTexture(weatherSpriteCanvas),
    transparent:true,
    opacity:.78,
    depthWrite:false,
    blending:T.AdditiveBlending
  });
  const weatherPoints=new T.Points(weatherGeo,weatherMat);
  weatherPoints.frustumCulled=false;
  weatherPoints.visible=false;
  scene.add(weatherPoints);
  let weatherMode='';

  function configureWeather(district){
    const t=district.theme||'', d=district.disaster||'';
    if(t==='hielo'||t==='tren'){
      weatherMode='snow';weatherMat.color.setHex(0xe6f7ff);weatherMat.size=.34;weatherMat.opacity=.82;
    }else if(['raudal','catarata','oleaje'].includes(d)||t==='selva'){
      weatherMode='rain';weatherMat.color.setHex(0x8be9ff);weatherMat.size=.24;weatherMat.opacity=.68;
    }else if(t==='desierto'||d==='derrumbe'){
      weatherMode='dust';weatherMat.color.setHex(0xf6c98e);weatherMat.size=.36;weatherMat.opacity=.52;
    }else if(district.daylight||['playa','fútbol','plaza','casino'].includes(t)){
      weatherMode='confetti';weatherMat.color.setHex(0xffe07d);weatherMat.size=.28;weatherMat.opacity=.62;
    }else{
      weatherMode='';
    }
    weatherPoints.visible=hdQuality&&weatherMode!=='';
  }

  function updateWeather(dt,px,time){
    if(!weatherPoints.visible||dt<=0)return;
    const arr=weatherGeo.attributes.position.array;
    const vy=weatherMode==='rain'?-22:weatherMode==='snow'?-4.4:weatherMode==='confetti'?-3.1:-1.8;
    const vx=weatherMode==='dust'?9.5:weatherMode==='rain'?-1.8:0;
    const vz=weatherMode==='rain'?26:15;
    for(let i=0;i<WEATHER_COUNT;i++){
      const s=weatherSeed[i], idx=i*3;
      arr[idx]+=(vx*s+(weatherMode==='snow'||weatherMode==='confetti'?Math.sin(time*2.4+i)*1.3:0))*dt;
      arr[idx+1]+=vy*s*dt;
      arr[idx+2]+=vz*s*dt;
      if(arr[idx+1]<.1||arr[idx+2]>8||Math.abs(arr[idx]-px)>16){
        arr[idx]=px+(Math.random()-.5)*28;
        arr[idx+1]=weatherMode==='dust'?(.4+Math.random()*7):(7+Math.random()*8);
        arr[idx+2]=-68+Math.random()*58;
      }
    }
    weatherGeo.attributes.position.needsUpdate=true;
  }

  const segments=new T.Group();scene.add(segments);
  // ---- v3.2 Realismo: sombras reales, reflejos (IBL), bloom HDR y gradación de color ----
  const hdrOK=renderer.capabilities.isWebGL2&&(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float'));
  const pmrem=new T.PMREMGenerator(renderer);
  let envTarget=null, envTex=null, envDistrict=-1, baseAmbient=2.15, postEnabled=true, poolShadowed=false;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const shadowSize=window.innerWidth<700?1024:2048;
  key.shadow.mapSize.set(shadowSize,shadowSize);
  Object.assign(key.shadow.camera,{left:-11,right:11,top:13,bottom:-13,near:1,far:46});
  key.shadow.bias=-.0004;key.shadow.normalBias=.04;key.shadow.radius=3.2;
  scene.add(key.target);
  function prepareCaster(root){
    root.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial)o.castShadow=true;});
  }
  function buildEnvironment(district){
    const day=Boolean(district.daylight);
    const env=new T.Scene();
    const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
      uniforms:{top:{value:new T.Color(district.sky)},horizon:{value:new T.Color(district.fog)},
        ground:{value:new T.Color(day?0x6f8f55:0x2a1c3d)},sun:{value:new T.Color(day?0xfff1d0:0xffa66a)},boost:{value:day?1.55:1.15}},
      vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'uniform vec3 top,horizon,ground,sun;uniform float boost;varying vec3 d;void main(){float h=d.y;vec3 c=h>0.0?mix(horizon,top,pow(h,.55)):mix(horizon,ground,pow(-h,.4));float s=pow(max(dot(normalize(d),normalize(vec3(-.45,.55,.7))),0.0),48.0);c+=sun*s*4.0;gl_FragColor=vec4(c*boost,1.0);}'});
    const dome=new T.Mesh(new T.SphereGeometry(50,32,16),mat);
    env.add(dome);
    const rt=pmrem.fromScene(env,.02);
    dome.geometry.dispose();mat.dispose();
    if(envTarget)envTarget.dispose();
    envTarget=rt;
    return rt.texture;
  }
  function applyRealism(){
    key.castShadow=hdQuality;
    if(hdQuality){
      if(shownDistrict>=0&&envDistrict!==shownDistrict){envTex=buildEnvironment(DISTRICTS[shownDistrict]);envDistrict=shownDistrict;}
      scene.environment=envTex;
      ambient.intensity=baseAmbient*(envTex?(isNightDistrict?.62:.45):1);
      renderer.toneMappingExposure=isNightDistrict?1.28:.93;
    }else{
      renderer.toneMappingExposure=isNightDistrict?1.32:1.16;
      scene.environment=null;
      ambient.intensity=baseAmbient;
      key.position.set(-6,14,8);key.target.position.set(0,0,0);
    }
  }
  const post={rt:null,a:null,b:null,w:0,h:0};
  const quadScene=new T.Scene(), quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quadVS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
  const quadMat=(uniforms,frag)=>new T.ShaderMaterial({uniforms,vertexShader:quadVS,fragmentShader:frag,depthTest:false,depthWrite:false});
  const brightMat=quadMat({tex:{value:null},threshold:{value:1}},
    'uniform sampler2D tex;uniform float threshold;varying vec2 vUv;void main(){vec3 c=texture2D(tex,vUv).rgb;float l=max(max(c.r,c.g),c.b);float k=clamp((l-threshold)/.7,0.0,1.0);k=k*k*(3.0-2.0*k);gl_FragColor=vec4(c*k,1.0);}');
  const blurMat=quadMat({tex:{value:null},dir:{value:new T.Vector2(1,0)}},
    'uniform sampler2D tex;uniform vec2 dir;varying vec2 vUv;void main(){vec3 s=texture2D(tex,vUv).rgb*.227027;s+=(texture2D(tex,vUv+dir*1.3846).rgb+texture2D(tex,vUv-dir*1.3846).rgb)*.316216;s+=(texture2D(tex,vUv+dir*3.2308).rgb+texture2D(tex,vUv-dir*3.2308).rgb)*.070270;gl_FragColor=vec4(s,1.0);}');
  const compMat=quadMat({tScene:{value:null},tBloom:{value:null},strength:{value:.5}},
    'uniform sampler2D tScene,tBloom;uniform float strength;varying vec2 vUv;void main(){vec3 c=texture2D(tScene,vUv).rgb+texture2D(tBloom,vUv).rgb*strength;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);float v=smoothstep(.98,.34,distance(vUv,vec2(.5,.47)));c*=mix(.74,1.0,v);gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),compMat);
  quad.frustumCulled=false;quadScene.add(quad);
  const blurSize=new T.Vector2();
  function ensurePost(){
    const size=renderer.getDrawingBufferSize(new T.Vector2());
    if(post.rt&&post.w===size.x&&post.h===size.y)return;
    for(const t of [post.rt,post.a,post.b])t?.dispose();
    const type=hdrOK?T.HalfFloatType:T.UnsignedByteType;
    post.rt=new T.WebGLRenderTarget(size.x,size.y,{type,samples:size.x<900?2:4,depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    const bw=Math.max(2,size.x>>2), bh=Math.max(2,size.y>>2);
    const small=()=>new T.WebGLRenderTarget(bw,bh,{type,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    post.a=small();post.b=small();post.w=size.x;post.h=size.y;blurSize.set(bw,bh);
  }
  function pass(material,target){
    quad.material=material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene,quadCam);
  }
  function renderWithPost(sceneObj,cam){
    ensurePost();
    renderer.setRenderTarget(post.rt);
    renderer.render(sceneObj,cam);
    brightMat.uniforms.tex.value=post.rt.texture;
    brightMat.uniforms.threshold.value=isNightDistrict?.85:2.4;
    pass(brightMat,post.a);
    for(let i=0;i<2;i++){
      blurMat.uniforms.tex.value=post.a.texture;blurMat.uniforms.dir.value.set(1/blurSize.x,0);pass(blurMat,post.b);
      blurMat.uniforms.tex.value=post.b.texture;blurMat.uniforms.dir.value.set(0,1/blurSize.y);pass(blurMat,post.a);
    }
    compMat.uniforms.tScene.value=post.rt.texture;
    compMat.uniforms.tBloom.value=post.a.texture;
    compMat.uniforms.strength.value=isNightDistrict?.9:.3;
    pass(compMat,null);
  }
  const versions=[];
  let shownDistrict=-1;
  let isNightDistrict=true;
  function setupDistrict(index){
    if(shownDistrict===index)return;
    if(shownDistrict>=WORLD_OFFSET)delete versions[shownDistrict];
    shownDistrict=index;segments.clear();
    const district=DISTRICTS[index];
    scene.fog.color.setHex(district.fog);scene.background.setHex(district.sky);
    const day=district.daylight;
    isNightDistrict=!day;
    scene.fog.density=day?.0105:.0135;
    renderer.toneMappingExposure=day?1.16:1.32;
    ambient.color.setHex(day?0xd2edff:0xbdd5ff);
    ambient.groundColor.setHex(day?0x75a35b:0x5f2449);
    baseAmbient=day?1.94:2.15;ambient.intensity=baseAmbient;
    key.color.setHex(day?0xffecd0:0xffdcb3);
    key.intensity=day?2.62:2.65;
    fill.color.setHex(day?0xb4e9fa:0x9c73ff);
    fill.intensity=day?.66:2.2;
    paintSkyDome(district);
    configureWeather(district);
    if(regionalKit){
      if(!versions[index]){
        const {segments12,profile}=regionalKit.buildStageSegments(index,district,WORLD_OFFSET,TRACK_LANE,ROW_LENGTH);
        district._profile=profile;
        versions[index]=segments12.map(tpl=>[tpl,regionalKit.cloneBatched(tpl),regionalKit.cloneBatched(tpl)]);
      }
      for(const trio of versions[index]){
        for(const slot of trio){slot.visible=false;segments.add(slot);}
      }
    }else{
      if(!versions[index])versions[index]=[0,1,2].map(i=>street(i,index));
      for(let i=0;i<8;i++)segments.add(versions[index][i%3].clone());
    }
    segments.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
    applyRealism();
  }
  const beamMat=bendMaterial(new T.MeshBasicMaterial({color:0xfff3b8,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  const beamGeo=new T.ConeGeometry(.68,4.6,12,1,true);
  beamGeo.rotateX(Math.PI/2);
  const modelKit={T,ell,box,round,pipe,sign,batchGroup};
  // Capas de pantalla: viñeta y líneas de velocidad (solo en gráficos HD)
  const gfxHost=el.parentElement;
  let speedFx=null, speedFxValue=-1;
  if(gfxHost){
    const vignette=document.createElement('div');vignette.id='vignette';vignette.setAttribute('aria-hidden','true');
    speedFx=document.createElement('div');speedFx.id='speedfx';speedFx.setAttribute('aria-hidden','true');
    gfxHost.insertBefore(vignette,el.nextSibling);gfxHost.insertBefore(speedFx,vignette.nextSibling);
    gfxHost.classList.toggle('gfx-hd',hdQuality);
  }
  function addHeadlightBeams(parent,span=.54,y=.46,z=-1.35){
    const beams=new T.Group();
    for(const side of [-1,1]){
      const coneMesh=new T.Mesh(beamGeo,beamMat);
      coneMesh.position.set(side*span,y-.10,z-2.25);
      beams.add(coneMesh);
    }
    parent.add(beams);
    return beams;
  }
  function car(index,pilot,world=scene){
    const g=new T.Group(), driverKit=new T.Group();
    if(index===SIGNATURE_RIDE){
      const {wheels,seat,thrust}=buildSignatureKart(g,pilot,modelKit);
      g.add(driverKit);
      const head=buildPilot(driverKit,pilot,...seat,modelKit);
      const hover=SIGNATURE_KARTS[pilot].chassis===3;
      const beams=addHeadlightBeams(g,.52,.48,-1.28);
      return {g,wheels,head,hover,shadow:shadow(world,0,0,2.72,3.49),thrust,beams};
    }
    const shades=[0xff6d46,0x36cbad,0xe75472,0xa06bff,0x14b8a6,0x65a30d,0xea580c,0x475569];
    const trim=[0xffdc94,0x8fffe1,0x85e4ff,0xffdb82,0x99f6e4,0xd9f99d,0xfde047,0xcbd5e1];
    const chassis=shades[index]||shades[0], highlight=trim[index]||trim[0], wheels=[];
    let rotor=null, sawRotor=null;
    const heli=index===4, atv=index===5, chainsaw=index===6, tank=index===7;
    const big=index===2||tank, moto=index===1, hover=index===3||heli;
    if(heli){
      // Helicóptero Rasante 3D con patines, cola y rotor giratorio
      ell(g,0,.72,-.12,.84,.52,1.38,chassis,'metal');
      ell(g,0,.76,-.58,.66,.40,.72,0x7dd3fc,'metal');
      round(g,0,.74,1.22,.28,.26,1.52,.08,chassis,'metal');
      box(g,0,1.04,1.86,.10,.56,.38,highlight,'metal');
      for(const side of [-1,1]){
        pipe(g,side*.66,.20,-.10,.055,2.24,0x94a3b8,'z','metal');
        pipe(g,side*.56,.42,-.54,.045,.46,0x64748b,'y','metal');
        pipe(g,side*.56,.42,.42,.045,.46,0x64748b,'y','metal');
      }
      pipe(g,0,1.32,-.06,.08,.36,0x334155,'y','metal');
      rotor=new T.Group();rotor.position.set(0,1.50,-.06);g.add(rotor);
      box(rotor,0,0,0,3.25,.035,.20,0xe2e8f0,'metal');
      box(rotor,0,0,0,.20,.035,3.25,highlight,'metal');
    }else if(tank){
      // Tanque Blindado 3D con orugas laterales, torreta y cañón doble
      round(g,0,.56,0,1.72,.46,2.76,.12,chassis,'metal');
      for(const side of [-1,1]){
        round(g,side*.92,.36,0,.38,.52,2.82,.16,0x1e293b,'rubber');
        for(const z of [-.98,-.33,.33,.98]){
          const rw=new T.Group();rw.position.set(side*.94,.32,z);g.add(rw);
          pipe(rw,0,0,0,.24,.40,0x334155,'x','metal');
          pipe(rw,0,0,0,.13,.42,highlight,'x','metal');
          wheels.push(rw);
        }
      }
      round(g,0,.96,.08,1.22,.40,1.32,.12,0x64748b,'metal');
      for(const side of [-1,1]){
        pipe(g,side*.22,.98,-1.18,.085,1.46,0x334155,'z','metal');
        pipe(g,side*.22,.98,-1.90,.11,.14,highlight,'z','metal');
      }
    }else if(hover){
      ell(g,0,.49,0,1.03,.37,1.56,chassis,'metal');
      ell(g,0,.73,-.24,.63,.24,.71,0x465586,'metal');
      for(const x of [-.82,.82]){
        round(g,x,.47,.13,.26,.29,1.99,.12,0x333c66,'metal');
        box(g,x,.371,.19,.12,.066,1.69,highlight,'light');
        pipe(g,x,.24,.78,.16,.1,0x6dffe5,'y','light');
      }
    }else{
      const r=atv?.40:big?.44:moto?.34:chainsaw?.33:.28;
      const spanX=atv?.92:.83;
      const tireW=atv?.38:big?.35:.26;
      for(const z of [-.92,.94])for(const x of moto?[0]:[-spanX,spanX]){
        const tire=new T.Group();g.add(tire);tire.position.set(x,r,z);
        pipe(tire,0,0,0,r,tireW,0x222440,'x','rubber');
        for(const side of [-1,1]){
          pipe(tire,side*(tireW*.52),0,0,r*.66,.029,0x42476c,'x','metal');
          pipe(tire,side*(tireW*.57),0,0,r*.37,.055,highlight,'x','metal');
        }
        for(let i=0;i<8;i++){
          const angle=i*Math.PI/4;
          const b=box(tire,0,Math.cos(angle)*(r-.012),Math.sin(angle)*(r-.012),tireW*.96,.074,.14,0x34304e);
          b.rotation.x=angle;
        }
        wheels.push(tire);
      }
      round(g,0,atv?.64:big?.76:moto?.55:.46,0,atv?1.36:big?1.64:moto?.57:1.48,big?.56:.40,atv?2.28:big?2.79:moto?1.99:2.62,.16,chassis,'metal');
      round(g,0,big?.55:.39,1.20,big?1.66:moto?.49:1.56,.21,.29,.088,0x555775,'metal');
      if(atv){
        box(g,0,1.00,-.48,.96,.08,.10,0x1e293b,'metal');
        pipe(g,0,.84,-.48,.06,.34,0x475569,'y','metal');
        round(g,0,.58,-1.18,1.32,.20,.22,.06,highlight,'metal');
      }else if(chainsaw){
        // Motosierra-Móvil con espada dentada frontal animada
        round(g,0,.72,-.22,1.12,.26,1.10,.08,0x1e293b,'metal');
        sawRotor=new T.Group();sawRotor.position.set(0,.46,-1.68);g.add(sawRotor);
        round(sawRotor,0,0,0,.16,.28,1.18,.06,0xe2e8f0,'metal');
        for(let t=-4;t<=4;t++){
          box(sawRotor,0,.18,t*.12,.19,.09,.07,highlight,'light');
          box(sawRotor,0,-.18,t*.12,.19,.09,.07,highlight,'light');
        }
        for(const side of [-1,1])pipe(g,side*.66,.88,.72,.08,.62,0x334155,'y','metal');
      }else if(big){
        round(g,0,1.17,-.11,1.48,.63,1.34,.16,chassis,'metal');
        round(g,0,1.24,.572,1.29,.34,.065,.05,0x345284,'metal');
        for(const side of [-1,1])pipe(g,side*.79,1.0,.62,.082,.72,0x747aa1,'y','metal');
      }else if(moto){
        round(g,0,.81,.39,.63,.16,.55,.07,0x26364c);
        box(g,0,.93,-.56,.77,.10,.12,0x83b5bb,'metal');
      }else{
        round(g,0,.6,-.33,1.14,.18,1.02,.08,highlight,'metal');
        for(const side of [-1,1])box(g,side*.64,.62,.92,.057,.38,.065,0x3b3a56,'metal');
        round(g,0,.80,.98,1.76,.123,.32,.06,highlight,'metal');
      }
    }
    for(const side of [-1,1]){
      const x=side*(moto?.16:.56), y=heli?.68:big?.76:hover?.55:.48;
      round(g,x,y,hover?1.16:1.36,.23,.14,.062,.045,0xff6b9a,'light');
      round(g,x,y,hover?-1.22:-1.29,.25,.145,.055,.04,0xfff1b4,'light');
    }
    g.add(driverKit);
    const seatY=tank?1.42:index===2?1.49:atv?1.18:heli?1.14:moto?1.10:hover?1.02:.96;
    const seatZ=tank?.10:index===2?-.17:heli?-.18:.24;
    const head=buildPilot(driverKit,pilot,0,seatY,seatZ,modelKit);
    const badge=String(pilot+31);
    const badgeY=big?.78:moto?.50:hover?.53:.48;
    sign(g,badge,0,badgeY,hover?1.46:1.45,moto?.27:.44,.19,highlight,0x302547);
    if(!moto&&!chainsaw)sign(g,badge,0,big?.80:.48,hover?-1.55:-1.34,.45,.18,highlight,0x302547,Math.PI);
    const chassisShadow=shadow(world,0,0,2.72,3.49);
    const thrust=new T.Group();g.add(thrust);
    for(const side of [-1,1]){
      ell(thrust,side*.43,.35,1.34,.105,.102,.54,highlight,'light');
      ell(thrust,side*.43,.35,1.55,.071,.067,.38,0xffffff,'light');
    }
    const beams=addHeadlightBeams(g,moto?.16:.56,heli?.68:big?.74:.48,hover?-1.22:-1.30);
    return {g,wheels,head,hover,shadow:chassisShadow,thrust,rotor,sawRotor,beams};
  }

  function striped(parent,w,y,z){
    box(parent,0,y,z,w,.41,.25,0xf58155,'metal');
    for(let i=-3;i<=3;i++){
      const mesh=box(parent,i*.32,y,z+.132,.11,.33,.014,0xffe8bb,'light');
      mesh.rotation.z=-.39;
    }
  }
  function festivalObstacle(kind){
    const g=new T.Group(), coral=0xed8359, cream=0xffedc4, mint=0x359c91, dark=0x2c5762;
    shadow(g,0,.16,3.33,1.65);
    if(kind===0){
      for(const x of [-.96,.96]){
        round(g,x,.19,0,.43,.38,.65,.08,dark);
        round(g,x,.53,0,.26,.78,.28,.06,coral);
        ell(g,x,.93,.01,.11,.105,.11,0xfac543,'light');
      }
      round(g,0,.64,0,2.45,.29,.36,.10,coral);
      for(let j=-3;j<=3;j++){
        const strip=box(g,j*.30,.64,.179,.13,.215,.024,cream);
        strip.rotation.z=.48;
      }
      sign(g,'BACHE EN PAUSA',0,.31,.286,1.36,.315,cream,dark);
    }else if(kind===1){
      for(const x of [-1.29,1.29]){
        round(g,x,.98,0,.27,1.95,.35,.08,mint);
        round(g,x,.13,0,.39,.26,.64,.09,dark);
        box(g,x,.61,.186,.23,.19,.014,cream);
      }
      round(g,0,1.90,0,2.84,.41,.40,.13,0xf0b244);
      sign(g,'↓  AGACHATE  ↓',0,1.90,.212,2.42,.36,0xfff0d4,dark);
      for(const x of [-1.14,1.14])box(g,x,1.68,.21,.22,.08,.05,mint,'light');
    }else{
      round(g,0,1.07,-.40,2.40,2.12,1.71,.16,mint);
      round(g,0,.28,-.41,2.60,.54,1.87,.14,dark);
      round(g,0,2.18,-.40,2.70,.42,1.93,.16,coral);
      round(g,0,1.24,.46,1.54,.66,.096,.11,cream);
      sign(g,'FILA ÚNICA',0,1.26,.515,1.47,.38,cream,dark);
      for(const x of [-1.09,1.09])box(g,x,1.39,.491,.095,.88,.04,cream);
      round(g,0,2.48,-.07,1.07,.26,.42,.11,0xfbc658);
      round(g,0,2.71,-.07,.64,.30,.42,.11,coral);
    }
    return batchGroup(g);
  }

  function obstacle(type,kind){
    const g=new T.Group(), b=DISTRICTS[type];
    if(b.index!==undefined)return livingObstacle(b,kind,{T,ell,box,round,pipe,sign})||worldObstacle(b,kind);
    if(b.daylight)return festivalObstacle(kind);
    if(kind===0){
      round(g,0,.26,0,2.60,.39,.73,.10,0x3c324d);
      for(const x of [-1.04,1.04]){
        round(g,x,.52,0,.22,.84,.23,.065,0xa66355);
        ell(g,x,.95,.06,.135,.119,.11,0xffb749,'light');
      }
      striped(g,2.50,.62,.095);
      sign(g,['MUELLE EN OBRA','PUESTO CERRADO','PEAJE SORPRESA','BACHE CON WIFI'][type],0,.32,.38,1.32,.33,0xffdfae,0x3a2946);
    }else if(kind===1){
      for(const x of [-1.27,1.27]){
        round(g,x,1.23,0,.23,2.42,.27,.055,0x6a4a7b,'metal');
        box(g,x,.19,0,.45,.18,.52,0x3e3256);
      }
      round(g,0,1.87,0,2.76,.30,.38,.09,0x2c3158,'metal');
      for(const x of [-.8,0,.8])box(g,x,1.70,.13,.26,.062,.06,b.edge,'light');
      sign(g,'AGACHATE',0,1.88,.206,1.34,.33,0xffe4a9,0x322547);
    }else{
      round(g,0,1.34,-2.18,2.86,2.67,5.24,.19,b.cargo,'metal');
      for(let z=-4.45;z<.4;z+=.48)for(const x of [-1.43,1.43]){
        box(g,x,1.4,z,.075,2.32,.071,0x7482a6,'metal');
      }
      for(const x of [-1.26,1.26]){
        box(g,x,1.32,.49,.15,2.61,.105,0x736487,'metal');
        box(g,x*.81,.43,.48,.19,.12,.066,0xff5975,'light');
      }
      box(g,0,.21,.50,2.62,.19,.19,0x282645);
      box(g,0,2.58,.50,2.70,.17,.19,0x787a9a);
      box(g,0,1.42,.511,.046,2.22,.045,0x332541);
      sign(g,'CARGA',0,1.26,.531,1.72,.42,b.edge,0x2a2249);
      box(g,0,1.70,.552,1.88,.058,.034,b.edge,'light');
    }
    return batchGroup(g);
  }
  const coins=new T.Group();scene.add(coins);
  const tokenMat=paint(0xffbd39,'metal'), coreMat=paint(0xffff94,'light');
  const tokenGeo=new T.CylinderGeometry(.31,.31,.105,16);
  tokenGeo.rotateX(Math.PI/2);
  const emblem=new T.BoxGeometry(.19,.19,.019);emblem.rotateZ(Math.PI*.25);
  const tokenPool=new T.InstancedMesh(tokenGeo,tokenMat,128);
  const tokenCore=new T.InstancedMesh(emblem,coreMat,128);
  tokenPool.frustumCulled=false;tokenCore.frustumCulled=false;coins.add(tokenPool,tokenCore);
  const mover=new T.Object3D();
  function obstacleAlt(type,kind){
    const b=DISTRICTS[type];
    if(b.index!==undefined)return livingObstacle(b,kind,{T,ell,box,round,pipe,sign},true)||obstacle(type,kind);
    return obstacle(type,kind);
  }
  const sceneryObstacles=new T.Group();scene.add(sceneryObstacles);
  const liveRoadside=new T.Group();scene.add(liveRoadside);
  const variantCache=[];
  const pool=[];
  const SKIN_TONES=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0xffdbac];
  function setupTraffic(index){
    sceneryObstacles.clear();liveRoadside.clear();pool.length=0;poolShadowed=false;
    if(!variantCache[index]){
      variantCache[index]=[
        obstacle(index,0),obstacle(index,1),obstacle(index,2),
        roadBike({T,ell,box,round,pipe,sign}),
        obstacleAlt(index,0),obstacleAlt(index,2)
      ];
    }
    for(let i=0;i<30;i++){
      const kinds=variantCache[index].map(item=>item.clone());
      const wrapper=new T.Group();
      for(const child of kinds)wrapper.add(child);
      sceneryObstacles.add(wrapper);pool.push({wrapper,kinds});
    }
    const b=DISTRICTS[index], prof=b._profile||b.cityProfile;
    const fanPair=prof?.fan||[b.edge||0x38bdf8,0xfef08a];
    const faunaTags=[b.sideAnimal,prof?.sideAnimal,b.lowActor,b.altTallActor,b.tallActor]
      .filter(t=>t&&!['barrels','tacos','terere','slotchips','matryoshka','cannonchest','flowerbasket','hydrant'].includes(t));
    if(!faunaTags.length)faunaTags.push('capybara');
    const actorKit={T,ell,box,round,pipe,sign};
    for(let k=0;k<16;k++){
      let actor=null;
      if(k%2===0&&typeof buildRoadsideSpectator==='function'){
        const swap=(k>>1)%2===1;
        actor=buildRoadsideSpectator([swap?fanPair[1]:fanPair[0],swap?fanPair[0]:fanPair[1],SKIN_TONES[(k+index)%SKIN_TONES.length]],actorKit);
      }else if(typeof buildActorByTag==='function'){
        actor=buildActorByTag(faunaTags[(k>>1)%faunaTags.length],b,actorKit);
      }
      if(!actor)actor=new T.Group();
      liveRoadside.add(actor);
    }
    if(hdQuality)prepareCaster(liveRoadside);
  }

  const finishGate=new T.Group();scene.add(finishGate);
  for(const x of [-5.3,5.3]){
    round(finishGate,x,2.3,0,.27,4.58,.50,.10,0x8165ad,'metal');
    box(finishGate,x,2.2,.258,.16,3.9,.032,0x99ffdc,'light');
  }
  round(finishGate,0,4.41,0,11,.68,.66,.16,0x4c3b77);
  for(let i=0;i<16;i++)for(let j=0;j<2;j++)box(finishGate,(i-7.5)*.347,4.47+j*.20,.338,.333,.19,.024,(i+j)%2===0?0xffefbd:0x312449,'light');
  sign(finishGate,'META',0,4.03,.369,2.02,.47,0xfff2b2,0x322250);
  const festivalFinish=new T.Group();scene.add(festivalFinish);
  festivalBanner(festivalFinish,0,'META / VUELTO EN CHISTES');
  const festivalMarkings=new T.Group();
  for(let i=0;i<15;i++)for(let j=0;j<2;j++){
    box(festivalMarkings,(i-7)*.39,.005,j*.36-.175,.39,.018,.36,(i+j)%2?0x374e57:0xf6ebc2);
  }
  festivalFinish.add(batchGroup(festivalMarkings));
  const pads=new T.Group();scene.add(pads);
  let template;
  if(regionalKit){
    template=regionalKit.buildWiiBoostPad();
  }else{
    const padMesh=new T.Group();
    round(padMesh,0,.031,0,2.19,.06,1.82,.025,0x18686a,'metal');
    for(const x of [-.98,.98])box(padMesh,x,.068,0,.07,.035,1.65,0x87ffee,'light');
    for(const z of [-.51,.0,.51]){
      for(const side of [-1,1]){
        const arrow=box(padMesh,side*.33,.075,z,.78,.035,.116,0x87ffee,'light');
        arrow.rotation.y=side*.51;
      }
    }
    template=batchGroup(padMesh);
  }
  for(let i=0;i<8;i++)pads.add(template.clone());
  const visibleAid=new T.Group();scene.add(visibleAid);
  const aidColors={montaña:0x79c9e8,fútbol:0xeab679,playa:0xe39669,petróleo:0xe9c683,selva:0xf2cf62,plaza:0xeaa444,parís:0xf4bf7a};
  let aidTheme='';
  function paintAid(terrain,items,cruise,time){
    if(aidTheme!==terrain){
      aidTheme=terrain;visibleAid.clear();
      for(let i=0;i<4;i++){
        const model=new T.Group();visibleAid.add(model);
        const tint=aidColors[terrain]||0x73e5bd;
        if(terrain==='montaña'){
          round(model,0,0,0,.84,.91,.41,.075,0xc4eaf0,'metal');
          pipe(model,0,.04,.27,.18,.59,tint);
          sign(model,'O₂',0,.27,.52,.48,.24,0xf6ffff,0x264d65);
        }else{
          ell(model,0,0,0,.46,.24,.28,tint);
          ell(model,-.29,.067,.01,.17,.14,.20,tint);
          ell(model,.29,.067,.01,.17,.14,.20,tint);
          sign(model,'+1',0,-.13,.34,.41,.23,0xffffd9,0x3d4d59);
        }
      }
    }
    let n=0;
    for(const item of items){
      const z=cruise-item.x*WORLD_SCALE;
      if(!item.aid||item.taken||z>4||z<-133||n===visibleAid.children.length)continue;
      const model=visibleAid.children[n++];
      model.visible=true;model.position.set(item.lane*TRACK_LANE,.70+Math.sin(time*4)*.09,z);
    }
    for(;n<visibleAid.children.length;n++)visibleAid.children[n].visible=false;
  }
  const roadPits=new T.Group();scene.add(roadPits);
  const pitPool=[];
  for(const severity of [1,2,3]){
    for(let index=0;index<4;index++){
      const pit=new T.Group();roadPits.add(pit);
      const r=.81+severity*.25, depth=.78+severity*.49;
      const outline=new T.Shape(), lake=new T.Shape();
      for(let point=0;point<=16;point++){
        const a=point*Math.PI/8;
        const edge=(.83+.14*Math.cos(a*3+.5)+.08*Math.sin(a*7));
        const x=Math.cos(a)*r*edge, z=Math.sin(a)*depth*edge;
        if(point===0){outline.moveTo(x,z);lake.moveTo(x*.81,z*.83);}
        else{outline.lineTo(x,z);lake.lineTo(x*.81,z*.83);}
      }
      const rim=mesh(pit,new T.ShapeGeometry(outline),paint(0x423848),0,.035,0);
      rim.rotation.x=-Math.PI/2;
      const water=mesh(pit,new T.ShapeGeometry(lake),paint(0x110d1e,'metal'),0,.046,0);
      water.rotation.x=-Math.PI/2;
      const tint=severity===3?0xff8b54:0xffcb61;
      for(let j=0;j<4;j++){
        const sheen=ell(pit,Math.sin(j*2.6)*.35,.055,(j-1.5)*.20,.16+modulated(j)*severity*.13,.008,.032+j*.006,0x564f63,'metal');
        sheen.rotation.y=j*.15;
      }
      if(severity>1){
        for(const side of [-1,1]){
          const x=side*(r*.87+.13);
          pipe(pit,x,.22,depth*.58,.07,.40,0xd98d43);
          ell(pit,x,.43,depth*.58,.093,.071,.085,tint,'light');
        }
        if(severity===3){
          sign(pit,'POZO',0,.81,-depth*.78,1.01,.32,0xffedbd,0x712b27);
        }
      }
      pitPool.push({severity,pit,rim,water});
    }
  }
  function modulated(n){return .45+.43*Math.sin(n*3);}
  const surfaceTints={
    raudal:[0x5a7e8a,0x2793ad],
    catarata:[0x6ac7d9,0x2ba9cf],
    oleaje:[0x487a98,0x1d7ea6],
    grieta:[0x96d5ee,0x1b3a66],
    derrumbe:[0x7a6558,0x2e2321],
    petroleo:[0x583934,0x100e0e],
    hielo:[0x7589a3,0x1b253d],
    desierto:[0x996a46,0x372528],
    petróleo:[0x583934,0x100e0e],
    montaña:[0x5d5367,0x262235],
    playa:[0xa18766,0x29323a],
    barco:[0x454965,0x16272d],
    tren:[0x4c485c,0x151221]
  };
  let pitTheme='';
  function paintPits(route,cruise,theme,disaster,time){
    const key=disaster||theme;
    if(key!==pitTheme){
      pitTheme=key;
      const [rim,water]=surfaceTints[disaster]||surfaceTints[theme]||[0x443541,0x110e1b];
      for(const {rim:edge,water:lake} of pitPool){edge.material=paint(rim);lake.material=paint(water,'metal');}
    }
    const flow=['raudal','catarata','oleaje'].includes(disaster);
    for(const entry of pitPool)entry.pit.visible=false;
    for(const p of route){
      const z=cruise-p.x*WORLD_SCALE;
      if(!p.pit||z>8||z<-106)continue;
      const entry=pitPool.find(candidate=>candidate.severity===p.pit&&!candidate.pit.visible);
      if(!entry)continue;
      entry.pit.visible=true;
      const driftX=flow&&p.pit===3?Math.sin(time*7+p.x)*.16:0;
      entry.pit.position.set(p.lane*TRACK_LANE+driftX,flow&&p.pit===3?.04+Math.sin(time*11)*.02:0,z);
    }
  }

  const streetService=new T.Group();scene.add(streetService);
  for(let index=0;index<2;index++){
    const marker=new T.Group();streetService.add(marker);
    for(const side of [-1,1]){
      round(marker,side*1.46,1.31,0,.14,2.61,.16,.042,0x547998,'metal');
      ell(marker,side*1.45,2.46,.09,.10,.07,.085,0xffd86e,'light');
    }
    sign(marker,'TALLER · T',0,2.39,.17,2.75,.57,0xffe0a6,0x304061);
    round(marker,0,.054,.08,1.98,.11,2.40,.09,0x444271);
    for(let j=-1;j<=1;j++)round(marker,j*.48,.117,0,.14,.025,1.48,.009,0xffb85e,'light');
  }
  function paintServices(stops,cruise){
    let count=0;
    for(const stop of stops){
      const z=cruise-stop.x*WORLD_SCALE;
      if(stop.used||z>12||z<-94||count===streetService.children.length)continue;
      const marker=streetService.children[count++];marker.visible=true;marker.position.set(stop.lane*TRACK_LANE,0,z);
    }
    for(;count<streetService.children.length;count++)streetService.children[count].visible=false;
  }

  const cpuCars=new T.Group();scene.add(cpuCars);
  for(const [i,color] of RIVAL_COLORS.entries()){
    const body=new T.Group();cpuCars.add(body);
    const dark=0x2b2440, accent=[0xffd3cc,0xffebb1,0xbaefea][i];
    round(body,0,.49,-.04,1.46,.39,2.37,.16,color,'metal');
    ell(body,0,.59,-.60,.62,.28,.76,color,'metal');
    round(body,0,.57,.84,1.39,.22,.46,.07,dark);
    for(const side of [-1,1]){
      for(const z of [-.71,.83]){
        pipe(body,side*.75,.33,z,.31,.27,dark,'x','rubber');
        pipe(body,side*.90,.33,z,.18,.052,accent,'x','metal');
      }
      round(body,side*.54,.62,1.088,.22,.10,.075,.027,0xff6772,'light');
      box(body,side*.49,.88,.87,.087,.28,.10,dark);
    }
    round(body,0,1.018,.86,1.36,.10,.30,.029,color,'metal');
    ell(body,0,.96,-.14,.26,.25,.22,dark);
    ell(body,0,1.17,-.14,.295,.256,.244,accent,'metal');
    sign(body,RIVAL_NAMES[i].toUpperCase(),0,.61,1.102,.81,.216,0xffedd3,0x35273c);
  }
  function paintRivals(g,cruise,time){
    for(const [i,body] of cpuCars.children.entries()){
      const rival=g?.rivals?.[i];
      const z=rival?cruise-rival.x*WORLD_SCALE+2.5:999;
      body.visible=Boolean(rival)&&z>-122&&z<12;
      if(!body.visible)continue;
      const sway=(rival.lane-rival.side);
      body.position.set(rival.side*TRACK_LANE,.018+Math.sin(time*17+i)*.012,z);
      body.rotation.set(0,-sway*.28,sway*.10);
    }
  }
  const flyingBars=new T.Group();scene.add(flyingBars);
  for(let i=0;i<4;i++){
    const gold=new T.Group();flyingBars.add(gold);
    round(gold,0,0,0,.36,.15,.58,.035,0xffc556,'metal');
    round(gold,0,.061,0,.24,.036,.42,.016,0xffe9a1,'light');
  }
  function paintGold(g,side,y){
    for(const [i,bar] of flyingBars.children.entries()){
      const elapsed=g?.goldFlight?g.clock-g.goldFlight.at-i*.10:999;
      const t=elapsed/.68;
      bar.visible=t>=0&&t<1;
      if(!bar.visible)continue;
      const pocket=(side*TRACK_LANE)+(i%2===0?-.34:.34);
      bar.position.set(T.MathUtils.lerp(g.goldFlight.lane*TRACK_LANE,pocket,t)+(i-1.5)*Math.sin(t*Math.PI)*.35,
        .62*(1-t)+(y+1.06)*t+Math.sin(t*Math.PI)*(1.48+i*.15),T.MathUtils.lerp(-1.65,.02,t));
      bar.rotation.set(t*8+i,t*12+i,t*4);
      bar.scale.setScalar(1-.46*t*t*t);
    }
  }

  const supplyMeshes=new T.Group();scene.add(supplyMeshes);
  const boxStyles={
    fuel:{tag:'NAFTA',tint:0x52cfaf}, heart:{tag:'+ VIDA',tint:0xf27892},
    gold:{tag:'ORO',tint:0xffcb65}, cash:{tag:'MONEDA',tint:0xa1f9b6}, weapon:{tag:'MEJORA',tint:0xa6a0ff}
  };
  for(const [id,{tag,tint}] of Object.entries(boxStyles)){
    for(let i=0;i<4;i++){
      if(regionalKit&&id!=='cash'){
        supplyMeshes.add(regionalKit.buildWiiItemBox(id,tag,tint));
        continue;
      }
      const supply=new T.Group();supply.userData.item=id;
      if(id==='gold'){
        round(supply,0,-.13,0,1.09,.51,.76,.085,0x97502e,'metal');
        round(supply,0,.18,0,1.07,.38,.76,.142,0xca7733,'metal');
        for(const x of [-.39,.39])round(supply,x,.03,0,.12,.69,.82,.047,tint,'metal');
        round(supply,0,.025,.41,.22,.23,.075,.037,tint,'light');
        ell(supply,0,.029,.455,.033,.037,.012,0x5d3827);
      }else if(id==='cash'){
        for(const x of [-.22,.22]){
          pipe(supply,x,0,0,.31,.104,tint,'z','metal');
          pipe(supply,x,0,.06,.23,.047,0x4e9f79,'z','metal');
        }
        sign(supply,'$',0,0,.095,.31,.32,0xefffee,0x326b68);
      }else{
        round(supply,0,0,0,.82,.72,.76,.105,tint,'metal');
        for(const x of [-.27,.27])box(supply,x,0,.397,.062,.62,.026,0xffdbb4);
        sign(supply,tag,0,0,.421,.58,.21,0xffffdc,0x3b3152);
      }
      supplyMeshes.add(supply);
    }
  }
  function paintSupplies(pickups,cruise,time){
    const used=new Set();
    for(const item of pickups){
      const z=cruise-item.x*WORLD_SCALE;
      if(!item.loot||item.taken||z>4||z<-100)continue;
      const model=supplyMeshes.children.find(m=>m.userData.item===item.loot&&!used.has(m));
      if(!model)continue;
      used.add(model);
      model.position.set(item.lane*TRACK_LANE,.76+Math.sin(time*4+z*.1)*.13,z);
      const cubeNode=model.getObjectByName('wii-cube'), ringNode=model.getObjectByName('wii-ring');
      if(cubeNode){
        cubeNode.rotation.set(time*1.9+z*.08,time*2.6+z*.1,time*1.3);
        if(ringNode)ringNode.rotation.set(Math.PI*.25+time*2.2,-time*2.8,0);
      }else{
        model.rotation.y=Math.sin(time*2+z*.12)*.37;
      }
    }
    for(const child of supplyMeshes.children)child.visible=used.has(child);
  }

  const fumes=new T.Group();scene.add(fumes);
  const puffCanvas=document.createElement('canvas');puffCanvas.width=puffCanvas.height=64;
  const puffContext=puffCanvas.getContext('2d');
  const gradient=puffContext.createRadialGradient(32,32,2,32,32,32);
  gradient.addColorStop(0,'rgba(255,255,255,.92)');
  gradient.addColorStop(.40,'rgba(255,255,255,.67)');
  gradient.addColorStop(1,'rgba(255,255,255,0)');
  puffContext.fillStyle=gradient;puffContext.fillRect(0,0,64,64);
  const puffMap=new T.CanvasTexture(puffCanvas);
  for(let i=0;i<46;i++){
    const material=new T.SpriteMaterial({map:puffMap,color:0xdbd6d7,transparent:true,opacity:0,depthWrite:false});
    const sprite=new T.Sprite(material);sprite.visible=false;fumes.add(sprite);
  }
  let smokeTick=0;
  function paintExhaust(g,cruise,dt,x){
    if(!g){
      smokeTick=0;
      for(const puff of fumes.children){puff.userData.t=0;puff.visible=false;}
      return;
    }
    const skid=g.skid>0&&g.grounded, sliding=g.driftWindow>0;
    const dirty=Math.min(1,g.poorFuel*.86+g.wear*.91+(g.oilLeak?.28:0));
    if(mode==='play')smokeTick-=dt;
    else dt=0;
    if(smokeTick<=0&&mode==='play'){
      const puff=fumes.children.find(child=>!(child.userData.t>0));
      if(puff){
        const span=skid?(sliding?.69:.38):.40+dirty*.59;
        const angle=Math.random()-.5;
        Object.assign(puff.userData,{t:span,span,
          x:x+angle*(skid?.96:.15), y:skid?.12:.44+(GROUND-g.y)*.023,
          z:cruise-1.45, vx:angle*.65, dark:skid?0:dirty, skid});
      }
      smokeTick=skid?(sliding?.024:.046):Math.max(.036,.145-dirty*.098);
    }
    for(const puff of fumes.children){
      const d=puff.userData;
      if(!(d.t>0)){puff.visible=false;continue;}
      d.t-=dt;puff.visible=d.t>0;d.x+=d.vx*dt;d.y+=dt*(d.skid?.40:.81);
      const life=Math.max(0,d.t/d.span), size=(d.skid?.42:.34)+(1-life)*(.61+d.dark*.84);
      puff.position.set(d.x,d.y,cruise-d.z);puff.scale.set(size,size,1);
      puff.material.color.setHex(d.dark>.53?0x3c3440:d.dark>.19?0x8a818a:0xeee1df);
      puff.material.opacity=life*(d.skid?.47:.20+d.dark*.46);
    }
  }

  const skidPaint=new T.InstancedMesh(new T.PlaneGeometry(.18,.83),
    bendMaterial(new T.MeshBasicMaterial({color:0x262235,transparent:true,opacity:.51,depthWrite:false})),64);
  skidPaint.frustumCulled=false;skidPaint.count=0;scene.add(skidPaint);
  const skidStamps=Array.from({length:64},()=>({x:0,z:0,angle:0,live:false}));
  const skidTransform=new T.Object3D();
  let skidStampIndex=0,nextStamp=0;
  function paintSkidMarks(g,cruise,px,clear){
    if(clear){
      for(const mark of skidStamps)mark.live=false;
      nextStamp=0;
    }
    if(g?.driftWindow>0&&g.grounded&&cruise>=nextStamp){
      for(const side of [-1,1]){
        const mark=skidStamps[skidStampIndex++%skidStamps.length];
        Object.assign(mark,{x:px+side*.62,z:cruise-1.14,angle:g.driftDirection*.27,live:true});
      }
      nextStamp=cruise+.53;
    }
    let count=0;
    for(const mark of skidStamps){
      const z=cruise-mark.z;
      if(!mark.live||z<0||z>24)continue;
      skidTransform.position.set(mark.x,.019,z);
      skidTransform.rotation.set(-Math.PI/2,0,mark.angle);
      skidTransform.scale.set(1,1-Math.max(0,z-17)*.12,1);
      skidTransform.updateMatrix();
      skidPaint.setMatrixAt(count++,skidTransform.matrix);
    }
    skidPaint.count=count;skidPaint.instanceMatrix.needsUpdate=true;
  }

  const visibleShots=new T.Group();scene.add(visibleShots);
  let shotPilot=-1;
  function paintShots(pilot,shots,cruise,time){
    if(shotPilot!==pilot){
      visibleShots.clear();shotPilot=pilot;
      const [name,stamp,tint]=PILOT_SHOTS[pilot];
      for(let i=0;i<7;i++){
        const model=new T.Group();visibleShots.add(model);
        const ink=0x302949;
        const ball=(color,r=.27)=>{
          ell(model,0,0,0,r,r,r,color,'metal');
          for(const [j,panel] of [0,1,2,3,4].entries()){
            const a=j*Math.PI*.4;
            const shape=pipe(model,Math.cos(a)*r*.65,Math.sin(a)*r*.65,r*.72,r*.26,.045,panel%2?ink:0xfff0c7,'z','metal');
            shape.rotation.set(-Math.sin(a)*.59,Math.cos(a)*.59,a);
          }
        };
        if(pilot===1||pilot===2){
          const cup=pilot===1?0xffd261:0xffa75e;
          pipe(model,0,.10,0,.25,.25,cup);
          ell(model,0,.245,0,.288,.17,.252,cup,'metal');
          for(const side of [-1,1]){
            const handle=mesh(model,new T.TorusGeometry(.116,.030,8,19),paint(cup,'metal'),side*.244,.203,.016);
            handle.scale.x=.76;
          }
          pipe(model,0,-.118,0,.095,.30,cup);
          pipe(model,0,-.277,0,.23,.083,pilot===1?0x335778:0x8b2855);
          if(pilot===2)pipe(model,0,.39,0,.123,.088,0xf3d29a);
        }else if(pilot===20||pilot===22){
          ball(pilot===20?0xffb943:0x8ff2cc,.30);
          if(pilot===22){
            for(const [i,color] of [0xff7cb6,0xffcf60,0x6ef0d5].entries()){
              const ring=mesh(model,new T.TorusGeometry(.36+i*.035,.016,7,28,Math.PI*1.42),paint(color,'light'),0,0,-.04-i*.04);
              ring.rotation.set(.6+i*.31,.7,-.5+i);
            }
          }
        }else if(pilot===21){
          round(model,.06,-.04,0,.71,.29,.40,.13,0x2a415b,'metal');
          round(model,-.15,.13,0,.29,.35,.38,.089,tint);
          for(let j=0;j<4;j++)pipe(model,.28-j*.16,-.205,.12,.052,.10,0xffd088);
          for(let j=0;j<3;j++)box(model,.27-j*.104,.09,.205,.055,.043,.018,0xf1f7ff);
        }else if(pilot===3){
          round(model,-.13,0,0,.39,.29,.30,.06,tint);
          round(model,.27,0,0,.56,.12,.16,.04,0x9c9dad,'metal');
          for(let j=0;j<6;j++)box(model,.05+j*.073,.085,0,.044,.068,.10,0x444759);
        }else if(pilot===6||pilot===13){
          round(model,0,0,.04,.44,.57,.13,.03,pilot===6?tint:0xfff3d8);
          box(model,0,.09,.12,.37,.23,.018,pilot===6?0xffeeee:tint);
          if(pilot===13)ell(model,.075,.125,.136,.066,.050,.015,0xffce71);
        }else if(pilot===17||pilot===16||pilot===7){
          if(pilot===17){
            ell(model,0,0,0,.31,.31,.31,tint,'light');
            ell(model,0,0,.27,.19,.16,.26,0xffc661,'light');
          }else{
            const cube=round(model,0,0,0,.49,.50,.49,.094,pilot===7?0x88f0c7:0x92d9ff,'metal');
            cube.rotation.z=.43;cube.rotation.x=.18;
            ell(model,-.07,.09,.247,.120,.069,.017,0xd1f6fd,'light');
          }
        }else if(pilot===0||pilot===9){
          const drum=pilot===9;
          pipe(model,0,0,0,.285,drum?.46:.30,drum?ink:tint,'z','metal');
          for(const z of [-.24,.24])pipe(model,0,0,z,.294,.082,drum?0xf7c57e:0xe2a259,'z','metal');
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4;
            const band=box(model,.279*Math.cos(a),.279*Math.sin(a),0,.041,.041,.49,tint);
            band.rotation.z=a;
          }
        }else if(pilot===4){
          pipe(model,0,-.15,0,.245,.16,tint);
          ell(model,0,.04,0,.12,.21,.13,0x6a405b,'metal');
          for(let j=-1;j<=1;j++)ell(model,j*.11,-.19,.204,.046,.041,.018,0xffd8ab);
        }else if(pilot===5){
          ell(model,0,-.072,0,.24,.24,.13,tint,'metal');
          for(let j=0;j<4;j++)round(model,(j-1.5)*.116,.183+(j%2)*.041,0,.092,.32,.16,.040,tint);
          const thumb=round(model,-.242,-.09,0,.14,.31,.17,.05,tint);
          thumb.rotation.z=.64;
        }else if(pilot===8){
          round(model,0,-.03,0,.51,.53,.17,.072,ink,'metal');
          round(model,0,0,.097,.42,.37,.039,.039,tint,'light');
          for(const y of [.29,.38])box(model,-.14,y,0,.055,.16,.063,0xa9fff3);
        }else if(pilot===10||pilot===14){
          for(let strand=0;strand<3;strand++){
            const points=Array.from({length:9},(_,k)=>new T.Vector3((k/8-.5)*.74,.13*Math.sin(k*.75+strand*2.1),.13*Math.cos(k*.75+strand*2.1)));
            mesh(model,new T.TubeGeometry(new T.CatmullRomCurve3(points),13,.061,6,false),paint([tint,0xc57a58,0x6ea4d7][strand]),0,0,0);
          }
        }else if(pilot===11||pilot===12){
          const detail=pilot===11?new T.ConeGeometry(.32,.59,3):new T.CylinderGeometry(.29,.29,.27,6);
          const piece=mesh(model,detail,paint(tint,'metal'),0,0,0);piece.rotation.x=Math.PI*.5;piece.rotation.z=.29;
          if(pilot===12)pipe(model,0,0,.147,.119,.071,ink,'z');
        }else if(pilot===15){
          const cone=mesh(model,new T.CylinderGeometry(.29,.085,.48,16),paint(tint,'metal'),0,0,0);
          cone.rotation.x=Math.PI/2;
          pipe(model,0,0,.24,.287,.059,0x4d414e,'z','metal');
          round(model,0,-.22,-.07,.112,.22,.14,.034,tint);
        }else if(pilot===18){
          ell(model,-.055,-.11,0,.31,.19,.22,tint,'metal');
          ell(model,.14,.109,0,.18,.18,.17,tint,'metal');
          ell(model,.30,.083,0,.135,.066,.094,0xff8d48);
          ell(model,.202,.158,.147,.029,.032,.021,ink);
        }else if(pilot===19){
          ell(model,0,0,-.04,.34,.225,.24,tint,'metal');
          for(const a of [0,Math.PI*.6,Math.PI*1.4]){
            const tile=mesh(model,new T.CylinderGeometry(.103,.105,.037,6),paint(0x569079),.16*Math.cos(a),.115*Math.sin(a),.172);
            tile.rotation.x=Math.PI/2;
          }
        }else if(pilot===23){
          // Guantazo Volador del arquero
          ell(model,0,-.07,0,.25,.23,.14,tint,'metal');
          for(let j=0;j<4;j++)round(model,(j-1.5)*.115,.185+(j%2)*.035,0,.095,.31,.15,.04,tint);
          const thumb=round(model,-.24,-.07,0,.13,.29,.15,.045,0xf7f9ff);thumb.rotation.z=.65;
          round(model,0,-.28,0,.29,.12,.16,.03,0x252d44);
        }else if(pilot===24){
          // Alerón Exprés F1
          round(model,0,0,0,.78,.09,.30,.03,tint,'metal');
          for(const side of [-1,1])box(model,side*.39,.05,0,.05,.24,.34,0xfff3d8);
          box(model,0,.06,.05,.46,.04,.16,0x243154);
        }else if(pilot===25){
          // Corazón Bacheta neón
          ell(model,-.14,.08,0,.19,.19,.14,tint,'light');
          ell(model,.14,.08,0,.19,.19,.14,tint,'light');
          const tip=mesh(model,new T.ConeGeometry(.24,.36,4),paint(tint,'light'),0,-.13,0);
          tip.rotation.z=Math.PI;tip.rotation.y=Math.PI*.25;
          const halo=mesh(model,new T.TorusGeometry(.36,.024,8,24),paint(0xffdf85,'light'),0,0,0);
          halo.rotation.x=.3;
        }else if(pilot===26){
          // Tuba Tumbada dorada
          const bell=mesh(model,new T.CylinderGeometry(.32,.11,.46,16),paint(tint,'metal'),0,.05,0);
          bell.rotation.x=Math.PI*.42;
          const loop=mesh(model,new T.TorusGeometry(.19,.055,8,20),paint(0xebaa38,'metal'),0,-.09,-.08);
          loop.rotation.y=Math.PI*.5;
        }else if(pilot===27){
          // Cañón Vikingo celeste
          ball(tint,.30);
          const ring=mesh(model,new T.TorusGeometry(.37,.026,8,24),paint(0xfff18a,'light'),0,0,0);
          ring.rotation.set(.7,.5,0);
        }else if(pilot===28){
          // Osito Copiloto
          ell(model,0,-.02,0,.27,.26,.24,0x8d5838);
          for(const side of [-1,1])ell(model,side*.21,.22,0,.10,.10,.08,0x7c4a2e);
          ell(model,0,-.06,.20,.11,.09,.08,0xd6a67c);
          ell(model,0,-.02,.27,.04,.03,.03,ink);
        }else if(pilot===29){
          // Teclado RGB
          round(model,0,0,0,.66,.12,.30,.03,0x1d2336,'metal');
          for(let j=0;j<5;j++)box(model,(j-2)*.11,.075,0,.085,.045,.19,[0x57ff88,0x4ce2ff,0xff66cc,0xffe45e,0x8c7aff][j],'light');
        }else if(pilot===30){
          // Micrófono Escándalo VIP
          pipe(model,0,-.12,0,.075,.34,0x272a3d,'y','metal');
          ell(model,0,.14,0,.19,.22,.19,tint,'metal');
          const band=mesh(model,new T.TorusGeometry(.195,.022,8,20),paint(0xff6b9d,'light'),0,.14,0);
          band.rotation.x=Math.PI*.5;
        }else if(pilot===31){
          // Pelotazo Chipa Tricolor
          const chipa=mesh(model,new T.TorusGeometry(.25,.115,10,22),paint(0xf5b958,'metal'),0,0,0);
          chipa.rotation.x=.35;
          for(const [k,c] of [0xe53b44,0xffffff,0x2b62c8].entries()){
            box(model,(k-1)*.13,0,.12,.08,.22,.05,c,'light');
          }
        }else if(pilot===32){
          // Claqueta Mach 2 de cine
          round(model,0,-.04,0,.52,.38,.09,.02,0x222536,'metal');
          const bar=round(model,0,.20,0,.54,.10,.095,.02,0xffffff);bar.rotation.z=.18;
          for(let j=-1;j<=1;j++)box(model,j*.16,.20,.052,.07,.095,.018,0x181a24);
          box(model,0,-.05,.052,.38,.04,.014,tint,'light');
        }else if(pilot===33){
          // Micrófono Fucsia TV
          pipe(model,0,-.13,0,.07,.34,0xffe26e,'y','metal');
          ell(model,0,.14,0,.20,.23,.20,tint,'light');
        }else if(pilot===34){
          // Arpa Láser Pop Guaraní
          round(model,0,-.18,0,.48,.09,.14,.03,0xffdf8e,'metal');
          round(model,-.18,.04,0,.09,.44,.14,.03,0xffdf8e,'metal');
          for(let s=-1;s<=2;s++)pipe(model,s*.09,.03,0,.018,.36,tint,'y','light');
        }else if(pilot===35){
          // Gafas Ferxxo Neón
          for(const side of [-1,1]){
            round(model,side*.17,0,0,.26,.19,.10,.03,0xffffff,'metal');
            round(model,side*.17,0,.055,.19,.12,.03,.02,tint,'light');
          }
          box(model,0,.03,0,.12,.05,.08,0xffffff);
        }else if(pilot===36){
          // Corona Verde Kick
          pipe(model,0,-.06,0,.26,.16,0x18241d,'y','metal');
          for(let k=0;k<4;k++){
            const a=k*Math.PI*.5;
            mesh(model,new T.ConeGeometry(.09,.22,4),paint(tint,'light'),Math.cos(a)*.18,.12,Math.sin(a)*.18);
          }
        }else if(pilot===37){
          // Sombrero Mariachi giratorio
          pipe(model,0,.09,0,.18,.18,0x231f2e,'y','metal');
          pipe(model,0,-.02,0,.38,.045,0x231f2e,'y','metal');
          mesh(model,new T.TorusGeometry(.27,.025,8,22),paint(tint,'light'),0,.01,0).rotation.x=Math.PI*.5;
        }else if(pilot===38){
          // Zurdazo Joya 21
          ball(0x1f202c,.29);
          mesh(model,new T.TorusGeometry(.35,.026,8,24),paint(tint,'light'),0,0,0).rotation.x=.5;
        }else if(pilot===39){
          // Lingote Maiame 24K
          round(model,0,0,0,.58,.22,.32,.04,tint,'metal');
          round(model,0,.10,0,.44,.06,.22,.02,0xfff8c8,'light');
        }else if(pilot===40){
          // Mate Torpedo 10 azul y oro
          pipe(model,0,-.04,0,.22,.28,0x1d4899,'y','metal');
          pipe(model,0,.11,0,.23,.06,tint,'y','metal');
          const b=pipe(model,.08,.24,0,.025,.24,0xe2e8f0,'y','metal');b.rotation.z=-.32;
        }else if(pilot===41){
          // Visor Holográfico Metaverso
          round(model,0,0,0,.54,.22,.20,.06,0xf1f5f9,'metal');
          round(model,0,0,.10,.46,.14,.04,.02,tint,'light');
        }else{
          ball(tint,.29);
        }
        sign(model,stamp,0,0,.42,.41,.19,0xffffe4,0x302349);
        const tail=ell(model,0,0,.58,.080,.08,.31,tint,'light');tail.name=name;
      }
    }
    for(const [i,model] of visibleShots.children.entries()){
      const shot=shots[i];
      model.visible=Boolean(shot);
      if(shot){
        model.position.set(shot.lane*TRACK_LANE,.69,cruise-shot.x*WORLD_SCALE);
        model.rotation.set(pilot===20?shot.age*14:0,pilot===22?shot.age*16:Math.sin(time*8+i)*.21,shot.style==='pierce'?shot.age*16:Math.sin(time*11+i)*.37);
        const arc=shot.arc??([1,20,22].includes(pilot)?.72:0);
        model.position.y+=Math.sin(Math.min(1,shot.age*1.4)*Math.PI)*arc;
        model.scale.setScalar(shot.style==='shock'?1.19:shot.style==='fork'?.84:1);
      }
    }
  }
  const shotGeometry=new T.OctahedronGeometry(.16);
  const fragments=[];
  const debris=new T.Group();scene.add(debris);
  for(let i=0;i<45;i++){
    const mat=bendMaterial(new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));
    const object=mesh(debris,shotGeometry,mat,0,0,0);
    object.visible=false;
    fragments.push({object,mat,time:0});
  }
  function spark(offset,lane,x,color,amount){
    let active=0;
    for(const f of fragments){
      if(f.time>0)continue;
      f.x=(lane+offset)*TRACK_LANE;f.y=.45;f.z=x*WORLD_SCALE;
      f.vx=(Math.random()-.5)*7;f.vy=.8+Math.random()*3.5;f.vz=(Math.random()-.5)*6;
      f.time=.26+Math.random()*.30;f.mat.color.setHex(color);
      if(++active>=amount)break;
    }
  }
  let model=null, modelKey='', trafficDist=-1, lastFrame=0, targetX=0;
  let camWidth=0, camHeight=0, previousGame=null;
  function setQuality(hd){
    hdQuality=Boolean(hd);
    camWidth=0;
    applyRealism();
    gfxHost?.classList.toggle('gfx-hd',hdQuality);
    skyDome.visible=hdQuality;
    weatherPoints.visible=hdQuality&&weatherMode!=='';
  }
  function resizeViewport(){
    const rect=el.getBoundingClientRect();
    if(!rect.width||!rect.height)return false;
    if(rect.width!==camWidth||rect.height!==camHeight){
      camWidth=rect.width;camHeight=rect.height;
      const capDpr=hdQuality?(rect.width<600?1.25:1.5):1.0;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,capDpr));
      renderer.setSize(camWidth,camHeight,false);
      camera.aspect=rect.width/rect.height;
      camera.fov=camera.aspect<.83?68:55;
      camera.updateProjectionMatrix();
    }
    return true;
  }
  function show(gameState,time,menu,stage,vehicle,pilot){
    if(!resizeViewport())return;
    inspectionFrame='';
    setupDistrict(stage);
    const changedTrack=trafficDist!==stage||previousGame!==gameState;
    if(trafficDist!==stage){trafficDist=stage;setupTraffic(stage);}
    if(previousGame!==gameState){
      previousGame=gameState;
      paintExhaust(null,0,0,0);
      for(const f of fragments){f.time=0;f.object.visible=false;}
    }
    const id=vehicle<0?0:vehicle, match=id+':'+pilot;
    if(match!==modelKey){
      if(model){scene.remove(model.g,model.shadow);}
      model=car(id,pilot);prepareCaster(model.g);scene.add(model.g);modelKey=match;
    }
    const dt=Math.max(0,Math.min(.045,time-lastFrame));
    lastFrame=time;
    const cruise=menu?(64+time*6):gameState.x*WORLD_SCALE;
    const fair=DISTRICTS[stage].daylight;
    bendAmount.value=(fair?.0062:.0048)*Math.sin(.83+cruise*.023+stage*1.4);
    hillAmount.value=.00125*Math.sin(.55+cruise*.017+stage*.85);
    if(regionalKit&&Array.isArray(versions[stage]?.[0])){
      for(let s=0;s<segments.children.length;s++)segments.children[s].visible=false;
      const baseRow=Math.floor(cruise/ROW_LENGTH);
      const rowPhase=cruise-baseRow*ROW_LENGTH;
      const totalRows=menu?48:Math.max(24,Math.round((gameState.finish*WORLD_SCALE)/ROW_LENGTH));
      const usedSlots=new Uint8Array(12);
      for(let i=0;i<8;i++){
        const worldRow=baseRow+i-1;
        const segIdx=regionalKit.pickSegmentIndex(worldRow,totalRows,menu);
        const slotIdx=Math.min(2,usedSlots[segIdx]++);
        const segMesh=versions[stage][segIdx][slotIdx];
        segMesh.visible=true;
        segMesh.position.z=rowPhase+ROW_LENGTH*(1-i);
      }
    }else{
      const phase=cruise%ROW_LENGTH;
      for(let i=0;i<segments.children.length;i++)segments.children[i].position.z=phase+ROW_LENGTH*(1-i);
    }
    const side=menu?(camera.aspect>1.35?.90:0):gameState.side;
    const px=side*TRACK_LANE;
    paintSkidMarks(menu?null:gameState,cruise,px,changedTrack);
    const sinking=menu||!gameState.crashPit?0:clamp((time-gameState.wreckStarted)/.73,0,1);
    const pitOffset=menu?0:(gameState.pitDip||0);
    const air=menu?0:sinking>0?-sinking*1.10:(GROUND-gameState.y)*.023+pitOffset;
    const active=!menu&&(gameState.burst>0||gameState.festivalBoost>0||gameState.driftBoost>0||gameState.combo>=8);
    const drifting=!menu&&gameState.driftWindow>0;
    const terrain=DISTRICTS[stage].theme;
    const iceSlip=!menu&&terrain==='hielo'?(gameState.lane-gameState.side)*.22:0;
    const tailSwing=(drifting?(gameState.driftDirection||0)*(.16+.34*(gameState.driftCharge||0)):0)+iceSlip;
    const slide=menu?0:gameState.slide>0?1:0;
    const squash=menu?0:(gameState.landSquash||0);
    const bob=model.hover?.15+Math.sin(time*8)*.085:0;
    model.g.position.set(px,Math.max(-.95,.048+air+bob-squash*.12),sinking?-sinking*1.51:0);
    model.g.rotation.y=menu?2.45:clamp((gameState.side-gameState.lane)*.54-tailSwing,-.68,.68);
    const shakeAmt=menu?0:(gameState.shake||0);
    model.g.rotation.x=menu?0:sinking?-.73*sinking:clamp(-gameState.vy*.00032+(gameState.rattle>0?Math.sin(time*56)*.065:0)+pitOffset*.45+(gameState.drag>0?.10:0)-(active?.068:0)+(terrain==='barco'?Math.sin(time*2)*.09:0),-.32,.34);
    model.g.rotation.z=(terrain==='barco'?Math.sin(time*2.8)*.07:0)+(menu?0:(gameState.lane-gameState.side)*.24+tailSwing*.32+Math.sin(time*63)*shakeAmt*.05);
    const targetScaleY=Math.max(.52,1-slide*.39-squash*.26);
    model.g.scale.y+=(targetScaleY-model.g.scale.y)*Math.min(dt*18,1);
    const targetScaleXZ=1+squash*.16;
    model.g.scale.x+=(targetScaleXZ-model.g.scale.x)*Math.min(dt*18,1);
    model.shadow.position.x=px;
    model.shadow.scale.set(2.72+Math.max(0,air)*.32,3.49+Math.max(0,air)*.32,1);
    model.g.visible=menu||!gameState.wrecked&&(gameState.flash<=0||Math.floor(gameState.flash*13)%2===0)||sinking<.66&&sinking>0;
    model.thrust.visible=active||model.hover;
    model.thrust.scale.z=active?2.45+Math.sin(time*74)*.55:.29;
    if(model.rotor)model.rotor.rotation.y=time*22;
    if(model.sawRotor)model.sawRotor.position.z=-1.68+Math.sin(time*55)*.045;
    if(model.beams)model.beams.visible=isNightDistrict&&hdQuality&&!sinking;
    for(const w of model.wheels)w.rotation.x=cruise*2.65;
    model.head.rotation.y=Math.sin(time*3)*(menu?.13:.035);
    targetX+=(px-targetX)*Math.min(dt*7.5,1);
    const narrow=camera.aspect<.83;
    const speedRatio=menu?0:clamp(((gameState.roadSpeed||250)-220)/220,0,1.2);
    const speedFxTarget=menu?0:clamp(speedRatio*.5+(active?.5:0)+(drifting?.12:0),0,1);
    if(speedFx&&Math.abs(speedFxTarget-speedFxValue)>.02){speedFxValue=speedFxTarget;speedFx.style.opacity=speedFxTarget.toFixed(2);}
    const desiredFov=(narrow?64:56)+speedRatio*5+(active?9:drifting?3.5:0);
    if(Math.abs(camera.fov-desiredFov)>.04){
      camera.fov+=(desiredFov-camera.fov)*Math.min(1,dt*9.5);
      camera.updateProjectionMatrix();
    }
    if(menu){
      camera.position.set(narrow?0:-1.40,narrow?4.8:4.02,narrow?11.9:9.5);
      camera.lookAt(narrow?0:-1.65,1.52,-16);
      camera.rotation.z=0;
    }else{
      const jx=shakeAmt>0?Math.sin(time*79)*shakeAmt*.34:0;
      const jy=shakeAmt>0?Math.cos(time*91)*shakeAmt*.28:0;
      const jz=shakeAmt>0?Math.sin(time*67)*shakeAmt*.22:0;
      const pullZ=(active?.55:0)-(gameState.drag>0?.38:0);
      camera.position.set(targetX*.36+jx,(narrow?5.45:4.18)+Math.max(-.18,air*.16)+jy+Math.sin(time*52)*Math.min(.24,gameState.rattle*.18),(narrow?12.4:8.55)+pullZ+jz);
      camera.lookAt(targetX*.72,narrow?-.15:1.36,-16.4);
      // Inclinación lateral dinámica (Dutch tilt) al cambiar de carril, derrapar o recibir impactos
      const bank=clamp((gameState.side-gameState.lane)*.052-tailSwing*.048+Math.sin(time*71)*shakeAmt*.032,-.095,.095);
      camera.rotation.z+=(bank-camera.rotation.z)*Math.min(1,dt*12);
    }
    const end=menu||gameState.world&&(gameState.worldStepsDone||0)<WORLD_STAGES.length-1?-999:cruise-gameState.finish*WORLD_SCALE;
    finishGate.visible=!fair && end>-126 && end<12;
    festivalFinish.visible=fair && end>-126 && end<12;
    finishGate.position.z=festivalFinish.position.z=end;
    pads.visible=true;
    let padCount=0;
    {
      const entries=menu?[{x:(cruise+10.5)/WORLD_SCALE,lane:1}]:gameState.pads;
      for(const pad of entries){
        const z=cruise-pad.x*WORLD_SCALE;
        if(pad.spent||z>9||z<-112||padCount>=pads.children.length)continue;
        const padModel=pads.children[padCount++];
        padModel.visible=true;padModel.position.set(pad.lane*TRACK_LANE,0,z);
      }
    }
    for(let i=padCount;i<pads.children.length;i++)pads.children[i].visible=false;
    let obCount=0,tokenCount=0;
    const route=menu?
      [{lane:-1,x:(cruise+16)/WORLD_SCALE,kind:2},{lane:1,x:(cruise+27)/WORLD_SCALE+.43,kind:2},
       {lane:0,x:(cruise+18)/WORLD_SCALE,kind:0},{lane:0,x:(cruise+39)/WORLD_SCALE,kind:1}]
      :gameState.hazards;
    for(const p of route){
      const z=cruise-p.x*WORLD_SCALE;
      if(p.pit||p.spent||z>9||z<-147||obCount>=pool.length)continue;
      const instance=pool[obCount++];
      instance.wrapper.visible=true;
      const climb=terrain==='tren'&&p.kind===2?Math.min(1,Math.max(0,(-z-9)*.06)):0;
      const bob=terrain==='barco'&&p.kind===0?Math.sin(time*3.2+z*.18)*.16:0;
      const useAlt=!p.rider&&(Math.abs(Math.round(p.x))%2)===1&&instance.kinds.length>=6;
      const kind=p.rider?3:(useAlt&&p.kind===0?4:useAlt&&p.kind===2?5:p.kind);
      const action=animateLivingObstacle(instance.kinds[kind],time,p.x*.012);
      instance.wrapper.position.set(obstacleLane(p,cruise/WORLD_SCALE)*TRACK_LANE+climb*(p.lane===-1?-3:3),bob+action-climb*1.8,z);
      instance.wrapper.rotation.y=p.rider&&z<-2 ? p.entry*.28*Math.min(1,(-z-2)*.15):0;
      for(let i=0;i<instance.kinds.length;i++)instance.kinds[i].visible=i===kind;
    }
    for(let i=obCount;i<pool.length;i++)pool[i].wrapper.visible=false;
    if(liveRoadside.children.length===16){
      const stride=10.5, baseSlot=Math.floor(cruise/stride);
      for(let s=0;s<16;s++){
        const wSlot=baseSlot+s-1;
        const idx=((wSlot%16)+16)%16;
        const actor=liveRoadside.children[idx];
        const sideSign=wSlot%2===0?-1:1;
        const lx=sideSign*(6.95+((Math.abs(wSlot*7))%4)*.44);
        const lz=cruise-wSlot*stride;
        const ly=animateLivingObstacle(actor,time,wSlot*.73);
        actor.visible=lz<12&&lz>-148;
        actor.position.set(lx,ly,lz);
        actor.rotation.y=sideSign*-.92;
      }
    }
    const collecting=menu?Array.from({length:12},(_,i)=>({x:(cruise+7+i*2.1)/WORLD_SCALE,lane:i>6?1:0,air:0})):gameState.pickups;
    for(const p of collecting){
      const z=cruise-p.x*WORLD_SCALE;
      if(p.taken||p.aid||p.loot||z>6||z<-133||tokenCount>=128)continue;
      mover.position.set(p.lane*TRACK_LANE,.58+p.air*.023+Math.sin(time*6+z*.3)*.09,z);
      mover.rotation.set(.04,time*4+z*.093,0);mover.scale.setScalar(p.aid?1.46:1);mover.updateMatrix();
      tokenPool.setMatrixAt(tokenCount,mover.matrix);
      mover.translateZ(.071);mover.updateMatrix();
      tokenCore.setMatrixAt(tokenCount++,mover.matrix);
    }
    tokenPool.count=tokenCore.count=tokenCount;
    tokenPool.instanceMatrix.needsUpdate=tokenCore.instanceMatrix.needsUpdate=true;
    for(const f of fragments){
      f.time-=dt;
      f.object.visible=f.time>0&&!menu;
      if(!f.object.visible)continue;
      f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vy-=7*dt;
      f.object.position.set(f.x,f.y,cruise-f.z);
      f.object.rotation.x+=dt*9;f.object.rotation.z+=dt*7;
    }
    const onTrack=menu?null:gameState;
    paintPits(menu?[]:route,cruise,terrain,DISTRICTS[stage]?.disaster,time);
    paintServices(onTrack?.stops||[],cruise);
    paintRivals(onTrack,cruise,time);
    paintGold(onTrack,side,air);
    paintAid(terrain||'ciudad',menu?[]:gameState.pickups,cruise,time);
    paintSupplies(menu?[]:gameState.pickups,cruise,time);
    paintExhaust(menu?null:gameState,cruise,dt,px);
    paintShots(pilot,menu?[]:gameState.shots,cruise,time);
    skyDome.position.set(camera.position.x,0,camera.position.z);
    updateWeather(dt,px,time);
    if(!poolShadowed){poolShadowed=true;for(const p of pool)prepareCaster(p.wrapper);}
    model.shadow.visible=!hdQuality;
    if(hdQuality){
      key.target.position.set(px,0,-4);
      key.position.set(px-7,15,5);
      key.target.updateMatrixWorld();
    }
    if(hdQuality&&postEnabled)renderWithPost(scene,camera);else{renderer.setRenderTarget(null);renderer.render(scene,camera);}
  }

  const gallery=new T.Scene(), galleryCamera=new T.PerspectiveCamera(33,1,.05,48);
  gallery.background=new T.Color(0x201a3d);
  gallery.add(new T.HemisphereLight(0xe9efff,0xd4a5bc,1.9));
  const portraitLight=new T.DirectionalLight(0xffe4ca,2.85);
  portraitLight.position.set(-3,4,-5);gallery.add(portraitLight);
  const portraitFill=new T.DirectionalLight(0xa5cafa,1.45);
  portraitFill.position.set(4,2,4);gallery.add(portraitFill);
  const display=new T.Group();
  gallery.add(display);
  let galleryKey='', inspectionFrame='';
  const exhibitBounds=new T.Box3(), exhibitCenter=new T.Vector3(), exhibitSize=new T.Vector3();
  function inspect(pilot,vehicle,view,angle){
    if(!resizeViewport())return;
    const face=view==='face';
    const key=[pilot,vehicle,view].join(':');
    const frame=[key,angle,camWidth,camHeight].join(':');
    if(frame===inspectionFrame)return;
    if(key!==galleryKey){
      display.clear();
      let head;
      if(face)head=buildPilot(display,pilot,0,0,0,modelKit);
      else{
        const preview=car(vehicle,pilot,display);
        preview.thrust.visible=false;
        if(preview.beams)preview.beams.visible=false;
        display.add(preview.g);
        head=preview.head;
      }
      head.userData.likenessReady?.then(()=>{if(key===galleryKey)inspectionFrame='';});
      exhibitBounds.setFromObject(display).getCenter(exhibitCenter);
      exhibitBounds.getSize(exhibitSize);
      galleryKey=key;
    }
    const aspect=camWidth/camHeight, radians=angle*Math.PI/180;
    const fit=Math.max(exhibitSize.y,Math.max(exhibitSize.x,exhibitSize.z)/Math.min(aspect,1.4));
    const radius=fit/(2*Math.tan(galleryCamera.fov*Math.PI/360))*(face?1.39:1.49);
    galleryCamera.aspect=aspect;galleryCamera.updateProjectionMatrix();
    galleryCamera.position.set(exhibitCenter.x+Math.sin(radians)*radius,
      exhibitCenter.y+(face?.045:.29)*radius,exhibitCenter.z-Math.cos(radians)*radius);
    galleryCamera.lookAt(exhibitCenter);
    gallery.environment=hdQuality?envTex:null;
    renderer.setRenderTarget(null);
    renderer.render(gallery,galleryCamera);
    inspectionFrame=frame;
  }

  el.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    if(mode==='play')pause();
    $('headline').hidden=false;
    $('headline').textContent='Se interrumpió el modo 3D. Recargá la página para volver.';
  });
  return {show,spark,inspect,setQuality};
}
