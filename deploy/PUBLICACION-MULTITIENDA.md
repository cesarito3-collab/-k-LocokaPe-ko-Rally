# Guía Completa de Publicación y Monetización Multitienda · Gran Carrera: A Fondo

Esta guía detalla cómo publicar el aplicativo y activar la monetización en **Google Play Store**, **Apple App Store (iOS)**, **Portales de Juegos Web / Web Propia**, **Microsoft Store (Windows)**, **macOS** y **Linux**, cumpliendo al 100 % las políticas de cada plataforma.

---

## 1. Cumplimiento Estricto de Políticas de Google Play Store (Monetización y PI)

Google Play audita cuatro puntos críticos en juegos con publicidad. El código de `web/anuncios.js`, `web/anuncios-config.js` y `web/world-tour.js` ya incorpora todas las salvaguardas técnicas:

1. **Política de Anuncios Interferentes y Clics Accidentales (Better Ads Standards):**
   - **Prohibido por Google:** Mostrar intersticiales sorpresivos mientras el jugador conduce, al abrir la app, al salir de la app o inmediatamente en cada botón. Poner banners pegados a botones táctiles de juego.
   - **Cómo lo resuelve nuestro código:**
     - `Anuncios.notificarJuegoActivo(true)` **oculta automáticamente el banner** en cuanto empieza la carrera (`mode === 'play'`), dejando los botones `◀ ▶ ↑ ↓ X C` 100 % libres de anuncios cercanos.
     - Los intersticiales (`Anuncios.alPasarNivel`) solo pueden dispararse en **cortes naturales entre tramos completados**, nunca en los primeros 2 niveles (`nivelesSinAnuncios: 2`), máximo 1 cada 3 tramos (`intersticialCadaNiveles: 3`) y con al menos **150 segundos** de separación (`intersticialMinSegundos: 150`). Tampoco saltan nunca después de ver un video recompensado ni al tocar *Reintentar*.
     - Los **3 anuncios recompensados** (*Grúa Exprés*, *Patrocinio de Boxes* y *Duplicar Botín*) son 100 % opcionales y claramente etiquetados con `🎬 Ver anuncio`.

2. **Política de Propiedad Intelectual y Suplantación (Impersonation):**
   - Se eliminaron marcas registradas deportivas de estadios en textos y carteles 3D (usando nombres ficticios como *Coliseo Blaugrana*, *Coliseo Blanco*, *Estadio del Río*, *Caldera Azul*).
   - Los 23 pilotos tienen nombres caricaturescos originales (*El Mesías del Gol*, *Don Brincolín*, *El León del Recorte*, *Conejo del Álbum*, etc.) y declaración explícita de parodia ficticia en `creditos.html`.
   - En la ficha de Play Store **NO uses nombres reales de celebridades, políticos, futbolistas ni clubes** ni en el título, ni en la descripción, ni en las capturas.

3. **Política de Pagos en la Aplicación (Google Play Billing / Apple IAP):**
   - `bindSponsors()` detecta automáticamente `android` e `ios` (`document.documentElement.dataset.platform`) y **oculta cualquier banner de patrocinio web externo** en las tiendas móviles.

4. **Consentimiento Europeo (GDPR / UMP) y Seguridad de Datos (Data Safety):**
   - `anuncios.js` ejecuta `requestConsentInfo()` + `showConsentForm()` (Google UMP) en Android/iOS y `requestTrackingAuthorization()` (ATT) en iOS antes de servir anuncios personalizados.
   - Alojá `web/privacidad.html` en una URL HTTPS pública (tras completar `[COMPLETAR FECHA]`, `[TU NOMBRE O ESTUDIO]` y `[TU CORREO DE SOPORTE]`) y pegá ese enlace en Play Console y App Store Connect.

---

## 2. Publicación en Google Play Store (Android · AAB)

1. Creá tu cuenta y la aplicación en **Google AdMob** y generá 3 bloques de anuncios para Android:
   - **Banner adaptativo**
   - **Intersticial**
   - **Recompensado (Rewarded)**
2. Editá `web/anuncios-config.js`:
   - Reemplazá `android.banner`, `android.intersticial` y `android.recompensado` por tus IDs (`ca-app-pub-.../...`).
   - Cambiá `pruebas: false` y `simularEnLocal: false` únicamente cuando generes el `.aab` de producción (mientras pruebes en tu teléfono, mantené `pruebas: true` para no invalidar tu cuenta AdMob).
3. Inicializá el proyecto nativo Android con Capacitor:
   ```bash
   npm install
   npm run mobile:init-android
   npm run mobile:open-android
   ```
4. En **Android Studio**:
   - En `android/app/src/main/AndroidManifest.xml`, dentro de `<application>`, verificá que esté tu App ID de AdMob:
     ```xml
     <meta-data
         android:name="com.google.android.gms.ads.APPLICATION_ID"
         android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"/>
     ```
   - Elegí **Build → Generate Signed App Bundle / APK → Android App Bundle (.aab)**.
