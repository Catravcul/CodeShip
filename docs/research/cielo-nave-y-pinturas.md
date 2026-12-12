# El cielo de la nave (sistemas cercanos, Vía Láctea, Sagitario A\*) y una pintura que sustituya a los incas

Investigación de la tarea **T5 cielo-pared** ([plan-2026-12-07.md](../plan-2026-12-07.md)), 2026-12-07. Pedido de Berón:

> «el sistema solar no es visible, ¿qué tal si volvemos a tener el sistema sobre una pared como antes? Y en las otras
> paredes creamos otros sistemas cercanos; tengo entendido que el sistema solar pertenece a otro más grande, ¿quizás es
> la vía láctea? ¿Qué hay en su centro? ¿Un agujero negro? Entonces se lo pondría en la punta de la pirámide»
>
> «tenemos los jeroglíficos, mayas, budas y unas como tablas que me parece que son de una civilización que no dejaba
> pinturas, se puede reemplazar por pinturas de otra civilización, ¿quizás persas? ¿chinas? ¿japonesas? Lo importante es
> mostrar pinturas relevantes del mundo que nos adentren en civilizaciones que existan o hayan existido»

Etiquetas: **real** (dato con fuente), **en desarrollo** (candidato o medida que la ciencia aún discute), **nuestro**
(decisión de dibujo). Lo que entra en el código está en `src/modules/aerial-sanctuary/data/cielo-nave.ts` y
`data/muros-nave.ts`, cada dato con su fuente.

## 1. Sistemas estelares cercanos

Respuestas cortas: sí, el Sol es una estrella de la **Vía Láctea**; en su centro hay un **agujero negro supermasivo**,
**Sagitario A\***, de unos 4 millones de masas solares, fotografiado por el Event Horizon Telescope en 2022.

### Elegidos (tres, uno por cara del techo)

| Sistema | Distancia | Estrellas | Planetas | Por qué |
|---|---|---|---|---|
| **Alfa Centauri** | A y B 4,34 años luz; Próxima 4,25 (la estrella más cercana) | A: G2V, 1,079 M☉, 1,223 R☉, 5748 K. B: K1V, 0,909 M☉, 0,864 R☉, 5154 K. Órbita A–B: a = 23,3 UA, e = 0,519, P = 79,76 años. Próxima: enana roja M, 0,122 M☉, a ~13 000 UA de A y B | **Próxima b** (real, 2016): a = 0,04848 UA, P = 11,185 d, ≥ 1,06–1,17 M⊕, en la zona habitable. **Próxima d** (real, 2022, confirmada 2025): a = 0,02881 UA, P = 5,123 d, ≥ 0,26 M⊕. **Alfa Cen A b** (en desarrollo, candidata JWST 2025): gigante de ~masa de Saturno a 1–2 UA de A. Próxima c: discutida, no se dibuja | El vecino más cercano: tres estrellas, un planeta en zona habitable y un candidato reciente |
| **Estrella de Barnard** | 5,96 años luz (la estrella aislada más cercana) | M4.0V, 0,160 M☉, 0,194 R☉, ~3300 K | Cuatro planetas confirmados en 2025 (b en 2024 con ESPRESSO; c, d y e con MAROON-X): d 0,0188 UA / 2,340 d / ≥ 0,263 M⊕; b 0,0229 / 3,154 / 0,299; c 0,0274 / 4,124 / 0,335; e 0,0381 / 6,739 / 0,193 (e ≤ 0,08) | Un sistema entero dentro de una órbita 10 veces menor que la de Mercurio: se puede dibujar **con la estrella a escala** |
| **Épsilon Eridani** (Ran) | 10,5 años luz | K2V, 0,82 M☉, 0,742 R☉, 5085 K, ~1000 millones de años | **Ægir** (Épsilon Eridani b, real): a = 3,53 UA, e ≈ 0,06 (otros estudios hasta 0,26), P = 7,33 años, 0,63–1,0 MJ. Polvo: anillo exterior a ~70 UA y 11 UA de ancho (ALMA, real); polvo templado entre ~3 y 20 UA, quizá dos cinturones (en desarrollo) | Un sistema joven que se parece al nuestro: un Júpiter y cinturones como el de asteroides y el de Kuiper |

Comprobación (en las pruebas): los datos cumplen la **tercera ley de Kepler**, a³/P² ≈ masa (UA, años, M☉): Barnard b
0,161 (estrella 0,160); Próxima b 0,121 (0,122); Ægir 0,82 (0,82); Alfa Centauri A–B 1,99 (1,079 + 0,909).

