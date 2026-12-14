# Los animales emblema y los protectores (todos los santuarios; T99, T101)

> Berón, 2026-12-12 18:51 (D128–D130): «la abeja, el emblema del 2 y el cerdo con un solo factor de escala»; «la idea es
> tener animales diferentes… la idea del emblema es que sea un animal sobre el que se deba concientizar o que sea muy
> sorprendente, y lo mismo para el protector, pero el protector puede también ser una criatura ficticia».

![T101 en vivo (iPhone 13): el huevo verde del cangrejo herradura con su puesta, dentro del agujero negro transparente; un juvenil (muda 13, ~18 cm reales) en su sitio limpio; el repaso de sus fases en su cinemática; el kraken rondando la cuna](../screenshots/t101-emblema-kraken-s2.jpg)

Cada santuario tiene un **animal emblema** (nace en su santuario y crece por sus fases reales; dentro, en su forma humana,
vive como un miembro) y un **protector** (guarda la cuna del emblema; puede ser ficticio).

| Santuario | Emblema | Dónde nace | Protector |
| --- | --- | --- | --- |
| 1 Terrestre | el cerdo ([cerdo-gigante.md](cerdo-gigante.md)) | el globo de agua | la anaconda (`sanctuary-one/domain/anaconda.ts`) |
| 2 Marino | **el cangrejo herradura** (*Limulus polyphemus*) | el agujero negro transparente (T98) | **el kraken** de la leyenda (T103) |
| 3 Aéreo | la abeja ([pupa-abeja.md](pupa-abeja.md)) | su esfera (T94) | **el dragón** ([dragon.md](dragon.md); el de drones, fase 2) |

El **pulpo** ya no es emblema de nadie: es maestro del 2 ([maestros-s2.md](maestros-s2.md)).

## Una sola escala para los emblemas (D128, T99)

`fauna/domain/emblema.ts` `ESCALA_EMBLEMA` = **776** (ficción: la escala de la anaconda, D85), el único factor de
todos los emblemas, en todas sus fases: el cerdo (`sanctuary-one/domain/cerdo.ts` `ESCALA`), la abeja
(`aerial-sanctuary/data/pupa-abeja.ts` `LARGO_ABEJA`: obrera real de 10,7 mm → **~8,3 m**; antes ~86 m con una escala
propia de ~×8 000) y el cangrejo herradura (`aerial-sanctuary/domain/limulo.ts`: adulto de 60 cm → **466 m**).
`sanctuary-one/domain/emblema.ts` lo reexporta. La prueba `fauna/domain/emblema.test.ts` cambia el factor (500) y
comprueba que los tres cambian.

Con la abeja diez veces más pequeña, su salida de la nube y su vuelo al flanco se alargan lo que la nube pide (nuestro:
`salidaDelAgujero`, `bajadaAbeja`); su esfera de nacimiento la cambia T94 (otro agente).

## Una sola talla para los protectores (D134, T104)

> Berón, 2026-12-14: «los protectores deben tener un tamaño similar entre sí entonces creo que deben crecer para estar a
> la par con la anaconda».

`fauna/domain/protector.ts`: `LARGO_PROTECTOR` = la anaconda adulta (4,6 m) a ×776 = **3 569,6 m** de cabeza a cola
(ficción). Cada protector se dibuja con `escalaProtector(su largo real)` y `aLaPar` comprueba que no se aparta más del
15 % (nuestro). El dragón del 3 (11 m reales, ×324,5): 3,57 km de cabeza a cola y 3,9 km de alas. El kraken del 2 crece
con la misma regla (T103). Prueba: `fauna/domain/protector.test.ts` y la de cada protector.

## El protector del 3: el dragón (D135, T104)

Un dragón de carne, escamas, cuernos, cuatro patas y alas de membrana (ficción: el de la heráldica europea) con el cuerpo
de un volador posible, el del pterosaurio *Quetzalcoatlus* (250 kg, 12 m de alas, 20 % de músculo de vuelo), a la talla
de los protectores; ronda el reino de las nubes aleteando y planeando, lejos de todo (su ronda se calcula de lo que hay
en el reino), y descansa planeando dormido en lo alto, como la fragata. Su ficha: el Mapa («El dragón (protector)»).
Detalle: [dragon.md](dragon.md). Los 48 drones de T94 pasan a fase 2 ([dragon-drones.md](dragon-drones.md)).

## El emblema del 2: el cangrejo herradura (D130, T101)

**Por qué concientizar** (real): su sangre es **azul** (la hemocianina, con cobre, ~50 g/l) y de sus amebocitos se hace
el **LAL**, la prueba con que se revisan las vacunas y los fármacos inyectables. Por ella se capturan cada año en la costa
atlántica de EE. UU. unos **500 000–700 000** (~700 000 en 2020, más de 100 000 muertos según la ASMFC), se les saca
hasta un tercio de la sangre y se sueltan; muere entre el **10 y el 30 %** de los sangrados. Desde 2003 existe una prueba
sintética, el **factor C recombinante** (rFC), que no necesita sangrar a ninguno. Su linaje tiene más de 445 millones de
años. Fuentes: Wikipedia «Atlantic horseshoe crab» y «Horseshoe crab»; USFWS; UF/IFAS FA254; National Geographic 2023
(cifras de la ASMFC); ASMFC, *Biomedical BMPs* 2023 (`LIMULO.source`).

