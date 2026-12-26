'use strict';

// Generador de voces parófonas/satíricas originales y alertas regionales de desastres/aduana
// usando Piper TTS (es_MX-ald-medium, Unlicense) + MP3 encoder local.
// 100 % originales, sin muestrear voces reales ni copiar frases registradas.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const VOICE_DIR = path.resolve(__dirname, '..', 'web', 'voice');
const CACHE_DIR = path.join(os.tmpdir(), 'gran-carrera-piper-cache');

const MODEL_ONNX = path.join(CACHE_DIR, 'es_MX-ald-medium.onnx');
const MODEL_CLEAN_JSON = path.join(CACHE_DIR, 'es_MX-ald-medium.onnx.json');

function findPiperExe(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const hit = findPiperExe(full);
      if (hit) return hit;
    } else if (entry.name.toLowerCase() === 'piper.exe') {
      return full;
    }
  }
  return null;
}

function toAsciiJson(obj) {
  return JSON.stringify(obj).replace(/[\u0080-\uffff]/g, ch =>
    '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')
  );
}

function readWavPcm16(wavPath) {
  const buf = fs.readFileSync(wavPath);
  const sampleRate = buf.readUInt32LE(24);
  let pos = 12;
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    if (id === 'data') {
      const pcm = new Int16Array(Math.floor(size / 2));
      for (let i = 0; i < pcm.length; i++) pcm[i] = buf.readInt16LE(pos + 8 + i * 2);
      return { sampleRate, pcm };
    }
    pos += 8 + size + (size % 2);
  }
  throw new Error('WAV sin bloque data: ' + wavPath);
}

function trimAndNormalize(pcm, sampleRate, addChirp = false) {
  let start = 0, end = pcm.length - 1;
  while (start < end && Math.abs(pcm[start]) < 260) start++;
  while (end > start && Math.abs(pcm[end]) < 260) end--;
  start = Math.max(0, start - Math.floor(sampleRate * 0.015));
  end = Math.min(pcm.length - 1, end + Math.floor(sampleRate * 0.04));

  const trimmed = pcm.subarray(start, end + 1);
  let peak = 1;
  for (let i = 0; i < trimmed.length; i++) peak = Math.max(peak, Math.abs(trimmed[i]));
  const gain = Math.min(2.6, 29500 / peak);

  const chirpLen = addChirp ? Math.floor(sampleRate * 0.028) : 0;
  const out = new Int16Array(chirpLen + trimmed.length);
  for (let i = 0; i < chirpLen; i++) {
    const t = i / sampleRate;
    const env = Math.sin((i / chirpLen) * Math.PI);
    const freq = 1020 + 480 * (i / chirpLen);
    out[i] = Math.round(Math.sin(2 * Math.PI * freq * t) * env * 6200);
  }
  for (let i = 0; i < trimmed.length; i++) {
    out[chirpLen + i] = Math.max(-32767, Math.min(32767, Math.round(trimmed[i] * gain)));
  }
  return out;
}

