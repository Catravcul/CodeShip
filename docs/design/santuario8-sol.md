# Santuario 8: el Sol (D167, T125)

Una civilización de plasma sobre la fotosfera. Decisión: [plan-2026-12-15.md](../plan-2026-12-15.md) D167; los
hechiceros del nivel más alto: [hechiceros-avanzados.md](hechiceros-avanzados.md). La primera misión del juego (D168,
T126): bajar al centro del Sol, el pozo que parece el universo y la llegada a la Tierra como humana (§9). **La partida
nueva empieza aquí**: la portada elige el 8 si no hay partida que continuar.

Código: dominio `src/modules/sol/` (puro, con pruebas), dibujo `src/adapters/three/ofanim.ts` y `sol-region.ts`, burbujas
`src/ui/burbujas.ts`, entrada `src/santuario-sol.ts` (nivel 8 de la portada, `levels.ts` id `sol`).
Capturas: [portada](../screenshots/s8-portada.png), [charla](../screenshots/s8-charla-grupo.png),
[cúpula de plasma](../screenshots/s8-cupula-plasma.png), [mancha](../screenshots/s8-mancha.png),
[umbra y acogida](../screenshots/s8-umbra-acogida.png), [el pozo, ya humana](../screenshots/s8-pozo-universo.jpg),
[la llegada a la Tierra](../screenshots/s8-llegada-tierra.jpg), [la región 13664](../screenshots/s8-region-13664.jpg), [la fotosfera como plasma](../screenshots/s8-fotosfera-plasma.jpg).

## 1. Las capas del Sol (real, con fuente) — `data/capas.ts`

| Capa | Dónde | Temperatura | Lo que dice | Etiqueta |
| --- | --- | --- | --- | --- |
| Núcleo | 0–25 % del radio | 1,571 × 10⁷ K en el centro; 2,477 × 10¹¹ bar; 1,622 × 10⁵ kg/m³ | La fusión (cadena protón-protón): el motor | real (NASA Fact Sheet, MSFC) |
| Zona radiativa | 25–70 % | 7 → 2 millones de °C | La luz tarda ~170 000 años en cruzarla; en su techo, la tacoclina | real (MSFC, NASA) |
| Zona convectiva | 70–100 % | 2 millones °C → 5 772 K | Hierve: gránulos (~1 000 km, ~20 min, > 7 km/s) y supergránulos (~35 000 km) | real (MSFC) |
| Fotosfera | ~100 km (MSFC; NASA dice ~400) | 5 772 K; umbra de las manchas ~3 700 K | La superficie visible, plasma sin suelo | real |
| Cromosfera | ~2 000 km | 6 000 → 20 000 °C | Rojiza (H-alfa) | temperatura real; grosor licencia |
| Transición | fina | 20 000 °C → 2 millones | Se calienta de golpe | real (NASA, sin grosor) |
| Corona | millones de km | ~2 millones °C | Viento solar | real |
| Protuberancias | 10 000–100 000 km | 5 000–10 000 K, 10⁹–10¹¹ e/cm³, 3–30 G | Plasma suspendido por el campo magnético, días o meses | real (Labrosse 2010, Mackay 2010, NASA) |

Fuentes en `data/fuentes.ts`. `capaEn(r)` da la capa de un radio y `recorridoAlNucleo()` los tramos de la superficie al
centro (para T126).

## 2. El ofan (fase 1: la imagen de Berón) — `domain/ofan.ts`

Berón, 2026-12-16: «créalo tal cual aparece en la imagen, idéntico, las alas serían de fuego y los anillos serían
estáticos», y «a tamaño de elefante». La imagen: un ojo grande en el centro, bandas llenas de ojos que se cruzan como
órbitas, un aro que las envuelve y alas alrededor. Lo que pidió además: más anillos, como órbitas cuyas puntas forman una
estrella de ocho puntas, los ojos **en medio** de los anillos (no encima) y que el ofan tenga frente y espalda.
Cambia lo de D167: ahora tiene alas (de fuego) y los anillos no giran.

