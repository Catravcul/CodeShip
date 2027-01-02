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
  lo absorbe (canon §4 de Cold Sanctuary; cómo se ve, §7.5). Repararlo a tiempo lo salva.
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
| **Conocimiento** | La investigación: solo se suma, nunca se gasta; al llegar a cada marca (`MARCAS`) desbloquea edificios y niveles (Berón 2026-12-26). **Su producción sí cuesta** (Berón 2026-12-27): no sale solo, se compra por paquetes | Centro de ciencias (SAB-002), 10 paquetes de investigación (§5.1) |

- **El agua es un sistema secundario**, no una moneda: cada edificio da (+) o pide (−) agua por minuto (`agua` en
  `EDIFICIOS`); el edificio principal capta algo (lluvia y rocío, para empezar) y la Gestión hídrica (SAB-012) da más. Si falta, todos los productores rinden esa parte (nunca menos del
  25 %: lluvia y rocío). El agua de la fauna va aparte y no se cuenta. `agua()` e `ingreso()` en `domain/ejercito.ts`.
- **El dinero** no es uno de los cinco: lo dejan las visitas (§3.1). **Los alimentos** son raciones ya cocinadas (§3.2).
- **La población** (antes «sustento») es el tope del ejército: cada guerrero la ocupa mientras vive. La suben las
  **Residencias** (SAB-004, +12), como las granjas del género, y el edificio principal (+12). Los ciudadanos nunca son
  recursos que se gastan.
- **Nada se produce solo** (Berón 2026-12-30 17:05): un edificio que produce rinde según quién trabaja dentro (§5.2c).
  Sin nadie, nada.
- **Límite y manutención**: el límite es del mapa y se reparte entre los santuarios (§7.10b); con 100 cada uno en el caso
  normal. Manutención (nuestros números): hasta la mitad del límite usada se cobra el 100 % de lo que se produce; hasta tres cuartos, el
  70 %; por encima, el 45 %. `POBLACION` en `data/ejercito.ts`.

### 3.1 El dinero: las visitas, los externos y las cuadrillas (Berón 2027-01-01)

> «el santuario para poder crecer tiene un plan de visitas, ofrecen alojamiento, comida y mas, son visitadas por la gente
> del exterior y con eso ganan dinero, con el dinero pueden pagar mano de obra exterior… los edificios correspondientes
> deben generar dinero y se gasta cuando se piden construcciones sin que haya trabajadores o recursos… incluso se pueden
> pagar los puestos de trabajo, de modo que una edificación sin residentes se puede llenar con trabajadores externos».

- **Quién viene** (`SERVICIOS`, `data/economia.ts`): a las Residencias, a dormir y a pasar el día en su plaza (6 y 4 plazas, 1 por hora); a comer, al
  Edificio maestro y al Centro de convivencia (6 y 0,6); a entrenar, al Centro de entrenamiento (4 y 1,5); a hacer trabajos
  científicos, al Centro de ciencias (4 y 2); a curarse, al Hospital (6, y solo pagan el seguro, §5.0c). Ampliado, cada edificio tiene más plazas. Llegan en vuelos a la Terminal y un vehículo los lleva a cada edificio (§3.3),
  solo si alguien lo atiende (§5.2e); al alojamiento y al restaurante, solo si hay comida.
- **La plaza de las Residencias** (`PLAZA`; Berón 2027-01-01: «reúnen a residentes y turistas por igual, tienen las
  habitaciones y una plaza para fiestas, juegos, tiendas, parque, piscina, ferias y demás, por ello no solo incrementan la
  posibilidad de tener personas si no también la de recibir turistas»), en todos los santuarios. Además de subir la población,
  cada Residencias atendida da 1 plaza más de visita (1,5 mejorada, 2 avanzada; *nuestro*) a cada uno de los otros
  edificios que las reciben (`turistas`, `plazasVisita`). Se suma antes del 25 % de Partos, pediatría y guardería (§5.0c).
  De las suyas, las 6 que duermen comen de la despensa y las 4 del día, en los puestos de la feria (con todas a la mesa, el
  rival se quedaba sin comida para crecer). Los residentes juegan allí en su tiempo libre (`PASOS.libre`). Medido IA contra
  IA: sabana 596 → 878 s, polo 755 → 685 s, sin hambre y siempre con ganador.
- **Si golpean un edificio del santuario**, las visitas se ponen a salvo y vuelven cuando pasan 15 s en calma (*nuestro*).
- **Paga lo que falta** para construir, ampliar, endurecer y subir de grado: 1,5 por cada unidad de recurso (`suple`). No
  paga gente, formaciones, investigaciones ni reparaciones (*lectura nuestra*: Berón dice «construcciones»).
- **Cuadrilla**: si se pide una construcción y no hay nadie libre, la levantan 3 personas de fuera, pagadas por hora,
  hasta que alguien de casa va o se acaba el dinero.
- **Externos en los puestos** (`contratar`): 5 por hora, por adelantado. Cuentan como alguien de nivel 1: el edificio
  produce y está atendido. No son unidades: ni jornada, ni cansancio, ni población. Si no hay dinero para otra hora, se van.
  Alguien de casa enviado a ese puesto sustituye a uno.
- **La hora** son 7,5 s de partida (`HORARIO.horaS`, §7.16), la misma de las jornadas.
- **El rival** usa lo mismo; contrata a alguien para un puesto vacío solo si le queda para 20 horas.
- Medido IA contra IA, antes → después: sabana 451 → 386 s; polo 565 → 804 s, con el primer grado 2 a los 419 → 240 s;
  nubes 583 → 881 s. Se construye antes y las partidas siguen acabando.

### 3.2 La despensa y el restaurante (Berón 2027-01-01)

> «debemos asegurarnos que producimos los ingredientes suficientes para todos los residentes, para que tengan todos los
> nutrientes y para todos los platillos que figuren en el restaurante, de modo que cada ingrediente debe tener su contador
> y en el restaurante se producen automáticamente los platillos disponibles en base a los stock de sus ingredientes».

- **19 ingredientes con su contador** (`INGREDIENTES`, `data/despensa.ts`), con fruta: fresas, plátanos y mangos. La carne es
  cultivada (canon de la Sabana §07). El Centro de alimentación los cosecha en la proporción de la carta (`CESTA`, calculada):
  un platillo o un ingrediente nuevo se cultiva solo, sin tocar más.
- **La carta** (`CARTA`): 8 platillos, más las fresas del Solar, que se sirven cuando no se puede hacer otro.
- **El restaurante** está en el Edificio maestro y en el Centro de convivencia. Con alguien dentro cocina solo: de lo que
  permite la despensa, el platillo que menos se ha hecho. Con 500 raciones listas deja de cocinar y los ingredientes se guardan.
  **Alimentos** 🍎 son las raciones listas; todo lo que costaba alimentos sigue costando lo mismo.
- **Todos comen** tres raciones al día: residentes, maestros, héroes, y las visitas alojadas o del restaurante. Sin comida
  llega el hambre en un día; con hambre se recupera la energía a la mitad (*nuestro*).
- **Nutrición**: comiendo de toda la carta, un día cubre a un adulto en energía, proteínas, hidratos, grasas, fibra, 12
  vitaminas y 9 minerales (`MICROS`), con 400 g de fruta y verdura. Los champiñones, cultivados con luz ultravioleta, dan la
  vitamina D; la bebida de soja enriquecida, el calcio y, con la carne, la B12. Nutrientes, de USDA (vitaminas y minerales,
  de su tabla SR28); necesidades, de la UE (Reglamento 1169/2011, anexo XIII), EFSA y la OMS. La tabla no trae biotina,
  yodo, cloruro, flúor, cromo ni molibdeno: no se cuentan.
- **Se ve** tocando los recursos, arriba, o con «Restaurante» en la hoja de esos dos edificios (`ui/economia-guerra.ts`).
- Vigilan: `domain/despensa.test.ts` y `domain/partida-economia.test.ts`.

### 3.3 La Terminal de Vuelo y los vehículos de los turistas (Berón 2027-01-02)

> «se ha documentado más sobre los turistas, agregando el edificio11 y vehículos».

De sus documentos (cast-love: `11-Terminal-de-vuelo` de la Sabana y de las nubes, `Terminal-de-Vuelo-Polar` y
`Roster-base-11-edificios`): el edificio 11 es una terminal independiente, que ya está junto al Edificio maestro y no forma
parte de su mando; trae viajeros, carga, comercio y trabajo temporal. El transporte público es de las Residencias; la
ambulancia, del Hospital. Turistas y trabajadores temporales se cuentan aparte. El santuario debe poder vivir sin ella.
**No hay lámina ni cifras**: la forma y todos los números son *nuestros* y provisionales (`data/turismo.ts`).

- **Está en pie desde el principio**, en todos los santuarios, y no es un núcleo: si cae, la partida sigue y se vuelve a levantar
  (160 de energía y 120 de materia técnica). Pide a alguien dentro, que recibe los vuelos.
- **Los vuelos**: uno cada 2 horas con 16 plazas, más al ampliarla. Nunca trae a más gente de la que cabe en los edificios
  atendidos, contando a quien va de camino.
- **Se les ve** (`domain/turistas-guerra.ts`): hasta seis esperan el bus ante la Terminal y hasta tres pasean ante cada edificio que
  visitan, con sombrero y mochila, veinte como mucho en todo el campo. Bajo el agua, en su burbuja.
- **La revisión**: media hora en la Terminal antes de entrar. Después cada vehículo los reparte:
  - el **transporte público**, uno por cada Residencias de la base: 16 plazas y 4 paradas como mucho;
  - la **ambulancia**, una por Hospital: 4 plazas, y es la única que lleva gente al Hospital.
  Van por la avenida que queda entre los dos anillos de solares, un carril por sentido (`AVENIDA`), y a los puntos clave, por el camino.
  No son unidades: nadie los ataca ni los maneja.
- **Si golpean el santuario**, no aterriza nadie, quien va de camino se pone a salvo y los vehículos vuelven a casa.
- **Sin Terminal no llega nada de fuera**: ni turistas, ni externos nuevos, ni cuadrillas, ni los recursos que se compran con
  dinero (`Partida.terminal`, `Partida.compra`). Quien ya estaba contratado sigue.
- **El rival** la mantiene atendida y, si cae, la levanta lo primero: mientras no le alcanza, ahorra solo para ella.
- **El rival aprende a cazar**: si un grupo fácil echa a los suyos sin que venzan a nadie, la próxima vez va uno más (hasta 4, `RIVAL.caza.refuerzo`).
- **Cómo se ven** (`adapters/three/guerra-vehiculos.ts`): con ruedas; con orugas en la nieve del polo; sobre un colchón de aire en
  las nubes; con flotadores y hélice bajo el mar; en mundo abierto, con ruedas, flotadores y cuatro anillos para volar (`todo`). La nave baja a la pista de la Terminal. Llevan una franja del color de su bando.
- **En la hoja** de la Terminal: el próximo vuelo, los turistas y, aparte, los trabajadores de fuera; en la de las Residencias y la
  del Hospital, dónde está su vehículo.
- Medido IA contra IA, antes → después: sabana 878 → 961 s, polo 685 → 605 s, nubes 881 → 1170 s (ya con el maestro multiespecie, §5.0b); sin hambre y con ganador. La
  Terminal faltó como mucho el 3 % del tiempo. Con 8 plazas por vuelo el rival no reunía sus seis insignias.
- **El camión de bomberos** es de Gestión hídrica: así lo piden los documentos de las nubes («Propuesta de protección y respuesta a
  emergencias»), sin decir qué hace. Lo que hace es *nuestro* (`INCENDIO`): un edificio por debajo de la mitad de su solidez **arde**
  y echa humo; cuando dejan de golpearlo, el camión va al más cercano, le echa agua y le devuelve 25 de solidez por segundo (más si está ampliado o endurecido),
  gratis, hasta esa mitad. El resto se repara a mano, pagando. Pide a alguien en Gestión hídrica, y no sale mientras atacan el santuario. El rival
  mete a alguien allí mientras algo suyo arde.
- En mundo abierto, en earth medio: [earth-medium.md](earth-medium.md) «La Terminal y sus vehículos».
- Vigilan: `domain/visitas.test.ts` y `adapters/three/guerra-vehiculos.test.ts`.

## 4. Los niveles de guerreros: van por el poder (Berón 2026-12-26 01:37)

> «Los niveles de ejército van por el poder». El poder se mide en veces «el animal normal más poderoso que exista o haya
> existido» (`poder10` en `NIVELES`, el exponente de 10; es canon, no los números de la partida).

| Nivel | Quiénes | Poder | De dónde sale | Pide | Tope |
|---|---|---|---|---|---|
| 1 | **Recién iniciados**: humanos normales que han llegado al santuario | un humano normal | Edificio maestro (SAB-003) | grado 1 | población |
| 2 | **Maestros**: humanos capaces de vencer al animal normal más poderoso, y los animales (o microorganismos) que han aprendido la transformación (en humano y en otros animales) con ese poder | ×1 | Edificio maestro (SAB-003), desde que es multiespecie | grado 2, y desde entonces son los únicos que se unen (§5.0b) | población |
| 3 | **Insignias** (los emblemas, nacen de su esfera, en forma animal) | ×1 000 | Comandante del Agua colosal (BIO-001) | grado 3 + 700 de conocimiento + haber vencido a una quimera (§7.8) | 6, una de cada |
| 4 | **Guardianes**: el dragón y la catástrofe natural que cubre los límites del mapa | ×1 000 000 | Comandante del Agua colosal (BIO-001) | grado 3 + 1300 de conocimiento + haber vencido a una abominación (§7.8) | 2, uno de cada |
| 5 | **Jefes finales** (los Wendigos), héroes secundarios: **llegan en el nivel 1** y suben hasta aquí (§7.3.1) | ×1 sexdecillón (10^96, escala larga del español; 10^51 en la corta) al llegar al 5 | Edificio maestro (SAB-003) | la investigación «Salón del grimorio»; 1.º grado 1 (solo población), 2.º grado 2, 200 de energía y 50 de materia técnica | 2, uno de cada |
| 6 | **Legendarios**: quien ha crecido más allá de los jefes finales, sea quien sea | el del nivel 5 elevado a la octava: ×10^768 | nadie se recluta aquí: se llega | — | — |
| 7 | **Eminencias**: a un paso de terminar su formación | el del 6 elevado a la octava: ×10^6144 (*nuestro*) | se llega | — | — |
| 8 | **Plenos**: los que han terminado su formación; cualquiera puede llegar | otra vez a la octava (*nuestro*) | se llega | — | — |
| — | **Sin nivel**: la Magnate (Nevaeh) y quizá algún otro personaje | infinito | — | — | — |

> Berón, 2026-12-27: «todas las unidades siguen saliendo de residencia… los maestros puedes hacer que nazcan del centro de
> convivencia… los insignia y guardianes podrían salir del colosal comandante de agua; quizás los wendigos deberían salir
> del edificio maestro?». Los maestros, desde el 2027-01-02, del Edificio maestro (§5.0b); lo demás queda así (*propuesta nuestra donde él lo dejó abierto; se cambia en una línea de `NIVELES`*).

Es el nivel con que llega cada uno: desde el 2026-12-30 **todos suben** (§7.3.2). «Fila» es la de esta tabla (`UnidadGuerra.clase`); `nivel`, el
que tiene ahora.

### 4.1 Los hechizos pasivos de nacimiento: la onda de impacto y la protección (Berón 2027-01-01)

> «actualmente todos pueden subir a nivel 8 de modo que esas facultades se pasarán a ser hechizos pasivos, los que empiezan en
> nivel3 podrían tener el de daño de área por impacto, los que empiezan en nivel4 tendrían el de área de impacto pero con más radio, los que
> empiezan en nivel5 tendrían también la protección que daña a los enemigos que le rodeen aunque no les ataque y ese daño se suma
> al daño de ataque… queda pendiente por terminar, pero queda así de momento… la diferencia entre versiones será del doble, de modo
> que la versión más débil da área para afectar a 2 humanos del mismo nivel juntos, la siguiente 4, la siguiente 8 y así
> sucesivamente, de momento pondremos límite en 16, las unidades toman la más poderosa si su nivel de nacimiento es igual o superior
> a la base o si es un héroe (recuerda que los wendigos son héroes)».

Sustituye a la tabla por nivel del 2026-12-27. Cuenta el nivel con que se **nace**, no el que se tiene:

| Nace en | Quién | Onda de impacto | Protección |
|---|---|---|---|
| 1 y 2 | iniciados, maestros y animales | — | — |
| 3 | insignias y quimeras | sitio para 2 humanos | — |
| 4 | guardianes | 4 | — |
| 5 | abominaciones | 8 | 8 |
| 6 o más | titanes (10) | 16 | 16 |
| héroes | el héroe y los Wendigos, desde el nivel 1 | 16 | 16 |

- **El radio** es el del círculo donde caben esos humanos del nivel que tiene ahora (`radioNatal`): 1,7 m de radio cada uno en el nivel
  1, y crece con su altura. Una quimera de nivel 3 alcanza 4,4 m; un guardián de 4, 7,2; una abominación de 5, 12; un héroe, 6,8 en el
  1 y 23 en el 8; un titán, 27.
- **Onda de impacto**: el blanco siente el golpe entero; los demás, gente y edificios rivales, el 60 % (`salpica`).
- **Protección**: gasta a cada rival que le rodee el 0,6 % de su propia energía por segundo (36 en el nivel 5; el titán, 72), igual en
  todo el círculo, y se suma a lo demás que sienta. A la gente y a los seres de Nevaeh, no a los edificios.
- *Lecturas nuestras*: las dos usan la misma escalera de versiones; los números del radio y de la fuerza. La catástrofe natural
  sigue alcanzando lo que diga su forma ([catastrofe-guardian.md](catastrofe-guardian.md)).
- Se ven en el marco de la unidad, junto a sus hechizos, y la protección, como un aro fino en el suelo. No cuentan entre los
  hechizos especiales de §4.2.
- `data/natales.ts` y `domain/natales.ts`; en la partida, `golpe`, `estalla` y `rodea`, y para los seres del mapa `responde` y
  `rodeanAnimales`. Lo vigila `domain/natales.test.ts`.

**La dificultad del mapa** (Berón 2027-01-01: «el de acantilados es el nivel facil, el del prehistórico es nivel medio… la fauna empieza en
nivel2 porque a todas las unidades neutras y al titán se les incrementa el nivel inicial en 1, y el nivel difícil lo aumentan en 2, se debe
aplicar la lógica de los hechizos pasivos de área de ataque y tal conforme a los nuevos niveles»). `SantuarioGuerra.dificultad` (sin poner, fácil):

| Mapa | Animales | Quimera | Abominación | Titán |
|---|---|---|---|---|
| Fácil | 1 | 3 · onda 2 | 5 · onda 8, protección 8 | 10 · 16 y 16 |
| Medio (+1) | 2 | 4 · onda 4 | 6 · 16 y 16 | 11 · 16 y 16 |
| Difícil (+2) | 3 · onda 2 | 5 · 8 y 8 | 7 · 16 y 16 | 12 · 16 y 16 |

- Su energía, su golpe, su tamaño y sus hechizos pasivos son los de ese nivel de nacimiento. El titán, que va aparte de `NIVELES`, tiene un cuarto más
  de energía y de golpe por cada nivel sobre el 10 (`TITAN_CRECE`, *nuestro*), y su altura sigue la de todos.
- *Lecturas nuestras*: en una guerra de varias tierras, cada una aplica la suya a sus animales y a su titán; y su último nivel (`TOPE_FAUNA`) sube
  otro tanto, sin pasar del 8. El tamaño doble de la fauna prehistórica es el de su figura en el mundo abierto, no se suma al del nivel.
- El rival manda de caza la energía que pide el grupo, no un número fijo de personas, y mientras está lejos de tenerla se entrena (§7.2).
- Lo vigila `domain/dificultad.test.ts`. Se lee al crear la partida y en la ayuda.

**Un nivel vale lo mismo para todos** (Berón 2027-01-01: «los animales subían de nivel pero eso no cambiaba sus stats y eso es
erróneo… los puntos de vida y demás son iguales entre niveles y por eso también lo son los tamaños, la única excepción en tamaño
vigente es de los dragones y catástrofes que son gigantes»). *Lectura nuestra*: a igual nivel, la misma energía, el mismo golpe y
el mismo tamaño, sea persona, insignia o animal de cualquier especie. Así:

- **Energía y golpe** de los seres del mapa: los de `NIVELES` (`energiaLlena`), no los de su especie.
- **Sus hechizos de nacimiento**, en un duelo, solo los siente la gente de los bandos que retaron a su grupo (la protección, solo quien lo
  retó), y ningún edificio; y los de alrededor sienten solo el 10 % del golpe, no el 60 % (`DUELO_FAUNA.salpica`, *nuestro*): con más, ni 22
  iniciados podían con una quimera. En un asalto con el titán (§7.17), toda la gente de su objetivo, y su onda también los edificios.
- **El titán** (nivel 10) golpea menos de lo que le tocaría por nivel (600, no 6000): si no, nadie aguantaría uno. Los edificios de alrededor
  sienten el 20 % de lo que quita a su blanco (`TITAN.salpicaEdificio`): con el 60 %, un titán solo derribaba un núcleo en su primer asalto.
- **Tamaño**: `altoDe` y `largoDe` de `data/partida.ts` (§5.2b). Las formas liberadas, un cuarto más (`LIBERADA`).
- Lo vigila `domain/niveles-seres.test.ts`.

### 4.2 Hechizos (Berón 2026-12-27 10:01)

> «a los wendigos se les debe mostrar una UI con hechizos, quizás podemos comenzar con las esferas elementales que tenemos
> definidas en el grimorio, esta sería la implementación del hechizo proyectil para afectar a individuos golpeados…
> quizás este hechizo se podría colocar también en los maestros nivel2 pero sería muy diferente el poder del hechizo y
> luego ya crearíamos hechizos propios de los wendigos, quizás los de hielo pueden usar ventisca y los de sabana pueden
> utilizar ataques de planta como encadenamiento con espinas o similar… podemos darle unos 4 a cada wendigo de momento».

