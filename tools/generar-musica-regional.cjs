'use strict';

// Generador 100 % original y libre de derechos de pistas regionales pegajosas (MP3)
// para los 51 niveles de Gran Carrera · A Fondo:
// polca (Paraguay), villera (Argentina/Uruguay), samba (Brasil), andina (Andes),
// caribe (Colombia/Caribe/Centroamérica), corrido (México), usa-neon (EE. UU.), europa (Europa/Siberia).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const OUT_DIR = path.resolve(__dirname, '..', 'web', 'music');
const CACHE_DIR = path.join(os.tmpdir(), 'gran-carrera-piper-cache');
const SR = 22050;

const midi = n => 440 * Math.pow(2, (n - 69) / 12);

// PRNG determinista para percusión/hi-hat/güiro limpio
let rngState = 1337;
function rand() {
  rngState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0;
  return (rngState / 4294967296) * 2 - 1;
}

function addKick(buf, startSec, amp = 0.55, startHz = 138, endHz = 44, dur = 0.16) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(dur * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const idx = s0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / len;
    const hz = endHz + (startHz - endHz) * Math.exp(-t * 9.5);
    phase += (2 * Math.PI * hz) / SR;
    const env = Math.pow(1 - t, 1.8);
    const click = i < 70 ? (1 - i / 70) * 0.28 : 0;
    buf[idx] += (Math.sin(phase) * env + click) * amp;
  }
}

function addSnare(buf, startSec, amp = 0.34, dur = 0.13, toneHz = 195) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(dur * SR);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const idx = s0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / len;
    phase += (2 * Math.PI * toneHz * (1 - t * 0.35)) / SR;
    const body = Math.sin(phase) * Math.exp(-t * 14) * 0.55;
    const noise = rand() * Math.exp(-t * 8.5) * 0.72;
    buf[idx] += (body + noise) * amp;
  }
}

function addHat(buf, startSec, amp = 0.16, dur = 0.045) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(dur * SR);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const idx = s0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / len;
    const n = rand();
    const hp = n - prev * 0.85;
    prev = n;
    buf[idx] += hp * Math.exp(-t * 11) * amp;
  }
}

function addGuiro(buf, startSec, amp = 0.22, dur = 0.11) {
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(dur * SR);
  let prev = 0;
  for (let i = 0; i < len; i++) {
    const idx = s0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / len;
    const teeth = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 16);
    const n = rand();
    const hp = n - prev * 0.78;
    prev = n;
    const env = Math.sin(t * Math.PI);
    buf[idx] += hp * teeth * env * amp;
  }
}

