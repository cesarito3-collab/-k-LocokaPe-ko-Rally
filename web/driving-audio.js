'use strict';

let raceMotor=null, skidNoise=null, lastGear=0;

function activateRaceAudio(){
  if(muted)return;
  try{
    if(!sound){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      sound=new Audio();
      const pitch=sound.createOscillator(), hum=sound.createOscillator(), growl=sound.createOscillator();
      const mix=sound.createGain(), subGain=sound.createGain(), filter=sound.createBiquadFilter(), volume=sound.createGain();
      pitch.type='sawtooth';
      hum.type='triangle';hum.frequency.value=44;
      growl.type='square';growl.frequency.value=66;
      subGain.gain.value=.24;
      filter.type='lowpass';filter.frequency.value=320;filter.Q.value=2.4;
      mix.gain.value=.54;volume.gain.value=0;
      pitch.connect(mix);hum.connect(mix);
      growl.connect(subGain);subGain.connect(mix);
      mix.connect(filter).connect(volume).connect(sound.destination);
      pitch.start();hum.start();growl.start();
      raceMotor={pitch,hum,growl,filter,volume};
      const noise=sound.createBuffer(1,Math.floor(sound.sampleRate*.65),sound.sampleRate);
      const values=noise.getChannelData(0);
      for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1;
      skidNoise=noise;
    }
    if(sound.state==='suspended')sound.resume().catch(()=>{});
  }catch{}
}

function driveMotor(g,active){
  if(!raceMotor||!sound)return;
  const at=sound.currentTime;
  const speech=typeof isVoiceBusy==='function'&&isVoiceBusy();
  const boosting=Boolean(g&&(g.burst>0||g.festivalBoost>0||g.driftBoost>0));
  const drifting=Boolean(g&&g.driftWindow>0);
  const targetVol=!active||muted?0:speech?.048:boosting?.165:drifting?.135:.115;
  raceMotor.volume.gain.setTargetAtTime(targetVol,at,.065);
  if(!active||!g||muted)return;
  const speed=g.roadSpeed??g.diff.speed;
  const rpm=speed/295;
  // Simulación de 5 marchas con caída de RPM para sensación real de caja de cambios
  const gear=speed<140?1:speed<210?2:speed<275?3:speed<340?4:5;
  if(gear>lastGear&&lastGear>0&&!speech){
    motionTone(190+gear*26,125+gear*18,.085,'sawtooth',.065);
  }
  lastGear=gear;
  const gearSaw=((speed%72)/72)*.26;
  const brake=g.drag>0;
  const rough=((g.wear||0)+(g.rattle>0?.35:0))*Math.sin(g.clock*54)*7;
  const baseHz=Math.max(34,56+62*(rpm*.78+gearSaw)+(boosting?46:0)+rough);
  raceMotor.pitch.frequency.setTargetAtTime(baseHz,at,.055);
  raceMotor.hum.frequency.setTargetAtTime(baseHz*.5,at,.07);
  raceMotor.growl.frequency.setTargetAtTime(baseHz*1.5,at,.06);
  raceMotor.filter.frequency.setTargetAtTime(brake?195:boosting?560+240*rpm:drifting?430+160*rpm:285+195*rpm,at,.065);
}

