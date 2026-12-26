'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
const KIT_DIR = path.join(ROOT, 'kit-google-play');
const WEB_DIR = path.join(ROOT, 'web');

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

function findBrowser() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No se encontró Chrome ni Edge para renderizar los gráficos.');
}

// ============================================================================
// MOTOR DE ARTE ARCADE AAA (Canvas 2D supersampled 2x -> nítido y vibrante)
// ============================================================================
const SHARED_ART_JS = `
function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawSunburst(ctx, cx, cy, maxR, count, colorA, colorB) {
  ctx.save();
  ctx.translate(cx, cy);
  const step = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, maxR, i * step, (i + 0.48) * step);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fill();
  }
  ctx.restore();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, color, glow) {
  ctx.save();
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = outerR * 0.9;
  }
  ctx.beginPath();
  let rot = -Math.PI / 2;
  const step = Math.PI / spikes;
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawCoin(ctx, x, y, r, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.shadowColor = 'rgba(255, 200, 0, 0.7)';
  ctx.shadowBlur = r * 0.8;

  // Canto 3D
  ctx.fillStyle = '#b86800';
  ctx.beginPath();
  ctx.ellipse(r * 0.14, r * 0.1, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cara dorada
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#fff7a8');
  g.addColorStop(0.35, '#ffd426');
  g.addColorStop(0.8, '#ff9800');
  g.addColorStop(1, '#ffe26a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.strokeStyle = '#6e3400';
  ctx.stroke();

  // Anillo interior
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.62, r * 0.74, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Estrella central
  drawStar(ctx, 0, 0, 4, r * 0.42, r * 0.16, '#fff8c9', null);
  ctx.restore();
}

function drawCheckeredStrip(ctx, x, y, w, h, cols, rows, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  const cw = w / cols;
  const ch = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#101828';
      ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
    }
  }
  ctx.restore();
}

function drawNitroFlame(ctx, x, y, len, wid, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalCompositeOperation = 'lighter';

  // Halo externo naranja fuego
  const g1 = ctx.createRadialGradient(len * 0.25, 0, wid * 0.1, len * 0.45, 0, len);
  g1.addColorStop(0, 'rgba(255, 220, 60, 0.98)');
  g1.addColorStop(0.45, 'rgba(255, 105, 0, 0.88)');
  g1.addColorStop(0.85, 'rgba(255, 30, 0, 0.35)');
  g1.addColorStop(1, 'rgba(255, 0, 0, 0)');
  ctx.fillStyle = g1;
  ctx.beginPath();
  ctx.moveTo(0, -wid * 0.52);
  ctx.quadraticCurveTo(len * 0.55, -wid * 0.85, len, 0);
  ctx.quadraticCurveTo(len * 0.55, wid * 0.85, 0, wid * 0.52);
  ctx.closePath();
  ctx.fill();

  // Núcleo plasma cian eléctrico
  const g2 = ctx.createLinearGradient(0, 0, len * 0.8, 0);
  g2.addColorStop(0, '#ffffff');
  g2.addColorStop(0.35, '#59f7ff');
  g2.addColorStop(0.75, '#009dff');
  g2.addColorStop(1, 'rgba(0, 157, 255, 0)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.moveTo(0, -wid * 0.34);
  ctx.quadraticCurveTo(len * 0.42, -wid * 0.42, len * 0.82, 0);
  ctx.quadraticCurveTo(len * 0.42, wid * 0.42, 0, wid * 0.34);
  ctx.closePath();
  ctx.fill();

  // Centro blanco incandescente
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.ellipse(len * 0.18, 0, len * 0.22, wid * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTire(ctx, cx, cy, rx, ry, angle, isFront) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle || 0);

  // Sombra de contacto
  ctx.fillStyle = 'rgba(4, 10, 22, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, ry * 0.88, rx * 1.15, ry * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Banda de rodadura ancha 3D
  const treadG = ctx.createLinearGradient(-rx, -ry, rx, ry);
  treadG.addColorStop(0, '#3a465c');
  treadG.addColorStop(0.35, '#1b2230');
  treadG.addColorStop(0.75, '#0c1018');
  treadG.addColorStop(1, '#2a3347');
  ctx.fillStyle = treadG;
  roundRectPath(ctx, -rx, -ry, rx * 2, ry * 2, rx * 0.55);
  ctx.fill();
  ctx.lineWidth = Math.max(4, rx * 0.12);
  ctx.strokeStyle = '#070a12';
  ctx.stroke();

  // Tacos todoterreno en el neumático
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = -3; i <= 3; i++) {
    const ty = i * (ry * 0.24);
    ctx.fillRect(-rx * 0.9, ty - 3, rx * 0.45, 5);
  }

  // Cara lateral + llanta dorada deportiva
  const rimShift = isFront ? rx * 0.22 : rx * 0.18;
  ctx.fillStyle = '#181f2d';
  ctx.beginPath();
  ctx.ellipse(rimShift, 0, rx * 0.64, ry * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const rimG = ctx.createLinearGradient(rimShift - rx * 0.4, -ry * 0.5, rimShift + rx * 0.4, ry * 0.5);
  rimG.addColorStop(0, '#fff4a3');
  rimG.addColorStop(0.45, '#ffbe0b');
  rimG.addColorStop(1, '#d97706');
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.ellipse(rimShift, 0, rx * 0.44, ry * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, rx * 0.08);
  ctx.strokeStyle = '#4a2100';
  ctx.stroke();

  // Rayos de la llanta
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = Math.max(2.5, rx * 0.09);
  for (let a = 0; a < 5; a++) {
    const ang = (a * Math.PI * 2) / 5 + 0.3;
    ctx.beginPath();
    ctx.moveTo(rimShift, 0);
    ctx.lineTo(rimShift + Math.cos(ang) * rx * 0.38, Math.sin(ang) * ry * 0.48);
    ctx.stroke();
  }

  // Tuerca central roja brillante
  ctx.fillStyle = '#ff2a3c';
  ctx.beginPath();
  ctx.ellipse(rimShift, 0, rx * 0.16, ry * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(rimShift - rx * 0.04, -ry * 0.05, rx * 0.05, ry * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Dibuja el Kart Turbo + Piloto Carismático centrado en (0, 0) a escala base 512
function drawHeroRallyKart(ctx, cx, cy, scale, tiltRad) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad || -0.05);
  ctx.scale(scale, scale);

  // Sombra dramática debajo del kart
  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 26, 0.65)';
  ctx.beginPath();
  ctx.ellipse(8, 128, 178, 42, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // LLAMAS NITRO TRASERAS (detrás del alerón/escapes)
  drawNitroFlame(ctx, -118, -18, 175, 58, Math.PI + 0.24);
  drawNitroFlame(ctx, -104, 22, 160, 52, Math.PI + 0.16);

  // ESCAPES CROMADOS GEMELOS
  for (const [ex, ey] of [[-110, -24], [-98, 14]]) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(0.2);
    const pipeG = ctx.createLinearGradient(0, -16, 0, 16);
    pipeG.addColorStop(0, '#e5f0ff');
    pipeG.addColorStop(0.35, '#8fa6c2');
    pipeG.addColorStop(0.7, '#34445c');
    pipeG.addColorStop(1, '#c8d9ee');
    ctx.fillStyle = pipeG;
    roundRectPath(ctx, -28, -14, 52, 28, 9);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#0d1526';
    ctx.stroke();
    // Boca incandescente
    ctx.fillStyle = '#38f2ff';
    ctx.beginPath();
    ctx.ellipse(-25, 0, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ALERÓN TRASERO DE COMPETICIÓN
  ctx.save();
  ctx.translate(-92, -78);
  ctx.rotate(-0.18);
  // Soportes
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-16, 18, 14, 54);
  ctx.fillRect(36, 16, 14, 54);
  // Ala principal
  const wingG = ctx.createLinearGradient(-56, -24, 64, 24);
  wingG.addColorStop(0, '#ff4d4d');
  wingG.addColorStop(0.5, '#d90429');
  wingG.addColorStop(1, '#8d0801');
  ctx.fillStyle = wingG;
  roundRectPath(ctx, -64, -22, 132, 34, 10);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0d1526';
  ctx.stroke();
  // Franja ajedrezada en el alerón
  ctx.save();
  roundRectPath(ctx, -56, -15, 116, 18, 5);
  ctx.clip();
  drawCheckeredStrip(ctx, -56, -15, 116, 18, 8, 2, 0);
  ctx.restore();
  ctx.restore();

  // RUEDA TRASERA IZQUIERDA (detrás)
  drawTire(ctx, -112, 58, 42, 60, -0.06, false);

  // RUEDA DELANTERA DERECHA (lado lejano)
  drawTire(ctx, 134, 52, 38, 54, 0.08, true);

  // BUFANDA / CAPA AL VIENTO DEL PILOTO (detrás de la cabeza)
  ctx.save();
  const scarfG = ctx.createLinearGradient(-150, -90, 0, -40);
  scarfG.addColorStop(0, '#00f5d4');
  scarfG.addColorStop(0.5, '#00bbf9');
  scarfG.addColorStop(1, '#0077b6');
  ctx.fillStyle = scarfG;
  ctx.beginPath();
  ctx.moveTo(-26, -56);
  ctx.bezierCurveTo(-85, -92, -135, -52, -182, -78);
  ctx.bezierCurveTo(-150, -34, -104, -36, -34, -28);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0d1526';
  ctx.stroke();
  ctx.restore();

  // CUERPO / CHASIS AERODINÁMICO DEL KART
  ctx.save();
  // Base inferior oscura
  ctx.fillStyle = '#141e33';
  ctx.beginPath();
  ctx.moveTo(-110, 62);
  ctx.lineTo(132, 82);
  ctx.quadraticCurveTo(164, 72, 156, 36);
  ctx.lineTo(-102, 12);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#070b14';
  ctx.stroke();

  // Carrocería principal rojo Ferrari / Rally fuego
  const bodyG = ctx.createLinearGradient(-90, -30, 150, 88);
  bodyG.addColorStop(0, '#ff6b4a');
  bodyG.addColorStop(0.28, '#ff1e38');
  bodyG.addColorStop(0.68, '#cc0022');
  bodyG.addColorStop(1, '#7a0018');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(-112, 22);
  ctx.quadraticCurveTo(-88, -32, -18, -28);
  ctx.lineTo(86, -12);
  ctx.quadraticCurveTo(156, 2, 166, 44);
  ctx.quadraticCurveTo(158, 76, 108, 78);
  ctx.lineTo(-82, 68);
  ctx.quadraticCurveTo(-124, 62, -112, 22);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();

  // Franja dorada de rayo lateral (racing stripe)
  const stripeG = ctx.createLinearGradient(-40, -10, 150, 60);
  stripeG.addColorStop(0, '#fff59d');
  stripeG.addColorStop(0.5, '#ffbe0b');
  stripeG.addColorStop(1, '#ff7b00');
  ctx.fillStyle = stripeG;
  ctx.beginPath();
  ctx.moveTo(-88, 36);
  ctx.lineTo(16, 16);
  ctx.lineTo(8, 34);
  ctx.lineTo(148, 34);
  ctx.lineTo(138, 56);
  ctx.lineTo(-4, 52);
  ctx.lineTo(4, 38);
  ctx.lineTo(-84, 54);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#4a1d00';
  ctx.stroke();

  // Brillo especular en el capó
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.ellipse(54, 4, 62, 13, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Placa frontal con número "1"
  ctx.save();
  ctx.translate(106, 20);
  ctx.rotate(0.16);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0d1526';
  ctx.stroke();
  ctx.fillStyle = '#0d1526';
  ctx.font = '900 26px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1', 0, 2);
  ctx.restore();

  // PARAGOLPES BULL-BAR CROMADO + FAROS LED RALLY
  const barG = ctx.createLinearGradient(110, 48, 174, 82);
  barG.addColorStop(0, '#f8fafc');
  barG.addColorStop(0.5, '#94a3b8');
  barG.addColorStop(1, '#334155');
  ctx.fillStyle = barG;
  roundRectPath(ctx, 98, 58, 76, 22, 11);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#090e1a';
  ctx.stroke();

  // Faros LED con haz luminoso
  for (const [lx, ly, r] of [[146, 36, 13], [88, 48, 15]]) {
    ctx.save();
    // Cono de luz
    ctx.globalCompositeOperation = 'lighter';
    const beamG = ctx.createRadialGradient(lx + 10, ly + 4, 2, lx + 46, ly + 18, 72);
    beamG.addColorStop(0, 'rgba(255, 255, 210, 0.85)');
    beamG.addColorStop(0.5, 'rgba(130, 240, 255, 0.32)');
    beamG.addColorStop(1, 'rgba(130, 240, 255, 0)');
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(lx, ly - r);
    ctx.lineTo(lx + 96, ly - 16);
    ctx.lineTo(lx + 84, ly + 46);
    ctx.lineTo(lx, ly + r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Lente del faro
    ctx.fillStyle = '#fffde7';
    ctx.beginPath();
    ctx.ellipse(lx, ly, r * 0.82, r, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#0b1120';
    ctx.stroke();
    ctx.fillStyle = '#7bf5ff';
    ctx.beginPath();
    ctx.ellipse(lx + 2, ly + 2, r * 0.42, r * 0.55, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // =========================================================================
  // PILOTO CARISMÁTICO (CASCO DORADO/ROJO, ANTIPARRAS REFLECTIVAS, GRAN SONRISA)
  // =========================================================================
  ctx.save();
  // Torso / traje de piloto azul-dorado
  const suitG = ctx.createLinearGradient(-46, -48, 30, 14);
  suitG.addColorStop(0, '#2563eb');
  suitG.addColorStop(1, '#0f2557');
  ctx.fillStyle = suitG;
  ctx.beginPath();
  ctx.ellipse(-6, -12, 46, 36, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();

  // Volante deportivo + guantes agarrándolo
  ctx.save();
  ctx.translate(46, -18);
  ctx.rotate(0.28);
  ctx.strokeStyle = '#0b1120';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 28, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 28, 0, -0.7, 0.7);
  ctx.stroke();
  ctx.restore();

  // Guantes rojos agarrando el volante
  for (const [gx, gy] of [[34, -32], [54, -4]]) {
    ctx.fillStyle = '#ff2a3c';
    ctx.beginPath();
    ctx.ellipse(gx, gy, 15, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#0b1120';
    ctx.stroke();
  }

  // Cabeza / Rostro caricaturesco sonriendo (estilo ídolo rally)
  ctx.save();
  ctx.translate(2, -88);
  ctx.rotate(0.06);

  // Rostro cálido
  const skinG = ctx.createRadialGradient(14, 18, 6, 4, 12, 62);
  skinG.addColorStop(0, '#ffe1bd');
  skinG.addColorStop(0.65, '#f6b881');
  skinG.addColorStop(1, '#d4844e');
  ctx.fillStyle = skinG;
  ctx.beginPath();
  ctx.ellipse(8, 12, 54, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6.5;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();

  // Gran sonrisa confiada de campeón
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-10, 26);
  ctx.quadraticCurveTo(22, 34, 48, 20);
  ctx.quadraticCurveTo(36, 54, 6, 50);
  ctx.quadraticCurveTo(-12, 46, -10, 26);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();
  // Línea de dientes
  ctx.strokeStyle = 'rgba(11,17,32,0.28)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(4, 30);
  ctx.lineTo(2, 48);
  ctx.moveTo(22, 30);
  ctx.lineTo(20, 48);
  ctx.stroke();

  // Nariz simpática
  ctx.fillStyle = '#e59a64';
  ctx.beginPath();
  ctx.ellipse(24, 14, 10, 7, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#6b3617';
  ctx.stroke();

  // CASCO DE RALLY DORADO + ROJO (parte superior envolvente)
  const helmG = ctx.createLinearGradient(-64, -74, 54, 16);
  helmG.addColorStop(0, '#fff7a8');
  helmG.addColorStop(0.35, '#ffbe0b');
  helmG.addColorStop(0.75, '#ff6d00');
  helmG.addColorStop(1, '#c9184a');
  ctx.fillStyle = helmG;
  ctx.beginPath();
  ctx.arc(0, -4, 64, Math.PI * 0.88, Math.PI * 2.02);
  ctx.quadraticCurveTo(64, -18, 44, -22);
  ctx.quadraticCurveTo(4, -30, -34, -10);
  ctx.quadraticCurveTo(-56, 4, -60, 22);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();

  // Cresta/Franja roja central del casco
  ctx.fillStyle = '#e6192e';
  ctx.beginPath();
  ctx.moveTo(-26, -64);
  ctx.quadraticCurveTo(8, -76, 36, -54);
  ctx.lineTo(24, -24);
  ctx.quadraticCurveTo(2, -32, -16, -24);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();

  // Brillo glossy del casco
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-22, -44, 24, 11, -0.45, 0, Math.PI * 2);
  ctx.fill();

  // ANTIPARRAS / VISOR RACING REFLECTIVO CIAN-NEÓN (súper icónico!)
  // Correa negra
  ctx.fillStyle = '#111827';
  ctx.fillRect(-62, -20, 32, 18);

  // Marco grueso de antiparras
  const gogFrameG = ctx.createLinearGradient(-22, -28, 62, 10);
  gogFrameG.addColorStop(0, '#f8fafc');
  gogFrameG.addColorStop(0.5, '#cbd5e1');
  gogFrameG.addColorStop(1, '#475569');
  ctx.fillStyle = gogFrameG;
  roundRectPath(ctx, -20, -28, 86, 38, 17);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0b1120';
  ctx.stroke();

  // Cristal reflectivo cian -> azul -> destello dorado
  const lensG = ctx.createLinearGradient(-12, -24, 58, 8);
  lensG.addColorStop(0, '#00f5ff');
  lensG.addColorStop(0.45, '#0077ff');
  lensG.addColorStop(0.85, '#1d1160');
  lensG.addColorStop(1, '#ff9e00');
  ctx.fillStyle = lensG;
  roundRectPath(ctx, -12, -21, 70, 24, 11);
  ctx.fill();

  // Reflejo diagonal brillante tipo espejo en las antiparras
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(-2, -21);
  ctx.lineTo(14, -21);
  ctx.lineTo(2, 3);
  ctx.lineTo(-10, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.moveTo(22, -21);
  ctx.lineTo(30, -21);
  ctx.lineTo(18, 3);
  ctx.lineTo(12, 3);
  ctx.closePath();
  ctx.fill();

  ctx.restore(); // fin cabeza
  ctx.restore(); // fin piloto

  // RUEDA DELANTERA IZQUIERDA (PRIMER PLANO GRANDE Y AGRESIVA)
  drawTire(ctx, -18, 76, 48, 68, -0.08, true);

  // CHISPAS DE DRIFT BAJO LA RUEDA
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const sparks = [
    [-72, 124, -122, 108], [-64, 130, -110, 134], [-56, 120, -96, 98],
    [122, 98, 168, 84], [116, 104, 154, 110],
  ];
  for (const [x1, y1, x2, y2] of sparks) {
    ctx.strokeStyle = '#ffea54';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawArcadeText3D(ctx, text, x, y, fontSize, gradTop, gradMid, gradBot, depth, skew) {
  ctx.save();
  ctx.translate(x, y);
  if (skew) ctx.transform(1, 0, skew, 1, 0, 0);
  ctx.font = '900 ' + fontSize + 'px "Arial Black", Impact, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  // Extrusión 3D oscura
  for (let d = depth; d >= 1; d--) {
    ctx.lineWidth = fontSize * 0.22;
    ctx.strokeStyle = d > depth * 0.55 ? '#070d1e' : '#1b2c52';
    ctx.strokeText(text, d * 0.4, d * 1.15);
    ctx.fillStyle = d > depth * 0.55 ? '#070d1e' : '#1b2c52';
    ctx.fillText(text, d * 0.4, d * 1.15);
  }

  // Contorno principal grueso
  ctx.lineWidth = fontSize * 0.2;
  ctx.strokeStyle = '#091124';
  ctx.strokeText(text, 0, 0);

  // Relleno degradado metálico
  const g = ctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
  g.addColorStop(0, gradTop);
  g.addColorStop(0.52, gradMid);
  g.addColorStop(1, gradBot);
  ctx.fillStyle = g;
  ctx.fillText(text, 0, 0);

  // Brillo superior fino
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(-1000, -fontSize * 0.6, 2000, fontSize * 0.45);
  ctx.restore();

  ctx.restore();
}
`;

