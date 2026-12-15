# Santuario 8: el Sol (D167, T125)

Una civilización de plasma sobre la fotosfera. Decisión: [plan-2026-12-15.md](../plan-2026-12-15.md) D167; los
hechiceros del nivel más alto: [hechiceros-avanzados.md](hechiceros-avanzados.md). La misión al núcleo y la llegada a la
Tierra (D168) son de T126: aquí queda la escena preparada para ella (§8).

Código: dominio `src/modules/sol/` (puro, con pruebas), dibujo `src/adapters/three/ofanim.ts` y `sol-plasma.ts`, burbujas
`src/ui/burbujas.ts`, entrada `src/santuario-sol.ts` (nivel 8 de la portada, `levels.ts` id `sol`).
Capturas: [portada](../screenshots/s8-portada.png), [charla](../screenshots/s8-charla-grupo.png),
[cúpula de plasma](../screenshots/s8-cupula-plasma.png), [mancha](../screenshots/s8-mancha.png),
[umbra y acogida](../screenshots/s8-umbra-acogida.png).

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

## 2. El ofan (diseño nuestro sobre la tradición) — `domain/ofan.ts`

- **Ojo central**: una esfera entera, **sin párpado** (`parpado: false`).
- **Anillos** (2–4; en la escena, 3) que giran cada uno sobre su eje: **ruedas dentro de ruedas**. Los ejes se cruzan
  (≥ 30°: entrelazados) y cada anillo es más pequeño que el de fuera por más de su grosor y sus ojos, así giran
  cruzados sin tocarse (como un giroscopio). **Sin alas** (`alas: 0`).
- **Ojos de los anillos**: por cada sitio, uno en la cara de dentro que mira al ojo central y otro en la de fuera que
  mira afuera (la mitad y la mitad).
- **Cada ojo** es independiente (`nervios: 0`) y es una esfera completa de **tres capas concéntricas**: núcleo negro
  (radio 0,4, lo absorbe todo, como un agujero negro), iris de color (0,72) y capa blanca (1). Todos los iris de un
  individuo tienen su color: así se ve que es uno.
- `faltasOfan(f)` lo comprueba para todo ofan de la escena, Doménica incluida (`data/escena.test.ts`).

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

## 5. Los edificios de plasma — `domain/edificio.ts`, `data/escena.ts`

Hechiceros del nivel más alto (quarks y energía nuclear, ficción) que construyen como el Sol hace sus protuberancias:
arcos de campo magnético que nacen de un polo y vuelven por el otro. **Se sostienen si β = n·k·T / (B²/2μ0) < 1** (real);
sus edificios llevan el plasma de una protuberancia quieta (10¹⁶ m⁻³, 8 000 K) y 5–25 G. Formas: **cúpula** (arcos que se
cruzan arriba), **nave** (arcada de arcos paralelos) y **torre** (arcos anidados, cada uno más alto). Siete:
la Cúpula de los Hilos, la Nave de la Memoria, la Torre del Núcleo, el Arco de la Acogida, la Escuela de los Quarks, los
Puentes de la Paciencia y la Sala de la Constancia. Nadie atraviesa su plasma (`apartarDeArcos`, también en el vuelo).

## 6. La escena — `src/santuario-sol.ts`

- **Escala (licencia)**: 1 m = 25 km en planta (un gránulo de 40 m); el horizonte se curva con radio 3 600 m (~8 veces
  más que a escala) para que se vea esfera; los edificios miden 90–380 m (las protuberancias reales, 400–4 000 m a esta
  escala). Los ofanim (~3 m) no están a escala de la estrella (ficción).
- **Fotosfera**: shader de Voronoi con los bordes ondulados; cada gránulo nace, brilla y se apaga en 60 s (los ~20 min
  reales, acelerados); calles oscuras; red de supergránulos; dos manchas con umbra (con puntos brillantes) y penumbra de
  fibras radiales. Lejos se funde en bruma (sin moiré).
- **Cromosfera** (velo rojo en el horizonte) y **corona** (cielo con serpentinas nacaradas).
- **Grupos**: cinco (constructores, memoria, clase de quarks, acogida, los que descansan en la mancha), 18 ofanim que
  flotan en corro.
- **Doménica**, ofanim de iris lavanda, vuela con el **mando compartido** (`GamePad.use`): «Volar» (joystick) hacia donde
  mira, **A** sube, **X** baja, **L/R** marchas ×1/×3/×6/×9, «−» **Mapa** (edificios, manchas, el punto de descenso, los
  grupos y **Personajes**, con «Ir» volando por encima de lo que pisa la recta o de un salto si eligió teletransporte; la
  guía «El Sol por capas» encima), captura la **Vista** (3.ª persona por defecto; en 1.ª la cámara es su ojo central y no
  se ve a sí misma), inicio los **Ajustes**. «+» queda libre para las misiones (T126).
- **Rendimiento**: 10–13 llamadas de dibujo en total (anillos, 3 capas de ojos centrales y 3 de ojos de anillo
  instanciadas; un tubo fundido por edificio), ~0,4 M triángulos; resolución dinámica.

## 7. El modelo del ofan — `adapters/three/ofanim.ts`

Anillos de oro pálido iluminados desde abajo (la luz viene de la fotosfera). Las capas del ojo se leen por translucidez:
la blanca deja ver el iris en el centro y brilla en el borde (fresnel); el iris deja ver el núcleo negro, que solo deja un
hilo de luz en su borde. Diseño original: no copia ninguna obra.

## 8. Lo que queda preparado para T126

- `PUNTO_DESCENSO` (`data/escena.ts`): en el centro de la umbra de la mancha grande, libre de plasma (prueba); está en el
  Mapa (categoría «Misión»).
- `recorridoAlNucleo()` y `capaEn()` (`data/capas.ts`): las capas que se cruzan, con sus profundidades y números.
- `motor(f, { temperaturaK, presionBar })`: lo que ve y piensa un ofan a cada temperatura y presión (en el núcleo, de
  sobra).
- El gancho de pruebas `window.codeshipSol` (`poner`, `vista`, `ir`, `irA`, `pos`, `info`).

## Pendiente (Berón)

Protector y emblema del 8, sus dos partes (B), si las reglas de §6 de [reglas.md](reglas.md) (cadena alimenticia,
animales por persona, ×2) valen para una civilización de plasma, guardar la partida del 8 y los hechizos de los ofanim
en el grimorio: [pendientes.md](../pendientes.md) I7.
