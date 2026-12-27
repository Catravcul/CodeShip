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
- **Lo que da** (`rinde`; números nuestros): 30 de agua, la mitad que BIO-001, y 5 de energía por cada edificio que rondan
  sus mini, hasta 10. Vale lo mismo que los 60 de agua, a lo que cuesta sacar cada cosa de su edificio. La energía no
  depende del agua, crece al ampliar el colosal y con las investigaciones de energía, y cesa si él cae.
- `adapters/three/solar-guerra.ts`: el mismo colosal en una malla ligera. También son suyos los puntos clave que
  caen en tierra de un bando del Polo (`comandanteClave`, `Partida.santuarioClave`): allí no se dibuja el colosal, sino sus krill arcoíris volando
  en círculos sobre el área de construcción (`MinisGuerra.corro`; macrocosmos.md §7.1). Esos puntos traen 15 de agua y
  25 de energía por minuto (`clave`), en vez de los 30 de agua de un punto de BIO-001: el mismo reparto que el colosal.
- Con el Comandante Solar en pie, un mini da vueltas a cada edificio al que da energía.
- El edificio maestro, las residencias y los centros de ciencias, cultivo y convivencia llevan además su propio mini sobre la corona, con su aurora, como en sus láminas
  (`MINI_PROPIO`). Es solo aspecto: la energía sigue siendo la del colosal (`rinde`).

## Pruebas

- `comandante-solar.test.ts` (sitio, tentáculos, fresas, burbujas, rondas), `santuarios-guerra.test.ts`, `feto-fundido.test.ts`.
- Para mirarlo como en las láminas: `node tools/solar/vistas.mjs <carpeta> [nombre …]`.
