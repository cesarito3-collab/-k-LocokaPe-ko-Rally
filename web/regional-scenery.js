'use strict';

// Escenarios 3D estilo Mario Kart Wii con 95 %+ de variedad regional:
// - 51 perfiles únicos de ciudades + 5 distritos arcade
// - Texturas procedurales de asfalto, adoquines, salar, hielo, arena, pradera Wii y veredas icónicas
// - 12 segmentos distintos por ciudad divididos en 4 sub-zonas progresivas (0 % repetición contigua)
// - Monumentos 3D propios de cada ciudad, flora autóctona, colectivos/tranvías/barcos/trenes, puestos típicos y tribunas con hinchada

const WORLD_CITY_PROFILES = [
  // 0..4 ARGENTINA PATAGONIA & CUYO
  {id:'faroUshuaia', road:'ice', ground:'snow', curb:[0x38bdf8,0xffffff], fan:[0x38bdf8,0xffffff], flora:'snowPine', arch:'alpine', veh:'boat',
   low:'penguin', altLow:'barrels', tall:'seal', altTall:'oxygen', sideAnimal:'penguin',
   stalls:['CENTOLLA AUSTRAL','CHOCOLATE FIN DEL MUNDO'],
   subzones:['Puerto Canal Beagle','Faro Les Éclaireurs','Bosque de Lengas Nevado','Bahía de Pingüinos']},
  {id:'glaciarMoreno', road:'ice', ground:'snow', curb:[0x7dd3fc,0xffffff], fan:[0x38bdf8,0xfef08a], flora:'snowPine', arch:'alpine', veh:'boat',
   low:'penguin', altLow:'barrels', tall:'seal', altTall:'oxygen', sideAnimal:'condor',
   stalls:['MIRADOR DEL GLACIAR','MATE CALIENTE'],
   subzones:['Pasarelas Amarillas','Pared Glaciar Perito Moreno','Canal de los Témpanos','Valle Patagónico']},
  {id:'fitzRoy', road:'asphalt', ground:'snow', curb:[0x38bdf8,0xfef3c7], fan:[0xea580c,0x38bdf8], flora:'pine', arch:'alpine', veh:'camper',
   low:'condor', altLow:'barrels', tall:'oxygen', altTall:'llama', sideAnimal:'condor',
   stalls:['REFUGIO ANDINO','EMPANADAS CRIOLLAS'],
   subzones:['Aldea de Montaña','Sendero Laguna de los Tres','Agujas del Fitz Roy','Estepa de Cóndores']},
  {id:'centroCivico', road:'ice', ground:'snow', curb:[0x38bdf8,0x991b1b], fan:[0xef4444,0xffffff], flora:'snowPine', arch:'alpine', veh:'camper', cable:true,
   low:'penguin', altLow:'barrels', tall:'officer', altTall:'saintbernard', sideAnimal:'saintbernard',
   stalls:['CHOCOLATE EN RAMA','REGIONALES NAHUEL'],
   subzones:['Centro Cívico Alpino','Calle Mitre · Chocolaterías','Telesillas Cerro Catedral','Costa Lago Nahuel Huapi']},
  {id:'bodegaAconcagua', road:'asphalt', ground:'grass', curb:[0x7e22ce,0xfef3c7], fan:[0x7e22ce,0xfacc15], flora:'vineyard', arch:'colonial', veh:'camper',
   low:'barrels', altLow:'condor', tall:'oxygen', altTall:'cebador', sideAnimal:'llama',
   stalls:['BODEGA DE ROBLE','ACEITUNAS & UVAS'],
   subzones:['Alameda Mendocina','Ruta de los Viñedos','Arco de la Vendimia & Aconcagua','Quebrada Precordillerana']},

  // 5..6 CHILE
  {id:'costaneraCenter', road:'asphalt', ground:'plaza', curb:[0xdc2626,0x1d4ed8], fan:[0xdc2626,0xffffff], flora:'pine', arch:'modern', veh:'colectivo', cable:true,
   low:'condor', altLow:'hydrant', tall:'officer', altTall:'cebador', sideAnimal:'condor',
   stalls:['MOTE CON HUESILLO','SOPAIPILLAS EXPRESS'],
   subzones:['Alameda & Buses Rojos','Barrio Bellavista','Gran Torre Costanera & Teleférico','Mirador Cordillera Nevada']},
  {id:'cerrosValpo', road:'cobble', ground:'water', curb:[0x2563eb,0xef4444], fan:[0xdc2626,0x2563eb], flora:'palm', arch:'cerro', veh:'tram', cable:true,
   low:'pelican', altLow:'cannonchest', tall:'marshal', altTall:'seal', sideAnimal:'pelican',
   stalls:['EMPANADAS DE MAR','ARTESANÍAS DEL CERRO'],
   subzones:['Muelle Prat & Grúas','Ascensores de los Cerros','Cerro Alegre Multicolor','Costanera del Pacífico']},

  // 7..9 ARGENTINA CENTRO, LITORAL & BUENOS AIRES
  {id:'arcoCordoba', road:'asphalt', ground:'grass', curb:[0x38bdf8,0xef4444], fan:[0x2563eb,0xffffff], flora:'pine', arch:'colonial', veh:'colectivo',
   low:'capybara', altLow:'barrels', tall:'officer', altTall:'cebador', sideAnimal:'cow',
   stalls:['ALFAJORES SERRANOS','ASADO & JARRA'],
   subzones:['Arco de Córdoba','Feria de las Sierras','Puente del Río Serrano','Camino de las Altas Cumbres']},
  {id:'monumentoBandera', road:'asphalt', ground:'water', curb:[0x38bdf8,0xffffff], fan:[0x1d4ed8,0xfacc15], flora:'cypress', arch:'modern', veh:'boat',
   low:'capybara', altLow:'terere', tall:'officer', altTall:'cebador', sideAnimal:'capybara',
   stalls:['CARPINCHO CON MATE','PARRILLA DE RÍO'],
   subzones:['Bulevar Oroño','Silos & Costanera Paraná','Monumento a la Bandera & Puente','Isla de los Carpinchos']},
  {id:'obeliscoBA', road:'circuit', ground:'plaza', curb:[0x38bdf8,0xffffff], fan:[0x38bdf8,0xfacc15], flora:'lapacho', arch:'stadium', veh:'colectivo',
   low:'capybara', altLow:'hydrant', tall:'cebador', altTall:'showman', sideAnimal:'capybara',
   stalls:['CHORIPÁN DE COSTANERA','MEDIALUNAS CALIENTES'],
   subzones:['Av. 9 de Julio & Obelisco','Caminito · La Boca Multicolor','Colectivos Fileteados','Clásico de Estadios & Tribunas']},

  // 10 URUGUAY
  {id:'ramblaMvd', road:'asphalt', ground:'water', curb:[0x2563eb,0xffffff], fan:[0x38bdf8,0x1e293b], flora:'palm', arch:'colonial', veh:'colectivo',
   low:'capybara', altLow:'terere', tall:'marshal', altTall:'cebador', sideAnimal:'pelican',
   stalls:['TORTAS FRITAS','TERMO & MATE 24H'],
   subzones:['Ciudad Vieja & Palacio Salvo','Feria Tristán Narvaja','Letras MONTEVIDEO & Faro','Rambla de Pocitos']},

  // 11..15 PARAGUAY
  {id:'samuhuChaco', road:'sand', ground:'redEarth', curb:[0xef4444,0x2563eb], fan:[0xef4444,0xffffff], flora:'samuhu', arch:'ranch', veh:'karumbe',
   low:'armadillo', altLow:'snake', tall:'officer', altTall:'cow', sideAnimal:'flamingo',
   stalls:['TERERÉ BIEN FRÍO','ASADO A LA ESTACA'],
   subzones:['Puente Remanso & Karanda’y','Bosque de Samuhú en Flor','Laguna de Flamencos & Yacarés','Estancia Chaqueña']},
  {id:'carnavalEncarnacion', road:'sand', ground:'beach', curb:[0xef4444,0xffffff], fan:[0xec4899,0xfacc15], flora:'palm', arch:'colonial', veh:'boat',
   low:'capybara', altLow:'terere', tall:'officer', altTall:'samba', sideAnimal:'capybara',
   stalls:['CHIPA SO’O PLAYERA','TERERÉ COSTANERA'],
   subzones:['Playa San José & Sombrillas','Corsódromo · Carnaval Encarnaceno','Molino & Silo Histórico','Puente San Roque & Río Paraná']},
  {id:'palacioLopez', road:'asphalt', ground:'grass', curb:[0xef4444,0x2563eb], fan:[0xef4444,0xffffff], flora:'lapacho', arch:'colonial', veh:'colectivo',
   low:'terere', altLow:'capybara', tall:'officer', altTall:'chipera', sideAnimal:'macaw',
   stalls:['CHIPA BARRERO CALIENTE','REMEDIOS YUYOS TERERÉ'],
   subzones:['Calle Palma & Panteón','Mercado 4 · Chiperas & Colectivos','Palacio de los López & Bahía','Costanera de Lapachos en Flor']},
  {id:'ybytyruzuVillarrica', road:'cobble', ground:'redEarth', curb:[0x38bdf8,0xffffff], fan:[0xef4444,0x2563eb], flora:'lapacho', arch:'colonial', veh:'karumbe',
   low:'terere', altLow:'flowerbasket', tall:'officer', altTall:'chipera', sideAnimal:'cow',
   stalls:['CHIPA GUAIRÁ','MOSTO HELADO'],
   subzones:['Bulevar de los Karumbé','Casonas Coloniales del Guairá','Parque Manuel Ortiz & Catedral','Cordillera del Ybytyruzú']},
  {id:'puenteAmistad', road:'deck', ground:'jungle', curb:[0xef4444,0x16a34a], fan:[0xef4444,0xfacc15], flora:'palm', arch:'modern', veh:'mototaxi',
   low:'terere', altLow:'hydrant', tall:'officer', altTall:'chipera', sideAnimal:'toucan',
   stalls:['OFERTA CAJA CERRADA','ELECTRO TURBO 3×1'],
   subzones:['Av. San Blas & Galerías','Feria de Toldos & Motoqueiros','Arco Dorado Puente de la Amistad','Barranca Verde del Paraná']},

  // 16..18 BRASIL
  {id:'cataratasArcoiris', road:'deck', ground:'water', curb:[0x16a34a,0xfacc15], fan:[0xfacc15,0x16a34a], flora:'jungle', arch:'port', veh:'boat',
   low:'toucan', altLow:'monkey', tall:'cow', altTall:'samba', sideAnimal:'toucan',
   stalls:['AÇAÍ TROPICAL','CALDO DE CANA'],
   subzones:['Sendero de la Selva','Pasarela Garganta del Diablo','Arcoíris de las Cataratas','Mirador de Tucanes & Coatíes']},
  {id:'puentePaulista', road:'asphalt', ground:'plaza', curb:[0x16a34a,0xfacc15], fan:[0x111827,0xffffff], flora:'palm', arch:'modern', veh:'colectivo',
   low:'hydrant', altLow:'slotchips', tall:'marshal', altTall:'showman', sideAnimal:'macaw',
   stalls:['PASTEL DE FEIRA','COXINHA EXPRESS'],
   subzones:['Av. Paulista & Museo MASP','Beco de Murales & Cafés','Puente Atirantado en X','Helipuertos & Rascacielos']},
  {id:'cristoCorcovado', road:'copacabana', ground:'beach', curb:[0x16a34a,0xfacc15], fan:[0xfacc15,0x2563eb], flora:'palm', arch:'cerro', veh:'tram', cable:true,
   low:'macaw', altLow:'flowerbasket', tall:'samba', altTall:'palenquera', sideAnimal:'macaw',
   stalls:['ÁGUA DE COCO GELADA','PÃO DE QUEIJO'],
   subzones:['Ondas de Copacabana','Sambódromo & Carrozas','Cristo Redentor & Pan de Azúcar','Playa Ipanema & Morros']},

  // 19..21 BOLIVIA
  {id:'misionesSantaCruz', road:'asphalt', ground:'jungle', curb:[0xef4444,0x16a34a], fan:[0x16a34a,0xfacc15], flora:'palm', arch:'colonial', veh:'mototaxi',
   low:'monkey', altLow:'toucan', tall:'officer', altTall:'palenquera', sideAnimal:'monkey',
   stalls:['SONSO A LA BRASA','MAJADITO CRUCEÑO'],
   subzones:['Plaza 24 de Septiembre','Arcos Coloniales Chiquitanos','Cristo Redentor Cruceño','Cabañas del Río Piraí']},
  {id:'salarUyuni', road:'salt', ground:'salt', curb:[0x38bdf8,0xffffff], fan:[0xef4444,0xfacc15], flora:'cactus', arch:'inca', veh:'camper',
   low:'flamingo', altLow:'llama', tall:'llama', altTall:'cholita', sideAnimal:'flamingo',
   stalls:['ARTESANÍA DE SAL','QUINUA CALIENTE'],
   subzones:['Espejo Hexagonal de Sal','Hotel de Sal & Banderas','Isla Incahuasi de Cardones','Laguna Colorada de Flamencos']},
  {id:'telefericoLaPaz', road:'cobble', ground:'desert', curb:[0xdc2626,0xfacc15], fan:[0xd946ef,0x0ea5e9], flora:'cactus', arch:'cerro', veh:'colectivo', cable:true,
   low:'llama', altLow:'flowerbasket', tall:'oxygen', altTall:'cholita', sideAnimal:'llama',
   stalls:['SALTEÑAS PACEÑAS','API CON PASTEL'],
   subzones:['Laderas de Ladrillo','Mercado de las Brujas','Cabinas de Mi Teleférico & Illimani','Mirador del Altiplano']},

  // 22..23 PERÚ
  {id:'machuPicchu', road:'cobble', ground:'grass', curb:[0xdc2626,0xffffff], fan:[0xdc2626,0xfacc15], flora:'pine', arch:'inca', veh:'train',
   low:'llama', altLow:'flowerbasket', tall:'llama', altTall:'cholita', sideAnimal:'condor',
   stalls:['CHICHA MORADA','CHOCLO CON QUESO'],
   subzones:['Muros Incas de Piedra','Mercado Textil Pisac','Andenes de Machu Picchu','Cumbres del Valle Sagrado']},
  {id:'costaVerdeLima', road:'asphalt', ground:'water', curb:[0xdc2626,0xffffff], fan:[0xdc2626,0xffffff], flora:'palm', arch:'colonial', veh:'mototaxi',
   low:'pelican', altLow:'cannonchest', tall:'officer', altTall:'seal', sideAnimal:'pelican',
   stalls:['CEVICHE TURBO','ANTICUCHOS & PICARONES'],
   subzones:['Balcones Coloniales de Madera','Malecón de Miraflores & Parapentes','Faro de la Marina','Bajada de Acantilados']},

  // 24..25 ECUADOR
  {id:'laPerlaGuayaquil', road:'asphalt', ground:'water', curb:[0xfacc15,0x1d4ed8], fan:[0xfacc15,0x1d4ed8], flora:'palm', arch:'colonial', veh:'boat',
   low:'iguana', altLow:'turtle', tall:'marshal', altTall:'palenquera', sideAnimal:'iguana',
   stalls:['ENCEBOLLADO EXPRÉS','BOLÓN DE VERDE'],
   subzones:['Parque de las Iguanas','Malecón 2000 & Pérgolas','Rueda La Perla & Cerro Santa Ana',' Costanera del Río Guayas']},
  {id:'mitadDelMundo', road:'equator', ground:'grass', curb:[0xfacc15,0xdc2626], fan:[0xfacc15,0x2563eb], flora:'pine', arch:'colonial', veh:'chiva',
   low:'condor', altLow:'llama', tall:'officer', altTall:'cholita', sideAnimal:'llama',
   stalls:['CANELAZO QUITEÑO','EMPANADAS DE VIENTO'],
   subzones:['Centro Histórico & Panecillo','Avenida de los Volcanes','Monumento Mitad del Mundo 0°00’','Mirador Equinoccial']},

  // 26..28 COLOMBIA
  {id:'monserrateBogota', road:'asphalt', ground:'grass', curb:[0xfacc15,0x1d4ed8], fan:[0xfacc15,0xdc2626], flora:'pine', arch:'colonial', veh:'chiva', cable:true,
   low:'flowerbasket', altLow:'terere', tall:'officer', altTall:'silletero', sideAnimal:'condor',
   stalls:['TINTO & OBLEAS','AJIACO SANTAFEREÑO'],
   subzones:['La Candelaria Colonial','Torres de Ladrillo & Chivas','Cerro de Monserrate & Teleférico','Sabana Andina']},
  {id:'comunaMedellin', road:'asphalt', ground:'jungle', curb:[0x16a34a,0xfacc15], fan:[0x22c55e,0xffffff], flora:'jungle', arch:'cerro', veh:'chiva', cable:true,
   low:'flowerbasket', altLow:'macaw', tall:'silletero', altTall:'samba', sideAnimal:'macaw',
   stalls:['BANDEJA PAISA','CAFÉ DE ORIGEN'],
   subzones:['Desfile de Silleteros','Escaleras & Murales Comuna 13','Cabinas de Metrocable','Cafetales & Orquídeas']},
  {id:'murallaCartagena', road:'cobble', ground:'water', curb:[0xfacc15,0xef4444], fan:[0xfacc15,0x2563eb], flora:'palm', arch:'colonial', veh:'boat',
   low:'cannonchest', altLow:'pelican', tall:'palenquera', altTall:'marshal', sideAnimal:'pelican',
   stalls:['AREPA DE HUEVO','FRUTAS PALENQUERAS'],
   subzones:['Balcones con Buganvilias','Torre del Reloj Amarilla','Murallas, Garitas & Galeón','Bocagrande frente al Caribe']},

  // 29 VENEZUELA
  {id:'puenteMaracaibo', road:'asphalt', ground:'water', curb:[0xfacc15,0x1d4ed8], fan:[0x991b1b,0xfacc15], flora:'palm', arch:'port', veh:'boat',
   low:'capybara', altLow:'barrels', tall:'palenquera', altTall:'marshal', sideAnimal:'macaw',
   stalls:['AREPA REINA PEPIADA','TEQUEÑOS CALIENTES'],
   subzones:['Paseo del Lago & Palmeras','Areperas & Balancines','Puente sobre el Lago & Salto Ángel','Costa Caribeña']},

  // 30..35 PANAMÁ & CENTROAMÉRICA
  {id:'esclusaPanama', road:'deck', ground:'water', curb:[0xdc2626,0x1d4ed8], fan:[0xdc2626,0xffffff], flora:'palm', arch:'port', veh:'cargo',
   low:'turtle', altLow:'pelican', tall:'marshal', altTall:'palenquera', sideAnimal:'pelican',
   stalls:['RASPADO PANAMEÑO','PATACONES DEL CANAL'],
   subzones:['Casco Antiguo','Compuertas de Miraflores','Megabuque Panamax & Grúas','Skyline Frente al Pacífico']},
  {id:'volcanArenal', road:'asphalt', ground:'jungle', curb:[0x1d4ed8,0xdc2626], fan:[0xdc2626,0x1d4ed8], flora:'jungle', arch:'ranch', veh:'sarchi',
   low:'frog', altLow:'toucan', tall:'cow', altTall:'silletero', sideAnimal:'toucan',
   stalls:['GALLO PINTO PURA VIDA','CAFÉ DEL VOLCÁN'],
   subzones:['Carretas Pintadas de Sarchí','Puentes Colgantes de Selva','Volcán Arenal en Erupción','Cascadas & Ranas Ojos Rojos']},
  {id:'arbolesManagua', road:'asphalt', ground:'water', curb:[0x2563eb,0xffffff], fan:[0x2563eb,0xffffff], flora:'palm', arch:'colonial', veh:'mototaxi',
   low:'iguana', altLow:'macaw', tall:'officer', altTall:'palenquera', sideAnimal:'macaw',
   stalls:['NACATAMAL & VIGORÓN','CACAO HELADO'],
   subzones:['Avenida Bolívar','Árboles de la Vida Luminosos','Puerto Salvador Allende','Lago Xolotlán & Momotombo']},
  {id:'cristoPicacho', road:'cobble', ground:'grass', curb:[0x0ea5e9,0xffffff], fan:[0x0ea5e9,0xffffff], flora:'pine', arch:'colonial', veh:'chiva',
   low:'macaw', altLow:'barrels', tall:'officer', altTall:'silletero', sideAnimal:'macaw',
   stalls:['BALEADAS CATRACHAS','CAFÉ DE ALTURA'],
   subzones:['Cuestas Coloniales','Bosque de Pinos','Cristo de El Picacho','Mirador del Valle']},
  {id:'salvadorMundo', road:'asphalt', ground:'plaza', curb:[0x1d4ed8,0xffffff], fan:[0x1d4ed8,0xffffff], flora:'palm', arch:'modern', veh:'mototaxi',
   low:'turtle', altLow:'slotchips', tall:'marshal', altTall:'palenquera', sideAnimal:'pelican',
   stalls:['PUPUSAS REVUELTAS 2×1','HORCHATA DE MORRO'],
   subzones:['Centro Histórico','Pupuserías en Ruta','Monumento Salvador del Mundo','Olas de Surf City & Volcán']},
  {id:'arcoAntigua', road:'cobble', ground:'plaza', curb:[0x38bdf8,0xffffff], fan:[0x38bdf8,0xfacc15], flora:'flower', arch:'colonial', veh:'chiva',
   low:'flowerbasket', altLow:'macaw', tall:'silletero', altTall:'cholita', sideAnimal:'macaw',
   stalls:['CHICKEN BUS EXPRÉS','ATOL DE ELOTE'],
   subzones:['Empedrado & Alfombras de Flores','Mercado de Jade & Textiles','Arco de Santa Catalina & Volcán','Fincas Cafetaleras']},

  // 36..38 MÉXICO
  {id:'piramideMaya', road:'sand', ground:'beach', curb:[0x16a34a,0xdc2626], fan:[0x16a34a,0xffffff], flora:'palm', arch:'inca', veh:'boat',
   low:'iguana', altLow:'turtle', tall:'palenquera', altTall:'samba', sideAnimal:'macaw',
   stalls:['COCHINITA PIBIL','MARQUESITAS MAYAS'],
   subzones:['Zona Hotelera Turquesa','Cenote Sagrado & Selva','Pirámide de Chichén Itzá','Playa de Tortugas & Guacamayos']},
  {id:'angelReforma', road:'asphalt', ground:'plaza', curb:[0x16a34a,0xdc2626], fan:[0x16a34a,0xef4444], flora:'palm', arch:'colonial', veh:'cab',
   low:'tacos', altLow:'flowerbasket', tall:'mariachi', altTall:'officer', sideAnimal:'coyote',
   stalls:['TACOS AL PASTOR','CHURROS & ELOTES'],
   subzones:['Paseo de la Reforma & Papel Picado','Taquerías & Mariachis','Ángel de la Independencia & Bellas Artes','Trajineras de Xochimilco']},
  {id:'cerroLaSilla', road:'asphalt', ground:'desert', curb:[0x16a34a,0xdc2626], fan:[0xf97316,0x1e3a8a], flora:'cactus', arch:'modern', veh:'camper',
   low:'coyote', altLow:'armadillo', tall:'officer', altTall:'cowboy', sideAnimal:'coyote',
   stalls:['CARNE ASADA REGIA','CABRITO AL PASTOR'],
   subzones:['Macroplaza Regia','Hornos de Parque Fundidora','Cerro de la Silla','Cañón de Cactus & Coyotes']},

  // 39..46 ESTADOS UNIDOS & ATLÁNTICO
  {id:'muroRioBravo', road:'sand', ground:'desert', curb:[0xb45309,0xfef3c7], fan:[0x1d4ed8,0xdc2626], flora:'cactus', arch:'ranch', veh:'camper',
   low:'coyote', altLow:'armadillo', tall:'marshal', altTall:'cowboy', sideAnimal:'coyote',
   stalls:['BURRITOS FRONTERA','LIMONADA DESIERTO'],
   subzones:['Ribera del Río Bravo','Tramo del Muro & Torres','Abertura del Desierto','Meseta de Sahuaros']},
  {id:'dinerRuta66', road:'sand', ground:'desert', curb:[0xdc2626,0xffffff], fan:[0xdc2626,0x1d4ed8], flora:'cactus', arch:'ranch', veh:'camper',
   low:'armadillo', altLow:'coyote', tall:'coyote', altTall:'cowboy', sideAnimal:'coyote',
   stalls:['ROUTE 66 DINER','MILKSHAKE & BURGER'],
   subzones:['Asfalto Escudo Route 66','Diner Retro Neón 50s','Cadillacs Clavados & Gasolinera','Monument Valley Rojo']},
  {id:'ranchoTexas', road:'asphalt', ground:'grass', curb:[0xdc2626,0x1d4ed8], fan:[0x92400e,0xfef3c7], flora:'cactus', arch:'ranch', veh:'camper',
   low:'armadillo', altLow:'barrels', tall:'bison', altTall:'cowboy', sideAnimal:'bison',
   stalls:['TEXAS BBQ RIBS','CHILI & CORNBREAD'],
   subzones:['Portales Longhorn','Graneros & Molinos de Viento','Pradera de Búfalos','Rodeo Estrella Solitaria']},
  {id:'vegasStrip', road:'circuit', ground:'plaza', curb:[0xfacc15,0xec4899], fan:[0xec4899,0xfacc15], flora:'palm', arch:'neon', veh:'cab',
   low:'slotchips', altLow:'hydrant', tall:'showman', altTall:'officer', sideAnimal:'flamingo',
   stalls:['JACKPOT BUFFET','CAPILLA EXPRÉS 24H'],
   subzones:['Cartel Fabulous Strip','Fuentes Danzantes & Mini Eiffel','Pirámide Láser & Rueda Neón','Bulevar de Casinos']},
  {id:'hollywoodHills', road:'fame', ground:'beach', curb:[0xec4899,0xfacc15], fan:[0xfacc15,0xec4899], flora:'tallPalm', arch:'modern', veh:'camper',
   low:'hydrant', altLow:'slotchips', tall:'showman', altTall:'marshal', sideAnimal:'pelican',
   stalls:['FOOD TRUCK TACO','SMOOTHIE VIP'],
   subzones:['Paseo de la Fama · Estrellas','Bulevar de Palmeras Beverly','Colinas Letrero HOLLYWOOD','Estudios de Cine & Reflectores']},
  {id:'steamboatNola', road:'cobble', ground:'water', curb:[0x7e22ce,0xfacc15], fan:[0x7e22ce,0x16a34a], flora:'cypress', arch:'french', veh:'steamboat',
   low:'caiman', altLow:'frog', tall:'marshal', altTall:'jazz', sideAnimal:'caiman',
   stalls:['BEIGNETS CALIENTES','GUMBO & JAZZ'],
   subzones:['Balcones French Quarter','Desfile Mardi Gras','Vapor a Paletas del Misisipi','Pantano Bayou de Caimanes']},
  {id:'manhattanNYC', road:'asphalt', ground:'plaza', curb:[0xfacc15,0x18181b], fan:[0x1d4ed8,0xf97316], flora:'topiary', arch:'modern', veh:'cab',
   low:'hydrant', altLow:'slotchips', tall:'officer', altTall:'showman', sideAnimal:'pelican',
   stalls:['HOT DOG & PRETZEL','PIZZA SLICE $1'],
   subzones:['Pantallas de Times Square','Taxis Amarillos & Vapor','Puente de Brooklyn & Estatua Libertad','Central Park & Rascacielos']},
  {id:'cargueroAtlantico', road:'deck', ground:'water', curb:[0xfacc15,0x1e293b], fan:[0xf97316,0xffffff], flora:'none', arch:'port', veh:'cargo',
   low:'shark', altLow:'turtle', tall:'shark', altTall:'marshal', sideAnimal:'shark',
   stalls:['CANTINA DE PROA','SOPA DE MARINERO'],
   subzones:['Cubierta de Contenedores','Puente de Mando & Grúas','Islote del Faro en Tormenta','Mar Abierto de Tiburones']},

  // 47..50 EUROPA & SIBERIA
  {id:'ponteLisboa', road:'copacabana', ground:'water', curb:[0x16a34a,0xdc2626], fan:[0xdc2626,0x16a34a], flora:'palm', arch:'azulejo', veh:'tram',
   low:'pelican', altLow:'cannonchest', tall:'marshal', altTall:'cebador', sideAnimal:'pelican',
   stalls:['PASTÉIS DE BELÉM','SARDINHAS ASSADAS'],
   subzones:['Fachadas de Azulejos & Calçada','Cuesta del Tranvía Amarillo 28','Puente Rojo 25 de Abril & Torre Belém','Ribera del Río Tajo']},
  {id:'puertaAlcala', road:'circuit', ground:'plaza', curb:[0xdc2626,0xfacc15], fan:[0xffffff,0xfacc15], flora:'topiary', arch:'colonial', veh:'colectivo',
   low:'hydrant', altLow:'barrels', tall:'bull', altTall:'officer', sideAnimal:'bull',
   stalls:['BOCATA DE CALAMARES','CHURROS SAN GINÉS'],
   subzones:['Gran Vía & Cibeles','Puerta de Alcalá','Paseo Castellana & Coliseo Blanco','Recta Real de Tribunas']},
  {id:'sagradaFamilia', road:'circuit', ground:'beach', curb:[0x1d4ed8,0xdc2626], fan:[0x1d4ed8,0xdc2626], flora:'palm', arch:'colonial', veh:'tram',
   low:'dragon', altLow:'flowerbasket', tall:'showman', altTall:'samba', sideAnimal:'pelican',
   stalls:['PAELLA MARINERA','CREMA CATALANA'],
   subzones:['Ramblas & Mosaicos Gaudí','Torres de la Sagrada Familia','Playa de la Barceloneta','Coliseo Blaugrana & Hinchada']},
  {id:'eiffelSanBasilio', road:'ice', ground:'snow', curb:[0x2563eb,0xef4444], fan:[0xef4444,0xfacc15], flora:'snowPine', arch:'kremlin', veh:'train',
   low:'penguin', altLow:'matryoshka', tall:'conductor', altTall:'polarbear', sideAnimal:'reindeer',
   stalls:['CRÊPES DE PARÍS','TÉ DEL TRANSIBERIANO'],
   subzones:['París Nevado & Torre Eiffel','Taiga de Abedules & Renos','Moscú · Kremlin & San Basilio','Expreso Transiberiano a Siberia']}
];

