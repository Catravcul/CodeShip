# Macrocosmos: la guerra amistosa de estrategia

> Berón, 2026-12-17 21:03: «este juego tendrá el microcosmos, el mesocosmos y el macrocosmos, y en el macrocosmos será
> como warcraft, se vuelve un juego en que se debe construir un ejército y derrumbar al contrincante… esas guerras se
> realizarían en modo juego de modo que con hechizos dejan al contrincante sin energía de forma amigable y les destruyen
> las edificaciones, por eso después de cada guerra se podrían tener que reconstruir todas las edificaciones… los
> animales de la fauna adoptarían formas humanas y harían de guerreros nivel 1, los maestros serían guerreros de nivel 2,
> los emblemas serían nivel 3, los guardianes y barreras nivel 4 y los héroes nivel 5, los héroes no son gigantes y
> resaltan por su compleja apariencia».

> **Canon (2026-12-25).** El maestro de la Sabana V4.8 (§07, §09) y el del Universo V1.1 (§04) describen el RTS de otra
> manera en recursos, unidades, combate y edificios: ver [../canon/contradicciones.md](../canon/contradicciones.md) C1–C5
> (todas decididas; ver [../canon/decisiones.md](../canon/decisiones.md)).
> Lo de abajo sigue construido así hasta que Berón decida.
> **Decidido 2026-12-25** ([../canon/decisiones.md](../canon/decisiones.md)): el combate cuerpo a cuerpo también es hechicería
> (el hechicero modifica sus órganos, células y átomos); cada unidad mezcla la inclinación de **cuerpo** y la de
> **invocación** (campos, teletransporte, proyectiles). Aprobado 23:19: cada unidad = nivel × profesión × inclinación (§4).

Los tres planos (canon de Cold Sanctuary, [world-topology-and-planes.md](../cold-sanctuary/sistemas/world-topology-and-planes.md) §1 y §4):
**microcosmos** (las simulaciones por dentro: la Academia, [microcosmos.md](microcosmos.md)), **mesocosmos** (el santuario
a pie, lo que ya se juega) y **macrocosmos** (desde arriba, como dueño: construir, recolectar, reclutar y guerrear entre
santuarios). Este documento es el diseño del macrocosmos en CodeShip; los datos y las reglas puras ya están en código
(`src/modules/macrocosmos/`, con pruebas), y la vista desde arriba se juega en Guerras (§7).

## 1. Lo que se investigó del género (Warcraft III)

Se toma solo la **forma del juego** (mecánicas generales del género RTS). No se copian nombres, razas, unidades, arte ni
números: todo lo de abajo es nuestro.

