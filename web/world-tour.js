'use strict';

// Expedición Mundial de 51 Niveles continuos (de Ushuaia a Siberia),
// con música regional original, desastres geográficos/urbanos (raudal, cataratas, grieta, derrumbe),
// motoqueiros y aduanas fronterizas entre países/regiones.
// Formato: [nombre, tema, cielo, terreno, bajo, arco, alto, cartel, config]
const RAW_WORLD_STAGES = [
  // ARGENTINA SUR & CORDILLERA (1..5)
  ['Ushuaia · Canal Beagle','hielo',0xb4ebff,0x8abcc7,'PINGÜINOS','CARTEL FIN DEL MUNDO','LOBO MARINO','Fin del mundo: los pingüinos cobran peaje en sardinas.',{country:'Argentina',flag:'🇦🇷',lowActor:'penguin',tallActor:'seal',cur:'ARS',mus:'villera',disaster:'grieta',prem:true}],
  ['El Calafate · Glaciar','hielo',0xb9edff,0x91bfc6,'PINGÜINOS','ARCO DEL GLACIAR','LOBO MARINO','El glaciar avanza dos metros por día; la obra vial, dos por año.',{country:'Argentina',flag:'🇦🇷',lowActor:'penguin',tallActor:'seal',cur:'ARS',mus:'villera',disaster:'grieta',aid:true}],
  ['El Chaltén · Fitz Roy','montaña',0xb8e2fb,0x929fb2,'HIELO BAJO','PASARELA ANDINA','PUESTO DE AUXILIO','Hasta los karts pidieron crampones para subir.',{country:'Argentina',flag:'🇦🇷',lowActor:'penguin',tallActor:'oxygen',cur:'ARS',mus:'andina',disaster:'derrumbe'}],
  ['Bariloche · Nahuel Huapi','hielo',0xaee4fc,0x7fa9b8,'PLACA DE HIELO','PÓRTICO ALPINO','CONTROL DE RUTA','Peaje en chocolate en rama y cadena obligatoria.',{country:'Argentina',flag:'🇦🇷',tallActor:'officer',zorro:'jaque-control',cur:'ARS',mus:'villera',disaster:'grieta',aid:true}],
  ['Mendoza · Aconcagua','montaña',0xc6defa,0xa9928b,'BARRICAS','ARCO DE VIÑEDO','PUESTO DE OXÍGENO','Vendimia en ruta: las barricas no ceden el paso.',{country:'Argentina',flag:'🇦🇷',tallActor:'oxygen',cur:'ARS',mus:'villera',disaster:'derrumbe'}],

  // CHILE (6..7) — ADUANA PASO CRISTO REDENTOR
  ['Santiago · Cordillera','ciudad',0xa9cef7,0x87939d,'CONOS VIALES','PÓRTICO ANDINO','ZORRO DE TRÁNSITO','Tiembla un poquito y el agente igual te pide papeles.',{country:'Chile',flag:'🇨🇱',border:'Paso Cristo Redentor',fee:45,tallActor:'officer',zorro:'jaque-zorro',riders:true,cur:'CLP',mus:'andina',disaster:'derrumbe'}],
  ['Valparaíso · Los Cerros','costa',0x95daf8,0x8ea39d,'GAVIOTAS','PUENTE DEL ASCENSOR','INSPECTOR DE PUERTO','La subida es tan brava que el kart pidió funicular.',{country:'Chile',flag:'🇨🇱',lowActor:'macaw',tallActor:'marshal',zorro:'jaque-radar',cur:'CLP',mus:'andina',disaster:'derrumbe',heal:true}],

  // ARGENTINA CENTRO & LITORAL (8..10) — ADUANA LIBERTADORES
  ['Córdoba · Las Sierras','llanura',0xa6ddfa,0x9fb46a,'FARDOS','ARCO SERRANO','PATRULLA CAMINERA','Acá el GPS dobla cantando cumbia y la caminera espera en la curva.',{country:'Argentina',flag:'🇦🇷',border:'Aduana Paso de los Libertadores',fee:50,tallActor:'officer',zorro:'jaque-caminera',cur:'ARS',mus:'villera',disaster:'bache'}],
  ['Rosario · Río Paraná','costa',0xa2d6f7,0x7da489,'BACHES COSTANEROS','PUENTE COLGANTE','CONTROL DE RIBERA','Carpinchos y radares comparten la rotonda.',{country:'Argentina',flag:'🇦🇷',tallActor:'officer',zorro:'jaque-radar',riders:true,cur:'ARS',mus:'villera',disaster:'raudal'}],
  ['Buenos Aires · Av. Nueve','fútbol',0x9eccfa,0x60a784,'MEDIALUNAS','TRIBUNA','CARRO DE DULCE','El Estadio del Río y la Caldera Azul compiten por la última medialuna.',{country:'Argentina',flag:'🇦🇷',riders:true,cur:'ARS',mus:'villera',disaster:'bache',aid:true,prem:true,landmark:'stadium-ar'}],

  // URUGUAY (11) — ADUANA PUENTE FRAY BENTOS
  ['Montevideo · La Rambla','costa',0x9bd9f7,0x8ea59b,'TERMOS','CARTEL RAMBLA','INSPECTOR CON MATE','Prohibido adelantar al que ceba con una sola mano.',{country:'Uruguay',flag:'🇺🇾',border:'Aduana Puente San Martín',fee:50,tallActor:'marshal',zorro:'jaque-control',cur:'UYU',mus:'villera',disaster:'oleaje'}],

  // PARAGUAY (12..16) — ADUANA FALCÓN–CLORINDA + POLCA PARAGUAYA + RAUDAL DE ASUNCIÓN
  ['Chaco · Ruta Transchaco','desierto',0xfac699,0xcd995b,'VÍBORA','CACTUS EN ARCO','PUESTO CAMINERA','Calor de 45 grados: hasta el radar pidió tereré bien frío.',{country:'Paraguay',flag:'🇵🇾',border:'Aduana Falcón–Clorinda',fee:55,lowActor:'snake',tallActor:'officer',zorro:'jaque-caminera',cur:'PYG',mus:'polca',disaster:'bache'}],
  ['Encarnación · Costanera','playa',0x92e4fc,0xf0ca88,'BACHES DE PLAYA','ARCO DE CARNAVAL','ZORRO CON SILBATO','Entre polca, comparsa y radar, el silbato suena en estéreo.',{country:'Paraguay',flag:'🇵🇾',tallActor:'officer',zorro:'jaque-zorro',riders:true,cur:'PYG',mus:'polca',disaster:'raudal',aid:true}],
  ['Asunción · Operativo Raudal','ciudad',0xaddbfd,0x8da36b,'BACHES VIP','RAUDAL','ZORRO DE TRÁNSITO','¡Cuidado con el raudal en la avenida y el zorro en la esquina!',{country:'Paraguay',flag:'🇵🇾',tallActor:'officer',zorro:'jaque-zorro',riders:true,pitHeavy:true,cur:'PYG',mus:'polca',disaster:'raudal',heal:true}],
  ['Villarrica · Ruta Guairá','llanura',0xace0f9,0x93b26d,'POZOS DE RUTA','PASARELA','CONTROL CAMINERA','En Guairá los carteles se leen al derecho y al revés.',{country:'Paraguay',flag:'🇵🇾',tallActor:'officer',zorro:'jaque-caminera',riders:true,cur:'PYG',mus:'polca',disaster:'bache'}],
  ['Ciudad del Este · Puente','selva',0x9bd9d7,0x258b72,'MOTOS CRUZANDO','PASARELA ADUANERA','ZORRO ADUANERO','Motos con cajas hasta el techo y el zorro pidiendo factura.',{country:'Paraguay',flag:'🇵🇾',tallActor:'officer',zorro:'jaque-zorro',riders:true,steals:true,cur:'PYG',mus:'polca',disaster:'raudal'}],

  // BRASIL (17..19) — ADUANA PUENTE DE LA AMISTAD + CATARATAS + SAMBA
  ['Foz de Iguazú · Cataratas','selva',0x95dfd9,0x2a8f6f,'TUCANES','CORTINA DE AGUA','VACAS SUELTAS','Bruma de la Garganta del Diablo: ¡que no te arrastre la catarata!',{country:'Brasil',flag:'🇧🇷',border:'Aduana Puente de la Amistad',fee:60,lowActor:'toucan',tallActor:'cow',pitHeavy:true,cur:'BRL',mus:'samba',disaster:'catarata',aid:true}],
  ['São Paulo · Av. Paulista','metrópolis',0x3d3869,0x4d466b,'MOTOBOYS','PUENTE ELEVADO','RADAR VIAL','Doscientos kilómetros de fila y motoqueiros zigzagueando a fondo.',{country:'Brasil',flag:'🇧🇷',tallActor:'marshal',zorro:'jaque-radar',riders:true,cur:'BRL',mus:'samba',disaster:'bache',prem:true}],
  ['Río de Janeiro · Copacabana','playa',0x8de4fc,0xf4cb8a,'GUACAMAYOS','CORDÓN DE SAMBA','PUESTO DE PLAYA','La batería de samba marca el ritmo del derrape.',{country:'Brasil',flag:'🇧🇷',lowActor:'macaw',riders:true,cur:'BRL',mus:'samba',disaster:'oleaje',aid:true}],

  // BOLIVIA (20..22) — ADUANA CORUMBÁ–PUERTO QUIJARRO
  ['Santa Cruz · Los Llanos','selva',0xa3e4d2,0x4c945c,'BANANAS','ARCO TROPICAL','CONTROL RUTERO','Humedad tropical: el parabrisas transpira antes que el piloto.',{country:'Bolivia',flag:'🇧🇴',border:'Aduana Corumbá–Quijarro',fee:60,tallActor:'officer',zorro:'jaque-control',riders:true,cur:'BOB',mus:'andina',disaster:'raudal'}],
  ['Salar de Uyuni','hielo',0xd4f2ff,0xbcd7e4,'COSTRA DE HIELO','PÓRTICO DE SAL','LLAMA BLANCA','Espejo infinito de sal helada: no sabés si derrapás o volás.',{country:'Bolivia',flag:'🇧🇴',lowActor:'llama',tallActor:'llama',cur:'BOB',mus:'andina',disaster:'grieta',heal:true}],
  ['La Paz · El Altiplano','montaña',0xbce3fb,0xa59bb3,'LLAMAS','ROCA BAJA','PUESTO DE OXÍGENO','A 3.600 metros hasta el turbo respira en cuotas.',{country:'Bolivia',flag:'🇧🇴',lowActor:'llama',tallActor:'oxygen',cur:'BOB',mus:'andina',disaster:'derrumbe',aid:true}],

  // PERÚ (23..24) — ADUANA DESAGUADERO
  ['Cusco · Valle Sagrado','montaña',0xb7dcf8,0x9a9387,'ALPACAS','PORTAL DE PIEDRA','LLAMA REAL','La alpaca cobra foto y peaje en la misma curva.',{country:'Perú',flag:'🇵🇪',border:'Aduana Desaguadero',fee:65,lowActor:'llama',tallActor:'llama',cur:'PEN',mus:'andina',disaster:'derrumbe'}],
  ['Lima · Costa Verde','costa',0xaecbd9,0x8c9799,'NEBLINA Y CONOS','PUENTE ACANTILADO','ZORRO COSTERO','Garúa fina, acantilado y operativo sorpresa en la curva.',{country:'Perú',flag:'🇵🇪',tallActor:'officer',zorro:'jaque-zorro',riders:true,cur:'PEN',mus:'andina',disaster:'derrumbe'}],

  // ECUADOR (25..26) — ADUANA HUAQUILLAS
  ['Guayaquil · Malecón','playa',0x94e0f9,0xdab882,'IGUANAS','PÉRGOLA DEL RÍO','INSPECTOR VIAL','Las iguanas cruzan con más autoridad que el semáforo.',{country:'Ecuador',flag:'🇪🇨',border:'Aduana Huaquillas',fee:65,lowActor:'snake',tallActor:'marshal',zorro:'jaque-control',riders:true,cur:'USD',mus:'caribe',disaster:'raudal'}],
  ['Quito · Mitad del Mundo','montaña',0xb0daf9,0x8f9d8c,'LÍNEA CERO','ARCO ECUATORIAL','RADAR EQUINOCCIAL','Un neumático en cada hemisferio y doble control.',{country:'Ecuador',flag:'🇪🇨',tallActor:'officer',zorro:'jaque-radar',cur:'USD',mus:'andina',disaster:'derrumbe'}],

  // COLOMBIA (27..29) — ADUANA PUENTE DE RUMICHACA
  ['Bogotá · Monserrate','ciudad',0xa2c4f2,0x778691,'TERMOS DE TINTO','PUENTE PEATONAL','PATRULLA VIAL','Sol, lluvia, motoqueiros y pico y placa en la misma cuadra.',{country:'Colombia',flag:'🇨🇴',border:'Aduana Puente de Rumichaca',fee:70,tallActor:'officer',zorro:'jaque-control',riders:true,cur:'COP',mus:'caribe',disaster:'raudal',aid:true}],
  ['Medellín · Aburrá','selva',0x9de5d6,0x488e55,'CANASTAS DE FLORES','ARCO SILLETERO','CAJAS EN RUTA','Subida eterna entre flores y motos a fondo.',{country:'Colombia',flag:'🇨🇴',riders:true,cur:'COP',mus:'caribe',disaster:'derrumbe',heal:true}],
  ['Cartagena · Las Murallas','costa',0x8fe0f7,0xe2bc86,'COCOS','ARCO COLONIAL','CAÑÓN DE MUSEO','Las murallas aguantaron piratas; ahora aguantan karts.',{country:'Colombia',flag:'🇨🇴',cur:'COP',mus:'caribe',disaster:'oleaje',aid:true}],

  // VENEZUELA (30) — ADUANA PUENTE SIMÓN BOLÍVAR
  ['Venezuela · Lago y Costa','petróleo',0xf8c5a5,0x9fa072,'AREPAS','TUBERÍA BAJA','POZO RESBALOSO','Las arepas calientes llegaron antes que el camión cisterna.',{country:'Venezuela',flag:'🇻🇪',border:'Aduana Frontera Caribe',fee:70,cur:'VES',mus:'caribe',disaster:'petroleo',prem:true}],

  // PANAMÁ & CENTROAMÉRICA (31..36) — ADUANA CANAL DE PANAMÁ
  ['Canal de Panamá','canal',0x8cd8ec,0x258eac,'ESPUMA','COMPUERTA','GRÚA DEL CANAL','Esclusa abriendo: saltá antes de que pase el carguero.',{country:'Panamá',flag:'🇵🇦',border:'Aduana del Canal de Panamá',fee:75,cur:'PAB',mus:'caribe',disaster:'oleaje'}],
  ['San José · Volcán Arenal','selva',0x9ce3d4,0x3d8f62,'TUCANES','PUENTE COLGANTE','VACAS SUELTAS','Pura vida en la recta, pura curva en la bajada.',{country:'Centroamérica',flag:'🇨🇷',border:'Aduana Paso Canoas',fee:75,lowActor:'toucan',tallActor:'cow',cur:'CRC',mus:'caribe',disaster:'catarata'}],
  ['Managua · Lago Xolotlán','costa',0x9ad8f2,0x7d978a,'CONOS DE PUERTO','ARCO DEL LAGO','CONTROL DE TRÁNSITO','Dirección oficial: del semáforo viejo, tres cuadras al lago.',{country:'Centroamérica',flag:'🇳🇮',tallActor:'officer',zorro:'jaque-zorro',riders:true,cur:'USD',mus:'caribe',disaster:'bache'}],
  ['Tegucigalpa · El Picacho','montaña',0xb5d6f5,0x948d7e,'ROCAS','PÓRTICO DEL CERRO','PUESTO CAMINERA','Cuesta brava y puesto de control justo en la cima.',{country:'Centroamérica',flag:'🇭🇳',tallActor:'officer',zorro:'jaque-caminera',cur:'USD',mus:'caribe',disaster:'derrumbe'}],
  ['San Salvador · Volcán','ciudad',0xa8baf8,0x786a90,'PAPELES','REJA BAJA','MODO AVIÓN','Modo Avión te busca en el mapa mientras carga señal.',{country:'Centroamérica',flag:'🇸🇻',tallActor:'marshal',zorro:'jaque-radar',riders:true,cur:'USD',mus:'caribe',disaster:'bache',heal:true}],
  ['Antigua · Volcán de Agua','plaza',0xf7cf9c,0xc99672,'ADOQUINES','ARCO COLONIAL','FERIA EN RUTA','Empedrado histórico: prueba gratis de amortiguadores.',{country:'Centroamérica',flag:'🇬🇹',cur:'USD',mus:'caribe',disaster:'derrumbe'}],

  // MÉXICO (37..39) — ADUANA CIUDAD HIDALGO + CORRIDO TUMBADO
  ['Cancún · Costa Maya','playa',0x86e6fc,0xf4d090,'GUACAMAYOS','ARCO CARIBEÑO','PUESTO DE PLAYA','Arena blanca y viento cruzado del Caribe.',{country:'México',flag:'🇲🇽',border:'Aduana Frontera Sur MX',fee:80,lowActor:'macaw',cur:'MXN',mus:'caribe',disaster:'oleaje',aid:true}],
  ['Ciudad de México · Reforma','plaza',0xfad299,0xd19b76,'TACOS','GUIRNALDA','MARIACHI','El corrido tumbado suena en cada derrape por Reforma.',{country:'México',flag:'🇲🇽',riders:true,pitHeavy:true,cur:'MXN',mus:'corrido',disaster:'bache',aid:true}],
  ['Monterrey · La Silla','desierto',0xf6ba8e,0xc68a59,'CACTUS','ARCO NORTEÑO','PATRULLA DE RUTA','A cuarenta grados el asfalto también pide sombra.',{country:'México',flag:'🇲🇽',lowActor:'coyote',tallActor:'officer',zorro:'jaque-radar',cur:'MXN',mus:'corrido',disaster:'derrumbe'}],

  // ESTADOS UNIDOS & ATLÁNTICO (40..47) — GARITA RÍO BRAVO + SYNTHWAVE
  ['Muro Fronterizo · Río Bravo','muro',0xf5bd94,0xb98963,'CACTUS','BARRERA DE CONTROL','INSPECTOR DE PASO','Seguí el muro hasta encontrar la abertura.',{country:'Estados Unidos',flag:'🇺🇸',border:'Garita Fronteriza Río Bravo',fee:85,tallActor:'marshal',zorro:'jaque-control',cur:'USD',mus:'usa-neon',disaster:'bache'}],
  ['Nuevo México · Ruta 66','desierto',0xf7a876,0xcd8552,'ROCAS','ARCO DE ROCA','COYOTE','El coyote vio el radar y frenó antes que todos.',{country:'Estados Unidos',flag:'🇺🇸',lowActor:'coyote',tallActor:'coyote',cur:'USD',mus:'usa-neon',disaster:'derrumbe'}],
  ['Texas · Llanura Bravo','llanura',0xa5dafa,0xa3b66c,'HERRADURAS','PÓRTICO DE RANCHO','BÚFALO','El búfalo pesa una tonelada y tiene prioridad absoluta.',{country:'Estados Unidos',flag:'🇺🇸',tallActor:'bison',cur:'USD',mus:'usa-neon',disaster:'bache',heal:true}],
  ['Las Vegas · Strip Neón','casino',0x44205d,0x51416d,'FICHAS TRAMPA','LETRERO NEÓN','TRAGAMONEDAS','Luces al máximo: hasta los baches tienen marquesina.',{country:'Estados Unidos',flag:'🇺🇸',cur:'USD',mus:'usa-neon',disaster:'bache',prem:true}],
  ['California · Hollywood','playa',0x88cff6,0xe6b48b,'CLAQUETA','SET DE CINE','REMOLQUE VIP','Cámara, acción y tres dobles de riesgo por curva.',{country:'Estados Unidos',flag:'🇺🇸',cur:'USD',mus:'usa-neon',disaster:'derrumbe',landmark:'hollywood'}],
  ['Nueva Orleans · Misisipi','canal',0x83cde6,0x2f7f98,'ESPUMA','PUENTE DE HIERRO','CONTROL DEL PUENTE','Niebla del delta y agua desbordada en la banquina.',{country:'Estados Unidos',flag:'🇺🇸',tallActor:'marshal',zorro:'jaque-radar',cur:'USD',mus:'usa-neon',disaster:'raudal'}],
  ['Nueva York · Manhattan','metrópolis',0x43396e,0x52466f,'MALETINES','PUENTE BAJO','PATRULLA URBANA','Hora pico de lujo entre rascacielos y motoqueiros.',{country:'Estados Unidos',flag:'🇺🇸',tallActor:'officer',zorro:'jaque-zorro',riders:true,steals:true,cur:'USD',mus:'usa-neon',disaster:'bache',landmark:'nyc'}],
  ['Atlántico Norte · Carguero','barco',0x647fa1,0x235773,'TIBURONES','OLA ALTA','CONTENEDOR SUELTO','Tormenta en proa: la cubierta rola de banda a banda.',{country:'Atlántico',flag:'🌊',border:'Aduana Portuaria Atlántica',fee:90,lowActor:'shark',tallActor:'shark',cur:'USD',mus:'usa-neon',disaster:'oleaje'}],

  // EUROPA & SIBERIA (48..51) — ADUANA EUROPEA + EURODANCE / TRANSIBERIANO
  ['Lisboa · Río Tajo','costa',0xaad2e6,0x99a18e,'ADOQUINES','PUENTE ROJO','INSPECTOR DE TRANVÍA','Subida empinada entre tranvías y brisa atlántica.',{country:'Europa',flag:'🇪🇺',border:'Aduana Puerto de Lisboa',fee:95,tallActor:'marshal',zorro:'jaque-control',cur:'EUR',mus:'europa',disaster:'oleaje',heal:true}],
  ['Madrid · Coliseo Blanco','fútbol',0x9abaff,0xb6a1ae,'BOCINAS','ARCO DE TRIBUNA','TORO','El toro entró a la avenida con abono preferencial.',{country:'Europa',flag:'🇪🇸',tallActor:'bull',riders:true,cur:'EUR',mus:'europa',disaster:'bache',landmark:'stadium-mad'}],
  ['Barcelona · Coliseo Blaugrana','fútbol',0x90c9ff,0x669f91,'BUFANDAS','TRIBUNA BAJA','HINCHADA','Banderas arriba y curvas cerradas frente al mar.',{country:'Europa',flag:'🇪🇸',cur:'EUR',mus:'europa',disaster:'oleaje',aid:true,landmark:'stadium-cat'}],
  ['París · Moscú · Transiberiano','hielo',0x8eb0e3,0x5c7f96,'PLACAS DE HIELO','PÓRTICO NEVADO','TIQUETERO POLAR','Final épico entre nieve cerrada, hielo vivo y el último expreso a Siberia.',{country:'Siberia',flag:'❄️',border:'Aduana Estación Transiberiana',fee:100,lowActor:'penguin',tallActor:'conductor',cur:'RUB',mus:'europa',disaster:'grieta',landmark:'moscow'}]
];

