# El edificio del ring, el restaurante y el reto de posturas

Berón, 2026-12-17: Doménica gana dinero peleando; despierta en el ring del sueño del Sol; su primera misión humana es
ganar el asalto 2 poniendo su cuerpo en las posturas de una silueta. El edificio tiene dos compartimentos (el ring y el
restaurante), unidos por una puerta.

## Dónde está

- Desde 2026-12-18 es el sótano de la Casa Santuario (casa-santuario.md): `crearEdificio({ casa })` dibuja solo la
  arena en la escena de la casa; su puerta del este es el ascensor; el restaurante es la planta 1 de la torre.

- Escenario del mapa del mundo `ring` (nivel 8, por la historia), en `src/edificio-combate.ts`, cargado por
  `src/escena-suelta.ts` como los demás escenarios sueltos. Punto provisional en Manaos (la ciudad: **por decidir, Berón**).
- **Compartimentos** (Berón: «pasas de un compartimento a otro y así cada escena es detallada y eficiente»): solo el
  compartimento en el que está ella está en la escena; la puerta se abre (la hoja gira) y cambia de compartimento.
  Patrón para los demás escenarios: **pendiente** (docs/pendientes.md Q6).
- Dibujo: `src/adapters/three/edificio-combate-art.ts`. Paseo común de los escenarios propios: `src/escena-propia.ts`.

## La arena (la foto de Berón)

El octágono de la UFC a tamaño real (Wikipedia, «Mixed martial arts cage»): 9,1 m de ancho, valla de 1,8 m de malla
metálica forrada de vinilo negro, acolchado arriba y en los postes, plataforma de 1,2 m, dos puertas opuestas (aquí la de
la escalera abierta). Lona con su logotipo (nuestro: «SANTUARIO FIGHT»), escalera de 4 peldaños, mesa de los jueces con
portátiles y agua, camilla naranja, vallas metálicas, gradas llenas (público instanciado), armadura de focos y dos
pantallas gigantes. Asaltos de 5 min con 1 de descanso, 3 asaltos (Reglas Unificadas de MMA, ABC).

## La escuela de combate

**MMA** (artes marciales mixtas): es el deporte de la jaula y del dinero, y mezcla lo que ella usa: la guardia, el
chequeo y el rodillazo del muay thai, el jab, el directo y el agacharse del boxeo, y la salida del mata leão del
jiu-jitsu brasileño. El **krav maga** es defensa personal para la calle (sin asaltos ni árbitro, con golpes prohibidos en
competición): no se pelea por dinero en una jaula. Datos: `modules/combate/data/posturas.ts`.

## El despertar (historia)

Tras la cinemática del lago estelar (`santuario-sol.ts`), la página recarga en el ring con la historia
(`boot.ts` `goFromSun`, `LLEGADA_TIERRA.siguiente = "ring"`). Tiempos en `data/ring.ts` `DESPERTAR`: el sueño (velo
de plasma), abre los ojos en un mata leão con ganchos, las dos manos al antebrazo, barbilla al codo, los hombros
resbalan a la lona del lado del brazo, gira y sale por arriba, se levanta y devuelve jab-directo-jab, campana.

**Realidad y licencia**: un estrangulamiento sanguíneo duerme en ~10 s y se despierta en segundos; si el árbitro lo ve,
para la pelea. Aquí (licencia) se «apaga» solo un instante que el árbitro no ve: el sueño es ese instante.

## El reto de posturas (fase 1)

- Dominio: `modules/combate/domain/postura.ts`: los ángulos del cuerpo de cubos (los de `figure.ts`, con la apertura de
  la cadera), cinemática directa de 6 puntos (manos, pies, cabeza, cadera), **mover un punto por un eje con los huesos
  detrás siguiéndolo** (IK numérica por mínimos cuadrados amortiguados, con rangos articulares reales), y el encaje con
  la silueta (cada punto a menos de 12 cm). Una prueba juega cada silueta con las flechas desde la guardia.
- Asalto: `domain/ronda.ts` (encaja → siguiente; no encaja → el rival puntúa y se repite) y `data/ring.ts` `ASALTO_2`
  (7 intercambios: escudo contra jab, chequeo contra patada baja, agacharse contra gancho, jab, directo, rodillazo en el
  clinch, teep). Al final, tarjeta 10-9 (o 10-8); ganado, la esquina de Valeska tira la toalla (abandono, TKO).
- Pantalla: `ui/postura-view.ts`: arriba lo que hace el rival y la técnica con su explicación; abajo los 6 puntos (o tocar
  la luz en su cuerpo), las flechas de los ejes que tiene ese punto (mantener pulsado), el encaje y «Listo». La silueta
  es una copia translúcida que se ve a través del cuerpo; las luces: naranja la elegida, roja la que falta, verde la que
  encaja. Cámara detrás de su hombro derecho (su izquierda es la izquierda de la pantalla).
- **Fase 2 (pendiente, Berón)**: en tiempo real, el rival ataca mientras ella se coloca (`Intercambio.limiteS`).

Después: el árbitro le levanta el brazo, sale por la puerta de la jaula, baja la escalera y saluda a Kushal.

Sin historia (desde el mapa): la jaula tiene su punto luminoso y el botón naranja abre el asalto 2 cuando ella está en
la plataforma; se puede repetir.

## El restaurante (la foto de Berón)

La barra-cocina en el centro: mostrador redondeado de mármol con canto de latón sobre frente de roble estriado,
taburetes de terciopelo azul, estante colgante de latón y vidrio con copas y licoreras y luces de tubo, bajo una isla de
techo oscura con su luz perimetral. Dentro (nuestro, equipo real): línea de inducción y plancha bajo la campana de
extracción, horno mixto, salamandra, cajones refrigerados, fregadero y el pase con lámparas de calor; dos cocineros. Se
entra a la cocina por el hueco del extremo este. Comedor: mesas redondas con mantel, platos y copas, sillones de
terciopelo terracota y verde, lámparas colgantes, ventanales de arco de acero negro, estanterías de madera con porcelana
azul y blanca, suelo de espiga con banda de mármol y filetes de latón, olivos.

Pendiente: sus recetas y retos de cocina (`skill recipe-simulation`), el personal con su jornada.

## Gradas, público y la puerta (Berón 2026-12-17)

Las gradas suben hacia fuera (`GRADAS` en `adapters/three/edificio-combate-art.ts`: 10 filas desde 10 m, 0,45 m cada
una) y se pueden pisar (`alturaGradas`). Al este, un pasillo de 1,4 m lleva del octágono a la puerta del restaurante,
con marco dorado iluminado y el rótulo «RESTAURANTE». El público de las dos primeras filas son los humanos del santuario
(STAFF salvo Kushal, sentados). Volar y la luz funcionan dentro (techo de cada compartimento).
