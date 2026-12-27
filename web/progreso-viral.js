'use strict';

// Sistema de Retención, Metaprogresión, Misiones Diarias, Guardado de Expedición,
// Vibración Háptica y Avatar Propio en Memoria (100 % local y seguro para tiendas).
const PERFIL_KEY = 'gran-carrera.perfil.viral.1';
const EXPEDICION_KEY = 'gran-carrera.expedicion.save.1';

const RANGOS_PILOTO = [
  [0, 'Peatón con Casco'],
  [250, 'Domador de Baches'],
  [700, 'As del Volantazo'],
  [1500, 'Rey del Rebufo'],
  [2800, 'Terror del Peaje'],
  [4600, 'Campeón Sudamericano'],
  [7200, 'Titán Transcontinental'],
  [11000, 'Leyenda Mundial A Fondo']
];

const MEJORAS_GARAGE = [
  { id: 'motor', nombre: 'Turbo Inyección', icono: '⚡', desc: '+4 % vel. punta por nivel', base: 60 },
  { id: 'chasis', nombre: 'Chasis Anti-Bache', icono: '🛡️', desc: '−10 % daño mecánico por nivel', base: 70 },
  { id: 'nitro', nombre: 'Tanque Nitro', icono: '🔥', desc: '+10 % duración de turbo/derrape', base: 65 },
  { id: 'iman', nombre: 'Imán de Fichas', icono: '🧲', desc: 'Atrae fichas cercanas en pista', base: 80 },
  { id: 'armas', nombre: 'Armamento y Cañones', icono: '💥', desc: '+8 % cadencia/alcance · Nv.5 tiro doble', base: 75 }
];

const CATALOGO_MISIONES = [
  { tipo: 'derrapes', meta: 6, premio: 75, texto: 'Hacé 6 derrapes con turbo' },
  { tipo: 'derrapes', meta: 11, premio: 120, texto: 'Encadená 11 derrapes de rally' },
  { tipo: 'impactos', meta: 8, premio: 80, texto: 'Destruí 8 barreras con proyectiles' },
  { tipo: 'impactos', meta: 14, premio: 130, texto: 'Demolé 14 obstáculos a cañonazos' },
  { tipo: 'acciones', meta: 16, premio: 90, texto: 'Sumá 16 acciones limpias de racha' },
  { tipo: 'fichas', meta: 90, premio: 85, texto: 'Juntá 90 fichas en pista' },
  { tipo: 'fichas', meta: 150, premio: 135, texto: 'Recaudá 150 fichas para el Taller' },
  { tipo: 'rivales', meta: 5, premio: 95, texto: 'Hacé 5 pasadas de rebufo a rivales' },
  { tipo: 'tramos', meta: 2, premio: 100, texto: 'Completá 2 tramos sin abandonar' }
];

const PREMIOS_DIARIOS = [40, 60, 85, 110, 140, 180, 260];

let perfil = null;
let vibracionActiva = true;

function cargarPerfil() {
  const base = {
    fichas: 50,
    xp: 0,
    carreras: 0,
    victorias: 0,
    mejorRachaGlobal: 0,
    tuning: { motor: 0, chasis: 0, nitro: 0, iman: 0, armas: 0 },
    misionesDia: -1,
    misiones: [],
    regaloDia: -1,
    regaloRacha: 0,
    regaloDuplicadoDia: -1
  };
  const guardado = load(PERFIL_KEY, null);
  perfil = Object.assign(base, guardado && typeof guardado === 'object' ? guardado : {});
  perfil.tuning = Object.assign({ motor: 0, chasis: 0, nitro: 0, iman: 0, armas: 0 }, perfil.tuning || {});
  vibracionActiva = load('via.haptics', true) !== false;
  sincronizarMisionesHoy();
  return perfil;
}