function buildIconHtml(size) {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:#081326;width:${size}px;height:${size}px;}canvas{display:block;width:${size}px;height:${size}px;}</style></head>
<body>
<canvas id="c" width="${size * 2}" height="${size * 2}"></canvas>
<script>
${SHARED_ART_JS}
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
ctx.scale(2, 2); // supersampling 2x
const S = ${size};
const k = S / 512;
ctx.scale(k, k);

// 1. Fondo radial eléctrico azul-índigo -> cielo turbo
const bg = ctx.createRadialGradient(256, 224, 30, 256, 256, 370);
bg.addColorStop(0, '#00e5ff');
bg.addColorStop(0.32, '#0072ff');
bg.addColorStop(0.72, '#131d52');
bg.addColorStop(1, '#070b22');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, 512, 512);

// 2. Rayos sunburst dinámicos de velocidad
drawSunburst(ctx, 256, 226, 420, 24, 'rgba(255, 220, 70, 0.24)', 'rgba(0, 245, 255, 0.14)');

// Halo cálido explosivo detrás del kart
const burst = ctx.createRadialGradient(246, 222, 10, 246, 222, 210);
burst.addColorStop(0, 'rgba(255, 245, 160, 0.92)');
burst.addColorStop(0.45, 'rgba(255, 145, 0, 0.42)');
burst.addColorStop(1, 'rgba(255, 120, 0, 0)');
ctx.fillStyle = burst;
ctx.fillRect(0, 0, 512, 512);