// Metadatos de desastres regionales naturales y urbanos (pozo abismal, raudal, cataratas, grieta glaciar, etc.)
const DISASTER_INFO = {
  raudal: {
    sign: 'RAUDAL',
    clip: 'jaque-raudal',
    banner: '🌊 ¡JAQUE, RAUDAL!',
    color: '#5ce8ff',
    title: '¡Te llevó el raudal de la avenida!',
    reason: 'La correntada del raudal arrastró el vehículo.'
  },
  catarata: {
    sign: 'CATARATA',
    clip: 'jaque-catarata',
    banner: '💦 ¡JAQUE, CATARATA!',
    color: '#7bf6ff',
    title: '¡Te arrastró la corriente de las Cataratas!',
    reason: 'El caudal de las cataratas te sacó de la pasarela.'
  },
  grieta: {
    sign: 'GRIETA',
    clip: 'jaque-hielo',
    banner: '❄️ ¡JAQUE, GRIETA DE HIELO!',
    color: '#b8f3ff',
    title: '¡Caíste en una grieta glaciar!',
    reason: 'El hielo cedió y tragó el chasis.'
  },
  derrumbe: {
    sign: 'DERRUMBE',
    clip: 'jaque-derrumbe',
    banner: '🪨 ¡JAQUE, DERRUMBE!',
    color: '#ffbe7b',
    title: '¡Te atrapó un derrumbe de montaña!',
    reason: 'Un deslave cortó el paso de montaña.'
  },
  oleaje: {
    sign: 'ESCLUSA',
    clip: 'jaque-raudal',
    banner: '🌊 ¡JAQUE, OLA!',
    color: '#6ce2ff',
    title: '¡Te barrió una ola gigante!',
    reason: 'El golpe de agua inundó el motor.'
  },
  petroleo: {
    sign: 'POZO',
    clip: 'jaque-bache',
    banner: '🛢️ ¡JAQUE, POZO PETROLERO!',
    color: '#ff9b5e',
    title: '¡Te hundiste en un pozo petrolero!',
    reason: 'El crudo bloqueó las ruedas por completo.'
  },
  bache: {
    sign: 'POZO',
    clip: 'jaque-bache',
    banner: '🕳️ ¡JAQUE, BACHE PROFUNDO!',
    color: '#ffdf7e',
    title: '¡Caíste en un bache abismal!',
    reason: 'El cráter urbano partió el tren delantero.'
  }
};