// Nuevas alertas de desastres naturales / fronteras + frases parófonas virales de pilotos
const CLIPS = [
  // Alertas de desastres regionales y aduana
  ['jaque-raudal', '¡Jaque, raudal!', 0.85, true],
  ['jaque-catarata', '¡Jaque, catarata!', 0.85, true],
  ['jaque-derrumbe', '¡Jaque, derrumbe!', 0.85, true],
  ['jaque-aduana', '¡Jaque, aduana!', 0.86, true],

  // Voces parófonas actualizadas para arquetipos icónicos ya existentes (0..22)
  ['1-0', '¡Andá pa la asada, globo! ¡Dejame el carril libre!', 0.90, false],
  ['1-3', '¡Qué mirás el retrovisor, globo!', 0.90, false],
  ['2-0', '¡Siuuuuper turbo en la recta!', 0.86, false],
  ['3-0', '¡Afuera los baches, viva el derrape!', 0.88, false],
  ['7-0', '¡Bbb...ueno, muchachos! ¡Con tereré vamos a andar mucho mejor!', 0.94, false],
  ['7-3', '¡Bbb...ueno, ahí va el hielo de tereré!', 0.92, false],
  ['9-0', '¡Sesión cincuenta y uno, dale ritmo al motor!', 0.90, false],
  ['11-0', '¡Las pilotos ya no frenan, las pilotos facturan fichas!', 0.90, false],
  ['12-0', '¡A órbita baja sin pasar por la gomería!', 0.90, false],
  ['18-0', '¡El mejor derrape de la historia, todos lo dicen, tremendo!', 0.92, false],

  // 10 Nuevos Pilotos Satíricos Pro (slots 23..32) — intro (0), mitad (1), victoria (2), disparo (3)
  // 23: El Guante Dibuja (arquero bailarín)
  ['23-0', '¡Mirá que te como el carril, hermano!', 0.88, false],
  ['23-1', '¡Bailecito en la curva y atajada al bache!', 0.90, false],
  ['23-2', '¡Atajamos el trofeo y bailamos en el podio!', 0.90, false],
  ['23-3', '¡Guantazo volador, mirá cómo te como!', 0.88, false],

  // 24: El Pibe del Alerón (joven fenómeno de fórmula)
  ['24-0', '¡Me dijeron frená un poco y metí quinta a fondo!', 0.86, false],
  ['24-1', '¡Che, qué lindo derrapa este mate sobre ruedas!', 0.88, false],
  ['24-2', '¡Pole position, vuelta rápida y un mate para el equipo!', 0.88, false],
  ['24-3', '¡Alerón exprés a trescientos por hora!', 0.86, false],

  // 25: La Reina Bacheta (estrella pop urbana)
  ['25-0', '¡La Bacheta en pista, brillando en cada curva!', 0.90, false],
  ['25-1', '¡Mañana será más rápido todavía!', 0.90, false],
  ['25-2', '¡Bacheta campeona, suban el volumen del podio!', 0.90, false],
  ['25-3', '¡Corazón turbo para despejar la ruta!', 0.88, false],

  // 26: El Compa Pluma Veloz (corrido tumbado)
  ['26-0', '¡Compa, qué le parece ese derrape tumbado!', 0.90, false],
  ['26-1', '¡Que suene la trompeta en plena recta!', 0.90, false],
  ['26-2', '¡Puro corrido veloz y copa para el compa!', 0.90, false],
  ['26-3', '¡Ahí te va el tumbado de oro, compa!', 0.88, false],

  // 27: El Vikingo del Gol (androide nórdico del área)
  ['27-0', '¡Modo androide activado! ¡Meta en la mira!', 0.92, false],
  ['27-1', '¡Sin sudar, pura potencia nórdica!', 0.92, false],
  ['27-2', '¡Tres goles y un récord de pista, misión cumplida!', 0.92, false],
  ['27-3', '¡Cañonazo vikingo directo a la barrera!', 0.88, false],

  // 28: Mr. Poroto (comediante británico en cochecito verde)
  ['28-0', '¡Mmm… poroto! ¡Eh… cuidado con el sillón del techo!', 0.96, false],
  ['28-1', '¡Oh, no, el freno! ¡Bueno, aceleremos entonces!', 0.96, false],
  ['28-2', '¡Ajá! ¡Ganó el cochecito verde con el osito!', 0.94, false],
  ['28-3', '¡Osito volador al rescate!', 0.92, false],

  // 29: El Rey del Stream (streamer verde neón hiperactivo)
  ['29-0', '¡Chat, pongan F por los baches! ¡Así de fácil!', 0.84, false],
  ['29-1', '¡Clipéalo, clipéalo que fue derrape legendario!', 0.84, false],
  ['29-2', '¡Cien mil conectados viendo esta victoria, así de fácil!', 0.85, false],
  ['29-3', '¡Teclado gamer volando por el carril!', 0.85, false],

  // 30: La Comadre del Chisme (diva viral paraguaya/rioplatense)
  ['30-0', '¡Nde bárbaro, nena! ¡Acelerá que se enfría el chisme!', 0.88, false],
  ['30-1', '¡Escándalo total en el carril central!', 0.88, false],
  ['30-2', '¡La comadre llegó primera y ya es tendencia!', 0.88, false],
  ['30-3', '¡Micrófono del escándalo a fondo!', 0.88, false],

  // 31: El Rayo Albirrojo (crack paraguayo + humor viral)
  ['31-0', '¡Bbb...ueno, alegría total! ¡Chipa caliente y pie a fondo!', 0.88, false],
  ['31-1', '¡Pura garra guaraní en cada adelantamiento!', 0.88, false],
  ['31-2', '¡Golazo en la meta y fiesta albirroja!', 0.88, false],
  ['31-3', '¡Pelotazo albirrojo con olor a chipa!', 0.88, false],

  // 32: El Doble de Acción (héroe de cine de acción sin dobles)
  ['32-0', '¡Sin dobles de riesgo! ¡Despegamos a velocidad supersónica!', 0.88, false],
  ['32-1', '¡Misión imposible? ¡Eso era antes del turbo!', 0.88, false],
  ['32-2', '¡Corte y queda! ¡Toma perfecta en primer lugar!', 0.88, false],
  ['32-3', '¡Claqueta supersónica en camino!', 0.88, false]
];