// 3. Pista de rally curva en la mitad inferior
ctx.save();
const roadG = ctx.createLinearGradient(0, 300, 0, 512);
roadG.addColorStop(0, '#2c3a57');
roadG.addColorStop(0.45, '#192238');
roadG.addColorStop(1, '#0b1020');
ctx.fillStyle = roadG;
ctx.beginPath();
ctx.moveTo(-20, 345);
ctx.quadraticCurveTo(256, 290, 532, 336);
ctx.lineTo(532, 520);
ctx.lineTo(-20, 520);
ctx.closePath();
ctx.fill();

// Bordillo rojo-blanco de circuito
ctx.lineWidth = 14;
ctx.strokeStyle = '#ff2a3c';
ctx.beginPath();
ctx.moveTo(-20, 345);
ctx.quadraticCurveTo(256, 290, 532, 336);
ctx.stroke();
ctx.setLineDash([28, 28]);
ctx.strokeStyle = '#ffffff';
ctx.stroke();
ctx.setLineDash([]);

// Líneas de velocidad en el asfalto
ctx.strokeStyle = 'rgba(255, 212, 59, 0.72)';
ctx.lineWidth = 8;
ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(42, 412);
ctx.quadraticCurveTo(256, 372, 470, 405);
ctx.stroke();
ctx.restore();

