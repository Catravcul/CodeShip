# Jefes finales (nivel 5)

Regla de Berón (2026-12-26, [canon/decisiones.md](../canon/decisiones.md)): cada santuario tiene **dos, un hombre y una mujer**.
En paz están en su **forma humana**; la **liberada**, más poderosa, solo sale cuando es necesario (su regla, abajo).

| Santuario | Hombre | Mujer |
|---|---|---|
| Polo del dragón | el Wendigo (1,92 m; liberado, 3,50 m en su lámina) | la Wendigo (1,92 m; liberada, 3,50 m: las de él, «sus tamaños son similares en las dos formas», Berón 2026-12-27) |
| Sabana | el Wendigo de la Sabana (1,92 m; 3,20 m) | la Wendigo de la Sabana (1,92 m; 3,20 m) |
| Earth medio (**provisionales**) | el Wendigo de la Tierra (1,92 m; 3,50 m) | la Wendigo de la Tierra (1,92 m; 3,50 m) |
| El reino de las nubes (**provisionales**) | el Wendigo de las Nubes (1,92 m; 3,50 m) | la Wendigo de las Nubes (1,92 m; 3,50 m) |
| El fondo marino (**provisionales**) | el Wendigo del Fondo Marino (1,92 m; 3,50 m) | la Wendigo del Fondo Marino (1,92 m; 3,50 m) |
| El santuario subterráneo (**provisionales**) | el Wendigo del Oasis Subterráneo (1,92 m; 3,50 m) | la Wendigo del Oasis Subterráneo (1,92 m; 3,50 m) |
| La nave de agua (**provisionales**) | el Wendigo de la Nave de Agua (1,92 m; 3,50 m) | la Wendigo de la Nave de Agua (1,92 m; 3,50 m) |
| La isla (**provisionales**) | el Wendigo de la Isla (1,92 m; 3,50 m) | la Wendigo de la Isla (1,92 m; 3,50 m) |

**Su nombre** (Berón, 2026-12-27): «de momento todos se llamarán wendigo», uno solo para los jefes finales de todos los
santuarios, con variaciones para cada uno. Que los de fuera del Polo lleven el de su santuario («de la Sabana») para
distinguirse es lectura nuestra; lo vigila `jefes/domain/jefes.test.ts`.

## Cómo está hecho

- **Datos:** `src/modules/jefes/data/jefes.ts` (`JEFES`); uno nuevo es una entrada, y la ley de los santuarios la lee.
- **Cambio de forma** (`jefes/domain/forma.ts`, `adapters/three/jefe-final.ts` `JefeFinalVista`): 2,4 s; una luz sube de los pies y
  quema una forma mientras aparece la otra, que crece. Vuelve a la humana tras 8 s de calma. La luz de sus espíritus los ilumina
  un poco: a contraluz se les ve la cara.
- **Espíritus** (`jefes/domain/espiritus.ts`, `adapters/three/espiritus.ts`, modelos de `tools/blender/espiritus.py`): elefante, jirafa,
  león, rinoceronte, guepardo y chacal, los mismos para los dos de la Sabana. Nunca pasan por delante de la cara.
- **En la escena** (`src/jefes-escena.ts`, hoy en la Sabana, el Polo, el reino de las nubes, la nave y la isla, entre otros): se cargan a 120 m; sus espíritus se dibujan a 45 m, y la forma liberada se pide a 70 m
  (o al hacer falta) para que esté lista. Peso en el móvil: los seis espíritus, 67.000 triángulos (antes 196.000).

## Cuándo se liberan: un hechizo pasivo (regla de Berón, 2026-12-27 12:11)

«Los wendigos deberían tener el hechizo pasivo de convertirse en su forma liberada… ahora se cambiaría para que solo lo
hagan cuando baje del límite quitando la regla de si su enemigo era igual o más poderoso». De la regla anterior (del
mismo día) sigue lo demás: «la liberación le restaura la energía y le multiplica sus poderes x2, todos los hechizos los
puede hacer de forma humana». Está en `jefes/domain/liberacion.ts` (pura, con su prueba), para los jefes de todos los
santuarios (*lectura nuestra*: Berón la dio hablando de los Wendigos):

