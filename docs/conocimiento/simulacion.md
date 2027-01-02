# Simulación y relojes

### Un proceso que produce «por día» recibe las horas de la estación, nunca `dt × warp`

- **Síntoma:** en un viaje de la nodriza llegaban cientos de paquetes de un asteroide de nivel 3 y la
  confianza subía al tope (H1).
- **Medido:** 2026-11-13, CV-03 en rojo sobre `995c2bc`: 449 paquetes en 30 s reales a ×600.
- **Cómo se evita:** el bucle tiene tres relojes (misión, vida a bordo, estación) y los calcula
  `frameClocks`. Lo que se mueve en el espacio usa el de misión; lo que produce, se gasta o envejece usa
  el de la estación o el de la vida a bordo. Un `update` que necesita los dos los recibe por separado
  (`AsteroidServices.update(dtS, stationHours)`).
- **Dónde:** `src/modules/navigation/domain/travel-time.ts`, [entrelazamiento.md](../qa/entrelazamiento.md), B-01.

### Los `update` con tope por llamada pierden tiempo con cámara rápida y pocos fps

- **Síntoma:** la ira se apaga más despacio de lo que dice su vida media durante un salto largo en un
  equipo lento (H2).
- **Medido:** 2026-11-13, CV-07: `AsteroidWrath.update` suma como mucho 60 s por llamada,
  `AsteroidServices.update` 120 s, y `main` limita el fotograma a 0,1 s. Un salto de 30 km va a ×629:
  62,9 s por fotograma a 10 fps o menos.
- **Cómo se evita:** al subir una cámara rápida, revisar los topes de la tabla de entrelazamiento.md;
  un tope por llamada debería ser en pasos, no en segundos, o repartir la llamada.
- **Dónde:** `wrath.ts`, `asteroid-services.ts`, `main.ts`; B-02.

### Acoplada, la física da todos los pasos de golpe; los tramos con física no pasan de ×60

- **Síntoma:** ninguno: es por qué ×600 de la nodriza no cuesta nada y el módulo y la sonda no pasan de ×60.
- **Medido (código):** `flight-computer.test.ts` («docked, a long time-lapse passes in one go»);
  `TRAVEL_TIME.maxPhysicsLapse = 60`.
- **Cómo se evita:** un vehículo nuevo que vuele con física en un viaje comprimido respeta ese tope.
- **Dónde:** `flight-computer.ts`, `travel-time.ts`.

### La simulación es determinista: semillas fijas

- **Síntoma:** ninguno; sirve para que los CV sean reproducibles.
- **Medido (código):** `AsteroidWrath` usa un LCG con semilla 7; `main` crea el huerto con
  `seededRandom(2026)` y la nano_net con `seededRandom(4242)`; `duel.test.ts` comprueba «same seed, same
  sequence of ideas».
- **Cómo se evita:** un proceso nuevo con azar recibe su generador inyectado; nunca `Math.random` en el dominio.
- **Dónde:** `wrath.ts`, `src/content/random.ts`.

### El almacén borra lo que baja de 1e-9 y lanza si se toma de más

- **Síntoma:** un `amount()` de 0 tras un `take` exacto; un `take` mal calculado revienta el fotograma.
- **Medido (código):** `MaterialStock.take` borra la entrada si queda ≤ 1e-9 y lanza si `!has(a)`;
  `BioLab.tick` toma escalado a lo que hay para no lanzar nunca (CV-10).
- **Cómo se evita:** un proceso que toma por tick escala a lo disponible; uno que toma al poner en cola
  comprueba antes (`canRefine`, `has`).
- **Dónde:** `materials.ts`, `bioreactor.ts`; CV-10.

### Seguir a otro por su camino: la distancia, «pasado el último choque» y suavizada

- **Síntoma:** el cangrejo aprendiz, detrás del kraken por la línea de su ronda, saltaba 1 km en 3 s y en las curvas se
  metía en su manto.
- **Medido:** 2026-12-15 (T133), `kraken.test.ts` y `guardias.test.ts`: donde la ronda se curva, el cuerpo rígido del
  kraken (manto y cabeza rectos) se sale de la línea; la menor distancia libre detrás es a veces un hueco justo tras el
  manto (10 m) y a veces 1,5 km más allá, y al pasar de una a otra (o interpolar entre ellas) cruza el cuerpo.