// 4. Bandera ajedrezada sutil en esquina superior derecha
ctx.save();
ctx.globalAlpha = 0.25;
drawCheckeredStrip(ctx, 352, -16, 210, 72, 9, 3, 0.28);
ctx.restore();

// 5. Monedas doradas y destellos alrededor del kart
drawCoin(ctx, 76, 122, 31, -0.25);
drawCoin(ctx, 444, 146, 27, 0.28);
drawStar(ctx, 118, 66, 4, 22, 8, '#fff7a8', '#ffbe0b');
drawStar(ctx, 416, 78, 4, 26, 9, '#ffffff', '#00f5ff');
drawStar(ctx, 64, 248, 4, 16, 6, '#7bf5ff', '#00f5ff');

// 6. KART + PILOTO PROTAGONISTA (GRANDE, CENTRADO Y EXPLOSIVO)
drawHeroRallyKart(ctx, 266, 242, 1.12, -0.06);

// 7. INSIGNIA 3D ULTRA-LEGIBLE ABAJO ("KO RALLY")
// Cinta oscura curva de soporte para contraste máximo
ctx.save();
const ribG = ctx.createLinearGradient(56, 396, 456, 488);
ribG.addColorStop(0, '#0a1229');
ribG.addColorStop(0.5, '#172554');
ribG.addColorStop(1, '#0a1229');
ctx.fillStyle = ribG;
roundRectPath(ctx, 44, 402, 424, 86, 26);
ctx.fill();
ctx.lineWidth = 6;
ctx.strokeStyle = '#ffbe0b';
ctx.stroke();
ctx.restore();