function roadEffect(effect){
  if(muted||!sound||sound.state!=='running')return;
  if(effect==='turbo'||effect==='drift-release'||effect==='drift-perfect'){
    const strong=effect!=='drift-release';
    motionTone(strong?95:165,strong?880:610,strong?.28:.19,'sawtooth',strong?.19:.13);
    motionTone(48,strong?220:145,.32,'triangle',strong?.14:.09);
    duckMusic(.34);
    return;
  }
  if(effect==='land'){
    motionTone(135,46,.11,'triangle',.16);
    return;
  }
  if(effect==='slipstream'){
    motionTone(240,940,.22,'sine',.15);
    motionTone(120,460,.20,'triangle',.10);
    return;
  }
  if(['pit-hit','pit-deep','seize'].includes(effect)){
    heavyImpact(effect);
    return;
  }
  if(effect==='gold'){
    duckMusic(.94);
    for(const [i,pitch] of [392,523.25,659.25,783.99,1046.50].entries()){
      const at=sound.currentTime+i*.070, bell=sound.createOscillator(), volume=sound.createGain();
      bell.type='triangle';bell.frequency.value=pitch;
      volume.gain.setValueAtTime(.002,at);volume.gain.exponentialRampToValueAtTime(.12,at+.018);
      volume.gain.exponentialRampToValueAtTime(.001,at+.26);
      bell.connect(volume).connect(sound.destination);bell.start(at);bell.stop(at+.27);
    }
    return;
  }
  if(effect==='skid'||effect==='drift'||effect==='crash'||effect==='rattle'||effect==='ice-slip'){
    duckMusic(effect==='crash'?.48:.24);
    if(effect==='crash')heavyImpact('crash');
    if(!skidNoise)return;
    const rubber=effect==='skid'||effect==='drift';
    const ice=effect==='ice-slip';
    const start=sound.currentTime, span=effect==='drift'?.48:effect==='crash'?.32:ice?.24:.19;
    const audio=sound.createBufferSource(), band=sound.createBiquadFilter(), vol=sound.createGain();
    audio.buffer=skidNoise;
    band.type=rubber||ice?'bandpass':'lowpass';
    band.Q.value=rubber?2.8:ice?3.6:1.1;
    band.frequency.setValueAtTime(ice?2650:rubber?1780:effect==='crash'?680:940,start);
    band.frequency.exponentialRampToValueAtTime(ice?1380:rubber?790:effect==='crash'?110:290,start+span);
    vol.gain.setValueAtTime(effect==='crash'?.28:effect==='drift'?.26:ice?.14:.16,start);
    vol.gain.exponentialRampToValueAtTime(.001,start+span);
    audio.connect(band).connect(vol).connect(sound.destination);audio.start();audio.stop(start+span);
    return;
  }
  const calls={
    'pit-alert':[209,350,.18,'triangle'], box:[301,920,.17,'triangle'], fuel:[250,680,.19,'sine'],
    bird:[770,1300,.12,'triangle'], cattle:[173,98,.29,'triangle'],
    snake:[960,530,.20,'sine'], seal:[218,375,.21,'triangle'],
    bike:[197,479,.26,'sawtooth'], officer:[680,960,.16,'square']
  };
  if(calls[effect])beep(...calls[effect]);
}

function heavyImpact(effect){
  const at=sound.currentTime, deep=effect==='pit-deep', seize=effect==='seize', crash=effect==='crash';
  const duration=deep?.52:seize?.44:crash?.36:.32;
  duckMusic(duration+.40);
  // Golpe sub-grave físico que se siente en parlantes y auriculares
  const impact=sound.createOscillator(), bass=sound.createGain();
  impact.type=seize||crash?'sawtooth':'triangle';
  impact.frequency.setValueAtTime(seize?138:deep?118:crash?165:175,at);
  impact.frequency.exponentialRampToValueAtTime(seize?28:deep?29:crash?34:46,at+duration);
  bass.gain.setValueAtTime(deep?.44:crash?.38:.34,at);
  bass.gain.exponentialRampToValueAtTime(.001,at+duration);
  impact.connect(bass).connect(sound.destination);impact.start(at);impact.stop(at+duration);
  if(!skidNoise)return;
  const clank=sound.createBufferSource(), filter=sound.createBiquadFilter(), volume=sound.createGain();
  clank.buffer=skidNoise;
  filter.type='bandpass';filter.Q.value=.85;
  filter.frequency.setValueAtTime(seize?940:1820,at);
  filter.frequency.exponentialRampToValueAtTime(deep?140:seize?220:360,at+duration);
  volume.gain.setValueAtTime(deep?.56:crash?.48:.45,at);
  volume.gain.exponentialRampToValueAtTime(.001,at+duration);
  clank.connect(filter).connect(volume).connect(sound.destination);
  clank.start(at);clank.stop(at+duration);
}

function projectileSound(style,tone){
  if(muted||!sound||sound.state!=='running')return;
  const end={shock:.58,pierce:1.37,fork:1.59,seek:.79,rebound:1.80};
  const wave={shock:'triangle',pierce:'sawtooth',fork:'sine',seek:'triangle',rebound:'triangle'};
  motionTone(tone,tone*end[style],style==='shock'?.155:.11,wave[style],.095);
  if(style==='shock')motionTone(145,58,.15,'triangle',.12);
  if(style==='fork')motionTone(tone*.72,tone*1.32,.14,'sine',.072);
}