Un hechizo es un dato (`HECHIZOS` en `data/hechizos.ts`): si se lanza a un sitio a su alcance o alrededor de quien lo
lanza, cuánto abarca, si se queda un rato, cuánto tarda en volver a estar listo, qué cuesta al bando (energía) y qué
hace. Lo que gasta se mide en **veces el golpe más fuerte de quien lo lanza**: por eso la misma esfera, en un maestro
hechicero, gasta unas diez veces menos que en un Wendigo. Nadie se hace daño: como todo golpe de la guerra, gasta energía.

| Quién | Sus hechizos |
|---|---|
| **El Wendigo** (Polo) | 💧 Esfera de agua · ❄️ **Ventisca** · 💀 Aullido del hambre · 🩸 Hambre sin fondo |
| **La Wendigo** (Polo) | 🌪️ Esfera de aire · ❄️ **Ventisca** · 🧊 Manto de escarcha · 🦌 Astas de hielo |
| **El Wendigo de la Sabana** | 🪨 Esfera de tierra · 🌿 **Cadenas de espinas** · 🌳 Temblor de raíces · 🛡️ Corteza viva |
| **La Wendigo de la Sabana** | 🔥 Esfera de fuego · 🌿 **Cadenas de espinas** · 🍃 Savia · 🌼 Polen dormidero |
| **El Wendigo de las Nubes** (reino) | 🌪️ Esfera de aire · ☁️ **Mar de nubes** · 🦴 Lluvia de huesos · 🪽 Aletazo |
| **La Wendigo de las Nubes** (reino) | 💧 Esfera de agua · ☁️ **Mar de nubes** · 🕊️ Danza de las grullas · 🪶 Manto de plumas |
| **El Wendigo del Fondo Marino** (fondo) | 💧 Esfera de agua · 🕸️ **Red perdida** · 🦈 Dentellada · ⚓ Peso del abismo |
| **La Wendigo del Fondo Marino** (fondo) | 🪨 Esfera de tierra · 🕸️ **Red perdida** · 🎵 Canto del dugongo · 🐢 Caparazón de carey |
| **El Wendigo del Oasis Subterráneo** (oasis) | 💧 Esfera de agua · ♨️ **Vapor** · 🌊 Árbol de agua · 🐊 Coraza de yacaré |
| **La Wendigo del Oasis Subterráneo** (oasis) | 🔥 Esfera de fuego · ♨️ **Vapor** · 🌺 Lirios de brasa · 🐆 Zarpazo del jaguar |
| **Maestros hechiceros** (nivel 2, adeptos) | La esfera de su santuario (`SantuarioGuerra.esfera`): tierra en la Sabana, agua en el Polo |
| **El héroe** (§7.3) | Uno más con cada nivel, del 2 al 6 |

| Hechizo | Dónde | Qué hace | Listo cada |
|---|---|---|---|
| Esfera de fuego | a 30 m, abarca 6 | gasta ×1,5 | 8 s |
| Esfera de agua | a 30 m, abarca 6 | gasta ×1,1 y deja lentos (55 % del paso, 4 s) | 8 s |
| Esfera de aire | a 30 m, abarca 8 | gasta ×0,9 y deja 1,5 s sin golpear | 8 s |
| Esfera de tierra | a 28 m, abarca 4,5 | gasta ×1,6 y aturde 2 s | 8 s |
| Ventisca | a 28 m, abarca 12, se queda 6 s | cada segundo gasta ×0,35 y frena a la mitad | 22 s |
| Aullido del hambre | a su alrededor, 16 m | gasta ×0,5 y nadie puede golpear ni lanzar durante 3 s | 30 s |
| Hambre sin fondo | él mismo | recobra el 35 % de su energía y golpea ×1,5 durante 10 s | 45 s |
| Manto de escarcha | los suyos a 16 m | sienten la mitad de cada golpe durante 8 s | 35 s |
| Astas de hielo | a 24 m, abarca 7 | gasta ×1,4 y clava en el sitio 4 s | 25 s |
| Cadenas de espinas | a 26 m, abarca 9, se queda 5 s | ata al sitio a quien coge y cada segundo gasta ×0,3 | 22 s |
| Temblor de raíces | a su alrededor, 14 m | gasta ×1 a gente y edificios y deja lentos 4 s | 28 s |
| Corteza viva | él mismo | siente el 40 % de cada golpe durante 10 s | 40 s |
| Savia | los suyos a 16 m | recobran el 35 % de su energía | 35 s |
| Polen dormidero | a 24 m, abarca 8 | 4 s sin golpear ni lanzar | 30 s |
| **Mar de nubes** | a 28 m, abarca 11, 4 s | gasta ×0,2 cada segundo, deja lentos y no deja golpear dentro | 30 s |
| Lluvia de huesos | a 32 m, abarca 6 | gasta ×2 | 24 s |
| Aletazo | a su alrededor, 14 m | gasta ×0,9, deja lentos 3 s y 1,5 s sin golpear | 26 s |
| Danza de las grullas | los suyos, 16 m | recobran un 25 % y sienten un 80 % de cada golpe durante 5 s | 35 s |
| Manto de plumas | ella misma | siente un 35 % de cada golpe durante 8 s y recobra un 10 % | 40 s |
| Corriente del abismo (héroe del fondo) | a 28 m, abarca 11, se queda 6 s | cada segundo gasta ×0,3 y frena al 40 % | 22 s |
| Nube de tinta (héroe del fondo) | a 24 m, abarca 8 | 3 s sin golpear ni lanzar, y lentos | 30 s |
| Los cuatro elementos (solo el héroe, nivel 8) | a 34 m, abarca 16 | gasta ×2, deja lentos 4 s y aturde 2 s | 40 s |

**Hechizos especiales (Berón 2026-12-30 15:34).** «Los residentes (humanos y maestros) tienen el rol, los insignia tienen el rol y un hechizo
especial, los guardianes tienen dos hechizos especiales, los wendigos 3 y los héroes 4… lo único que cambiaría son los hechizos
especiales (pueden ser activos o pasivos)». El reparto, los niveles en que se aprenden (`APRENDE`) y los hechizos nuevos son *propuesta nuestra*:

| Quién | Cuándo | Cuáles |
|---|---|---|
| Insignias, 1 | al nacer (3) | Sabana: pangolín, piel dura (P); elefante, pisotón; rinoceronte, cornada; león, rugido (P); licaón, paso de manada (P); guepardo, carrera. Polo: morsa, piel dura (P); oso, frío polar (P); ballena, su canto (P); beluga, ultrasonido; reno, paso de manada (P); zorro, carrera. Nubes: abeja, aguijón; paloma, bandada (P); abejorro, zumbido (P); mariposa, polen; buitre, limpieza (P); langosta, enjambre. Fondo: pez borrón, peso del abismo; coral bambú, bandada (P); coral negro, se regenera (P); anfípodo, enjambre; gamba, vapor; tiburón duende, dentellada. Oasis: proteo, árbol de agua; ajolote, se regenera (P); murciélago, ultrasonido; salangana, bandada (P); perrito de la pradera, alarma (P); conejo, carrera |
| Guardianes, 2 | 4 y 6 | Dragones: llamarada (el de hielo, ventisca) y presencia (P) (el del oasis, árbol de agua); Ichthyotitan, corriente y presencia (P). Catástrofes: Sabana, rayo y piel dura (P); Polo, frío (P) y piel dura (P); Nubes, rayo y se regenera (P); Fondo, peso del abismo y piel dura (P); Oasis, temblor y piel dura (P) |
| Wendigos, 3 | 2, 3 y 5 | el de su tierra, su forma liberada (P) y uno propio (`HECHIZOS_DE_JEFE`) |
| Maestros (aparte) | al nacer | Transformación: su aspecto, de persona a animal y al revés; no da nada más (§7.8d) |
| Héroe, 4 | 2, 4, 6 y 8 | su esfera, uno para los suyos, el de su tierra y los cuatro elementos (`HECHIZOS_DE_HEROE`) |

(P) es **pasivo** (`donde: "pasivo"`): no se lanza ni cuesta, y se siente a su alrededor cada segundo mientras está en el campo; un aro fino en el
suelo dice hasta dónde. Dos pasivos iguales no se suman (`anima`, `abriga`: de varios, el mejor). En su panel, el botón queda encendido y al
tocarlo dice qué hace. Insignias y guardianes lanzan solos los suyos, y se pueden mandar. La esfera del adepto no es especial: es de su rol.

Las cuatro esferas son los elementales del grimorio ([grimorio.md](grimorio.md) §Elementales); la ventisca y las cadenas
de espinas son de Berón; **los demás hechizos y todos los números son propuesta nuestra**. Las esferas no cuestan; los
demás, de 40 a 80 de energía del bando. Todos cansan a quien los lanza (§5.4).

- **Reglas** (`domain/partida.ts`): `puedeLanzar` y `lanzar(bando, unidad, hechizo, sitio?)`; cada unidad lleva su lista
  (`hechizos`, al nacer `hechizosDe` de `domain/hechizos.ts`; quien crece puede recibir más) y cuándo vuelve a estar listo
  cada uno (`listos`). Lo que se queda en el campo son `zonas`. Lo que un hechizo deja en alguien (frenado o atado,
  callado, abrigado, en furia) son cuatro campos de la unidad (`Hechizado`), cada uno con su hora de fin.
- **Quién los lanza solo** (`solo`): la gente del rival y, en todos los bandos, todos menos el héroe y los Wendigos (los
  maestros hechiceros son demasiados para mandarlos uno a uno). Los Wendigos y el héroe de un jugador esperan la orden.
- **El panel**: al elegir a una sola unidad con hechizos, la barra de la tropa muestra sus botones (signo, nombre y los
  segundos que le faltan). Tocar uno que va sobre uno mismo lo lanza; uno que va a un sitio pide un toque en el campo
  (con «Cancelar»), y si el toque cae más lejos de su alcance, el hechizo llega hasta donde alcanza en esa dirección.
- **En el campo**: el hechizo vuela en su color y se abre hasta donde abarca; la ventisca se queda girando con su nieve,
  las espinas se quedan clavadas; un aro bajo cada unidad dice lo que lleva encima (frenada, abrigada, en furia, callada).

**La forma liberada, hechizo pasivo de los Wendigos (Berón 2026-12-27 12:11).** «Los wendigos deberían tener el hechizo
pasivo de convertirse en su forma liberada… solo lo hagan cuando baje del límite quitando la regla de si su enemigo era
igual o más poderoso». La regla es la de los jefes (`jefes/domain/liberacion.ts`, [jefes-finales.md](jefes-finales.md)),
y en la guerra la lleva `Partida.liberacion` con `FORMA_LIBERADA` (`data/hechizos.ts`):

- Un Wendigo **nace y anda de hombre o de mujer** (su figura ligera, `<modelo>-humano.glb.gz`, tan alto como el héroe de
  su nivel; la liberada, un cuarto más: §7.3.1). Todos sus hechizos los lanza así.
- **Al bajar de la mitad de su energía en un combate se libera solo** (su propio cansancio no lo libera): la recobra entera y sus golpes y hechizos gastan el doble. Un
  golpe que lo vencería lo libera en vez de vencerlo.
- **No vuelve a su forma humana hasta recuperarse** (Berón 13:49): sigue liberado hasta que acaba el combate (8 s sin
  golpear ni recibir, `calmaS`) y su energía está entera otra vez (se recobra en paz, como la de todos: de vacía, unos
  33 s). Liberado y a cero, se rinde como cualquiera.
- **La tienen desde el nivel 3** (`HEROE.secundario.libera`, §7.3.1). **El héroe no la tiene** en ninguno (`seLibera`): es de los Wendigos.
- **Se ve**: el cambio dura 2,4 s (la persona crece y deja paso a la bestia, con un aro del color de su bando) y su
  panel lleva al final otro botón, «Forma liberada», de borde discontinuo: no se lanza (tocarlo lo explica) y se
  enciende con «×2» mientras está liberado. Suceso `liberado`. El modo sin optimizar (§7.4) aún lo dibuja siempre liberado.

### 4.3 Los maestros: qué piden y cómo se ven (Berón 2026-12-27 10:01)

> «se supone que los maestros nivel2 son el resultado de generar una simbiosis con los animales del santuario, por ende
> para desbloquearlos sería necesarios enfrentar a los animales del santuario, sería uno de los requisitos, junto a los
> de avances en ciencia y combate, para desbloquear a los maestros guerreros y maestros hechizeros… se deben crear mas
> grandes y visibles que las unidades nivel1 no? en warcraft eso permitía visualizar fácilmente a las unidades por su
> tamaño y diseño, lo mismo tendría que pasar con lo insignia y los wendigos pues los dragones si que están grandes».

- **Qué piden** (Berón 2027-01-02, en lugar de los tres requisitos de ciencia, combate y animales): solo su precio y que el
  Edificio maestro sea multiespecie. Lo que costaba desbloquearlos lo pide ahora el edificio para subir (§5.0b).
- **De qué animal nace cada maestro** (Berón 2026-12-30 11:24: «los maestros nacen de los animales
  vencidos/domesticados, por lo cual son locales y no dependen del santuario, de momento los maestros nacen random con
  las especies conquistadas, de modo que se puede tener mucha variedad de maestros en un mapa que tenga varios biomas»):
  al unirse, cada maestro toma **al azar una de las especies que su bando ha vencido en ese mapa** (`especieDeMaestro`,
  `UnidadGuerra.especie`) y la conserva; no depende del santuario del bando. Vale igual para el rival, que caza en su
  lado. La carta del maestro dice de cuáles puede nacer y su panel, de cuál nació y de qué tipo es («Maestro animal (oso polar)»).
  *Nuestro:* una quimera o una abominación vencidas no son especie de la que nacer; el azar se repite (sale
  del número de la unidad), así que la misma partida da los mismos maestros.
- **Cómo se ve cada uno**: figura humana con la cabeza y la cola de su animal (`vestirAnimal`) y los colores de su
  especie (`data/maestros-guerra.ts`: **todas** las especies de todos los hábitats tienen los suyos; lo vigila
  `santuarios-guerra.test.ts`). El cuerpo mide lo mismo en todos: los cuernos del markhor o las astas del reno se alzan
  por encima en vez de encogerlo, y la capa y el bastón van por los brazos, no por las antenas (`cuerpoMaestro`). Los
  maestros de `SantuarioGuerra.maestros` quedan para quien no tenga especie (uno puesto a mano en una prueba).
- **Nombres**: «Maestro animal» o «Maestro humano» (§5.0b) y su animal; lo que hace en cada momento lo dice su rol (§7.11).
- **Tallas en el campo** (`guerra-vista.ts`, `guerra-modelos.ts`): un iniciado mide 5,6; un maestro, 8,6 (la mitad más);
  una insignia, 13,5 de largo; un Wendigo, 14 de alto; el dragón, 31 de envergadura. El aro del suelo crece igual. Por qué
  son así frente a los edificios, en §5.2b (`TALLA_UNIDAD` de `data/partida.ts`).
- **Diseño**: el maestro guerrero es ancho, con hombreras y escudo redondo; el hechicero lleva un bastón con la esfera
  de su santuario encima y una capa de su color. Los maestros en los demás roles llevan su figura sola; al cambiar de rol cambian de avíos.

**Solo salen al campo unidades de guerra** (Berón 2026-12-27: «solo producimos unidades de guerra porque los demás se
encuentran dentro de los edificios haciendo su trabajo»). Desde el
2026-12-30 los oficios de campo son **roles** que cualquiera toma (§7.11): los residentes salen todos del Edificio maestro
(`casaDe` en `data/ejercito.ts`), y de las Residencias y del Centro de alimentación no sale nadie.

Constructor, agricultor, científico, ingeniero y especialista en simbiosis siguen en el canon (`PROFESIONES`), pero trabajan dentro
de sus edificios y no son unidades. En la partida, cada nivel aguanta más que el de abajo: por eso los jefes finales
pasan de 900 a 3 000 de energía (6 000 desde el 2026-12-30, §5.4) (antes, como héroes, aguantaban menos que el guardián).

Costes, energía y reposo de cada nivel: `NIVELES` en `data/ejercito.ts` (una línea por nivel, para cambiarlos todos de
golpe). Reglas: `domain/ejercito.ts` (`puedeReclutar` dice el primer motivo por el que no: edificio, investigación, grado,
conocimiento, tope, población o el primer recurso que falte).

**Profesión e inclinación (Berón 2026-12-25 23:19).** Además de su nivel, cada unidad tiene una **profesión** (la del
maestro de la Sabana §09: constructor, agricultor, científico, ingeniero, guerrero, estratega, médico, explorador,
piloto, especialista en simbiosis) y una **inclinación** de combate: la parte de **cuerpo** (golpes de cerca, 3 m: el
hechicero refuerza sus órganos, células y átomos) y la de **invocación** (campos, teletransporte, proyectiles, 14 m).
La profesión da el reparto de partida (guerrero 80 % cuerpo, científico 20 %…) y la experiencia puede moverlo
(`inclinar`). La fuerza de un golpe sale de la energía de su nivel por su parte, por las mejoras compradas en el Centro
de entrenamiento (§5.1: «Fuerza» ×1,15 al cuerpo, «Yoga» ×1,15 a las invocaciones…): `PROFESIONES` y `COMBATE` en
`data/ejercito.ts`, `inclinacion` y `ataque` en `domain/ejercito.ts`.

**El segundo guardián (nivel 4)**, hecho el 2026-12-27: la catástrofe natural de cada santuario, que cambia entre su tormenta
y su **gigante elemental**, formado de su estructura y de su tema ([catastrofe-guardian.md](catastrofe-guardian.md)). No sale de su base principal, y allí es la defensa más
poderosa de su santuario.

**Jefes finales** ([jefes-finales.md](jefes-finales.md)): el primero es **el Wendigo** (abajo), el del santuario de hielo. Dos por santuario, un hombre y una mujer, por diseñar con
Berón (ver la ley de los santuarios en [../canon/decisiones.md](../canon/decisiones.md)).

## 5. Los edificios: solo los que tienen lámina (Berón 2026-12-27)

> «Hay edificios que ya no deberían existir como la sala de yoga o el edificio de los maestros… cada edificio tiene varias
> salas, en el rts no se construyen pero son teóricas y deben reemplazar edificios inventados… y ofrecer las mejoras».

En el campo solo se levantan edificios del catálogo. Las salas de cada uno no se construyen: son sus **investigaciones**
(§5.1). `EDIFICIOS` en `data/ejercito.ts`:

| Edificio | Código | Papel | Da | De él sale |
|---|---|---|---|---|
| Edificio maestro | SAB-003 | principal | grados 1→2→3, población, algo de agua; multiespecie en el 2 (§5.0b) | residentes, luego maestros; y los Wendigos |
| Residencias | SAB-004 | población | +12 de población | nadie |
| Centro de alimentación | SAB-006 | recurso | alimentos y biomasa | nadie |
| Huerto solar | SAB-011 | recurso | energía | — |
| Taller | SAB-009 | recurso | materia técnica | — |
| Gestión hídrica | SAB-012 | recurso | agua | — |
| Centro de entrenamiento | SAB-001 | tropa | sus salas: mejoras de combate | guerreros y estrategas |
| Centro de ciencias | SAB-002 | avance | los paquetes de conocimiento | adeptos elementales |
| Centro de convivencia | SAB-005 | apoyo | artes, cultura y campeonatos; sus salas: mejoras de apoyo | nadie |
| Hospital | SAB-017 | apoyo | cura a turistas y animales y vive del seguro de vida; los rendidos descansan la mitad (§5.0c; 150 de conocimiento, grado 2) | médicos |
| Terminal de Vuelo | edificio 11, sin lámina | apoyo | trae turistas, externos y lo que se compra (§3.3). Ya está al empezar; no es núcleo | nadie |
| Comandante del Agua colosal | BIO-001 | defensa, **núcleo** | +60 de agua, se defiende solo. Ya está al empezar y no se construye (§5.0) | las insignias y los dos guardianes (con el grado 3) |

Ya no existen como edificios: sala de yoga y gimnasio (salas del Centro de entrenamiento), acogida de animales y escuela
de maestros (los da el Edificio maestro), vivero de esferas y núcleo del guardián (el Comandante del Agua) y
salón del grimorio (una sala del Edificio maestro). Una prueba lo vigila (`ejercito.test.ts`).

En el Polo, el comandante es el **Solar**: las mismas reglas, pero da 20 de agua, 30 de alimento (sus fresas) y 4 de energía por edificio, hasta 10 ([comandante-solar.md](comandante-solar.md) «En la guerra»).

### 5.0 Los núcleos: el edificio maestro y el comandante colosal (Berón 2026-12-28 04:53)

> «los comandantes-colosales no se crean, deben ser como el segundo núcleo del santuario, ya es preexistente igual que el
> edificio maestro y perderlo es fin del juego, de ese modo puedes precolocarlo en un buen lugar para que no desentone
> con los demás que se vayan colocando».

- **Ya están al empezar**, en todos los santuarios y también para el rival: el edificio maestro en el centro de la base y
  el comandante colosal **justo detrás de él** (visto desde el centro del campo), en el solar del anillo exterior que cae
  en ese eje (`solaresColosales`). Queda al fondo de la base, lejos de las salidas, y ese solar no se ofrece para construir.
- **Nadie los construye**: no salen en «Construir», `puedeConstruir` dice «existe» y el plan del rival no los lleva
  (`esNucleo`, `Edificio.nucleo`, `OBRAS`). Su precio queda solo para repararlo por partes (§5.3). Ya no piden
  conocimiento ni grado; **sus insignias y guardianes sí** (grado 3, como antes), y el plan del rival sube a ese grado
  donde antes construía el comandante (`grado:3`).