function estadoRegaloDiario() {
  if (!perfil) cargarPerfil();
  const hoy = day();
  const yaCobrado = perfil.regaloDia === hoy;
  const consecutivo = perfil.regaloDia === hoy - 1;
  const diaActual = yaCobrado
    ? Math.max(1, perfil.regaloRacha || 1)
    : (consecutivo ? ((perfil.regaloRacha || 0) % 7) + 1 : 1);
  const premio = PREMIOS_DIARIOS[(diaActual - 1) % PREMIOS_DIARIOS.length];
  const puedeDuplicar = yaCobrado && perfil.regaloDuplicadoDia !== hoy;
  return { hoy, yaCobrado, diaActual, premio, puedeDuplicar };
}

function reclamarRegaloDiario(duplicar = false) {
  const st = estadoRegaloDiario();
  if (!duplicar) {
    if (st.yaCobrado) return 0;
    perfil.regaloDia = st.hoy;
    perfil.regaloRacha = st.diaActual;
    perfil.fichas += st.premio;
    perfil.xp += 35 + st.diaActual * 10;
    guardarPerfil();
    beep(420, 960, 0.24, 'triangle');
    vibrar([20, 30, 35]);
    renderizarPanelViral();
    return st.premio;
  }
  if (!st.puedeDuplicar) return 0;
  perfil.regaloDuplicadoDia = st.hoy;
  perfil.fichas += st.premio;
  perfil.xp += 25;
  guardarPerfil();
  beep(520, 1120, 0.25, 'triangle');
  vibrar([25, 25, 40]);
  renderizarPanelViral();
  return st.premio;
}

function guardarPerfil() {
  if (perfil) save(PERFIL_KEY, perfil);
}

function rangoActual() {
  let actual = RANGOS_PILOTO[0][1], siguiente = RANGOS_PILOTO[1][0];
  for (let i = 0; i < RANGOS_PILOTO.length; i++) {
    if ((perfil?.xp || 0) >= RANGOS_PILOTO[i][0]) {
      actual = RANGOS_PILOTO[i][1];
      siguiente = RANGOS_PILOTO[i + 1]?.[0] || null;
    }
  }
  return { nombre: actual, siguiente };
}

function costoMejora(item) {
  const nv = perfil?.tuning?.[item.id] || 0;
  return nv >= 5 ? 0 : Math.round(item.base * Math.pow(1.55, nv));
}

function comprarMejoraGarage(id) {
  const item = MEJORAS_GARAGE.find(m => m.id === id);
  if (!item || !perfil) return false;
  const nv = perfil.tuning[id] || 0;
  const costo = costoMejora(item);
  if (nv >= 5 || perfil.fichas < costo) return false;
  perfil.fichas -= costo;
  perfil.tuning[id] = nv + 1;
  perfil.xp += 35;
  guardarPerfil();
  beep(380, 860, 0.16, 'triangle');
  vibrar(22);
  renderizarPanelViral();
  return true;
}

// En duelos con código (#VL...) y en Caos del Día desactivamos las mejoras permanentes
// para garantizar competencia 100 % justa y determinista.
function bonosTuning(g) {
  if (!perfil || g?.target > 0 || g?.featured || g?.legacyRoute) {
    return { vel: 0, blindaje: 1, nitro: 1, imanRadio: 0, cadencia: 1, alcance: 1, doble: false };
  }
  const t = perfil.tuning;
  const nvArmas = t.armas || 0;
  return {
    vel: (t.motor || 0) * 11,
    blindaje: Math.max(0.5, 1 - (t.chasis || 0) * 0.10),
    nitro: 1 + (t.nitro || 0) * 0.10,
    imanRadio: (t.iman || 0) > 0 ? 55 + t.iman * 28 : 0,
    cadencia: Math.max(0.60, 1 - nvArmas * 0.08),
    alcance: 1 + nvArmas * 0.08,
    doble: nvArmas >= 5
  };
}

function sincronizarMisionesHoy() {
  const hoy = day();
  if (perfil.misionesDia === hoy && Array.isArray(perfil.misiones) && perfil.misiones.length === 3) return;
  const rng = random(hoy * 9781 + 1337);
  const copia = [...CATALOGO_MISIONES];
  const elegidas = [];
  while (elegidas.length < 3 && copia.length) {
    const idx = Math.floor(rng() * copia.length);
    const m = copia.splice(idx, 1)[0];
    elegidas.push({ ...m, progreso: 0, cobrada: false });
  }
  perfil.misionesDia = hoy;
  perfil.misiones = elegidas;
  guardarPerfil();
}

