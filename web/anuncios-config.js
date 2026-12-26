'use strict';

// Configuración unificada de monetización multitienda (Google Play, iOS App Store,
// portales web como Poki / CrazyGames / GameDistribution y Google AdSense H5 Games).
//
// IMPORTANTE ANTES DE SUBIR A PRODUCCIÓN EN PLAY STORE / APP STORE:
// 1. Reemplazá los IDs de muestra de abajo por tus bloques reales de AdMob.
// 2. Cambiá `pruebas: false` (eso desactiva también el simulador local de prueba).
// 3. El App ID de AdMob (con ~) va en AndroidManifest.xml / Info.plist.
window.ANUNCIOS_CONFIG = {
  pruebas: false,
  simularEnLocal: false, // Desactivado en producción para cumplir políticas de Google Play / AdMob
  android: {
    appId: 'ca-app-pub-4952394084321210~2957372100',
    banner: 'ca-app-pub-4952394084321210/7216181319',
    intersticial: 'ca-app-pub-4952394084321210/1858370868',
    recompensado: 'ca-app-pub-4952394084321210/1772282946'
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    intersticial: 'ca-app-pub-3940256099942544/4411468910',
    recompensado: 'ca-app-pub-3940256099942544/1712485313'
  },
  // Reglas estrictas para cumplir Políticas de Google Play ("Better Ads"):
  // - CERO anuncios sorpresa en medio de la conducción ni al tocar "Reintentar".
  // - Primeros tramos libres de intersticiales para enganchar al jugador (retención D1).
  // - Enfriamiento mínimo entre intersticiales y tras ver un video recompensado.
  nivelesSinAnuncios: 2,
  intersticialCadaNiveles: 3,
  intersticialMinSegundos: 150,
  revivirPorTramo: 1,
  auxilioTallerPorTramo: 1
};
