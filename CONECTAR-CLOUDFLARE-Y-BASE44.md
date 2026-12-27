# Publicar k-LocokaPe ko Rally v3.0.0 en Cloudflare + dominio Base44 (bachipy.com)

El juego web está en la carpeta `web/` y se publica tal cual (sin build). Dominio sugerido: **rally.bachipy.com** (así no se toca la app de Base44 en `bachipy.com`).

## 1. Publicar en Cloudflare
**Opción A – Desde tu PC (1 comando):**
```
cd D:\klocokapekorally
npx wrangler login
npx wrangler deploy
```
Te da una URL `https://klocokapekorally.<tu-subdominio>.workers.dev`.

**Opción B – Automático desde GitHub:**
Cloudflare → Workers & Pages → Create → Import a repository → `cesarito3-collab/-k-LocokaPe-ko-Rally`.
Build command: (vacío). Deploy command: `npx wrangler deploy`. Cada `git push` republica.

## 2. Conectar rally.bachipy.com
1. En Cloudflare: Worker `klocokapekorally` → Settings → Domains & Routes → Add → Custom domain → `rally.bachipy.com`.
   Si Cloudflare no administra bachipy.com, usá el registro CNAME del paso siguiente.
2. En Base44 → https://billing.base44.com/manage-domains?domainName=bachipy.com → DNS:
   - Tipo: `CNAME`  ·  Host: `rally`  ·  Valor: `klocokapekorally.<tu-subdominio>.workers.dev`
3. No modifiques el registro `A` de la raíz (`76.76.21.21`): es tu app de Base44.

## 3. Verificar AdMob
Abrí `https://rally.bachipy.com/app-ads.txt`. Debe mostrar:
```
google.com, pub-4952394084321210, DIRECT, f08c47fec0942fa0
```
Luego declará `rally.bachipy.com` como sitio del desarrollador en Play Console.
