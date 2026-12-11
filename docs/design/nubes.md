# Nubes de los santuarios 1 y 3 (D8, T29, 2026-12-08)

Berón (D8): «nubes en los santuarios 1 y 3.» Nubes reales para el clima de cada uno, baratas de dibujar en el móvil.
Dentro de la pirámide del 3 no hay nubes (es el espacio, D2): solo fuera de la montaña. **Desde D62 (2026-12-11) el 3 está
sobre las nubes** (abajo, «El 3 sobre las nubes»); la nave, sin nubes, pasa al santuario 2 (D61).

## Qué nubes y por qué (todas **reales**, con su fuente en `modules/nubes/data/nubes.ts`)

| Santuario | Nube | Dónde | Por qué / fuente |
|---|---|---|---|
| 1 · Antártida | **Estratocúmulos** | Capa rota a 1 150–1 390 m (desde T39, por el globo de 944 m): 22 celdas de 450–800 m con cielo entre ellas | Las nubes bajas son las más frecuentes en la costa antártica y el océano Austral (Bromwich et al. 2012, *Rev. Geophys.* 50, RG1004); bancos de elementos redondeados con huecos (Atlas Internacional de Nubes de la OMM) |
| 1 · Antártida | **Altoestratos** | 6 láminas gris azuladas de 1,1–1,6 km a 2,2–2,5 km | Nube media de los frentes del océano Austral; en las regiones polares el piso medio va de 2 a 4 km (OMM, «Levels») |
| 3 · Karakórum | **Lenticulares** (altocúmulos lenticulares) | 3 lentes apiladas sobre la cumbre, algo al este | Ondas de montaña a sotavento: lentes lisas, a veces apiladas, quietas mientras dura el viento (OMM, «Lenticularis», «Orographic influence on the leeward side») |
| 3 · Karakórum | **Nube estandarte** | Pegada a la cumbre por el este, 300 m a favor del viento, más gruesa cuanto más lejos | Se forma a sotavento de cumbres empinadas (Schween et al. 2007, *ACP* 7, 2047; Voigt y Wirth, Maguncia) |
| 3 · Karakórum | **Cúmulos orográficos** | 5 en la ladera oeste (barlovento), a 170–330 m de la cumbre y 18 m sobre el suelo | El aire forzado a subir por la ladera se condensa (OMM, «Orographic influence on the windward side») |

- **Viento del oeste en el 3**: las perturbaciones del oeste traen la nieve del Karakórum en invierno (Kapnick et al.
  2014, *Nature Geoscience* 7, 834): barlovento al oeste, estandarte y lentes al este.
- **Escala**: el 1 es de tamaño real (1 m = 1 m); en el 3 las nubes van a la escala de la montaña (1 m de altura = 9 m
  reales, `data/bioma-island.ts`): la lente más baja a 75 m sobre la cumbre (≈ 700 m reales).
- **Quietas en el 3, a la deriva en el 1**: las del 3 están ancladas a la cumbre (lentes y estandarte no se mueven
  mientras sopla el viento); las del 1 son un mosaico de 6 km que se repite alrededor de ella y deriva a 4 m/s (nuestro).
- **Sobre todo lo que ella alcanza** en el 1: el globo (656 m desde T27), el cielo de las alfombras sobre él (665 m), las
  copas y la vista del mapa (420 m): base a 1 150 m (T39: el globo cabeza de pulpo mide 944 m) (la prueba lo mide contra el globo tal como se construye).

## El 3 sobre las nubes (D62, T62, 2026-12-11)

Berón: «sanctuary3 debería ser temática de aire, de modo que pasa a desarrollarse sobre las nubes, así que quitamos el
interior de la montaña y pasamos los pisos a sus propias nubes, y los edificios árbol y demás estructuras que veo sobre el
mar también deben migrarse a nubes». Datos en `data/nubes.ts` (`SOBRE_LAS_NUBES`, `cieloSobreLasNubes`), formas en
`domain/nubes.ts` (`cumuloBajoPiso`, `bancosAlrededor`, `marDeNubes`), los pisos en
[`aerial-sanctuary/data/pisos-nube.ts`](../../src/modules/aerial-sanctuary/data/pisos-nube.ts).

| Qué | Nube (real) | Cómo | Fuente / etiqueta |
|---|---|---|---|
| Bajo cada piso (20) | **Cúmulo** (mediocris) | Cima plana justo bajo el suelo del piso (la cima es un disco que se anda alrededor del piso), cuerpo de bultos de todos los tamaños a toda la hondura, base plana y gris; 70–95 m de hondo (0,6–0,9 km reales a la escala 1:9 de la montaña) | OMM, «Cumulus», «Mediocris»; que sostenga un piso, **ficción** |
| El mar | **Mar de nubes** (estratocúmulos vistos desde arriba) | El plano del mar se dibuja como la cima de la capa: blanco mate con lomas suaves (una textura de lienzo de 256 px que se repite cada 220 m, sin costuras) y 110 celdas de lomas bajas (≤ 9 m) lejos de las islas | OMM, «Stratocumulus» (desde avión); que el mar sea nubes, **ficción** |
| Alrededor de cada base | **Bancos** de estratocúmulo | Lomas pegadas al borde de cada casquete, plataforma, muelle y del glaciar, a 3 m de su cubierta (nunca la tapan) y ≤ 8 m sobre el mar; una cada ~45 m de borde (≤ 32 por base) | Igual; **nuestro** |