drawArcadeText3D(ctx, 'KO RALLY', 256, 446, 74, '#fff9c4', '#ffcc00', '#ff6a00', 8, -0.11);

// 8. Marco interior brillante dorado-cían que hace explotar el ícono en Play Store
ctx.save();
const borderG = ctx.createLinearGradient(0, 0, 512, 512);
borderG.addColorStop(0, '#fff3a1');
borderG.addColorStop(0.35, '#ff9f1c');
borderG.addColorStop(0.7, '#ff2a3c');
borderG.addColorStop(1, '#00e5ff');
ctx.strokeStyle = borderG;
ctx.lineWidth = 18;
ctx.strokeRect(9, 9, 494, 494);
ctx.restore();
</script>
</body>
</html>`;
}

function buildFeatureGraphicHtml() {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:#081326;width:1024px;height:500px;}canvas{display:block;width:1024px;height:500px;}</style></head>
<body>
<canvas id="c" width="2048" height="1000"></canvas>
<script>
${SHARED_ART_JS}
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
ctx.scale(2, 2); // supersampling 2x -> 1024x500 razor sharp

// 1. Fondo panorámico épico: noche neón a la derecha + explosión solar detrás del kart a la izquierda
const bg = ctx.createLinearGradient(0, 0, 1024, 500);
bg.addColorStop(0, '#0077ff');
bg.addColorStop(0.45, '#13205a');
bg.addColorStop(1, '#090e26');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, 1024, 500);

// Sunburst centrado detrás del kart (lado izquierdo)
drawSunburst(ctx, 290, 250, 780, 28, 'rgba(255, 206, 54, 0.22)', 'rgba(0, 238, 255, 0.12)');

// Resplandor cálido detrás del kart
const aura = ctx.createRadialGradient(285, 240, 20, 285, 240, 280);
aura.addColorStop(0, 'rgba(255, 248, 168, 0.92)');
aura.addColorStop(0.45, 'rgba(255, 136, 0, 0.42)');
aura.addColorStop(1, 'rgba(255, 100, 0, 0)');
ctx.fillStyle = aura;
ctx.fillRect(0, 0, 1024, 500);

// Silueta estilizada de montañas + skyline lejano
ctx.save();
ctx.fillStyle = 'rgba(13, 24, 56, 0.72)';
ctx.beginPath();
ctx.moveTo(0, 320);
ctx.lineTo(120, 248);
ctx.lineTo(240, 292);
ctx.lineTo(390, 210);
ctx.lineTo(540, 290);
ctx.lineTo(660, 232);
ctx.lineTo(790, 280);
ctx.lineTo(930, 224);
ctx.lineTo(1024, 272);
ctx.lineTo(1024, 500);
ctx.lineTo(0, 500);
ctx.closePath();
ctx.fill();
ctx.restore();

// 2. Carretera de rally dinámica cruzando todo el banner
ctx.save();
const roadG = ctx.createLinearGradient(0, 315, 0, 500);
roadG.addColorStop(0, '#2c3b59');
roadG.addColorStop(0.45, '#182136');
roadG.addColorStop(1, '#090e1d');
ctx.fillStyle = roadG;
ctx.beginPath();
ctx.moveTo(0, 368);
ctx.bezierCurveTo(280, 296, 650, 312, 1024, 386);
ctx.lineTo(1024, 500);
ctx.lineTo(0, 500);
ctx.closePath();
ctx.fill();

// Piano rojo-blanco en el borde de la curva
ctx.lineWidth = 14;
ctx.strokeStyle = '#ff2a3c';
ctx.beginPath();
ctx.moveTo(0, 368);
ctx.bezierCurveTo(280, 296, 650, 312, 1024, 386);
ctx.stroke();
ctx.setLineDash([34, 34]);
ctx.strokeStyle = '#ffffff';
ctx.stroke();
ctx.setLineDash([]);

// Franja amarilla central de pista
ctx.strokeStyle = 'rgba(255, 210, 48, 0.78)';
ctx.lineWidth = 8;
ctx.beginPath();
ctx.moveTo(0, 444);
ctx.bezierCurveTo(300, 382, 650, 398, 1024, 464);
ctx.stroke();
ctx.restore();

// Líneas de velocidad horizontales neón
ctx.save();
ctx.globalCompositeOperation = 'lighter';
for (let i = 0; i < 10; i++) {
  const ly = 55 + i * 38;
  const lx = 40 + (i % 3) * 65;
  const lw = 110 + (i % 4) * 55;
  ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 245, 255, 0.35)' : 'rgba(255, 210, 60, 0.32)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx + lw, ly - 10);
  ctx.stroke();
}
ctx.restore();

// Bandera a cuadros superior izquierda y derecha
ctx.save();
ctx.globalAlpha = 0.24;
drawCheckeredStrip(ctx, -20, -10, 240, 62, 10, 3, -0.18);
drawCheckeredStrip(ctx, 820, -16, 240, 62, 10, 3, 0.18);
ctx.restore();

// Monedas & chispas decorativas
drawCoin(ctx, 88, 134, 32, -0.26);
drawCoin(ctx, 472, 108, 26, 0.24);
drawCoin(ctx, 132, 424, 24, -0.18);
drawStar(ctx, 434, 62, 4, 22, 8, '#ffffff', '#00f5ff');
drawStar(ctx, 148, 72, 4, 20, 7, '#fff7a8', '#ffbe0b');
drawStar(ctx, 948, 76, 4, 24, 8, '#7bf5ff', '#00f5ff');

// 3. KART + PILOTO PROTAGONISTA A LA IZQUIERDA
drawHeroRallyKart(ctx, 272, 268, 1.18, -0.05);

// 4. PANEL DE TÍTULO + ESLOGAN + INSIGNIAS A LA DERECHA (x: 500..990)
// Resplandor detrás del logo
const titleGlow = ctx.createRadialGradient(745, 195, 20, 745, 195, 260);
titleGlow.addColorStop(0, 'rgba(0, 195, 255, 0.34)');
titleGlow.addColorStop(0.6, 'rgba(255, 120, 0, 0.14)');
titleGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = titleGlow;
ctx.fillRect(460, 0, 564, 420);

// Título principal en 2 líneas de impacto máximo
drawArcadeText3D(ctx, 'k-LocokaPe', 744, 132, 74, '#ffffff', '#ffe55c', '#ff9900', 10, -0.12);
drawArcadeText3D(ctx, 'ko RALLY', 744, 228, 92, '#fff0a6', '#ff5400', '#d00027', 11, -0.12);

// Píldora llamativa con el eslogan oficial
ctx.save();
const pillG = ctx.createLinearGradient(514, 294, 974, 352);
pillG.addColorStop(0, '#00e5ff');
pillG.addColorStop(0.5, '#00b4d8');
pillG.addColorStop(1, '#0077ff');
ctx.fillStyle = pillG;
ctx.shadowColor = 'rgba(0, 229, 255, 0.55)';
ctx.shadowBlur = 22;
roundRectPath(ctx, 514, 296, 460, 56, 28);
ctx.fill();
ctx.shadowBlur = 0;
ctx.lineWidth = 4.5;
ctx.strokeStyle = '#ffffff';
ctx.stroke();

ctx.fillStyle = '#071126';
ctx.font = '900 24px "Arial Black", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('PROBÁ CÓMO CONDUCE TU ÍDOLO', 744, 325);
ctx.restore();

// 3 chips dorados de características debajo
const chips = [
  { x: 586, label: '51 ETAPAS' },
  { x: 744, label: '33 PILOTOS' },
  { x: 902, label: 'NITRO 3D' },
];
for (const ch of chips) {
  ctx.save();
  const cg = ctx.createLinearGradient(ch.x - 70, 380, ch.x + 70, 426);
  cg.addColorStop(0, '#172554');
  cg.addColorStop(1, '#0b132b');
  ctx.fillStyle = cg;
  roundRectPath(ctx, ch.x - 70, 382, 140, 44, 14);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#ffbe0b';
  ctx.stroke();

  ctx.fillStyle = '#fff5b8';
  ctx.font = '900 18px "Arial Black", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch.label, ch.x, 405);
  ctx.restore();
}

// Marco exterior sutil brillante
ctx.save();
const fBorder = ctx.createLinearGradient(0, 0, 1024, 500);
fBorder.addColorStop(0, '#ffbe0b');
fBorder.addColorStop(0.5, '#ff2a3c');
fBorder.addColorStop(1, '#00e5ff');
ctx.strokeStyle = fBorder;
ctx.lineWidth = 10;
ctx.strokeRect(5, 5, 1014, 490);
ctx.restore();
</script>
</body>
</html>`;
}