- `debeLiberarse`: solo con la energía bajo la mitad (`MEDIA_ENERGIA`). **Quién tenga delante ya no cuenta.**
- `pasoLiberacion`: al liberarse recobra toda la energía. **No vuelve a la forma humana hasta recuperarse** (Berón
  13:49: «al liberarse se vuelve a rellenar su energía entonces para volver a humano debe primero recuperarse»): sigue
  liberado hasta que acaba el combate y su energía está entera otra vez (*lectura nuestra*: «recuperarse» es tenerla
  entera). Así vuelve siempre descansado y puede liberarse la próxima vez.
- `poder`: liberado, sus poderes valen el doble (`PODER_LIBERADO`). `gastar`: lo que le cuesta un hechizo o un golpe.
- **Ningún hechizo pide la forma liberada**: volar con el grimorio o guardar a alguien lo hacen de hombre o de mujer.
- **En las guerras** ya se cumple ([macrocosmos.md](macrocosmos.md) §4.2 «La forma liberada»).

**En la escena, hoy** (`src/jefes-escena.ts`): el único combate que hay es un animal que amenaza a Doménica a menos de
90 m de uno de ellos. Entran en combate y la guardan (los animales la dejan, y siguen guardándola 8 s tras la última
amenaza), pero **en su forma humana**: están descansados. Aún no hay nada que les gaste la energía en esa escena, así
que la regla todavía no los libera sola (pendiente: el combate de jefes).
Hasta entonces, el botón naranja («Liberar», 20 s; «Calmar» lo termina antes) **enseña** la forma liberada, de muestra:
no es la regla, es para poder verla (`botonMuestra`).

## En el Polo

- **La Wendigo** está de pie en el centro de la ronda del Wendigo, mirando a donde llega Doménica (`JefesEscena` en `src/polo.ts`).
  Plantada con los pies separados, como en su lámina (`poses`: `firme`). Liberada es una bestia de hueso como la de él
  (Berón 2026-12-27), no una persona: `JefesEscena` la pide a la escena (`bestia` en sus opciones; `Wendigo` con
  `CUERPO_ELLA`, de pie en su sitio: `quieta`), con la misma figura que él: encorvada, patas dobladas y cola
  («la versión liberada debe ser más animal… la del wendigo hombre es la que mejor representa cómo debe verse», Berón
  2026-12-27). Un jefe sin `figuras.liberada` en `jefes.ts` se libera así.
  Su forma liberada se ve con el botón naranja (de muestra): la fauna del Polo aún no avisa de una amenaza (pendiente).
- **El Wendigo** sigue su ronda (`polo/domain/guardian.ts`) **de hombre, también cuando vuela** con el grimorio (antes se
  liberaba para volar: «todos los hechizos los puede hacer de forma humana»). Junto a él, el botón naranja enseña su forma
  liberada, que sigue la misma ronda y vuelve a hombre al acabar la muestra (`calmaS = 0`). A menos de 120 m el cambio lo
  hace `JefeFinalVista`, con sus espíritus: su forma liberada es la bestia de siempre (`adapters/three/wendigo.ts`, no una
  persona), colgada de la vista bajo un grupo que deshace su propio sitio y giro. De lejos se ve al hombre (hasta 300 m).
- **Espíritus** (`tools/blender/espiritus.py`): del Wendigo, oso polar, ballena, pingüino, foca y reno (y la morsa, liberado);
  de la Wendigo, lobo, oso polar, reno y cuervo (su lámina dibuja lobo, oso, ciervo y cuervo «entre otros»).
- **Modelos:** el Wendigo, `tools/blender/lamina_wendigo.py` y `wendigo_liberado.py`; la Wendigo, `tools/blender/lamina_wendigo_ella.py`
  (id `wendigomujer`) y `wendigo_liberada.py` (las piezas de él con lo suyo; `public/modelos/wendigo-liberada.glb`). Detalle en [catalogo-personajes.md](catalogo-personajes.md).

## En el reino de las nubes (provisionales)

Berón (2026-12-27): «para el santuario de aire puedes crear unos wendigos provisionales… apariencia andina o tibetana…
usar de fantasmas a animales que merezcan justicia o visibilidad… en forma humana solo usan pantalón corto y pupera…
para las nubes serían más bien con apariencia de aire, como alas o piernas de ave o accesorios que parezcan nubes». No
hay lámina: **el diseño es nuestro**, hasta que Berón dibuje el suyo.