// Nota: exactamente 51 etapas (índices 0..50)
const WORLD_STAGES = RAW_WORLD_STAGES.map(([name,theme,sky,terrain,low,arch,tall,news,meta={}],index)=>({
  name,theme,sky,terrain,low,arch,tall,news,index,
  zone:'Expedición 51 niveles · Nivel '+(index+1)+'/51',
  country:meta.country||'Mundo',
  flag:meta.flag||'🏁',
  border:meta.border||null,
  customsFee:meta.fee||60,
  disaster:meta.disaster||'bache',
  fog:sky,
  daylight:!['casino','metrópolis','barco','tren'].includes(theme),
  edge:index%2?0xffbe73:0x81efdf,
  cargo:0x62768d,
  lit:0xffe3ac,
  wall:[0x647d99,0x546987,0x7d6989],
  lowActor:meta.lowActor||null,
  tallActor:meta.tallActor||null,
  zorroClip:meta.zorro||null,
  riders:Boolean(meta.riders),
  steals:Boolean(meta.steals),
  pitHeavy:Boolean(meta.pitHeavy),
  currency:meta.cur||'USD',
  music:meta.mus||'villera',
  aid:Boolean(meta.aid),
  heal:Boolean(meta.heal),
  premium:Boolean(meta.prem),
  landmark:meta.landmark||null
}));