- **Ojo central**: una esfera entera en su **cuenca almendrada** de piel (la abertura no se cierra: sin párpado).
- **Cuatro anillos-órbita**: bandas planas elípticas con los ejes mayores a 0°, 45°, 90° y 135° en el plano del frente:
  sus ocho puntas forman la **estrella de ocho puntas** (`puntasEstrella`). Cada una se inclina sobre su eje mayor y se
  adelanta o se atrasa un poco: se cruzan en 3D sin cortarse (en el cruce, sus líneas medias a casi un ancho de banda) y
  sin tapar la cuenca del ojo central (el frente queda libre). Medidas buscadas por ordenador, en `FORMA`.
- **El aro**: una banda circular de cara al frente que envuelve las órbitas.
- **Ocho alas de fuego** detrás del aro, como en la imagen: dos arriba, dos a cada lado (arriba y abajo) y dos abajo;
  cada una, un abanico de nueve plumas de llama con dos ojos.
- **Los ojos**: en medio de la banda (la banda pasa por su mitad; asoman por una abertura almendrada con su reborde) y con
  **un iris en cada polo**: miran por delante y por detrás. 14 + 13 + 12 + 14 en las órbitas, 28 en el aro, 16 en las alas
  y el central: 98.
- **Cada ojo** es independiente (`nervios: 0`) y es una esfera completa de **tres capas concéntricas**: núcleo negro
  (radio 0,4, lo absorbe todo, como un agujero negro), iris de color (0,72) y capa blanca (1). Todos los iris de un
  individuo tienen su color: así se ve que es uno.
- **Tamaño de elefante** (`ELEFANTE`, real: Larramendi 2016; Wikipedia): el aro mide la alzada de un elefante africano
  (3,4 m, talla 1,7) y con las alas, su largo (~6,5 m). Los miembros, de 3,2 a 3,8 m de aro.
- `faltasOfan(f)` lo comprueba para todo ofan de la escena, Doménica incluida (`data/escena.test.ts`): cuatro órbitas en
  estrella, dentro del aro, sin tocar el ojo central ni taparle el frente, sin chocar entre ellas, quietas, ocho alas,
  talla de elefante y los ojos.
- Queda (fase 2, L3): que las órbitas se muevan y el aro gire como una cuerda de saltar, si Berón lo pide.

## 3. El motor — `domain/motor.ts`

Sus ojos absorben lo que radia el plasma, σT⁴ por m² (real: ~6,3 × 10⁷ W/m² a 5 772 K), por la sección de cada ojo y lo
que absorbe cada capa (ficción), más la presión (ficción). Con esa potencia recrean su entorno: si pasa de
`POTENCIA_VISION_W` (ficción) **ven en todas direcciones a la vez**; si no, una parte, y se les apagan hilos. En la umbra
de una mancha (~3 700 K) ven ~la mitad: la línea de lugar lo dice («ves el 48 % de tu entorno»).

## 4. La mente por hilos y la charla — `domain/hilos.ts`, `data/frases.ts`

- Un **hilo** por anillo y otro por el ojo central, cada uno con su tema (edificio, memoria, compasión, paciencia,
  amistad, autocuidado, constancia, valor, razonamiento) y su ritmo: piensan varias cosas en paralelo.
- **Charla** (`charla`): todos hablan a la vez; cada uno con 2–3 hilos, cada hilo hacia alguien distinto del grupo (o
  hacia fuera si le sobra uno). Si Doménica se acerca (< 45 m) cada uno le dedica un hilo de acogida sin dejar de hablar
  con los otros. Nadie repite lo que dice otro hilo en ese momento.
- En pantalla (`ui/burbujas.ts`): una burbuja por hilo con «Nombre · hilo n», del color de sus iris y unida a quien
  habla por un hilo fino: se ve que es uno y parece varios. `repartir` las coloca sin que se pisen entre la línea de
  lugar y el mando (las que no caben esperan); solo habla en burbujas el grupo más cercano (< 140 m) y quien está en
  pantalla.

## 5. Los edificios de plasma (pendientes, L4) — `domain/edificio.ts`, `data/escena.ts`

**Fuera de la escena desde L4** (Berón: «las edificaciones de ophanim quedan pendientes»). Se guardan sus datos y la
regla: hechiceros del nivel más alto (quarks y energía nuclear, ficción) que construyen como el Sol hace sus
protuberancias, con arcos de campo magnético; **se sostienen si β = n·k·T / (B²/2μ0) < 1** (real), con el plasma de una
protuberancia quieta (10¹⁶ m⁻³, 8 000 K) y 5–25 G. Formas: cúpula, nave y torre. Cuando vuelvan, a escala real
(10 000–100 000 km).