function addNote(buf, startSec, durSec, noteMidi, opts = {}) {
  if (noteMidi == null) return;
  const {
    amp = 0.26,
    wave = 'saw',
    attack = 0.012,
    release = 0.05,
    detune = 0,
    vibrato = 0,
    bright = 0.75
  } = opts;
  const s0 = Math.floor(startSec * SR);
  const len = Math.floor(durSec * SR);
  const baseHz = midi(noteMidi);
  let p1 = 0, p2 = 0, lp = 0;
  const alpha = Math.min(0.95, Math.max(0.08, bright));

  for (let i = 0; i < len; i++) {
    const idx = s0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const sec = i / SR;
    const vib = vibrato ? 1 + Math.sin(2 * Math.PI * 5.8 * sec) * vibrato : 1;
    const hz1 = baseHz * vib;
    const hz2 = hz1 * (1 + detune);
    p1 += hz1 / SR;
    p2 += hz2 / SR;
    const f1 = p1 - Math.floor(p1);
    const f2 = p2 - Math.floor(p2);

    let s = 0;
    if (wave === 'sine') {
      s = Math.sin(f1 * 2 * Math.PI);
    } else if (wave === 'tri') {
      s = 4 * Math.abs(f1 - 0.5) - 1;
    } else if (wave === 'square') {
      s = (f1 < 0.5 ? 1 : -1) * 0.65 + (f2 < 0.35 ? 1 : -1) * 0.35;
    } else if (wave === 'harp') {
      // Arpa paraguaya brillante con armónicos decaídos
      const decay = Math.exp(-sec * 5.2);
      s = (Math.sin(f1 * 2 * Math.PI) * 0.65 +
           Math.sin(f1 * 4 * Math.PI) * 0.30 * decay +
           Math.sin(f1 * 6 * Math.PI) * 0.14 * decay * decay);
    } else if (wave === 'brass') {
      const saw = (2 * f1 - 1) * 0.65 + (2 * f2 - 1) * 0.35;
      s = Math.tanh(saw * 1.9);
    } else if (wave === 'panpipe') {
      const breath = rand() * 0.08 * Math.exp(-sec * 6);
      s = Math.sin(f1 * 2 * Math.PI) * 0.8 + Math.sin(f1 * 6 * Math.PI) * 0.16 + breath;
    } else {
      // saw + sub-detune
      s = (2 * f1 - 1) * 0.62 + (2 * f2 - 1) * 0.38;
    }

    lp = lp + alpha * (s - lp);
    const att = sec < attack ? sec / attack : 1;
    const rem = durSec - sec;
    const rel = rem < release ? Math.max(0, rem / release) : 1;
    const pluck = wave === 'harp' ? Math.exp(-sec * 3.8) : 1;
    buf[idx] += lp * att * rel * pluck * amp;
  }
}

function addChord(buf, startSec, durSec, notes, opts = {}) {
  const per = (opts.amp || 0.18) / Math.max(1, notes.length);
  for (const n of notes) addNote(buf, startSec, durSec, n, { ...opts, amp: per });
}

function renderPolca() {
  // Polca Paraguaya 6/8 acelerada (168 BPM en pulso ternario, 16 compases = ~17.1s loop exacto)
  const step = 60 / 168 / 2; // corchea en 6/8 (6 por compás)
  const bars = 16;
  const totalSec = bars * 6 * step;
  const buf = new Float32Array(Math.floor(totalSec * SR));
  // Progresión alegre en Sol Mayor: G - D7 - D7 - G | G - C - D7 - G
  const prog = [
    { bass: 43, alt: 50, chord: [55, 59, 62] },
    { bass: 50, alt: 45, chord: [57, 62, 66] },
    { bass: 50, alt: 45, chord: [57, 60, 66] },
    { bass: 43, alt: 50, chord: [55, 59, 62] },
    { bass: 43, alt: 50, chord: [55, 59, 62] },
    { bass: 48, alt: 43, chord: [55, 60, 64] },
    { bass: 50, alt: 45, chord: [57, 62, 66] },
    { bass: 43, alt: 50, chord: [55, 59, 62] }
  ];
  const melA = [
    74, 76, 79, 78, 76, 74,  76, 74, 72, 69, null, 74,
    72, 74, 76, 74, 72, 69,  71, 74, 79, null, 74, 76,
    79, 81, 83, 81, 79, 76,  79, 76, 72, 76, 79, 81,
    78, 76, 74, 72, 69, 74,  79, null, 74, 79, null, null
  ];
  const melB = [
    83, 81, 79, 83, 81, 79,  81, 78, 74, 78, 81, null,
    81, 79, 78, 76, 74, 72,  74, 79, 83, null, 79, 76,
    79, 83, 86, 83, 79, 76,  84, 81, 79, 76, 72, 76,
    78, 81, 84, 81, 78, 74,  79, 83, 79, null, 74, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 8];
    const t0 = b * 6 * step;
    // Síncopa clásica de Polca Paraguaya (bajo en 1 y 4 / 3-contra-2)
    addKick(buf, t0, 0.45, 118, 44, 0.14);
    addKick(buf, t0 + 3 * step, 0.36, 110, 46, 0.12);
    addSnare(buf, t0 + 2 * step, 0.24, 0.09, 230);
    addSnare(buf, t0 + 5 * step, 0.28, 0.10, 220);
    for (let s = 0; s < 6; s++) addHat(buf, t0 + s * step, s % 3 === 0 ? 0.14 : 0.08);

    // Bajo de polca (3 contra 2)
    addNote(buf, t0, step * 1.9, h.bass, { wave: 'tri', amp: 0.34, bright: 0.45 });
    addNote(buf, t0 + 2 * step, step * 1.8, h.alt, { wave: 'tri', amp: 0.30, bright: 0.45 });
    addNote(buf, t0 + 4 * step, step * 1.8, h.bass + 7, { wave: 'tri', amp: 0.28, bright: 0.45 });

    // Arpa paraguaya arpegiada rápida
    for (let s = 0; s < 6; s++) {
      const n = h.chord[s % 3] + (s >= 3 ? 12 : 0);
      addNote(buf, t0 + s * step, step * 1.6, n, { wave: 'harp', amp: 0.16, bright: 0.85 });
    }
    // Acorde rasgueado en contratiempo
    addChord(buf, t0 + step, step * 0.9, h.chord, { wave: 'harp', amp: 0.14 });
    addChord(buf, t0 + 4 * step, step * 0.9, h.chord, { wave: 'harp', amp: 0.14 });

    // Melodía principal (Arpa + Acordeón/Brass alegre)
    const mel = b < 8 ? melA : melB;
    for (let s = 0; s < 6; s++) {
      const n = mel[(b % 8) * 6 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 0.95, n, { wave: 'brass', amp: 0.20, detune: 0.005, bright: 0.72, vibrato: 0.004 });
        addNote(buf, t0 + s * step, step * 1.15, n, { wave: 'harp', amp: 0.14, bright: 0.9 });
      }
    }
  }
  return buf;
}