const WORLD_OFFSET=5;

// 42 pilotos 100 % satíricos y ficticios (sin marcas registradas ni nombres reales)
const WORLD_PILOT_NAMES=[
  'Rayo Guaraní','Don Gambeta Ashá','El Saltarín 77','El León de la Sierra','Monseñor de Boxes',
  'Don Cinta Inaugural','El Patrón del Espresso','Tereré Primero','Don Modo Avión','DJ Botonera',
  'Rayo de la Banda','La Corista Dorada','Capitán Cohetín','Conejo del Álbum','Chaski de las Alturas',
  'Don Barba de la Tribuna','Conde Escarcha','Bigote de Fuego','Don Jopo Pato','La Tortuga Comandante',
  'El Rey Tres Coronas','Zurda Cósmica 10','Mago de la Carretilla',
  'El Guante Dibuja','El Pibe del Alerón','La Reina Bacheta','El Compa Pluma Veloz','El Vikingo del Gol',
  'Mr. Poroto','El Rey del Stream','La Comadre del Chisme','El Rayo Albirrojo','El Doble de Acción',
  'El Showman del Chisme','La Diva Pop Guaraní','El Parce Verde Neón','El Rey del Kick','El Forajido Mariachi',
  'La Joya Zurda 21','El Comandante Maiame','El Román del Mate','El Magnate Metaverso'
];