## 6. La escena: la región activa 13664 a escala real (L4) — `data/region-activa.ts`, `adapters/three/sol-region.ts`

- **Qué región (real)**: la AR 13664 (mayo de 2024; NOAA SWPC): ~15 diámetros terrestres de ancho, la que dio la
  tormenta geomagnética G5 del 10–11 de mayo y la fulguración **X5.8** del 11 de mayo. Diez manchas en metros reales
  (`MANCHAS`: la cabeza, el par delta con su línea neutra, la grande de 9 000 km con umbra de 6 000, la cola y poros),
  cada una con su polaridad. Todo en metros: 1 m del juego = 1 m del Sol.
- **El Sol es blanco (real)**: su luz suma todos los colores (pico en el verde-azul) y se ve blanca desde el espacio; el
  amarillo o el rojo son de la atmósfera de la Tierra al atardecer. La fotosfera se dibuja blanca (`COLOR_SOL`).
- **Dibujo a escala**: origen flotante (el dibujo se mueve con Doménica) y dos pasadas: lo lejano (fotosfera, cielo,
  espículas, bucles, lluvia, la columna guía) con su propia cámara de 500 m a 4·10⁹ m, y luego lo cercano (los ofanim).
  La fotosfera es un disco que sigue a la cámara hasta el horizonte real; la curvatura es la del radio solar
  (6,957·10⁸ m): a 60 000 km de altura el horizonte cae lo que caería de verdad.
- **Fotosfera** (L5, Berón: «se ve plana, como un suelo»): granulación blanca (gránulos de ~1 300 km con los bordes
  curvos que ondulan, calles más templadas, vida acelerada a 2 min), puntos brillantes de la red, manchas con umbra
  (puntos umbrales) y penumbra de filamentos; la **fulguración** enciende dos cintas a los lados de la línea neutra del
  par delta y una arcada de 16 bucles (ciclo de 240 s, licencia). Para que se vea plasma y no suelo:
  - **Relieve**: cada gránulo es una cúpula que se hunde en sus calles (120 km en el dibujo; real ~100–200 km,
    `FUENTE.relieveGranulos`). Como el plasma brilla solo, no hay sombra: lo que le da forma es el **oscurecimiento
    hacia el borde** real, I(μ) = I₀ (0,4 + 0,6 μ) (`FUENTE.oscurecimientoBorde`): una ladera vista de canto se ve
    más oscura y cálida, y por lo mismo toda la fotosfera se oscurece y enrojece hacia el horizonte.
  - **Flujo**: dentro de cada gránulo el plasma sale del centro hacia el borde, con una textura que se mueve; de cerca,
    hilos brillantes de turbulencia que se rompen y se rehacen (licencia: por debajo de lo que resuelven los telescopios).
  - **Velos** (`VELOS`): tres capas translúcidas a su altura, cada una con su movimiento, que dan profundidad al volar
    (paralaje): la bruma caliente del techo de la fotosfera a 120 km, las fibrillas H-alfa de la cromosfera a 1 800 km
    peinadas por el campo desde las manchas (`FUENTE.fibrillas`) y un velo rosado a 3 500 km. Se ven desde encima (cada
    una con su disco hasta su horizonte, borde difuminado), se desvanecen al cruzarlas y desde muy alto.
- **Espículas** (De Pontieu 2007, real): chorros de ~500 km de ancho y hasta ~10 000 km de alto sobre la red de
  supergránulos, en la GPU (rejilla de 80×80 que sigue a la cámara), rojizas (H-alfa).
- **Bucles coronales** (Reale 2014, real): tubos de 300–800 km de radio de la cabeza a la cola, tenues, en el
  ultravioleta que ven los ojos de un ofan; se desvanecen cuando la cámara se mete entre ellos.
- **Lluvia coronal** (Antolin y Rouppe van der Voort 2012, real): gotas de 310 × 710 km cayendo por los bucles a 70 km/s
  (×20 en el dibujo para que se vea); se ocultan a menos de 5 000 km de la cámara.