function renderVillera() {
  // Cumbia Villera Argentina (108 BPM, 16 pasos/compás, 8 compases = ~17.7s)
  const step = 60 / 108 / 4;
  const bars = 8;
  const buf = new Float32Array(Math.floor(bars * 16 * step * SR));
  // Progresión menor pegajosa: Am - F - C - G (x2)
  const prog = [
    { root: 45, triad: [57, 60, 64] },
    { root: 41, triad: [53, 57, 60] },
    { root: 48, triad: [60, 64, 67] },
    { root: 43, triad: [55, 59, 62] }
  ];
  // Riff clásico de teclado/keytar cumbia villera (100 % original)
  const riffA = [
    69, null, 72, 76, null, 74, 72, 71, 69, null, 72, null, 76, null, 74, null,
    65, null, 69, 72, null, 71, 69, 67, 65, null, 69, null, 72, null, 71, null,
    72, null, 76, 79, null, 76, 74, 72, 74, null, 76, null, 79, null, 76, null,
    71, null, 74, 79, null, 76, 74, 71, 67, null, 71, 74, 76, null, 74, null
  ];
  const riffB = [
    81, null, 79, 76, 79, null, 76, 72, 76, null, 74, 72, 69, null, 72, 76,
    77, null, 76, 72, 76, null, 72, 69, 72, null, 71, 69, 65, null, 69, 72,
    79, null, 76, 79, 81, null, 79, 76, 74, null, 76, 79, 76, null, 74, 72,
    74, 76, 79, null, 76, 74, 71, null, 74, 71, 67, null, 71, 74, 76, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 4];
    const t0 = b * 16 * step;
    // Bombo cumbiero + güiro constante + timbal/snare
    for (let q = 0; q < 4; q++) {
      addKick(buf, t0 + q * 4 * step, 0.56, 130, 46, 0.16);
      addGuiro(buf, t0 + (q * 4 + 2) * step, 0.25, 0.12);
      addGuiro(buf, t0 + (q * 4 + 3) * step, 0.14, 0.06);
      addHat(buf, t0 + q * 4 * step, 0.11);
      if (q === 1 || q === 3) addSnare(buf, t0 + q * 4 * step, 0.28, 0.11, 210);
    }
    // Bajo tumbao cumbiero: 1, 4, 7 (octava/quinta)
    addNote(buf, t0, step * 2.5, h.root, { wave: 'tri', amp: 0.42, bright: 0.4 });
    addNote(buf, t0 + 3 * step, step * 2.2, h.root + 7, { wave: 'tri', amp: 0.36, bright: 0.4 });
    addNote(buf, t0 + 6 * step, step * 2.0, h.root + 12, { wave: 'tri', amp: 0.34, bright: 0.45 });
    addNote(buf, t0 + 8 * step, step * 2.5, h.root, { wave: 'tri', amp: 0.42, bright: 0.4 });
    addNote(buf, t0 + 11 * step, step * 2.2, h.root + 7, { wave: 'tri', amp: 0.36, bright: 0.4 });
    addNote(buf, t0 + 14 * step, step * 1.8, h.root + 12, { wave: 'tri', amp: 0.34, bright: 0.45 });

    // Acorde rítmico "changa-changa" en contratiempo
    for (let q = 0; q < 4; q++) {
      addChord(buf, t0 + (q * 4 + 2) * step, step * 1.2, h.triad, { wave: 'square', amp: 0.14, bright: 0.5 });
    }
    // Keytar lead villero (saw + square brilloso)
    const riff = b < 4 ? riffA : riffB;
    for (let s = 0; s < 16; s++) {
      const n = riff[(b % 4) * 16 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 1.45, n, { wave: 'saw', amp: 0.24, detune: 0.007, bright: 0.78, vibrato: 0.005 });
      }
    }
  }
  return buf;
}