- **Lo más barato que se ve bien** (decidido aquí): no se cambia la física del mar ni se construyen nubes «sólidas»; el
  mar es el mismo agua con otro material (cero llamadas nuevas) y todas las nubes nuevas van en **la misma malla
  instanciada** que las del Karakórum: **1 llamada** para todo el cielo (~250 + 300 + 36 instancias, ~85 000
  triángulos), más 1 llamada de las cimas planas de los pisos (`adapters/three/s3-pisos-nube.ts`: los discos fundidos,
  ~40 triángulos por piso). A cambio, la nave (esfera, cedros, centro galáctico, murales) ya no se construye en el 3.
- **Si ella cae a las nubes** (decidido aquí): andando no cae: el borde de la nube de un piso la para como el de una
  isla (no se salta más de 10 m, `montana.ts` `dropLimit`); si toca el mar de nubes (bajando de una isla o posándose
  volando sobre él), **«Volar» se lanza solo** y la levanta (`aerial-sanctuary.ts` `frameFree`; el mar de nubes no
  sostiene a nadie, las nubes de los pisos sí).
- Las clases de elementales siguen «sobre el mar» (ahora, sobre el mar de nubes).

## Dibujo (barato)

`adapters/three/nubes.ts` (`Nubes`, `nubesS1`, `nubesS3`); forma pura en `modules/nubes/domain/nubes.ts` (celdas,
lentes, estandarte, orográficas, el mosaico que se repite: `wrapAround`).

- Cada santuario: **1 malla instanciada = 1 llamada de dibujo**; cada bocanada es una instancia de un mismo elipsoide de
  **140 triángulos** (esfera de 14 × 6), opaco, **sin transparencias** ni texturas.
  - Santuario 1: 144 instancias = **~20 200 triángulos** (medido en vivo, con y sin nubes en la misma vista: +1 llamada, ~+20 000 triángulos).
  - Santuario 3: 36 instancias = **~5 000 triángulos** (medido: +1 llamada, +5 040 triángulos); en la raíz `fuera`, así
    que dentro de la montaña no se dibujan.
- Luz: Lambert con las luces de la escena (en el 1, el día, el atardecer y la noche las tiñen solas) más un brillo propio
  (`glow`, la luz que dispersa una nube) por el gris de cada bocanada: su base es gris y nunca negra como una piedra; de
  noche el brillo baja con la luz del cielo (`update(dt, camera, hemi.intensity / 1.4)`).
- Niebla propia: en el 1 la del suelo acaba a 1,4 km; las nubes la usan a un tercio de la distancia (`fogScale` 0,33) y
  se funden con el color del cielo hacia los ~4 km en lugar de desaparecer o recortarse.

## Pruebas

`modules/nubes/domain/nubes.test.ts` (capas deterministas, entre su base y su techo, planas, con cielo entre celdas
también al repetirse; lentes sobre la cumbre y a sotavento; estandarte a sotavento, pegado a la cumbre y creciendo;
orográficas a barlovento y separadas del suelo) y `data/nubes.test.ts` (fuentes; el 1 en los pisos polares de la OMM y
sobre los 420 m; el 3 con viento del oeste, todo junto a la cumbre y lejos de la nave; ≤ 160 y ≤ 60 instancias; D62: el
cúmulo bajo cada piso con su cima bajo el suelo y 70–95 m de hondo, los bancos y las lomas del mar bajos y fuera de las
cubiertas, ≤ 1 000 instancias en total).

## Capturas

![Santuario 1: estratocúmulos y altoestratos de día, al atardecer y de noche](../screenshots/s1t29-nubes-antartida.jpg)
![Santuario 3: lentes sobre la cumbre, estandarte al este y cúmulos orográficos al oeste](../screenshots/s3t29-nubes-karakorum.jpg)
![Santuario 3 (D62): los pisos sobre sus nubes, vistos desde la explanada de la montaña](../screenshots/s3t62-pisos-en-nubes.png)
![Santuario 3 (D62): el muelle aéreo y su edificio-árbol sobre el mar de nubes, con sus bancos](../screenshots/s3t62-base-sobre-mar-de-nubes.png)
![Santuario 3 (D62): volando a un piso (la plataforma de tripulación sobre el mar de nubes) y andando en la cima de Ciencias](../screenshots/s3t62-volar-y-andar.png)

## Pendiente

- El tiempo no cambia: siempre el mismo cielo (sin días cubiertos, ventisca ni cielo despejado).
- El 3 no tiene día y noche (su cielo es fijo); las nubes tampoco.
- Desde muy cerca (en vuelo dentro de una nube) las bocanadas se ven por dentro como nada: no hay niebla de nube. En el
  3 los vuelos rozan el cuerpo de la nube de un piso (su bola de vuelo es la de su cima).