- **Cómo se evita:** tomar la distancia **pasado el último sitio que choca** (buscando desde lejos hacia atrás), el máximo
  con los vecinos del muestreo, y limitar cuánto cambia por metro (0,5: su velocidad entre ½ y 1,5 veces la del que sigue);
  medirla a lo largo del camino (no por tiempo) y muestrear el camino desde un ciclo antes si no se cierra.
- **Dónde:** `aerial-sanctuary/domain/kraken.ts` `estelaKraken`, `fauna/domain/guardia.ts` `enEstela`.

### Lo que se mueve lejos se actualiza cada 2–4 fotogramas, y el paso siguiente lleva el tiempo saltado

- **Síntoma:** la CPU del fotograma se va en mover criaturas que apenas se ven (los maestros: 3–12 ms por fotograma en
  la nave, T32).
- **Medido:** 2026-12-09 (T26, SwiftShader, iPhone 13 sin freno): con `cadaCuantosFotogramas` (el más cercano a menos de
  60 m, cada fotograma; a menos de 250 m, cada 2; si no, cada 4), `biome.update` de 4,8 a 2,3 ms en la isla y de 3,9 a
  0,9 ms en el lago, sin cambiar lo que se ve.
- **Cómo se evita:** lo que no se actualiza se queda donde estaba y el paso siguiente recibe el `dt` acumulado, así no
  pierde tiempo de juego; un salto de reloj (dormir) lo coloca donde lo pone su jornada (`saltar`). Una fauna o un
  grupo nuevo con muchas criaturas hace lo mismo.
- **Dónde:** `src/modules/aerial-sanctuary/application/maestros.ts` (`cadaCuantosFotogramas`), `maestros.test.ts`,
  [maestros-s3.md](../design/maestros-s3.md).

### El `dt` de un fotograma vale entero para cada entidad: no se reparte entre ellas

- **Síntoma:** los maestros del 3 se movían a saltos y más despacio cuantos más había.
- **Medido:** 2026-12-10 (T53): `Maestros.paso` consumía un único `dt` compartido entre todos; arreglado dando a cada
  uno el mismo `dt` del fotograma.
- **Cómo se evita:** cada entidad recibe el `dt` completo y nadie lo consume ni lo descuenta para las demás.
- **Dónde:** `aerial-sanctuary/application/maestros.ts`; relevo de T53 en [relevos-archivo.md](../relevos-archivo.md).
### Seguir a un cuerpo enroscado: «lo último de su cuerpo» solo a lo largo de su línea

- **Síntoma:** en el 1 los cerdos gigantes, en la estela de la anaconda, iban ~800 m detrás de su cola.
- **Medido:** 2026-12-15 (K2), en vivo y en `guardia.test.ts`: la anaconda nada enroscada y algunas de sus bolas quedan
  lejos de su línea (a un lado); proyectadas sobre la línea contaban como «lo último de su cuerpo» y empujaban la estela
  hacia atrás.
- **Cómo se evita:** al buscar lo último del cuerpo, contar solo las bolas que están junto a la línea a lo ancho (a menos
  de su radio, el del que sigue y el margen); las demás no estorban en la estela. Para varios en fila, sumar la distancia
  (`atras`) antes de buscar el hueco libre, no después.
- **Dónde:** `fauna/domain/guardia.ts` `enEstela`.
### Un camino por un piso rodea también los escalones: andando, se suben solos

- **Síntoma:** al crecer el tronco de la cima (K3) los castillos se movieron 2 m y un tramo del santuario 3 (del rellano
  de la cima a una litera) acababa arriba, en una cubierta del castillo verde: `layout.test.ts` («el «Ir» nunca atraviesa
  una pared»).
- **Medido:** 2026-12-15 (K3): `floorWay` solo esquivaba sólidos entre 0,3 y 1,6 m; los peldaños de una escalera son
  suelos (no sólidos), así que la ruta pasaba por ellos y el paso (`step`) los subía uno a uno.
- **Cómo se evita:** en el nivel de un piso, los suelos entre 0,3 y 1,6 m por encima también son obstáculos de la ruta.
- **Dónde:** `aerial-sanctuary/data/montana.ts` `level`.
