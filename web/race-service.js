'use strict';

// Unidades locales por USD (referencia fija offline para las 51 etapas mundiales).
const RACE_FX={
  ARS:1600.6872, CLP:978.45, UYU:42.85, PYG:6412.578816, BRL:5.766598,
  BOB:11.810624, PEN:3.76, VES:926.3592, COP:3577.078376, PAB:1,
  CRC:512.40, USD:1, MXN:19.696271, EUR:.911313, RUB:82.133199
};
const usdLabel=new Intl.NumberFormat('es-PY',{style:'currency',currency:'USD',currencyDisplay:'code'});
const currencyLabels=new Map();
const dollar=cents=>usdLabel.format(cents/100);
const GOLD_VALUE=400;
const RIVAL_NAMES=['La Grúa','Tuerca Roja','Kilómetro Cero'];
const RIVAL_COLORS=[0xff5d72,0xffae56,0x5de7c9];
const POTHOLE_NAMES={
  ciudad:'Bache inundado', hielo:'Grieta en el hielo', desierto:'Zanja de arena', fútbol:'Zanja de obra',
  playa:'Arena hundida', montaña:'Corte de montaña', petróleo:'Pozo petrolero', selva:'Surco inundado',
  canal:'Bache en la cubierta', plaza:'Zanja de pavimento', muro:'Zanja fronteriza', llanura:'Surco de barro',
  casino:'Bache de servicio', metrópolis:'Zanja de asfalto', barco:'Falla en la cubierta', costa:'Zanja costera',
  parís:'Adoquines hundidos', tren:'Escotilla abierta'
};

function triggerImpactFX(g, intensity, color, callout='') {
  if(!g)return;
  g.shake=Math.max(g.shake||0,intensity);
  g.rattle=Math.max(g.rattle||0,intensity*.95);
  if(color){
    g.screenFlashColor=color;
    g.screenFlash=Math.max(g.screenFlash||0,Math.min(1,.35+intensity*.42));
  }
  if(callout){
    g.calloutText=callout;
    g.calloutColor=color||'#ffdf7e';
    g.calloutTimer=1.25;
  }
}

function initializeMachine(g){
  Object.assign(g,{oil:100,front:100,tires:100,gold:6,cash:0,oilLeak:false,
    engineSeized:false,wrecked:false,criticalReason:'',goldFlight:null});
  resetRivals(g);
}

function resetRivals(g){
  g.rivals=RIVAL_NAMES.map((name,i)=>({name,x:[137,27,62][i],lane:[-1,1,0][i],side:[-1,1,0][i],pace:[1.06,.96,1.01][i],row:0,finish:0,passCool:1.2}));
  g.activeService=null;g.serviceStop=null;
}

function updateRivals(g,dt){
  for(const [i,rival] of g.rivals.entries()){
    rival.passCool=Math.max(0,(rival.passCool||0)-dt);
    if(rival.finish)continue;
    const gap=g.x-rival.x;
    const speed=g.diff.speed*rival.pace+Math.sin(g.clock*.41+i*1.9)*25+clamp(gap*.095,-44,84);
    rival.x=Math.min(g.finish,rival.x+Math.max(115,speed)*dt);
    if(rival.x===g.finish){rival.finish=g.clock;continue;}
    const threat=g.hazardRows[rival.row];
    if(threat&&threat.x-rival.x<205){
      rival.row++;
      const free=[-1,0,1].filter(lane=>!threat.lanes.includes(lane));
      if(!free.includes(rival.lane)&&free.length)rival.lane=free[(Math.floor(threat.x)+i)%free.length];
    }
    rival.side+=(rival.lane-rival.side)*Math.min(dt*9,1);
    // Mecánica adictiva de Rebufo: pasar rozando a un rival da impulso físico, sonido y fichas
    if(rival.passCool<=0&&Math.abs(g.x-rival.x)<30&&Math.abs(g.side-rival.side)<.98&&(g.roadSpeed||0)>170){
      rival.passCool=4.2;
      g.festivalBoost=Math.max(g.festivalBoost||0,.58);
      g.rivalPasses=(g.rivalPasses||0)+1;
      g.count+=4;
      g.news='¡Rebufo a '+rival.name+'! +Turbo y +4 fichas';
      g.headline=Math.max(g.headline,1.6);
      registerAction('¡Rebufo!');
      triggerImpactFX(g,.32,'#67ffe0','⚡ ¡REBUFO!');
      railScene?.spark(0,g.side,g.x-10,0x76ffe2,16);
      roadEffect('slipstream');
      if(typeof vibrar==='function')vibrar(18);
    }
  }
}