- **Grupos**: cinco (constructores, memoria, clase de quarks, acogida, los que descansan sobre la mancha grande), 18
  ofanim a decenas de miles de km unos de otros, en corro; Doménica empieza junto a la acogida.
- **Doménica** vuela con el **mando compartido** (`GamePad.use`): «Volar» hacia donde mira, **A** sube, **X** baja,
  **L/R** marchas ×1/×3/×6/×9 = 30 m/s, 3 km/s, 60 km/s y 600 km/s (`VUELO_MARCHAS`, ficción; la vertical, 0,6×). Altura
  entre 300 km y 150 000 km de la fotosfera. «−» **Mapa** (manchas, el punto de descenso, los grupos, «Toda la región
  activa» y **Personajes**; «Ir» hace cualquier viaje en ~8 s), la **Vista** (3.ª o 1.ª persona), los **Ajustes** y
  las **Misiones** (§9). Arriba dice la capa y la distancia a la fotosfera.
- **Rendimiento**: ~12 llamadas de dibujo en total (región y ofanim), ~0,8 M triángulos; resolución dinámica.

## 7. El modelo del ofan — `adapters/three/ofanim.ts`

Cuatro mallas instanciadas para todos (las bandas con la cuenca, las alas, los ojos centrales y los demás ojos): 8
llamadas de dibujo en toda la escena. Las bandas, de oro viejo con su borde oscuro, una abertura almendrada por ojo y el
reborde claro alrededor. Los ojos: la capa blanca (marfil, con venitas hacia el iris) se abre en la córnea, que deja ver
el iris hundido con paralaje, con sus fibras, su collarete y su anillo oscuro; el iris se abre en la pupila, el núcleo
negro, que solo deja un hilo de luz en su borde; brillo húmedo en la córnea. Las alas: plumas de llama cuyo fuego corre
de la raíz a la punta, blanco y amarillo en el corazón, naranja y rojo en el borde. La luz viene de abajo (la fotosfera).
Doménica mira con su frente hacia donde vuela (en 3.ª persona se le ve la espalda: los iris de detrás).
Capturas: [fase 1](../screenshots/s8-ofan-fase1.jpg), [de cerca](../screenshots/s8-ofan-fase1-cerca.jpg).

## 8. Lo que usa la misión

- `PUNTO_DESCENSO` (`data/escena.ts`): sobre el centro de la umbra de la mancha grande, a 300 km (prueba); se entra con X
  a menos de 0,6 umbras de su centro. Está en el Mapa (categoría «Misión»).
- `recorridoAlNucleo()` y `capaEn()` (`data/capas.ts`): las capas que se cruzan, con sus profundidades y números.
- `motor(f, { temperaturaK, presionBar })`: lo que ve un ofan a cada temperatura y presión (bajando, en todas direcciones).
- El gancho de pruebas `window.codeshipSol` (`poner`, `vista`, `ir`, `irA`, `pos`, `info`; y de la misión `mision`,
  `etapa(n)`, `bajar(prof, x, z)`, `abrirMisiones`, `irEtapa`, `saltar`, `trans`, `humana`).

## 9. La primera misión: del Sol a la Tierra (D168, T126)

Berón: «El juego de Codeship comienza en el santuario 8 con la misión de ir al centro del Sol. Doménica era un ser del
Sol (una ofanim). Un día va hasta el núcleo y allí encuentra un pozo que parece el universo; entra y aparece en la Tierra
transformada en humana.»

- **La partida nueva empieza en el 8**: `levels.ts` `FIRST_LEVEL = "sol"` y `level.ts` `firstPick` (con pruebas): sin
  partida que continuar la portada elige el Sol; con una, la suya («Continuar»), como siempre. El selector sigue igual y
  las partidas guardadas no se tocan (el 8 aún no guarda: I7).
- **En el sistema de misiones común**: la ventana «Misiones» de la guía (`ui/mission-guide.ts`, la misma del 1 y del 3)
  con el **«+» del mando**; la flecha arriba (al punto de descenso, en km reales) y el haz de luz sobre él. Su plano es un
  **corte del Sol** con sus capas, cada etapa numerada en su borde y la Tierra aparte, «por definir».
- **Las etapas** (`domain/mision.ts`, puro con pruebas; textos en `data/mision.ts`):

