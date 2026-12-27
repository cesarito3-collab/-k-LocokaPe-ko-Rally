'use strict';

// Dichos propios de los 23 pilotos (mismo orden que RUNNERS en faces.js).
const DICHOS = [
  {gana:['¡Sobró un tornillo e igual ganamos!','Esto lo arreglé con alambre, oído y fe.'], pierde:['Ese ruido no estaba en el manual.','Tranquilos, era una prueba de suspensión.']},
  {gana:['Un caño al bache y derecho a la copa.','Por acá paso yo, con gambeta y todo.'], pierde:['¿Penal? Eso fue penal del bache.','Me cerraron el carril sin VAR.']},
  {gana:['¡Salto homologado a tres metros del asfalto!','Brinqué tan alto que pasé el peaje volando.'], pierde:['Salté justo antes de la rampa.','La gravedad hoy jugó de visitante.']},
  {gana:['La melena llegó primero y recortó el récord.','Derrape rugiente, resultado histórico.'], pierde:['El viento me despeinó la trazada.','Había que recortar la curva, no el cárter.']},
  {gana:['Bendito sea el carril libre y el aceite nuevo.','Plegaria en la curva, turbo en la recta.'], pierde:['Fue una prueba de humildad mecánica.','Perdono al cono; al pozo profundo, todavía no.']},
  {gana:['Saludé al público, al agente y a la bandera a cuadros.','Cortamos la cinta antes que baje la barrera.'], pierde:['Estaba saludando en la tribuna y seguí de largo.','Faltó inaugurar ese pedazo de asfalto.']},
  {gana:['Espresso doble y despacho directo al podio.','Estrategia de boxes: café cargado y pie a fondo.'], pierde:['Me sirvieron descafeinado antes de largar.','El pedido quedó retenido en el peaje.']},
  {gana:['Con tereré bien frío se baja cualquier cronómetro.','Una cebada en la recta y chau rivales.'], pierde:['Se me acabó el hielo a mitad de tramo.','Paré por yuyos frescos y me pasaron los tres.']},
  {gana:['Ya subí el reel del podio antes de cruzar la meta.','Sin señal en el mapa, pero primero en la foto.'], pierde:['Se cayó el Wi-Fi justo en la horquilla.','Estaba grabando la historia y no vi el cartel.']},
  {gana:['Cada bache fue un bombo para la sesión ganadora.','Solté la pista y explotó el turbo naranja.'], pierde:['Se me desconectó la consola en pleno drop.','El subgrave aflojó el tren delantero.']},
  {gana:['Arranqué por la banda con baile y nadie me alcanzó.','Derrape con samba y espejo vacío.'], pierde:['Me hicieron marca triple contra el cordón.','Tiré el firulete un metro tarde.']},
  {gana:['¡Estribillo perfecto, puente épico y confeti dorado!','Esta vuelta ya tiene gira mundial.'], pierde:['Entré a destiempo en el segundo coro.','Demasiado brillo en el retrovisor.']},
  {gana:['Órbita baja alcanzada sin gastar medio tanque.','Telemetría confirmada: el kart despega.'], pierde:['Reentrada no programada contra una valla.','Faltó calcular la fricción del ripio.']},
  {gana:['Tiré la foto en plena meta y salí movido de lo rápido.','Ritmo de costa, trofeo pal álbum.'], pierde:['Se me veló el rollo en ese pozo.','Estaba posando pal flash y apareció una vaca.']},
  {gana:['De la puna al nivel del mar sin soltar el acelerador.','Resistencia de altura, motor incansable.'], pierde:['Le faltó oxígeno al carburador.','El desvío decía ruta escénica y era barranco.']},
  {gana:['Prometí podio popular y cumplimos en la última recta.','Menos discurso y más mini-turbo.'], pierde:['Claramente heredamos este asfalto con baches.','Vamos a crear una comisión para estudiar esa curva.']},
  {gana:['Sangre fría, neumáticos calientes y precisión glacial.','Ni el hielo de Siberia me mueve de la línea.'], pierde:['Se enfrió el té y también el motor.','Demasiado cálculo para un bache tan improvisado.']},
  {gana:['¡Ese bigote cortó el viento como alerón de Fórmula!','Arranque a manivela, llegada supersónica.'], pierde:['Se trabó la manivela en tercera.','Fue un sabotaje electromagnético del pavimento.']},
  {gana:['El mejor derrape de la historia, todos lo dicen, tremendo.','Viento en contra y el jopo ni se movió.'], pierde:['Esa curva estaba totalmente arreglada, increíble.','El patito copiloto cantó mal la nota.']},
  {gana:['Caparazón aerodinámico y cambio de ritmo letal.','Cuando puse quinta ya me veían en foto.'], pierde:['Me metí al caparazón medio segundo tarde.','Mucho equipaje para saltar ese surco.']},
  {gana:['¡Tres coronas en la vitrina y bicicleta en la meta!','El fútbol arte también derrapa en 3D.'], pierde:['Hasta los reyes pisan una cancha embarrada.','Quise entrar tocando y pedía despeje.']},
  {gana:['¡Con la zurda mágica por el huequito imposible!','Barrilete cósmico sobre cuatro ruedas, papá.'], pierde:['Me cortaron las piernas… digo, las cubiertas.','La pelota no se mancha, pero el cárter sí.']},
  {gana:['¡Carretilla, elástica y turbo naranja para la tribuna!','Alegría, ousadia y primer puesto.'], pierde:['Rodé tres vueltas más que el kart tras el toque.','Era falta clarísima al borde del área.']},
  {gana:['¡Mirá que te comí el carril y bailé en la bandera a cuadros!','Atajada al bache y trofeo bajo el brazo.'], pierde:['Me patearon el bache al ángulo imposible.','Ese pozo estaba adelantado sin VAR.']},
  {gana:['¡Me pidieron ritmo conservador y rompí el cronómetro!','Vuelta rápida, podio y mate tibio para boxes.'], pierde:['Frené un milímetro tarde por saludar a la tribuna.','Se voló el alerón de pura velocidad.']},
  {gana:['¡La Bacheta no llora, la Bacheta junta fichas en oro!','Mañana será más rápido todavía.'], pierde:['Tanto brillo encandiló al copiloto.','Me distraje cantando el estribillo en la curva.']},
  {gana:['¡Compa, qué le parece ese derrape tumbado en quinta!','Sonó la trompeta y dejamos a todos atrás.'], pierde:['Se desafinó la tuba justo en el salto.','Ese bache no estaba en la partitura.']},
  {gana:['¡Modo androide completado: cien por ciento eficiencia nórdica!','Tres curvas, tres turbos, un récord.'], pierde:['Error de cálculo: no esperaba un raudal en esta latitud.','Faltó actualizar el firmware de las cubiertas.']},
  {gana:['¡Mmm… poroto! ¡Ganamos manejando desde el sillón del techo!','El osito copiloto jamás falla una curva.'], pierde:['Se me soltó el palo de escoba del acelerador.','Estacioné adentro del pozo sin querer.']},
  {gana:['¡Clipéalo, chat! ¡Victoria épica así de fácil!','Cien mil en vivo y ni un rasguño en el setup.'], pierde:['¡F en el chat por ese motoqueiro!','Me agarró lag justo frente a la barrera.']},
  {gana:['¡Nde bárbaro, nena! ¡Llegamos primero y ya somos tendencia!','Chisme caliente y podio asegurado.'], pierde:['¡Qué escándalo ese bache sin cartel!','Se me volaron los anteojos dorados en el salto.']},
  {gana:['¡Bbb...ueno, alegría total! ¡Chipa caliente y copa albirroja!','Garra guaraní en cada adelantamiento.'], pierde:['Paré a comprar chipa y me pasó la grúa.','Ese raudal me agarró sin salvavidas.']},
  {gana:['¡Corte y queda! ¡Sin dobles de riesgo y a velocidad Mach 2!','Misión cumplida antes de que suene la claqueta.'], pierde:['El director pidió repetir la toma desde boxes.','Salté del avión bien, pero aterricé en el bache.']},
  {gana:['¡Atendé lo que te digo, mi amor! ¡Primero en pista y tapa de revista!','El showman facturó fichas y dejó a todos hablando.'], pierde:['¡Qué papelón ese pozo sin iluminación!','Me distraje tirando una exclusiva en plena curva.']},
  {gana:['¡Nota alta en la meta y disco de oro sobre ruedas!','Con este retorno perfecto nadie nos alcanza.'], pierde:['Se acopló el micrófono justo antes del salto.','Faltó ensayo de sonido en esa chicana.']},
  {gana:['¡Mor, qué chimba de victoria! ¡Gafas verdes en lo más alto!','Puro flow neón de principio a fin.'], pierde:['Uy mor, ese bache estaba muy nea.','Se empañaron las gafas blancas con la bruma.']},
  {gana:['¡Chat, coronamos en directo sin cortar la transmisión!','Récord de viewers y trofeo para el setup.'], pierde:['¡Ban al motoqueiro que se cruzó en el carril!','Se cayó el bitrate en la última horquilla.']},
  {gana:['¡Con el sombrero bien puesto y serenata de campeón!','Sonó el mariachi turbo y abrieron paso.'], pierde:['El viento norteño me voló el sombrero en el puente.','Se rompió una cuerda en pleno derrape.']},
  {gana:['¡Enganche de zurda, máscara de la Joya y directo al podio!','Donde pongo el ojo, pongo el mini-turbo.'], pierde:['Pegó en el travesaño del peaje y salió.','Me hicieron falta táctica entrando a boxes.']},
  {gana:['¡MAIAMEEE! ¡Basta chicos, el Comandante maneja como un rey!','Chocolates dorados para toda la tribuna.'], pierde:['¡Sacá ese bache de ahí, carajo! ¡Cortaste toda la pista!','El Rolls pidió spa antes de cruzar la aduana.']},
  {gana:['¡El hincha está feliz! Ganamos cuidando la pelota y el motor.','Un matecito tibio y paseo por el carril libre.'], pierde:['La cancha estaba pesada por el raudal.','Faltó pausa en la mitad del tramo.']},
  {gana:['¡Baja latencia, cero parpadeos y victoria en el metaverso!','El algoritmo calculó el derrape al milímetro.'], pierde:['Cayó el servidor central en mitad de la curva.','Mi avatar chocó contra un bache analógico.']}
];

function dichoDe(piloto, gano) {
  const ficha = DICHOS[piloto] || DICHOS[0];
  const lista = ficha[gano ? 'gana' : 'pierde'];
  return lista[Math.floor(Math.random() * lista.length)];
}