function motionTone(start,end,span,wave,level){
  const at=sound.currentTime, osc=sound.createOscillator(), gain=sound.createGain();
  osc.type=wave;
  osc.frequency.setValueAtTime(start,at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+span);
  gain.gain.setValueAtTime(.001,at);
  gain.gain.linearRampToValueAtTime(level,at+.015);
  gain.gain.exponentialRampToValueAtTime(.001,at+span);
  osc.connect(gain).connect(sound.destination);
  osc.start(at);osc.stop(at+span);
}

// Jingles musicales rescatados del Capítulo OutRun y extendidos a los 42 pilotos
const PILOT_JINGLE_THEMES = {
  polka:          {wave:'triangle', tempo:.11, notes:[392,493.88,587.33,783.99,659.25,783.99]},
  arpa:           {wave:'sine',     tempo:.095,notes:[329.63,392,493.88,659.25,783.99,987.77]},
  samba:          {wave:'triangle', tempo:.095,notes:[440,554.37,659.25,554.37,440,880]},
  hinchada:       {wave:'sawtooth', tempo:.12, notes:[392,392,440,392,523.25,493.88]},
  champions:      {wave:'triangle', tempo:.13, notes:[523.25,587.33,659.25,783.99,698.46,783.99]},
  rock_motosierra:{wave:'sawtooth', tempo:.095,notes:[164.81,196,220,246.94,329.63,220]},
  kalinka:        {wave:'square',   tempo:.10, notes:[493.88,440,493.88,392,440,329.63,659.25]},
  crypto:         {wave:'sine',     tempo:.085,notes:[523.25,659.25,783.99,1046.50,987.77,1318.51]},
  dembow:         {wave:'square',   tempo:.105,notes:[293.66,293.66,349.23,293.66,440,349.23]},
  miami_80s:      {wave:'sawtooth', tempo:.105,notes:[329.63,392,493.88,587.33,659.25,783.99]},
  corrido:        {wave:'triangle', tempo:.105,notes:[349.23,440,523.25,587.33,523.25,698.46]},
  andino:         {wave:'sine',     tempo:.11, notes:[440,523.25,587.33,659.25,783.99,659.25]},
  pasodoble:      {wave:'triangle', tempo:.10, notes:[440,493.88,523.25,587.33,659.25,880]}
};

const PILOT_THEME_MAP = [
  'rock_motosierra','hinchada','champions','rock_motosierra','andino','polka','pasodoble','polka',
  'crypto','dembow','dembow','arpa','crypto','dembow','andino','miami_80s','kalinka','pasodoble',
  'miami_80s','champions','samba','hinchada','samba','hinchada','champions','dembow','corrido',
  'champions','pasodoble','crypto','miami_80s','polka','miami_80s','miami_80s','arpa','dembow',
  'crypto','corrido','champions','miami_80s','hinchada','crypto'
];

function playPilotJingle(pilotIndex){
  if(typeof muted!=='undefined'&&muted)return;
  activateRaceAudio();
  if(!sound)return;
  try{
    if(sound.state==='suspended')sound.resume().catch(()=>{});
    const key=PILOT_THEME_MAP[pilotIndex%PILOT_THEME_MAP.length]||'polka';
    const theme=PILOT_JINGLE_THEMES[key]||PILOT_JINGLE_THEMES.polka;
    if(typeof duckMusic==='function')duckMusic(theme.notes.length*theme.tempo+.28);
    const base=sound.currentTime+.01;
    theme.notes.forEach((freq,i)=>{
      const at=base+i*theme.tempo;
      const osc=sound.createOscillator(), gain=sound.createGain();
      osc.type=theme.wave;
      osc.frequency.setValueAtTime(freq,at);
      gain.gain.setValueAtTime(.001,at);
      gain.gain.linearRampToValueAtTime(.115,at+.016);
      gain.gain.exponentialRampToValueAtTime(.001,at+theme.tempo*.96);
      osc.connect(gain).connect(sound.destination);
      osc.start(at);
      osc.stop(at+theme.tempo);
    });
  }catch{}
}