// Frases originales parófonas (se muestran con aclaración explícita de parodia ficticia)
const WORLD_SHOT_LINES=[
  '¡Que ruja el taller!','¡Qué mirás el retrovisor, globo!','¡Siuuuuper turbo en la recta!','¡Afuera los baches, viva el derrape!',
  'Una bendición para este motor.','¡Que corten la cinta, que llego!','¡El Patrón ya despachó café!','¡Bbb...ueno, ahí va el hielo de tereré!',
  '¡Modo avión, pero con ruedas!','¡Sesión cincuenta y uno, dale al motor!','Pela ponta, com tudo!','¡Las pilotos ya no frenan, facturan fichas!',
  '¡A órbita baja sin pasar por gomería!','¡Tirando foto instantánea al radar!','¡Arriba, que queda cordillera!','Discurso corto, turbo largo.',
  'El té helado no se derrama.','¡Cuidado con el bigote turbo!','¡El patito copiloto va primero!','Caparazón listo para el turbo.',
  '¡De bicicleta y tres coronas!','¡Con la zurda cósmica, papá!','¡Carretilla y derrape total!',
  '¡Guantazo volador, mirá cómo te como!','¡Alerón exprés a trescientos por hora!','¡Corazón turbo de la Bacheta!','¡Ahí te va el tumbado de oro, compa!',
  '¡Cañonazo vikingo directo a la barrera!','¡Osito volador al rescate!','¡Teclado gamer volando por el carril!','¡Micrófono del escándalo a fondo!',
  '¡Pelotazo albirrojo con olor a chipa!','¡Claqueta supersónica en camino!',
  '¡Atendé la primicia explosiva, mi amor!','¡Nota aguda que rompe el radar!','¡Mor, qué chimba de turbo verde!','¡Prendimos stream a fondo sin freno!',
  '¡Sombrerazo norteño en plena curva!','¡Máscara de la Joya directo al ángulo!','¡MAIAMEEE! ¡Chocolates dorados a la pista!','¡Un matecito caliente y pase filtrado!',
  '¡Lanzando visor VR al metaverso!'
];

