'use strict';

// Motor universal de anuncios y cumplimiento de políticas:
// · Móvil nativo (Android Play Store / iOS App Store): Capacitor + @capacitor-community/admob
//   con consentimiento UMP (GDPR/EEE/UK) + ATT en iOS + Banner solo en menús.
// · Portales de juegos web: PokiSDK, CrazyGames.SDK, GameDistribution (gdsdk) y Google H5 (adBreak).
// · Modo prueba local: cuando pruebas=true en localhost/file:// permite verificar el flujo recompensado.
const Anuncios = (() => {
  const cfg = window.ANUNCIOS_CONFIG || {};
  const cap = window.Capacitor;
  const nativo = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const plataforma = nativo ? cap.getPlatform() : 'web';
  if (nativo) document.documentElement.dataset.platform = plataforma;

  let admob = null, proveedor = 'ninguno', listo = false;
  let ultimoIntersticial = 0, nivelesDesdeAnuncio = 0, bannerVisible = false, bannerCreado = false;
  let recompensadoCargado = null, intersticialCargado = null;

  function esEntornoLocal() {
    return location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  }
  function ids() { return cfg[plataforma] || {}; }
  function pluginAdMob() {
    if (!nativo) return null;
    return (cap.Plugins && cap.Plugins.AdMob) || (cap.registerPlugin ? cap.registerPlugin('AdMob') : null);
  }

  async function iniciar() {
    admob = pluginAdMob();
    if (admob) {
      try {
        await admob.initialize({ initializeForTesting: !!cfg.pruebas });
        if (plataforma === 'ios' && admob.trackingAuthorizationStatus) {
          const t = await admob.trackingAuthorizationStatus();
          if (t && t.status === 'notDetermined') await admob.requestTrackingAuthorization();
        }
        if (admob.requestConsentInfo) {
          const c = await admob.requestConsentInfo();
          if (c && c.isConsentFormAvailable && c.status === 'REQUIRED') await admob.showConsentForm();
        }
        proveedor = 'admob';
        listo = true;
        precargarAdMob();
        return true;
      } catch {
        listo = false;
      }
    }
    if (window.PokiSDK) {
      try { await window.PokiSDK.init(); proveedor = 'poki'; listo = true; return true; } catch {}
    }
    if (window.CrazyGames?.SDK) {
      try { await window.CrazyGames.SDK.init(); proveedor = 'crazygames'; listo = true; return true; } catch {}
    }
    if (window.gdsdk && typeof window.gdsdk.showAd === 'function') {
      proveedor = 'gamedistribution'; listo = true; return true;
    }
    if (typeof window.adBreak === 'function') {
      proveedor = 'h5-adsense'; listo = true; return true;
    }
    if (cfg.pruebas && cfg.simularEnLocal && esEntornoLocal()) {
      proveedor = 'simulador-prueba';
      listo = true;
      return true;
    }
    return false;
  }

  function precargarAdMob() {
    if (proveedor !== 'admob') return;
    if (!recompensadoCargado && ids().recompensado && admob.prepareRewardVideoAd) {
      recompensadoCargado = admob.prepareRewardVideoAd({ adId: ids().recompensado, isTesting: !!cfg.pruebas })
        .then(() => true).catch(() => { recompensadoCargado = null; return false; });
    }
    if (!intersticialCargado && ids().intersticial && admob.prepareInterstitial) {
      intersticialCargado = admob.prepareInterstitial({ adId: ids().intersticial, isTesting: !!cfg.pruebas })
        .then(() => true).catch(() => { intersticialCargado = null; return false; });
    }
  }

  // Banner adaptativo: SOLO visible en menú principal / resultados, NUNCA en carrera
  // para evitar clics accidentales sobre los controles táctiles (Política de Google Play).
  async function mostrarBannerMenu(mostrar) {
    if (proveedor !== 'admob' || !ids().banner || !admob.showBanner) return;
    try {
      if (mostrar && !bannerVisible) {
        if (bannerCreado && admob.resumeBanner) {
          await admob.resumeBanner();
        } else {
          await admob.showBanner({
            adId: ids().banner,
            adSize: 'ADAPTIVE_BANNER',
            position: 'BOTTOM_CENTER',
            margin: 0,
            isTesting: !!cfg.pruebas
          });
          bannerCreado = true;
        }
        bannerVisible = true;
      } else if (!mostrar && bannerVisible && admob.hideBanner) {
        await admob.hideBanner();
        bannerVisible = false;
      }
    } catch {}
  }

  function notificarJuegoActivo(activo) {
    mostrarBannerMenu(!activo);
    try {
      if (proveedor === 'poki') {
        if (activo) window.PokiSDK.gameplayStart(); else window.PokiSDK.gameplayStop();
      } else if (proveedor === 'crazygames') {
        if (activo) window.CrazyGames.SDK.game.gameplayStart(); else window.CrazyGames.SDK.game.gameplayStop();
      }
    } catch {}
  }

  function celebrarMomento() {
    try {
      if (proveedor === 'poki' && window.PokiSDK.happyTime) window.PokiSDK.happyTime(0.6);
      if (proveedor === 'crazygames') window.CrazyGames.SDK.game.happytime();
    } catch {}
  }

  function simularAnuncioLocal(titulo) {
    return new Promise(resolve => {
      const dlg = document.createElement('dialog');
      dlg.className = 'ad-sim-dialog';
      let restante = 3;
      dlg.innerHTML = `<p class="edition">MODO PRUEBA DE ANUNCIOS (SOLO LOCAL)</p>
        <h3>${titulo}</h3>
        <p>En Play Store / iOS / Portales aquí se reproduce el video de AdMob o del portal con audio silenciado.</p>
        <p id="ad-sim-timer">Recompensa lista en <strong>3 s</strong>…</p>
        <div class="actions"><button type="button" id="ad-sim-claim" class="primary" disabled>Esperando video…</button>
        <button type="button" id="ad-sim-cancel">Cancelar</button></div>`;
      document.body.append(dlg);
      dlg.showModal();
      const btnClaim = dlg.querySelector('#ad-sim-claim');
      const btnCancel = dlg.querySelector('#ad-sim-cancel');
      const timerEl = dlg.querySelector('#ad-sim-timer');
      const iv = setInterval(() => {
        restante--;
        if (restante <= 0) {
          clearInterval(iv);
          timerEl.textContent = '¡Anuncio completado! Tocá para recibir tu premio.';
          btnClaim.disabled = false;
          btnClaim.textContent = 'Recibir recompensa →';
          btnClaim.focus();
        } else {
          timerEl.innerHTML = `Recompensa lista en <strong>${restante} s</strong>…`;
        }
      }, 850);
      const cerrar = exito => { clearInterval(iv); dlg.close(); dlg.remove(); resolve(exito); };
      btnClaim.onclick = () => cerrar(true);
      btnCancel.onclick = () => cerrar(false);
      dlg.oncancel = e => { e.preventDefault(); cerrar(false); };
    });
  }

  async function recompensa(motivo = 'Recompensa') {
    if (!listo) return false;
    let gano = false;
    if (proveedor === 'admob') {
      const cargado = recompensadoCargado ? await recompensadoCargado : false;
      recompensadoCargado = null;
      if (!cargado) { precargarAdMob(); return false; }
      const oyente = admob.addListener ? await admob.addListener('onRewardedVideoAdReward', () => { gano = true; }) : null;
      try {
        const item = await admob.showRewardVideoAd();
        if (item && (item.amount > 0 || item.type)) gano = true;
      } catch {}
      if (oyente?.remove) oyente.remove();
      precargarAdMob();
    } else if (proveedor === 'poki') {
      try { gano = Boolean(await window.PokiSDK.rewardedBreak()); } catch {}
    } else if (proveedor === 'crazygames') {
      gano = await new Promise(res => {
        window.CrazyGames.SDK.ad.requestAd('rewarded', {
          adFinished: () => res(true),
          adError: () => res(false),
          adStarted: () => {}
        });
      });
    } else if (proveedor === 'gamedistribution') {
      try { await window.gdsdk.showAd('rewarded'); gano = true; } catch {}
    } else if (proveedor === 'h5-adsense') {
      gano = await new Promise(res => {
        let premiado = false;
        window.adBreak({
          type: 'reward',
          name: motivo,
          beforeReward: showAdFn => showAdFn(),
          adViewed: () => { premiado = true; },
          adDismissed: () => res(false),
          adBreakDone: () => res(premiado)
        });
      });
    } else if (proveedor === 'simulador-prueba') {
      gano = await simularAnuncioLocal(motivo);
    }
    if (gano) ultimoIntersticial = Date.now(); // Evita encadenar un intersticial enseguida
    return gano;
  }

  async function alPasarNivel(nivel = 1) {
    nivelesDesdeAnuncio++;
    if (!listo || nivel < (cfg.nivelesSinAnuncios ?? 2)) return false;
    if (nivelesDesdeAnuncio < (cfg.intersticialCadaNiveles ?? 3)) return false;
    if (Date.now() - ultimoIntersticial < (cfg.intersticialMinSegundos ?? 150) * 1000) return false;
    let mostrado = false;
    if (proveedor === 'admob') {
      const cargado = intersticialCargado ? await intersticialCargado : false;
      intersticialCargado = null;
      if (!cargado) { precargarAdMob(); return false; }
      try { await admob.showInterstitial(); mostrado = true; } catch {}
      precargarAdMob();
    } else if (proveedor === 'poki') {
      try { await window.PokiSDK.commercialBreak(); mostrado = true; } catch {}
    } else if (proveedor === 'crazygames') {
      mostrado = await new Promise(res => {
        window.CrazyGames.SDK.ad.requestAd('midgame', {
          adFinished: () => res(true),
          adError: () => res(false),
          adStarted: () => {}
        });
      });
    } else if (proveedor === 'gamedistribution') {
      try { await window.gdsdk.showAd(); mostrado = true; } catch {}
    } else if (proveedor === 'h5-adsense') {
      mostrado = await new Promise(res => {
        window.adBreak({ type: 'next', name: 'siguiente-tramo', adBreakDone: () => res(true) });
      });
    }
    if (mostrado) {
      ultimoIntersticial = Date.now();
      nivelesDesdeAnuncio = 0;
    }
    return mostrado;
  }

  return {
    nativo,
    plataforma,
    iniciar,
    recompensa,
    alPasarNivel,
    notificarJuegoActivo,
    celebrarMomento,
    mostrarBannerMenu,
    get disponible() { return listo; },
    get proveedor() { return proveedor; },
    revivirPorTramo: cfg.revivirPorTramo ?? 1,
    auxilioTallerPorTramo: cfg.auxilioTallerPorTramo ?? 1
  };
})();
Anuncios.iniciar();
