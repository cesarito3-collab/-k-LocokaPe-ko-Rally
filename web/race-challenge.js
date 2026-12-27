'use strict';

const DAILY_HISTORY_KEY='gran-carrera.daily.afondo.1';
let dailyHistory={};

function dailyLineup(seed){
  const mix=(Math.imul(seed,2654435761)>>>0);
  const sig=typeof SIGNATURE_RIDE==='number'?SIGNATURE_RIDE:GARAGE.length;
  return {daily:true,featured:true,seed,stage:mix%5,tier:1+(seed%3===0?1:0),
    pilot:Math.floor(mix/5)%RUNNERS.length,ride:sig};
}

function dailyMedal(g, time){
  const normalSpeed=g.diff.speed+g.handling.speed;
  const reference=Math.round((g.finish-85)/normalSpeed*100);
  if(time<=reference*.92)return 'Oro';
  if(time<=reference*1.03)return 'Plata';
  return 'Bronce';
}

function dailyStreak(dayId){
  let count=0;
  let cursor=dailyHistory[dayId]?dayId:dayId-1;
  while(dailyHistory[cursor]){count++;cursor--;}
  return count;
}

function dailyLabel(){
  if(!railScene)return;
  const note=$('daily-note');
  if(!note)return;
  const today=day(), {stage,pilot}=dailyLineup(today);
  const medal=dailyHistory[today];
  const streak=dailyStreak(today);
  note.textContent='🔥 Caos del día: '+DISTRICTS[stage].name+' con '+RUNNERS[pilot].name+' · '+
    (medal?'Tu marca '+seconds(medal.time)+' ('+medal.medal+')':'Cronómetro global compartido')+
    (streak?' · Racha '+streak+(streak===1?' día':' días'):'');
  note.hidden=false;
}

function rememberDaily(g,time,medal){
  const current=dailyHistory[g.seed];
  if(!current||time<current.time)dailyHistory[g.seed]={time,medal};
  const cutoff=day()-60;
  for(const key of Object.keys(dailyHistory)){
    if(Number(key)<cutoff)delete dailyHistory[key];
  }
  save(DAILY_HISTORY_KEY,dailyHistory);
  return !current||time<current.time;
}

function sharedChallenge(code){
  const plat=document.documentElement.dataset.platform;
  if(location.protocol!=='https:'||plat==='android'||plat==='ios'||
    ['localhost','127.0.0.1','[::1]'].includes(location.hostname))return code;
  return location.href.split('#')[0]+'#'+code;
}

// Calcula el delta en vivo contra el tiempo objetivo de un duelo compartido (#VL...)
function duelDeltaText(g){
  if(!g?.target||!g.finish)return '';
  const progress=clamp((g.x-85)/Math.max(1,g.finish-85),0,1);
  const rivalTime=(g.target/100)*progress;
  const diff=g.clock-rivalTime;
  const sign=diff<=0?'−':'+';
  return `Fantasma rival: ${sign}${Math.abs(diff).toFixed(2)} s`;
}

function bindSponsors(){
  const ad=window.PATROCINIO;
  const plat=document.documentElement.dataset.platform;
  // En Android / iOS nativos se ocultan enlaces comerciales directos para cumplir Google Play / Apple Billing.
  if(plat==='android'||plat==='ios'||ad?.activo!==true||typeof ad.nombre!=='string'||!ad.nombre.trim())return;
  let url;
  try{url=new URL(ad.url);}catch{return;}
  if(url.protocol!=='https:'||url.username||url.password)return;
  for(const slot of document.querySelectorAll('.sponsor')){
    slot.querySelector('.sponsor-name').textContent=ad.nombre.trim();
    const info=slot.querySelector('.sponsor-note');
    info.textContent=typeof ad.descripcion==='string'?ad.descripcion.trim():'';
    info.hidden=!info.textContent;
    const link=slot.querySelector('a');
    link.href=url.href;
    link.textContent=(typeof ad.etiqueta==='string'&&ad.etiqueta.trim())||'Ver oferta';
    slot.hidden=false;
  }
}