- **Perder cualquiera de ellos acaba la partida para su bando**, igual que perder el edificio maestro (suceso `fuera`, con
  `por`: cuál cayó). La ficha de cada uno lo dice («◆ Núcleo del santuario: si cae, pierdes la partida»).
- **Más de un colosal** (el santuario subterráneo tendrá dos): `SantuarioGuerra.colosales` da sus edificios (por
  defecto, solo «comandante») y cada uno tiene su solar: con dos, a un lado y a otro del eje. *Lectura nuestra (del
  coordinador):* basta perder uno. Un jefe final puede nacer de su colosal en vez del edificio maestro (`jefes[].casa`,
  `Partida.casa`).
- **Lo que cambia en la economía:** el agua (o la luz del Solar) del comandante corre desde el primer minuto. Una base
  recién empezada tiene 80 de agua para 24 que pide; la Gestión hídrica hace falta más tarde, al crecer.

### 5.0b El Edificio maestro, multiespecie, y los dos tipos de maestro (Berón 2027-01-02)

> «el edificio de convivencia ha vuelto a ser de artes y cultura y campeonatos, el maestro en nivel2 se vuelve multiespecie y las
> nuevas unidades generadas son todas maestros pero se distingue dos tipos de maestro, los que son animales que se pueden
> transformar en humanos y los que son humanos que se pueden transformar en animales, además de recursos ahora el edificio pedirá
> que se haya domesticado a una especie del santuario para poder pasar a nivel2, queda por definir las unidades que creará en
> nivel3 y si tiene algún requisito».

Sustituye a lo del 2027-01-01 (convivencia como «maestro 2.0» y nuevo núcleo). El nivel del Edificio maestro es el grado del santuario
(*lectura nuestra*). Datos en `MULTIESPECIE`, `data/ejercito.ts`.

- **Para subir al 2** hace falta, además de los recursos, una especie **domesticada**: un animal **de su tierra** vencido en un duelo
  (`Partida.domesticadas`; Berón ya usó «vencidos/domesticados» como lo mismo, §4.3). No valen ni los de otra tierra ni una quimera.
- **Desde el 2, quien se une es un maestro** (`llegaCon`): ya no salen residentes, y los relevos de los puestos llegan también de maestros.
  Los residentes que había siguen igual,
  y los que ya estaban en la fila al subir llegan como lo que se pagó: residentes. Los maestros cubren los puestos vacíos cuando no queda un residente libre.
- **Dos tipos** (`UnidadGuerra.origen`): el **maestro animal** llega con su forma de animal y se transforma en humano; el **maestro
  humano**, al revés. Los dos con el hechizo Transformación 🐾 (§7.8d). Llegan por turnos, tantos de uno como de otro, y son iguales
  en energía y fuerza (*las dos cosas, nuestras*).
- **En el 3, la simbiosis**: todos los residentes y maestros, y los que lleguen, son la **nueva raza** (las fichas de `cast-love`, «Roster base
  11»: «en nivel 3 alcanza la simbiosis de todos sus integrantes»; y «Toda tu gente, al completarse», Berón 2027-01-01): un 15 % más de
  energía y de fuerza (`NUEVA_RAZA`, *nuestro*), las dos formas y un aro verde. **Por definir** (Berón): qué unidades
  crea y si pide algo más. Mientras, siguen llegando los dos tipos de maestro y solo pide recursos.
- **El Edificio maestro es siempre el núcleo**, con el comandante colosal (§5.0).
- **Convivencia** es de artes, cultura y campeonatos: formaciones Asamblea, Taller de artes y Campeonato. Sin población propia ni gente que nazca en
  ella. El cuidado de los animales pasa al Edificio maestro, y el rol de estratega se aprende en el Centro de entrenamiento (las fichas: «preparación
  estratégica y de combate»). Conserva sus tres mejoras de apoyo: las fichas dejan pendiente qué pasa con ellas.
- **El rival** sigue llamando gente si le falta la especie, y a por la primera manda a más gente de la justa (`RIVAL.caza.primera`).
  Cuenta a los suyos por el sitio que ocupan, guarda la mitad de su población para los de más poder (`RIVAL.maestros`) y, mientras
  ahorra, llama a las insignias que puede pagar sin gastar lo que le falta. Medido (rival contra rival) en sabana, reino, fondo y polo: grado 2 antes del minuto 5.
- Pruebas: `domain/multiespecie.test.ts`.

### 5.0c El hospital: turistas, animales y el seguro de vida (Berón 2027-01-01)

> «el hospital sirve también para todo tipo de animales, los residentes normalmente son tan fuertes que el hospital sirve más para los
> turistas y animales del santuario, consigue dinero por el seguro de vida que ofrece; podría también servir de universidad? O el estudio
> de la medicina debería ir al edificio de ciencias? Entonces podría servir para formaciones médicas, imagino que tendría servicios de
> parto, diagnóstico, operación, morgue, pediatra, guarderia y demás, imagino que podría igualmente ser la unión de más de una torre».

- **El seguro de vida** (`HOSPITAL`, `data/economia.ts`; `Partida.seguro`): con alguien que atienda el hospital, **cada visita del santuario**,
  esté en el edificio que esté, paga 0,3 por hora. Sus pacientes (6 plazas, más al ampliarlo) no pagan otra cosa. Cuantas más
  visitas, más deja. Si nadie lo atiende o atacan el santuario, no entra.
- **Los animales de su tierra** que descansan de un duelo se levantan el doble de rápido (`cuidaAnimales`), los rete quien los rete. No los que
  siguen a un titán.
- **Los residentes** siguen igual: los rendidos descansan la mitad, sin pedir a nadie dentro.
- **Sus áreas son sus investigaciones** (§5.1): diagnóstico, quirófanos, partos con pediatría y guardería, y morgue. En la guerra nadie
  muere: a la morgue llega quien se va de viejo.
- **Dónde se estudia la medicina** (*propuesta nuestra, pendiente de Berón*): se **aprende** en el hospital, con pacientes (el rol de médico,
  que antes era de convivencia, y las formaciones Primeros auxilios, Partos y pediatría, y Prácticas de cirugía, grado 3), y se **investiga** en el
  Centro de ciencias (Investigación médica). Cambiarlo es cambiar el `edificio` de `medico` en `PROFESIONES` y el de cada una en `FORMACION` e
  `INVESTIGACIONES`.
- **Más de una torre**: es cosa de su lámina; las reglas no cambian. Reparto que proponemos: urgencias, diagnóstico y quirófanos; familias
  (partos, pediatría, guardería); y animales grandes, a ras de suelo; con la formación en medio y la morgue aparte.
- **El rival** lo tiene atendido siempre que el seguro pague el puesto (`compensaHospital`), y al final de su plan investiga sus áreas y lo amplía.
- Los números son *nuestros*. Pruebas: `domain/hospital.test.ts`.

### 5.1 Investigaciones: las salas de cada edificio, con su coste

`INVESTIGACIONES` en `data/investigaciones.ts` (nombres de los paquetes RTS de Berón, [guerra-paquetes-rts.md](guerra-paquetes-rts.md);
precios, tiempos y efectos, nuestros). Cada una se compra una vez y tarda; su edificio hace una a la vez y **las demás
esperan en cola** (Berón 2026-12-27: «me bloqueaba encolar investigaciones, eso se debe quitar»): se pagan al pedirlas,
hasta 5 por edificio (`PARTIDA.cola`, contando la que está en marcha), y una que pide otra antes puede ir detrás de ella
en la misma cola. Si un agujero negro se lleva el edificio, se pierden con lo pagado. El rival no hace cola: paga una a
la vez. Reglas: `puedeInvestigar` (`domain/ejercito.ts`) e `investigar`, `enCola` de cada edificio (`domain/partida.ts`).

| Edificio | Investigaciones |
|---|---|
| Centro de ciencias | **10 paquetes de conocimiento**, en orden (INV-01…10): +100, +100, +120, +130 (grado 1), +150 ×3 (grado 2), +200 ×3 (grado 3): 1 500 en total. Se pagan en energía y alimentos (los investigadores trabajan dentro) y, los últimos, también en materia técnica y biomasa: del primero (80 ⚡, 40 🍎) al último (360 ⚡, 280 🍎, 200 🔩, 130 🌿) · Investigación médica (recuperan ×1,25; grado 2) |
| Centro de entrenamiento | Fuerza (cuerpo ×1,15) · Yoga (invocaciones ×1,15) · Técnicas de combate (todo ×1,10; tras Fuerza) · Resistencia (energía ×1,2; grado 2) · Agilidad (andar ×1,15; grado 2) · Recuperación física (recuperan el doble de rápido; tras Yoga) |
| Centro de convivencia | Coordinación colectiva (todo ×1,05) · Recuperación mental (descansos ×0,75) · Cooperación en la reconstrucción (obras y reparaciones ×1,5; grado 2) |
| Hospital | Diagnóstico multiespecie (seguro ×1,5) · Quirófanos (descansos ×0,8, también los de los animales; tras Diagnóstico) · Partos, pediatría y guardería (visitas ×1,25 en todo el santuario) · Morgue y anatomía (investigar ×0,9 de tiempo) |
| Edificio maestro | **Salón del grimorio** (abre los Wendigos; solo si todos los santuarios de la guerra tienen jefe final) |
| Residencias | Ampliación residencial (+4 de población cada una) |
| Centro de alimentación | Conservación avanzada (alimentos ×1,25) · Nutrición avanzada (energía de la gente ×1,1; grado 2) · Nutrición intelectual (investigar ×0,75 de tiempo) |

### 5.2 Ampliar un edificio

Cada edificio (menos el maestro, que crece por sus grados) se amplía dos veces: **Mejorado** (grado 2, cuesta lo que el
edificio, 20 s) y **Avanzado** (grado 3, 1,6 veces, 35 s). Cada paso le da la mitad más de solidez, de producción (con sus
puestos tomados, §5.2c), de población y de agua (`EVOLUCION` y `rinde` en `data/ejercito.ts`, `ampliacion` en `domain/ejercito.ts`). En la vista
crece un 8 % por paso y su emblema lleva una estrella por paso; su arquitectura ampliada llegará con sus láminas.

### 5.2d La dureza, aparte de ampliar (Berón 2026-12-30 17:41 y 2026-12-31 10:15)

La gente llega al nivel 8 y cada nivel pega mucho más (§4.1); un edificio solo ampliado se quedaba en 2,25 veces su
solidez. Por eso hay dos mejoras distintas: **ampliar** (§5.2: producir, alojar y puestos) y **endurecer**, que solo
sube lo que aguanta y llega a la **dureza 7** (primero fue hasta la 6; Berón le sumó la 7 el 2026-12-31). La gente
llega al nivel 8, que sigue por encima de cualquier edificio.

| Dureza | Aguanta | Grado | Cuesta (del precio del edificio) | Tarda |
| --- | --- | --- | --- | --- |
| 1 | × 1 (de salida) | | | |
| 2 | × 2,6 | 1 | 0,6 | 15 s |
| 3 | × 6 | 2 | 1 | 20 s |
| 4 | × 15 | 2 | 1,6 | 30 s |
| 5 | × 30 | 3 | 2,5 | 40 s |
| 6 | × 90 | 3 | 4 | 50 s |
| 7 | × 180 | 3 | 6 | 60 s |

- **Parejo con las unidades**: el factor de cada dureza es la energía de la gente de ese nivel entre la del nivel 1
  (`aguanta` en `data/ejercito.ts`, sobre `NIVELES`). Como el golpe es una parte fija de la energía de quien pega
  (`COMBATE.golpe`), un edificio de dureza N aguanta de la gente de nivel N los mismos golpes que aguantaba de salida de la
  de nivel 1. Si cambia la tabla de niveles, la dureza cambia con ella. La base es la solidez de hoy (ya doblada con la
  energía de las unidades, §5.3): no se suma dos veces.
- **Aparte de ampliar**: se multiplican (`solidezDe` = solidez × `rinde(paso)` × `aguanta(dureza)`), no se piden una a
  otra, cada una tiene su carta y pueden ir a la vez en el mismo edificio (sus cargas, una junto a otra en la franja).
- **Todos los edificios**, también los núcleos (el maestro y el comandante colosal, que no se amplían). Al acabar, sube
  lo que aguanta y conserva el daño que tenía (lo que le faltaba sigue faltando).
- **Reparar** va con la dureza: se repara la misma parte por segundo, así un edificio duro no tarda 90 veces más.
- **El rival** endurece con lo que le sobra (`Rival.endurece`): el menos duro primero y, a igual dureza, sus núcleos; solo
  con `RIVAL.duroCon` (3) veces el precio a mano, para no frenar su plan ni sus insignias.
- **Se ve**: en «Mejoras», el bloque «Dureza del edificio n de 7» con la carta de la siguiente («Aguanta X en vez de Y: a
  la altura de la gente de nivel N»), su carga «Endureciendo» en la franja fija y, hecha, «· dureza N» junto a la solidez;
  al tope la carta se queda, apagada (§7.13).

Datos en `DUREZA` (`data/ejercito.ts`), precio en `endurecimiento` (`domain/ejercito.ts`), la orden en
`Partida.endurecer`; prueba, `domain/dureza.test.ts`.

### 5.2c Trabajar dentro: nada se produce solo (Berón 2026-12-30 17:05)

> «los edificios ya no producirán recursos de forma pasiva, como base los edificios necesitarán al menos una persona allí
> para cualquier desarrollo, como producir energía y demás recursos, cuando se amplíe a su máximo nivel tendrá todo
> automatizado de modo que ya no necesitará de una persona dentro, además su producción dependerá de las unidades dentro
> con un máximo por nivel, en el nivel máximo se produciría igual a tener todos los puestos llenos pero sin gente, la
> producción también crece con el nivel del trabajador».

- **Puestos** (`TRABAJO.puestos` en `data/trabajo.ts`, números nuestros): un edificio que produce tiene **2** puestos, y
  **3** una vez Mejorado. Con todos tomados por gente de nivel 1 da lo que da ese paso (`rinde`); con parte, esa parte;
  sin nadie, nada. Al ampliarlo a Mejorado da lo mismo que antes hasta que entra el tercero.
- **Avanzado, automatizado**: en su último paso ya no tiene puestos, su gente sale a su lado y produce al completo.
- **El nivel de quien trabaja**: cada nivel por encima del primero suma un 25 % a su parte (`TRABAJO.porNivel`,
  `pesoTrabajo` y `rendimiento` en `domain/trabajo.ts`).
- **Quién trabaja**: residentes y maestros. El héroe, los Wendigos, las insignias y los guardianes, no.
- **En su hoja**, entre la cabecera y las listas, una caja siempre presente y de un alto (§7.13, sin saltos): cuántos
  trabajan, cuánto rinde y los dos botones; automatizado, la misma caja con los botones apagados. `tools/guerra/saltos.mjs`
  lo mide (casos «huerto»).
- **Cómo se entra**: con gente elegida, tocar el edificio (entran los que quepan, los más cercanos primero); o en su hoja,
  «Entra el más cercano» (uno cada vez, de los que no hacen nada) y «Sale uno». `Partida.trabajar`, `entra`, `sacar` y
  `trabajo(e)`; la orden es `trabajar` y quien está dentro lleva `trabaja` (el id del edificio).
- **Dentro**: no está en el campo (ni se le ve, ni se le pega, ni recibe órdenes), recupera energía y **no ocupa
  población ni pesa en la manutención**: vive en su puesto. Por eso solo sale («Sale uno») si fuera cabe en la población. Si un agujero negro se lleva el edificio, sale donde estaba.
- **El arranque**: cada bando empieza con sus tres productores llenos (`TRABAJO.inicio`, 2 en cada uno) y con alguien
  atendiendo cada uno de los demás (§5.2e), además de sus cuatro primeros en el campo: hay ingreso desde el primer segundo.
- **Lo que sigue igual**: lo que un comandante colosal da y los regalos del Solar son suyos, con gente o sin ella, y el
  agua y lo que traen los puntos clave también. Investigar y llamar gente sí piden a alguien dentro desde el
  2026-12-31 (§5.2e).
- **El rival** (`Rival.trabajo`) llena los puestos de cada productor con gente suya sin tarea cerca de casa, guardando a
  sus cuatro primeros para pelear; si le falta, une a un residente más. Con rivales a la puerta de un edificio
  al que ya han golpeado (`RIVAL.defiendeM`), saca a quien trabaja dentro para defenderlo, y vuelven a entrar cuando se van. Quien va de camino a un puesto no sale con las oleadas ni con la caza. Medido IA contra IA con todo lo del
  2026-12-30 dentro: el grado 2 llega unos 35–45 s más tarde (sabana 509 → 543 s, polo 300 → 344 s), el 3 en el polo pasa
  de 470 a 656 s, y las partidas siguen acabando (sabana 768 s, polo 942 s).
- Vigilan: `domain/trabajo.test.ts` (la regla) y `domain/partida-trabajo.test.ts` (la partida y el rival).

### 5.2e Atender un edificio: investigar, llamar gente y las clases (Berón 2026-12-31 14:03)

> «llamar gente e investigar requieren a alguien, las guerras son el macrocosmos, por lo cual sería ver desde arriba como
> funcionan los santuarios, tengo entendido que está establecido que los recién llegados deben pasar por una iniciación
> para lo cual es necesario un trabajador, de igual manera es necesario tener alguien dando las clases de yoga y en la
> cocina».

- **Todo edificio tiene su puesto**. Los que producen, los suyos (§5.2c); los demás, **uno**: quien lo atiende
  (`TRABAJO.encargados`, `puestosDe` en `domain/trabajo.ts`). En un edificio que produce, cualquiera de los que trabajan
  dentro lo atiende.
- **Sin nadie dentro, el edificio** (`Partida.atiende(e)`, la pregunta única; `atencionDe(tipo)` dice qué hace en cada
  uno quien lo atiende, y `PARA_SIN_NADIE`, qué se para):
  - **no investiga**: no se puede pedir (motivo `nadie`) y lo que estaba en marcha se para donde iba;
  - **no llama gente**: quien llega pasa su iniciación con quien atiende el edificio del que sale (residentes y maestros, en el
    edificio maestro; insignias y guardianes, en el comandante). No se puede pedir y quien
    venía espera;
  Nada se pierde ni se devuelve: al entrar alguien, todo sigue.
- **Las clases** (la acogida, el yoga, la cocina y las demás formaciones) las da primero quien atiende el edificio, si
  tiene más nivel que el alumno. Sin nadie dentro no se paran: va a darla alguien libre de más nivel o se contrata a un
  externo (`Partida.instructorDe`, la regla del instructor, §7.3). Siempre hay alguien dando la clase; tener a alguien
  dentro ahorra sacarlo del campo o pagar a Leo.
- **Funciona solo** ampliado a su último paso, como los que producen; el edificio maestro, que no se amplía, en su grado 3.
- **Lo que no pide a nadie** (lecturas nuestras): subir de grado, ampliar y endurecer (son obra del edificio), lo que un
  comandante da y su defensa, y el descanso de los rendidos en el hospital.
- **Quién atiende**: los mismos que trabajan (residentes y maestros); tampoco ocupan población dentro. Mandar a alguien a
  un edificio suyo entero con el puesto libre lo mete a atenderlo.
- **El arranque**: cada edificio de salida empieza atendido (el maestro, las residencias y el comandante, con uno).
  Un edificio nuevo no: hay que meter a alguien.
- **El rival** (`Rival.trabajo`) atiende siempre su edificio maestro, con quien tenga más cerca aunque sea de su guardia
  (sin él no puede llamar a nadie); después llena los que producen; y los demás solo cuando les pide algo (una
  investigación, alguien que se una) y no hay nadie dentro (`sinNadie`), uno por tipo: cada persona dentro es una menos
  en el campo y una más que pagar. Con rivales a la puerta saca a quien trabaja en un productor, no a quien atiende.
  Medido con cuatro IA en la sabana (2026-12-31, antes → después): el primer grado 2 a los 531 → 585 s y el primer grado
  3 a los 887 → 876 s; atendiendo todos sus edificios sin pedirlo, ninguno llegaba al grado 3 en 1000 s.
- **Se ve**: la caja de trabajo de la hoja, la misma y del mismo alto (§7.13), dice «Atendido · investiga, llama gente y da
  clases» o «Nadie dentro · está parado» («Sin nadie no investiga ni llama gente»), con sus dos botones; las cargas
  paradas dicen «parado: nadie dentro»; las cartas, «Nadie lo atiende: mete a alguien a trabajar dentro»; y al acabar una
  obra, el aviso recuerda meter a alguien. `tools/guerra/saltos.mjs` lo mide (casos «entrenamiento»).
- En el mundo abierto la iniciación es el examen de llegada en el hospital con quien esté de turno
  (`sanctuary-one/data/iniciacion.ts`); en las guerras el hospital llega tarde, así que la recibe quien atiende el edificio
  del que sale cada uno. Ver a los residentes cumplir su jornada es de otro trabajo, sobre estos puestos.
- Vigilan: `domain/trabajo.test.ts` (los puestos y qué atiende cada edificio) y `domain/partida-atencion.test.ts`.

### 5.2b Las medidas, iguales para todos los santuarios (Berón 2026-12-27)

> «cada edificio se deben revisar en medidas de creación, lo ideal es que no exista tanta diferencias notoria entre
> edificios ni el área que ocupan… los comandantes ocupan mucho espacio y se pierde integridad… parece que los de hielo
> son mucho más altos… para rts se tendrían que elevar [los de la sabana] para que sean más altos y así igualarlos».

| Edificio | Alto | Ancho, como mucho | Suelo que ocupa (radio) |
|---|---|---|---|
| Todos | 15 m | 14,25 m | 7,2 m |
| Edificio maestro y comandante colosal | 19,5 m | 21 m | 10,5 m |
| Comandante de un punto clave (`COMANDANTE`) | 32 m | 24 m | 12 m |