async function main() {
  const piperExe = findPiperExe(path.join(CACHE_DIR, 'piper'));
  if (!piperExe) throw new Error('Ejecutá primero tools/generar-voces-jaque.cjs para preparar Piper.');
  const lameEntry = path.join(CACHE_DIR, 'lame-pkg', 'node_modules', '@breezystack', 'lamejs', 'dist', 'lamejs.js');
  const lameMod = await import(pathToFileURL(lameEntry).href);
  const Mp3Encoder = lameMod.Mp3Encoder || lameMod.default?.Mp3Encoder || globalThis.lamejs?.Mp3Encoder;
  if (!Mp3Encoder) throw new Error('No se encontró Mp3Encoder en ' + lameEntry);

  fs.mkdirSync(VOICE_DIR, { recursive: true });
  for (const [name, phrase, lengthScale, addChirp] of CLIPS) {
    const tmpWav = path.join(CACHE_DIR, `${name}.wav`);
    const payload = toAsciiJson({ text: phrase, output_file: tmpWav }) + '\n';
    const res = spawnSync(piperExe, [
      '--model', MODEL_ONNX,
      '--config', MODEL_CLEAN_JSON,
      '--json-input',
      '--length_scale', String(lengthScale),
      '--noise_scale', '0.52',
      '--noise_w', '0.68'
    ], {
      input: payload,
      encoding: 'utf8',
      cwd: path.dirname(piperExe),
      windowsHide: true
    });
    if (res.status !== 0 || !fs.existsSync(tmpWav)) {
      throw new Error(`Piper falló en ${name}: ${res.stderr || res.stdout}`);
    }
    const { sampleRate, pcm } = readWavPcm16(tmpWav);
    const finalPcm = trimAndNormalize(pcm, sampleRate, addChirp);
    const enc = new Mp3Encoder(1, sampleRate, 64);
    const chunks = [];
    for (let i = 0; i < finalPcm.length; i += 1152) {
      const data = enc.encodeBuffer(finalPcm.subarray(i, i + 1152));
      if (data.length) chunks.push(Buffer.from(data));
    }
    const tail = enc.flush();
    if (tail.length) chunks.push(Buffer.from(tail));
    const mp3Buf = Buffer.concat(chunks);
    fs.writeFileSync(path.join(VOICE_DIR, `${name}.mp3`), mp3Buf);
    // Para el slot 4 (monedas/taller), si es un piloto nuevo 23..32 creamos alias ligero desde -1
    if (/^(2[3-9]|3[0-2])-1$/.test(name)) {
      const slot = name.split('-')[0];
      fs.writeFileSync(path.join(VOICE_DIR, `${slot}-4.mp3`), mp3Buf);
    }
    console.log(`  OK ${name}.mp3 (${(mp3Buf.length / 1024).toFixed(1)} KB) -> "${phrase}"`);
  }
  console.log(`\n¡${CLIPS.length} voces parófonas y alertas generadas con éxito!`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