function racePosition(g){
  return 1+g.rivals.filter(rival=>rival.finish||rival.x>g.x).length;
}

function localCash(g){
  const code=DISTRICTS[g.stage]?.currency||'USD';
  const rate=RACE_FX[code]||1;
  if(!currencyLabels.has(code))currencyLabels.set(code,new Intl.NumberFormat('es-PY',{style:'currency',currency:code,currencyDisplay:'code',maximumFractionDigits:rate>=100?0:2}));
  return {code,rate,format:currencyLabels.get(code)};
}

function collectCash(g){
  const {rate,format}=localCash(g);
  const denomination=rate>=100?100:rate>=8?5:.25;
  const amount=Math.max(denomination,Math.round(rate*(2.25+g.tier*.50)/denomination)*denomination);
  const cents=Math.round(amount/rate*100);
  g.cash+=cents;
  g.news='Moneda local · +'+format.format(amount)+' (≈ '+dollar(cents)+')';
  g.headline=1.75;roadEffect('box');
}

function collectGold(g){
  g.gold+=4;g.count+=25;
  g.news='¡Cofre abierto! +4 lingotes';
  g.headline=2.7;g.goldFlight={at:g.clock,lane:g.side};
  triggerImpactFX(g,.28,'#ffd86b','💰 ¡COFRE +4 LINGOTES!');
  roadEffect('gold');
  if(!muted)playVoice(g.pilot,4);
}

function machineDamage(g,pit){
  const harsh=pit===2, minor=pit===1;
  const arm=typeof bonosTuning==='function'?bonosTuning(g).blindaje:1;
  g.wear=Math.min(1,g.wear+(harsh?.30:minor?.065:.143)*arm);
  g.front=Math.max(0,Math.round(g.front-(harsh?44:minor?9:12)*arm));
  g.tires=Math.max(0,Math.round(g.tires-(harsh?19:minor?8:7)*arm));
  g.rattle=harsh?1.45:minor?.75:.92;
  g.shake=Math.max(g.shake||0,harsh?1.25:minor?.62:.95);
  g.pitDip=harsh?-.44:minor?-.24:-.18;
  g.pitVel=harsh?3.4:minor?2.1:1.6;
  const wasLeaking=g.oilLeak;
  if(g.wear>=.41||g.front<48)g.oilLeak=true;
  if(g.oilLeak){
    g.oil=Math.max(0,g.oil-(harsh?21:minor?4:11)*arm);
    if(!wasLeaking){g.news='El cárter pierde aceite · buscá un taller';g.headline=3.2;}
  }
}

function wearMachine(g,dt){
  if(g.oilLeak){
    g.oil=Math.max(0,g.oil-dt*(.65+g.wear*1.2));
    g.wear=Math.min(1,g.wear+dt*(g.oil<22?.017:.0018));
  }
  return g.oil<=0||(g.oil<18&&g.wear>=.90)||g.wear>=1;
}