### No elegido: Sirio

Sirio A (A1V, 2,06 M☉, 1,71 R☉, 9845 K) y su compañera **Sirio B, una enana blanca** de 1,02 M☉ del tamaño de la
Tierra (0,0081 R☉, 25 000 K); órbita a = 19,8 UA, e = 0,59, P = 50,13 años; 8,6 años luz. **Sin planetas confirmados**:
queda para otra pared si Berón quiere enseñar una enana blanca.

### Cómo se dibujan (nuestro)

- **Una cara del techo por sistema**: las caras de la pirámide son las «paredes» de Berón (el sistema solar estuvo en la
  cara norte antes de la ronda 5). Norte: el sistema solar; este: Alfa Centauri; oeste: Barnard; sur: Épsilon Eridani.
  Cada uno en un **disco oscuro de 680 m** (una ventana al espacio sobre los paneles blancos), de 220 a 760 m de altura:
  se ve desde el suelo y desde la isla. La punta queda para la Vía Láctea.
- **Escala propia de cada sistema**, escrita en el disco: el sistema solar y Épsilon Eridani en **raíz cuadrada de la
  distancia** (cada órbita conserva su forma real y se escala entera: el semieje se dibuja como K·√a), porque en lineal
  Mercurio quedaría a 4 m del Sol y Neptuno a 300 m; Alfa Centauri en lineal (A y B alrededor de su centro de masas),
  con Próxima en un recuadro aparte (está a 13 000 UA: fuera de escala); Barnard en lineal con **la estrella a su
  tamaño real** y los planetas aumentados.
- Las estrellas, del color de su temperatura; los tamaños de los planetas no pueden ser a escala (se dice en el disco).
- Posiciones: el sistema solar, donde está en la fecha del juego (JPL, como antes); en los otros, la órbita (a, e) es
  real y dónde está cada cuerpo en ella, nuestro (sus fases no se conocen o no importan aquí).

## 2. La Vía Láctea y Sagitario A\*

- **Tamaño**: un disco de unos **100 000 años luz** de diámetro y unos 100 000 millones de estrellas; el Sol tarda
  unos 250 millones de años en dar la vuelta (NASA Imagine the Universe).
- **Brazos**: dos **mayores**, Escudo-Centauro y Perseo, que salen de los extremos de una **barra central**; dos
  **menores**, Norma y Sagitario, entre ellos, sobre todo gas (Spitzer, NASA/JPL 2008). El Sol está en el **brazo de
  Orión** (espolón de Orión), un brazo corto de unos 10 000 años luz, entre Perseo y Sagitario (OpenStax Astronomy 25.2).
- **El Sol**, a unos **27 000 años luz** del centro (GRAVITY 2022: R₀ = 8277 pc; NASA da unos 25 000).
- **Sagitario A\***: agujero negro de **4,30 millones de masas solares** (GRAVITY 2022), a unos 27 000 años luz de la
  Tierra. Su primera imagen, del **Event Horizon Telescope**, se publicó el **12 de mayo de 2022**: una sombra oscura
  rodeada de un anillo brillante de gas y luz curvada por la gravedad, hecha con ocho radiotelescopios unidos en un
  telescopio virtual del tamaño de la Tierra (observaciones de abril de 2017). Visto desde la Tierra es como una rosquilla
  sobre la Luna. Las órbitas de las estrellas a su alrededor, medidas durante 30 años, dieron el Nobel de Física de 2020 a
  Genzel y Ghez (ESO eso2208).
- **Dibujo (nuestro)**: la Vía Láctea vista de frente, alrededor del **vértice** de la pirámide (una gorra de 350 m en
  planta, bajo las cuatro caras), con los cuatro brazos como espirales logarítmicas de 12° ajustadas a las distancias de
  arriba (Perseo pasa por fuera del Sol, Sagitario por dentro), la barra, el brazo de Orión y el Sol marcado con su
  etiqueta, en la dirección de la cara norte (donde está su sistema). **Sagitario A\* en el vértice** como la imagen del
  EHT: anillo naranja con tres zonas brillantes y centro negro (fuera de escala: su sombra mide ~50 millonésimas de
  segundo de arco). Todo es plano bajo el techo: los ~30 m bajo el vértice quedan libres para la celda de la abeja (T8).