const VOICE_SUBTITLES = {
  '1-0': '«¡Andá pa’ la asada, globo! ¡Dejame el carril libre!»',
  '1-3': '«¡Qué mirás el retrovisor, globo!»',
  '2-0': '«¡Siuuuuper turbo en la recta!»',
  '3-0': '«¡Afuera los baches, viva el derrape!»',
  '7-0': '«¡Bbb...ueno, muchachos! ¡Con tereré vamos a andar mucho mejor!»',
  '7-3': '«¡Bbb...ueno, ahí va el hielo de tereré!»',
  '9-0': '«¡Sesión 51, dale ritmo al motor!»',
  '11-0': '«¡Las pilotos ya no frenan, las pilotos facturan fichas!»',
  '12-0': '«¡A órbita baja sin pasar por la gomería!»',
  '18-0': '«¡El mejor derrape de la historia, todos lo dicen, tremendo!»',
  '23-0': '«¡Mirá que te como el carril, hermano!»',
  '23-2': '«¡Atajamos el trofeo y bailamos en el podio!»',
  '24-0': '«¡Me dijeron frená un poco y metí quinta a fondo!»',
  '24-2': '«¡Pole position, vuelta rápida y un mate para el equipo!»',
  '25-0': '«¡La Bacheta en pista, brillando en cada curva!»',
  '25-2': '«¡Bacheta campeona, suban el volumen del podio!»',
  '26-0': '«¡Compa, qué le parece ese derrape tumbado!»',
  '26-2': '«¡Puro corrido veloz y copa para el compa!»',
  '27-0': '«¡Modo androide activado! ¡Meta en la mira!»',
  '27-2': '«¡Tres goles y un récord de pista, misión cumplida!»',
  '28-0': '«¡Mmm… poroto! ¡Eh… cuidado con el sillón del techo!»',
  '28-2': '«¡Ajá! ¡Ganó el cochecito verde con el osito!»',
  '29-0': '«¡Chat, pongan F por los baches! ¡Así de fácil!»',
  '29-2': '«¡Cien mil conectados viendo esta victoria, así de fácil!»',
  '30-0': '«¡Nde bárbaro, nena! ¡Acelerá que se enfría el chisme!»',
  '30-2': '«¡La comadre llegó primera y ya es tendencia!»',
  '31-0': '«¡Bbb...ueno, alegría total! ¡Chipa caliente y pie a fondo!»',
  '31-2': '«¡Golazo en la meta y fiesta albirroja!»',
  '32-0': '«¡Sin dobles de riesgo! ¡Despegamos a velocidad supersónica!»',
  '32-2': '«¡Corte y queda! ¡Toma perfecta en primer lugar!»',
  '33-0': '«¡Atendé lo que te digo, mi amor! ¡Abrid paso al showman!»',
  '33-2': '«¡Exclusiva nacional: llegamos primeros y con glamour!»',
  '34-0': '«¡Probando sonido, un-dos! ¡Voz guaraní a máxima potencia!»',
  '34-2': '«¡Ovación de pie y concierto dorado en la meta!»',
  '35-0': '«¡Mor, ponete las gafas verdes que salimos con turbo!»',
  '35-2': '«¡Qué chimba de carrera, coronamos el podio!»',
  '36-0': '«¡Prendimos directo sin filtro! ¡Miren cómo paso a todos!»',
  '36-2': '«¡Récord de espectadores y primer puesto en vivo!»',
  '37-0': '«¡Ajusten el sombrero que hoy ruge el mariachi turbo!»',
  '37-2': '«¡Serenata en el podio y polvareda en la recta!»',
  '38-0': '«¡Zurda de cristal y máscara lista para la primera curva!»',
  '38-2': '«¡Clavada al ángulo y festejo de la Joya en la meta!»',
  '39-0': '«¡MAIAMEEE! ¡Basta chicos, yo manejo este bólido dorado!»',
  '39-2': '«¡Cortaste toda la pista! ¡Victoria del Comandante!»',
  '40-0': '«¡El hincha está feliz! Un matecito y cuidemos el carril.»',
  '40-2': '«¡La ruta es el patio de casa, ganamos jugando!»',
  '41-0': '«¡Inicializando metaverso vial! ¡Baja latencia y turbo total!»',
  '41-2': '«¡Algoritmo optimizado: primer lugar confirmado!»'
};

const premiumFuelStop=index=>Boolean(WORLD_STAGES[index]?.premium);