> Berón, 2026-12-30: «es ideal que las unidades resalten más, puedes ver en Warcraft3 la comparación de tamaño… de modo
> que no parecen hechos a escala, los edificios supongo que los tendríamos que hacer más pequeños y separados para que
> puedan pasar las unidades no?; esto pasaría también con los animales del mapa».

- **Las unidades no van a escala con los edificios** (solo en las guerras; el mundo abierto conserva la suya). Un iniciado
  mide más de un tercio de un edificio (5,6 de 15 m; antes 3,45 de 20, un sexto). Todos los edificios quedan en tres
  cuartos de lo que eran, con sus proporciones.
- **Separados**: los anillos de la base, a 35 y 64 m (antes 34 y 60). Entre dos vecinos quedan 11 m o más (antes, desde
  2,5), por donde pasa cualquiera que ande (`PASO_ENTRE_M`; una prueba cruza la base llena con unidades de todos los niveles).
- **Los animales**, por su nivel y no por su especie (Berón 2027-01-01, §4.1): caben en la caja de una insignia de su nivel, tan altos
  como una persona (`altoDe`) o 1,29 veces eso de largo (`largoDe`), lo que llegue antes: 7,2 m en el 1, 13,1 en el 3 y 18 en el 5. Las crías, la
  mitad; los de charca, un 15 % menos. Al crecer, el grupo se separa (`ensancha`).