**Sus fases** (`ETAPAS_LIMULO`, cada una con su fuente y su etiqueta):

| Fase | Real | ×776 | Fuente |
| --- | --- | --- | --- |
| Huevo verde (miles por puesta) | ~2 mm | 1,6 m | USFWS (puesta); el tamaño, supuesto (Berón: «~2–3 mm») |
| Embrión en su cápsula transparente | ~3,3 mm | 2,6 m | Wikipedia (la cápsula); el tamaño, supuesto |
| Larva «trilobites» (sin la cola larga; sale a las 2–4 semanas) | ~4 mm | 3,1 m | USFWS, Wikipedia; el tamaño, supuesto (Wikipedia «Horseshoe crab»: «around 1 cm») |
| 17 mudas juveniles, cada una ~33 % más grande | 5 mm → 60 cm | 4 m → 466 m | Wikipedia (17 mudas, ~33 %, maduro a los ~9 años) |

Crece **solo al mudar** (escalones, como de verdad). En el agujero negro vive las fases que caben en su sitio limpio
(`NACIMIENTO_EMBLEMA_S2`, radio 80 m: hasta la muda 13, ~18 cm reales, 143 m); a la siguiente ya no cabe y **sale
nadando** por entre los pisos hasta la **compuerta de arriba**, al fondo de la fosa (`src/fondo-hadal.ts`), donde el
adulto (466 m) yace medio enterrado contra la pared del antearco, con su párrafo en la «Guía». Su reloj
(`CICLO_LIMULO`, nuestro): 40 minutos por ciclo, las fases a partes iguales; luego el sitio vacío y otro huevo de la
misma puesta.

**Se ve**: por el velo del agujero negro (T98), con una luz suave dentro (nuestro); el huevo, con su puesta alrededor; el
embrión, dentro de su cápsula; la larva, boca arriba y sin telson; los juveniles, andando. El agujero negro está
**abierto**: el Mapa lleva dentro («Emblema: el cangrejo herradura», su mirador a 44 m del huevo) y el vuelo planeado no
lo rodea cuando el destino está dentro (`caminoDeVuelo`).

**Su cinemática** `limulo-nace` (como D104 del cerdo): primero el **repaso de sus fases** (2,5 s cada una, la cámara
cerca de lo pequeño), con la Magnate contando lo de su sangre y el LAL, y luego su **salida** hacia la compuerta. Se ve
la primera vez que ella entra en el agujero negro (solo el repaso) y cada vez que uno sale. «Saltar» la acaba.

**Su forma humana** (`data/maestros.ts` `EMBLEMA_S2`, `LIMULUS_HUMANO`): va en el plan de los maestros del 2, detrás de
ellos, **sin contar entre ellos**; vive como ellos (duerme en su cama de la Residencia, come en el comedor, va a las
áreas de la rotación), pero **aprende** en el aula y nunca guía el yoga; su tiempo libre lo pasa en su aposento (su
cuerpo de cangrejo, de adulto, no cabe en la nave). Nuestro: está ya nacido (el primero de su puesta); los que crecen
en el agujero negro son sus hermanos. Su ficha: el Mapa (el área del emblema) y su etiqueta cerca de él.

## El protector del 2: el kraken de la leyenda (D133, D134, T103; antes D129–D130, T101)

![T103 en vivo (iPhone 13): el kraken visto desde abajo, abrazado a la mitad de arriba de la nave con sus diez brazos de ventosas; su lomo de isla con peñas, percebes y algas, visto desde encima, bajo la compuerta](../screenshots/t103-kraken-leyenda-s2.jpg)

Berón, 2026-12-14: «el kraken no es un pulpo colosal, debe ser la versión ficticia». **Ficción**: el monstruo de los
pescadores noruegos tal como lo escribió **Erik Pontoppidan** («Det første Forsøg paa Norges naturlige Historie»,
1752–53; en inglés, «The Natural History of Norway», Londres 1755, parte II, cap. VIII): un lomo como una isla flotante
«de milla y media inglesa de contorno» (el menor de los tamaños que le dieron), con brazos que salen del agua como
cuernos «tan altos y gruesos como los mástiles de un barco mediano» y que hundirían «al mayor navío de guerra»; donde está,
los pescadores sondan 20–30 brazas en vez de 80–100 y los peces se juntan encima; al hundirse levanta un remolino; unos
meses come y otros vacía, y esa agua atrae a los peces, que traga. Pontoppidan cuenta también de uno joven varado en 1680
junto a la iglesia de Alstahaug. Antes, la **hafgufa** del «Espejo del rey» (Konungs skuggsjá, c. 1250). Fuentes:
Pontoppidan 1755 (archive.org), su resumen en la Encyclopaedia Britannica de 1778 («Kraken») y Wikipedia «Kraken».

