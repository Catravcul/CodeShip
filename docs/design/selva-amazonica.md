# La selva amazónica del santuario 1 (Mamirauá)

Berón, 2026-12-17: «a sanctuary1 se le debe agregar la selva amazónica y la anaconda se mudaría allí… recrear un lugar
real… muchísima vegetación y ríos y humedad y sol».

## El lugar elegido

**Reserva de Desarrollo Sostenible Mamirauá** (Amazonas, Brasil; 2°16′ S, 65°41′ O): la várzea (bosque que se inunda)
mejor estudiada del Amazonas, con el Instituto Mamirauá investigando allí desde 1990 y sitio Ramsar 623. Tiene todo lo
pedido: el Solimões y el Japurá, lagos, bosque, sol y aire húmedo, y su rasgo único: **el agua sube 10–12 m cada año**
(ficha Ramsar), lo que marca cada tronco. Fuentes en `modules/selva/data/mamiraua.ts`.

Otras candidatas: la Reserva Ducke (Manaos), con la flora mejor catalogada (pero tierra firme, sin grandes ríos ni lagos
con victorias regias), y Tambopata/Manu en Perú. Mamirauá gana por agua, anaconda y lagos.

## Qué hay (`src/selva.ts`, dominio `modules/selva/domain/varzea.ts`)

400 × 400 m (la disposición de cada parte es nuestra; las formas, de las fuentes):

- El **paraná** de aguas blancas (café con leche por el sedimento andino) en meandro, con praderas flotantes de capim.
- El **lago de várzea**, oscuro y quieto, con **victorias regias** (hoja con borde rojizo vuelto hacia arriba, flores
  blancas y rosas).
- El **dique natural** (restinga alta) junto al canal, más alto y seco, y el **chavascal** bajo hacia el lago.
- El bosque por capas: **sumaúmas** emergentes (~50 m, con contrafuertes), el dosel de la várzea alta (~28 m),
  **embaúbas** (Cecropia) pioneras en las orillas, **açaí** en matas de varios tallos y **murumuru**, árboles jóvenes del
  estrato medio, sotobosque con heliconias, lianas.
- **La marca de la crecida** en cada tronco (la banda de barro hasta el agua alta del año).
- Neblina (niebla exponencial verdosa) y sol tropical.
- **La anaconda**: nada despacio por el lago con el lomo y los ojos fuera.

## La anaconda (decisión pendiente, Berón)

La anaconda protectora del glaciar mide 3,5 km y 160 m de grosor (su escala de guardiana): no cabe en un bosque de 30 m.
Aquí nada una anaconda verde de 9,2 m (4,6 m real × 2, la regla de fauna exterior). En el glaciar sigue la guardiana,
porque el nacimiento del lechón (emblema) depende de ella. Por decidir: si la guardiana entera se muda (podría nadar el
Solimões real, de 1–3 km de ancho) y si el lechón y su esfera de agua se mudan con ella (docs/pendientes.md Q4).

## Secciones (Berón 2026-12-17: «la dividiremos en compartimentos»)

La selva pesaba demasiado entera. `modules/selva/domain/secciones.ts` la parte en seis puntos de interés: la restinga
con la casa flotante, el paraná de aguas blancas, el lago, el chavascal, la sumaúma gigante y la praia de las charapas.
Cada sección es la celda de Voronoi de su punto (más 40 m de margen); al salir de ella por más de 12 m se abre la
siguiente (`seccionAhora`) y la anterior se descarga (`src/selva.ts` `abrir`). Cada una trae su fauna.

## Fauna (`src/selva-fauna.ts`)

Boto, manatí amazónico, caimán negro, jaguar, uacarí blanco, capibara, charapa, hoatzín y pirarucú, a ×2, con su
morfología, sus conductas (`conductas-selva.ts`) y sus tratos con ella (`modules/selva/data/tratos-selva.ts`): los del
río salen a respirar, los arbóreos en las copas. Guarda: `src/fauna-escenarios.test.ts`.

La ventana «Fauna» (botón 🐾, 2027-01-01) enseña los animales de las seis secciones: los de la abierta, donde están
ahora; los de las demás, donde estarán al llegar (`FaunaSelva.plan`, siempre los mismos sitios). «Ir» y «Seguir» abren su
sección, y la especie visitada no huye ni ataca hasta que te mueves. Los hogares, en `modules/selva/data/hogares.ts`;
también en el Mapa («Fauna»).

## La guardiana vuela

Los guardianes tienen el grimorio de la magnate: la anaconda guardiana (3,6 km, `adapters/three/anaconda-voladora.ts`)
vuela en círculo sobre la várzea a 1,1 km. En el glaciar el guardián es ahora el Wendigo (santuario1.md).

## La barrera: el bosque que da vueltas (Berón 2026-12-17 11:25)

La selva es una esfera sin pared (`protecciones.ts` `LIMITE_SELVA`, `domain/bosque-en-circulos.ts`): pasados 200 m del
centro la niebla se espesa y su rumbo se tuerce sin notarlo (hasta 0,7 rad/s a 250 m): camina en círculo y vuelve. Quien
corre o vuela recto «sale» a la misma selva por donde entró, mirando al centro: «¿No he pasado ya por aquí?». Real: sin sol
ni referencias la gente va en círculos (Souman et al. 2009, Current Biology 19: 1538). El bosque dibujado llega a 270 m.

## La guardiana en el Solimões

El Solimões, ensanchado a 1,4 km al este de la várzea (`SOLIMOES` en mamiraua.ts), para que quepa la guardiana (160 m de
grosor). Su ronda (`domain/guardiana.ts`): un óvalo cuya mitad este nada en el río con el lomo fuera y cuya mitad oeste
vuela sobre la várzea a 420 m, por encima de la barrera (los guardianes, con el grimorio de la magnate, no se pierden).
Desde el aire se ven el dosel hasta el horizonte y el río. En el Mapa, «La anaconda guardiana» la lleva volando al lago,
mirándola. La fauna aparece a la vista de ella al entrar en cada sección (hoatzines a 2–5 m sobre el agua, capibaras en
la orilla).

## Su gente

Todos los humanos que tenemos (reglas.md §6.6), con `src/gente-escena.ts`: en la restinga, la sumaúma, la playa de la charapa y la orilla del lago. Cada uno cambia de sitio con la jornada (andando dentro de un
corro, en alfombra de uno a otro), sale en el Mapa («Personajes») y siempre hay varios a la vista donde se llega. Los sitios: `modules/selva/application/gente.ts`.
