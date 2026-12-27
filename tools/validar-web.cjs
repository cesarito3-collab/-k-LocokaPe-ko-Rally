'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(process.argv[2] || 'web');
const site = 'https://publicacion.invalid/';
const problems = [];

function checkAsset(ref, base, label) {
  const url = new URL(ref, new URL(base, site));
  if (url.origin !== new URL(site).origin) return;
  const joined = path.join(root, decodeURIComponent(url.pathname));
  const file = url.pathname.endsWith('/') ? path.join(joined, 'index.html') : joined;
  const stat = fs.statSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile() || !stat.size) {
    problems.push(label + ' requiere ' + url.pathname);
  }
}

for (const name of ['index.html', 'outrun.html', 'rally.html', 'clasico.html', 'privacidad.html', 'creditos.html']) {
  checkAsset(name, '/', 'Edición web');
  const filePath = path.join(root, name);
  if (!fs.existsSync(filePath)) continue;
  const html = fs.readFileSync(filePath, 'utf8');
  for (const match of html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)=(["'])([^"']+)\1/gi)) {
    checkAsset(match[2], name, name);
  }
}

// Verificar sintaxis JavaScript de todos los scripts propios en web/
for (const entry of fs.readdirSync(root)) {
  if (!entry.endsWith('.js')) continue;
  const full = path.join(root, entry);
  const code = fs.readFileSync(full, 'utf8');
  try {
    new vm.Script(code, { filename: entry });
  } catch (err) {
    problems.push('Error de sintaxis en ' + entry + ': ' + err.message);
  }
}

const manifestFile = 'manifest.webmanifest';
const manifest = JSON.parse(fs.readFileSync(path.join(root, manifestFile), 'utf8'));
checkAsset(manifest.start_url, manifestFile, manifestFile);
for (const icon of manifest.icons) checkAsset(icon.src, manifestFile, manifestFile);

const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const offlineAssets = vm.runInNewContext(sw + '\n;SHELL;', {
  self: { addEventListener() {} }
}, {
  filename: 'sw.js',
  timeout: 1000
});
for (const asset of offlineAssets) checkAsset(asset, 'sw.js', 'Caché sin conexión');

if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log('OK: Páginas HTML, sintaxis JS, manifiesto PWA y ' + offlineAssets.length + ' recursos offline validados sin errores.');
}
