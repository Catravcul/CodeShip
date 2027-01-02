# La glicinia, árbol de referencia de los árboles colosales del santuario 3

Investigación para T7 ([plan-2026-12-07.md](../plan-2026-12-07.md)), 2026-12-07. Pedido de Berón: «debes investigar el
árbol de referencia al detalle para reconstruirlo»; antes, 2026-11-28: «un estilo más similar al wisteria». Diseño que
sale de aquí: [santuario3-estructura.md §4](../design/santuario3-estructura.md) y
`src/modules/aerial-sanctuary/data/arboles-colosales.ts` (`GLICINIA`).

## Qué es

*Wisteria floribunda* (glicinia japonesa, *fuji*), leguminosa trepadora y leñosa. Con los años se enrosca en sí misma y
su tallo se vuelve un **tronco** que puede sostenerse solo o formarse como un **arbolito** (en jardinería, «estándar»).
La de referencia es la **Gran Glicinia (大藤) de Ashikaga** (Tochigi, Japón).

## Medidas reales, con fuente

| Qué | Medida | Fuente |
|---|---|---|
| Edad de la Gran Glicinia | ~150 años; monumento natural de Tochigi | [Ashikaga, turismo](https://ashikaga-kankou.jp/en/spot/flower_park); [tabi-mag](https://tabi-mag.jp/ashikaga-ohfuji/) |
| Su emparrado | 600 tatamis (~1000 m²), sostenido por 3 glicinias | [Ashikaga, turismo](https://ashikaga-kankou.jp/en/spot/flower_park) |
| **Tronco** de cada una (1994, al trasplantarlas 20 km) | **Ø 1 m, 3,6 m de perímetro**; ramas y raíces en 600 m²; hoy ~1000 m² cada una | [nippon.com, Tsukamoto Konami](https://www.nippon.com/es/people/e00096/) |
| Forma del tronco viejo | «acanalado y musculoso», corteza **gris**; se enrosca **en sentido horario** (*W. sinensis*, al revés) | [UConn Plant Database](https://plantdatabase.uconn.edu/detail.php?pid=548); [Wikipedia, *W. floribunda*](https://en.wikipedia.org/wiki/Wisteria_floribunda) |
| Altura que trepa | 9 m (30 ft) o más; tallos de más de 30 m sobre sus apoyos | [Wikipedia](https://en.wikipedia.org/wiki/Wisteria_floribunda); [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/wisteria/wisteria-floribunda/) |
| Hoja compuesta | 25–38 cm (10–15 in), 11–19 folíolos de 4–6 cm | [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/wisteria/wisteria-floribunda/); [Wikipedia](https://en.wikipedia.org/wiki/Wisteria_floribunda) |
| **Racimo** | 13–25 cm de ordinario; 20–50 cm (8–20 in); **'Rosea' ('Honbeni'), rosa pálido con la punta púrpura, hasta 46 cm** (18 in); 'Macrobotrys' 1 m; los viejos de Kameido 0,9–1,2 m y de Ushijima más de 1,5 m | [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/wisteria/wisteria-floribunda/); [UConn](https://plantdatabase.uconn.edu/detail.php?pid=548); [Wikipedia](https://en.wikipedia.org/wiki/Wisteria_floribunda) |
| Orden de la floración | **De la base a la punta** del racimo (en *W. sinensis*, todas a la vez) | [UConn](https://plantdatabase.uconn.edu/detail.php?pid=548); [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/wisteria/wisteria-floribunda/) |
| Rosas en Ashikaga | Las glicinias florecen por colores: **rosa pálido (薄紅) primero**, luego púrpura, blanca y amarilla | [tabi-mag](https://tabi-mag.jp/ashikaga-ohfuji/) |
| Vainas | 8–15 cm, aterciopeladas | [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/wisteria/wisteria-floribunda/) |
| Forma de árbol | Se puede formar como arbolito exento («estándar») | [UConn](https://plantdatabase.uconn.edu/detail.php?pid=548) |
| **Grosor de las ramas** | Regla de Leonardo: al ramificarse se conserva el área, Σ dᵢ² = d² (exponente entre 1,8 y 2,3 en árboles reales) | [Eloy 2011, *Phys. Rev. Lett.* 107, 258101](https://arxiv.org/pdf/1105.2591) |

## Lo que se ve en la referencia (lo que faltaba en los árboles de antes)

1. **El tronco cambia de ancho**: grueso y acampanado abajo, se adelgaza hacia arriba; está hecho de varios tallos
   enroscados entre sí, así que su sección es lobulada (acanalado, «musculoso»), no un cilindro.
2. **Pocas ramas principales y muy gruesas** salen de donde el tronco se abre; **suben más alto que el tronco** y luego
   se arquean y **caen**: la altura total la dan las ramas.
3. **Mucho follaje** (hojas compuestas grandes) y **racimos colgantes** muy densos; en la Gran Glicinia, el techo de
   flores tapa casi todas las ramas.
4. Racimos **rosas** en las variedades 'Rosea'/'Honbeni' y 'Usubeni': rosa pálido arriba (las flores abiertas, de la
   base) y más oscuro, casi púrpura, en la punta (los botones).

## Proporciones medibles para el juego (nuestras, a partir de lo real)

Los árboles colosales miden de ~450 a ~610 m (la pirámide); ninguna glicinia real es así, así que se toman **las
proporciones**, no las medidas (ficción):

| Proporción | Valor del juego | De dónde |
|---|---|---|
| Ancho del tronco en el fondo del lago / en la horquilla | **≥ 1,8** (≈ 2) | tronco acampanado y acanalado (UConn) |
| Tallos enroscados del tronco | **3**, en sentido horario, ~0,9 vueltas hasta la horquilla | se enrosca en sentido horario (Wikipedia, UConn) |
| Altura de la horquilla (donde se abre el tronco) | **22 %** de la altura total | la referencia: tronco corto, ramas largas |
| Ramas principales (brazos) | **6** (2 por tallo); grosor por la regla de Leonardo: d/√3 por tallo y d/√3/√2 ≈ **0,41 d** por brazo | Eloy 2011 |
| Ramas secundarias | 4–6 por brazo, 0,5–0,6 del grosor del brazo donde nacen (Leonardo con 3 hijas), suben un poco y caen | regla de Leonardo; porte colgante |
| Lo más alto | las **ramas**, a **8 m del techo** (Berón 2026-12-07); el tronco acaba al 30 % | pedido de Berón |
| Racimo / ancho del tronco en la horquilla | real: 0,46 m / 1 m; juego: **racimos de 9 a 16 m** con troncos de ~30–40 m en la horquilla (≈ 0,3–0,5) | 'Rosea' 46 cm, tronco Ø 1 m |
| Racimo / hoja | real 46 / 25–38 cm (≈ 1,2–1,8); juego: matas de hoja de 6–10 m y racimos de 9–16 m | Trees and Shrubs Online |
| Color | **todos los racimos rosas** ('Honbeni': rosa pálido con la punta púrpura) | Berón 2026-12-07 «creo que todas eran rosa» |
| Corteza | gris parda | UConn |

## Cómo se construye (Cold Sanctuary)

Como en Unity (`Assets/Scripts/World/CubeTree.cs`, `Build`): «tronco: bloques apilados que se estrechan, con un leve
giro» y «cada rama es una cadena de bloques que sube y se abre». Aquí cada tallo, brazo, rama y ramilla es una
**cadena de bloques de tamaños distintos, cada uno girado** sobre su eje y en la dirección de su tramo.

## Pendiente de ver con Berón

No se pudieron descargar fotos para ponerlas junto a las capturas (el proxy no deja bajar imágenes de Wikimedia): la
comparación se hizo con estas medidas y con las fotos vistas en la búsqueda. Si Berón tiene en mente otra glicinia
concreta (p. ej. la de Kawachi Fujien), basta con cambiar las proporciones de `GLICINIA`.
