# El Comandante Solar, el sol del santuario del hielo

> **Berón, 2026-12-27**: «el comandante-sol […] el que sirva al santuario de hielo en lugar del de agua […] el mini sería
> el que parece krill y puede volar […] podría orbitar el edificio otorgando energía solar […] tomamos a la medusa con
> flores en la cima y fresas como base y le agregamos elementos del segundo tipo […] es como el sol principal del
> santuario que genera a los mini como extensiones […] tiene su propio lugar […] sus tentáculos se sumergen en el mar y
> se conectan a la burbuja en que se formarán los insignia de hielo […] en el mundo abierto y en el rts».

Láminas de Berón: `Comandante-Solar-Polar_v01` (flores y fresas) y `_v02` (campana lisa, reactor negro). Escenario:
[polo.md](polo.md). Su contrapartida: [comandante-colosal.md](comandante-colosal.md). Todo lo suyo es ficción, y sus
medidas, nuestras.

## El colosal

- De la v01: las flores de luz con su aurora, seis, separadas: una en la cima y cinco alrededor sobre la
  campana; y las fresas.
- De la v02: la campana de arcoíris y el reactor, una esfera negra de la que solo asoma la parte baja. Es negro del todo, sin red ni
  chispas (Berón, 2026-12-27).
- De Berón: los tentáculos en vertical recta, y las fresas **a lo largo** de ellos, encendidas y pequeñas (de 2,5 a 3,6 m
  de ancho: la tercera parte que al principio, Berón). Primero pidió
  también flores en los tentáculos; vale lo último que dijo («que solo tenga las flores en la cima»).
- 141 m de alto y 128 de ancho. Medidas y sitio en `polo/domain/comandante-solar.ts`; formas, en
  `adapters/three/solar-formas.ts`; luz, en `solar-luz.ts`; montaje, en `comandante-solar.ts`. Todo por código: nada que descargar.
- **Su lugar**: el agua abierta del centro del estrecho (`SOLAR`), en un claro sin hielo de 75 m (`CLARO_SOLAR`), lejos de
  los edificios y de las rutas de alfombra.

## Las burbujas de las insignias

- Una mayor y cinco menores bajo el mar, cada una al final de un tentáculo, con las seis insignias del Polo. Las etapas y
  el reloj son los del lago de la Sabana (`sabana/domain/gestacion-lago.ts`, con su `Cuna`: aquí, `CUNA_POLO`).
- Se bucea hasta ellas: X baja y A sube. En el Mapa: «El Comandante Solar» y «Bajo el Comandante Solar».

## Los mini

- Krill de luz de 6 m, tres por edificio-árbol: salen del colosal, dan tres vueltas al edificio y vuelven por más
  (`minisEn`, `RONDA_MINI`). `adapters/three/krill-solar.ts` los dibuja, con uno ligero a más de 70 m.

## En la guerra

- El santuario del Polo lleva el suyo (`SantuarioGuerra.comandante`): nombre, icono, textos y la simbiosis del héroe
  (`edificioDe`, `actividadDe`). Coste, conocimiento, defensa y lo que nace de él son los del Comandante del Agua.
- **Lo que da** (`rinde`; números nuestros): 20 de agua (BIO-001 da 60), 4 de energía por edificio, hasta 10, y 30 de
  alimento de las fresas de sus raíces («la producción basta para todos», estudio de Berón del 2026-12-30). Vale lo mismo que
  los 60 de agua, a lo que cuesta sacar cada cosa de su edificio, y da menos alimento que un centro de cultivo. La energía y el
  alimento no dependen del agua, crecen al ampliar el colosal y con sus investigaciones, y cesan si él cae. Los colosales de
  los demás santuarios no cambian.
- **El colosal** es `polo-rts-comandante` (`tools/blender/rts_polo_solar.py`), del estudio ortogonal v02 de la carpeta
  `earth/ice` (2026-12-30): lirios y capullos encendidos, campana de aurora con volantes, núcleo negro a medio velar, bosque de
  tentáculos que cuelgan de la campana, de los que nace cada hoja negra con su tallo (Berón, 2026-12-30; ninguna sale de las
  raíces), y raíces por la nieve con racimos de fresas. Está sobre la nieve; a su pie sigue el agua que
  derrite, con las burbujas de las insignias. El Comandante Solar del Polo de mundo abierto no cambia; el del
  Terreno Polar es este mismo estudio a todo detalle, en su témpano ([terreno-polar.md](terreno-polar.md)).
- **Cada edificio tiene su propio mini**, de una forma que lo distingue (base común del 2026-12-30; formas del plano conceptual
  del terreno): ballena en el maestro, krill en ciencias, diatomeas en cultivo, orca en entrenamiento, oso en residencias y petrel
  en convivencia (`MINI_PROPIO`, `solar-guerra.ts`; dibujo en `solar-minis.ts`). El mini es lo que le da su energía: el edificio que no
  la recibe no lo lleva. A los que no tienen lámina (taller, huerto solar, gestión hídrica, hospital) los ronda un krill.
- Los puntos clave que caen en tierra de un bando del Polo son suyos (`comandanteClave`, `Partida.santuarioClave`): allí no se
  dibuja el colosal, sino sus krill arcoíris volando en círculos sobre el área de construcción (`MinisGuerra.corro`;
  macrocosmos.md §7.1). Traen 15 de agua y 25 de energía por minuto (`clave`), en vez de los 30 de agua de un punto de BIO-001.

## Pruebas

- `comandante-solar.test.ts` (sitio, tentáculos, fresas, burbujas, rondas), `santuarios-guerra.test.ts`, `feto-fundido.test.ts`.
- Para mirarlo como en las láminas: `node tools/solar/vistas.mjs <carpeta> [nombre …]`.
