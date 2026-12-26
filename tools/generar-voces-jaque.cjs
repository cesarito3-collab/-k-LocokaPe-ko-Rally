#!/usr/bin/env node
'use strict';

/**
 * Genera los clips MP3 de avisos viales paraguayos ("¡Jaque...!", pronunciado como jaque en jaque mate)
 * usando el motor abierto Piper + modelo es_MX-ald-medium (Unlicense / dominio público).
 */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync, execSync } = require('node:child_process');

const WORK = path.join(os.tmpdir(), 'gran-carrera-piper-cache');
const OUT_DIR = path.resolve(__dirname, '..', 'web', 'voice');

const PIPER_ZIP_URL = 'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip';
const MODEL_URL = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/ald/medium/es_MX-ald-medium.onnx';
const MODEL_JSON_URL = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/ald/medium/es_MX-ald-medium.onnx.json';

const CLIPS = [
  ['jaque-bache', '¡Jaque, bache!'],
  ['jaque-pinguino', '¡Jaque, pingüino!'],
  ['jaque-hielo', '¡Jaque, hielo!'],
  ['jaque-zorro', '¡Jaque, zorro!'],
  ['jaque-caminera', '¡Jaque, caminera!'],
  ['jaque-radar', '¡Jaque, radar!'],
  ['jaque-control', '¡Jaque, control!'],
  ['jaque-moto', '¡Jaque, moto!'],
  ['jaque-vaca', '¡Jaque, vaca!']
];

async function downloadIfMissing(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 200) return;
  console.log('Descargando:', path.basename(dest));
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} al descargar ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

function addCopilotRadioTouch(samples, sampleRate) {
  // Añade un brevísimo "pip" de radio de copiloto de rally (28 ms) antes de la voz y normaliza con presencia clara
  const chirpLen = Math.floor(sampleRate * 0.028);
  const gapLen = Math.floor(sampleRate * 0.018);
  // Recorta silencios largos al inicio y al final
  let start = 0;
  while (start < samples.length && Math.abs(samples[start]) < 220) start++;
  start = Math.max(0, start - Math.floor(sampleRate * 0.015));
  let end = samples.length - 1;
  while (end > start && Math.abs(samples[end]) < 180) end--;
  end = Math.min(samples.length, end + Math.floor(sampleRate * 0.04));

  const trimmed = samples.subarray(start, end);
  let peak = 1;
  for (let i = 0; i < trimmed.length; i++) {
    const a = Math.abs(trimmed[i]);
    if (a > peak) peak = a;
  }
  const gain = Math.min(2.2, 27500 / peak);

  const out = new Int16Array(chirpLen + gapLen + trimmed.length);
  for (let i = 0; i < chirpLen; i++) {
    const env = Math.sin((i / chirpLen) * Math.PI);
    const freq = i < chirpLen * 0.5 ? 1560 : 1980;
    out[i] = Math.round(Math.sin((2 * Math.PI * freq * i) / sampleRate) * 4200 * env);
  }
  // Ligero filtro de nitidez tipo intercomunicador de copiloto
  let prev = 0;
  for (let i = 0; i < trimmed.length; i++) {
    const x = trimmed[i] * gain;
    const hp = x - prev * 0.52;
    prev = x;
    out[chirpLen + gapLen + i] = Math.max(-32000, Math.min(32000, Math.round(hp * 0.92)));
  }
  return out;
}