function renderSamba() {
  // Samba Batucada + Funk Carioca (130 BPM, 8 compases = ~14.7s)
  const step = 60 / 130 / 4;
  const bars = 8;
  const buf = new Float32Array(Math.floor(bars * 16 * step * SR));
  const prog = [
    { root: 48, triad: [60, 64, 67, 71] }, // Cmaj7
    { root: 45, triad: [57, 60, 64, 67] }, // Am7
    { root: 41, triad: [53, 57, 60, 64] }, // Fmaj7
    { root: 43, triad: [55, 59, 62, 65] }  // G7
  ];
  // Clave tamborim brasileña en 16 pasos
  const tamborim = [0, 2, 3, 6, 8, 10, 12, 14];
  const mel = [
    76, null, 79, 76, null, 72, 74, 76, null, 79, 84, null, 81, 79, 76, null,
    72, null, 76, 72, null, 69, 71, 72, null, 76, 79, null, 76, 74, 72, null,
    77, null, 81, 77, null, 76, 74, 72, null, 77, 81, null, 79, 77, 76, null,
    79, 79, null, 76, 74, null, 71, 74, 79, null, 81, 79, 76, null, 74, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 4];
    const t0 = b * 16 * step;
    // Surdo (grave en 2 y 4, agudo en 1 y 3) + tamborim
    addKick(buf, t0, 0.44, 105, 55, 0.14);
    addKick(buf, t0 + 4 * step, 0.60, 92, 42, 0.19);
    addKick(buf, t0 + 8 * step, 0.44, 105, 55, 0.14);
    addKick(buf, t0 + 12 * step, 0.62, 92, 42, 0.19);
    // Funk carioca syncopated snare accent
    addSnare(buf, t0 + 3 * step, 0.24, 0.08, 280);
    addSnare(buf, t0 + 6 * step, 0.22, 0.08, 260);
    addSnare(buf, t0 + 11 * step, 0.26, 0.08, 280);
    for (const s of tamborim) addHat(buf, t0 + s * step, 0.20, 0.035);
    for (let s = 0; s < 16; s++) addHat(buf, t0 + s * step, s % 2 === 0 ? 0.11 : 0.06, 0.025);

    // Bajo samba sincopado
    addNote(buf, t0, step * 2.5, h.root, { wave: 'tri', amp: 0.38, bright: 0.4 });
    addNote(buf, t0 + 3 * step, step * 1.5, h.root + 7, { wave: 'tri', amp: 0.32, bright: 0.4 });
    addNote(buf, t0 + 6 * step, step * 2.0, h.root + 12, { wave: 'tri', amp: 0.34, bright: 0.4 });
    addNote(buf, t0 + 10 * step, step * 2.2, h.root + 7, { wave: 'tri', amp: 0.34, bright: 0.4 });
    addNote(buf, t0 + 14 * step, step * 1.8, h.root, { wave: 'tri', amp: 0.36, bright: 0.4 });

    // Cavaquinho chords
    for (const s of [0, 3, 6, 8, 11, 14]) {
      addChord(buf, t0 + s * step, step * 0.9, h.triad, { wave: 'harp', amp: 0.18, bright: 0.88 });
    }
    // Metales / trompeta de carnaval
    for (let s = 0; s < 16; s++) {
      const n = mel[(b % 4) * 16 + s];
      if (n != null) {
        const oct = b >= 4 ? 12 : 0;
        addNote(buf, t0 + s * step, step * 1.3, n + (oct ? 0 : 0), { wave: 'brass', amp: 0.22, detune: 0.006, bright: 0.78 });
      }
    }
  }
  return buf;
}

