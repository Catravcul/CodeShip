# La Sabana del Santuario 01 (SAB-MAP-001)

> Berón, 2026-12-25: «ya tenemos diseño para la sabana, reemplazará el que teníamos más antiguo, de ese modo conservamos
> el último que ya tiene edificios y el dragón […] esta sabana se está diseñando para optimizar, siendo que los edificios
> son tan pesados se colocan separados entre sí y el nuevo edificio de estudio se ha diseñado para poder ofrecer más
> realismo para las simulaciones, a cambio el interior no se renderiza desde fuera y el exterior no se renderiza desde
> dentro […] debe haber una puerta para entrar en el edificio y una salida además del mapa».

El diseño es el dossier **SAB-MAP-001 V1.0** de Berón (carpeta `sabana-modelo-3d`, láminas 05 a 13): un mapa nuestro de
8 × 8 km, no un lugar real. En el mapa del mundo es el escenario `sabana` («La Sabana (Santuario 01)»), que antes abría
la sabana del Serengeti. La sabana recreada (`lengai`, con sus cinco edificios y el dragón) sigue igual.

## Qué hay

- **Relieve** (lámina 07): las mesetas escalonadas del noroeste, la cordillera del noreste con su valle colgado, el
  valle central, las colinas del borde y seis kopjes.
- **Agua** (lámina 10): el lago central, el río principal que le llega por el oeste, el desagüe del sur, la cascada que
  salta del valle colgado y su río hasta el lago, los humedales del este con su arroyo y cinco charcas de temporada.
- **Sectores** (lámina 09): 64 de 1 km (A1 a H8), con subceldas de 250 m.
- **Emplazamientos** (lámina 11): un claro llano para cada edificio-árbol (SAB-001 a SAB-008 y BIO-001), lejos unos de
  otros. Donde la lámina 06 da otro sitio (SAB-003, BIO-001) se guarda como alternativa, sin decidir: en el juego, una
  banderola clara.
- **Flora**: unos 20 000 árboles de siete tipos según la zona (acacia de copa plana, sicómoro de ribera, palmera
  datilera silvestre, baobab, euforbia candelabro, árbol del bosque de montaña y matorral), a escala ×2 como todo lo
  vivo, cada especie real con su fuente (`domain/flora.ts`).
- **Dos estaciones** (la seca y las lluvias: el verde, el nivel del agua, las charcas, las nubes y la altura del sol) y
  el día completo, con el sol real de 2,3° S. La latitud es hipótesis nuestra: el diseño no la fija.
- **SAB-002**, la variación nueva del edificio de estudio, en su sector D2.

## Cómo está hecho (para rendir)

| Pieza | Dónde | Idea |
| --- | --- | --- |
| Datos del diseño | `modules/sabana/data/sab-map.ts` | Sectores, estaciones, emplazamientos y hábitats; todo «nuestro» |
| Relieve y agua | `modules/sabana/domain/relieve.ts`, `hidro.ts`, `ruido.ts` | Una función pura `altura(x, z)`; el agua talla sus cauces y da su nivel |
| Horneado | `domain/horneado.ts`, `tools/sabana/hornear.ts` | El relieve se evalúa una vez y se guarda en `public/modelos/sabana-relieve.bin.gz` (2,1 MB): alturas finas de los 8 km (3,9 m), alturas lejanas hasta 16 km y cuatro máscaras (humedad, arbolado, suelo desnudo, roca) |
| Terreno | `adapters/three/sabana-terreno.ts` | Siete anillos de detalle alrededor de la cámara que leen la altura de una textura; el suelo que se pisa lee los mismos datos, así que coincide con lo que se ve |
| Agua | `adapters/three/sabana-agua.ts` | Una sola malla; la profundidad sale de la textura de alturas |
| Cielo | `adapters/three/sabana-cielo.ts` | Bóveda con el sol, la calima y las nubes; `DayNight` pone la luz, las estrellas y la luna |
| Flora | `domain/flora.ts`, `adapters/three/sabana-flora.ts` | Sembrada siempre igual desde las máscaras; mallas cerca (un dibujo por especie), siluetas de punto lejos (un dibujo para todas), hierba que acompaña a la cámara y sombra de cada copa en una textura |
| Edificios | `domain/edificios.ts`, `adapters/three/sabana-hitos.ts` | El plano y las puertas de SAB-002 en su sitio; hitos en los sitios reservados |
| Escena | `src/sabana.ts` | Lo junta todo: paseo, Mapa, barrera, estaciones, puertas |