**Su forma** (`fauna/data/morfologia/santuario2-protector.ts`, plan «segmentado»), hecha para no confundirse con el
pulpo maestro (ocho brazos, manto en saco) ni con el emblema: un **lomo-isla** ancho y bajo (óvalo de 0,4) gris verdoso,
con peñas, picachos de roca, percebes y matas de algas; la **cabeza**, un bulto en la punta con **dos ojos enormes
amarillos** de pupila en raya; **diez brazos** rojizos con ventosas pálidas, desde un anillo bajo el vientre, abiertos
como una falda con las puntas alzadas «como mástiles», con un hueco ancho a cada lado; el pico y el sifón, debajo. Sus
cinco conductas, de la leyenda (`conductas-s2-mas.ts`: cebar a los peces, yacer como un bajío, alzar los brazos como
mástiles, hundirse con un remolino, el joven varado) y su forma en el Cambio de forma.

**Su tamaño (D134), con la misma medida que la anaconda** (`domain/kraken.ts` `tallaKraken`, con pruebas): la referencia
es la anaconda del 1 tal como está en el juego (`ANACONDA_JUEGO`: 4,6 m a ×776 → **3 569 m de largo, 161 m de grueso**).
La regla: (1) su lomo, el óvalo de Pontoppidan (2 414 m de contorno, 0,4 de ancho: nuestro) → **1 049 × 420 m**; (2) lomo
y brazo miden lo que ella → brazos de **2 520 m**; (3) el brazo en su raíz y el alto del lomo, tan gruesos como ella
(**161 m**). Su escala, ×1: es el kraken de la leyenda a su tamaño. Si la anaconda cambia, el kraken la sigue. (Antes,
T101: 378 m, a la escala de la cuna.)

**Dónde vive y cómo guarda (nuestro)**. La nave es una esfera de 1 025 m: un kraken de 3,6 km no cabe estirado. Vive en
la **mitad de arriba**: el lomo contra el techo, sobre el eje, **bajo la compuerta de arriba** (la única salida de la
cuna, a la fosa), con 165 m de agua libre entre su lomo y la esclusa; sus brazos bajan del vientre a la pared y se
enroscan por ella en una hélice de diez (`krakenEnNave`: cada brazo, 24 piezas de su largo puestas a lo largo de esa
línea), siempre por encima de la franja del ecuador. `emblema-s2.test.ts` comprueba, en varios giros, que nada de él
toca los pisos y sus burbujas, el Sol ni los planetas, las compuertas (la de arriba, la de la planta y los túneles) ni
sale de la esfera. Su guardia (`tramoKraken`; `src/s2-emblema.ts`):
- **guarda**: mientras crece un cangrejo en el agujero negro, tendido quieto bajo la compuerta, mirando;
- **deja pasar**: cuando el cangrejo sale (143 m), se queda quieto y le abre paso (`salidaCangrejo`): sube por el eje,
  sale entre los dos brazos del hueco ancho, sube junto a la pared y pasa por encima de su lomo a la compuerta (probado:
  a más de 75 m de él);
- **ronda**: con la cuna vacía, de día gira despacio alrededor de la compuerta, entero (sus puntas a ~8 m/s), así que lo
  que alcanza no cambia;
- **acecha**: de noche (20–6 h), quieto como un bajío.
Su ficha: el Mapa («Protector: el kraken», un mirador bajo su vientre, sobre las burbujas del Sol) y su etiqueta al
nadar por la mitad de arriba. La fauna abisal y los maestros que nadan aún lo atraviesan (pendiente). Desde D146 (T110) la nave es ×3 (3 075 m) y el kraken, del mismo tamaño, guarda el mismo sitio bajo el techo: el lomo a 285 m del polo de arriba, los brazos a la pared 240 m más abajo y 370 más (`NAVE_KRAKEN`, `alturasKraken`).

## El maestro que entra: el gusano de Pompeya

El cangrejo herradura deja su sitio de maestro; para no bajar de 14 entra **el gusano de Pompeya** (*Alvinella
pompejana*), en «Resistir lo imposible» ([maestros-s2.md](maestros-s2.md)).

## Código

`fauna/domain/emblema.ts` (la escala), `aerial-sanctuary/domain/limulo.ts` y `domain/kraken.ts` (puros, con pruebas),
`data/emblema-s2.ts` (sus sitios y el Mapa; perezoso, porque `montana.ts` lo importa mientras carga), `src/s2-emblema.ts`
(el dibujo, la cinemática y el kraken con sus brazos por la pared), `src/fondo-hadal.ts` (el adulto), `cinematicas/data/cinematicas.ts`
(`limulo-nace`).

Queda: el emblema y el protector de los santuarios 4–6 (a la talla de la anaconda, D134); que la forma humana del emblema nazca con el primero que sale
(hoy ya está); el adulto en el fondo de la fosa, quieto (sin conductas en vivo).