function renderAndina() {
  // Huayno / Saya Electrónica Andina (124 BPM, 8 compases = ~15.5s)
  const step = 60 / 124 / 4;
  const bars = 8;
  const buf = new Float32Array(Math.floor(bars * 16 * step * SR));
  // Escala pentatónica de Mi menor (Andes): Em - G - D - Em
  const prog = [
    { root: 40, triad: [52, 55, 59] },
    { root: 43, triad: [55, 59, 62] },
    { root: 38, triad: [50, 54, 57] },
    { root: 40, triad: [52, 55, 59] }
  ];
  const zampoña = [
    76, null, 79, 76, 74, null, 71, 74, 76, null, 79, 83, 79, null, 76, null,
    79, null, 83, 86, 83, null, 79, 76, 79, null, 76, 74, 71, null, 74, null,
    74, null, 76, 79, 76, null, 74, 71, 69, null, 71, 74, 76, null, 74, null,
    76, null, 74, 71, 67, null, 71, 74, 76, null, 76, null, 71, null, null, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 4];
    const t0 = b * 16 * step;
    // Bombo legüero / saya groove
    for (let q = 0; q < 4; q++) {
      addKick(buf, t0 + q * 4 * step, 0.54, 122, 46, 0.16);
      addKick(buf, t0 + (q * 4 + 3) * step, 0.28, 115, 50, 0.11);
      addHat(buf, t0 + (q * 4 + 2) * step, 0.17, 0.045);
      if (q === 1 || q === 3) addSnare(buf, t0 + q * 4 * step, 0.25, 0.10, 200);
    }
    // Charango rasgueo rápido
    for (let s = 0; s < 16; s += 2) {
      addChord(buf, t0 + s * step, step * 1.1, h.triad.map(n => n + 12), { wave: 'harp', amp: s % 4 === 0 ? 0.17 : 0.11, bright: 0.9 });
    }
    // Bajo dance-andino
    for (let s = 0; s < 16; s += 4) {
      addNote(buf, t0 + s * step, step * 2.0, h.root, { wave: 'tri', amp: 0.36, bright: 0.45 });
      addNote(buf, t0 + (s + 2) * step, step * 1.6, h.root + 12, { wave: 'tri', amp: 0.28, bright: 0.5 });
    }
    // Zampoña / Quena principal
    for (let s = 0; s < 16; s++) {
      const n = zampoña[(b % 4) * 16 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 1.5, n + (b >= 4 ? 0 : 0), { wave: 'panpipe', amp: 0.28, vibrato: 0.007, bright: 0.8 });
        if (b >= 4) addNote(buf, t0 + s * step, step * 1.3, n - 5, { wave: 'panpipe', amp: 0.14, bright: 0.7 });
      }
    }
  }
  return buf;
}