- **De Warcraft III**, solo la idea: cada unidad ocupa lo que pide su importancia y no su talla real, porque lo que cuenta es
  que se lea ([foro de Blizzard](https://us.forums.blizzard.com/en/warcraft3/t/should-certain-units-be-so-gigantic/4010));
  los edificios de producción dejan un margen a su alrededor y entre dos de ellos pasan todas las unidades
  ([WC3 Gym](https://warcraft-gym.com/human-base-building-guide/)). Un soldado de a pie tiene 31 de radio
  ([Hive](https://www.hiveworkshop.com/threads/collision-size.309631)). No se encontró una fuente con el alto de sus edificios: las proporciones son nuestras.
- Un toque en la cabeza de una unidad cuenta como suyo (`hasta` de `guerra-vista.ts`), y el edificio maestro y el colosal alcanzan 28,5 y 31 m desde
  su borde, para guardar los mismos solares que antes.
- Se apartan más unos de otros (`AIRE`) y el golpe de cerca llega a 3 m (antes 2), para que las peleas salgan como antes.

- `MEDIDAS` y `RADIO` en `data/partida.ts`; `tallaEdificio` en `guerra-modelos.ts`. Cada modelo se escala **sin
  deformarlo** hasta el alto o el ancho, lo que llegue antes. Los que flotan cuentan el alto desde el suelo.
- Un modelo bajo para su ancho se **eleva**: los seis de la Sabana, sobre troncos más largos que en su lámina (`ELEVA` en
  `tools/blender/rts_edificios.py`; lo colgado conserva su largo). Los hechos por código se suben solos a un gran tronco
  (`alzado`).
- Los del Polo **no se estiran**: van con las proporciones de su lámina (Berón, 2026-12-30: «Las laminas deben coincidir»). El
  Centro de Entrenamiento es más ancho que alto, así que llena el ancho y se queda en 15 m de alto.
- Antes: la Sabana medía de 10 a 15 m y el Polo de 16 a 24; el colosal ocupaba 43 m de ancho y tapaba a sus vecinos.
- Lo vigila `guerra-medidas.test.ts`: 10 % de margen en el alto (0,7 si es apaisado y llena el ancho), y al menos 0,7 del ancho. Los números son nuestros.

### 5.3 Construir y reparar (Berón 2026-12-27 12:11)

> «la reparación y construcción también debe costar recursos pero es mas barato que construir uno, para hacerlo lo que
> se debe pensar es que se divide el coste del edificio para sus puntos de energía de modo que repararlo es pagar una
> parte de lo que cuesta su construcción, hasta ahora me da la impresión de que los edificios se construían solos y eso
> es correcto, los ciudadanos no se generan como unidades de modo que se debe retirar al constructor como unidad, sin
> embargo los wendigo y el heroe si que pueden participar en reparaciones y construicciones disminuyendo el tiempo».

> 2026-12-30 17:05: «todos pueden construir y reparar, ya no se harán automáticamente si no que para construir la unidad más
> cercana comienza el edificio en caso que no se haya seleccionado a alguien, si había alguien o un grupo seleccionado,
> entonces ese grupo construira o reparará y eso disminuye el tiempo pero le cuesta energía a los involucrados».

- **Nada sube ni se repara solo**: sin nadie al lado, la obra se queda parada y su hoja lo dice. El constructor sigue sin ser
  una unidad (sigue en el canon, `PROFESIONES`): **lo hace cualquiera**. Cada bando empieza con tres guerreros, un explorador y su héroe.
- **Quién va** (`Partida.construir`, `mandar`, `llama`): quien esté elegido, o el grupo entero. Sin nadie elegido, el más
  cercano por el camino que ande (antes el que no hace nada). Si no hay nadie libre, la obra espera al primero que lo esté
  (`EdificioGuerra.espera`). En la hoja del edificio, «Que venga alguien a construir» o «a reparar» llama a uno más.
- **Más gente, menos tiempo** (`manosDe`, `PARTIDA.ayuda`): cada uno pone 1, 1,5, 2, 2,5, 3, 4, 5 o 6 manos según su
  nivel, a 8 m del borde como mucho, y el ritmo es (1 + manos) / 2, hasta 12 manos: con una persona va como antes iba
  sola; con cinco recién llegados, el triple de rápido. Ampliar e investigar
  no son obra de fuera: van con la gente de dentro del edificio, que es otra regla del mismo mensaje.
- **Reparar cuesta** la parte del precio que se repara (`reparacion` en `domain/ejercito.ts`), y hay que mandar a alguien; no
  se puede mientras recibe hechizos (6 s de calma). `Partida.repara` dice «si», «no», «falta» (recursos) o «manos» (nadie).
  *Lectura nuestra: el precio del edificio entero es el de su primer paso, esté ampliado o no.*
- **Al acabar**, cada uno sigue con otra obra a medio levantar a menos de 60 m (`HEROE.obraSigueM`), nunca con una reparación
  que nadie pidió. La catástrofe solo trabaja dentro de su base.
- **El rival** hace lo mismo: manda a dos de los suyos libres a cada obra cerca de casa (`Rival.obras`, `RIVAL.obreros`), y en los
  puntos clave construye su guardia.

### 5.4 Todo cansa (Berón 2026-12-30 17:05)

> «todas las acciones restan energía a las unidades, de modo que lanzar un ataque les resta energía pero también al rival,
> con eso en mente supongo que debemos duplicar la energía de todos los niveles para que puedan durar más?»

- **La energía de cada nivel, doblada** (`NIVELES`): 200, 520, 1200, 3000, 6000, 18 000, 36 000 y 60 000. El golpe es ahora la
  veinteava parte (`COMBATE.golpe`), así que pega como antes y se aguanta el doble. Los animales, igual.
- **Lo que cansa cada cosa** (`CANSA`, parte de la energía propia; *los números son nuestros*): un golpe 1 %, un hechizo o cambiar
  de forma 4 %, construir 2 % por segundo, reparar 1,2 % y curar 0,5 %. **Andar, descansar y formarse no cansan** (*lectura nuestra*).
- **Cansarse no rinde a nadie** (*nuestro*): al 5 % se queda **sin aliento** (barra azul), deja de pelear, lanzar, curar y
  construir, y vuelve al llegar al 30 %. Se recobra en calma, que ahora cuenta también lo que hace uno mismo.
- **Equilibrio**: con el doble de aguante los asedios salían más fáciles, y las defensas de los edificios pegan también el doble.
  En ocho guerras entre rivales automáticos, la media pasa de unos 14 a entre 16 y 19 minutos, y la gente está sin aliento un 3 a 5 % del tiempo.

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
  Polo se libera solo para volar; en las guerras se libera por su hechizo pasivo (§4.2). **Pendiente:** la postura de rodillas con la
  mano bajo la esfera (recibir al cerdo) se ajustó al cuerpo anterior; si `GUARDIAN_DE_EMBLEMA_S1` vuelve a `wendigo`,
  hay que reajustarla al nuevo (más encorvado, caderas más anchas).

## 7. La vista: una guerra jugable (hecha, 2026-12-26)

Portada → Guerras → «Crear partida»: una persona contra de 1 a 7 rivales de IA, con la **Sabana** y el **Polo del dragón**
(los demás escenarios salen con su porqué, `faltaSala` en `ui/guerras.ts`). Todos los números de la partida son nuestros.

| Qué | Dónde |
|---|---|
| La partida, pura y a pasos fijos de 0,1 s (producir, construir, investigar, reclutar, andar, hechizos, rendirse y volver, absorber, ganar) | `domain/partida.ts`, números en `data/partida.ts` |
| Las seis insignias de cada santuario (nivel 3): en la hoja del Comandante del Agua salen **en lista**, una carta cada una, que dice qué le hicieron los humanos (Berón 2026-12-30 14:51: «los insignia deberían aparecer en lista»). `jefe` guarda cuál es, como en los niveles 4 y 5; **solo una de cada** (Berón 2026-12-27 22:44: la que ya está, en camino o descansando, lleva su ✓ y no se llama otra vez; si se despide, su sitio queda libre); sin elegir, la ficha ofrece la primera que falta; el rival también, empezando por una al azar en cada partida, y la primera le llega tras su primer jefe final o guardián. Las seis cuestan y valen lo mismo: se distinguen por su forma | `insignias/data/insignias.ts`, `Partida.reclutar` |
| El rival: un plan en orden, ahorra, recluta, viene en oleadas que crecen y defiende su casa; paga lo mismo que una persona | `domain/rival.ts` |
| Lo que lleva cada santuario: modelos, maestros, sus seis insignias, guardianes y jefes finales | `data/santuarios-guerra.ts` (un santuario nuevo es una entrada) |
| Seis edificios del Polo (maestro, residencias, entrenamiento, ciencias, cultivo y convivencia), hechos desde las láminas de Berón (22 000 a 34 000 triángulos, 280 a 517 KB), con la tela de sus estandartes aparte, del color del bando, y su cristal aparte, transparente | `tools/blender/rts_polo.py` → `public/modelos/guerra/`; [guerra-revision.md](../edificios-arbol/guerra-revision.md) «Polo» |
| Los edificios de la Sabana (SAB-001…006), el Comandante del Agua (`bio-001`) y su mini (`bio-001-mini`), hechos desde las láminas RTS de Berón (2 000 a 25 000 triángulos, 21 a 313 KB) | `tools/blender/rts_edificios.py` → `public/modelos/guerra/`; lo que traen los paquetes (unidades, investigaciones) y en qué no casan con estas reglas: [guerra-paquetes-rts.md](guerra-paquetes-rts.md) |
| Versiones ligeras (4 000 a 17 000 triángulos, unos 100 KB) del taller del Polo, que aún no tiene lámina, los dragones y los cuatro Wendigos reales (los de la Sabana y la del Polo, envueltos en una sola piel, `envolver`: sus cuerpos son miles de placas sueltas; en la del Polo cada cubo toma su color inclinado hacia lo claro, `claro`, para que el hueso pálido no se ahogue en el hierro oscuro, y va sin sus hilos de brillo) | `tools/guerra/ligeros.mjs` → `public/modelos/guerra/` (volver a correrlo si cambia un modelo) |
| Los edificios que aún no tienen modelo, hechos por código con su seña vista desde arriba | `adapters/three/guerra-modelos.ts` `SENAS` |
| El mapa: montes, bosques, caminos y puntos clave, y por dónde se anda (§7.1) | `domain/terreno.ts`, números en `data/mapa.ts` |
| La niebla de guerra de cada bando (§7.1) | `domain/niebla.ts`, dibujo `adapters/three/guerra-niebla.ts` |
| Los animales del campo, en sus grupos reales | `domain/fauna-campo.ts`, especies en `fauna` de `santuarios-guerra.ts` |
| El campo (un bioma por bando y la catástrofe en los límites), la vista y los mandos | `guerra-campo.ts`, `guerra-vista.ts`, `ui/guerra-hud.ts`, `src/guerra.ts` |

- **Mandos** (móvil primero): joystick para la cámara (con un dedo se elige gente), +/− o pellizco para el
  zoom y el mapa redondo, tocado o arrastrado, para ir a un sitio. Tocar a alguien o arrastrar un recuadro elige gente; «Tropa», a todos los
  que combaten; luego se toca el suelo o un rival. **«🏠 A casa»** hace volver a los elegidos a su base, donde esperan vivos
  y con su nivel (`Partida.aCasa`; Berón 2026-12-30: antes el botón los borraba). Los edificios se ponen en los 17 solares de alrededor del principal y en los de los puntos clave donde se tiene gente (§7.1).
- **Roles** (`OFICIOS`, §7.11): cada uno ayuda a los de alrededor, o pelea, ve o anda mejor. Nadie en el campo sube la producción: quien produce trabaja dentro de su edificio.
- **El panel de un edificio** (tocándolo): su gente («Unidades»), sus salas («Salas e investigaciones», con precio, efecto,
  tiempo y por qué no cuando no se puede; de los paquetes de conocimiento, los dos siguientes) y «Ampliar el edificio».
- **Nivel 5**: solo juega si todos los santuarios de la guerra tienen sus jefes finales. Cada santuario lleva a los dos,
  él y ella, con su forma humana y la liberada (§4.2; `jefes` en `santuarios-guerra.ts`, `modelo` y `humano`): el Wendigo y la Wendigo de la Sabana, el Wendigo y
  la Wendigo del Polo, el Wendigo y la Wendigo de las Nubes y los dos del Fondo Marino (provisionales). En el Edificio maestro hay una carta por cada uno y se elige a cuál llamar: **solo uno de cada Wendigo**
  (Berón 2026-12-27 22:44; antes, 3 en total y se podía repetir); el rival llama al que le falta.
- **Conocimiento**: no paga nada, pero se compra (§5.1). Los jefes finales ya no piden conocimiento (2026-12-30).
- **El rival** (`RIVAL.plan`): una sola lista en orden con edificios, investigaciones (`inv:`), ampliaciones (`amp:`) y grados (`grado:`);
  ahorra para lo que no puede pagar aún, y para alguien de más poder cuando solo le falta el precio. IA contra IA: grado 2
  hacia el minuto 3, grado 3 hacia el 7 (su comandante ya está al empezar, §5.0); las partidas acaban.
- **Trampas para probar** (Berón 2026-12-27), en la hoja de la pausa, solo para el bando propio (`Partida.trampa`,
  `PARTIDA.trampas`): **ver todo el mapa** (sin niebla; al quitarla, lo visto queda conocido), **recursos sin límite** (los
  cuatro que se gastan, siempre a 9 999, y también el conocimiento, con sus marcas, «de ese modo puedo probar cualquier
  unidad fácilmente», Berón 2026-12-27 12:11), **todo ultrarrápido** (obras, investigaciones,
  ampliaciones, grados y reclutas, 40 veces más rápido) e **invencibles** (Berón 2026-12-30 14:51: «agrega trampa de
  invencibilidad»): mientras está puesta, nada quita energía a la gente propia ni solidez a sus edificios (golpes,
  hechizos, auras, la respuesta de un animal, la niebla que cansa); sus golpes siguen valiendo. *Lectura nuestra: es un
  interruptor, como las otras tres, y cubre gente y edificios; `Partida.siente` y `Partida.gasta`.*
- **La hoja de un edificio** tuvo tres listas (Berón 2026-12-30 14:51); desde el 2026-12-31 se queda con las unidades, y formaciones y
  mejoras van en su propia hoja (§7.14).
- **Cansancio**: cada 8 minutos los descansos duran otro tanto más; sin eso, dos bandos llenos no acababan nunca.
- SAB-006 (Centro de alimentación) da alimentos y biomasa hasta que SAB-007 (campos) tenga lámina.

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
  En cada uno, un **mini comandante del agua** (12 m de radio y 32 de alto; el principal, 10,5 y 19,5) con 6 solares, de quien
  llegue. Se construye si se ve el solar, o sea, con gente o un edificio propio allí. *Decisión nuestra*: con un edificio
  en pie a su lado, el comandante trae 30 de agua por minuto (canon: las extensiones de BIO-001 llevan el agua). Cuando
  haya un recurso propio de esos puntos, sustituye a esto. Modelo: `bio-001-mini` (`COMANDANTE.modelo`); mientras llega, `comandante-guerra.ts`.
  **De quién es la tierra de cada punto** (`Terreno.ladoPunto`; *decisión nuestra*): el cercano a una base, de ese
  bando; de los que quedan entre dos bases, uno para cada bando (su claro entero es de su tierra, `dueno`); el del
  centro, de nadie. Así cada bando tiene dos en su tierra, juegue en el orden que juegue.
  En la tierra de un bando del Polo el punto clave es del Comandante Solar ([comandante-solar.md](comandante-solar.md)):
  no hay figura en el centro, sino sus **krill arcoíris volando en círculos sobre el área de construcción** (Berón
  2026-12-27; dos corros, uno sobre los solares y otro dentro, `KRILL_CLAVE` de `guerra-vista.ts`), desde que se ha
  visto el sitio. El centro sigue sin pisarse (su mar), para que el mapa sea igual para todos. **Da energía** («los
  comandantes-solares serían los puntos de construcción en el mapa de hielo pues es lo que provee del recurso que
  permite la vida», Berón 2026-12-27): 15 de agua y 25 de energía por minuto a quien tenga un edificio a su lado, sea
  del santuario que sea (`clave` del comandante, `traeClave`, `Partida.traen`; en la partida, por su ritmo, 125 de
  energía, que es lo que dicen el aviso y la ayuda). El del centro es Solar solo si todos los bandos son del Polo; si
  no, del Agua (`Partida.santuarioClave`). *Números nuestros*: la mitad del agua de
  un punto de BIO-001 y la otra mitad en energía, al mismo precio que en el colosal; así el Polo no se queda sin agua
  ni saca ventaja. Esa energía no depende del agua; sí de la manutención y de las investigaciones de energía.
- **Niebla de guerra**: negro lo que no se ha visto; en gris lo visto que ya no se ve, con los edificios rivales como
  estaban la última vez; en color lo que ven los propios (44 m cada uno, el explorador 70, el principal 96). Vale para
  el campo, el mapa redondo, los hechizos y lo que se puede tocar. Se despeja al acabar la guerra.
- **La rival, con la misma niebla** (*lectura nuestra*): manda a su explorador, solo va a por lo que ha visto, reúne cada
  oleada fuera de su base antes de salir y se asienta en puntos clave (`RIVAL.puntos`).
- **Edificios de frente a la cámara**, los de todos los bandos: la cámara no gira y así se ve la fachada de las láminas.
- **Vegetación y animales**: acacias, baobabs, matorral y hierba en la Sabana; en el Polo, donde no crecen árboles
  (Hinlopen), el paso lo cierran bosques de seracs, y hay tundra con sauce polar y amapolas. Los animales no toman parte y se dibujan más grandes que en el mundo abierto (`largoDe`, §5.2b).
- **Hábitats** (Berón 2026-12-27: «muchos animales estaban acumulados en un pasillo, se supone que se deben mover
  libremente por el mapa sin que les importe los humanos, pero sería ideal que tuvieran sus hábitats recreados… como si
  fuesen la sabana original o polo original y sería regla para creación de futuros mapas»; regla §6.5 de
  [reglas.md](reglas.md)). En la tierra de cada bando hay cinco hábitats y la guarida de su abominación (§7.1b), en el mismo sitio girado para todos
  (`HABITATS` de `data/mapa.ts`; `Terreno.habitats`): un claro de unos 40 m de radio fuera de los caminos, con su senda
  desde el más cercano; el primero tiene agua en el centro y el cuarto, una roca (no se pisan; por encima del agua se
  ve). Para que quepan, el campo creció 28 m por detrás de las bases (`detrasM` 150); las bases y los caminos siguen
  donde estaban. Qué es cada uno y quién vive en él lo dice su santuario (`habitats` de `data/santuarios-guerra.ts`,
  tomado de su escena):

  | Hueco | La Sabana ([sabana-map.md](sabana-map.md)) | El Polo ([polo.md](polo.md)) | Los acantilados del Karakórum, la tierra anterior del reino ([bioma-s3.md](bioma-s3.md); la de ahora, §7.6) | El fondo de la fosa ([santuario2.md](santuario2.md)) | El oasis (§7.9) |
  | --- | --- | --- | --- | --- | --- |
  | Agua | La charca: elefantes en la orilla, hipopótamos en el agua, facóqueros | El respiradero de la banquisa: focas anilladas junto al agujero y el oso al acecho | El remanso del río: ánsares indios y palomas nivales | La compuerta de la nave, abierta: pepinos de mar y anfípodos en su borde | El lago del oasis: proteos y gaovicas en el agua, gambas en la orilla |
  | Claro | La pradera de hierba corta: ñus, cebras y gacelas | La tundra de musgo: renos | La pradera alpina: íbices y marmotas | El campo de xenofióforos: ofiuras y el pepino nadador | El bosque de hongos: escarabajos e isópodos |
  | Claro | El arbolado de acacias: jirafas | La pedrera de las madrigueras: la familia de zorros | El pinar de pino azul: markhores | La carroña: peces caracol, anfípodos y un gusano de escamas | Las terrazas de travertino: anfípodos |
  | Roca | El kopje: los leones a su pie | El ventisquero de la guarida: la osa con dos oseznos | El farallón: el leopardo de las nieves y los buitres | Las chimeneas: anfípodos gigantes y el pez cusk | La percha: los murciélagos vuelan a su alrededor |
  | Claro | El llano abierto: avestruces y un guepardo | La playa de grava: morsas | El canchal: bharales y perdices nivales | Las lavas del volcán: pepinos de mar y el pez cusk | El jardín de cristal: isópodos y escarabajos |

  **En el mapa redondo, cada hábitat lleva una señal** del color del nivel de dificultad de sus animales (Berón 2026-12-27:
  «en el mapa deberían ser visibles como los puntos clave de construcción con el color que represente su nivel de
  dificultad, ahora mismo imagino que todos son nivel 1»): verde, amarillo, naranja, rojo y morado, del 1 al 5
  (`nivelGrupo`, §7.8). *Decisión nuestra*: se ven desde el principio, también a oscuras, para saber adónde ir a
  buscarlos; los animales mismos solo se ven donde alcanza la vista de alguien propio. Bajo
  cada animal va su sombra, y la nieve de la guarida y el hielo del respiradero son algo azulados, para que el oso
  blanco se distinga.

  **Los que cazan y los que van en manada se distinguen** (Berón 2026-12-27: «tener en cuenta los que atacan/están en
  pack»), con el mismo color del nivel: un **triángulo** si el grupo caza y un **rombo** si va en manada; lo
  demás (una madre con sus crías, uno suelto que pasta), un punto. **Una señal por grupo y solo en el mapa redondo** (Berón
  2026-12-30, §7.8): sobre los animales, en el campo, no hay ninguna. Las que se pisan se separan (`src/ui/signos-mapa.ts`). *Caza* (real) quien desgarra a su presa según la tabla de alimentación
  (`ALIMENTACION`, «desgarrar-presa»: león, guepardo, oso polar, zorro ártico, leopardo de las nieves; `caza` del
  grupo, lo mira la prueba). *Va en manada* (decisión nuestra) el grupo de 3 adultos o más (`MANADA_DESDE`,
  `claseFauna`).
  Los animales siguen sin atacar por su cuenta; solo responden a un duelo (§7.2).

  Los animales (`domain/fauna-campo.ts`) pasean por su hábitat y **no hacen caso a nadie** (ya no huyen de la gente), salvo que se les rete (§7.2).
  Algunos van cada varios minutos a otro hábitat y vuelven (ñus, cebras y jirafas a beber a la charca; el oso, de su
  respiradero a la playa), por bosques y caminos (`Terreno.campoFauna`): rodean montes, agua, bases y solares. Los
  tamaños de los grupos, los radios y los tiempos son nuestros; cada hábitat se pinta como en su escena (`PAISAJES` de
  `guerra-campo.ts`: barro y carrizos, acacias sueltas, bloques de granito, termiteros; hielo, saxífraga, piedras,
  nieve, grava).

### 7.1b Las guaridas de las abominaciones (Berón 2026-12-31)

> «se crean hábitats especiales para las abominaciones en los mapas».

- **Una por tierra**, el sexto hueco de `HABITATS` (`nucleo: "guarida"`): solo para la abominación, sus dos quimeras y su
  grupo. Los animales que antes la llevaban siguen en su hábitat, ahora solos (nivel 1 o 2). *Todo lo demás es propuesta nuestra.*
- **Un claro cercado de bosque** (34 m de radio, `cercoM` 14): se entra por su senda. Con dos bandos queda en la otra
  punta de la base (365 m); con cuatro a seis, más pequeño (24 m) y más cerca, porque no hay más sitio.
- **Lo que hay en medio la distingue de lejos** (`GUARIDAS` de `guerra-guaridas.ts`), de las plantas de su abominación; no
  se pisa, y el grupo se queda siempre por delante, donde la cámara lo ve.

  | Tierra | Guarida | Quién vive en ella |
  | --- | --- | --- |
  | La Sabana | El baobab hueco: raíces como garras y una puerta con luz morada | Leones |
  | El Polo | El jardín de verano: témpanos en pie y, dentro, la tundra en flor | Renos |
  | El reino | El tronco hueco de un licopodio gigante caído en pie, con luz dentro y helechos encima | Arthropleuras |
  | Los acantilados | El nido gigante: ramas de pino azul sobre un pilar de roca, con tres huevos | Buitres |
  | El fondo | Los lirios gigantes: un lirio de mar de 21 m entre otros menores | Ofiuras |
  | El oasis | El hongo madre: el hongo violeta más viejo, con cristales a su pie | Escarabajos de cueva |

- **En el mapa redondo**, un aro morado la señala desde el principio, a trazos mientras la abominación no ha nacido (§7.17).
- **Nevaeh no se esconde en ninguna** (`escondites`): a ella se va a aprender. Y el rival no llama a cazar a su alumno entre una lección y otra.
- Lo vigilan `terreno.test.ts` (cabe con 2 a 8 bandos, cercada y con entrada), `grupos-fauna.test.ts` (nadie más vive en ella, no queda
  tapada) y `guerra-guaridas.test.ts` (cada santuario tiene la suya).

### 7.2 Los duelos con los animales del santuario (Berón 2026-12-27)

> «Los maestros nivel 2 son el resultado de generar una simbiosis con los animales del santuario, por ende para
> desbloquearlos sería necesario enfrentar a los animales del santuario».

- Con gente elegida se toca a un animal adulto (llevan un aro claro) y se le reta a un **duelo amistoso**: responde
  **su grupo entero** (Berón 2026-12-30, §7.8), cada uno a por el más cercano de quienes los retaron; a cero de energía se tumba
  y, cuando su grupo queda en paz, descansa 150 s y se levanta entero; si le dan de comer, 15 s (§7.17). Las crías no juegan.
  Vencido uno, la gente sigue con los demás adultos de su grupo. Sin retarlos, siguen sin hacer caso a nadie (§7.1).
- Su energía es la de su nivel, como la de la gente (§4.1), y su golpe, la veinteava parte: un animal de nivel 1 vale por un iniciado. Números nuestros, en `data/duelos-fauna.ts`; reglas, `domain/duelos-fauna.ts`.
- Cada bando guarda las especies que ha vencido (`BandoGuerra.vencidos`, suceso `vencido`).
- El rival manda a los suyos al grupo más fácil de su tierra que le falte, juntos y con la energía que pide, los más fuertes primero (`RIVAL.caza`; si está lejos de tenerla, siguen entrenándose);
  donde hay quimera o abominación, solo si le falta vencerla para su siguiente nivel, con gente de sobra (`grandeQueToca`), y sus oleadas la esperan un rato. Su héroe, solo a los grupos con menos energía que él.

### 7.3 El héroe de cada bando (Berón 2026-12-27)

> «Podemos agregar a cada santuario un héroe que suba niveles, podemos ofrecer a todos los humanos que tenemos… el héroe
> aparecería desde el principio del juego con las demás unidades y puede subir 6 niveles y desbloquear hechizos… debe
> entrar en los edificios y realizar las actividades de formación, también debe enfrentarse a los animales del santuario…
> en nivel 1 el héroe tendría el mismo poder que los demás individuos de nivel 1».

- **Se elige en la página de Guerras**, tocando el retrato de cada jugador: los 33 humanos de los santuarios
  (`data/heroes.ts` `HUMANOS_HEROE`; todos menos Nevaeh, §7.3.3), uno distinto por bando. El bando toma su nombre, salvo que se le haya puesto otro.
  `Guerras.propios` admite además los que haga la persona (ids `propio:…`).
- **Está desde el principio**, no ocupa población ni sitio de jefe final, y no se le puede despedir. En nivel 1 es un
  guerrero más; su poder por nivel es el de todos (`NIVELES`), así que lo distinguen sus hechizos especiales (§4.2).
- **Se forma dentro de los edificios** (`FORMACION`, 21 actividades en 11 edificios, una vez cada una en cada nivel: al subir se repiten): va hasta allí,
  entra, no está en el campo mientras dura y sale con su experiencia. Si se le manda a otra cosa o el edificio cae, sale
  sin ella y recupera lo pagado. Dos piden el edificio principal de grado 2 o 3. **Se encolan**: libre (o descansado),
  sigue con la siguiente; si se le manda a otra cosa, la cola se cancela (✕ en su fila hace lo mismo).
- **Vencer a los animales da experiencia** (§7.2) a todos los que participan (Berón 2026-12-31 10:15: «vamos a recuperar la exp ganada por
  combates»; la había quitado el 30 a las 17:05): 8 más un octavo de la energía del animal, y un tercio si ya venció a esa especie
  (`HEROE.duelo`); quien no es héroe ni Wendigo, la mitad. Como mucho un nivel de una vez, y hasta el 7. Construir no la da.
- **La gente del rival también la da** (Berón 2026-12-31 14:03): al rendirse alguien, a todos los que le han quitado energía desde que estuvo en calma,
  con la misma cuenta, por la energía de su nivel; de los siguientes de ese mismo nivel, un tercio.
- **Cada formación cuesta recursos por persona**, «más elevado conforme al nivel»: por cada punto de experiencia, 0,4, 0,6, 0,9, 1,3,
  1,8, 2,4 y 3,2 de energía del nivel 1 al 7, y la mitad de comida (`PRECIO_FORMACION`, *nuestro*). Llegar al 7 le cuesta al héroe unos
  1900 de energía. Se paga al pedirla, al precio del nivel que tendrá para entonces, y se devuelve si no se acaba.
- **Construye y repara** como todos (§5.3): cuantos más niveles, más rápido.
- **Los niveles** piden 0, 90, 220, 400, 630, 900, 1250 y 1700 de experiencia (ocho niveles desde el 2026-12-30 15:34). Toda la
  formación suma 695 y basta para cada nivel; quién la da, en §7.3.4. Al subir queda con la energía llena. Números nuestros.
- **En la partida**: su botón con el retrato, el nivel y lo que falta para el siguiente; «Formación de…» en el panel de
  cada edificio; en el campo es él mismo (`public/modelos/guerra/heroe-<id>.glb.gz`, `tools/guerra/heroes.mjs`), con un
  aro dorado, su retrato encima y más grande con cada nivel: como un maestro en el 2, como un Wendigo en el 5 y 15,6, 17,2 y
  18,8 m en el 6, el 7 y el 8 (`altoDe`).
- **El del rival** también se forma, trabaja en las obras de su casa (antes de las cacerías o cansado) y vence a las especies que le faltan a su bando, y va con las visitas desde el nivel 4 (`RIVAL.heroe`).
- **Aprende cuatro hechizos especiales**, en el 2, el 4, el 6 y el 8 (§4.2), y como su golpe crece, crecen todos.

#### 7.3.1 Los Wendigos, héroes secundarios (Berón 2026-12-30)

> «Los wendigos ahora también deben crearse en nivel 1, son héroes secundarios de modo que solo llegan a nivel 5 mientras
> el héroe principal llega a nivel 6». Y el mismo día, 14:51: «los guardianes y wendigos hasta el 6 y el héroe principal hasta el 7»; «parece
> que los wendigos no están creciendo lo suficiente, se supone que la escala por niveles es similar en humanos».

Llegan en el nivel 1 y ganan experiencia como el héroe (formaciones y animales; cada uno, la suya), con sus mismas
marcas, hasta el 8. *El reparto es propuesta nuestra* (`HEROE.secundario`, `APRENDE.jefe`):

| Nivel | Energía y golpe | Hechizos | Forma liberada | Alto, de persona y liberado |
|---|---|---|---|---|
| 1 | los de cualquier iniciado (200) | ninguno | — | 5,6 m |
| 2 | los de un maestro (520) | **el de su tierra** (ventisca, espinas…) | — | 8,6 m |
| 3 | los de una insignia (1200) | + su **forma liberada**, pasiva | **sí** | 10,2 y 12,8 m |
| 4 | los de un guardián (3000), sin volar | los mismos | sí | 11,8 y 14,8 m |
| 5 | los de siempre (6000) | + **uno propio** | sí | 14 y 17,5 m |
| 6 a 8 | los de un héroe de su nivel (18 000, 36 000 y 60 000) | los mismos | sí | 15,6 a 18,8 m, y un cuarto más |

- **Llamarlos** sigue pidiendo el «Salón del grimorio» y ocupa 5 de población en cualquier nivel. El primero no cuesta; el
  segundo pide grado 2 y cuesta 200 de energía y 50 de materia técnica (antes 425 y 100, y 300 de conocimiento). Tardan
  20 s (antes 40). Solo hay uno de cada; mandado a casa conserva su nivel, y si se le **despide**, el que se llame después empieza otra vez en el 1.
- **La forma liberada llega en el 3** porque es el primer nivel en que nadie del ejército es ya una persona (las insignias).
- **En el código**: `UnidadGuerra.secundario` es lo que ha vivido (un `Heroe`) y `heroe`, solo el principal;
  `esHeroe(u)` dice si es uno de los dos y `claseDe(u)` dice que un Wendigo es siempre de la fila 5 de `NIVELES`.
- **En la partida**: bajo el retrato del héroe, un botón plateado por cada Wendigo con su cara
  (`public/portada/cara-<modelo>.webp`, `node tools/guerra/heroes.mjs jefes caras`), su nivel y lo que hace; en la hoja de
  cada edificio se elige quién se forma; en el campo llevan un aro plateado.
- **El del rival** hace lo mismo que su héroe: se forma, caza, ayuda y va con las visitas desde el nivel 4. Abre el salón
  del grimorio al empezar (antes, tras el grado 3).

#### 7.3.2 Todos los miembros del santuario suben de nivel (Berón 2026-12-30 14:51)

> «Las formaciones pueden ser para todos los individuos del santuario… todos los miembros del santuario (unidades) una vez
> formadas son parte del santuario y pueden subir de nivel hasta el 4, excepto los insignia que podrán subir hasta el 5,
> los guardianes y wendigos hasta el 6 y el héroe principal hasta el 7, se mantiene el nivel inicial con que nacen los
> insignia y guardianes».

> A las 15:34, en lugar de esos topes: «mejor permite que **todas las unidades puedan llegar a nivel 8**, lo que diferenciaría a un héroe o
> guardián o insignia o residente es las habilidades que tiene».

| Quién | Llega en | Hechizos especiales (§4.2) | Alto con cada nivel |
|---|---|---|---|
| Iniciados | 1 | ninguno | el de las personas: 5,6, 8,6, 10,2, 11,8, 14, 15,6, 17,2 y 18,8 m |
| Maestros | 2 | ninguno | el mismo, desde 8,6 m |
| Insignias | 3 | 1 | el de las personas, en proporción: 10,5 m en el 3 y 19,4 en el 8 |
| Guardianes | 4 | 2 | gigantes ya: un 8 % más por nivel |
| Wendigos | 1 | 3 | el de las personas; liberados, un cuarto más |
| Héroe | 1 | 4 | el de las personas |

- **Se forman** en los mismos edificios y con las mismas 21 actividades que el héroe, una vez cada una en cada nivel, y al mismo
  precio, y aprenden de los animales que vencen. Al subir, tienen la energía y el golpe de ese nivel (§4, §4.1); ocupan y cuestan lo de su fila.
- *Nuestro*: los que no son héroes aprenden a **tres cuartos de su ritmo** (`HEROE.ritmo`), para que el héroe destaque. La
  esfera del adepto la da su nivel de rol (§7.11). La catástrofe solo se forma dentro de su base.
- **Elegir a quién**: en la hoja «Formaciones» (§7.14), el héroe, los Wendigos, los guardianes y las insignias,
  uno a uno con su nivel; los demás, juntos los residentes y juntos los maestros, con cuántos son. Se les manda de una vez, y van los que no
  estén en otra cosa ni en un encuentro.
- **El rival** forma también a los suyos, cuatro a la vez como mucho (`RIVAL.forman`) y guardando 60 de cada recurso (`RIVAL.guarda`; su héroe y sus Wendigos pasan primero y no guardan nada), cuando no hay visita ni le falta gente para cazar.
- **En el código**: `UnidadGuerra.clase` es la fila de `NIVELES` con la que llegó y no cambia; `nivel`, el de ahora (el último es
  `TOPE`, para todos); `vivencia(u)`, lo vivido por cualquiera. En la vista, `talla`.

#### 7.3.3 Nevaeh, escondida, enseña a cualquiera (Berón 2026-12-30 17:05 y 2026-12-31 14:03)

> «Para subir al nivel 8 se debe encontrar a nevaeh, nevaeh se pasará teletransportado entre puntos ocultos por el mapa cada cierto
> tiempo y es la única que puede subir a nivel 8 con sus formaciones como si fuese un edificio, no debe ser jugable como personaje».

- **No es de ningún bando**: no se elige como héroe (*lectura nuestra*: solo en las guerras; en el mundo abierto no cambia), nadie la puede
  atacar y enseña a quien la encuentre, también a los dos bandos a la vez.
- **Sus escondites** (`domain/nevaeh.ts` `escondites`): cuatro y uno más por bando, a 125 m o más de cualquier base y fuera de los puntos clave,
  entre montañas y bosques, donde todos pueden llegar a pie. Cada **2 minutos** pasa a otro, nunca al mismo; el orden cambia en cada partida.
- **Encontrarla** es verla: avisa, y sale con una estrella en el mapa mientras esté a la vista. Al irse, también avisa.
- **Sus dos formaciones** (`LECCIONES`, 20 s y 225 de experiencia cada una, 720 de energía y 360 de comida en el nivel 7, mucho menos en los primeros) las puede hacer cualquiera desde
  el 2026-12-31 («pueden formar a todos en el mundo hasta su nivel máximo»); a quien es del 7, juntas le dan el 8, a todos igual. No cobra de más. Quien no ha acabado cuando se va se queda allí y recupera lo pagado. La catástrofe, que no sale de su base, aprende desde ella.
- **El rival**, con alguien del nivel 7, recorre los escondites hasta verla. Sabe dónde están, pero no en cuál está ella.
- Los números son *propuesta nuestra* (`NEVAEH`).

#### 7.3.4 Cada formación la da un instructor de nivel superior (Berón 2026-12-31 14:03)

> «Las formaciones son dadas por un instructor de nivel superior, si nadie en el santuario es de nivel superior a los demás para formarles pueden
> contratar a un externo, los externos serán los del mundo abierto, como irosene, Lizmibet, nevaeh, linduarda, etc […] dichos personajes serían
> neutrales y seguirían también subiendo de nivel pero empezarían en dicho nivel, solo la magnate y Leo empiezan en nivel infinito y pueden formar a
> todos en el mundo hasta su nivel máximo».

- **Quién la da** (`Partida.instructorDe`), siempre de más nivel que el alumno: quien ya está en el edificio (trabajando dentro o dando otra clase);
  si no, alguien libre en casa, el que menos nivel tenga de los que bastan, que va andando y se queda junto a la puerta (orden `ensenar`). La clase
  espera a que llegue. Si se le llama a otra cosa o se rinde, sigue otro. *Lectura nuestra*: quien está fuera de casa u ocupado no cuenta.
- **Si no hay nadie, se contrata a Leo** al pedir la formación. Es el único externo desde el 2027-01-01 (`data/externos.ts` `EXTERNO`): los demás
  personajes son ahora residentes (§7.18). No tiene límite de nivel, así que enseña a cualquiera, y cuesta la mitad más; para pasar del 7 al 8, el
  triple (`INSTRUCTOR`, *nuestro*). Da la clase dentro, sin que se le vea (aún no tiene figura), y puede enseñar a varios bandos a la vez
  (*propuesta nuestra*). Si a mitad falta el instructor y no se puede pagar a otro, el alumno sale y recupera lo pagado.
- **Quien enseña aprende** un cuarto de lo que aprende su alumno, hasta el 7 (*nuestro*).
- **El nivel 8** ya no es solo de Nevaeh: lo enseña cualquiera de nivel 8, y Leo por el triple. Buscarla a ella sale más barato y da mucho más por lección.
- **El rival** sigue las mismas reglas; sus héroes no se quedan enseñando mientras les falte algo por aprender, y en el 7 buscan a Nevaeh en vez de
  pagar a Leo. A los suyos de nivel 3 o más solo les paga a Leo cuando le sobra (`RIVAL.leoDesde`, `sobraLeo`): si no, crece tarde.

### 7.4 La guerra sin optimizar (Berón 2026-12-27)

> «Vamos a crear el modo de guerras sin optimización, de momento ese modo muestra los modelos sin optimizar de las unidades».

- Se elige al preparar la partida: «Modelos de las unidades: Completos, sin optimizar» (`OpcionesGuerra.completos` de
  `src/guerra.ts`). Lo normal sigue siendo «Ligeros». Las reglas son las mismas: solo cambia lo que se dibuja.
- **Nivel 1**: personas hechas de piezas al azar, seis caras por santuario, con el uniforme de su rol
  (§7.11, [creador-personajes.md](creador-personajes.md)). **2 y 3**: la figura entera del maestro con el uniforme de su rol (y las hombreras y el escudo del
  guerrero, o el bastón del hechicero) y de la insignia. **4**: el
  dragón de su santuario, con su vuelo. **5**: los Wendigos de su santuario, con el modelo de
  la persona que son en paz y el de su forma liberada. El guardián catástrofe es el mismo en los dos
  modos, y también los edificios, el campo y los animales.
- **El héroe** lleva el modelo de su persona, y crece con su nivel como en el modo ligero.
- Cada modelo se pide cuando sale la primera unidad que lo lleva; mientras llega, o si falla, se ve el ligero.
- La cámara baja hasta 9 m (en el modo ligero, 34).
- Código: `adapters/three/guerra-completos.ts` (quién lleva qué), `multitud.ts` (mucha gente con el mismo esqueleto, de una
  vez), `guerra-modelos.ts` `TALLA_UNIDAD` (las tallas, comunes a los dos modos). Lo que pesa: creador-personajes.md §4.

- **En el modo ligero, los mismos humanos** (Berón 2027-01-02: «los humanos random se estaban mostrando muy diferentes de los
  humanos del santuario»): los residentes al azar eran muñecos de bloques. Ahora llevan las cabezas, el pelo y los uniformes del
  modo completo, aligerados: unos 2.000 triángulos en vez de 105.000, con su foto de frente y de espalda como textura, que es
  lo que conserva correas, bolsillos y cara. Un cuerpo por uniforme y base, que comparten todos con la piel de cada uno, y una
  cabeza por cara: dos llamadas de dibujo por cada uno, haya los que haya. Con la cámara a más de 70 m, o con más de 150 a la vista, la malla
  baja a un tercio. Medido con 300 a la vista: 0,45 M de triángulos en toda la escena (con los bloques, 0,34 M) y las mismas llamadas.
  Código: `adapters/three/guerra-gente.ts`; se hacen con `tools/guerra/gente.mjs`, y los personajes, con `tools/guerra/heroes.mjs`.
  Los bloques solo se ven si no llegan sus piezas. Ya no llevan capa del color del bando: lo dice el aro del suelo.

### 7.5 El agujero negro que se traga un edificio (Berón 2026-12-27)

> «Debería ser pequeño como un punto imagino y lo impactante es la animación de como ese punto se traga todo el edificio».

- Un punto negro de 0,8 m de radio, igual para todos los edificios, se abre sobre el tejado. El edificio emana luz, tiembla
  y se estira hacia él en hilos que giran y se ponen al rojo: primero el tejado, al final la base, con piedras del suelo. Al
  acabar, el punto se cierra. Dura 3,6 s (`TRAGA_S`), y la hoja del final de la guerra espera a que termine.
- Cada esquina del modelo cae más tarde cuanto más lejos está del punto; por eso lo que las une se estira, como hace la
  marea de un agujero negro real («espaguetización»). Lo calcula la tarjeta gráfica: sirve para cualquier edificio, sin preparar nada.
- Código: `adapters/three/agujero-guerra.ts`.

### 7.6 El reino de las nubes, el santuario de aire (Berón 2026-12-27 13:49)

> «se usará un entorno montañoso con cañones y tal, pero será accesible para las civilizaciones terrestres de modo que
> pueden entrar y construir dentro lo que tienen las civilizaciones de las nubes es que sus edificios aparecen flotando
> en lugar de en el suelo pero a baja altura […] no hay regla de que solo los lanzadores puedan atacar a los edificios
> […] en este mapa también pondremos al comandante agua».

**Desde el 2027-01-01, sus láminas** (Berón: «en air/clouds ya tenemos primer diseño para edificios y terreno, revísalo
y reemplaza al de aire en las guerras… pero mantén la existencia de los anteriores»; `cast-love/air/clouds`):

- **Los diez edificios son islas con su mini de gas debajo**: Maestro («Matriz fundacional»: el núcleo antiguo de piedra y las ampliaciones blancas con velas), Alimentación, Huerto, Taller, Gestión
  hídrica, Entrenamiento, Ciencias, Convivencia y Hospital (`modelos`, `tools/blender/rts_nubes.py`). Flotan a 1,4 m
  (`flotaIslaM`), sin banco de nubes: su mini ya los sostiene. Las **Residencias** (Berón 2027-01-01 17:24)
  reúnen a residentes y turistas: tres torres de terrazas, la plaza con su feria y su carrusel, el parque, la piscina y el estanque.
- **Su colosal es un dragón de gas translúcido**, con burbujas de luz en el cuerpo y velos largos, de la lámina «Santuario de las
  nubes» (Berón 2027-01-01 17:06: «veo como un dragón que contiene también elementos de los mini no?»). Vuela sobre su lago. Su mini de
  gas es una manta con cara y burbujas de luz dentro de las alas, como en la lámina de las Residencias: une las dos formas que dibujaban
  las demás (elección nuestra para todas las islas). El de agua tiene su forma en cada lago: un dragoncillo en el Maestro, un ave en las
  Residencias. El nombre «Comandante del Gas» y que dé la misma agua que el árbol son *propuesta nuestra*. Las formas sueltas (burbujas
  con velos, o la manta sin ellas) siguen en `rts_nubes.py` (`GAS_DE_GUERRA`), y el colosal manta está en `?edificios`.
- **La tierra** sigue la lámina del terreno: humedales y lagunas, pradera de viento y flores, bosque de niebla,
  farallones con cristales violetas y meseta de nubes. Sus especies son las
  prehistóricas (abajo).
- **Dos mapas** (Berón 2027-01-01 17:59: «el de los acantilados y el del prehistórico, el de acantilados es el nivel fácil, el
  del prehistórico es nivel medio»): «Los acantilados del Karakórum», con la fauna, la quimera y la abominación que tenía el
  reino, y «Las nubes prehistóricas». Un tercero, difícil, es idea para después (pendientes NG5).
- **La fauna y la flora prehistóricas** son del Carbonífero, **al doble de su tamaño** (Berón: «con tamaño duplicado que es la
  regla… en estos santuarios la fauna está fortalecida… y lo mismo para la flora»; `FUERA_PREHISTORICO` de
  `aerial-sanctuary/data/prehistorico.ts`). En una guerra, lo que mide un animal lo dice su nivel, así que ahí el doble está en
  su nivel de partida; los árboles sí se dibujan cerca del doble que los de los acantilados.

  | Hábitat | Fauna (*real*, fósil; el reparto es nuestro) | Flora |
  | --- | --- | --- |
  | Humedales | *Hibbertopterus* (1,6 m) en el agua, *Meganeura* (ala a ala, 65 a 75 cm) | colas de caballo (*Calamites*), nenúfares (*licencia*) |
  | Pradera de viento | *Mazothairos* (55 cm de ala a ala), *Myriacantherpestes* (30 cm) | flores (*licencia*: aún no existían) |
  | Bosque de niebla | *Arthropleura* (hasta 2,3 m y pico) | helechos arbóreos (*Psaronius*), *Lepidodendron*, *Sigillaria* |
  | Farallones | *Pulmonoscorpius* (70 cm), *Meganeura* | helechos, cristales violetas (*ficción*) |
  | Meseta de nubes | *Mazothairos*, *Myriacantherpestes* | flores blancas (*licencia*) |
  | Guarida, el tronco hueco | *Arthropleura* con la abominación | |

  Maestros: la libélula gigante, el milpiés gigante y el escorpión de mar. Lo del bosque carbonífero de mundo abierto está en
  [carbonifero.md](carbonifero.md).
- **Todo el mapa es una sola isla voladora colosal** (Berón 2027-01-01 18:10; `islaVoladora`): detrás de las montañas del borde, el
  canto cae y debajo está el mar de nubes. «En casos de emergencia el colosal de gas podría sostener toda la isla en los aires»:
  es su historia y no cambia ninguna regla. Se ve cuando la tierra de todos los bandos es la isla.
- **Lo anterior sigue**: la garganta es el mapa fácil, «Los acantilados del Karakórum» (`TIERRAS_ANTERIORES`, con el
  Comandante del Agua; nadie viene de ella), y los once modelos reemplazados están en `?edificios`, «(anterior)».

Lo que sigue describe esa garganta, y las reglas de siempre de los edificios que flotan:

- **La tierra anterior** es la garganta de Hunza–Nagar, en el Karakórum: el primer bioma del santuario 3, bajo las nubes
  (*lectura nuestra*). `canones` en su entrada: `Terreno` convierte en roca la mayor parte de los bosques de su tierra,
  y los caminos quedan como fondos de cañón. Nadie pisaba esos bosques, así que las vías y las distancias son las mismas
  que en cualquier mapa: cualquiera entra y construye en sus puntos clave. Las paredes suben de golpe, en repisas, cada
  una con el color de su estrato (`estratos` en `guerra-campo.ts`).
- **Los puntos clave** de la garganta son Comandantes del Agua, como en la Sabana, y también lo es su colosal.
- **Los edificios sin lámina flotan** a 4,5 m (`flotaM`) sobre un banco de nubes, con su sombra debajo. Es solo cómo se ven: en las
  reglas ocupan el mismo suelo y los alcanza cualquiera, también cuerpo a cuerpo (`partida.test.ts`). Se tocan en el
  edificio o en su suelo. Son de código (`PROPIAS` y `SENAS` de `guerra-modelos.ts`) hasta tener láminas.
- **Su gente**: esfera de aire; en los acantilados, maestros del águila, el leopardo de las nieves y el íbice (*propuesta nuestra*,
  `data/maestros-guerra.ts`); héroe con esfera de aire, polen, ventisca, savia y los cuatro elementos.
- **Falta**: sus dos jefes finales, por diseñar con Berón: sin ellos nadie juega el nivel 5 en una guerra con el
  reino. Su catástrofe es la tormenta eléctrica ([catastrofe-guardian.md](catastrofe-guardian.md)).

### 7.6b Earth medio, el santuario de tierra de dificultad media (Berón 2027-01-02)

> «Se ha agregado la carpeta para diseño de santuario earth nivel medio que va a reemplazar a amazonas, amazonas queda como
> mapa en guerras, earth-medium se crea en mundo abierto y en las guerras».

Sale de su carpeta «Santuario-de-la-tierra»: el mundo de la formación de Hell Creek, al final del Cretácico. Su id en todo
el juego es `earth-medium`.

- **Fauna y flora** (`earth-medium/data/cretacico.ts`, con fuente; las comparten la guerra y el mundo abierto): diez
  animales de Hell Creek a su tamaño real (`fauna/data/morfologia/cretacicos.ts`: tricerátops, edmontosaurio,
  anquilosaurio, paquicefalosaurio, tiranosaurio, anzu, aquerorraptor, ornitomimo, tescelosaurio y campsosaurio) y doce
  plantas, cada una en los hábitats de su terreno: E01 bosque de coníferas, E02 llanura de helechos, E03 río y lagunas, E04
  colinas de roca.
- **Lo que es licencia**: los colores (no fosilizan), la glicina, las praderas de helechos (la formación no da pruebas de
  ellas) y las colinas, que son las de hoy.
- **Su tierra** (`santuarios-guerra.ts`, dificultad media: los neutrales y el titán nacen un nivel más arriba): el río y sus
  lagunas, la llanura de helechos, el bosque de coníferas, las colinas de franjas, el claro de las magnolias y la secuoya
  madre, guarida de la abominación. Los cuatro primeros son los de la lámina; los otros dos, *propuesta nuestra*.
- **Sus edificios y su colosal**: los de las láminas ([guerra-revision.md](../edificios-arbol/guerra-revision.md)). «Comandante
  de la Tierra» es un nombre provisional; lleva las reglas del Comandante del Agua.
- **Su guardián** (*propuesta nuestra*): el tiranosaurio colosal, de tierra, raíces y piedra, con un bosque en el lomo.
  Tiene las reglas de los que vuelan, pero se dibuja andando: pasa a zancadas por encima de montañas y bosques
  (`guardian.anda`; `CampoGuerra.altura`).
- **Sus criaturas**: la quimera (tricerátops, tiranosaurio, anquilosaurio y anzu), la abominación y el titán de la Luna. Su
  catástrofe, «El muro de niebla», con el gigante de la selva.
- **Sus insignias** son las seis de la selva, a la que reemplaza. Les falta la gestación, como a las del reino, la fosa y el oasis.
- **Sus dos jefes finales** (nivel 5): el Wendigo y la Wendigo de la Tierra, los mismos del mundo abierto y provisionales
  ([jefes-finales.md](jefes-finales.md)). Comparten el temblor de raíces; de él son las fauces del tirano, y de ella, la cornada.
- **El Amazonas sigue como mapa** («La selva amazónica», fácil, en `TIERRAS_ANTERIORES`): se elige como tierra, pero nadie
  viene de ella; cada bando levanta los edificios de su santuario,
  y el colosal y los mini son los del Agua. Sus hábitats son los de Mamirauá (el lago de várzea, la
  restinga, las sumaúmas, la playa de la charapa, el chavascal y la ceiba madre, su guarida), con su quimera y su abominación.

### 7.7 El fondo de la fosa: el agua, la barrera y las burbujas (Berón 2026-12-27 22:44)

> «agrega el fondo-marino a las guerras […] crear una barrera natural entre el mapa de agua y los demás en caso que no
> sean del mismo tipo y así los del agua saldrían por esa barrera a la superficie y los de la superficie u otro lugar
> cruzan la barrera para entrar en el mapa de agua, para que puedan crear sus edificaciones en estos entornos los
> terrestres crearán burbujas y dentro irán sus edificios, los de agua también crearán sus burbujas en la superficie y
> flotarán, pues sus edificios son burbujas en sí».

- **La tierra de los de agua está sumergida** (`medio: "agua"` en su entrada; `Terreno.mar`, `bajoAgua`): sus bases, sus
  puntos clave y sus hábitats, enteros. El centro no es de nadie y queda en seco, salvo que todos sean de agua. Dos bandos
  de agua vecinos comparten el mar, sin barrera; todos los demás cuentan como un solo tipo, el del aire.
- **La barrera** corre por la frontera: el bosque que había junto a ella es arrecife (`inunda`, `arrecifeCeldas`), así que se
  cruza por caminos y claros, en los dos sentidos y cualquiera, sin coste ni espera. Nadie pisaba ese bosque: las vías y las
  distancias son las de cualquier mapa (`terreno.test.ts`). Se ve como una cortina de agua que cae, de 15 m, y se abre
  en aros cuando alguien la cruza. Los animales no la cruzan: cada tierra guarda un paso de bosque entre sus hábitats
  (`abreFauna`).
- **Las burbujas** (`Partida.burbuja`): quien construye en el medio ajeno lo hace dentro de una, de aire en el lecho o de
  agua flotando a 4,2 m sobre la tierra. Sale sola y no cuesta nada (*decisión nuestra*: nadie pierde por construir
  fuera); las reglas del edificio son las mismas.
  Los edificios de nube del reino, bajo el agua, se posan en el lecho dentro de su burbuja.
- **Bajo el agua, los guerreros nadan y los demás van en burbuja** (Berón 2026-12-30 17:05: «bajo el agua los guerreros se
  siguen moviendo con el traje de nado y los demás usan la burbuja para poder llevar sus uniformes especiales como médico o
  mago»; cambia lo del 2026-12-28, cuando nadaban todos y solo los edificios llevaban burbuja): los guerreros, a crol y con
  el traje de buceo (PER-001.11), quietos, flotan de pie; los demás roles, de pie en una burbuja de aire a su medida, con su
  uniforme. Vale para la gente, los maestros, los héroes y los jefes en su forma humana, sean del santuario que sean. Las insignias y las bestias
  liberadas, a su manera y sin traje. Solo cambia el dibujo, no la velocidad (`nado` de `guerra-vista.ts`, `genteAgua`,
  `maestroAgua`; los héroes, en `heroe-<id>-agua.glb.gz`, de `tools/guerra/heroes.mjs`). La catástrofe sigue a pie.
- **Cómo se pinta** (`mar-guerra.ts`, `guerra-niebla.ts`): todo lo que está bajo el agua toma su azul y una luz que se
  mueve; en el mapa redondo, el mar es azul. Lo que crece son corales, esponjas, plumas de mar, chimeneas y lava.
- **Su gente**: esfera de agua; maestros del pez caracol, el anfípodo gigante y el pez cusk (*propuesta nuestra*); guardianes,
  el Ichthyotitan y las corrientes que chocan; sus seis insignias (los dos corales no andan: se deslizan). Sus animales
  reales miden centímetros, pero en la guerra van por su nivel, como todos (§4.1, licencia).
- **Sus edificios** son los del abismo ([guerra-revision.md](../edificios-arbol/guerra-revision.md) «Abismo»), con el
  Comandante del Fuego Abisal como colosal (`colosal`: nombre y palabras propios, las reglas del Comandante del Agua). El
  Huerto solar, el Taller, la Gestión hídrica y el Hospital son burbujas de cristal y coral hechas por código (`CAMARAS`,
  `DENTRO` de `guerra-modelos.ts`). En sus puntos clave están **los
  mini del Fuego Abisal** (`colosal.mini`, `abismo-mini`; Berón 2026-12-28), los de la lámina de Cultivo, que dan el mismo agua que los de
  BIO-001 (*decisión nuestra*); en el centro, tierra de nadie, sigue el del Agua.
- **Sus dos jefes finales** (nivel 5): el Wendigo y la Wendigo del Fondo Marino, provisionales ([jefes-finales.md](jefes-finales.md)).

### 7.8 Las quimeras (Berón 2026-12-28)

> «vamos a agregar quimeras que serían criaturas de nivel3, se colocarían por el mapa junto a los animales de cada hábitat,
> la quimera es una mezcla de los animales del santuario, se colocaría una en cada pack/rebaño/manada de animales».

> Berón 2026-12-30: «deben atacar también juntos, el marcado de dificultad se coloca en base al grupo y no a cada individuo y
> solo se ve en el mapa, deben haber los grupos que solo tienen animales, los que tienen también quimeras y el último grupo que
> sería de alta dificultad tendría a una abominación […] son de nivel 5».

- **Tres clases de grupo** (`con` de cada grupo en `santuarios-guerra.ts`; cuáles, *decisión nuestra*). Ya no va una quimera en
  cada manada. La dificultad es la del grupo entero (`nivelGrupo`, `data/grupos-fauna.ts`), y su color, el del mapa redondo:

  | Grupo | Nivel | Pide, más o menos (medido en `grupos-fauna.test.ts`) |
  | --- | --- | --- |
  | Solo animales | 1 verde; 2 amarillo desde 1000 de energía entre todos (5 adultos) | 3 recién llegados; de 5 a 8 |
  | Con quimera | 3 naranja; 4 rojo desde 1400 de energía de sus animales | de 19 a 22 recién llegados o 2 o 3 insignias (desde que la quimera se libera, §7.8d, y golpea en área); ya entrenado, 12 maestros, 6 insignias o 1 o 2 de nivel 5 |
  | Con abominación y dos quimeras, uno por tierra | 5 morado | al empezar, 2 de nivel 5; ya entrenado del todo, 2 de nivel 7. Las seis insignias solas no pueden |

- **Atacan juntos**: retado uno, responde todo el grupo, con su quimera o su abominación; si los retadores se van, se calman todos
  a la vez. **Sin retarlos no atacan** (*lectura nuestra*, §7.1). Quien los reta acaba con los animales antes que con quien va con ellos.
- **Las quimeras de la abominación** (Berón 2026-12-30: «me ha parecido que los abominación estaban solos? Deberían tener sus subordinados
  quimera»): dos, a su lado (`ABOMINACION.quimeras`; cuántas, *decisión nuestra*). Sus animales ya iban con ella, pero en varias tierras son diminutos.
- **Lo que abren** (Berón 2026-12-30: «los insignia se desbloquean derrotando a una quimera y los guardianes derrotando a una abominación, esto
  es adicional a los requerimientos actuales»): `vence` de cada nivel en `data/ejercito.ts`, `haVencido` en `data/grupos-fauna.ts`. Vale una
  vencida por el bando, de cualquier tierra (*lectura nuestra*). La carta de cada insignia y guardián lo dice con ✓ o ○.
- **Sus hechizos** (Berón 2026-12-30 15:34: «los seres del mapa que ya empiezan con nivel alto es porque son los especiales y tendrían sus
  hechizos especiales»): la quimera, uno, como una insignia; la abominación, tres, como un Wendigo (`HECHIZOS_DE_FAUNA` en
  `data/hechizos-fauna.ts`; cuáles, *decisión nuestra*, del catálogo de §4.2). Los lanzan solos, solo en un duelo, y solo los siente la gente de
  los bandos que retaron al grupo: ni edificios ni terceros. Gastan la mitad que en manos de una persona (`FUERZA_HECHIZO_FAUNA`): caen sobre toda la tropa a la vez.
- **El de mayor nivel entrena a su grupo** (Berón: «una habilidad pasiva que les sube exp a sus compañeros cada segundo»): `ENTRENA`, 0,3 de
  experiencia por segundo, con los mismos umbrales que la gente (`HEROE.niveles`), hasta el nivel de quien entrena (*lectura nuestra*): 3 con quimera
  (a los 12 min de tenerla) y 5 con abominación (a los 35; sus quimeras, a los 23). En duelo o mientras descansa no entrena; las crías no se entrenan y los grupos
  de solo animales no se entrenan. Cada nivel les da la energía, el golpe y el tamaño de ese nivel (§4.1); por eso entrenan más despacio que antes (0,5).
- **También ganan experiencia en los retos** (Berón 2026-12-31 14:03: «ganan xp pero también lo hacen las unidades neutrales»): si alguien se rinde ante
  ellos, todos los del grupo que siguen en pie, por la energía del rendido; y el que pierde, un cuarto de lo que da (`ENTRENA.pierde`). Un nivel de una
  vez como mucho, hasta su máximo (`TOPE_FAUNA`, *nuestro*): 5 los animales y las quimeras, 7 las abominaciones; más en los mapas medio y difícil (§4.1).
- **La quimera**, de nivel 3: la energía de una insignia (1200). **La abominación**, de nivel 5: la de un jefe final (6000). El golpe,
  como el de los animales, la veinteava parte. Vencida, su especie cuenta como una más (`vencidos`). Están en el borde de su grupo y
  viajan con él. Quien vence en un duelo sube un nivel como mucho de una vez (`deUnaVez`).
- **Quiénes son** (`data/quimeras.ts`; *propuesta nuestra*, Berón no ha dado láminas de quimeras):

  | Santuario | Mezcla |
  | --- | --- |
  | La Sabana | león, cuello de jirafa, colmillos de elefante, ancas de cebra, plumas de avestruz |
  | El Polo | oso polar, astas de reno, colmillos y bigotes de morsa, cola de zorro ártico, anillos de foca |
  | El reino | escorpión *Pulmonoscorpius*, alas y ojos de *Meganeura*, placas de *Arthropleura*, escudo de *Hibbertopterus*, púas de *Myriacantherpestes* |
  | Los acantilados | leopardo de las nieves, alas y gorguera de buitre, cuernos de íbice, patas y barba de markhor, barras de ánsar |
  | El fondo de la fosa | pez caracol, coraza y patas de anfípodo gigante, brazos de ofiura, velo de pepino nadador, cola de pez cusk |
  | El subterráneo (`oasis`) | murciélago que anda sobre las alas, branquias y cola de proteo, coraza de isópodo, antenas de gamba, aletas de pez |

  La del subterráneo está hecha y sale sola cuando entre su mapa. La lámina de la criatura pálida con musgo es el dragón de
  ese santuario, no su quimera (Berón 2026-12-28 05:01).
- **Los modelos**: `tools/blender/quimeras.py`, de 11 000 a 15 000 triángulos y de 210 a 280 KB, con las cuatro poses de la gente
  (quieto, dos pasos y golpe). Miden 5 m y se dibujan a 13, con la medida de todos los animales (§5.2b). Para verlos: `node tools/guerra/ver.mjs <carpeta> quimera-sabana`.

### 7.8b Las abominaciones (Berón 2026-12-30)

> «el último grupo que sería de alta dificultad tendría a una abominación, las abominaciones son mezclas de la flora y fauna
> del lugar con forma humanoide, son de nivel 5».

- **Una por santuario en guerra** (`data/abominaciones.ts`, id `abominacion-<escenario>`; su aspecto, *propuesta nuestra*: no hay
  láminas). Los animales de la mezcla salen de sus hábitats y las plantas, de la flora de su escena.
- **Que no se confundan**: la quimera va a cuatro patas (o nada) y mezcla solo animales; el Wendigo lleva cráneo, astas y cola. La
  abominación va erguida, con cara de animal vivo o sin cara, y le crece encima una planta que se reconoce desde la cámara alta.

  | Santuario | Fauna | Flora |
  | --- | --- | --- |
  | La Sabana | cabeza de hipopótamo, brazos de jirafa, colmillos de facóquero | una acacia entera en la espalda, piernas de baobab |
  | El Polo | morsa, brazos de oso polar, patas de reno | manto de musgo, saxífraga púrpura, corona de amapolas de Svalbard |
  | El reino | ojos de *Meganeura*, placas de *Arthropleura*, pinzas de *Pulmonoscorpius* | un helecho arbóreo en la espalda, piernas de corteza de *Lepidodendron*, colas de caballo |
  | Los acantilados | cabeza y garras de buitre, pecho de leopardo de las nieves, patas de íbice | ramas de pino azul por alas, espino amarillo, líquenes |
  | El fondo de la fosa | carne de holoturia, coraza de anfípodo gigante, ofiuras por manos | lirio de mar por cabeza, xenofióforos, plumas de mar |
  | El subterráneo (`oasis`) | proteo sin ojos, coraza de escarabajo, placas de anfípodo | sombrero de hongo gigante, cristales, setas de luz |

  En la fosa no crecen plantas: hacen de flora los animales fijos y los xenofióforos, como en su escena. Los hongos gigantes y los
  cristales del oasis son ficción, de las láminas de Berón.
- **Los modelos**: `tools/blender/abominaciones.py` (sobre el cuerpo de `quimeras.py`), de 16 000 a 20 000 triángulos y de 345 a
  460 KB, con las cuatro poses de la gente y los pies en y = 0. Para verlos: `node tools/guerra/ver.mjs <carpeta> abominacion-sabana`,
  y de cerca en Catálogos, Guardianes, «Abominaciones».

### 7.8c Los titanes: su aspecto (Berón 2026-12-31)

> «el titán es nivel 10 […] se genera un titán por santuario […] los titanes deben verse como los seres más poderosos del
> santuario, estaba pensando en que podrían tener aspecto interplanetario».

- **Uno por santuario en guerra** (`data/titanes.ts`, id `titan-<escenario>`): un gigante de cielo estrellado con un mundo del
  Sistema Solar por cabeza y su corteza rota por coraza. Qué mundo es cada uno, *propuesta nuestra*, por parecido con el
  elemento de su santuario; sus rasgos son reales, con su fuente en los datos.

  | Santuario | Mundo | De lejos se le conoce por |
  | --- | --- | --- |
  | La Sabana | Marte | el Monte Olimpo en cada hombro, el casquete polar, Fobos y Deimos |
  | El Polo | Encélado | los géiseres de la espalda, las cuatro rayas azules del pecho, el anillo E |
  | El reino | Saturno | los anillos alrededor de la cabeza, el hexágono, la capa de nubes, los rayos |
  | El fondo de la fosa | Neptuno | el azul, la Gran Mancha Oscura, la corona de diamantes, los vientos por capa |
  | El subterráneo (`oasis`) | Ío | el amarillo de azufre, el lago de lava, los penachos como hongos |

- **Tamaño**: `TITAN_ALTO`, 22 m. Es la escala de las personas (§7.3.2), 1,6 m más por nivel desde los 18,8 del 8: algo más que
  un edificio maestro (19,5).
- **Que no se confundan**: el Wendigo lleva cráneo y astas; la abominación, animal y planta. El titán no tiene nada vivo, y su
  cara son dos luces sobre su mundo.
- **Los modelos**: `tools/blender/titanes.py` (sobre el cuerpo de `abominaciones.py`), de 19 000 a 24 000 triángulos y de 375 a
  455 KB, con las cuatro poses de la gente (`titanCampo`). Para verlos: `node tools/guerra/ver.mjs <carpeta> titan-sabana`, y de
  cerca en Catálogos, Guardianes, «Titanes». Lo que hacen en la partida: §7.17.

### 7.8d Persona y liberada: quimeras, abominaciones y titanes; y los maestros (Berón 2027-01-01)

> «los quimera, maestros, abominaciones y titanes son como los wendigos, tienen su forma humana en la que parecen humanos en
> forma, con sus propios distintivos y luego tienen la forma liberada que aun no está diseñada así que seguiríamos con los
> monstruos actuales, los maestros no participan en esta liberación, ellos simplemente tienen el hechizo de transformación
> para verse como animal o persona mientras las liberaciones otorgan más poder a sus usuarios»

- **La regla es la de los Wendigos** (`jefes/domain/liberacion.ts`, aplicada en `domain/liberacion-fauna.ts`): andan como
  personas hasta que un golpe o un hechizo las deja **por debajo de la mitad de su energía**, aunque ese golpe fuera a vencerlas.
  Entonces se liberan: la energía entera otra vez y golpes y hechizos **al doble** (`FORMA_LIBERADA.poder`). Al acabar el reto, o
  vencidas, vuelven a ser personas. Lo que se cansa un titán por estar aquí no lo libera; un golpe, sí.
- **Cuesta más vencerlas**: con quimera hacen falta unos pocos más que antes (§7.8). `energiaPorVencer` lo cuenta, y el rival
  automático con ello. Un titán liberado se queda más tiempo, porque recupera su energía.
- **La persona** (`data/formas-humanas.ts`, *propuesta nuestra*): una receta del creador de personajes, la ropa de entrenamiento
  teñida con sus colores y **un distintivo por cada animal, planta o rasgo de su mundo** del que está hecha (la melena y los
  osiconos de la quimera de la Sabana, la acacia a la espalda de su abominación, los anillos de Saturno por corona de su
  titán). Los construye `adapters/three/criatura-humana.ts`.
- **Tamaño**: el de cualquiera de su nivel (10,2 m en el 3, 14 en el 5); un titán, los 22 m de siempre, y 27,5 liberado. Las liberadas
  son **los monstruos que ya había**, hasta que Berón diseñe las definitivas.
- **Se ve**: el cambio tarda lo que el del Wendigo, con una onda del color de Nevaeh y un aviso. El marco (§7.12) enseña la cara
  de la forma que tiene y el catálogo, las dos («Normal» y «Liberada»). Vencida, la persona se tumba; en la fosa, nada.
- **Los modelos**: `node tools/guerra/heroes.mjs criaturas` saca el ligero (`<id>-humano.glb.gz`; los de la fosa, también
  `-agua`) y la cara (`portada/cara-<id>.webp`). Los distintivos no se simplifican: se perderían.
- **Los maestros** no se liberan. Todos saben **Transformación** 🐾 (`TRANSFORMACION` de `data/hechizos.ts`) desde que nacen: gratis,
  no cansa, no la lanzan solos y solo cambia su aspecto. Como animal miden lo que miden como persona. Su forma humana
  sigue siendo la de siempre: cuerpo de persona con la cabeza y la cola de su animal por distintivos (§4.3).

### 7.9 El oasis subterráneo: dos colosales, la roca y el terremoto (Berón 2026-12-27 y 2026-12-28)

> «con la ayuda de los colosales agua y fuego crearon un oasis artificial bajo tierra […] tendría una barrera que cruzar si le
> toca con un aire o tierra o agua, y si sale a la superficie sus edificaciones flotarían, pues son de agarrarse a paredes y
> techos y en el mar […] irían dentro de burbujas […] los puntos de construcción llevarán el conjunto de un mini de agua y uno
> de fuego […] el catástrofe natural aquí será el terremoto».

- **Un tercer medio** (`medio: "subterraneo"`; `SECO`, `SUMERGIDO` y `SUBTERRANEO` en `terreno.ts`): el aire, el mar y la
  tierra por dentro. Donde se tocan dos distintos está la barrera, con las reglas de §7.7. Con el mar es la cortina de agua; con
  el aire, una cortina de polvo y vapor que sube entre colmillos de roca, como la boca de una cueva (`DE_ROCA`, `colmillos` de
  `mar-guerra.ts`). El centro del mapa sigue siendo aire libre, salvo que todos sean del mismo medio.
- **Sus edificios se agarran a la roca** (`Partida.agarra`): en su tierra se dibuja la peña de cada uno (`<modelo>-roca`). En la
  superficie no hay peña: flotan a 4,5 m sobre un banco de vapor (`flotaFueraM`). En el mar van en su burbuja de aire. Es solo cómo se
  ven: ocupan el mismo suelo. Los del aire y la tierra se posan en el oasis sin nada; los del mar llevan su burbuja de agua.
- **Dos colosales desde el principio** (`colosales`), detrás del edificio maestro: el del Agua y el del Fuego. Perder uno basta
  para perder. Entre los dos dan lo que uno solo en los demás, a los precios de siempre: 30 de agua y 50 de energía base (*números
  nuestros*, con prueba). Del del Agua nacen las insignias, los guardianes y el Wendigo; del del Fuego, la Wendigo.
- **En sus puntos clave, una pareja de minis** que encajan (`colosal.pareja`): el árbol doble, la hélice y el átomo, y la medusa y
  el loto se turnan. Traen mitad de agua y mitad de energía, como los Solares (*decisión nuestra*).
- **El mapa**, desde las láminas de Berón: musgo dorado y turquesa sobre roca oscura, bosques de hongos gigantes violetas y
  ámbar, terrazas de travertino con agua, estalagmitas, cristales y tallos de luz. Todo toma una penumbra con charcos de luz que se
  mueven (canal verde de la máscara de `guerra-niebla.ts`).
- **Su fauna es real**, de las cuevas de Vjetrenica y Popovo polje, en Herzegovina (`morfologia/oasis.ts`, con fuentes): proteo,
  gaovica, gamba, anfípodo, isópodo, escarabajo y murciélago de herradura. Miden milímetros o centímetros: en la guerra
  van por su nivel, como todos (§4.1, licencia). Los hongos gigantes, ficción de las láminas.
- **Su gente**: esfera de fuego; maestros del proteo, el murciélago y el escarabajo (*propuesta nuestra*); el dragón de la lámina de
  Berón y el terremoto ([catastrofe-guardian.md](catastrofe-guardian.md)); sus Wendigos, en [jefes-finales.md](jefes-finales.md). El
  Taller, la Gestión hídrica y el Hospital, sin lámina, son bóvedas de costillas de marfil y piel violeta hechas por código (`nido`).
- **Su mundo abierto**: [oasis.md](oasis.md).

### 7.10 El mapa se elige (Berón 2026-12-30)

> «se pueden enfrentar dos santuarios de tierra en un mapa de agua o en uno de aire, lo que cambia es sus comandantes […] el
> santuario se adapta y pasa a tener el colosal que corresponda al mapa, también los mini que tenga cambian […] un edificio que
> tenía un árbol de agua lo cambiaría por uno de fuego o de sol dependiendo del mapa, los colores de las banderas debe cambiar al
> del bando».

- **El selector** está en Guerras («Mapa»): «Según los santuarios», que es lo de siempre (cada uno trae su tierra y donde se tocan
  dos medios hay barrera), o el mapa de uno de los santuarios de `SANTUARIOS_GUERRA`, juegue o no.
- **Dos datos por bando** (`BandoGuerra`): `santuario`, de dónde viene, y `tierra`, en qué mapa lucha. Sin elegir, son el mismo.
  - De la **tierra**: el terreno, los hábitats y su fauna, el medio, los colosales y lo que rinden, y los minis de los puntos clave.
  - Del **santuario**: los edificios, la gente, las insignias, los Wendigos, el guardián, la catástrofe y los hechizos
    (*lectura nuestra*). Un Wendigo que nace de un colosal que el mapa no tiene nace del que haya (`casaJefe`).
- **Los edificios se adaptan con lo que ya había** (`origenDe`): burbuja en el mar o fuera de él, nube para los que se agarran a la
  roca, poza de mar para los del Polo. El colosal es del mapa, así que nunca las necesita.
- **Los minis de los edificios** van en su propia malla (`<id>-mini`), con su sitio (`<id>-sitio-<i>`: pie, alto y ancho). En una
  tierra con otros minis (`mismosMinis`), la guerra no dibuja esa malla y pone en cada sitio los del mapa: árboles de agua, pólipos
  de fuego, parejas de agua y fuego, o las criaturas solares, que solo salen donde su colosal alimenta, como en el Polo.
  La Sabana y los acantilados del Karakórum comparten el mini de agua, así que entre ellas no cambia nada. El mini de gas que sostiene cada isla de las nubes es del edificio y va con él a cualquier mapa; lo que cambia es el mini que lleva encima. El árbol de luz de los edificios del fondo
  cuenta como su mini (*lectura nuestra*).
- **Las banderas, siempre del bando**: también las de la Sabana, que llevaban su color pintado. No tienen bandera `sab-003`,
  `sab-004`, `sab-006`, `polo-produccion` ni los edificios hechos por código; ahí el bando se ve en el aro del suelo y en el icono.
- Pruebas: `domain/tierra.test.ts`, `src/adapters/three/guerra-adornos.test.ts`, `src/ui/guerras.test.ts`.

### 7.10b Para cuántos es el mapa, y el límite de población (Berón 2027-01-01)

> «el limite de comida debe ser 100 en partidas de 8 con mapa de 8, el limite de unidades es por mapa y se distribuye en los
> sanctuarys, de modo que ahora en los mapas se puede seleccionar el número de jugadores pero es independiente del número de
> jugadores real, así que dos jugadores lo pueden seleccionar y tendrían límite de 400 cada uno».

- **«Mapa para»**, en Guerras: de los que juegan a 8. Sin tocarlo, para los que juegan. `OpcionesPartida.plazas`, `domain/plazas.ts`.
- **El límite**: 100 por plaza del mapa (`POBLACION.porPlaza`), repartido a partes iguales entre los que juegan y redondeado hacia abajo
  (`limiteDe`). Que los mapas de menos de 8 lleven también 100 por plaza es *propuesta nuestra*; antes eran 120 por bando.
  Quien queda fuera no cede su parte (*nuestro*).
- **Llegar al límite sigue pidiendo Residencias**: con 400 hacen falta más de las que caben en la base, así que hay que levantarlas
  junto a los puntos clave. Ampliadas del todo y con su investigación dan 32 cada una.
- **Los packs de los titanes** (§7.17) salen de la tierra de su santuario; los animales de las tierras libres se quedan en casa.
- **El rival también crece**: acabado su plan, amplía y levanta Residencias mientras su límite lo permita, y toma más puntos clave y más
  recién iniciados en la misma proporción (`Rival.aloja`). Probado contra un santuario que no ataca: solo, en el mapa de 8, llega a 400 hacia el minuto 30.
- **Las tierras libres** (`BandoGuerra.lado` dice cuál es la de cada uno): los que juegan se reparten alrededor (`asientosDe`) y cada
  tierra libre es del mismo tipo que la del vecino más cercano (`tierrasDe`). Tienen su claro vacío, sus puntos clave, sus animales, su
  quimera y su abominación; titán no, porque cada titán reta a un santuario.
- **800 a la vez**: medido en Chromium con el procesador frenado 4 veces, con 905 personas juntas en el centro y los ocho santuarios.
  El trabajo de cada cuadro baja de 52 a 44 ms, y a 34 ms con la cámara más cerca; con 2 santuarios de 400, 25 ms. Es una prueba de
  procesador: la tarjeta gráfica de un móvil de verdad no se ha medido. Lo que lo aligera: solo se dibuja a quien está en el cuadro, solo sube a la tarjeta lo que hay en
  cada tanda, y las personas y los muros se buscan por su bando y por su celda.
- Pruebas: `domain/plazas.test.ts`, `src/ui/guerras.test.ts`.

### 7.11 Los roles (Berón 2026-12-30 15:34)

> «El RTS debe ser un reflejo del mundo abierto, en el mundo abierto todos saben hacer de todo y se rotan trabajos por
> jornada, aquí igual todos los residentes pueden cubrir cualquier puesto, además del nivel general se agregará el nivel de
> rol; entonces ahora solo se generan humanos generales y se puede ver sus casillas con una opción por rol, de ese modo el
> jugador decide si hacerles rotar o dejar a uno siempre de medico… todos tienen el rol».

- **Residentes generales**: del Edificio maestro sale «Residente» y, desde el grado 2, «Maestro»; ya no se elige
  oficio al llamarlos. Llegan al puesto que más falta (`siguienteRol`, `ROL.reparto`) y rotan.
- **Rotar o fijo**: quien rota cambia de rol cada **jornada** (90 s), nunca en plena pelea ni al mismo; darle un rol a mano
  lo deja fijo (`Partida.ponRol`, `Partida.rotar`). Insignias, guardianes y Wendigos rotan igual (Berón 2026-12-31: «las
  unidades especiales también participan en la rotación») y cuentan en el reparto (menos la
  catástrofe, que rota pero no sale de la base). El héroe llega de guerrero y fijo (*lectura
  nuestra*), y se le puede cambiar o poner a rotar.
- **Nivel de rol**, de 1 a 8, uno por cada rol y persona, aparte del general: no da energía, hace mayor lo que da el rol. Se
  aprende por segundos en él, cuatro veces más trabajando que esperando, y el doble con el edificio de ese rol en pie
  (`PROFESIONES`.edificio). Lo aprendido no se pierde al cambiar. Los maestros llegan con nivel 2 en todos.
- **Qué da cada rol**, en el nivel de rol 1 → 8 (`OFICIOS` y `ROL.porNivel`; las palabras, `queDa`):

| Rol | Da |
|---|---|
| 🛡️ Guerrero | sus propias stats físicas: golpea un 20 % → 41 % más fuerte, siente un 20 % → 41 % menos cada golpe y anda un 10 % → 21 % más rápido |
| ⭐ Adepto | golpea de lejos, hasta un 35 % más fuerte; desde el nivel de rol 2, la esfera de su santuario (se suma a los hechizos propios) |
| ➕ Médico | a cada uno de los cercanos, 4 de energía por segundo más un 1 % de la suya, ×1 → ×2; los rendidos a su lado descansan un 40 % → 70 % menos |
| 🚩 Estratega | los cercanos golpean un 15 % → 31 % más fuerte y sienten un 12 % → 25 % menos cada golpe |
| 🧭 Explorador | anda un 40 % → 82 % más rápido y ve un 60 % → 123 % más lejos |

- **El piloto ya no es un rol** (Berón 2026-12-30 17:05: «el rol de estratega incrementará el ataque y defensa, el de piloto se
  retira, el de guerrero incrementa stats físicas propias, el de adepto lanza ataques a distancia»). Sigue en `PROFESIONES`,
  como profesión del maestro de la Sabana.
- **Cada rol, con su uniforme** (mismo mensaje: «tenemos los uniformes y se deben usar para representar el rol, los magos usarán
  uniformes de científico, los guerreros el de entrenamiento»): `ROPA_OFICIO` de `personajes/data/piezas.ts`. Guerrero,
  entrenamiento; adepto (el «mago», *lectura nuestra*), la bata de informática, porque ninguna lámina se llama «científico» y
  la blanca es la del médico; médico, médico; estratega, guardias, y explorador, huerto (*decisión nuestra*). Los llevan los
  residentes y los maestros, en los modelos completos y en los ligeros (`gente` de `guerra-modelos.ts`, con los colores de
  `prendaDe`). Los jefes conservan su ropa, para que se les reconozca.
- **Y el del trabajo que hace en ese momento** (Berón 2027-01-02: «los humanos/personajes no estaban usando los uniformes de sus
  trabajos»): `uniformeDeFaena` de `domain/jornada-guerra.ts`. En la obra, todos el de obra; de camino a un puesto, el de ese
  edificio (`ROPA_EDIFICIO`: cocina en Alimentación, electricista en el Huerto solar, mecánico en el Taller, Gestión hídrica y la
  Terminal, camarero en Residencias y Convivencia…, *reparto nuestro*); con los animales, el de guardias y cuidadores; en lo demás,
  el de su rol. También lo llevan los personajes y el héroe (al que distinguen su cara, su retrato y el aro dorado), y se ve en el
  marco. **En su tiempo libre** los personajes van con su ropa (*lectura nuestra*); los residentes al azar, que no tienen otra,
  siguen con la de su rol, y el héroe, que no tiene jornada, va siempre de uniforme. Bajo el agua, el guerrero lleva el traje de nado.
- **Varios del mismo rol suman**: el mejor entero y cada uno de los demás, la mitad que el anterior, con un tope (`suma`).
- **En pantalla**: el tablero «Roles» (arriba, junto a la población) tiene una fila por persona y una casilla por rol con su
  nivel; al elegir a alguien solo se dice su rol (§7.14). En el campo, cada uno lleva la marca de su rol, que late cuando
  trabaja; a quien ayudan se le ve un aro de ese color, y al elegir a uno solo, hasta dónde llega su ayuda.
- **El rival** da un rol fijo a cada uno (`RIVAL.oficios`) y pone a alguien de explorador si no lo hay.
- *Nuestro*: todos los números, la duración de la jornada y el reparto. Los trabajos de dentro de los edificios
  (agricultor, científico…) siguen sin ser puestos del tablero, por la regla del 2026-12-27.
- Código: `data/roles.ts`, `domain/roles.ts` (pruebas, `roles.test.ts`), `ui/roles-guerra.ts`, `adapters/three/guerra-roles.ts`.

### 7.12 El marco de una unidad (Berón 2026-12-30 17:05)

> «en Warcraft al seleccionar a una unidad amiga o enemiga se mostraba su marco y stats, debemos incorporarlo y es ideal que en
> el marco se vea su animación 3d de la cara».

- **De quién sale**: de los tuyos al elegirlos (de varios, la cara del de más categoría y la energía de todos juntos), de un rival
  o un animal al tocarlo sin nadie elegido, y de Nevaeh en su hoja. Con gente elegida, tocar a un rival sigue siendo mandarla contra
  él; **mantener el dedo** (0,45 s) lo mira sin mandar a nadie, y al cerrar vuelve tu tropa (*lectura nuestra*). A quien se mira lo
  rodea un aro dorado doble. Un rival que se pierde en la niebla cierra su marco.
- **Las stats** (`domain/ficha.ts`): energía, fuerza (lo que quita su golpe), aguante, alcance, paso y estados (frenada, aturdida,
  protegida, en furia, animada, con un médico o un estratega cerca). Salen de las mismas funciones que mueven la partida: si cambia
  una regla en `domain/`, cambia aquí. Mirar no cambia nada (`Partida.apoyo` lee la ayuda sin que nadie aprenda). Tocar un número
  dice qué es. De un rival o un animal se ven también sus hechizos, sin nada que mandar.
- **La cara** es la de su figura en el campo, con el uniforme de su rol (bajo el agua, el guerrero con el traje de nado): quién es
  lo dice `retratadoDe` (`ui/marco-unidad.ts`) y su busto lo hace `bustoDe` (`src/retratos-guerra.ts`, `adapters/three/bustos.ts`).
  Respira, mira a los lados, parpadea y saluda al elegirla; cansada (menos del 30 % de energía) cabecea con los párpados caídos, y
  peleando se tensa (`domain/gesto-retrato.ts`).
- **Lo que cuesta**: un lienzo propio y pequeño a 30 fps (`adapters/three/retrato-guerra.ts`), que se descarga la primera vez que se
  elige a alguien, guarda los tres últimos bustos y no dibuja si no hay marco. Mientras llega, o si falla, se ve su foto o su signo.
- Las criaturas de una pieza (quimeras, abominaciones, gigantes) no tienen huesos en la cara: dónde la tienen está en `ROSTROS`.
- Pruebas: `domain/ficha.test.ts`, `src/ui/marco-unidad.test.ts` (cada unidad y cada animal de los mapas tiene cara).

### 7.13 Sin saltos en la interfaz (Berón 2026-12-30 17:41)

> «Es ideal que no existan saltos en el layout, un ejemplo es la barra que aparece y desaparece para cargar unidades o mejoras o
> formaciones».

La regla: **lo que aparece, se gasta o termina sin que nadie lo toque no mueve ningún botón**.

- **La hoja de un edificio** tiene alto fijo (`.gu-hoja.fija`). En su cabecera, dos líneas de estado, el sitio de «Reparar» (se ve
  solo cuando hace falta) y la **franja de carga** (`marcha`), siempre presente: lo que está en marcha va en una línea, uno al lado
  de otro, y se desliza con el dedo. Debajo, las listas; lo que cuenta el edificio va al final.
- **Las cartas** guardan su sitio mientras la hoja está abierta: lo comprado y lo terminado se queda ahí, con su estado junto al
  precio (`siguen`), y lo que abre sale detrás. Que falte un recurso se dice en la línea del precio, y ninguna encoge (`sostiene`).
- **Las formaciones** se ven siempre todas, hechas o no, y «Dejarlo» está siempre en el mismo sitio.
- **Los avisos** no se empujan: el que se va deja su hueco hasta que otro lo ocupa (`aviso`).
- **La barra de la tropa** reserva la línea de los estados, y los Wendigos van
  al lado del héroe en vertical, haya barra o no, sin tocar los avisos.
- **Se mide** con `node tools/guerra/saltos.mjs` (el servidor de Vite en marcha): repasa las situaciones en vivo y lista qué se mueve.
  Al añadir algo a la interfaz de la guerra, añade ahí su caso.

### 7.14 Menos paneles (Berón 2026-12-31)

> «parece que la ui está muy cargada, imagino que podemos reducir los paneles cuando se selecciona a una unidad, los roles se quedan
> en la modal propia de roles, se retira el botón de despedir, las formaciones también pasan a su propia modal; […] las mejoras
> también van a su propia modal».

- **Al elegir a alguien** sale su marco (§7.12) y nada más: el rol junto al nombre, la experiencia en una barra fina bajo la energía, y
  ✕ y «A casa» al lado. Debajo, solo si los hay: sus hechizos, el cambio de forma de la catástrofe y, de varios, con quiénes quedarse.
- **«Despedir» ya no existe** para la jugadora; el rival lo sigue usando (`Partida.despide`).
- **Tres hojas propias**, arriba junto a los recursos: «Roles» (§7.11), «Formar» y «Mejoras» (`Hoja` de `ui/guerra-hud.ts`).
  - **Formar** (Berón 2027-01-01: «un primer selector de edificios y después una lista como la de roles […] mostraría en su fila la siguiente formación
    disponible y el botón de compra»): arriba, los edificios que enseñan; debajo, una fila por cada uno del santuario (`htmlFormacion`): quién es, lo
    que hace y su barra de experiencia, su siguiente formación con quién la da, el precio y la salida ✕. Comprada, la fila pasa a la siguiente y se
    pueden encolar en varios edificios. Lo que no se acaba se devuelve y vuelve a estar disponible en su mismo sitio (`Partida.siguienteFormacion`, en el
    orden de `FORMACION`). Si con lo pedido sube de nivel, las de ese edificio se pueden pedir otra vez. *Nuestro*: el botón de cada grupo forma a la
    vez a los que están libres y se pueden pagar; quien trabaja dentro de un edificio solo va desde su fila, sale y al acabar vuelve a su puesto si
    sigue libre (`UnidadGuerra.puesto`). Con alguien elegido, la hoja se abre en su fila. La de Nevaeh es la misma lista.
  - **Mejoras**: un botón por edificio (subrayado si tiene algo en marcha) y, del elegido, grado, ampliación, dureza e investigaciones.
- **El edificio** se queda con las unidades, quién trabaja dentro y un botón a cada una de esas dos hojas; al cerrarlas se vuelve a él.
- Nevaeh conserva su hoja, porque solo enseña mientras se la ve.

### 7.15 Guerras entre grupos de santuarios (Berón 2026-12-31)

> «Se debe poder crear guerras entre grupos de santuarios».

En Guerras, «Quién contra quién» elige entre **todos contra todos** (como siempre) y **por grupos de santuarios**: cada
jugador lleva entonces su grupo (A, B, C…) en su ficha. Al pedirlo se reparten por mitades; quien se añade después va al
grupo más pequeño. Hacen falta al menos dos grupos. *Lo que hacen los aliados es propuesta nuestra:*

- **En el mapa van juntos**: quien juega, primero; luego sus aliados y después cada grupo seguido (`ordenSala`), así que
  un aliado es un vecino.
- **No se quitan energía**: ni golpes, ni daño de área, ni hechizos, ni la catástrofe. Lo que cura o abriga, y la ayuda
  de médicos y estrategas, sí les llega. Mandar gente a un aliado la lleva a su lado.
- **Ven lo mismo**: la niebla, lo explorado y lo recordado son uno por grupo (también la trampa de ver el mapa).
- **Cada uno manda a los suyos**: recursos, edificios, investigaciones y especies vencidas no se comparten.
- **La IA** no asienta puntos clave donde ya está un aliado y, si atacan la base de uno, manda a la mitad de sus libres de
  nivel 2 o más (y su héroe), que vuelven a casa al acabar.
- **Quién gana**: un santuario queda fuera al perder un núcleo (§5.0); la guerra sigue mientras quede uno de su grupo, y
  gana el grupo que deja fuera a todos los demás, también para sus caídos. Si cae el de quien juega, se queda mirando.

Reglas: `BandoGuerra.grupo` (el id del primero de su grupo; el suyo si va solo), `Partida.aliados`, `Partida.sigue` y
`ganador` (el grupo) en `domain/partida.ts`; **toda comparación entre bandos rivales pasa por `aliados`**, no por
`bando !== bando`. Pruebas: `domain/grupos-guerra.test.ts` y `ui/guerras.test.ts`.

### 7.16 Las jornadas de los residentes (Berón 2026-12-31)

> «me parece que ya tenemos planteado en el mundo abierto las jornadas, entonces los residentes tendrían que cumplirlas y se
> les vería moverse de un lugar a otro como en la construcción que se lleva material y se coloca en su lugar, o en los
> guardias que deben cuidar a los animales del santuario o los médicos y demás».

#### Por horas, con relevos (Berón 2027-01-01)

> «los residentes deben ir gastando energía conforme están dentro de los edificios… cada residente tiene su jornada y en ella se
> establece tiempo de estudio, tiempo de trabajo y tiempo libre, de modo que todos los residentes en un momento del día no aceptan
> trabajo y se divierten o descansan por el santuario… también cambian su hora de inicio… para nunca dejar el santuario sin
> trabajadores pero pueden trabajar si las edificaciones son atacadas… se pausan las jornadas, a la mitad que más tiempo lleve sin
> descansar se les manda a descansar primero y la siguiente mitad después por un día, y al siguiente día se reanudan… he pensado en
> que se base en horas, de modo que siempre sabemos cuánto ha trabajado y cuánto ha descansado».

Los números son *nuestros* (`HORARIO` en `data/horario.ts`); la hora es la misma con la que se paga a los externos (§3.1).

- **Una hora son 7,5 s** y un día, 3 minutos. Cada residente y maestro trabaja 12 horas, estudia 2 y tiene 10 libres. Sube su contador de
  trabajo hasta cumplirlas; luego, el de descanso; cumplido, los dos vuelven a cero. Empiezan a horas distintas.
- **Cada puesto tiene su relevo**: quien trabaja dentro y quien descansa son la plantilla del edificio (`plantilla`). Al acabar uno
  entra el otro, así que en calma ningún puesto se queda vacío. El relevo llega solo y gratis la primera vez que se ocupa un puesto.
  Nadie de la plantilla ocupa población ni va con la tropa; «Sale uno» lo devuelve a ella. Fuera de turno come en su casa: cada puesto
  es una boca en la despensa. Si falta relevo, va un residente que esté haciendo su día en casa (el rival decide por su cuenta).
- **Trabajar dentro cansa**: una jornada se lleva el 35 % de la energía. Con menos del 15 % se deja el puesto al relevo.
- **En su tiempo libre no aceptan trabajo** (ni puestos, ni obras, ni clases), salvo una obra sin nadie más. Comen, están con su
  familia, quedan con sus amistades, juegan, leen, pasean y descansan en casa. Sí van a pelear si se les manda, pero eso no les cuenta
  como descanso. La plantilla de un edificio no busca pelea: solo
  responde a quien la golpea, o va a pelear si se la manda durante un ataque (si todos los relevos salieran a pelear, las partidas de cuatro duraban la mitad más).
- **Si golpean un edificio**, las jornadas se pausan y todos están disponibles, la plantilla también. Tras 4 horas (30 s) sin golpes
  descansa un día la mitad que más lleva sin descansar (la mitad de cada edificio, para no vaciarlo), al siguiente la otra, y los
  contadores siguen donde estaban. Otro golpe lo vuelve a empezar.
- **Se ve** en la ficha de cada uno («Jornada 5 de 14 h», «Libre 3 de 10 h»), en la del edificio (cuántos relevos descansan) y en la tabla de roles.
- El rival sigue las mismas reglas. Máquina contra máquina, las partidas duran y suben de grado como antes de los relevos.
- Código: `domain/horario.ts` y `horario`, `turno`, `disponible` y `traeRelevo` en `domain/partida.ts` (pruebas, `horario.test.ts` y `partida-horario.test.ts`).

#### Qué hace cada uno

- **Cada hora, lo suyo** (`bloqueDe`): tareas, estudio (Centro de ciencias y de entrenamiento), comida, ratos libres y casa. Si falta el
  edificio, otro cercano de su estilo.
- **Las tareas van por el rol** (`TAREAS`), con lo que llevan en las manos (`adapters/three/guerra-cargas.ts`):

| Rol | Su tarea | Lleva |
|---|---|---|
| Guerrero (los guardias) | hace la ronda entre los edificios; uno de cada tres, dos como mucho a la vez, lleva comida a una de las tres manadas más cercanas de su tierra | la cesta |
| Médico | prepara el botiquín y va a quien tiene menos energía, o descansa, en la base | el botiquín |
| Adepto | recoge muestras y las estudia en el Centro de ciencias | las muestras |
| Estratega | prepara los planes y revisa la defensa delante de la base | el plano |
| Explorador | vigila por fuera de la base | — |

- **La obra**: quien construye o repara pasa antes por el Taller o el Edificio maestro, si le queda de camino, y llega con material;
  luego trabaja unos 7 s y va a por más. Esos viajes cuentan como manos; el primero, no.
- **Las órdenes mandan**: la jornada es lo que hacen los residentes y maestros que no tienen nada que hacer y están en casa. Su orden sigue siendo
  `quieto`, así que cuentan como libres. A quien mandas a un sitio de la base se queda allí 90 s antes de seguir con su día; lejos de
  casa, se queda siempre. Con la base atacada, todos la dejan 15 s y quien está fuera vuelve.
- **Quien trabaja dentro** de un edificio (§5.2c) hace allí su turno y sale a estudiar y descansar. El héroe, las insignias, los
  guardianes y los Wendigos tampoco la hacen (*lectura nuestra*: Berón dice «residentes»).
- **Lo que hacen fuera no da ni quita nada**: ni recursos, ni experiencia, ni energía. Solo el médico cura a quien visita, como siempre. El rival
  hace lo mismo. En el marco de cada uno, una línea fija dice qué hace.
- *Nuestro*: los tiempos, el reparto de tareas y cuántos guardias salen.
- Código: `data/jornada-guerra.ts`, `domain/jornada-guerra.ts` (pruebas, `jornada-guerra.test.ts`), `suJornada`, `lugar` y `obra` en `domain/partida.ts`.

### 7.17 El bando neutral de Nevaeh (Berón 2026-12-31)

> «Lo que vamos a implementar es un jugador neutral que sería nevaeh y en su grupo tiene a los demás personajes del mundo
> abierto que no se están jugando, ella crea sus unidades quimera, abdominales y titanes, y cuando nacen van a sus puestos del
> mapa, de modo que el mismo mapa debe ir cambiando… el titán es nivel 10 y cuando aparece es un retador de los santuarios
> existentes… si son derrotados desaparecen del mapa hasta haber descansado para lanzar un siguiente asalto.»

Los números son *decisión nuestra* (`data/neutrales.ts`), ajustados jugando máquina contra máquina.

- **Nacen con la partida** (`NACEN`, `domain/neutrales.ts`): en cada tierra, la primera quimera en el minuto 2 y otra cada 50 s (cada tierra, unos segundos después de la anterior), la
  del grupo más fácil primero; la abominación, con sus quimeras, en el 5. Entran andando desde lejos (como si hubiera un
  santuario que no sale en el mapa) y no se les puede retar hasta que llegan. Su grupo es más fácil mientras no están: el color
  de su señal en el mapa cambia al llegar.
- **Retar y dar de comer** (`ALIMENTA`): ganado el duelo, quienes lo ganaron van de uno en uno a los que descansan y les dan
  de comer. Cuesta comida, 1 por cada 40 de su energía y 60 como mucho; sin comida, se recuperan solos en 150 s en vez de 15.
  También se manda a mano: con gente elegida, tocar a quien descansa. El rival lo hace igual. Siguen contando igual que antes:
  una quimera vencida abre las insignias; una abominación, los guardianes.
- **Los titanes** (`TITAN`, `domain/titanes.ts`): uno por santuario, de nivel 10 (11 y 12 en los mapas medio y difícil, §4.1). En el minuto 10 bajan todos del cielo, cada uno a
  150 m del suyo, va hacia él y golpea a quien tenga cerca y, si no, el edificio más próximo; su golpe alcanza a la gente y los edificios de alrededor, y su protección desgasta a quien le rodee (§4.1). Tiene 120 000 de energía y la gasta solo
  con estar (en unos 3 minutos) además de con los golpes. A cero se va, descansa y vuelven todos a la vez, unos 7 minutos después
  de haber llegado (el que se liberó aguanta más y descansa menos). **Atacan todo, también los núcleos**, y quien pierde uno queda fuera (Berón 2027-01-01: «atacan a todo de modo que
  pueden hacer perder al jugador»). Si entre todos le quitan un tercio de su energía o más (`merito`), queda vencido y todos los que
  lo retaron ganan experiencia; no abre ninguna unidad. La gente y las defensas le responden solas; el rival junta a todos los de casa.
- **Los packs** (`PACK`, `domain/packs.ts`; Berón 2027-01-01: «luego vuelven junto a animales, se reparten los del santuario entre los
  titanes y atacan todos juntos sus santuarios objetivo en modo packs»): en su segundo asalto el titán trae a los **animales**; en el
  tercero, también a las **quimeras**; desde el cuarto, también a las **abominaciones**. Cuenta cada asalto acabado, lo venzan o se agote
  (*lectura nuestra*). Cada uno trae a los de la tierra que ataca, y los de un santuario que ya está fuera se reparten entre los titanes que
  quedan (*lectura nuestra*), sin cambiar de medio: ni peces en tierra ni leones bajo el mar. Salen 30 s antes de que baje. Van las adultas que
  estén en paz; las crías se quedan. Muerden a la gente con su golpe del duelo y a los edificios con una décima parte. Vencer a uno cuenta
  como ganar un duelo. Cuando el titán se va, quien sigue en pie vuelve a su hábitat por donde vino; los vencidos, al levantarse.
- **Rotan de rol** (`ROL_NEUTRAL`): los animales adultos, las quimeras y las abominaciones de cada grupo se reparten los puestos y
  cambian cada jornada en paz, como la gente (§7.11). Cada rol da en el duelo algo parecido al de las personas, pero menos.
- **Del mundo abierto solo está ella** en el mapa (Berón 2027-01-01), escondida (§7.3.3): los demás personajes son residentes (§7.18).
- **En pantalla**: aviso al nacer una en tu tierra, al salir el pack y al llegar o irse tu titán; quien va con él lleva un aro lila y sale como un punto lila en el mapa; tu titán sale siempre en el mapa (morado con borde
  dorado); la ayuda dice cuánto falta para la próxima y para tu titán.
- `OpcionesPartida.nacidos` empieza con todas en su puesto y sin titanes: es para las pruebas de otros sistemas.
- Pruebas: `domain/neutrales.test.ts`.

### 7.18 Quiénes son los residentes (Berón 2027-01-01)

> «Vamos a retirar a los personajes del mundo abierto del mapa para volver a dejar solo a nevaeh, y pasarán a ser los residentes de los santuarios,
> nacen random y no se generan más de una vez de modo que cuando se acaben se vuelven a generar residentes random pero también con nombres random,
> se deben buscar nombres típicos por país, se toma uno de cada uno […] se puede también sacar más de un nombre por país para tener suficientes y no
> se acaben en partidas de 8 personas».

- **Los personajes** (`HUMANOS_HEROE`) que nadie juega nacen de residentes, en orden al azar y **una sola vez por partida**, sea cual sea el
  santuario (*lectura nuestra*). Los del principio se reparten por turnos, para que ninguno se los quede todos. Se les ve con su figura y su cara,
  y con el uniforme de lo que hacen (§7.11); en su tiempo libre, con su ropa.
- **Empiezan en el nivel 1**, como todos y como el héroe (*lectura nuestra*: Linduarda no llega en el 4 ni Irosene en el 2).
- **Cuando se acaban**, nacen los de siempre (las caras y uniformes de su santuario) con un nombre al azar, acorde con su cuerpo: uno de cada país
  por vuelta, sin repetir ninguno en toda la partida.
- **Los nombres** (`data/nombres.ts`): más de 1100 de 135 países y territorios, de las listas de nombres más usados de cada uno (`FUENTES_NOMBRES`). Sobran para
  los 800 de tope de un mapa de 8 y quienes trabajan dentro. El que comparten varios países lo tiene uno solo. Sin lista fiable no se ha puesto el país
  (Birmania, Brunéi, Kenia, Laos, Samoa…). Si se acabaran, se repiten con un número detrás.
- El nombre sale en su marco, en Roles, en las formaciones y al subir de nivel. Los maestros siguen sin nombre propio.
- Reglas: `domain/residentes.ts` (`Censo`, por la suerte de la partida). Pruebas: `domain/residentes.test.ts`.

## 8. Lo que queda

- Los demás santuarios en la guerra (selva, nave…), cada uno con sus edificios.
- Los edificios reales que falten (hoy los de `SENAS`), y guerras entre personas.
- Que lo absorbido se reconstruya de verdad en el santuario (hoy, la lista al final), territorio y acuerdos.
- La primera guerra guionizada (canon §6), más dificultades del rival.