function shopInventory(g){
  const premium=premiumFuelStop(DISTRICTS[g.stage].index);
  if(g.wrecked||g.engineSeized){
    const prices=[13,11,16,14,15];
    return [...GARAGE,{name:SIGNATURE_KARTS[g.pilot].name}].map((car,ride)=>({
      id:'car'+ride,name:'Comprar '+car.name,cost:prices[ride]*GOLD_VALUE,ride
    }));
  }
  return [
    {id:'tires',name:'Cambiar cubiertas',cost:900,done:g.tires>=99},
    {id:'front',name:'Reparar tren delantero',cost:1200,done:g.front>=99},
    {id:'oil',name:'Sellar cárter y reponer aceite',cost:1450,done:!g.oilLeak&&g.oil>=99&&g.wear<.12},
    {id:'fuel',name:premium?'Cargar nafta premium':'Cargar nafta común',cost:premium?800:550,done:g.fuel>=99&&(!premium||g.poorFuel===0)}
  ];
}

function canPay(g,cost){return g.cash+g.gold*GOLD_VALUE>=cost;}

function payWorkshop(g,cost){
  if(!canPay(g,cost))return false;
  const bars=Math.min(g.gold,Math.ceil(cost/GOLD_VALUE));
  g.gold-=bars;
  g.cash+=bars*GOLD_VALUE-cost;
  return true;
}

function renderWorkshop(){
  const g=game, {code,rate,format}=localCash(g), terminal=g.wrecked||g.engineSeized;
  const incident=g.incidentKind||'';
  $('workshop-title').textContent=incident==='motoqueiro'?'🚨 Incidente con Motoqueiro':
    incident==='disaster'?'🌊 Rescate de Emergencia':
    terminal?'Grúa y recambio':'Taller de ruta';
  $('workshop-note').textContent=terminal
    ?(g.criticalReason+' Recuperá tu vehículo y tus vidas pagando con monedas/fichas o viendo un anuncio voluntario.')
    :(g.serviceStop?.name||'Taller')+' · Pagás con lingotes y saldo. El lingote equivale a USD 4 dentro del juego.';
  const bankCoins=typeof perfil!=='undefined'&&perfil?perfil.fichas:0;
  $('workshop-wallet').textContent=g.gold+' lingotes · '+dollar(g.cash)+' en ruta · 💰 '+bankCoins+' fichas del Taller';
  $('workshop-condition').textContent='Vida '+g.hearts+'/'+g.maxHearts+' · Aceite '+Math.floor(g.oil)+'% · Tren del. '+Math.round(g.front)+'% · Cubiertas '+Math.floor(g.tires)+'% · Nafta '+Math.floor(g.fuel)+'%';

  const items=[];
  if(terminal){
    // Opción 1: Rescate rápido con monedas/fichas (sin publicidad)
    const rescueCoins=incident==='motoqueiro'?45:55;
    const coinBtn=document.createElement('button');
    coinBtn.type='button';
    coinBtn.className='primary';
    coinBtn.textContent=`🪙 Pagar rescate / seguro (${rescueCoins} fichas del Taller) · Volver a pista`;
    coinBtn.disabled=bankCoins<rescueCoins;
    coinBtn.onclick=()=>{
      if(typeof perfil==='undefined'||!perfil||perfil.fichas<rescueCoins)return;
      perfil.fichas-=rescueCoins;
      if(typeof guardarPerfil==='function')guardarPerfil();
      if(typeof renderizarPanelViral==='function')renderizarPanelViral();
      recoverVehicleToTrack(g,incident==='motoqueiro'?'Seguro vial abonado · ¡Seguís en carrera!':'¡Rescate completado con monedas!');
    };
    items.push(coinBtn);

    // Opción 2: Rescate gratuito viendo anuncio recompensado (100 % voluntario)
    if(typeof Anuncios!=='undefined'&&Anuncios.disponible&&!g.target&&!g.featured){
      const rescueAd=document.createElement('button');
      rescueAd.type='button';
      rescueAd.className='rewarded-btn';
      rescueAd.textContent=incident==='motoqueiro'
        ?'🎬 Ver anuncio · Seguro Vial Gratis (+2 ♥ y auto reparado)'
        :'🎬 Ver anuncio · Grúa de Rescate Gratis (+2 ♥ y auto reparado)';
      rescueAd.onclick=async()=>{
        rescueAd.disabled=true;
        stopVoice();
        const ok=await Anuncios.recompensa(incident==='motoqueiro'?'Seguro Vial Motoqueiro':'Grúa de Rescate');
        if(ok){
          g.revivals=(g.revivals||0)+1;
          recoverVehicleToTrack(g,'¡Rescate exprés aprobado! +2 ♥ y vehículo listo.');
        }else{
          rescueAd.disabled=false;
          $('workshop-message').textContent='No se completó el anuncio. Podés pagar con monedas o terminar el tramo.';
        }
      };
      items.push(rescueAd);
    }
  }

  const inventory=shopInventory(g);
  for(const item of inventory){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=item.name+' · '+format.format(item.cost/100*rate);
    button.disabled=Boolean(item.done)||!canPay(g,item.cost);
    button.onclick=()=>purchaseService(item.id);
    items.push(button);
  }
  if(!terminal&&typeof Anuncios!=='undefined'&&Anuncios.disponible&&(g.workshopAds||0)<Anuncios.auxilioTallerPorTramo&&!g.target&&!g.featured){
    const adBtn=document.createElement('button');
    adBtn.type='button';
    adBtn.className='rewarded-btn';
    adBtn.textContent='🎬 Ver anuncio · Patrocinio de Boxes (+4 lingotes gratis)';
    adBtn.onclick=async()=>{
      adBtn.disabled=true;
      stopVoice();
      const ok=await Anuncios.recompensa('Patrocinio de Boxes (+4 lingotes)');
      if(ok){
        g.workshopAds=(g.workshopAds||0)+1;
        g.gold+=4;
        roadEffect('gold');
        if(!muted)playVoice(g.pilot,4);
        renderWorkshop();
        $('workshop-message').textContent='¡Patrocinio acreditado! +4 lingotes listos para usar.';
        updateHUD();
      }else{
        adBtn.disabled=false;
        $('workshop-message').textContent='No se completó el anuncio. Podés seguir con tu saldo actual.';
      }
    };
    items.push(adBtn);
  }
  $('workshop-stocks').replaceChildren(...items);
  $('workshop-exit').textContent=terminal?'Terminar carrera (gratis)':'Volver a la pista';
  $('workshop-message').textContent='';
  $('workshop-wallet').title='Tipo de cambio de referencia (USD / '+code+')';
}