function renderHtmlToPng(browser, html, width, height, outPath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kloco-art-'));
  const htmlPath = path.join(tmpDir, 'render.html');
  const userDataDir = path.join(tmpDir, 'profile');
  fs.writeFileSync(htmlPath, html, 'utf8');
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');

  try {
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${userDataDir}`,
        `--window-size=${width},${height}`,
        `--screenshot=${outPath}`,
        fileUrl,
      ],
      { stdio: 'pipe', timeout: 30000 }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const browser = findBrowser();
  fs.mkdirSync(KIT_DIR, { recursive: true });

  const icon512 = path.join(KIT_DIR, 'icono-512.png');
  const icon192 = path.join(WEB_DIR, 'via192.png');
  const webIcon512 = path.join(WEB_DIR, 'via512.png');
  const feature1024 = path.join(KIT_DIR, 'grafica-1024x500.png');

  console.log('Renderizando icono-512.png (512x512)...');
  renderHtmlToPng(browser, buildIconHtml(512), 512, 512, icon512);
  fs.copyFileSync(icon512, webIcon512);

  console.log('Renderizando via192.png (192x192)...');
  renderHtmlToPng(browser, buildIconHtml(192), 192, 192, icon192);

  console.log('Renderizando grafica-1024x500.png (1024x500)...');
  renderHtmlToPng(browser, buildFeatureGraphicHtml(), 1024, 500, feature1024);

  for (const f of [icon512, icon192, feature1024]) {
    const buf = fs.readFileSync(f);
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    console.log(`OK ${path.relative(ROOT, f)} -> ${w}x${h} px (${(buf.length / 1024).toFixed(1)} KB)`);
  }
}

main();