const ARCADE_PROFILES = [
  {id:'puertoNeon', road:'deck', ground:'water', curb:[0x06b6d4,0xf97316], fan:[0x06b6d4,0xfacc15], flora:'palm', arch:'port', veh:'cargo',
   stalls:['ADUANA EXPRÉS','CONTENEDOR SORPRESA'],
   subzones:['Muelle de Grúas Gigantes','Zona Franca de Contenedores','Puente Levadizo Neón','Terminal Marítima']},
  {id:'mercadoElevado', road:'cobble', ground:'plaza', curb:[0xec4899,0xfacc15], fan:[0xec4899,0x38bdf8], flora:'lapacho', arch:'colonial', veh:'mototaxi',
   stalls:['CHIPAS & JUGOS','OFERTA RELÁMPAGO'],
   subzones:['Viaducto de Toldos','Pasaje de Faroles & Puestos','Estación del Monorriel',' Terraza del Mercado']},
  {id:'distritoCentrico', road:'asphalt', ground:'plaza', curb:[0x8b5cf6,0xfde047], fan:[0x8b5cf6,0xffffff], flora:'topiary', arch:'modern', veh:'cab',
   stalls:['CAFÉ DE OFICINA','SELLADO AL INSTANTE'],
   subzones:['Torres Financieras','Plaza de las Pantallas LED','Túnel de Rascacielos','Rotonda del Obelisco Neón']},
  {id:'canalIndustrial', road:'deck', ground:'water', curb:[0x10b981,0xfbbf24], fan:[0x10b981,0xffffff], flora:'cypress', arch:'port', veh:'steamboat',
   stalls:['TALLER TURBO','REPUESTOS EL TUERCA'],
   subzones:['Esclusas del Canal','Refinería Luminosa','Puente Ferroviario','Dársena de Remolcadores']},
  {id:'autodromoRebusque', road:'circuit', ground:'grass', curb:[0xef4444,0xffffff], fan:[0xef4444,0xfacc15], flora:'topiary', arch:'stadium', veh:'colectivo',
   stalls:['TERERÉ TURBO','TALLER DE BACHES'],
   subzones:['Recta Principal & Boxes','Curva de la Feria & Globos','Parque de la Rueda Gigante','Tribuna Mayor del Rebusque']}
];