function avanzarMision(tipo, cantidad = 1) {
  if (!perfil || cantidad <= 0) return;
  sincronizarMisionesHoy();
  let cambio = false;
  for (const m of perfil.misiones) {
    if (m.tipo === tipo && !m.cobrada && m.progreso < m.meta) {
      m.progreso = Math.min(m.meta, m.progreso + cantidad);
      cambio = true;
    }
  }
  if (cambio) guardarPerfil();
}

function cobrarMision(indice) {
  const m = perfil?.misiones?.[indice];
  if (!m || m.cobrada || m.progreso < m.meta) return false;
  m.cobrada = true;
  perfil.fichas += m.premio;
  perfil.xp += 60;
  guardarPerfil();
  beep(440, 990, 0.22, 'triangle');
  vibrar([18, 30, 28]);
  renderizarPanelViral();
  return true;
}

function liquidarCarreraEnPerfil(g, gano) {
  if (!perfil || !g) return { ganadas: 0, misionesListas: 0 };
  perfil.carreras++;
  if (gano) perfil.victorias++;
  perfil.mejorRachaGlobal = Math.max(perfil.mejorRachaGlobal || 0, g.bestCombo || 0);
  const baseFichas = Math.max(4, g.count || 0) + (gano ? 25 : 5) + Math.floor((g.bestCombo || 0) * 1.5);
  perfil.fichas += baseFichas;
  perfil.xp += (gano ? 55 : 18) + Math.min(80, Math.floor((g.count || 0) * 0.6));
  avanzarMision('derrapes', g.driftTotal || 0);
  avanzarMision('impactos', g.projectileHits || 0);
  avanzarMision('acciones', g.totalActions || 0);
  avanzarMision('fichas', g.count || 0);
  avanzarMision('rivales', g.rivalPasses || 0);
  if (gano) avanzarMision('tramos', 1);
  // Reclamo automático de misiones completadas para máxima satisfacción inmediata
  let bonoMisiones = 0;
  for (const m of perfil.misiones) {
    if (!m.cobrada && m.progreso >= m.meta) {
      m.cobrada = true;
      bonoMisiones += m.premio;
      perfil.xp += 50;
    }
  }
  perfil.fichas += bonoMisiones;
  guardarPerfil();
  renderizarPanelViral();
  return { ganadas: baseFichas, bonoMisiones };
}

function duplicarBotinRecompensa(cantidad) {
  if (!perfil || cantidad <= 0) return;
  perfil.fichas += cantidad;
  perfil.xp += 25;
  guardarPerfil();
  renderizarPanelViral();
}

// Guardado automático de la Expedición Mundial (51 niveles continuos)
function guardarProgresoExpedicion(g) {
  if (!g?.world || g.stage < WORLD_OFFSET) return;
  save(EXPEDICION_KEY, {
    v3: true,
    stage: g.stage,
    tier: g.tier,
    seed: g.seed,
    pilot: g.pilot,
    ride: g.ride,
    worldStartIdx: g.worldStartIdx || 0,
    worldStepsDone: g.worldStepsDone || 0,
    worldLap: g.worldLap || 1,
    hearts: g.hearts,
    maxHearts: g.maxHearts,
    oil: g.oil,
    front: g.front,
    tires: g.tires,
    fuel: g.fuel,
    poorFuel: g.poorFuel,
    wear: g.wear,
    gun: g.gun,
    gold: g.gold,
    cash: g.cash,
    count: g.count,
    bestCombo: g.bestCombo,
    ts: Date.now()
  });
}

function borrarProgresoExpedicion() {
  try { localStorage.removeItem(EXPEDICION_KEY); } catch {}
}

function leerProgresoExpedicion() {
  const p = load(EXPEDICION_KEY, null);
  if (!p || typeof p.stage !== 'number' || p.stage < WORLD_OFFSET || p.stage >= DISTRICTS.length) return null;
  if (!p.v3 && p.ride === 4) {
    p.ride = typeof SIGNATURE_RIDE === 'number' ? SIGNATURE_RIDE : 8;
    p.v3 = true;
  }
  return p;
}