async function main() {
  fs.mkdirSync(WORK, { recursive: true });
  const zipPath = path.join(WORK, 'piper.zip');
  const piperExe = path.join(WORK, 'piper', 'piper.exe');
  const modelPath = path.join(WORK, 'es_MX-ald-medium.onnx');
  const modelJsonPath = path.join(WORK, 'es_MX-ald-medium.onnx.json');

  await downloadIfMissing(PIPER_ZIP_URL, zipPath);
  if (!fs.existsSync(piperExe)) {
    console.log('Extrayendo Piper...');
    execSync(`powershell -NoProfile -Command "Expand-Archive -Force '${zipPath}' '${WORK}'"`, { stdio: 'inherit' });
  }
  await downloadIfMissing(MODEL_URL, modelPath);
  await downloadIfMissing(MODEL_JSON_URL, modelJsonPath);

  // Limpia claves de múltiples puntos de código en phoneme_id_map para compatibilidad nativa con piper.exe C++
  const cfg = JSON.parse(fs.readFileSync(modelJsonPath, 'utf8'));
  if (cfg.phoneme_id_map) {
    for (const key of Object.keys(cfg.phoneme_id_map)) {
      if ([...key].length !== 1) delete cfg.phoneme_id_map[key];
    }
    fs.writeFileSync(modelJsonPath, JSON.stringify(cfg), 'utf8');
  }

  const lameDir = path.join(WORK, 'lame-pkg');
  if (!fs.existsSync(path.join(lameDir, 'node_modules', '@breezystack', 'lamejs'))) {
    fs.mkdirSync(lameDir, { recursive: true });
    fs.writeFileSync(path.join(lameDir, 'package.json'), '{"private":true}');
    console.log('Instalando codificador MP3 en caché temporal...');
    execSync('npm install --no-audit --no-fund @breezystack/lamejs', { cwd: lameDir, stdio: 'inherit' });
  }
  const { pathToFileURL } = require('node:url');
  const lameMod = await import(pathToFileURL(path.join(lameDir, 'node_modules', '@breezystack', 'lamejs', 'dist', 'lamejs.js')).href);
  const Mp3Encoder = lameMod.Mp3Encoder || lameMod.default?.Mp3Encoder || globalThis.lamejs?.Mp3Encoder;

  for (const [name, phrase] of CLIPS) {
    const wavPath = path.join(WORK, `${name}.wav`);
    const safeAsciiJson = JSON.stringify({ text: phrase }).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    execFileSync(piperExe, [
      '--model', modelPath,
      '--json-input',
      '--length_scale', '0.82',
      '--noise_scale', '0.60',
      '--output_file', wavPath
    ], { input: safeAsciiJson + '\n', encoding: 'utf8' });

    const wavBuf = fs.readFileSync(wavPath);
    // Cabecera WAV estándar de Piper (44 bytes, PCM 16-bit mono 22050 Hz)
    const sampleRate = wavBuf.readUInt32LE(24);
    let dataOffset = 12;
    while (dataOffset < wavBuf.length - 8) {
      const id = wavBuf.toString('ascii', dataOffset, dataOffset + 4);
      const sz = wavBuf.readUInt32LE(dataOffset + 4);
      if (id === 'data') {
        dataOffset += 8;
        break;
      }
      dataOffset += 8 + sz;
    }
    const pcm = new Int16Array(
      wavBuf.buffer,
      wavBuf.byteOffset + dataOffset,
      Math.floor((wavBuf.length - dataOffset) / 2)
    );
    const processed = addCopilotRadioTouch(pcm, sampleRate);

    const encoder = new Mp3Encoder(1, sampleRate, 64);
    const chunks = [];
    const block = 1152;
    for (let i = 0; i < processed.length; i += block) {
      const mp3buf = encoder.encodeBuffer(processed.subarray(i, i + block));
      if (mp3buf.length > 0) chunks.push(Buffer.from(mp3buf));
    }
    const endBuf = encoder.flush();
    if (endBuf.length > 0) chunks.push(Buffer.from(endBuf));
    const finalMp3 = Buffer.concat(chunks);

    const outPath = path.join(OUT_DIR, `${name}.mp3`);
    fs.writeFileSync(outPath, finalMp3);
    console.log(`Generado: ${name}.mp3 (${finalMp3.length} bytes) -> "${phrase}"`);
  }

  // Reemplaza también alerta-bache.mp3 y alerta-zorro.mp3 para eliminar por completo el antiguo "Shake"
  fs.copyFileSync(path.join(OUT_DIR, 'jaque-bache.mp3'), path.join(OUT_DIR, 'alerta-bache.mp3'));
  fs.copyFileSync(path.join(OUT_DIR, 'jaque-zorro.mp3'), path.join(OUT_DIR, 'alerta-zorro.mp3'));
  console.log('OK: Todos los avisos ¡Jaque! generados y reemplazados con éxito.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