- **Cambio de T16 (2026-12-07 13:15)**: la galaxia ya no es una gorra en la punta sino **todo el cielo** de las pinturas
  al vértice, con los cuatro sistemas sobre ella sin disco ([montana-hueca.md](../design/montana-hueca.md) «El cielo»).
  Vista desde el **polo norte galáctico** gira en sentido horario y sus brazos van detrás (espirales que se abren en
  sentido antihorario). Para que se vea que los cuatro sistemas están juntos, el sistema solar lleva flechas a sus
  vecinos en su **longitud galáctica** (l: 0° hacia el centro, 90° hacia donde gira el Sol), calculada de su AR/Dec J2000
  (Wikipedia) con la matriz de Hipparcos (ESA 1997, vol. 1, §1.5.3), comprobada con Sagitario A\* (l = 359,94°,
  b = −0,05°): **Alfa Centauri** l = 315,73°, b = −0,68° (hacia el centro y casi en el plano); **Barnard** l = 31,01°,
  b = +14,06°; **Épsilon Eridani** l = 195,84°, b = −48,05° (hacia fuera y muy bajo el plano). A la escala del cielo (el
  Sol a 27 000 años luz ≈ 41°), 10,5 años luz son 0,016°: los cuatro son un solo punto; cada cara es una ventana ampliada.

## 3. Las pinturas: qué son los registros incas y con qué se sustituyen

**Los incas casi no dejaron pintura figurativa.** Su arte de prestigio era el textil y la cantería: decoración geométrica
y abstracta (damero, animales estilizados), sin escenas de sí mismos, sus ritos o sus conquistas (World History
Encyclopedia, «Inca Art»). Los **tocapus** son cuadros de signos geométricos **tejidos** en la ropa real (los *uncu*) y a
veces pintados en tablas de madera; si eran escritura sigue sin resolverse (Wikipedia «Tocapu»; Silverman 2008). Lo que
había en los muros eran piedras (Hatun Rumiyoc, Sacsayhuamán), hornacinas y tocapus: «unas como tablas», como dijo
Berón. No son pinturas: se retiran.

### Candidatas

| Obra | Qué es | Formato | Encaje en un registro de 160 × 40 m (4:1) |
|---|---|---|---|
| **«A lo largo del río durante el festival Qingming»** (*Qingming Shanghe Tu*), atribuido a Zhang Zeduan, dinastía Song del Norte, s. XII; tinta y color sobre seda; Museo del Palacio, Pekín | La vida de una ciudad entera (Kaifeng): 814 personas, 28 barcos, 60 animales, 30 edificios, 20 vehículos, 8 sillas de manos, 170 árboles. Se lee de derecha a izquierda: el campo, el río, el **Puente Arco Iris** en el centro (un barco baja el mástil y la gente grita y le lanza una cuerda), la puerta de la ciudad con **camellos**, las calles con tiendas, casas de té, carros de bueyes, vendedores y jinetes. Llamado «la Mona Lisa de China» | **Rollo horizontal** de 25,5 × 525 cm (≈ 21:1) | **El mejor**: seis registros de 4:1 seguidos son 24:1, casi la proporción del rollo; se pinta entero, sección a sección, en los seis registros que dejan los incas |
| *Shahnameh* de Shah Tahmasp (Tabriz, 1520–1530), 258 miniaturas; «La corte de Gayumars» de Sultan Mohammad, «probablemente la mejor pintura del arte iraní» | Miniaturas persas del Libro de los Reyes | Páginas **verticales** de 48 × 32 cm | Malo: habría que inventar la composición en horizontal |
| *Genji Monogatari Emaki* (Japón, c. 1120–1140), Museo Tokugawa y Museo Gotoh, 19 pinturas conservadas; *fukinuki yatai* (casas sin techo), *hikime kagibana*, *tsukuri-e* | Rollos ilustrados de la novela de Genji | Rollos horizontales, pero en **escenas sueltas** con texto entre ellas, interiores íntimos con pocas figuras | Regular: se leen mal a 500 m |

**Elegido: el rollo de Qingming.** Encaja en la forma (un rollo horizontal hecho para leerse por tramos, como un
registro tras otro), es la pintura más célebre de China y es literalmente una ventana a una civilización: campesinos,
barqueros, comerciantes, camellos de la Ruta de la Seda, sillas de manos y tabernas. Dunhuang ya enseña la China
budista de las cuevas; el Qingming enseña la China de la ciudad y el comercio. Las miniaturas persas y los emaki
japoneses quedan como candidatos para más paredes (Persia sería una civilización nueva en la nave).

