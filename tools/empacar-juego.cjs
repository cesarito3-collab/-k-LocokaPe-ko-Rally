'use strict';

// Empaca web/index.html + estilos + scripts + audios + imágenes en un único JUEGO.html portátil (doble clic sin servidor).
const fs = require('node:fs');
const path = require('node:path');

const webDir = path.resolve(__dirname, '..', 'web');
const outFile = path.resolve(__dirname, '..', 'JUEGO.html');

const mimes = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg'
};

const assets = {};
for (const folder of ['art', 'voice', 'music']) {
  const dir = path.join(webDir, folder);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    const ext = path.extname(file).toLowerCase();
    const mime = mimes[ext];
    if (!mime) continue;
    const data = fs.readFileSync(path.join(dir, file)).toString('base64');
    assets[folder + '/' + file] = `data:${mime};base64,${data}`;
  }
}

let html = fs.readFileSync(path.join(webDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(webDir, 'via.css'), 'utf8');

html = html
  .replace(/<link rel="manifest"[^>]*>/i, '')
  .replace(/<link rel="stylesheet" href="via\.css">/i, `<style>${css}</style>`);

const assetScript = `<script>window.arcadeAssets=${JSON.stringify(assets)};</script>`;
html = html.replace(/<script src="world-tour\.js"><\/script>/i, assetScript + '<script src="world-tour.js"></script>');

html = html.replace(/<script src="([^"]+)"><\/script>/gi, (_, src) => {
  const code = fs.readFileSync(path.join(webDir, src), 'utf8').replace(/<\/script>/gi, '<\\/script>');
  return `<script>\n${code}\n</script>`;
});

fs.writeFileSync(outFile, html, 'utf8');
console.log(`JUEGO.html portátil generado con éxito (${(fs.statSync(outFile).size / (1024 * 1024)).toFixed(2)} MB).`);