function renderCaribe() {
  // Dembow / Reguetón Caribeño Viral (102 BPM, 8 compases = ~18.8s)
  const step = 60 / 102 / 4;
  const bars = 8;
  const buf = new Float32Array(Math.floor(bars * 16 * step * SR));
  // Progresión viral latina: Bm - G - D - A
  const prog = [
    { root: 47, triad: [59, 62, 66] },
    { root: 43, triad: [55, 59, 62] },
    { root: 50, triad: [62, 66, 69] },
    { root: 45, triad: [57, 61, 64] }
  ];
  const hook = [
    78, null, 74, null, 71, 74, 78, null, 81, null, 78, null, 74, null, 71, null,
    79, null, 74, null, 71, 74, 79, null, 78, null, 74, null, 71, null, null, null,
    81, null, 78, null, 74, 78, 81, null, 83, null, 81, null, 78, null, 74, null,
    76, null, 73, null, 69, 73, 76, null, 78, null, 76, null, 73, null, 71, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 4];
    const t0 = b * 16 * step;
    // Patrón Dembow clásico: Kick 0, 4, 8, 12; Snare 3, 6, 11, 14
    for (const s of [0, 4, 8, 12]) addKick(buf, t0 + s * step, 0.62, 132, 42, 0.18);
    for (const s of [3, 6, 11, 14]) addSnare(buf, t0 + s * step, 0.36, 0.10, 215);
    for (let s = 0; s < 16; s += 2) addHat(buf, t0 + s * step, 0.11, 0.03);

    // Sub-bajo 808 cálido
    addNote(buf, t0, step * 5.5, h.root - 12, { wave: 'sine', amp: 0.42, bright: 0.35 });
    addNote(buf, t0 + 6 * step, step * 4.5, h.root - 12, { wave: 'sine', amp: 0.38, bright: 0.35 });
    addNote(buf, t0 + 11 * step, step * 4.0, h.root - 5, { wave: 'sine', amp: 0.36, bright: 0.35 });

    // Acordes marimba/pluck tropical
    for (const s of [0, 6, 10, 14]) {
      addChord(buf, t0 + s * step, step * 1.4, h.triad, { wave: 'harp', amp: 0.17, bright: 0.85 });
    }
    // Hook melódico pegajoso
    for (let s = 0; s < 16; s++) {
      const n = hook[(b % 4) * 16 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 1.4, n, { wave: b >= 4 ? 'saw' : 'harp', amp: 0.25, detune: 0.005, bright: 0.78 });
      }
    }
  }
  return buf;
}

