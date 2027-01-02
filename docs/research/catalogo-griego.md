# Catálogo griego: arquitectura, muebles, objetos y distribución (s. V–IV a. C.)

Berón (2026-12-07): «las habitaciones de la República y Aristóteles parece que estaban súper vacías, se debe revisar que
sean realistas; ¿tenemos catálogo para la arquitectura/decoración/distribución griega?». No lo teníamos (solo objetos
sueltos como las klinai). Ahora está en `src/modules/microcosmos/data/catalogo-griego.ts`: cada pieza con su tamaño,
cómo se dibuja, su fuente y su etiqueta (**real**: excavado o escrito entonces; **supuesto**: lectura o tamaño nuestro).
Las salas de los microcosmos se amueblan con `pieza(...)` y cada tipo de sala (`ESTANCIAS`) dice lo que debe tener
(pruebas: `application/catalogo-griego.test.ts`).

## Fuentes consultadas

| Fuente | Qué da |
| --- | --- |
| [Olynthos Project, «Olynthian houses»](https://sites.lsa.umich.edu/olynthos-project/olynthian-houses/) | Patio con la *pastas* (pórtico de postes), la unidad del *oikos* (cocina, fumero, baño con bañera de terracota), andrón cuadrado de puerta descentrada, enlucidos rojo/amarillo/blanco, suelos de mortero o mosaico de guijarros, escalera al piso alto |
| [MIT 21H.405, «The Greek House»](https://web.mit.edu/21h.405/www/olynthos/thehome.html) y [«House A vii 4»](https://web.mit.edu/21h.405/www/olynthos/vii4.html) | Manzanas de 2 × 5 casas de ~15–17 m; patio empedrado de ~7 × 6,2 m con desagüe y 16 pesas de telar; *pastas* con vajilla, hidrias, lekythoi y balanza; cocina con mortero y lámparas; despensa con un pithos de ~190 l; andrón (rojo, banda amarilla, zócalo blanco, plataforma amarilla) y antesala (amarilla, banda roja, zócalo negro); tienda en la esquina |
| [Houses and Households in Ancient Greece](https://ecampusontario.pressbooks.pub/housesandhouseholdsancientgreece/chapter/organization-of-space/) ([el andrón](https://ecampusontario.pressbooks.pub/housesandhouseholdsancientgreece/chapter/the-andron/)) | Una sola entrada al patio; el andrón con bordes elevados, antesala y puerta descentrada, crátera; el gineceo de Lisias frente a la arqueología: braseros, hornillos y pesas de telar por toda la casa |
| Andrianou, «Chairs, Beds, and Tables», [Hesperia 75 (2006)](https://helios.eie.gr/helios/bitstream/10442/13910/1/HESPERIA_75_2_219.pdf); [The Furniture and Furnishings… (2009)](https://assets.cambridge.org/97805217/60874/excerpt/9780521760874_excerpt.pdf) | Kline de ~2 m; *diphros* sin respaldo; mesas rectangulares de tres patas que caben bajo la kline (Estelas Áticas, Pritchett); salas de 3, 5, 7, 9 o 10 lechos (Pólux, Ateneo); los muebles de las salas pequeñas usaban la pared (estantes, alacenas) |
| [Klismos (Wikipedia)](https://en.wikipedia.org/wiki/Klismos) | La silla de respaldo curvo, desde mediados del s. V a. C. |
| Richter, *The Furniture of the Greeks, Etruscans and Romans* (1966) | La monografía de referencia: thronos, klismos, diphros, kline, trapeza, cofres (kibotos, kiste, larnax) |
| [Vitruvio V.11](https://lexundria.com/vitr/5.11/gw) | La palestra: peristilo, exedras con asientos, efebeo en medio del pórtico doble, coriceo, conisterio, baño frío, eleoteso, xisto, arboledas con asientos, estadio |
| [Gimnasio de Delfos](https://en.wikipedia.org/wiki/Gymnasium_at_Delphi) | Xisto de ~186 × 9 m con arena, paradromis, palestra de patio cuadrado, piscina redonda de 10 m y 1,8 m de hondo, diez pilas |
| [La palestra del Liceo (EBSCO)](https://www.ebsco.com/research-starters/education/archaeologists-announce-discovery-aristotles-lyceum) | Rigillis 1996: ~48 m de ancho, patio con pórticos, sala de untarse, tanques de baño, desagüe al Iliso; último cuarto del s. IV |
| [Villa de los Papiros](https://en.wikipedia.org/wiki/Villa_of_the_Papyri); Clark, *The Care of Books* (1901) vía [historyofinformation](https://www.historyofinformation.com/detail.php?id=2678) | Rollos en *capsae*, en estantes por las paredes y en un armario de dos caras en medio; nichos (*nidi*) con las puntas a la vista y la etiqueta (*sillybos*); carpintería de ~1,8 m en Herculano |
| [Eschara (World History Encyclopedia)](https://www.worldhistory.org/image/3707/eschara-greek-brazier/) | Brasero de terracota con asadores, s. VI–IV a. C., Museo del Ágora |

## Lo que tiene el catálogo

- **Arquitectura** (16): casa de patio, patio (*aulē*), *pastas*, andrón, *oikos*, despensa, gineceo (con su debate),
  piso alto, tienda, stoa, peristilo, palestra, exedra, xisto, loutron, biblioteca.
- **Muebles** (22): kline, cama, trapeza, mesa de trabajo, klismos, diphros, thronos, kibotos, kiste, estante de pared,
  estante de nichos y armario de dos caras para rollos, capsa, telar de pesas, lampadario, brasero, hogar, molino, bañera,
  escalera de madera, banco de piedra, cuna.
- **Objetos** (22): pithos, ánforas, hidria, crátera, louterion, lekane, balanza, pesas de salto, aríbalos y estrígilos,
  korykos, rollos, tablillas, pinax (mapa pintado), estatua, herma, altar de Zeus Herkeios, cisterna, yunque, torno,
  horno, fragua, lámpara.
- **Materiales y colores** (`MATERIALES`): adobe sobre zócalo de piedra, tejas, suelos de mortero rojo o mosaico,
  enlucidos pintados (los de A vii 4), madera con bronce y marfil, mármol pintado.
- **Distribución** (`DISTRIBUCION`): la casa (de la calle al patio, la *pastas*, el oikos, el andrón en la esquina, el
  piso alto, la tienda; pocos muebles y de quita y pon) y el gimnasio (palestra, efebeo, salas, exedras, xisto, agua).

## Cómo se usa

- `casaOlinto(...)` (`data/casa-olinto.ts`): la casa de Olinto entera, de 18 a 24 m: patio con cisterna, altar,
  escalera y barreño; *pastas* de postes con el telar, el taburete, la cesta de lana y la vajilla; antesala; andrón de
  5,5 m con **siete klinai** de cabeza a pies, dos mesas y la crátera; cocina con hogar, molino, mesa, hidria, brasero y
  ollas; baño con bañera; despensa con dos pithoi y ánforas; dormitorio con cama, arcón y lámpara. La usan las dos casas
  de la República y la casa de Aristóteles en el Liceo.
- **Supuesto**: el tamaño de cada sala dentro de la casa y dónde va cada cosa; la planta de la biblioteca de Aristóteles
  (sus libros y sus mapas son reales: Estrabón XIII 1.54; Diógenes Laercio V 51).