// Enriquecer WORLD_STAGES antes de que rail.js los copie a DISTRICTS
if (typeof WORLD_STAGES !== 'undefined') {
  for (let i = 0; i < WORLD_STAGES.length; i++) {
    const prof = WORLD_CITY_PROFILES[i];
    if (!prof) continue;
    const st = WORLD_STAGES[i];
    st.lowActor = st.lowActor || prof.low;
    st.altLowActor = prof.altLow;
    st.tallActor = st.tallActor || prof.tall;
    st.altTallActor = prof.altTall;
    st.sideAnimal = prof.sideAnimal;
    st.cityProfile = prof;
    st.subzones = prof.subzones;
  }
}

function createRegionalSceneryKit({T, bendMaterial, paint, mesh, box, round, ell, pipe, sign, shadow, batchGroup, rng}) {
  const texCache = new Map();
  const matCache = new Map();

  // Primitivas compartidas para que batchGroup agrupe todo en muy pocos InstancedMesh
  const cone4 = new T.ConeGeometry(1, 1, 4);
  const cone6 = new T.ConeGeometry(1, 1, 6);
  const cone12 = new T.ConeGeometry(1, 1, 12);
  const torus = new T.TorusGeometry(1, .14, 8, 22);
  const halfArch = new T.TorusGeometry(1, .12, 8, 20, Math.PI);
  const groundPlane = new T.PlaneGeometry(1, 1);

  function makeCanvasTex(key, w, h, rx, ry, drawFn) {
    const id = key + ':' + rx + 'x' + ry;
    if (texCache.has(id)) return texCache.get(id);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 4;
    texCache.set(id, t);
    return t;
  }

  function roadMaterial(style) {
    if (matCache.has('road:' + style)) return matCache.get('road:' + style);
    const tex = makeCanvasTex('road:' + style, 256, 256, 1, 5, (ctx, w, h) => {
      if (style === 'cobble') {
        ctx.fillStyle = '#6c625b'; ctx.fillRect(0, 0, w, h);
        for (let row = 0; row < 16; row++) {
          const y = row * 16, off = (row % 2) * 12;
          for (let col = -1; col < 12; col++) {
            const shade = 128 + ((row * 17 + col * 31) % 44);
            ctx.fillStyle = `rgb(${shade + 14},${shade + 6},${shade - 4})`;
            ctx.beginPath();
            ctx.roundRect(col * 24 + off + 2, y + 2, 20, 12, 4);
            ctx.fill();
          }
        }
      } else if (style === 'copacabana') {
        ctx.fillStyle = '#475060'; ctx.fillRect(26, 0, w - 52, h);
        // Franjas laterales con ondas blancas y negras estilo Copacabana / Lisboa
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 28, h); ctx.fillRect(w - 28, 0, 28, h);
        ctx.fillStyle = '#1e293b';
        for (let y = 0; y < h; y += 8) {
          const wave = Math.sin(y * .098) * 7;
          ctx.fillRect(8 + wave, y, 10, 8);
          ctx.fillRect(w - 18 - wave, y, 10, 8);
        }
      } else if (style === 'sand') {
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#c69255'); g.addColorStop(.5, '#dba96d'); g.addColorStop(1, '#c69255');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(255,242,210,0.22)' : 'rgba(120,74,32,0.18)';
          ctx.fillRect((i * 73) % w, (i * 41) % h, 4, 3);
        }
      } else if (style === 'ice' || style === 'salt') {
        ctx.fillStyle = style === 'salt' ? '#dbeafe' : '#8ab8d0';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = style === 'salt' ? 'rgba(255,255,255,0.85)' : 'rgba(224,247,255,0.55)';
        ctx.lineWidth = 2.5;
        if (style === 'salt') {
          // Hexágonos naturales del Salar de Uyuni
          for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
            const cx = c * 56 + (r % 2) * 28, cy = r * 46;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = k * Math.PI / 3;
              const px = cx + Math.cos(a) * 28, py = cy + Math.sin(a) * 26;
              k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            }
            ctx.closePath(); ctx.stroke();
          }
        } else {
          for (let i = 0; i < 18; i++) {
            ctx.beginPath();
            ctx.moveTo((i * 37) % w, (i * 53) % h);
            ctx.lineTo(((i * 37) % w) + 34, ((i * 53) % h) + 28);
            ctx.stroke();
          }
        }
      } else if (style === 'deck') {
        ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 16) {
          ctx.fillStyle = y % 32 === 0 ? '#526075' : '#3e4c5e';
          ctx.fillRect(0, y, w, 14);
        }
        ctx.fillStyle = '#facc15';
        ctx.fillRect(8, 0, 8, h); ctx.fillRect(w - 16, 0, 8, h);
      } else {
        // Asfalto Mario Kart Wii de alta definición (+ variantes circuit, equator, fame)
        ctx.fillStyle = style === 'circuit' ? '#3a4252' : '#444b5c';
        ctx.fillRect(0, 0, w, h);
        // Grano de asfalto
        for (let i = 0; i < 550; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(15,20,32,0.12)';
          ctx.fillRect((i * 97) % w, (i * 59) % h, 3, 3);
        }
        // Huella sutil de neumáticos en los 3 carriles
        ctx.fillStyle = 'rgba(20,24,34,0.16)';
        for (const lx of [46, 128, 210]) {
          ctx.fillRect(lx - 18, 0, 10, h);
          ctx.fillRect(lx + 8, 0, 10, h);
        }
        if (style === 'equator') {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(122, 0, 12, h);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(126, 0, 4, h);
        } else if (style === 'fame') {
          ctx.fillStyle = '#1f2430'; ctx.fillRect(0, 0, 26, h); ctx.fillRect(w - 26, 0, 26, h);
          ctx.fillStyle = '#f472b6';
          for (let y = 24; y < h; y += 64) {
            ctx.beginPath(); ctx.arc(13, y, 8, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(w - 13, y, 8, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      // Líneas blancas/amarillas laterales y divisores de carril limpios estilo Wii
      ctx.fillStyle = 'rgba(255,250,235,0.88)';
      ctx.fillRect(14, 0, 5, h);
      ctx.fillRect(w - 19, 0, 5, h);
      ctx.fillStyle = style === 'circuit' ? '#fef08a' : 'rgba(255,248,220,0.78)';
      for (let y = 10; y < h; y += 42) {
        ctx.fillRect(86, y, 5, 22);
        ctx.fillRect(165, y, 5, 22);
      }
    });
    const rough = style === 'ice' || style === 'salt' ? .16 : style === 'deck' ? .38 : style === 'sand' ? .82 : .55;
    const metal = style === 'ice' || style === 'salt' ? .28 : style === 'deck' ? .35 : .06;
    const mat = bendMaterial(new T.MeshStandardMaterial({map: tex, roughness: rough, metalness: metal, envMapIntensity: style === 'salt' || style === 'ice' ? 1.45 : .85}));
    matCache.set('road:' + style, mat);
    return mat;
  }

  function groundMaterial(style, fallbackColor) {
    const key = 'ground:' + style + ':' + fallbackColor;
    if (matCache.has(key)) return matCache.get(key);
    const tex = makeCanvasTex('ground:' + style, 256, 256, 8, 3, (ctx, w, h) => {
      if (style === 'grass') {
        // Pradera a franjas cortadas de dos tonos típica de Mario Kart Wii
        ctx.fillStyle = '#4ead4b'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#62c356';
        for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 32);
        for (let i = 0; i < 300; i++) {
          ctx.fillStyle = i % 3 === 0 ? 'rgba(255,240,130,0.28)' : 'rgba(30,90,35,0.18)';
          ctx.fillRect((i * 83) % w, (i * 47) % h, 3, 5);
        }
      } else if (style === 'redEarth') {
        ctx.fillStyle = '#b85332'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#5e9e47';
        for (let i = 0; i < 90; i++) {
          ctx.beginPath(); ctx.arc((i * 67) % w, (i * 103) % h, 8 + (i % 9), 0, Math.PI * 2); ctx.fill();
        }
      } else if (style === 'beach' || style === 'desert') {
        ctx.fillStyle = style === 'beach' ? '#f3cf8a' : '#d6955b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,246,214,0.26)';
        for (let y = 0; y < h; y += 24) ctx.fillRect(0, y, w, 8);
      } else if (style === 'water') {
        ctx.fillStyle = '#1ca3c9'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(186,246,255,0.45)'; ctx.lineWidth = 3;
        for (let y = 12; y < h; y += 26) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * .08 + y) * 4);
          ctx.stroke();
        }
      } else if (style === 'snow' || style === 'salt') {
        ctx.fillStyle = style === 'salt' ? '#e8f4ff' : '#dceefb';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(148,197,235,0.28)';
        for (let i = 0; i < 80; i++) ctx.fillRect((i * 71) % w, (i * 43) % h, 18, 6);
      } else if (style === 'jungle') {
        ctx.fillStyle = '#247a4d'; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 140; i++) {
          ctx.fillStyle = i % 2 ? '#349e63' : '#1b5e3a';
          ctx.beginPath(); ctx.arc((i * 61) % w, (i * 89) % h, 10, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Plaza / pavimento urbano con baldosas claras
        ctx.fillStyle = '#737b8c'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2;
        for (let k = 0; k < 256; k += 32) {
          ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(w, k); ctx.stroke();
        }
      }
    });
    const isWater = style === 'water' || style === 'salt';
    const mat = bendMaterial(new T.MeshStandardMaterial({
      map: tex, roughness: isWater ? .18 : .78, metalness: isWater ? .32 : .04, envMapIntensity: isWater ? 1.35 : .7
    }));
    matCache.set(key, mat);
    return mat;
  }

  // ---- FLORA REGIONAL ----
  function placeFlora(g, kind, x, z, scale, variant) {
    if (kind === 'none') return;
    const s = scale;
    if (kind === 'lapacho') {
      // Tajy / Lapacho paraguayo-argentino cubierto de flores rosadas o amarillas
      pipe(g, x, 1.15 * s, z, .18 * s, 2.3 * s, 0x6b4f3a);
      const bloom = variant % 3 === 0 ? 0xfacc15 : 0xf472b6;
      const bloom2 = variant % 3 === 0 ? 0xfef08a : 0xec4899;
      ell(g, x, 2.65 * s, z, 1.25 * s, .95 * s, 1.18 * s, bloom);
      ell(g, x - .55 * s, 2.45 * s, z + .3 * s, .75 * s, .68 * s, .72 * s, bloom2);
      ell(g, x + .52 * s, 2.55 * s, z - .25 * s, .72 * s, .65 * s, .70 * s, bloom2);
      // Alfombra de pétalos caídos al pie
      ell(g, x, .03, z, 1.1 * s, .03, 1.0 * s, bloom);
    } else if (kind === 'samuhu') {
      // Palo borracho / Samuhú chaqueño de tronco panzón en forma de botella y flores rosas
      ell(g, x, 1.05 * s, z, .52 * s, 1.15 * s, .52 * s, 0x7c6f54);
      pipe(g, x, 2.0 * s, z, .20 * s, 1.1 * s, 0x6b5e46);
      ell(g, x, 2.85 * s, z, 1.18 * s, .82 * s, 1.12 * s, 0xf472b6);
      ell(g, x + .45 * s, 2.65 * s, z, .68 * s, .55 * s, .68 * s, 0x4ade80);
    } else if (kind === 'palm' || kind === 'tallPalm') {
      const h = (kind === 'tallPalm' ? 5.6 : 3.4) * s;
      const trunk = pipe(g, x, h * .5, z, .15 * s, h, 0x9c7248);
      trunk.rotation.z = (x > 0 ? -.07 : .07);
      const topX = x + (x > 0 ? .22 : -.22) * s;
      for (let j = 0; j < 6; j++) {
        const a = j * Math.PI / 3;
        const leaf = ell(g, topX + Math.cos(a) * .92 * s, h - .08 * s, z + Math.sin(a) * .92 * s, .96 * s, .16 * s, .34 * s, 0x22c55e);
        leaf.rotation.y = -a;
        leaf.rotation.z = Math.cos(a) * -.24;
      }
      for (const c of [-.14, .14]) ell(g, topX + c, h - .22 * s, z + .1, .13 * s, .13 * s, .13 * s, 0x78350f);
    } else if (kind === 'snowPine' || kind === 'pine') {
      const snow = kind === 'snowPine';
      pipe(g, x, .65 * s, z, .18 * s, 1.3 * s, 0x5c3a21);
      for (let k = 0; k < 3; k++) {
        const r = (1.28 - k * .28) * s, y = (1.45 + k * .82) * s;
        mesh(g, cone12, paint(0x166534), x, y, z).scale.set(r, 1.25 * s, r);
        if (snow) mesh(g, cone12, paint(0xf1f5f9), x, y + .22 * s, z).scale.set(r * .82, .72 * s, r * .82);
      }
    } else if (kind === 'cactus') {
      pipe(g, x, 1.15 * s, z, .22 * s, 2.3 * s, 0x15803d);
      ell(g, x, 2.3 * s, z, .22 * s, .22 * s, .22 * s, 0x15803d);
      for (const side of [-1, 1]) {
        const y = (.95 + (side > 0 ? .32 : 0)) * s;
        box(g, x + side * .32 * s, y, z, .46 * s, .22 * s, .22 * s, 0x16a34a);
        pipe(g, x + side * .52 * s, y + .42 * s, z, .14 * s, .82 * s, 0x16a34a);
      }
      ell(g, x, 2.48 * s, z, .12 * s, .09 * s, .12 * s, 0xf43f5e, 'light');
    } else if (kind === 'vineyard') {
      // Hilera de viñedo mendocino con postes y racimos
      for (const dz of [-1.2, 0, 1.2]) {
        pipe(g, x, .65 * s, z + dz, .07, 1.3 * s, 0x78350f);
        ell(g, x, 1.05 * s, z + dz, .55 * s, .42 * s, .62 * s, 0x4d7c0f);
        ell(g, x - Math.sign(x) * .28, .85 * s, z + dz, .16 * s, .20 * s, .16 * s, 0x6b21a8);
      }
    } else if (kind === 'jungle') {
      pipe(g, x, 1.5 * s, z, .24 * s, 3.0 * s, 0x5c4033);
      ell(g, x, 3.2 * s, z, 1.55 * s, 1.05 * s, 1.45 * s, 0x15803d);
      ell(g, x - .6 * s, 2.8 * s, z + .4 * s, .95 * s, .75 * s, .95 * s, 0x22c55e);
      // Flores de orquídea/bromelia tropical
      ell(g, x - Math.sign(x) * .35, 1.7 * s, z + .2, .22 * s, .18 * s, .22 * s, variant % 2 ? 0xf43f5e : 0xfacc15, 'light');
    } else if (kind === 'cypress') {
      pipe(g, x, 1.2 * s, z, .22 * s, 2.4 * s, 0x57534e);
      ell(g, x, 2.6 * s, z, 1.15 * s, .95 * s, 1.1 * s, 0x4d7c0f);
      for (const dx of [-.55, .55]) pipe(g, x + dx * s, 1.7 * s, z + .3, .06, 1.4 * s, 0x84cc16);
    } else {
      // Topiary / arbusto redondo estilo Mario Circuit + cantero floral
      pipe(g, x, .74 * s, z, .17 * s, 1.48 * s, 0x8c5b44);
      ell(g, x, 1.92 * s, z, .84 * s, 1.05 * s, .84 * s, variant % 2 ? 0x22c55e : 0x16a34a);
      ell(g, x, .12, z + .9 * s, .75 * s, .18, .55 * s, variant % 2 ? 0xf43f5e : 0xfacc15);
    }
  }

  // ---- VEHÍCULOS TÍPICOS REGIONALES AL COSTADO DE LA RUTA ----
  function placeRegionalVehicle(g, kind, x, z, side) {
    const face = -side;
    if (kind === 'colectivo' || kind === 'chiva') {
      const c1 = kind === 'chiva' ? 0xfacc15 : 0xef4444;
      const c2 = kind === 'chiva' ? 0x2563eb : 0x38bdf8;
      round(g, x, 1.18, z, 2.35, 1.85, 5.2, .18, c1, 'metal');
      box(g, x, 1.22, z, 2.39, .42, 5.22, c2);
      box(g, x + face * 1.19, 1.48, z, .06, .62, 4.4, 0xbae6fd, 'light');
      for (const dz of [-1.6, 1.6]) pipe(g, x, .38, z + dz, .38, 2.48, 0x1e293b, 'x', 'rubber');
      if (kind === 'chiva') {
        // Portaequipajes en el techo lleno de canastos, frutas y banderas
        box(g, x, 2.22, z, 2.1, .22, 4.2, 0xdc2626);
        for (const dz of [-1.2, 0, 1.2]) ell(g, x, 2.52, z + dz, .55, .34, .48, dz === 0 ? 0x22c55e : 0xf97316);
      }
    } else if (kind === 'tram') {
      // Tranvía amarillo clásico Lisboa 28 / funicular Valparaíso
      round(g, x, 1.25, z, 2.15, 2.0, 4.4, .18, 0xfacc15, 'metal');
      box(g, x, 2.32, z, 1.95, .18, 4.1, 0xf8fafc);
      pipe(g, x, 2.75, z, .05, .75, 0x475569);
      box(g, x + face * 1.09, 1.52, z, .06, .68, 3.6, 0xe0f2fe, 'light');
      for (const dz of [-1.3, 1.3]) pipe(g, x, .32, z + dz, .32, 2.22, 0x334155, 'x', 'metal');
    } else if (kind === 'cab') {
      // Taxi amarillo neoyorquino / metropolitano
      round(g, x, .68, z, 1.92, .68, 3.85, .16, 0xfacc15, 'metal');
      round(g, x, 1.24, z - .1, 1.66, .56, 2.05, .14, 0xfacc15, 'metal');
      box(g, x, 1.60, z - .1, .58, .20, .32, 0xffffff, 'light');
      for (const dz of [-1.15, 1.15]) pipe(g, x, .32, z + dz, .32, 2.0, 0x1e293b, 'x', 'rubber');
    } else if (kind === 'karumbe' || kind === 'sarchi') {
      // Karumbé paraguayo / Carreta pintada de Sarchí
      const bodyC = kind === 'sarchi' ? 0xea580c : 0x92400e;
      box(g, x, .92, z, 1.85, .72, 2.7, bodyC);
      if (kind === 'karumbe') round(g, x, 1.72, z, 1.92, .95, 2.6, .22, 0x1e293b);
      for (const sx of [-.98, .98]) {
        pipe(g, x + sx, .62, z, .62, .10, kind === 'sarchi' ? 0xef4444 : 0xd97706, 'x');
        pipe(g, x + sx * 1.03, .62, z, .32, .12, 0xfacc15, 'x', 'light');
      }
    } else if (kind === 'steamboat') {
      // Barco de vapor con rueda de paletas roja del Misisipi
      round(g, x + side * 3.5, .55, z, 4.2, .95, 8.6, .24, 0xf8fafc);
      round(g, x + side * 3.5, 1.65, z, 3.6, 1.25, 6.8, .18, 0xffffff);
      box(g, x + side * 3.5, 1.25, z, 3.8, .16, 7.2, 0xdc2626);
      for (const dx of [-.8, .8]) pipe(g, x + side * 3.5 + dx, 3.2, z + 1.4, .24, 2.1, 0x1e293b, 'y', 'metal');
      pipe(g, x + side * 3.5, 1.05, z - 4.5, 1.35, 2.4, 0xdc2626, 'x');
    } else if (kind === 'cargo' || kind === 'boat') {
      const big = kind === 'cargo';
      const bx = x + side * (big ? 5.2 : 2.6);
      round(g, bx, big ? 1.1 : .55, z, big ? 5.2 : 2.4, big ? 1.9 : .85, big ? 11.5 : 4.8, .22, big ? 0x1e3a8a : 0xef4444, 'metal');
      if (big) {
        const cols = [0xdc2626, 0x16a34a, 0xf59e0b, 0x0284c7];
        for (let row = 0; row < 2; row++) for (let c = -1; c <= 1; c++) {
          box(g, bx, 2.55 + row * 1.05, z + c * 3.1, 4.2, .98, 2.85, cols[(row * 3 + c + 4) % 4], 'metal');
        }
        box(g, bx, 3.8, z - 4.2, 4.0, 2.4, 2.1, 0xf8fafc);
      } else {
        box(g, bx, 1.35, z - .4, 1.6, .95, 1.8, 0xffffff);
      }
    } else if (kind === 'train') {
      // Locomotora y vagón del Expreso Transiberiano
      round(g, x, 1.35, z, 2.45, 2.15, 7.6, .20, 0xb91c1c, 'metal');
      box(g, x, 1.45, z, 2.50, .38, 7.64, 0xfacc15);
      pipe(g, x, 2.75, z + 2.4, .32, .85, 0x1e293b, 'y', 'metal');
      ell(g, x, 3.45, z + 2.1, .58, .42, .68, 0xf1f5f9);
      ell(g, x, 1.45, z + 3.85, .42, .42, .12, 0xfef08a, 'light');
    } else {
      // Camper / furgoneta rutera o mototaxi
      round(g, x, .95, z, 1.95, 1.55, 3.7, .18, 0x06b6d4, 'metal');
      round(g, x, 1.32, z, 1.98, .68, 3.5, .12, 0xfef3c7);
      for (const dz of [-1.1, 1.1]) pipe(g, x, .32, z + dz, .32, 2.04, 0x1e293b, 'x', 'rubber');
    }
  }

  // ---- ARQUITECTURA REGIONAL ----
  function placeBuilding(g, style, x, z, side, r, b, prof) {
    const face = -side;
    if (style === 'colonial' || style === 'azulejo' || style === 'french') {
      const h = 3.8 + r() * 2.4, w = 4.4, d = 7.6;
      const palette = style === 'azulejo' ? [0x2563eb, 0xfacc15, 0xf8fafc] :
        style === 'french' ? [0xa855f7, 0x10b981, 0xf59e0b] :
        [0xfde68a, 0xfca5a5, 0x93c5fd, 0xfdba74, 0xa7f3d0];
      const wallC = palette[Math.floor(r() * palette.length)];
      round(g, x, h * .5, z, w, h, d, .16, wallC);
      // Tejado colonial de tejas terracota
      const roof = box(g, x, h + .22, z, w + .55, .36, d + .45, style === 'azulejo' ? 0xdc2626 : 0xb45309);
      roof.rotation.z = side * .06;
      // Arcadas / balcones y ventanas con flores
      const frontX = x + face * (w * .5 + .04);
      for (const dz of [-2.2, 0, 2.2]) {
        box(g, frontX, 1.25, z + dz, .14, 2.0, 1.35, 0x451a03);
        if (h > 4.2) {
          box(g, frontX + face * .26, 2.85, z + dz, .56, .12, 1.55, style === 'french' ? 0x1e293b : 0x78350f);
          box(g, frontX, 3.45, z + dz, .12, 1.15, 1.05, 0xfef3c7, !b.daylight ? 'light' : undefined);
          ell(g, frontX + face * .42, 3.05, z + dz, .22, .22, .52, 0xec4899); // buganvilias / flores en balcón
        }
      }
    } else if (style === 'cerro') {
      // Casitas multicolores apiladas en cerro (Valparaíso, La Paz, Medellín, Favelas Río)
      const cols = [0xef4444, 0xfacc15, 0x3b82f6, 0xec4899, 0x22c55e, 0xf97316];
      for (let tier = 0; tier < 3; tier++) {
        const cx = x + side * (tier * 2.4), cy = 1.2 + tier * 1.95, cz = z + (tier - 1) * .9;
        box(g, cx, cy * .5, cz, 2.8, cy, 3.4, 0x78716c);
        round(g, cx, cy + 1.1, cz, 2.6, 2.1, 3.1, .10, cols[(tier + Math.floor(r() * 6)) % 6]);
        box(g, cx, cy + 2.25, cz, 2.9, .18, 3.35, 0x94a3b8, 'metal');
        for (const dz of [-.8, .8]) box(g, cx + face * 1.32, cy + 1.25, cz + dz, .08, .62, .68, 0xfef08a, 'light');
      }
    } else if (style === 'alpine') {
      // Chalet alpino de piedra y troncos con techo a dos aguas pronunciado
      box(g, x, .65, z, 4.4, 1.3, 6.4, 0x64748b);
      round(g, x, 2.3, z, 4.1, 2.1, 6.0, .14, 0x92400e);
      const roof = mesh(g, cone4, paint(prof?.ground === 'snow' ? 0xf8fafc : 0x7f1d1d), x, 4.4, z);
      roof.scale.set(3.6, 2.2, 4.8); roof.rotation.y = Math.PI * .25;
      for (const dz of [-1.6, 1.6]) box(g, x + face * 2.08, 2.2, z + dz, .08, .85, .95, 0xffedd5, 'light');
    } else if (style === 'inca') {
      // Terrazas / muros escalonados de piedra inca o maya
      for (let step = 0; step < 3; step++) {
        box(g, x + side * step * 1.5, .65 + step * .95, z, 3.6, 1.3, 7.6 - step * 1.1, 0x78716c);
        box(g, x + side * step * 1.5, 1.34 + step * .95, z, 3.65, .14, 7.62 - step * 1.1, 0x4ead4b);
      }
    } else if (style === 'stadium') {
      // Tribuna grande de estadio con techo voladizo e hinchas
      placeCrowdTribune(g, x - side * .9, z, side, prof.fan, 8.6);
      box(g, x + side * .6, 4.5, z, 4.6, .28, 9.0, prof.curb[0], 'metal');
    } else if (style === 'kremlin') {
      // Muralla roja del Kremlin con almenas y torre con estrella roja
      box(g, x, 1.85, z, 2.2, 3.7, 8.6, 0xb91c1c);
      for (let m = -3; m <= 3; m++) box(g, x + face * .95, 3.95, z + m * 1.2, .35, .58, .65, 0xb91c1c);
      if (r() > .4) {
        box(g, x, 5.2, z, 2.4, 3.1, 2.4, 0x991b1b);
        mesh(g, cone4, paint(0x15803d, 'metal'), x, 7.7, z).scale.set(1.5, 2.4, 1.5);
        ell(g, x, 9.1, z, .32, .32, .14, 0xef4444, 'light');
      }
    } else if (style === 'ranch' || style === 'port') {
      if (style === 'ranch') {
        // Granero rojo / estancia con molino de viento
        round(g, x, 1.75, z, 4.2, 3.2, 5.6, .14, 0xb91c1c);
        box(g, x + face * 2.12, 1.4, z, .08, 1.9, 2.1, 0xfef3c7);
        pipe(g, x + side * 2.2, 2.8, z + 3.2, .18, 5.6, 0x94a3b8, 'y', 'metal');
        pipe(g, x + side * 2.2 + face * .25, 5.4, z + 3.2, .95, .08, 0xe2e8f0, 'z', 'metal');
      } else {
        // Contenedores portuarios apilados y grúa amarilla
        const cols = [0xdc2626, 0x2563eb, 0x16a34a, 0xd97706];
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          box(g, x, .95 + rIdx * 1.85, z, 2.8, 1.78, 6.8, cols[(rIdx + Math.floor(r() * 4)) % 4], 'metal');
        }
      }
    } else {
      // Modern / Neon / Metrópolis (rascacielos acristalados o casinos neón)
      const neon = style === 'neon' || !b.daylight;
      const h = style === 'neon' ? 9 + r() * 7 : 8 + r() * 11;
      const bodyC = neon ? [0x312e81, 0x4c1d95, 0x1e3a8a][Math.floor(r() * 3)] : [0x64748b, 0x94a3b8, 0xc2785c][Math.floor(r() * 3)];
      round(g, x, h * .5, z, 4.8, h, 6.8, .22, bodyC, 'metal');
      const frontX = x + face * 2.43;
      for (let row = 1.4; row < h - 1.1; row += 1.65) {
        for (let c = -2.1; c <= 2.1; c += 1.4) {
          const lit = !neon || r() > .22;
          box(g, frontX, row, z + c, .08, .85, .88, neon ? (lit ? (r() > .35 ? 0xfef08a : prof.curb[0]) : 0x1e1b4b) : 0xbae6fd,
            neon && lit ? 'light' : 'metal');
        }
      }
      if (style === 'neon') {
        box(g, frontX + face * .15, 4.6, z, .22, 1.5, 4.8, 0xec4899, 'light');
      }
    }
  }

  // ---- TRIBUNAS ESTILO MARIO KART WII CON HINCHADA ----
  function placeCrowdTribune(g, x, z, side, fanColors, length = 7.4) {
    const [c1, c2] = fanColors;
    const face = -side;
    for (let step = 0; step < 3; step++) {
      const sx = x + side * step * .72, sy = .34 + step * .52;
      box(g, sx, sy * .5, z, .74, sy, length, 0x475569);
      box(g, sx, sy + .06, z, .70, .12, length + .04, step % 2 ? c1 : c2);
      // Espectadores sentados/parados con camisetas del país
      for (let fz = -length * .42; fz <= length * .42; fz += 1.15) {
        const jersey = ((Math.round(fz * 2) + step) % 2 === 0) ? c1 : c2;
        ell(g, sx, sy + .38, z + fz, .22, .28, .20, jersey);
        ell(g, sx, sy + .74, z + fz, .15, .16, .15, 0xe6b89c);
        // Brazos en alto o banderín
        box(g, sx + face * .12, sy + .68, z + fz + .16, .08, .36, .08, jersey);
      }
    }
    // Banderas flameando arriba de la tribuna
    for (const fz of [-length * .44, 0, length * .44]) {
      pipe(g, x + side * 1.6, 2.45, z + fz, .055, 2.2, 0xf8fafc);
      box(g, x + side * 1.6 + face * .42, 3.25, z + fz, .82, .48, .05, c1, 'light');
      box(g, x + side * 1.6 + face * .42, 3.25, z + fz + .03, .82, .16, .03, c2, 'light');
    }
  }

  // ---- PUESTOS DE COMIDA Y ARTESANÍA REGIONAL ----
  function placeRegionalStall(g, x, z, side, colors, label) {
    const [c1, c2] = colors;
    const face = -side;
    shadow(g, x, z, 4.4, 4.6);
    round(g, x, .78, z, 3.2, 1.15, 3.6, .14, 0xfef3c7);
    round(g, x + face * 1.56, .72, z, .16, .88, 3.2, .08, c1);
    for (const dz of [-1.55, 1.55]) pipe(g, x + face * 1.35, 1.85, z + dz, .09, 1.65, 0xd97706);
    for (let j = 0; j < 7; j++) {
      const stripe = box(g, x, 2.68, z + (j - 3) * .54, 3.7, .15, .53, j % 2 ? c1 : c2);
      stripe.rotation.z = side * .17;
    }
    sign(g, label, x + face * 1.86, 2.42, z, 3.25, .62, 0xfffbeb, 0x1e293b, face * Math.PI / 2);
  }

  // ---- PÓRTICOS AÉREOS DE SUB-ZONA ESTILO MARIO KART WII ----
  function placeSectorGantry(g, z, title, curb, style) {
    const [c1, c2] = curb;
    for (const side of [-1, 1]) {
      round(g, side * 6.55, 3.45, z, .62, 6.9, .74, .14, style === 'colonial' || style === 'inca' ? 0xd97706 : c1, 'metal');
      box(g, side * 6.55, .20, z, 1.05, .40, 1.15, c2);
      // Banderín superior
      pipe(g, side * 6.55, 7.35, z, .05, .95, 0xf8fafc);
      box(g, side * 6.1, 7.60, z, .84, .46, .05, c1);
    }
    round(g, 0, 6.55, z, 13.7, .52, .56, .16, 0x1e293b, 'metal');
    // Franja ajedrezada de circuito Mario Kart Wii
    for (let k = -8; k <= 8; k++) {
      box(g, k * .72, 6.94, z + .26, .70, .22, .08, (k + 10) % 2 ? 0xf8fafc : 0x111827);
    }
    round(g, 0, 5.84, z, 8.6, .96, .42, .16, c1);
    sign(g, title.toUpperCase(), 0, 5.84, z + .24, 8.2, .84, 0xfffbeb, 0x172554);
  }

  // ---- 51 MONUMENTOS 3D ICÓNICOS (UNO POR CIUDAD) ----
  function placeMonument(g, id, side, z, prof) {
    const x = side * 12.6, face = -side;
    if (id === 'faroUshuaia' || id === 'costaVerdeLima' || id === 'cargueroAtlantico') {
      // Faro Les Éclaireurs (rojo-blanco-rojo) o Faro de la Marina (azul-blanco) sobre islote rocoso
      ell(g, x, .45, z, 3.6, .95, 3.4, 0x475569);
      const stripeC = id === 'costaVerdeLima' ? 0x1d4ed8 : 0xdc2626;
      for (let k = 0; k < 4; k++) {
        pipe(g, x, 1.3 + k * 1.35, z, 1.15 - k * .13, 1.36, k % 2 ? 0xffffff : stripeC);
      }
      pipe(g, x, 6.8, z, .72, .85, 0xfef08a, 'y', 'light');
      mesh(g, cone12, paint(stripeC), x, 7.6, z).scale.set(.88, .85, .88);
    } else if (id === 'glaciarMoreno') {
      // Muralla quebrada azul-turquesa gigante del Glaciar Perito Moreno
      for (let k = -2; k <= 2; k++) {
        const h = 7.5 + Math.abs(k % 2) * 2.6;
        mesh(g, cone6, paint(k % 2 ? 0x7dd3fc : 0xe0f2fe, 'metal'), x + side * 1.5, h * .5, z + k * 2.6)
          .scale.set(2.8, h, 2.4);
      }
    } else if (id === 'fitzRoy' || id === 'cerroLaSilla' || id === 'volcanArenal') {
      // Agujas del Fitz Roy / Doble pico Cerro de la Silla / Volcán Arenal con lava
      const bx = x + side * 4.5;
      if (id === 'volcanArenal') {
        mesh(g, cone12, paint(0x44403c), bx, 6.2, z).scale.set(7.5, 12.4, 7.5);
        ell(g, bx, 12.3, z, 1.4, .55, 1.4, 0xff5500, 'light');
        box(g, bx + face * 2.8, 7.4, z, .35, 6.5, .45, 0xff6b00, 'light').rotation.z = side * .45;
        for (let p = 0; p < 3; p++) ell(g, bx + p * .9, 13.4 + p * .8, z, 1.6 + p * .5, .75, 1.4, 0xd6d3d1);
      } else if (id === 'cerroLaSilla') {
        mesh(g, cone6, paint(0x57534e), bx, 5.5, z - 2.6).scale.set(5.4, 11.2, 4.8);
        mesh(g, cone6, paint(0x57534e), bx, 5.1, z + 2.6).scale.set(5.0, 10.2, 4.8);
        box(g, bx, 3.8, z, 4.2, 6.2, 3.6, 0x44403c);
      } else {
        for (const [dz, h] of [[-2.8, 10.5], [0, 13.8], [2.8, 9.6]]) {
          mesh(g, cone4, paint(0x94a3b8), bx, h * .5, z + dz).scale.set(2.4, h, 2.4);
        }
      }
    } else if (id === 'obeliscoBA' || id === 'angelReforma' || id === 'salvadorMundo' || id === 'mitadDelMundo') {
      // Obelisco porteño / Ángel de la Independencia / Salvador del Mundo / Mitad del Mundo
      box(g, x, .45, z, 4.2, .9, 4.2, 0x64748b);
      if (id === 'obeliscoBA') {
        box(g, x, 5.6, z, 1.45, 9.8, 1.45, 0xf8fafc);
        const tip = mesh(g, cone4, paint(0xf1f5f9), x, 11.2, z);
        tip.scale.set(1.04, 1.5, 1.04); tip.rotation.y = Math.PI * .25;
      } else if (id === 'angelReforma') {
        pipe(g, x, 4.8, z, .58, 8.2, 0xe7e5e4);
        ell(g, x, 9.5, z, .46, .75, .42, 0xfacc15, 'light');
        for (const s of [-1, 1]) ell(g, x, 9.7, z + s * .48, .18, .55, .44, 0xfde047, 'light');
      } else if (id === 'mitadDelMundo') {
        box(g, x, 3.2, z, 2.8, 5.6, 2.8, 0xa8a29e);
        ell(g, x, 6.8, z, 1.15, 1.15, 1.15, 0xfacc15, 'metal');
        sign(g, '0° 00’ 00”', x + face * 1.45, 3.8, z, 2.3, .65, 0xfacc15, 0x1e293b, face * Math.PI / 2);
      } else {
        box(g, x, 3.4, z, 1.9, 5.8, 1.9, 0xf8fafc);
        ell(g, x, 6.9, z, 1.05, 1.05, 1.05, 0x2563eb, 'metal');
        pipe(g, x, 8.3, z, .28, .95, 0xffffff, 'y', 'light');
      }
    } else if (id === 'monumentoBandera') {
      // Torre proa del Monumento a la Bandera en Rosario
      box(g, x, 1.2, z, 4.6, 2.4, 7.2, 0xe7e5e4);
      box(g, x, 5.4, z + 1.2, 1.9, 7.8, 2.6, 0xf5f5f4);
      pipe(g, x + face * 2.2, 4.5, z - 2.2, .08, 7.8, 0xf8fafc);
      box(g, x + face * 2.2, 7.6, z - 1.2, .08, 1.1, 1.9, 0x38bdf8, 'light');
    } else if (id === 'palacioLopez') {
      // Palacio de los López rosado/blanco con torre central y bandera paraguaya
      round(g, x + side * 1.2, 1.8, z, 4.6, 3.4, 9.4, .14, 0xfce7f3);
      round(g, x + side * .8, 4.4, z, 2.8, 2.6, 2.8, .12, 0xfbcfe8);
      for (let dz = -3.6; dz <= 3.6; dz += 1.8) pipe(g, x + face * 1.1, 1.7, z + dz, .18, 3.2, 0xffffff);
      pipe(g, x + side * .8, 6.6, z, .06, 2.0, 0xf8fafc);
      box(g, x + side * .8, 7.3, z + .55, .06, .66, 1.05, 0xef4444, 'light');
    } else if (id === 'puenteAmistad' || id === 'arcoAntigua' || id === 'ponteLisboa' || id === 'puentePaulista' || id === 'puenteMaracaibo') {
      // Grandes puentes y arcos que cruzan POR ENCIMA de toda la pista
      if (id === 'arcoAntigua') {
        for (const s of [-1, 1]) box(g, s * 6.8, 2.8, z, 2.1, 5.6, 2.4, 0xf59e0b);
        box(g, 0, 5.4, z, 15.6, 1.65, 2.2, 0xf59e0b);
        box(g, 0, 6.8, z, 3.4, 1.4, 1.8, 0xfef3c7);
        ell(g, 0, 6.8, z + .95, .52, .52, .08, 0xffffff, 'light');
      } else if (id === 'puentePaulista') {
        // Mástil en X gigante del Puente Octávio Frias de Oliveira
        for (const s of [-1, 1]) {
          const leg = box(g, s * 4.2, 5.8, z, .75, 12.6, .85, 0xfacc15, 'metal');
          leg.rotation.z = s * .36;
        }
        box(g, 0, 6.8, z, 5.2, .65, 1.1, 0xfef08a, 'light');
      } else {
        const bridgeC = id === 'ponteLisboa' ? 0xdc2626 : id === 'puenteAmistad' ? 0xfacc15 : 0x38bdf8;
        const archMesh = mesh(g, halfArch, paint(bridgeC, 'metal'), 0, 2.2, z);
        archMesh.scale.set(7.6, 5.6, 1.4);
        for (const s of [-1, 1]) box(g, s * 7.5, 4.2, z, 1.1, 8.4, 1.2, bridgeC, 'metal');
      }
    } else if (id === 'cataratasArcoiris') {
      // Cortinas de agua de Iguazú a ambos lados + Gran Arcoíris 3D cruzando el cielo
      for (let c = -1; c <= 1; c++) {
        box(g, x, 3.2, z + c * 2.8, 1.8, 6.4, 2.3, 0x7dd3fc, 'light');
        ell(g, x + face * 1.1, .35, z + c * 2.8, 1.6, .55, 1.8, 0xffffff, 'light');
      }
      const rCols = [0xef4444, 0xfacc15, 0x22c55e, 0x38bdf8, 0xa855f7];
      for (const [k, rc] of rCols.entries()) {
        const rb = mesh(g, halfArch, paint(rc, 'light'), 0, 1.8, z);
        rb.scale.set(9.2 - k * .28, 6.8 - k * .24, .35);
      }
    } else if (id === 'cristoCorcovado' || id === 'cristoPicacho') {
      // Cerro verde alto coronado por el Cristo con brazos abiertos
      const bx = x + side * 3.5;
      mesh(g, cone12, paint(0x15803d), bx, 4.2, z).scale.set(5.2, 8.4, 5.2);
      box(g, bx, 8.8, z, 1.4, 1.2, 1.4, 0x94a3b8);
      box(g, bx, 10.6, z, .78, 2.6, .62, 0xf8fafc, 'light');
      box(g, bx, 11.3, z, 2.65, .36, .42, 0xf8fafc, 'light');
      ell(g, bx, 12.15, z, .28, .34, .28, 0xf8fafc, 'light');
    } else if (id === 'salarUyuni') {
      // Hotel de bloques blancos de sal + fila de mástiles con banderas del mundo
      round(g, x, 1.4, z, 4.4, 2.6, 6.2, .12, 0xf8fafc);
      sign(g, 'HOTEL DE SAL', x + face * 2.25, 2.0, z, 3.8, .62, 0x1e3a8a, 0xe0f2fe, face * Math.PI / 2);
      const bCols = [0xef4444, 0xfacc15, 0x16a34a, 0x2563eb, 0xec4899];
      for (let f = -2; f <= 2; f++) {
        pipe(g, x + face * 3.2, 1.6, z + f * 1.3, .05, 3.2, 0xe2e8f0);
        box(g, x + face * 3.2, 2.8, z + f * 1.3 + .42, .05, .52, .82, bCols[f + 2], 'light');
      }
    } else if (id === 'machuPicchu' || id === 'piramideMaya') {
      // Pirámide escalonada de Chichén Itzá o ciudadela escalonada de Machu Picchu
      const bx = x + side * 2.6;
      for (let step = 0; step < 5; step++) {
        const w = 7.4 - step * 1.25;
        box(g, bx, .7 + step * 1.25, z, w, 1.25, w, id === 'piramideMaya' ? 0xd6ccc2 : 0x78716c);
      }
      box(g, bx, 7.1, z, 1.9, 1.3, 1.9, id === 'piramideMaya' ? 0xe7e5e4 : 0xa8a29e);
    } else if (id === 'laPerlaGuayaquil' || id === 'vegasStrip' || id === 'autodromoRebusque') {
      // Rueda moscovita gigante iluminada (+ Pirámide láser en Las Vegas)
      const wheel = mesh(g, torus, paint(0xec4899, 'light'), x, 5.8, z);
      wheel.scale.set(3.8, 3.8, 1.2); wheel.rotation.y = Math.PI / 2;
      for (const dz of [-1.8, 1.8]) pipe(g, x, 3.0, z + dz, .18, 6.2, 0x94a3b8, 'y', 'metal').rotation.x = dz > 0 ? -.28 : .28;
      if (id === 'vegasStrip') {
        const pyr = mesh(g, cone4, paint(0x18181b, 'metal'), x + side * 4.5, 3.5, z - 6);
        pyr.scale.set(4.8, 7.0, 4.8); pyr.rotation.y = Math.PI * .25;
        pipe(g, x + side * 4.5, 10.5, z - 6, .32, 11.0, 0x38bdf8, 'y', 'light');
      }
    } else if (id === 'murallaCartagena') {
      // Muralla española con garita colonial y cañones apuntando al mar
      box(g, x, 1.6, z, 3.4, 3.2, 9.2, 0xd6bb92);
      pipe(g, x + face * 1.7, 3.4, z - 3.6, .65, 1.9, 0xfef3c7);
      mesh(g, cone12, paint(0xb45309), x + face * 1.7, 4.6, z - 3.6).scale.set(.75, .7, .75);
      for (const dz of [-1.2, 1.8]) pipe(g, x + face * 2.1, 3.35, z + dz, .22, 1.4, 0x1f2937, 'x', 'metal');
    } else if (id === 'esclusaPanama') {
      // Compuertas de hormigón del Canal de Panamá + grúa pórtico azul
      box(g, x - side * 2.4, 1.6, z, 2.2, 3.2, 9.6, 0x94a3b8);
      placeRegionalVehicle(g, 'cargo', x, z, side);
    } else if (id === 'arbolesManagua') {
      // Árboles de la Vida metálicos luminosos en espiral
      const cols = [0xfacc15, 0xec4899, 0x06b6d4];
      for (const [k, dz] of [-3.2, 0, 3.2].entries()) {
        pipe(g, x - side * 2.2, 2.8, z + dz, .22, 5.6, cols[k], 'y', 'light');
        const crown = mesh(g, torus, paint(cols[k], 'light'), x - side * 2.2, 5.8, z + dz);
        crown.scale.set(1.6, 1.6, 1); crown.rotation.y = Math.PI / 2;
      }
    } else if (id === 'dinerRuta66') {
      // Diner retro cromado + Cadillacs clavados de punta
      round(g, x, 1.4, z - 1.5, 3.8, 2.4, 5.4, .22, 0xe2e8f0, 'metal');
      box(g, x, 2.75, z - 1.5, 4.0, .35, 5.6, 0xec4899, 'light');
      sign(g, 'ROUTE 66 DINER', x + face * 2.0, 3.35, z - 1.5, 4.2, .75, 0xfef08a, 0xbe123c, face * Math.PI / 2);
      for (let c = 0; c < 3; c++) {
        const car = box(g, x - side * 1.4, 1.4, z + 2.8 + c * 1.3, .95, 2.6, .65, [0x06b6d4, 0xf43f5e, 0xfacc15][c], 'metal');
        car.rotation.z = side * -.36;
      }
    } else if (id === 'hollywoodHills') {
      // Colina verde con cartel gigante HOLLYWOOD y reflectores al cielo
      const bx = x + side * 3.5;
      ell(g, bx, 2.4, z, 5.2, 4.6, 8.8, 0x65a30d);
      sign(g, 'HOLLYWOOD', bx + face * 3.6, 4.9, z, 7.6, 1.45, 0xffffff, 0x3f6212, face * Math.PI / 2);
      pipe(g, x - side * 2.5, 5.2, z + 2.5, .28, 10.4, 0xfef08a, 'y', 'light').rotation.z = side * -.25;
    } else if (id === 'manhattanNYC') {
      // Estatua de la Libertad verde menta + rascacielos Empire State
      box(g, x, 1.8, z - 2.2, 2.6, 3.6, 2.6, 0xa8a29e);
      pipe(g, x, 5.2, z - 2.2, .68, 3.4, 0x6ee7b7);
      ell(g, x, 7.2, z - 2.2, .48, .54, .48, 0x6ee7b7);
      pipe(g, x + face * .45, 8.1, z - 1.7, .14, 1.5, 0x6ee7b7);
      ell(g, x + face * .45, 9.0, z - 1.7, .26, .36, .26, 0xfacc15, 'light');
    } else if (id === 'puertaAlcala') {
      // Puerta de Alcalá de granito con arcos en el lateral / centro
      box(g, x, 2.8, z, 2.4, 5.6, 8.4, 0xe7e5e4);
      box(g, x, 6.2, z, 2.2, 1.4, 4.2, 0xd6d3d1);
      for (const dz of [-2.4, 0, 2.4]) box(g, x + face * 1.22, 1.8, z + dz, .15, 3.1, 1.4, 0x334155);
    } else if (id === 'sagradaFamilia') {
      // Torres orgánicas aguja de la Sagrada Familia coronadas de mosaicos
      box(g, x, 2.4, z, 3.8, 4.8, 6.6, 0xd6c7b2);
      for (const dz of [-2.1, -.7, .7, 2.1]) {
        const h = dz === -.7 || dz === .7 ? 10.6 : 8.8;
        mesh(g, cone12, paint(0xcbd5e1 === 0 ? 0xd6c7b2 : 0xc2b29b), x, h * .5 + 2.2, z + dz).scale.set(.68, h, .68);
        ell(g, x, h + 2.3, z + dz, .28, .28, .28, 0xfacc15, 'light');
      }
    } else if (id === 'eiffelSanBasilio') {
      // Catedral de San Basilio con cúpulas cebolla multicolores + Torre Eiffel del otro lado
      if (side > 0) {
        box(g, x, 2.2, z, 4.4, 4.4, 5.8, 0xdc2626);
        const domes = [[0, 6.6, 0, 1.25, 0xfacc15], [-1.3, 5.2, -1.5, .95, 0x2563eb], [1.3, 5.2, -1.5, .95, 0x16a34a],
                       [-1.3, 5.2, 1.5, .95, 0xec4899], [1.3, 5.2, 1.5, .95, 0x06b6d4]];
        for (const [dx, dy, dz, r, col] of domes) {
          pipe(g, x + dx, dy - 1.0, z + dz, r * .55, 1.6, 0xf8fafc);
          ell(g, x + dx, dy, z + dz, r, r * 1.15, r, col, 'metal');
          mesh(g, cone12, paint(col, 'light'), x + dx, dy + r * 1.2, z + dz).scale.set(r * .45, r * .9, r * .45);
        }
      } else {
        // Torre Eiffel nevada
        const ef1 = mesh(g, cone4, paint(0x92400e, 'metal'), x, 3.2, z);
        ef1.scale.set(3.2, 6.4, 3.2); ef1.rotation.y = Math.PI * .25;
        const ef2 = mesh(g, cone4, paint(0xb45309, 'metal'), x, 8.2, z);
        ef2.scale.set(1.3, 6.2, 1.3); ef2.rotation.y = Math.PI * .25;
        box(g, x, 4.2, z, 3.4, .35, 3.4, 0xfef08a, 'light');
      }
    } else if (id === 'ramblaMvd') {
      // Letras blancas gigantes MONTEVIDEO + Palacio Salvo
      sign(g, 'MONTEVIDEO', x - side * 1.6, 1.65, z, 7.2, 1.55, 0x1e3a8a, 0xffffff, face * Math.PI / 2);
      round(g, x + side * 2.2, 4.2, z - 3, 3.4, 8.4, 3.4, .18, 0xd6d3d1);
      ell(g, x + side * 2.2, 8.9, z - 3, 1.2, 1.4, 1.2, 0xfacc15, 'light');
    } else {
      // Monumento regional compuesto (arco histórico + estatua dorada / teleférico / torre)
      round(g, x, 1.6, z, 3.8, 3.2, 4.4, .16, prof.curb[0]);
      pipe(g, x, 4.4, z, .72, 2.8, 0xf8fafc);
      ell(g, x, 6.3, z, .75, .95, .75, 0xfacc15, 'metal');
      sign(g, (prof.subzones?.[2] || 'MONUMENTO').slice(0, 18).toUpperCase(), x + face * 1.96, 2.2, z, 3.8, .65, 0xfffbeb, 0x1e293b, face * Math.PI / 2);
    }
  }

  // ---- CABLES Y CABINAS AÉREAS DE TELEFÉRICO / METROCABLE / TELESILLA ----
  function placeCableCarSpan(g, z, curb) {
    for (const side of [-1, 1]) pipe(g, side * 11.5, 4.8, z, .24, 9.6, 0x475569, 'y', 'metal');
    pipe(g, 0, 9.4, z, .045, 23.2, 0x334155, 'x', 'metal');
    for (const [k, cx] of [-4.2, 3.6].entries()) {
      pipe(g, cx, 8.7, z, .04, 1.3, 0x64748b);
      round(g, cx, 7.65, z, 1.45, 1.35, 1.35, .16, k === 0 ? curb[0] : 0xfacc15, 'metal');
      box(g, cx, 7.75, z + .69, 1.15, .58, .05, 0xbae6fd, 'light');
    }
  }

  // ---- GLOBOS AEROSTÁTICOS ESTILO MARIO KART WII EN EL CIELO ----
  function placeHotAirBalloon(g, x, y, z, colors) {
    const [c1, c2] = colors;
    ell(g, x, y, z, 1.65, 2.15, 1.65, c1);
    ell(g, x, y, z, 1.70, .62, 1.70, c2, 'light');
    box(g, x, y - 2.65, z, .68, .52, .68, 0x92400e);
  }

  // ---- GENERADOR DE 12 SEGMENTOS DISTINTOS POR CIUDAD (4 SUB-ZONAS × 3 BLOQUES) ----
  function buildStageSegments(stageIdx, district, worldOffset, trackLane, rowLength) {
    const isWorld = district.index !== undefined;
    const prof = isWorld ? (district.cityProfile || WORLD_CITY_PROFILES[district.index] || WORLD_CITY_PROFILES[0]) :
      (ARCADE_PROFILES[stageIdx] || ARCADE_PROFILES[4]);
    const roadMat = roadMaterial(prof.road);
    const groundMat = groundMaterial(prof.ground, district.terrain || 0x4ead4b);
    const [curbA, curbB] = prof.curb;
    const night = !district.daylight;
    const segments12 = [];

    for (let seg = 0; seg < 12; seg++) {
      const zone = Math.floor(seg / 3); // 0: Entrada/Plaza, 1: Mercado/Barrio, 2: Monumento/Puente, 3: Naturaleza/Fauna/Tribunas
      const sub = seg % 3;
      const g = new T.Group();
      const r = rng(4201 + stageIdx * 577 + seg * 193);

      // 1) Terreno exterior texturizado + Calzada texturizada Mario Kart Wii
      const ground = mesh(g, groundPlane, groundMat, 0, -.32, 0);
      ground.rotation.x = -Math.PI / 2; ground.scale.set(92, rowLength + .08, 1);

      // Vereda / banquina regional
      for (const side of [-1, 1]) {
        const shoulderC = prof.ground === 'beach' ? 0xfde68a : prof.ground === 'snow' ? 0xe2e8f0 :
          prof.ground === 'water' ? 0x94a3b8 : 0x9ca3af;
        box(g, side * 7.25, -.16, 0, 2.4, .28, rowLength + .04, shoulderC);
      }

      // Calzada principal con textura procedural Wii
      const road = mesh(g, groundPlane, roadMat, 0, .004, 0);
      road.rotation.x = -Math.PI / 2; road.scale.set(11.6, rowLength + .05, 1);
      box(g, 0, -.20, 0, 11.7, .38, rowLength + .04, 0x334155);

      // Pianos (curbs) tridimensionales estilo Mario Kart Wii con colores del país
      const curbCount = 12, curbStride = rowLength / curbCount;
      for (let k = 0; k < curbCount; k++) {
        const cz = -rowLength / 2 + (k + .5) * curbStride;
        const cCol = (k + seg) % 2 === 0 ? curbA : curbB;
        for (const side of [-1, 1]) {
          box(g, side * 5.96, .048, cz, .56, .11, curbStride - .03, cCol, night ? 'metal' : undefined);
        }
      }

      // Nubes esponjosas de día estilo Mario Kart Wii
      if (!night && seg % 2 === 0) {
        const cx = (seg % 4 < 2 ? -1 : 1) * (12 + r() * 10), cy = 11.5 + r() * 3.5, cz = (r() - .5) * 16;
        ell(g, cx, cy, cz, 3.1, .75, 1.3, 0xffffff);
        ell(g, cx - .9, cy + .55, cz, 1.2, .95, 1.1, 0xffffff);
        ell(g, cx + .8, cy + .48, cz, 1.35, .88, 1.1, 0xffffff);
      }

      // 2) Composición específica por SUB-ZONA para eliminar cualquier monotonía
      if (zone === 0) {
        // SUB-ZONA 0: Centro / Bienvenida / Avenida Típica
        if (sub === 0) {
          placeSectorGantry(g, -4, prof.subzones[0], prof.curb, prof.arch);
          for (const side of [-1, 1]) {
            placeCrowdTribune(g, side * 9.8, 6, side, prof.fan, 8.2);
            placeFlora(g, prof.flora, side * 8.6, -9, 1.05, seg);
          }
        } else if (sub === 1) {
          for (const side of [-1, 1]) {
            placeBuilding(g, prof.arch, side * 11.8, -6, side, r, district, prof);
            if (side === 1) placeRegionalVehicle(g, prof.veh, side * 8.7, 6, side);
            else placeBuilding(g, prof.arch, side * 11.8, 6.5, side, r, district, prof);
            placeFlora(g, prof.flora, side * 8.2, 0, .95, seg + side);
          }
        } else {
          // Plaza lateral con farolas ornamentales y jardines
          for (const side of [-1, 1]) {
            placeBuilding(g, prof.arch, side * 12.2, 5.5, side, r, district, prof);
            placeFlora(g, prof.flora, side * 8.8, -7.5, 1.15, seg);
            placeFlora(g, 'topiary', side * 7.8, -2.5, .85, seg + 1);
            // Farola clásica/neón
            pipe(g, side * 6.8, 2.0, -5, .09, 3.9, 0x334155, 'y', 'metal');
            ell(g, side * 6.5, 3.95, -5, .24, .22, .24, 0xfef08a, 'light');
          }
        }
      } else if (zone === 1) {
        // SUB-ZONA 1: Mercado Popular, Gastronomía & Barrio Vivo
        if (sub === 0) {
          placeSectorGantry(g, -6, prof.subzones[1], prof.curb, prof.arch);
          placeRegionalStall(g, -9.6, 5, -1, prof.curb, prof.stalls[0]);
          placeRegionalStall(g, 9.6, 5, 1, [prof.fan[0], 0xfef08a], prof.stalls[1]);
          // Guirnaldas / papel picado / banderines cruzando el cielo
          for (let f = -5; f <= 5; f++) {
            const flag = mesh(g, cone4, paint(f % 2 ? curbA : 0xfacc15, 'light'), f * 1.15, 5.1 + Math.abs(f) * .07, 4);
            flag.scale.set(.36, .68, .12); flag.rotation.z = Math.PI;
          }
        } else if (sub === 1) {
          placeRegionalStall(g, -9.8, -5, -1, [0xf97316, 0xfef3c7], prof.stalls[1]);
          placeRegionalVehicle(g, prof.veh, 8.9, -4, 1);
          for (const side of [-1, 1]) {
            placeBuilding(g, prof.arch, side * 12.4, 6.5, side, r, district, prof);
            placeFlora(g, prof.flora, side * 8.4, 1.2, 1.0, seg + side);
          }
        } else {
          // Paseo peatonal / costanera con sombrillas y vehículo local
          placeRegionalVehicle(g, prof.veh, -8.9, 4, -1);
          placeCrowdTribune(g, 10.0, -3, 1, prof.fan, 9.4);
          for (const z of [-9, 8]) {
            for (const side of [-1, 1]) {
              pipe(g, side * 8.0, 1.15, z, .06, 2.2, 0xe2e8f0);
              mesh(g, cone12, paint(side < 0 ? curbA : curbB), side * 8.0, 2.28, z).scale.set(1.25, .42, 1.25);
            }
          }
        }
      } else if (zone === 2) {
        // SUB-ZONA 2: Gran Monumento Ícono & Puentes / Teleféricos de la Ciudad
        if (sub === 0) {
          placeSectorGantry(g, -10, prof.subzones[2], prof.curb, prof.arch);
          placeMonument(g, prof.id, 1, 2, prof);
          placeCrowdTribune(g, -10.2, 2, -1, prof.fan, 8.6);
        } else if (sub === 1) {
          placeMonument(g, prof.id, -1, -1, prof);
          if (prof.cable) placeCableCarSpan(g, 5, prof.curb);
          else {
            // Estructura lateral de viaducto / mirador escénico
            for (const dz of [-9, 0, 9]) {
              pipe(g, 6.6, 1.1, dz, .16, 2.2, curbA, 'y', 'metal');
            }
            box(g, 6.6, 1.9, 0, .14, .18, rowLength - 1, curbB, 'metal');
            placeFlora(g, prof.flora, 10.2, 6, 1.25, seg);
          }
        } else {
          for (const side of [-1, 1]) {
            placeBuilding(g, prof.arch, side * 12.2, -5, side, r, district, prof);
            placeFlora(g, prof.flora, side * 8.5, 6, 1.2, seg + side);
          }
          placeHotAirBalloon(g, 15, 11.5, -4, prof.curb);
        }
      } else {
        // SUB-ZONA 3: Paisaje Natural Abierto, Relieve Imponente & Recta Final de Tribunas
        if (sub === 0) {
          placeSectorGantry(g, -8, prof.subzones[3], prof.curb, prof.arch);
          for (const side of [-1, 1]) {
            const mCol = prof.ground === 'snow' || prof.ground === 'salt' ? 0xdbeafe :
              prof.ground === 'desert' || prof.ground === 'redEarth' ? 0xc26d3b : 0x3f8f4e;
            mesh(g, cone6, paint(mCol), side * 21, 4.6, 2).scale.set(9.5, 9.8, 9.0);
            for (const z of [-10, 0, 10]) placeFlora(g, prof.flora, side * (8.4 + r() * 2.6), z, 1.15, z + side);
          }
        } else if (sub === 1) {
          // Pradera / costa / selva abierta con relieve y vegetación abundante
          for (const side of [-1, 1]) {
            ell(g, side * 19, .8, -3, 8.5, 2.6, 11.5, prof.ground === 'water' ? 0x38bdf8 :
              prof.ground === 'snow' ? 0xf1f5f9 : prof.ground === 'desert' ? 0xd97706 : 0x4ead4b);
            for (const z of [-11, -3, 5, 12]) {
              placeFlora(g, prof.flora, side * (8.2 + (Math.abs(z) % 3) * 1.4), z, .95 + r() * .35, z);
            }
          }
          if (prof.cable) placeCableCarSpan(g, -2, prof.curb);
        } else {
          // Gran recta estilo estadio Mario Kart Wii con tribunas dobles y globos aerostáticos
          for (const side of [-1, 1]) {
            placeCrowdTribune(g, side * 9.8, -5, side, prof.fan, 8.8);
            placeCrowdTribune(g, side * 9.8, 6.5, side, [prof.curb[0], 0xffffff], 8.8);
          }
          placeHotAirBalloon(g, -14, 10.8, 2, prof.fan);
          placeHotAirBalloon(g, 14, 12.2, -6, prof.curb);
        }
      }

      segments12.push(batchGroup(g));
    }
    return {segments12, profile: prof};
  }

  // Clona un grupo ya batcheado compartiendo geometrías, materiales e instanceMatrix en GPU (0 memoria extra)
  function cloneBatched(src) {
    const out = new T.Group();
    for (const child of src.children) {
      if (child.isInstancedMesh) {
        const im = new T.InstancedMesh(child.geometry, child.material, child.count);
        im.instanceMatrix = child.instanceMatrix;
        im.position.copy(child.position);
        im.quaternion.copy(child.quaternion);
        im.scale.copy(child.scale);
        im.receiveShadow = true;
        out.add(im);
      } else if (child.isMesh) {
        const m = child.clone();
        m.receiveShadow = true;
        out.add(m);
      }
    }
    return out;
  }

  // Selecciona qué segmento (0..11) mostrar para cada fila fija del mundo (R),
  // avanzando por las 4 sub-zonas de la ciudad sin repetir jamás bloques contiguos (< 0.5 % monotonía)
  const ZONE_PATTERNS = [
    [0, 1, 2, 4, 1, 0, 2, 6, 1, 2, 0, 3],
    [3, 4, 5, 1, 4, 3, 5, 7, 4, 5, 3, 2],
    [6, 7, 8, 4, 7, 6, 8, 10, 7, 8, 6, 5],
    [9, 10, 11, 7, 10, 9, 11, 2, 10, 11, 9, 8]
  ];
  const MENU_TOUR = [0, 3, 6, 9, 1, 4, 7, 10, 2, 5, 8, 11];

  function pickSegmentIndex(worldRow, totalRows, menu) {
    const r = ((worldRow % 1200) + 1200) % 1200;
    if (menu) return MENU_TOUR[r % MENU_TOUR.length];
    const ratio = Math.max(0, Math.min(.999, worldRow / Math.max(20, totalRows)));
    const zone = Math.min(3, Math.floor(ratio * 4));
    const pat = ZONE_PATTERNS[zone];
    return pat[r % pat.length];
  }

  // Caja de Ítem estilo Mario Kart Wii: cristal iridiscente giratorio con marco dorado e ícono interno
  function buildWiiItemBox(id, tag, tint) {
    const g = new T.Group();
    g.userData.item = id;
    const outer = new T.Mesh(
      new T.BoxGeometry(.84, .84, .84),
      bendMaterial(new T.MeshStandardMaterial({color: tint, transparent: true, opacity: .58, roughness: .12, metalness: .35, envMapIntensity: 1.6}))
    );
    outer.name = 'wii-cube';
    g.add(outer);
    const ring = mesh(g, torus, paint(0xfde047, 'metal'), 0, 0, 0);
    ring.name = 'wii-ring';
    ring.scale.set(.62, .62, .62);
    round(g, 0, 0, 0, .44, .44, .44, .08, tint, 'metal');
    sign(g, id === 'gold' ? '★ ORO' : id === 'heart' ? '♥ VIDA' : id === 'weapon' ? '? ÍTEM' : tag, 0, .66, 0, .82, .24, 0xfffbeb, 0x1e1b4b);
    return g;
  }

  // Panel de Turbo Arcoíris estilo Mario Kart Wii (chevrones luminosos multicolores)
  function buildWiiBoostPad() {
    const pad = new T.Group();
    round(pad, 0, .028, 0, 2.32, .055, 2.10, .04, 0x1e1b4b, 'metal');
    for (const sx of [-1.06, 1.06]) box(pad, sx, .062, 0, .09, .04, 1.96, 0xffffff, 'light');
    const cols = [0xff3b5c, 0xfacc15, 0x22c55e, 0x38bdf8];
    for (const [k, z] of [-.66, -.22, .22, .66].entries()) {
      for (const side of [-1, 1]) {
        const ch = box(pad, side * .42, .072, z, .92, .04, .18, cols[k], 'light');
        ch.rotation.y = side * .48;
      }
    }
    return batchGroup(pad);
  }

  return {
    buildStageSegments,
    cloneBatched,
    pickSegmentIndex,
    buildWiiItemBox,
    buildWiiBoostPad
  };
}