function recoverVehicleToTrack(g, mensaje){
  if(g.crashPit){
    g.x=g.crashPit.x+72;g.lane=g.crashPit.lane===0?1:0;g.side=g.lane;g.crashPit=null;
  }else{
    g.x+=48;
  }
  Object.assign(g,{
    wrecked:false,engineSeized:false,oilLeak:false,incidentKind:'',
    oil:Math.max(90,g.oil||100),front:Math.max(90,g.front||100),tires:Math.max(90,g.tires||100),
    fuel:Math.max(75,g.fuel||100),wear:0,roadSpeed:0,y:GROUND,vy:0,grounded:true,
    flash:2.1,rattle:0,shake:0,drag:0,hitStop:0,pitDip:0,pitVel:0,criticalReason:''
  });
  g.hearts=Math.min(g.maxHearts||4,Math.max(2,Math.ceil(g.hearts||0)+2));
  g.news=mensaje||'¡Vehículo recuperado en pista!';
  g.headline=3.2;
  if(g.world&&typeof guardarProgresoExpedicion==='function')guardarProgresoExpedicion(g);
  updateStageLabel();
  closeWorkshop();
  roadEffect('box');
}

function openWorkshop(stop){
  mode='workshop';clearInput();stopVoice();game.serviceStop=stop;
  $('controls').hidden=true;$('pit-access').hidden=true;
  $('pause').disabled=true;$('result').hidden=true;
  if($('customs'))$('customs').hidden=true;
  $('workshop').hidden=false;renderWorkshop();$('workshop-exit').focus();
}