| # | Etapa | Se cumple | Dato |
| --- | --- | --- | --- |
| 1 | Vuela al punto de descenso (umbra de la mancha grande) | estar a < 30 m de él, por debajo de 45 m | umbra ~3 700 K (real, MSFC) |
| 2 | Baja (X) por la zona convectiva hasta la tacoclina | 208 710 km de hondo (30 % del radio) | real (MSFC) |
| 3 | Cruza la zona radiativa hasta el núcleo | 521 775 km (75 %) | real (MSFC) |
| 4 | Baja por el núcleo hasta el centro | 97 % del radio | 1,571 × 10⁷ K, 2,477 × 10¹¹ bar (NASA Fact Sheet) |
| 5 | Entra en el pozo que parece el universo | tocar su boca, en su turno | ficción |
| 6 | Aparece en la Tierra, ya humana | al acabar la cinemática | lugar por definir (Berón) |

- **Las reglas** (`avanzar`, `puedeBajar`, `profMaximaM`, `entraEnPozo`): van en orden; bajar dos capas de golpe cumple
  las dos; subir no deshace nada (se recuerda lo más hondo); la fotosfera no se abre hasta llegar al punto de descenso;
  no se baja más allá del centro (el pozo); en el pozo solo se entra en su turno, sobre su boca y tocándola.
- **El descenso** (modo «interior», `adapters/three/sol-interior.ts`): en el punto de descenso, X al fondo la mete en el
  Sol; con el mismo mando baja (X), sube (A; arriba del todo sale a la fotosfera) y se mueve en planta (120 m del eje).
  **Escala (licencia)**: el radio entero, 695 700 km, en 720 m (1 m ≈ 966 km): a ×1 son 2 min, a ×9 menos de medio. El
  plasma de alrededor cambia con la capa: la zona convectiva hierve en columnas que suben y bajan (naranja), en la
  radiativa la luz rebota en zigzag (amarillo pálido), el núcleo es blanco y destella (fusión). Dos velos marcan la
  tacoclina y el borde del núcleo; al cruzarlos un aviso lo dice. La línea de lugar: la capa, los km bajo la fotosfera
  (y el %), la temperatura (NASA, interpolada dentro de la capa: licencia) y cuánto ve. «Ir» de la guía la baja sola
  hasta la capa de su etapa (o de un salto con teletransporte); tocar el mando la devuelve.
- **El pozo** (ficción nuestra): en el centro mismo, un lago de 22 m con un borde de plasma blanco; su superficie es una
  ventana: según desde dónde se mire se ven estrellas, nebulosas violetas y azules y galaxias espirales, como un cielo
  infinito bajo ella.
- **El lago la absorbe** (cinemática de cámara `domenica-humana`, 13 s, con «Saltar»; [cinematicas.md](cinematicas.md)).
  Berón, 2026-12-16: «domenica no se transforma en humana en el lago estelar, al entrar es como que fuera absorbida por el
  lago y aparece directamente en el mundo humano con cuerpo humano». La ofanim baja hasta el lago y se hunde en él girando
  hasta desaparecer; el lago destella. Al acabar aparece ya humana en la Tierra y piensa «(¿Esto son… manos?)».
- **La llegada a la Tierra (provisional)**: un prado bajo cielo azul con un cartel «Punto de llegada provisional · por
  definir (Berón)» (`LLEGADA_TIERRA`). Anda con el joystick. En «Misiones» la misión sale hecha y queda un paso
  **«Sigue en el santuario 1, ya humana» (provisional)**: «Ir» empieza una partida nueva del 1 (`boot.ts` `goFromSun`), el
  juego humano de siempre.

**Queda (Berón, I5)**: dónde de la Tierra aparece y las misiones para llegar al santuario 1; guardar el progreso de la
misión con la partida del 8 (I7). En la Tierra el mando aún dice «Volar» y A/X (no hacen nada).

## Pendiente (Berón)

Protector y emblema del 8, sus dos partes (B), si las reglas de §6 de [reglas.md](reglas.md) (cadena alimenticia,
animales por persona, ×2) valen para una civilización de plasma, guardar la partida del 8 y los hechizos de los ofanim
en el grimorio: [pendientes.md](../pendientes.md) I7.