**Si cambia el relieve, el agua o un emplazamiento hay que volver a hornear** (unos 40 s; `horneado.test.ts` falla si el
archivo quedó viejo):

```
REPO="$(pwd -W)" node --no-warnings --experimental-transform-types --import "file:///$REPO/tools/pruebas-sin-npm/reg.mjs" tools/sabana/hornear.ts
```

`tools/sabana/vista.ts` saca un plano desde arriba (relieve o máscaras) para comparar con las láminas sin abrir el juego.

En un móvil se dibuja menos de todo (anillos de 96 celdas en vez de 128, árboles en malla hasta 300 m en vez de 520,
20 000 matas de hierba en vez de 70 000).

## SAB-002 y la regla de los edificios

- Su exterior (tres niveles de detalle, 4 + 5,5 MB) solo se trae al acercarse a menos de 1 500 m (el radio medio de la
  lámina 09); hasta entonces se ve su bulto de tres árboles.
- Se anda por sus rampas y terrazas con el plano de la escuela, puesto en su sitio (`PLANO_SAB002`).
- **Puertas** (`PUERTAS_SAB002`): la principal, en el suelo al sur (el aro naranja), y una alrededor de cada sala cerrada,
  en su terraza. El botón naranja dice «Entrar»; dentro, «Salir» devuelve a donde se entró, o a la puerta principal si
  se llegó por el Mapa.
- Cada sala (química, física, biología, biblioteca, observatorio) es una escena aparte (`escena-interior.ts`): dentro no
  se dibuja nada del exterior y fuera no se dibuja nada de dentro. En el Mapa están en «Interiores».
- Sale de la tabla común `CATALOGO_EDIFICIOS` (`adapters/three/catalogo-edificios.ts`): un edificio nuevo es una entrada
  allí, marcar `hecho` en `EMPLAZAMIENTOS` y sus puertas en `domain/edificios.ts`.

## Barrera

La tormenta de polvo del borde (`protecciones.ts`, `sab-map`): un cuadrado de esquinas redondas de 3,76 km de medio lado
(caben las esquinas del mapa) y un techo a 1 400 m para verlo entero volando.

## Tandas

1. **2026-12-25, primera**: relieve, agua, cielo, flora, SAB-002 y registro. Con una vuelta de realismo: nubes, sombra de
   los árboles, follaje con claros y bordes rotos, agua turbia en los humedales y verde más natural en las lluvias.
   Comprobado en vivo: salir nadando del lago, cruzar el río, el tronco del baobab como pared, la barrera, la puerta y
   las salas; 30 fps en un portátil con gráfica integrada (Intel HD 620).

Lo que queda está en [pendientes.md](../pendientes.md) (sección SM).

## Diferencias con el dossier

- El dossier pedía modelar el terreno en Blender. Aquí el relieve es una función del juego horneada a un archivo: pesa
  2 MB, se pisa exactamente lo que se ve y se retoca cambiando números. Los originales de Berón no se tocan.
- Los 8 × 8 km, los radios de detalle y los emplazamientos son las hipótesis del dossier; se cambian en `sab-map.ts`.
- La sabana del Serengeti (`s1-segunda-area.ts`) ya no se abre desde el mapa del mundo; su código y sus guardas siguen
  ahí hasta que Berón diga si se retira del todo.