function closeWorkshop(){
  const g=game;
  $('workshop').hidden=true;$('pause').disabled=false;
  if(g.wrecked||g.engineSeized){finish(false);return;}
  mode='play';activateRaceAudio();$('controls').hidden=false;
  g.serviceStop=null;g.activeService=null;
  $('pause').focus();updateHUD();
}

function purchaseService(id){
  if(mode!=='workshop')return;
  const g=game, item=shopInventory(g).find(candidate=>candidate.id===id);
  if(!item||item.done||!payWorkshop(g,item.cost))return;
  if(item.ride!==undefined){
    g.ride=item.ride;g.handling=vehicleHandling(g.ride,g.pilot);
    recoverVehicleToTrack(g,'Recambio listo · '+g.handling.name);
    return;
  }
  if(id==='tires')g.tires=100;
  if(id==='front'){g.front=100;g.wear=Math.max(0,g.wear-.21);}
  if(id==='oil'){g.oil=100;g.oilLeak=false;g.wear=Math.max(0,g.wear-.55);}
  if(id==='fuel'){
    const premium=premiumFuelStop(DISTRICTS[g.stage].index);
    g.fuel=100;g.poorFuel=premium?0:Math.max(.45,g.poorFuel);
  }
  if(g.world&&typeof guardarProgresoExpedicion==='function')guardarProgresoExpedicion(g);
  renderWorkshop();$('workshop-message').textContent='Trabajo completado.';
  $('workshop-exit').focus();updateHUD();roadEffect('box');
}

function findWorkshop(g){
  return g.stops.find(stop=>!stop.used&&Math.abs(g.x-stop.x)<137&&Math.abs(g.side-stop.lane)<.68);
}

function enterRoadsideWorkshop(){
  if(mode!=='play'||!game.machine)return;
  const stop=findWorkshop(game);
  if(!stop)return;
  stop.used=true;openWorkshop(stop);
}

function loseVehicle(g,pit,incidentKind=''){
  const zone=DISTRICTS[g.stage];
  const dInfo=(typeof DISASTER_INFO!=='undefined'&&DISASTER_INFO[zone?.disaster])||DISASTER_INFO?.bache;
  g.incidentKind=incidentKind||(pit?'disaster':'seize');
  g.wrecked=Boolean(pit||incidentKind==='motoqueiro');
  g.engineSeized=!g.wrecked;
  if(incidentKind==='motoqueiro'){
    g.criticalReason='¡Atropellaste a un motoqueiro en pista! Tenés que cubrir el seguro vial.';
    triggerImpactFX(g,1.5,'#ff385c','🏍️ ¡IMPACTO CON MOTOQUEIRO!');
  }else if(pit&&dInfo){
    g.criticalReason=dInfo.title+' '+dInfo.reason;
    triggerImpactFX(g,1.6,dInfo.color||'#ff384c','💥 '+dInfo.title.toUpperCase());
  }else{
    g.criticalReason='El motor se engranó por el desgaste y la falta de lubricación.';
    triggerImpactFX(g,1.5,'#ff384c','💥 ¡MOTOR FUNDIDO!');
  }
  g.news=g.criticalReason;g.headline=3.6;
  g.combo=0;g.comboFlash=0;g.burst=0;g.roadSpeed=0;
  clearInput();
  g.wreckStarted=now;mode='wreck';$('controls').hidden=true;$('pause').disabled=true;
  if(g.engineSeized)roadEffect('seize');
  if(typeof vibrar==='function')vibrar([60,35,90]);
  updateHUD();
}

// === ADUANA FRONTERIZA ENTRE REGIONES / PAÍSES ===
let pendingCustomsPass=null;

