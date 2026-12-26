'use strict';

const raceMusicBuffers=new Map(), personalTracks=new Map();
let musicRun=null, soundtrackRequest=null, soundtrackLoop=null, soundtrackResume=null;
let soundtrackSeq=0, effectDuckUntil=0;

function raceTrack(g){
  const district=g.rail?DISTRICTS[g.stage]:null;
  if(district?.landmark==='nyc'&&personalTracks.has('nyc'))return 'nyc';
  if(g.pilot===1 && personalTracks.has('mundial'))return 'mundial';
  if(g.pilot===13 && personalTracks.has('fotos'))return 'fotos';
  // En la Expedición Mundial de 51 niveles manda el género musical propio de cada región:
  // Polca en Paraguay, Villera en Argentina/Uruguay, Samba en Brasil, Andina en Andes,
  // Caribe en Colombia/Centroamérica, Corrido en México, Synthwave en EE. UU. y Eurodance en Europa.
  if(district?.music)return district.music;
  if([0,7,30,31].includes(g.pilot))return 'polca';
  if([1,3,9,21,23,24].includes(g.pilot))return 'villera';
  if([10,15,20,22].includes(g.pilot))return 'samba';
  if([26].includes(g.pilot))return 'corrido';
  if([8,11,13,25,29].includes(g.pilot))return 'caribe';
  if([14].includes(g.pilot))return 'andina';
  if([12,18,32].includes(g.pilot))return 'usa-neon';
  if([2,16,19,27,28].includes(g.pilot))return 'europa';
  return 'villera';
}

function selectPersonalTrack(slot,file){
  raceMusicBuffers.delete(slot);
  personalTracks.delete(slot);
  if(soundtrackRequest?.track===slot)soundtrackRequest=null;
  if(!file)return '';
  if(file.size>32*1024*1024)return 'Elegí un archivo de hasta 32 MB.';
  personalTracks.set(slot,file);
  return 'Audio elegido para esta sesión: '+file.name;
}

function duckMusic(duration){
  if(sound)effectDuckUntil=Math.max(effectDuckUntil,sound.currentTime+duration);
}

function retireLoop(remember){
  const loop=soundtrackLoop;
  soundtrackLoop=null;
  if(!loop||!sound)return;
  const at=sound.currentTime;
  if(remember&&loop.source?.buffer){
    soundtrackResume={track:loop.track,offset:(at-loop.started+loop.offset)%loop.source.buffer.duration};
  }
  try{
    loop.gain.gain.cancelScheduledValues(at);
    loop.gain.gain.setTargetAtTime(0,at,remember?.045:.075);
    loop.source.stop(at+(remember?.18:.32));
  }catch{}
}

function startSoundtrack(track){
  const seq=++soundtrackSeq;
  const request={track,seq};
  soundtrackRequest=request;
  if(!raceMusicBuffers.has(track)){
    const local=personalTracks.get(track);
    const bytes=local?local.arrayBuffer():fetch(assetURL('music/'+track+'.mp3')).then(response=>{
      if(!response.ok)throw Error('Pista de música no disponible');
      return response.arrayBuffer();
    });
    const task=bytes.then(data=>sound.decodeAudioData(data)).catch(()=>{
      if(raceMusicBuffers.get(track)===task)raceMusicBuffers.delete(track);
      if(local&&personalTracks.get(track)===local){
        personalTracks.delete(track);
        $('music-status').textContent='El navegador no pudo abrir '+local.name+'. Se usará el fondo original.';
      }
      return null;
    });
    raceMusicBuffers.set(track,task);
  }
  raceMusicBuffers.get(track).then(buffer=>{
    if(!buffer||soundtrackSeq!==seq||soundtrackRequest!==request||muted||mode!=='play')return;
    retireLoop(false);
    const offset=soundtrackResume?.track===track?soundtrackResume.offset:0;
    soundtrackResume=null;
    const source=sound.createBufferSource(), gain=sound.createGain();
    const voiceSpace=sound.createBiquadFilter();
    const presence=sound.createBiquadFilter();
    const bass=sound.createBiquadFilter();
    const compressor=sound.createDynamicsCompressor();
    voiceSpace.type='peaking';voiceSpace.frequency.value=1960;voiceSpace.Q.value=.85;voiceSpace.gain.value=-1.2;
    presence.type='highshelf';presence.frequency.value=3900;presence.gain.value=-.6;
    bass.type='lowshelf';bass.frequency.value=124;
    compressor.threshold.value=-9;compressor.knee.value=10;compressor.ratio.value=2.5;
    compressor.attack.value=.007;compressor.release.value=.16;
    source.buffer=buffer;source.loop=true;
    gain.gain.value=0;
    source.connect(voiceSpace).connect(presence).connect(bass).connect(compressor).connect(gain).connect(sound.destination);
    const started=sound.currentTime;
    soundtrackLoop={source,gain,voiceSpace,presence,bass,track,offset,started,level:0,intensity:-1,speech:false};
    source.start(started,offset);
    source.onended=()=>{
      for(const node of [source,voiceSpace,presence,bass,compressor,gain]){
        try{node.disconnect();}catch{}
      }
    };
  });
}

function driveSoundtrack(g,active){
  if(!sound)return;
  if(g!==musicRun){
    musicRun=g;soundtrackSeq++;retireLoop(false);soundtrackRequest=null;soundtrackResume=null;effectDuckUntil=0;
  }
  if(!active||muted||!g){
    soundtrackSeq++;retireLoop(true);soundtrackRequest=null;
    return;
  }
  if(sound.state!=='running')return;
  const track=raceTrack(g);
  if(soundtrackRequest?.track!==track)startSoundtrack(track);
  const loop=soundtrackLoop;
  if(!loop)return;
  const at=sound.currentTime;
  const speech=typeof isVoiceBusy==='function'?isVoiceBusy():Boolean(playingVoice&&!playingVoice.paused&&!playingVoice.ended);
  const effects=at<effectDuckUntil;
  const boosting=g.driftBoost>0||g.burst>0||g.festivalBoost>0;
  const building=(g.driftWindow>0&&g.driftCharge>.22)||g.combo>=8;
  const intensity=boosting?2:building?1:0;
  const ceiling=personalTracks.has(loop.track)?.205:.235;
  const level=speech?.048:effects?.135:ceiling+intensity*.018;
  if(level!==loop.level){
    loop.level=level;
    loop.gain.gain.setTargetAtTime(level,at,speech?.025:effects?.055:.16);
  }
  if(speech!==loop.speech){
    loop.speech=speech;
    loop.voiceSpace.gain.setTargetAtTime(speech?-9.5:-1.2,at,speech?.030:.16);
  }
  if(intensity!==loop.intensity){
    loop.intensity=intensity;
    loop.presence.gain.setTargetAtTime(-.6+intensity*1.25,at,.15);
    loop.bass.gain.setTargetAtTime(intensity*.95,at,.15);
  }
}