function renderCorrido() {
  // Corrido Tumbado + Trompeta Mariachi Turbo (138 BPM, 3/4 o 6/8 moderno, 16 compases = ~13.9s)
  const step = 60 / 138 / 2;
  const bars = 16;
  const buf = new Float32Array(Math.floor(bars * 6 * step * SR));
  const prog = [
    { bass: 45, fifth: 52, chord: [57, 60, 64] }, // Am
    { bass: 45, fifth: 52, chord: [57, 60, 64] },
    { bass: 43, fifth: 50, chord: [55, 59, 62] }, // G
    { bass: 43, fifth: 50, chord: [55, 59, 62] },
    { bass: 41, fifth: 48, chord: [53, 57, 60] }, // F
    { bass: 41, fifth: 48, chord: [53, 57, 60] },
    { bass: 40, fifth: 47, chord: [52, 56, 59] }, // E7
    { bass: 40, fifth: 47, chord: [52, 56, 59] }
  ];
  const trumpet = [
    76, null, 79, 81, null, 79,   76, 74, 72, null, 69, null,
    74, null, 76, 79, null, 76,   74, 72, 71, null, 67, null,
    72, null, 74, 77, null, 76,   74, 72, 69, null, 65, null,
    71, null, 76, 79, 76, 74,     76, null, 80, 83, null, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 8];
    const t0 = b * 6 * step;
    // Tuba / Tololoche en 1 y 4 + kick suave
    addKick(buf, t0, 0.42, 110, 46, 0.14);
    addNote(buf, t0, step * 1.9, h.bass - 12, { wave: 'brass', amp: 0.34, bright: 0.35 });
    addNote(buf, t0 + 3 * step, step * 1.9, h.fifth - 12, { wave: 'brass', amp: 0.30, bright: 0.35 });
    // Charcheta / Guitarra rasgueo en 2, 3, 5, 6
    addChord(buf, t0 + 1 * step, step * 0.9, h.chord, { wave: 'harp', amp: 0.16 });
    addChord(buf, t0 + 2 * step, step * 0.9, h.chord, { wave: 'harp', amp: 0.14 });
    addChord(buf, t0 + 4 * step, step * 0.9, h.chord, { wave: 'harp', amp: 0.16 });
    addChord(buf, t0 + 5 * step, step * 0.9, h.chord, { wave: 'harp', amp: 0.14 });
    addHat(buf, t0 + 2 * step, 0.13);
    addHat(buf, t0 + 5 * step, 0.15);

    // Requinto rápido + Trompeta brillante
    for (let s = 0; s < 6; s++) {
      const n = trumpet[(b % 8) * 6 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 1.15, n, { wave: b >= 8 ? 'brass' : 'harp', amp: 0.24, detune: 0.005, bright: 0.85, vibrato: 0.006 });
        if (b >= 8) addNote(buf, t0 + s * step, step * 1.1, n - 4, { wave: 'brass', amp: 0.14, bright: 0.72 });
      }
    }
  }
  return buf;
}

function renderUsaNeon() {
  // Synthwave / Arcade Highway Rock EE. UU. (132 BPM, 8 compases = ~14.5s)
  const step = 60 / 132 / 4;
  const bars = 8;
  const buf = new Float32Array(Math.floor(bars * 16 * step * SR));
  const prog = [
    { root: 45, triad: [57, 60, 64] }, // Am
    { root: 41, triad: [53, 57, 60] }, // F
    { root: 48, triad: [60, 64, 67] }, // C
    { root: 43, triad: [55, 59, 62] }  // G
  ];
  const lead = [
    81, null, 79, 81, null, 84, 83, 81, 79, null, 76, null, 79, null, 76, null,
    77, null, 76, 77, null, 81, 79, 77, 76, null, 72, null, 76, null, 72, null,
    79, null, 84, null, 83, 84, 86, null, 84, null, 79, null, 76, null, 79, null,
    83, null, 79, 83, 86, null, 83, 79, 74, null, 79, null, 83, null, 79, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 4];
    const t0 = b * 16 * step;
    for (let q = 0; q < 4; q++) {
      addKick(buf, t0 + q * 4 * step, 0.58, 145, 44, 0.16);
      if (q === 1 || q === 3) addSnare(buf, t0 + q * 4 * step, 0.36, 0.14, 185);
      addHat(buf, t0 + (q * 4 + 2) * step, 0.16, 0.05);
    }
    // Bajo corcheas synthwave constante
    for (let s = 0; s < 16; s += 2) {
      addNote(buf, t0 + s * step, step * 1.6, h.root - 12 + (s % 4 === 2 ? 12 : 0), { wave: 'saw', amp: 0.28, bright: 0.48, detune: 0.004 });
    }
    // Arpegio neón rápido
    for (let s = 0; s < 16; s++) {
      const n = h.triad[s % 3] + 12;
      addNote(buf, t0 + s * step, step * 0.85, n, { wave: 'square', amp: 0.09, bright: 0.68 });
    }
    // Lead guitarra/sinte ochentero
    for (let s = 0; s < 16; s++) {
      const n = lead[(b % 4) * 16 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 1.6, n, { wave: 'brass', amp: 0.22, detune: 0.007, bright: 0.82, vibrato: 0.005 });
      }
    }
  }
  return buf;
}