function openCustoms(fromZone, toZone, onPass){
  const el=$('customs');
  if(!el){onPass();return;}
  mode='customs';
  clearInput();
  stopVoice();
  pendingCustomsPass=onPass;
  $('controls').hidden=true;$('pit-access').hidden=true;$('pause').disabled=true;

  const fee=toZone.customsFee||55;
  const bankCoins=typeof perfil!=='undefined'&&perfil?perfil.fichas:0;
  $('customs-route').textContent=`${fromZone.flag||'🏁'} ${fromZone.country}  ➔  ${toZone.flag||'🏁'} ${toZone.country}`;
  $('customs-title').textContent=toZone.border||('Aduana de '+toZone.country);
  $('customs-note').textContent=`«Buenas, piloto. Para cruzar hacia ${toZone.name} necesitás sellar el pasaporte pagando el arancel con tus fichas o activando el Pase Diplomático con un anuncio voluntario.»`;
  $('customs-wallet').textContent=`Saldo disponible: 💰 ${bankCoins} fichas del Taller · Arancel fronterizo: ${fee} fichas`;
  $('customs-message').textContent='';

  const payBtn=$('customs-pay');
  payBtn.disabled=bankCoins<fee;
  payBtn.textContent=`🪙 Pagar arancel (${fee} fichas) y cruzar frontera →`;
  payBtn.onclick=()=>{
    if(typeof perfil==='undefined'||!perfil||perfil.fichas<fee)return;
    perfil.fichas-=fee;
    if(typeof guardarPerfil==='function')guardarPerfil();
    if(typeof renderizarPanelViral==='function')renderizarPanelViral();
    finishCustoms(false);
  };

  const adBtn=$('customs-ad');
  adBtn.hidden=typeof Anuncios==='undefined'||!Anuncios.disponible;
  adBtn.disabled=false;
  adBtn.onclick=async()=>{
    adBtn.disabled=true;
    stopVoice();
    const ok=await Anuncios.recompensa('Pase Diplomático · '+toZone.country);
    if(ok){
      finishCustoms(true);
    }else{
      adBtn.disabled=false;
      $('customs-message').textContent='No se completó el anuncio. Podés pagar con fichas o guardar para seguir luego.';
    }
  };

  const saveBtn=$('customs-exit');
  saveBtn.onclick=()=>{
    el.hidden=true;
    pendingCustomsPass=null;
    if(typeof guardarProgresoExpedicion==='function')guardarProgresoExpedicion(game);
    showHome();
  };

  el.hidden=false;
  if(!muted)playRoadVoice('jaque-aduana');
  (bankCoins>=fee?payBtn:adBtn).focus();
}

function finishCustoms(diplomaticBonus){
  const el=$('customs');
  if(el)el.hidden=true;
  $('pause').disabled=false;
  $('controls').hidden=false;
  const cb=pendingCustomsPass;
  pendingCustomsPass=null;
  mode='play';
  last=0;
  activateRaceAudio();
  if(cb)cb(diplomaticBonus);
  if(diplomaticBonus&&game){
    game.hearts=Math.min(game.maxHearts||4,(game.hearts||1)+1);
    game.fuel=Math.min(100,(game.fuel||50)+35);
    game.news='🛂 ¡Pase Diplomático sellado! +1 ♥ y +35 % nafta';
    game.headline=3.4;
  }
  updateHUD();
}

function updateMachineHUD(g){
  $('condition').hidden=!g.machine;
  $('pit-access').hidden=mode!=='play'||!g.machine||!g.activeService;
  $('mechanical').hidden=!g.machine;
  if(!g.machine)return;
  for(const [id,value] of [['life',g.hearts/g.maxHearts*100],['oil',g.oil],['axle',g.front],['tires',g.tires]]){
    const bar=$('bar-'+id);
    bar.style.setProperty('--value',Math.max(0,value)+'%');
    bar.setAttribute('aria-valuenow',String(Math.max(0,Math.round(value))));
    bar.classList.toggle('critical',value<28);
  }
  $('bar-life').firstElementChild.textContent='Vida '+String(g.hearts).replace('.',',')+'/'+g.maxHearts;
  $('oil-warning').hidden=!g.oilLeak;
  $('mechanical').textContent=g.gold+' lingotes · '+dollar(g.cash)+' · '+racePosition(g)+'/4 en el tramo';
}