5. En **Google Play Console**:
   - ** Audiencia objetivo:** *13 años o más* (Adolescentes / Público general, **NO marques menores de 13 años** para evitar restricciones de Families Policy con AdMob estándar).
   - **Contiene anuncios:** *Sí*.
   - **Seguridad de los datos (Data Safety):** Declarar recopilación por SDK de terceros (AdMob): *Identificadores del dispositivo o de otro tipo*, *Ubicación aproximada (por IP)*, *Interacciones con la app* y *Diagnósticos*, cifrados en tránsito.
   - **Activos gráficos:** Usá los recursos base incluidos en `kit-google-play/`.

---

## 3. Publicación en Apple App Store (iOS / iPadOS / macOS Apple Silicon)

1. En una Mac con Xcode instalado, creá tus 3 bloques de anuncios iOS en **Google AdMob** y colocalos en `ios` dentro de `web/anuncios-config.js`.
2. Ejecutá:
   ```bash
   npm install
   npm run mobile:init-ios
   npm run mobile:open-ios
   ```
3. En Xcode, abrí `Info.plist` y agregá:
   - `GADApplicationIdentifier`: tu App ID de AdMob iOS (`ca-app-pub-XXXXXXXXXXXXXXXX~ZZZZZZZZZZ`).
   - `NSUserTrackingUsageDescription`: `"Usamos este identificador para mostrarte anuncios más relevantes y evitar repetir los mismos anuncios."`
   - `SKAdNetworkItems`: los identificadores SKAdNetwork oficiales de Google AdMob.
4. Archivá desde **Product → Archive** y subilo a **App Store Connect**. (En Mac con chip M1/M2/M3/M4 también queda disponible automáticamente si dejás habilitada la casilla de Mac o podés compilar el DMG nativo del paso 5).

---

## 4. Publicación en Portales de Juegos Web y Sitio Propio

El adaptador `web/anuncios.js` detecta automáticamente el SDK del portal donde esté alojado el juego:

| Plataforma Web | Cómo monetizar sin tocar la lógica del juego |
|---|---|
| **Poki** (`poki.com`) | Incluí `<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>` antes de `anuncios.js`. Ya están conectados `gameplayStart`, `gameplayStop`, `happyTime`, `commercialBreak` y `rewardedBreak`. |
| **CrazyGames** (`crazygames.com`) | Incluí `<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>` antes de `anuncios.js`. Soporta midgame, rewarded y happytime automáticamente. |
| **GameDistribution** (`gamedistribution.com`) | Definí `window.GD_OPTIONS = { gameId: "TU_ID" }` y cargá `main.min.js` de GameDistribution. |
| **Sitio Web Propio (Cloudflare Pages / Netlify / Vercel)** | Subí la carpeta `web/` como sitio estático HTTPS. Tenés **2 vías de ingreso**: **Google AdSense for H5 Games** (`adBreak`) y/o patrocinadores directos editando `web/patrocinio.js` (`activo: true`). Además, no olvides publicar `/app-ads.txt` en la raíz de tu dominio para verificar AdMob. |
| **itch.io / Newgrounds** | Comprimí el contenido de `web/` en un `.zip` (con `index.html` en la raíz del zip) y subilo como proyecto HTML5 marcando *Fullscreen button* y *SharedArrayBuffer / WebGL*. |

> **Importante antes de subir a Web Pública:** En `web/anuncios-config.js`, poné `simularEnLocal: false` y `pruebas: false`.

---

## 5. Publicación en Tienda de Windows (Microsoft Store), macOS y Linux

El proyecto incluye dos modalidades listas para escritorio:

### Opción A — Microsoft Store (MSIX / AppX), Instalador Windows (.exe), macOS (.dmg) y Linux (.AppImage / .deb)
Con `desktop/electron-main.cjs` y `electron-builder` ya configurados en `package.json`:
```bash
npm install
# Probar ventana nativa en escritorio (F11 alterna pantalla completa):
npm run desktop:start

# Generar instalador .exe + paquete .appx para Microsoft Partner Center (Windows Store):
npm run desktop:win

# Generar .dmg y .zip para macOS (ejecutar en Mac):
npm run desktop:mac

# Generar .AppImage y .deb para Linux / Steam Deck / Flathub / Snapcraft:
npm run desktop:linux
```
*Nota de monetización en Escritorio:* Microsoft Store, Mac App Store y Steam funcionan mucho mejor vendiendo la edición de escritorio como **Edición Premium Sin Anuncios** (por ejemplo USD 1.99 – USD 3.99) o gratuita con patrocinio directo. En escritorio nativo `anuncios.js` desactiva automáticamente AdMob para que la experiencia sea limpia y sin rechazos de revisión.

### Opción B — PWA en Microsoft Store (PWABuilder · Peso mínimo <15 MB)
Si ya publicaste `web/` en tu propio dominio HTTPS, entrá a **pwabuilder.com**, pegá tu URL y descargá el paquete **Windows Store (MSIX)** listo para subir a Microsoft Partner Center en 5 minutos.