| Mecánica de Warcraft III | Cómo funciona allí | Fuente |
|---|---|---|
| Recursos | Oro (minas) y madera (árboles), recogidos por trabajadores; con ellos se construye y se recluta | [StrategyWiki: Gameplay](https://StrategyWiki.org/wiki/Warcraft_III:_Reign_of_Chaos/Gameplay), [Battle.net: recursos](https://classic.battle.net/war3/basics/resources.shtml) |
| Comida y manutención | Cada unidad ocupa comida (tope 100, la dan granjas o similares); con 0–50 se cobra el 100 % del oro, con 51–80 el 70 % y con 81–100 el 40 %: un ejército grande frena la economía | [Battle.net: Upkeep](https://classic.battle.net/war3/basics/upkeep.shtml) |
| Edificio principal por grados | El ayuntamiento sube de grado (3 grados) y cada grado desbloquea edificios, unidades y mejoras; las criaturas más fuertes (dragones, grifos, gigantes de roca) piden el último grado y sus investigaciones | [warcraft.wiki.gg: evolution guide](https://warcraft.wiki.gg:443/wiki/Warcraft_III_evolution_guide), [Liquipedia](https://liquipedia.net/warcraft/Definitions) |
| Edificios de producción | Cada tipo de unidad sale de su edificio, con su precio y su comida | ídem |
| Héroes | Como mucho 3; el primero solo cuesta comida, los siguientes también oro y madera; suben de nivel (hasta 10) con experiencia, llevan 6 objetos y se reviven en su altar | [warcraft.wiki.gg: Hero](https://warcraft.wiki.gg:443/wiki/Hero_unit), [Battle.net: héroes](https://classic.hiveworkshop.com/war3/basics/heroes.shtml) |
| Criaturas neutrales | Monstruos por el mapa que dan experiencia y objetos | [Liquipedia](https://liquipedia.net/warcraft/Definitions) |

## 2. Nuestra versión: la guerra es un juego

- **Nadie se hace daño.** Los hechizos son **soplos amistosos** que gastan la **energía** del rival (como el duelo
  amistoso, [duelo-amistoso.md](duelo-amistoso.md)): a cero, se tumba riendo y **se rinde**; vuelve a su edificio a
  **descansar** (`reposoS` de su nivel; la mitad si el bando tiene hospital) y luego vuelve a la partida.
- **Los edificios sí caen**: los hechizos fuertes gastan su **solidez**; a cero, el edificio emana luz y un agujero negro
  lo absorbe (canon §4 de Cold Sanctuary). Repararlo a tiempo lo salva.
- **Tras la guerra, se reconstruye**: cada edificio absorbido es una misión de reconstrucción, el edificio principal
  primero (`reconstruccion`). Los edificios nuevos pueden salir más modernos (avance de época, canon §4).
- Gana quien deja al otro sin edificio principal (fase 2: también por territorio y por acuerdos).

## 3. Recursos (los del maestro de la Sabana, desde 2026-12-25)

> Berón, 2026-12-25 23:14, al proponerle pasar a los cinco recursos del maestro de la Sabana (§07): «Sí, nuestro
> sistema era más antiguo». Sustituye a energía, materiales y sustento.

| Recurso | Qué es | De dónde sale (código SAB del maestro) |
|---|---|---|
| **Biomasa** | Plantas, fibras, resinas, precursores | Campos de cosecha (SAB-007) |
| **Materia técnica** | Metales, cerámicas, membranas, componentes | Taller (SAB-009) |
| **Energía** | Hechizos, reclutar, construir; primero solar | Huerto solar (SAB-011) |
| **Alimentos** | La comida de todos | Campos de cosecha (SAB-007; más adelante SAB-006 la procesa) |
| **Conocimiento** | La investigación: solo se suma, nunca se gasta; al llegar a cada marca (`MARCAS`) desbloquea edificios y niveles (Berón 2026-12-26) | Sala de avances (SAB-002) |

- **El agua es un sistema secundario**, no una moneda: cada edificio da (+) o pide (−) agua por minuto (`agua` en
  `EDIFICIOS`); el edificio principal capta algo (lluvia y rocío, para empezar) y la Gestión hídrica (SAB-012) da más. Si falta, todos los productores rinden esa parte (nunca menos del
  25 %: lluvia y rocío). El agua de la fauna va aparte y no se cuenta. `agua()` e `ingreso()` en `domain/ejercito.ts`.
- **La población** (antes «sustento») es el tope del ejército: cada guerrero la ocupa mientras vive. La suben las
  **Residencias** (SAB-004, +12), como las granjas del género, y el edificio principal (+12). Los ciudadanos nunca son
  recursos que se gastan.
- **Manutención** (nuestros números): tope 120; con ≤ 60 de población usada se cobra el 100 % de lo que se produce, con
  61–90 el 70 %, con 91–120 el 45 %. `POBLACION` en `data/ejercito.ts`.

## 4. Los cinco niveles de guerreros: van por el poder (Berón 2026-12-26 01:37)

> «Los niveles de ejército van por el poder». El poder se mide en veces «el animal normal más poderoso que exista o haya
> existido» (`poder` en `NIVELES`; es canon, no los números de la partida).

| Nivel | Quiénes | Poder | Edificio | Pide | Tope |
|---|---|---|---|---|---|
| 1 | **Recién iniciados**: humanos normales que han llegado al santuario | un humano normal | Residencias | grado 1 | población |
| 2 | **Maestros**: humanos capaces de vencer al animal normal más poderoso, y los animales (o microorganismos) que han aprendido la transformación (en humano y en otros animales) con ese poder | ×1 | Escuela de maestros | grado 2 + 250 de conocimiento | población |
| 3 | **Insignias** (los emblemas, nacen de su esfera, en forma animal) | ×1 000 | Vivero de esferas | grado 3 + 700 de conocimiento | población |
| 4 | **Guardianes**: el dragón y la catástrofe natural que cubre los límites del mapa | ×1 000 000 | Núcleo del guardián | grado 3 + 1300 de conocimiento | 1 |
| 5 | **Jefes finales** (antes «héroes»): como el Wendigo del santuario de hielo | ×1 sexdecillón (10^96, escala larga del español; 10^51 en la corta) | Salón del grimorio | 1.º grado 1 (solo población), 2.º grado 2, 3.º grado 3 | 3 |
| — | **Sin nivel**: la Magnate (Nevaeh) y quizá algún otro personaje | infinito | — | — | — |

La Acogida de animales cuida a los animales; los que aprenden la transformación pasan a la Escuela de maestros. En la partida, cada nivel aguanta más que el de abajo: por eso los jefes finales pasan de 900 a 3 000 de energía (antes, como héroes, aguantaban menos que el guardián).

Costes, energía y reposo de cada nivel: `NIVELES` en `data/ejercito.ts` (una línea por nivel, para cambiarlos todos de
golpe). Reglas: `domain/ejercito.ts` (`puedeReclutar` dice el primer motivo por el que no: edificio, grado, conocimiento,
tope, población o el primer recurso que falte).

**Profesión e inclinación (Berón 2026-12-25 23:19).** Además de su nivel, cada unidad tiene una **profesión** (la del
maestro de la Sabana §09: constructor, agricultor, científico, ingeniero, guerrero, estratega, médico, explorador,
piloto, especialista en simbiosis) y una **inclinación** de combate: la parte de **cuerpo** (golpes de cerca, 2 m: el
hechicero refuerza sus órganos, células y átomos) y la de **invocación** (campos, teletransporte, proyectiles, 14 m).
La profesión da el reparto de partida (guerrero 80 % cuerpo, científico 20 %…) y la experiencia puede moverlo
(`inclinar`). La fuerza de un golpe sale de la energía de su nivel por su parte, ×1,15 con gimnasio (cuerpo) o sala de
yoga (invocación): `PROFESIONES` y `COMBATE` en `data/ejercito.ts`, `inclinacion` y `ataque` en `domain/ejercito.ts`.

**Más adelante (nivel 4)**: un **gigante elemental** por santuario, formado de su estructura y de su tema (de una
montaña, de la lava, del agua…). Fase 2.

**Jefes finales** ([jefes-finales.md](jefes-finales.md)): el primero es **el Wendigo** (abajo), el del santuario de hielo. Dos por santuario, un hombre y una mujer, por diseñar con
Berón (ver la ley de los santuarios en [../canon/decisiones.md](../canon/decisiones.md)).

## 5. Los edificios (la base: el edificio del santuario 8)

El edificio autosustentable del santuario 8 (otro hilo lo construye) es la base: cada sala es una estructura del
macrocosmos. `EDIFICIOS` en `data/ejercito.ts`:

| Edificio | Papel | Da | Sala del edificio 8 |
|---|---|---|---|
| Edificio del santuario | principal | grados 1→2→3, población | el exterior |
| Residencias | tropa | población (SAB-004) y nivel 1 | residencia |
| Campos de cosecha | recurso | alimentos y biomasa | campos para cosechar |
| Huerto solar | recurso | energía | — |
| Taller | recurso | materia técnica, reparaciones | — |
| Gestión hídrica | recurso | agua (SAB-012) | — |
| Acogida de animales | apoyo | cuida animales; los transformados pasan al nivel 2 | acogida de perros y de gatos |
| Escuela de maestros | tropa | nivel 2 | — |
| Vivero de esferas | tropa | nivel 3 | — |
| Núcleo del guardián | defensa | nivel 4 | — |
| Salón del grimorio | tropa | nivel 5 (jefes finales) | residencia (un aposento por residente) |
| Sala de avances | avance | conocimiento (marcas: 80 Gimnasio y Yoga; 150 Escuela y Hospital; 500 Vivero; 1000 Núcleo) | — |
| Hospital | apoyo | los rendidos descansan la mitad | hospital |
| Gimnasio | apoyo | golpes de cuerpo más fuertes | gimnasio |
| Sala de yoga | apoyo | invocaciones más fuertes | yoga |

## 6. El Wendigo, héroe de 3 m (hecho)

Berón 21:03: «el wendigo dejará de ser un gigante y pasará a ser 3 m de alto y pasa a ser héroe». El mismo cuerpo
esculpido (`adapters/three/wendigo.ts`) se dibuja a 3 m (`HEROE_WENDIGO` en `sanctuary-one/data/wendigo.ts`):

- **Glaciar del 1**: anda su ronda (30 m de radio) por el casquete de los osos y a ratos vuela bajo con el grimorio.
  Ya no recibe al cerdo: **la anaconda vuelve a ser la guardiana** que lo recibe (`GUARDIAN_DE_EMBLEMA_S1 = "anaconda"`,
  una línea). La opción `wendigo` del cambio sigue en el código, pero es la del gigante retirado.
- **Polo**: anda una ronda corta por la banquisa junto a donde ella llega; el Mapa («Personajes») la lleva a su lado.
  **El guardián del polo queda pendiente** (dracónico o dinosaurio, con la ventisca como barrera).
- Su catálogo: «Duelo amistoso con otro Wendigo» sustituye a «Recoge al cerdo».
- **Sus dos formas (Berón 2026-12-26, con sus láminas):** la humana, de paz (1,92 m; persona `Wendigo`,
  [catalogo-personajes.md](catalogo-personajes.md)), y la **liberada**, «más poderosa y solo la usa cuando es necesario»:
  la bestia de hueso de este cuerpo, que ahora mide **3,50 m con las astas** como en su lámina (antes 3 m, del 12-17).
  Su cuerpo esculpido es `public/modelos/wendigo-liberado.glb` (`tools/blender/wendigo_liberado.py`): una pieza por hueso
  de `wendigo.ts`, que conserva sus huesos, su ronda y su vuelo; mientras no llega, se ve el dibujado por código. En el
  Polo se libera solo para volar; en las guerras sigue pendiente (el modelo ligero y los 3 m de `HEROES` son los de antes;
  `tools/guerra/ligeros-pagina.ts` ya espera al cuerpo esculpido, `listo`). **Pendiente:** la postura de rodillas con la
  mano bajo la esfera (recibir al cerdo) se ajustó al cuerpo anterior; si `GUARDIAN_DE_EMBLEMA_S1` vuelve a `wendigo`,
  hay que reajustarla al nuevo (más encorvado, caderas más anchas).

## 7. La vista: una guerra jugable (hecha, 2026-12-26)

Portada → Guerras → «Crear partida»: una persona contra de 1 a 7 rivales de IA, con la **Sabana** y el **Polo del dragón**
(los demás escenarios salen con su porqué, `faltaSala` en `ui/guerras.ts`). Todos los números de la partida son nuestros.

| Qué | Dónde |
|---|---|
| La partida, pura y a pasos fijos de 0,1 s (producir, construir, investigar, reclutar, andar, hechizos, rendirse y volver, absorber, ganar) | `domain/partida.ts`, números en `data/partida.ts` |
| El rival: un plan en orden, ahorra, recluta, viene en oleadas que crecen y defiende su casa; paga lo mismo que una persona | `domain/rival.ts` |
| Lo que lleva cada santuario: modelos, maestros, insignia, guardián y jefe final | `data/santuarios-guerra.ts` (un santuario nuevo es una entrada) |
| Los edificios de la Sabana (SAB-001…006), el Comandante del Agua (`bio-001`) y su mini (`bio-001-mini`), hechos desde las láminas RTS de Berón (2 000 a 25 000 triángulos, 21 a 313 KB) | `tools/blender/rts_edificios.py` → `public/modelos/guerra/`; lo que traen los paquetes (unidades, investigaciones) y en qué no casan con estas reglas: [guerra-paquetes-rts.md](guerra-paquetes-rts.md) |
| Versiones ligeras (4 000 a 17 000 triángulos, unos 100 KB) de los edificios del Polo, los dragones y el Wendigo reales | `tools/guerra/ligeros.mjs` → `public/modelos/guerra/` (volver a correrlo si cambia un modelo) |
| Los edificios que aún no tienen modelo, hechos por código con su seña vista desde arriba | `adapters/three/guerra-modelos.ts` `SENAS` |
| El mapa: montes, bosques, caminos y puntos clave, y por dónde se anda (§7.1) | `domain/terreno.ts`, números en `data/mapa.ts` |
| La niebla de guerra de cada bando (§7.1) | `domain/niebla.ts`, dibujo `adapters/three/guerra-niebla.ts` |
| Los animales del campo, en sus grupos reales | `domain/fauna-campo.ts`, especies en `fauna` de `santuarios-guerra.ts` |
| El campo (un bioma por bando y la catástrofe en los límites), la vista y los mandos | `guerra-campo.ts`, `guerra-vista.ts`, `ui/guerra-hud.ts`, `src/guerra.ts` |

- **Mandos** (móvil primero): joystick para la cámara (con un dedo se elige gente), +/− o pellizco para el
  zoom y el mapa redondo, tocado o arrastrado, para ir a un sitio. Tocar a alguien o arrastrar un recuadro elige gente; «Tropa», a todos los
  que combaten; luego se toca el suelo o un rival. Los edificios se ponen en los 17 solares de alrededor del principal y en los de los puntos clave donde se tiene gente (§7.1).
- **Oficios** (`OFICIOS`): el constructor acelera y repara; agricultor, científico, ingeniero y simbiosis suben lo que se
  produce estando en casa; estratega, piloto, médico y explorador ayudan a los de alrededor o ven y andan más.
- **Nivel 5**: solo juega si todos los santuarios de la guerra tienen su jefe final. La Sabana aún no (LS1), así que contra
  ella el Polo tampoco lleva al Wendigo (*decisión nuestra, por equilibrio*).
- **Conocimiento**: no paga nada. La rival tampoco ahorra para él: si algo aún no está desbloqueado, sigue con lo siguiente de
  su plan. El 2.º jefe final pide 300 y el 3.º, 900. Las marcas dejan una partida de la IA con los mismos tiempos que antes
  (maestros hacia el minuto 6, vivero hacia el 11), y ahora IA contra IA acaba.
- **Cansancio**: cada 8 minutos los descansos duran otro tanto más; sin eso, dos bandos llenos no acababan nunca.
- El santuario SAB-006 hace de campos hasta que SAB-007 tenga modelo, y SAB-005, de acogida de animales.

### 7.1 El mapa (Berón 2026-12-27)

> «Se supone que deben ser como Warcraft, deberían ser más grandes y con vegetación y animales y quedar oscuro donde no
> tenga unidades que me den visión, de modo que no sepa dónde está el enemigo ni lo que tiene a menos que envíe a una
> unidad a explorar… construir edificaciones en varios puntos clave… de momento un mini comandante de agua que sea más
> grande que cualquier edificio… montañas y árboles que obliguen a mover las unidades por diversas vías en lugar de ir
> recto».

- **Tamaño**: con dos bandos, 720 m de lado a lado (antes 374), casi cuatro veces el terreno; las bases, a 420 m (antes 190). Con cuatro o más
  bandos, 380 m entre vecinas.
- **Barreras**: cada base está rodeada de montaña y su frente está cerrado; tiene dos salidas. Montes y bosques no se
  pisan ni dejan ver a través. Los caminos unen bases y puntos clave; cerrado cualquiera de ellos, queda otra vía. El
  mapa es igual girado para cada bando, y siempre el mismo para un número de bandos. El guardián (nivel 4) vuela por encima.
- **Andar**: un campo de distancias por destino, compartido por toda la tropa (`Terreno.campoA`), y tramos rectos entre recodos.
- **Puntos clave**: uno en el centro, uno cerca de cada base y uno entre cada dos vecinas (5 con dos bandos, 17 con ocho).
  En cada uno, un **mini comandante del agua** (20 m de radio y 48 de alto; el principal, 17 y 30) con 6 solares, de quien
  llegue. Se construye si se ve el solar, o sea, con gente o un edificio propio allí. *Decisión nuestra*: con un edificio
  en pie a su lado, el comandante trae 30 de agua por minuto (canon: las extensiones de BIO-001 llevan el agua). Cuando
  haya un recurso propio de esos puntos, sustituye a esto. Modelo: `bio-001-mini` (`COMANDANTE.modelo`); mientras llega, `comandante-guerra.ts`.
- **Niebla de guerra**: negro lo que no se ha visto; en gris lo visto que ya no se ve, con los edificios rivales como
  estaban la última vez; en color lo que ven los propios (44 m cada uno, el explorador 70, el principal 96). Vale para
  el campo, el mapa redondo, los hechizos y lo que se puede tocar. Se despeja al acabar la guerra.
- **La rival, con la misma niebla** (*lectura nuestra*): manda a su explorador, solo va a por lo que ha visto, reúne cada
  oleada fuera de su base antes de salir y se asienta en puntos clave (`RIVAL.puntos`).
- **Edificios de frente a la cámara**, los de todos los bandos: la cámara no gira y así se ve la fachada de las láminas.
- **Vegetación y animales**: acacias, baobabs, matorral y hierba en la Sabana; en el Polo, donde no crecen árboles
  (Hinlopen), el paso lo cierran bosques de seracs, y hay tundra con sauce polar y amapolas. Los animales no toman parte y se dibujan al doble de su largo real (reglas §6.3).
- **Hábitats** (Berón 2026-12-27: «muchos animales estaban acumulados en un pasillo, se supone que se deben mover
  libremente por el mapa sin que les importe los humanos, pero sería ideal que tuvieran sus hábitats recreados… como si
  fuesen la sabana original o polo original y sería regla para creación de futuros mapas»; regla §6.5 de
  [reglas.md](reglas.md)). En la tierra de cada bando hay cinco hábitats, en el mismo sitio girado para todos
  (`HABITATS` de `data/mapa.ts`; `Terreno.habitats`): un claro de unos 40 m de radio fuera de los caminos, con su senda
  desde el más cercano; el primero tiene agua en el centro y el cuarto, una roca (no se pisan; por encima del agua se
  ve). Para que quepan, el campo creció 28 m por detrás de las bases (`detrasM` 150); las bases y los caminos siguen
  donde estaban. Qué es cada uno y quién vive en él lo dice su santuario (`habitats` de `data/santuarios-guerra.ts`,
  tomado de su escena):

  | Hueco | La Sabana ([sabana-map.md](sabana-map.md)) | El Polo ([polo.md](polo.md)) |
  | --- | --- | --- |
  | Agua | La charca: elefantes en la orilla, hipopótamos en el agua, facóqueros | El respiradero de la banquisa: focas anilladas junto al agujero y el oso al acecho |
  | Claro | La pradera de hierba corta: ñus, cebras y gacelas | La tundra de musgo: renos |
  | Claro | El arbolado de acacias: jirafas | La pedrera de las madrigueras: la familia de zorros |
  | Roca | El kopje: los leones a su pie | El ventisquero de la guarida: la osa con dos oseznos |
  | Claro | El llano abierto: avestruces y un guepardo | La playa de grava: morsas |

  Los animales (`domain/fauna-campo.ts`) pasean por su hábitat y **no hacen caso a nadie** (ya no huyen de la gente).
  Algunos van cada varios minutos a otro hábitat y vuelven (ñus, cebras y jirafas a beber a la charca; el oso, de su
  respiradero a la playa), por bosques y caminos (`Terreno.campoFauna`): rodean montes, agua, bases y solares. Los
  tamaños de los grupos, los radios y los tiempos son nuestros; cada hábitat se pinta como en su escena (`PAISAJES` de
  `guerra-campo.ts`: barro y carrizos, acacias sueltas, bloques de granito, termiteros; hielo, saxífraga, piedras,
  nieve, grava).

## 8. Lo que queda

- Los demás santuarios en la guerra (selva, nave, reino…), cada uno con sus edificios.
- Los edificios reales que falten (hoy los de `SENAS`), y guerras entre personas.
- Que lo absorbido se reconstruya de verdad en el santuario (hoy, la lista al final), territorio y acuerdos.
- La primera guerra guionizada (canon §6), más dificultades del rival y los gigantes elementales.