Dibujo (nuestro, a partir de la obra): seda clara, línea de tinta y colores suaves (azul y verde mineral, ocre); seis
escenas en el orden del rollo: las afueras con árboles sin hojas, burros y una silla de manos; el río Bian con barcos
de carga y sirgadores; el Puente Arco Iris; la puerta de la ciudad con los camellos; las calles con tiendas y tabernas;
y las gentes de todos los oficios. Se mantienen Egipto, Grecia, Bonampak y Teotihuacan, Ajanta y Dunhuang y la greca.

## Fuentes

- Alfa Centauri: [Wikipedia, «Alpha Centauri»](https://en.wikipedia.org/wiki/Alpha_Centauri) (Pourbaix y Boffin 2016;
  Kervella et al. 2017); Próxima b: [Anglada-Escudé et al. 2016, Wikipedia «Proxima Centauri b»](https://en.wikipedia.org/wiki/Proxima_Centauri_b);
  Próxima d: [Faria et al. 2022, A&A 658 A115; ESO eso2202](https://eso.org/public/news/eso2202/),
  [Wikipedia «Proxima Centauri d»](https://en.wikipedia.org/wiki/Proxima_Centauri_d); candidata de Alfa Cen A:
  [NASA, 2025-08-07](https://science.nasa.gov/missions/webb/nasas-webb-finds-new-evidence-for-planet-around-closest-solar-twin/),
  [Beichman et al. / Sanghi et al. 2025, arXiv:2508.03814](https://www.arxiv.org/abs/2508.03814).
- Barnard: [Basant et al. 2025, ApJL 982 L1, arXiv:2503.08095](https://arxiv.org/abs/2503.08095);
  [AAS Nova 2025-03-11](https://aasnova.org/2025/03/11/confirmed-at-last-barnards-star-hosts-four-tiny-planets/);
  [Wikipedia, «Barnard's Star»](https://en.wikipedia.org/wiki/Barnard's_star) (tabla de planetas).
- Épsilon Eridani: [Llop-Sayson et al. 2021, AJ 162 181, arXiv:2108.02305](https://arxiv.org/abs/2108.02305v1);
  [Wikipedia, «Epsilon Eridani»](https://en.wikipedia.org/wiki/Epsilon_Eridani) (anillo de ALMA a ~70 UA).
- Sirio: [Wikipedia, «Sirius»](https://en.wikipedia.org/wiki/Sirius).
- Cinturón de Kuiper de ~30 a ~50 UA: [NASA, Kuiper Belt: Facts](https://science.nasa.gov/solar-system/kuiper-belt/facts/);
  cinturón de asteroides entre Marte y Júpiter: [NASA, Asteroids: Facts](https://science.nasa.gov/solar-system/asteroids/facts/).
- Vía Láctea: [NASA/JPL-Caltech, PIA10748 (2008)](https://www.jpl.nasa.gov/images/pia10748-our-milky-way-gets-a-makeover-artist-concept);
  [OpenStax Astronomy 2e, 25.2](https://openstax.org/books/astronomy/pages/25-2-spiral-structure);
  [NASA Imagine the Universe, «The Milky Way Galaxy»](https://imagine.gsfc.nasa.gov/science/objects/milkyway1.html).
- Sagitario A\*: [ESO eso2208 (2022-05-12)](https://eso.org/public/news/eso2208);
  [NSF, «We got it!»](https://www.nsf.gov/news/we-got-it-astronomers-reveal-first-image-black-hole-heart);
  [GRAVITY Collaboration 2022, A&A 657 L12](https://www.aanda.org/10.1051/0004-6361/202142465) (4,30 × 10⁶ M☉; R₀ = 8277 pc).
- Incas: [World History Encyclopedia, «Inca Art»](https://www.worldhistory.org/Inca_Art/); [Wikipedia, «Tocapu»](https://en.wikipedia.org/wiki/Tocapu).
- Qingming: [Wikipedia, «Along the River During the Qingming Festival»](https://en.wikipedia.org/wiki/Along_the_River_During_the_Qingming_Festival);
  [Smarthistory](https://smarthistory.org/?p=61959); [Harvard EALC, «Qingming scroll»](https://ealc.fas.harvard.edu/qingming-scroll).
- Persia: [Wikipedia, «Shahnameh of Shah Tahmasp»](https://en.wikipedia.org/wiki/Shahnameh_of_Shah_Tahmasp). Japón:
  [Wikipedia, «Genji Monogatari Emaki»](https://en.wikipedia.org/wiki/Genji_Monogatari_Emaki).