function vibrar(patron) {
  if (!vibracionActiva || !navigator.vibrate) return;
  try { navigator.vibrate(patron); } catch {}
}

// Mapa de palabras clave para auto-asignar packs locales de fotos en memoria a los 42 pilotos
const AVATAR_KEYWORDS = [
  [0, ['MILEI', 'LEON', 'PELUCA', 'MOTOSIERRA']],
  [1, ['MESSI', 'PULGA', 'LEO10']],
  [2, ['CRISTIANO', 'CR7', 'BICHO', 'RONALDO']],
  [3, ['TRUMP', 'DONALD']],
  [4, ['PAPA', 'FRANCISCO']],
  [5, ['CARTES', 'HC', 'TABACO']],
  [6, ['LULA', 'BRASIL']],
  [7, ['SANTI', 'PENA', 'PEÑA', 'TERERE']],
  [8, ['BUKELE', 'NAYIB']],
  [9, ['BIZARRAP', 'BZRP']],
  [10, ['SHAKIRA', 'LOBA']],
  [11, ['TAYLOR', 'SWIFT']],
  [12, ['MUSK', 'ELON', 'TESLA']],
  [13, ['BADBUNNY', 'BAD BUNNY', 'CONEJO']],
  [14, ['EVO', 'ANDINO', 'CHASKI']],
  [15, ['MADURO', 'BIGOTE']],
  [16, ['PUTIN', 'OSO', 'RUSIA']],
  [17, ['MARIO', 'FONTANERO', 'TUERCA']],
  [18, ['IBAI', 'CUAC', 'STREAMER']],
  [19, ['MBAPPE', 'TORTUGA', 'KYLIAN']],
  [20, ['PELE', 'O REI', 'REY']],
  [21, ['MARADONA', 'DIEGO', 'D10S']],
  [22, ['RONALDINHO', 'DINHO', 'GAUCHO']],
  [23, ['DIBU', 'MARTINEZ', 'ARQUERO']],
  [24, ['COLAPINTO', 'FRANCO', '43']],
  [25, ['KAROL', 'BICHOTA', 'BACHETA']],
  [26, ['PESO PLUMA', 'PESOPLUMA', 'PLUMA']],
  [27, ['HAALAND', 'VIKINGO', 'ERLING']],
  [28, ['BEAN', 'POROTO', 'MRBEAN']],
  [29, ['SPEED', 'SPREEN', 'STREAM']],
  [30, ['WANDA', 'CHISME', 'COMADRE', 'MORIA']],
  [31, ['ENCISO', 'ALMIRON', 'CHILAVERT', 'ALBIRROJO', 'PARAGUAY']],
  [32, ['TOM CRUISE', 'CRUISE', 'DOBLE', 'MISION']],
  [33, ['TONITO', 'TOÑITO', 'SHOWMAN', 'FARANDULA']],
  [34, ['PATY', 'ORUE', 'DIVA', 'KCHAK', 'MARILINA', 'NADIA']],
  [35, ['FEID', 'FERXXO', 'FERXO', 'PARCE']],
  [36, ['WESTCOL', 'KICK', 'COSCU']],
  [37, ['NODAL', 'FORAJIDO', 'MARIACHI']],
  [38, ['DYBALA', 'JOYA', 'PAULO']],
  [39, ['FORT', 'RICARDO', 'MAIAME', 'COMANDANTE']],
  [40, ['RIQUELME', 'ROMAN', 'MATE']],
  [41, ['ZUCKERBERG', 'ZUKERBER', 'MARK', 'META']]
];

