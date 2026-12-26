#!/usr/bin/env node
/**
 * Servidor HTTP estático sin dependencias externas para probar Gran Carrera · A Fondo en local
 * Soporta WebAssembly (.wasm), Service Worker, manifiesto PWA y peticiones Range para MP3.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "web");
const BASE_PORT = Number(process.env.PORT) || 8080;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".wasm": "application/wasm",
  ".task": "application/octet-stream",
};

function createAppServer() {
  return http.createServer((req, res) => {
    try {
      const cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);
      const relPath = cleanUrl === "/" ? "/index.html" : cleanUrl;
      const filePath = path.resolve(ROOT, "." + relPath);
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const stat = fs.statSync(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME[ext] || "application/octet-stream";
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
        if (start >= stat.size || end >= stat.size) {
          res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
          res.end();
          return;
        }
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": contentType,
          "Cache-Control": "no-cache",
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }

      res.writeHead(200, {
        "Content-Length": stat.size,
        "Accept-Ranges": "bytes",
        "Content-Type": contentType,
        "Cache-Control": "no-cache",
      });
      fs.createReadStream(filePath).pipe(res);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err.message || err));
    }
  });
}

function listenFrom(port) {
  const server = createAppServer();
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE" && port < BASE_PORT + 20) {
      listenFrom(port + 1);
    } else {
      console.error("Error al iniciar servidor:", err);
      process.exit(1);
    }
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`SERVIDOR_LISTO=http://localhost:${port}`);
  });
}

listenFrom(BASE_PORT);