function renderEuropa() {
  // Eurodance / Hardbass Transiberiano (146 BPM, 8 compases = ~13.15s)
  const step = 60 / 146 / 4;
  const bars = 8;
  const buf = new Float32Array(Math.floor(bars * 16 * step * SR));
  const prog = [
    { root: 45, triad: [57, 60, 64] },
    { root: 43, triad: [55, 59, 62] },
    { root: 41, triad: [53, 57, 60] },
    { root: 40, triad: [52, 56, 59] }
  ];
  const hook = [
    76, 81, 84, 81, 79, 81, 76, null, 76, 81, 84, 88, 84, 81, 79, null,
    74, 79, 83, 79, 76, 79, 74, null, 74, 79, 83, 86, 83, 79, 76, null,
    72, 77, 81, 77, 76, 77, 72, null, 72, 77, 81, 84, 81, 77, 76, null,
    76, 80, 83, 80, 76, 74, 71, 74, 76, 80, 83, 88, 83, 80, 76, null
  ];

  for (let b = 0; b < bars; b++) {
    const h = prog[b % 4];
    const t0 = b * 16 * step;
    for (let q = 0; q < 4; q++) {
      addKick(buf, t0 + q * 4 * step, 0.62, 152, 45, 0.15);
      // Bajo "donk" hardbass/eurodance en el contratiempo
      addNote(buf, t0 + (q * 4 + 2) * step, step * 1.7, h.root, { wave: 'square', amp: 0.34, bright: 0.58 });
      addHat(buf, t0 + (q * 4 + 2) * step, 0.17, 0.04);
      if (q === 1 || q === 3) addSnare(buf, t0 + q * 4 * step, 0.32, 0.10, 220);
    }
    for (let s = 0; s < 16; s++) {
      const n = hook[(b % 4) * 16 + s];
      if (n != null) {
        addNote(buf, t0 + s * step, step * 1.1, n, { wave: 'saw', amp: 0.24, detune: 0.008, bright: 0.85 });
      }
    }
  }
  return buf;
}

function floatToInt16(buf) {
  let peak = 0;
  for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i]));
  const scale = peak > 0.01 ? 0.90 / peak : 1;
  const out = new Int16Array(buf.length);
  for (let i = 0; i < buf.length; i++) {
    const v = Math.tanh(buf[i] * scale * 1.15);
    out[i] = Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
  }
  return out;
}

async function main() {
  const lameEntry = path.join(CACHE_DIR, 'lame-pkg', 'node_modules', '@breezystack', 'lamejs', 'dist', 'lamejs.js');
  const lameMod = await import(pathToFileURL(lameEntry).href);
  const Mp3Encoder = lameMod.Mp3Encoder || lameMod.default?.Mp3Encoder || globalThis.lamejs?.Mp3Encoder;
  if (!Mp3Encoder) throw new Error('No se encontró Mp3Encoder en ' + lameEntry);

  const tracks = [
    ['polca', renderPolca],
    ['villera', renderVillera],
    ['samba', renderSamba],
    ['andina', renderAndina],
    ['caribe', renderCaribe],
    ['corrido', renderCorrido],
    ['usa-neon', renderUsaNeon],
    ['europa', renderEuropa]
  ];

  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const [name, fn] of tracks) {
    rngState = 1337 + name.length * 911;
    const pcm = floatToInt16(fn());
    const enc = new Mp3Encoder(1, SR, 96);
    const parts = [];
    for (let i = 0; i < pcm.length; i += 1152) {
      const chunk = enc.encodeBuffer(pcm.subarray(i, i + 1152));
      if (chunk.length) parts.push(Buffer.from(chunk));
    }
    const tail = enc.flush();
    if (tail.length) parts.push(Buffer.from(tail));
    const mp3 = Buffer.concat(parts);
    const dest = path.join(OUT_DIR, `${name}.mp3`);
    fs.writeFileSync(dest, mp3);
    console.log(`  OK ${name}.mp3 (${(mp3.length / 1024).toFixed(1)} KB, ${(pcm.length / SR).toFixed(1)} s)`);
  }
  console.log('\n¡8 pistas musicales regionales originales generadas con éxito!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