function recortarImagenCircular(archivo) {
  return new Promise((resolve, reject) => {
    if (!archivo || archivo.size > 15 * 1024 * 1024) {
      reject(new Error('size'));
      return;
    }
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const recorte = document.createElement('canvas');
      recorte.width = recorte.height = 256;
      const ctx = recorte.getContext('2d');
      const lado = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - lado) / 2;
      const sy = (img.naturalHeight - lado) * 0.28;
      ctx.save();
      ctx.beginPath();
      ctx.arc(128, 128, 120, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, sx, Math.max(0, sy), lado, lado, 8, 8, 240, 240);
      ctx.restore();
      ctx.strokeStyle = '#ffce62';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(128, 128, 120, 0, Math.PI * 2);
      ctx.stroke();
      URL.revokeObjectURL(url);
      const finalImg = new Image();
      finalImg.onload = () => resolve(finalImg);
      finalImg.onerror = () => reject(new Error('decode'));
      finalImg.src = recorte.toDataURL('image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('read'));
    };
    img.src = url;
  });
}

function detectarSlotPorNombre(nombreArchivo) {
  const limpio = String(nombreArchivo || '').toUpperCase().replace(/\.[^.]+$/, '');
  const numDirecto = /^(\d{1,2})(?:\b|[-_ ])/.exec(limpio);
  if (numDirecto) {
    const idx = Number(numDirecto[1]);
    if (idx >= 0 && idx < RUNNERS.length) return idx;
  }
  for (const [slot, claves] of AVATAR_KEYWORDS) {
    if (slot < RUNNERS.length && claves.some(k => limpio.includes(k))) return slot;
  }
  for (let i = 0; i < RUNNERS.length; i++) {
    const tokens = RUNNERS[i].name.toUpperCase().split(/\s+/).filter(w => w.length >= 4);
    if (tokens.some(t => limpio.includes(t))) return i;
  }
  return -1;
}

// Avatar fotográfico local en sesión (100 % en memoria del usuario, sin subirse a servidores)
function cargarAvatarPropio(archivo, pilotoActual, alTerminar) {
  if (!window.customAvatarMap) window.customAvatarMap = new Map();
  if (!archivo) {
    window.customAvatarMap.clear();
    window.customAvatarImage = null;
    window.customAvatarSlot = -1;
    if (alTerminar) alTerminar('');
    return;
  }
  recortarImagenCircular(archivo).then(finalImg => {
    window.customAvatarMap.set(pilotoActual, finalImg);
    window.customAvatarImage = finalImg;
    window.customAvatarSlot = pilotoActual;
    const botonPiloto = $('roster')?.children?.[pilotoActual]?.querySelector('img');
    if (botonPiloto) botonPiloto.src = finalImg.src;
    if (alTerminar) alTerminar('¡Tu foto quedó activa en ' + RUNNERS[pilotoActual].name + ' para esta sesión!');
  }).catch(err => {
    if (alTerminar) alTerminar(err?.message === 'size' ? 'Elegí una imagen menor a 15 MB.' : 'No se pudo leer esa imagen.');
  });
}

async function cargarPackAvatares(archivos, pilotoActual, alTerminar) {
  if (!archivos || !archivos.length) return;
  if (!window.customAvatarMap) window.customAvatarMap = new Map();
  let asignados = 0;
  let libreCursor = 0;
  for (const archivo of archivos) {
    if (!archivo.type.startsWith('image/')) continue;
    try {
      const img = await recortarImagenCircular(archivo);
      let slot = detectarSlotPorNombre(archivo.name);
      if (slot < 0) {
        if (archivos.length === 1) slot = pilotoActual;
        else {
          while (libreCursor < RUNNERS.length && window.customAvatarMap.has(libreCursor)) libreCursor++;
          slot = libreCursor < RUNNERS.length ? libreCursor++ : pilotoActual;
        }
      }
      window.customAvatarMap.set(slot, img);
      const botonPiloto = $('roster')?.children?.[slot]?.querySelector('img');
      if (botonPiloto) botonPiloto.src = img.src;
      asignados++;
    } catch {}
  }
  if (alTerminar) {
    alTerminar(asignados > 0
      ? `¡Pack cargado en memoria! ${asignados} foto${asignados === 1 ? '' : 's'} asignada${asignados === 1 ? '' : 's'} a tus pilotos.`
      : 'No se encontraron imágenes válidas en la selección.');
  }
}