- **De dónde son:** altas montañas, de apariencia tibetana: el mapa de guerra del reino es la garganta de Hunza, en el
  Karakoram. Llevan las piedras de esa tierra (turquesa, coral, ámbar), trenzas con hilo grana y lana sin teñir. **Nada
  sagrado se usa de adorno**: ni deidades, ni escritura, ni banderas o cuentas de oración, ni máscaras de las danzas.
- **Él:** el quebrantahuesos (plumas pizarra y óxido) y los cuernos largos del antílope chirú en un casco de calavera; edelweiss
  y espino amarillo. **Ella:** la grulla cuellinegra (blanco con puntas negras) y los colmillos del ciervo almizclero en una
  corona con dos alas de hueso; amapola azul. Los dos: nubes en hombros y rodillas y cola de hueso.
- **Armadura y alas** (Berón, 2026-12-27: «deberían llevar hombreras o capas, cinturones, huesos, las alas deben ser puros
  huesos, pues su referencia es el wendigo de hielo»): hombreras de placas y huesos rotos, pechera de costillas, cinturón con
  cráneo (de quebrantahuesos él, de ciervo almizclero ella), faldar de placas rotas, rodilleras, cadenas y un grillete roto en
  una muñeca; él, además, una capa corta de lana rasgada. **Las alas no llevan ni una pluma**: cada pluma es un hueso.
- **Liberados:** la figura encorvada del Wendigo del Polo, con sus huesos (`CUERPO_NUBES_EL`, `CUERPO_NUBES_ELLA` en
  `adapters/three/wendigo.ts`), y dos alas que cuelgan del tronco siempre derechas (`alas`), de puro hueso, patas de rapaz
  con garras, hojas y placas de hueso rotas sobre un plumaje corto, cinturón con cráneo, cadenas y grilletes, melena de nubes y brillo turquesa (`brillo`).
- **Espíritus** (seis, cuatro con cada uno), y por qué merecen que se les vea:

| Animal | Con quién | Lo que le hemos hecho | Fuente |
|---|---|---|---|
| Antílope chirú | los dos | de casi un millón hacia 1900 a menos de 75.000 en los años 90, cazado por su lana (shahtoosh); se recupera | real · [Wikipedia](https://en.wikipedia.org/wiki/Tibetan_antelope) |
| Leopardo de las nieves | los dos | entre 220 y 450 muertos al año desde 2008, más de la mitad en represalia por el ganado | real · [Snow Leopard Trust, informe de TRAFFIC](https://snowleopard.org/traffic-report-hundreds-snow-leopards-poached-year/) |
| Yak salvaje | él | vulnerable, no más de 10.000 adultos (2008): caza furtiva y mezcla con el ganado | real · [Wikipedia](https://en.wikipedia.org/wiki/Wild_yak) |
| Quebrantahuesos | él | en declive en gran parte de su área: quizá por persecución, falta de alimento y contaminantes | real · [JoTT, buitres de Nepal](https://www.threatenedtaxa.org/index.php/JoTT/article/download/1406/2568?inline=1) |
| Grulla cuellinegra | ella | pierde sus humedales y lagos; los perros de los pastores matan a sus crías | real · [Wikipedia](https://en.wikipedia.org/wiki/Black-necked_crane) |
| Ciervo almizclero | ella | en peligro: cazado por el almizcle; los lazos matan también a hembras y crías | real · [Wikipedia](https://en.wikipedia.org/wiki/White-bellied_musk_deer) |

- **Dónde se ven:** en las guerras (nivel 5 del reino, §4.2 de [macrocosmos.md](macrocosmos.md)) y en Catálogos, Guardianes, Wendigos.
  Ahí salen ya todos los Wendigos con sus espíritus. En el mundo abierto del reino,
  los dos están en la tarima de la cima de Ciencias, a 9 m de donde llega Doménica y mirándola (`aerial-sanctuary/data/jefes-reino.ts`);
  salen en «Personajes» del Mapa, también desde la isla (su «Ir» cruza la puerta de las nubes).
- **Modelos:** `tools/blender/lamina_nubes.py` (`el`, `ella`) y `nubes_liberados.py` (`el`, `ella`), con piezas comunes en
  `nubes_piezas.py`; los espíritus, en `espiritus.py`. El ligero de guerra, `tools/guerra/ligeros.mjs wendigo-nubes wendigo-nubes-ella`.

## En el santuario subterráneo (provisionales)

Berón (2026-12-28): «del de fuego saldrá la mujer y del de agua el hombre, por lo que tendrán elementos agua el hombre y fuego la
mujer»; «¿cuál es el lugar con más riqueza de mezcla de razas? Sería ideal colocar aquí personas mestizas notorias, que
representarían esta unión que enriquece». No hay lámina de ellos: **el diseño es nuestro**, sobre las láminas de los dos colosales.

- **De dónde son:** **Brasil** (*propuesta nuestra, por confirmar con Berón*). «No hay otro país del mundo con tanta mezcla», dice el genetista Sérgio Pena; de media, un
  60 % de ascendencia europea, 27 % africana y 13 % indígena, y por línea materna, 42 % africana y 35 % indígena
  (real · [Pesquisa FAPESP](https://revistapesquisa.fapesp.br/en/brazilians-are-even-more-mixed-race-than-you-think/)). Él, piel morena oscura,
  ojos verdes y rizos negros; ella, piel dorada con pecas, ojos ámbar y rizos cobrizos. **Nada sagrado se usa de adorno**: ni tocados
  de plumas, ni pintura corporal de ningún pueblo, ni collares de santos.
- **Él, del colosal de agua:** casco de cráneo de caimán, branquias y corona de agua, hojas de cristal que caen de la espalda con esferas
  que gotean, y drusas de turmalina Paraíba. **Ella, del de fuego:** cráneo de jaguar con llamas y pétalos, pétalos que suben con un farol en
  cada punta, grebas de basalto con brasas, lirios y topacio imperial. Las dos piedras son de Brasil
  (real · [GIA](https://www.gia.edu/articles/how-to-travel-brazil-gemstones-edition)).
- **Los dos:** pantalón corto y pupera; hueso calado en pecho, hombros y brazos, cinturón de capim dourado (la hierba dorada que trenzan
  las artesanas afrobrasileñas de Mumbuca, que lo aprendieron de un pueblo indígena: real · [Wikipedia](https://en.wikipedia.org/wiki/Syngonanthus_nitens)), grilletes
  rotos y cola de vértebras. Cada uno lleva **medio disco partido por una ola**: juntos encajan, como los minis de agua y fuego.
- **Liberados:** la figura encorvada del Wendigo del Polo, con sus huesos (`CUERPO_OASIS_EL`, `CUERPO_OASIS_ELLA` en
  `adapters/three/wendigo.ts`); donde otros tienen alas, las hojas de sus colosales: las de él caen, las de ella suben.
- **Espíritus** (seis, cuatro con cada uno), y por qué merecen que se les vea:

| Animal | Con quién | Lo que le hemos hecho | Fuente |
|---|---|---|---|
| Tatú canastra (armadillo gigante) | los dos | vulnerable: del 30 al 50 % menos en tres décadas, por caza y pérdida de hábitat; en sus madrigueras se refugian decenas de especies | real · [Wikipedia](https://en.wikipedia.org/wiki/Giant_armadillo) |
| Oso hormiguero gigante | los dos | 725 atropellados y contados en tres años en el Cerrado; las carreteras reducen a la mitad su crecimiento | real · [Mongabay](https://news.mongabay.com/2020/02/study-investigates-impact-of-road-deaths-on-giant-anteater-population-in-cerrado/) |
| Boto (delfín rosado) | él | en peligro: se le mata para cebo de un pez, la piracatinga | real · [Mongabay](https://news.mongabay.com/2023/10/fishing-ban-extension-raises-hopes-for-iconic-amazon-pink-river-dolphin/) |
| Yacaré | él | millones muertos por su piel, sobre todo en los 80; al perseguirse la caza se recuperó: la justicia funciona | real · [National Geographic](https://www.nationalgeographic.com/magazine/article/yacare-caiman) |
| Jaguar | ella | los incendios de 2020 afectaron a unos 740, el 45 % de los del Pantanal | real · [Pesquisa FAPESP](https://revistapesquisa.fapesp.br/en/fires-in-the-pantanal-disproportionately-affected-jaguars/) |
| Murciélago de Dekeyser | ella | en peligro en Brasil: solo vive en el Cerrado, y en sus cuevas lo matan al perseguir a los vampiros | real · [Bat Conservation International](https://digital.batcon.org/issue/volume-45-issue-2/brazils-caves/) |

- **Dónde se ven:** en Catálogos, Guardianes, Wendigos (`?guardianes=oasis-hombre`, `oasis-mujer`). En su mundo abierto ([oasis.md](oasis.md)), él ante
  el colosal de Agua y ella ante el de Fuego; en las guerras entran con su mapa (`jefes` de `santuarios-guerra.ts`), y sus modelos ligeros y hechizos ya están.
- **Modelos:** `tools/blender/lamina_oasis.py` y `oasis_liberados.py` (`el`, `ella`), con piezas comunes en `oasis_piezas.py`; los
  espíritus, en `espiritus.py`. El ligero de guerra, `tools/guerra/ligeros.mjs wendigo-oasis wendigo-oasis-ella`.

## En el santuario de la Tierra, earth medio (provisionales)

No hay lámina de ellos: **el diseño es nuestro**, hasta que Berón dibuje el suyo. Son los mismos en el mundo abierto y en las guerras.

- **Quiénes son:** un hombre y una mujer sin pueblo concreto (*de dónde son, por decidir con Berón*). Llevan encima la tierra de
  hace 66 millones de años, no la de ningún pueblo de hoy: nada de lo que visten es de una cultura viva.
- **Él:** casco de cráneo de tiranosaurio con una cresta de frondes de helecho, hojas verdes que caen de la espalda con gotas de luz
  de musgo, y ámbar. **Ella:** la gola y los tres cuernos del tricerátops, magnolias en las sienes, pétalos que suben, y amonita,
  la gema de las conchas de amonites. Helechos y magnolias son de la flora del santuario (`earth-medium/data/cretacico.ts`).
- **Los dos:** el cuerpo, la ropa corta, el hueso calado, los grilletes rotos, el medio disco y la cola de los del oasis, en los
  tonos de la tierra. El cinturón es de fibra de corteza: entonces casi no había hierba.
- **Liberados:** la figura encorvada de los del oasis, con sus cráneos (`CUERPO_TIERRA_EL`, `CUERPO_TIERRA_ELLA`).
- **Espíritus:** tiranosaurio, tricerátops, anquilosaurio y edmontosaurio, los cuatro con los dos. No los extinguimos nosotros: se los
  llevó el asteroide, y el santuario les da el sitio que perdieron (ficción).
- **Dónde se ven:** en el mundo abierto de earth medio, ante el Comandante de la Tierra, y en Catálogos, Guardianes, Wendigos
  (`?guardianes=earth-medium-hombre`, `earth-medium-mujer`).
- **Modelos:** `tools/blender/lamina_tierra.py` y `tierra_liberados.py` (`el`, `ella`), sobre los del oasis, con sus piezas en
  `tierra_piezas.py`; los espíritus, en `espiritus.py`. Los ligeros de guerra, `tools/guerra/ligeros.mjs wendigo-tierra wendigo-tierra-ella`
  y `heroes.mjs jefes wendigo-tierra wendigo-tierra-ella`.

## En la nave de agua (provisionales)

Berón (2027-01-02): «se pueden usar edificios provisionales y lo mismo para los guardianes y wendigos». No hay lámina de ellos:
**el diseño es nuestro**, hasta que él dibuje el suyo.

- **Quiénes son:** un hombre y una mujer sin pueblo concreto (*de dónde son, por decidir con Berón*): nada de lo que visten es de
  una cultura viva.
- **Él:** casco de cráneo de delfín con la púa del cangrejo herradura, y hojas de kelp que caen de la espalda con gotas de luz cian.
  **Ella:** cráneo de celacanto con su aleta de radios, dos conchas de nautilo en las sienes y pétalos de nácar; luz violeta.
- **Los dos:** el cuerpo, la ropa corta, el hueso calado, los grilletes rotos, el medio disco y la cola de los del oasis, en los tonos
  de la nave. **Liberados:** la figura encorvada de los del oasis, con sus cráneos (`CUERPO_NAVE_EL`, `CUERPO_NAVE_ELLA`).
- **Espíritus** (los cuatro con los dos, de las insignias de la nave), y por qué merecen que se les vea:

| Animal | Lo que le hemos hecho | Fuente |
|---|---|---|
| Delfín | más de 6 millones ahogados en las redes del atún entre 1959 y 1976 | real · [NOAA Fisheries](https://www.fisheries.noaa.gov/) |
| Cangrejo herradura | molido para abono, más de 1,5 millones al año entre 1850 y 1920; hoy se le saca la sangre azul | real · [Extinction Stories](https://pressbooks.pub/extinctionstories/chapter/atlantic-horseshoe-crab/) |
| Celacanto | lo creían extinto; muere como captura accidental, en peligro crítico | real · [Wikipedia](https://en.wikipedia.org/wiki/Coelacanth) |
| Nautilo | pescado de más para vender su concha | real · [NOAA Fisheries](https://www.fisheries.noaa.gov/species/chambered-nautilus) |

- **Dónde se ven:** en el gimnasio, delante de donde llega Doménica, uno a cada lado (`aerial-sanctuary/data/jefes-llegada.ts`); en
  «Personajes» del Mapa; y en Catálogos, Guardianes, Wendigos (`?guardianes=nave-hombre`, `nave-mujer`). La nave no es un bando de
  las guerras: no tienen modelo ligero ni hechizos.
- **Modelos:** `tools/blender/lamina_nave.py` y `nave_liberados.py` (`el`, `ella`), sobre los del oasis, con sus piezas en
  `nave_piezas.py`; los espíritus, en `espiritus.py`.

## En la isla (provisionales)

Tampoco hay lámina: **el diseño es nuestro**, como el de los de la nave, y con las mismas piezas comunes.

- **Él:** casco de cráneo de tortuga gigante con la capucha de placas de su concha y el verde de la chumbera; luz amarilla.
  **Ella:** cráneo de iguana marina con su cresta de púas y pétalos del verde mar al rojo; luz naranja de lava.
- **Liberados:** `CUERPO_ISLA_EL`, `CUERPO_ISLA_ELLA`.
- **Espíritus** (los cuatro con los dos, de las insignias de la isla):

| Animal | Lo que le hemos hecho | Fuente |
|---|---|---|
| Tortuga gigante | embarcada viva como despensa: unas 200.000 de las Galápagos | real · [Galapagos Conservation Trust](https://galapagosconservation.org.uk/?p=6309) |
| Iguana marina | el petróleo de un barco mató en un año al 62 % de las de Santa Fe (2001) | real · [Princeton](https://www.princeton.edu/news/2002/06/11/low-level-oil-spills-can-cause-serious-damage) |
| Gavilán de Galápagos | perseguido hasta desaparecer de cinco islas: quedan unas 150 parejas | real · [Wikipedia](https://en.wikipedia.org/wiki/Galapagos_hawk) |
| Iguana terrestre | borrada de la isla de Santiago después de 1835; en 2019 devolvieron más de 1.400 | real · [Smithsonian Magazine](https://www.smithsonianmag.com/smart-news/iguana-last-documented-charles-darwin-has-been-reintroduced-galapagos-island-180971209) |

- **Dónde se ven:** en la explanada de la cara sur, delante de donde se llega (`jefes-llegada.ts`); en «Personajes» del Mapa, también
  desde el reino; y en Catálogos (`?guardianes=isla-hombre`, `isla-mujer`). La isla tampoco es un bando de las guerras.
- **Modelos:** `tools/blender/lamina_isla.py`, `isla_liberados.py` e `isla_piezas.py`.

## En el fondo marino (provisionales)

Berón (2026-12-27): «los wendigos submarinos con aletas o similar, también podrían tener una cabeza que sea cráneo de
tiburón… busca la civilización que más represente el agua». No hay lámina: **el diseño es nuestro**, hasta que él dibuje el suyo.

- **De dónde son:** apariencia de los **sama-bajau**, el pueblo del mar del sudeste asiático. Pasan bajo el agua cerca del 60 % de su
  jornada de pesca, más de cinco horas al día a pulmón, con gafas de madera hechas a mano
  (real · [Alert Diver](https://alertdiver.eu/en_US/articles/underwater-working-times-of-traditional-apnea-divers-in-asia/?print=pdf)); bajan a
  más de 70 m, y su bazo es la mitad más grande que el de sus vecinos de tierra
  (real · [Scientific American](https://www.scientificamerican.com/article/human-sea-nomads-may-have-evolved-to-be-the-worlds-elite-divers/)).
  A 7 434 m no baja nadie a pulmón: eso es ficción. **Nada sagrado ni de fiesta se usa de adorno**: ni marcas de tumba, ni ropa de boda o de danza.
- **Él:** casco de cráneo de tiburón con la cara entre las mandíbulas, gola de buzo de cobre con pernos y aletas de puro hueso a la espalda.
  **Ella:** corona de cráneo de pez martillo con astas de coral, gafas bajau de madera, pasta de sol en las mejillas
  ([borak](https://en.wikipedia.org/wiki/Borak_(cosmetic)), real) y una red perdida por capa.
- **Los dos:** pantalón corto y pupera; hombreras de almeja gigante, collar de dientes, cinturón de plomos, cadenas con grilletes rotos,
  aletas de hueso en brazos y piernas y cola de vértebras que acaba en aleta de tiburón.
- **Liberados:** la figura encorvada del Wendigo del Polo, con sus huesos (`CUERPO_MAR_EL`, `CUERPO_MAR_ELLA` en `adapters/three/wendigo.ts`):
  él, cráneo de tiburón con filas de dientes y dos grandes aletas de radios de hueso; ella, cráneo de martillo con un ojo en cada punta,
  astas de coral y la red. Pies palmeados, algas por harapos y brillo verde (`brillo`), como casi toda la luz viva del fondo.
- **Espíritus** (seis, cuatro con cada uno), y por qué merecen que se les vea:

| Animal | Con quién | Lo que le hemos hecho | Fuente |
|---|---|---|---|
| Vaquita marina | los dos | quedan de 7 a 10 (2025): se ahoga en las redes para la totoaba | real · [SeafoodSource](https://www.seafoodsource.com/news/environment-sustainability/latest-survey-shows-slight-increase-in-critically-endangered-vaquita-population) |
| Manta gigante | los dos | en peligro: cazada por sus branquias y atrapada en redes | real · [Wikipedia](https://en.wikipedia.org/wiki/Giant_oceanic_manta_ray) |
| Tiburón martillo común | él | en peligro crítico: de 1,3 a 2,7 millones de martillos al año por sus aletas | real · [Wikipedia](https://en.wikipedia.org/wiki/Scalloped_hammerhead) |
| Pez sierra | él | en peligro crítico: su sierra se enreda en las redes y se vende de recuerdo; ha desaparecido de 28 de sus 75 países | real · [Wikipedia](https://en.wikipedia.org/wiki/Largetooth_sawfish) |
| Tortuga carey | ella | en peligro crítico: unos 9 millones muertas entre 1844 y 1992 por su caparazón | real · [Wikipedia](https://en.wikipedia.org/wiki/Hawksbill_Turtle) |
| Dugongo | ella | vulnerable: redes y pérdida de praderas marinas; extinto en la práctica en China (2022) | real · [Wikipedia](https://en.wikipedia.org/wiki/Dugong) |

- **Dónde se ven:** en las guerras (nivel 5 del fondo, §4.2 de [macrocosmos.md](macrocosmos.md)); en Catálogos, Guardianes, Wendigos; y en el
  mundo abierto del fondo, de pie delante de la compuerta, uno a cada lado (`aerial-sanctuary/data/jefes-fondo.ts`), con una luz fría
  propia porque allí no llega el sol; salen en «Personajes» del Mapa del fondo.
- **Modelos:** `tools/blender/lamina_mar.py` y `mar_liberados.py` (`el`, `ella`), con piezas comunes en `mar_piezas.py`; los espíritus, en
  `espiritus.py`. El ligero de guerra, `tools/guerra/ligeros.mjs wendigo-mar wendigo-mar-ella`.

## Los modelos de la Sabana

    python3 tools/blender/lamina_sabana.py <human_base_meshes_bundle.blend> salida.glb             # ella, humana
    python3 tools/blender/lamina_sabana_el.py <bundle> salida.glb                                  # él, humano
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/personas/<id>.glb
    python3 tools/blender/wendigo_sabana.py salida.glb el|ella                                     # liberados: las piezas de la bestia
    python3 tools/blender/aligerar_glb.py salida.glb public/modelos/wendigo-sabana-liberad<o|a>.glb

Ids de persona: `sabanamujer`, `sabanahombre` (también en el catálogo de personas). Las láminas no están en el repo. Para
compararlos con ellas: `node tools/jefes/foto.mjs "modelo=/modelos/personas/<id>.glb&alto=1.92&pose=serena" foto.png`
(`pose`: la del juego; en paz, ella `serena` y él `firme`: `poses` en `jefes.ts`).

### Liberados: bestias (Berón, 2026-12-27)

«La versión liberada debe ser más animal, ahora mismo nuestra versión liberada del wendigo hombre es la que mejor representa
cómo debe verse… los de la sabana también hace falta que tengan una forma liberada más animal». Hasta entonces eran personas de
corteza sobre el esqueleto humano (`lamina_sabana_libre.py`, que ya no da modelos al juego: quedan sus piezas).

- **Sobre los huesos del Wendigo** (`adapters/three/wendigo.ts`: `CUERPO_SABANA_EL` y `CUERPO_SABANA_ELLA`, con la figura de él:
  encorvados, brazos más largos que las piernas, patas de animal, garras y cola). `tools/blender/wendigo_sabana.py` importa
  `wendigo_liberado` como en `wendigo_liberada.py`: cambia los tonos, sustituye la cabeza, el cuello, el tronco, la pelvis y la
  cola, y eriza los miembros de él. Sin `figuras.liberada` en `jefes.ts`; la escena los pide con `bestia` (`src/sabana.ts`).
- **Que no se parezcan a los del Polo**: corteza, raíces y astillas donde aquellos son hueso; **brasas** donde aquellos tienen fuego
  azul (`brillo` del cuerpo); hojas en el cuello y en el cinto. De sus láminas: él, la máscara de hocico ganchudo hecha cráneo, los
  cuernos, la piedra gris en pecho y hombros, la estrella de brasas en la espalda, el taparrabos de astillas y la cola gruesa
  que acaba en un cepillo de raíces; ella, su máscara larga con la pintura encendida, las astas como ramas, la tiara de hojas
  doradas, el pelo de raíces oscuras, la corteza dorada y la falda de hojas largas abierta por delante.
- *Lectura nuestra*: la cola de ella (su lámina no la dibuja; fina, con un penacho de hojas) y la melena de raíces de él.
- **Lo aprendido**: el pelo largo va en el cuello y el tronco (en la cabeza cruza los hombros al encorvarse); la falda y el
  taparrabos dejan hueco detrás para la cola; todo lo que cuelga usa el abajo del mundo en su hueso (`abajo_en`).
- **Para verlos**: `?guardianes=sabana-hombre&modo=liberada&accion=andar` (y `sabana-mujer`). En la guerra, los mismos cuerpos
  (`BESTIAS_GUERRA` en `guerra-completos.ts`) y sus modelos ligeros (`node tools/guerra/ligeros.mjs wendigo-sabana wendigo-sabana-ella`).

Lo que sigue es de sus formas humanas y de las piezas que heredan las bestias (`astilla`, `losa`, `raiz`, `hoja`). Las notas de
«ella liberada», la cabeza, la melena, las manos y los pies son de las formas liberadas de persona, ya retiradas; la máscara
que Berón pidió para ella sigue en la bestia, hecha cráneo.

- **Astillas** (`astilla`): dos caras planas con quilla y un hilo de luz en el borde. Lisas o muy levantadas parecían plumas; con la línea quebrada
  (`quiebro`) y pegadas al músculo parecen madera. Las que se levantan son ramas (`rama`), no astillas.
- **Cintura y cinturón** (Berón, 2026-12-27): la de ella era demasiado delgada (`waistIn` .13 → .06); los cinturones van ajustados
  al cuerpo (a medio centímetro de la piel, no a tres) y lo que cuelga de ellos, también.
- **Ella liberada** (Berón, 2026-12-27: «agrégale las placas y una máscara propia»): `placas_ella`, de corteza dorada y de la piedra
  gris de él, con la línea del vientre libre; `mascara_ella` le cubre la cara: larga, de mentón en punta, cejas en ala y sus marcas
  de pintura talladas y encendidas (*el diseño de la máscara es elección nuestra: su lámina la dibuja a cara descubierta*).
- **Cabeza** (`menor`): reducida al 90 % sobre el mismo cuerpo (86 % él liberado); las láminas los dibujan de unas ocho cabezas.
- **Pintura fuera de la cara** (`rayas`): tiras pegadas a la piel; en la textura los bordes salían a cuadros.
- **Pesos** (`solo`): junto a la cadera, la piel más cercana a la muñeca no siempre es del brazo; al abrir los brazos salían púas.
- **Melena** (`melena_raices`): los mechones sueltos salen a lo largo de toda la melena; todos a la misma altura hacían un sombrero.
- **Manos** (`manazas`): crecidas y giradas (`GIRO`) para que enseñen el dorso de frente, como en las láminas.
- **Tallas a facetas** (`astillada`): la máscara, los cuernos y los pies, lisos, parecían de plástico.
- **Grietas** (`Brasas`): cintas con luz propia pegadas a la piel; dan mejor lectura de lejos que la pintura.