function renderizarPanelViral() {
  if (!perfil) cargarPerfil();
  const badge = $('career-summary');
  if (badge) {
    const r = rangoActual();
    badge.textContent = `🏆 ${r.nombre} · 💰 ${perfil.fichas} fichas` +
      (r.siguiente ? ` · XP ${perfil.xp}/${r.siguiente}` : ` · XP ${perfil.xp}`);
  }
  const giftBox = $('daily-gift-box');
  if (giftBox) {
    const st = estadoRegaloDiario();
    const adOk = typeof Anuncios !== 'undefined' && Anuncios.disponible;
    if (!st.yaCobrado) {
      giftBox.hidden = false;
      giftBox.innerHTML = '';
      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'gift-btn';
      claimBtn.textContent = `🎁 Regalo Día ${st.diaActual}/7 · Cobrar +${st.premio} 💰 gratis`;
      claimBtn.onclick = () => {
        const won = reclamarRegaloDiario(false);
        if (won && $('invite')) $('invite').textContent = `🎉 ¡Regalo Día ${st.diaActual}/7 cobrado! +${won} fichas al Taller.`;
      };
      giftBox.append(claimBtn);
    } else if (st.puedeDuplicar && adOk) {
      giftBox.hidden = false;
      giftBox.innerHTML = '';
      const dblGift = document.createElement('button');
      dblGift.type = 'button';
      dblGift.className = 'rewarded-btn';
      dblGift.textContent = `🎬 Ver anuncio · Duplicar regalo del Día ${st.diaActual} (+${st.premio} 💰 extra)`;
      dblGift.onclick = async () => {
        dblGift.disabled = true;
        const ok = await Anuncios.recompensa(`Regalo Día ${st.diaActual} ×2 (+${st.premio} fichas)`);
        dblGift.disabled = false;
        if (ok) {
          const won = reclamarRegaloDiario(true);
          if (won && $('invite')) $('invite').textContent = `🔥 ¡Regalo duplicado! +${won} fichas extra acreditadas.`;
        }
      };
      giftBox.append(dblGift);
    } else {
      giftBox.hidden = true;
    }
  }
  const contBtn = $('continue-expedition');
  if (contBtn) {
    const exp = leerProgresoExpedicion();
    contBtn.hidden = !exp || !railScene;
    if (exp && railScene) {
      const z = DISTRICTS[exp.stage];
      const vuelta = (exp.worldLap || 1) > 1 ? ` · Vuelta ${exp.worldLap}` : '';
      contBtn.textContent = `▶ Continuar Expedición · Nivel ${z.index + 1}/${WORLD_STAGES.length} (${z.name}${vuelta})`;
    }
  }
  const tuningBox = $('garage-upgrades');
  if (tuningBox) {
    const nodos = MEJORAS_GARAGE.map(item => {
      const nv = perfil.tuning[item.id] || 0;
      const costo = costoMejora(item);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-btn';
      btn.disabled = nv >= 5 || perfil.fichas < costo;
      btn.innerHTML = `<strong>${item.icono} ${item.nombre} · Nv.${nv}/5</strong><small>${item.desc} · ${nv >= 5 ? 'MÁXIMO' : costo + ' fichas'}</small>`;
      btn.onclick = () => comprarMejoraGarage(item.id);
      return btn;
    });
    tuningBox.replaceChildren(...nodos);
  }
  const missionBox = $('daily-missions');
  if (missionBox) {
    sincronizarMisionesHoy();
    const filas = perfil.misiones.map((m, idx) => {
      const div = document.createElement('div');
      div.className = 'mission-item' + (m.cobrada ? ' done' : '');
      const listoParaCobrar = !m.cobrada && m.progreso >= m.meta;
      div.innerHTML = `<span>${m.cobrada ? '✅' : '🎯'} ${m.texto} (${m.progreso}/${m.meta})</span>`;
      if (listoParaCobrar) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = `+${m.premio} 💰`;
        b.onclick = () => cobrarMision(idx);
        div.append(b);
      } else {
        const tag = document.createElement('small');
        tag.textContent = m.cobrada ? 'Cobrada' : `+${m.premio} 💰`;
        div.append(tag);
      }
      return div;
    });
    missionBox.replaceChildren(...filas);
  }
}
