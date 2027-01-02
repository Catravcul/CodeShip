# Guerras: lo que traen los paquetes RTS de Berón (2026-12-27)

Carpeta `cast-love-rts` (Documentos del PC de Berón): un paquete por edificio de la Sabana (SAB-001…006) y el de BIO-001-A.
Cada uno trae láminas RTS del edificio, y casi todos una propuesta de unidades e investigaciones. Aquí queda **qué dice
cada paquete**, **qué se hizo ya** (los modelos) y **en qué no casa con la guerra de hoy** ([macrocosmos.md](macrocosmos.md)).
Nada de esto cambia las reglas: lo decide Berón. Etiqueta de todo: ficción (diseño de Berón); los números, sin fijar.

## Los modelos (hecho)

Hechos a mano desde las láminas, no simplificando el edificio real (la versión simplificada salía a jirones):
`tools/blender/rts_edificios.py` (piezas en `rts_piezas.py`) → `public/modelos/guerra/<id>.glb.gz`. Una sola malla con el
color y la sombra en los vértices, sin texturas. El bucle de revisión y lo que aún difiere: [guerra-revision.md](../edificios-arbol/guerra-revision.md).

| Modelo | Edificio | Lámina | Triángulos | Peso |
|---|---|---|---|---|
| `sab-001` | Centro de Entrenamiento Físico (gimnasio) | RTS-E01 A | 25 200 | 313 KB |
| `sab-002` | Centro de Formación Intelectual (biblioteca) | RTS-E01 y E02 | 19 900 | 224 KB |
| `sab-003` | Matriz Fundacional (principal) | RTS-00 | 21 100 | 252 KB |
| `sab-004` | Residencias Comunitarias | RTS-E01 | 11 400 | 134 KB |
| `sab-005` | Centro de Convivencia (hoy: acogida) | RTS-00 | 17 200 | 212 KB |
| `sab-006` | Centro de Alimentación (hoy: campos) | RTS-00 | 14 300 | 165 KB |
| `bio-001` | Comandante del Agua colosal (150 m) | El modelo del mundo abierto | 29 100 | 437 KB |
| `bio-001-mini` | Mini Comandante (el de la lámina de SAB-005) | SAB-005 RTS-00 | 2 100 | 21 KB |
| `polo-rts-maestro` | Edificio maestro del Polo (principal) | Plantilla ortográfica | 34 800 | 522 KB |
| `polo-rts-residencias` | Residencias del Polo | Plantilla ortográfica | 32 100 | 494 KB |
| `polo-rts-entrenamiento` | Centro de entrenamiento del Polo (gimnasio) | Plantilla ortográfica 01 | 30 900 | 393 KB |
| `polo-rts-ciencias` | Centro de ciencias del Polo (biblioteca) | Plantilla ortográfica v01 | 22 400 | 284 KB |
| `polo-rts-cultivo` | Centro de cultivo del Polo (campos) | Plantilla ortográfica v01 | 25 100 | 345 KB |
| `polo-rts-convivencia` | Centro de convivencia del Polo (convivencia) | Plantilla ortográfica v01 | 26 300 | 400 KB |
| `polo-rts-comandante` | Comandante Solar, el colosal del Polo | Estudio ortogonal v02 | 46 500 | 529 KB |
| `nubes-<id>`, diez: `maestro`, `residencias`, `alimentacion`, `huerto`, `taller`, `hidrica`, `entrenamiento`, `ciencias`, `convivencia`, `hospital` | Los de las nubes | Propuesta-…-Nubes | 39 000–72 000 | 476–960 KB |
| `nubes-dragon`, `nubes-mini-gas` | El dragón colosal y su mini | «Santuario de las nubes», panel «Comandantes y recursos» | 28 300 y 11 100 | 277 y 95 KB |
| `nubes-comandante`, `nubes-mini` | La manta colosal y su mini, los de antes: solo en el catálogo | Terreno-Nubes_v01 | | |

Los de las nubes salen de `tools/blender/rts_nubes.py` ([guerra-revision.md](../edificios-arbol/guerra-revision.md) «Nubes»).
Los del Polo salen de `tools/blender/rts_polo.py` (el colosal, de `rts_polo_solar.py`); su cristal y la tela de sus estandartes son mallas
aparte ([guerra-revision.md](../edificios-arbol/guerra-revision.md) «Polo»).
Se dibujan una vez por tipo (instancias), así que varios en pantalla cuestan una llamada cada tipo.
**BIO-001**: desde el 2026-12-27 es el mismo árbol del mundo abierto (Berón: «trae su modelo original pero con menos
polígonos»). Sale de `comandante_forma.py`, y cada parte se aligera a su manera, nunca el conjunto: la piel de la madera con
menos triángulos y el color de su corteza en los vértices; dos de cada tres hojas, algo mayores; flores y frutos ligeros en
los mismos sitios; nada de lo que queda bajo el agua. Si cambia el árbol original, se vuelve a hacer con
`python3 tools/blender/rts_edificios.py bio-001`. El mini sigue su propia lámina (la de SAB-005): sirve para los puntos clave del mapa (`ligero("bio-001-mini")`). El colosal completo del mundo abierto
está en la Sabana ([comandante-colosal.md](comandante-colosal.md)).

## Qué produce cada edificio según su paquete

| Edificio | Unidades | Investigaciones |
|---|---|---|
| SAB-001 | U01 Guerrero físico (cuerpo a cuerpo, sin armas) | I01 Técnicas de combate · I02 Fuerza · I03 Resistencia · I04 Agilidad y coordinación · I05 Recuperación física |
| SAB-002 | No da civiles. Adepto elemental (a distancia) · Hechicero ígneo · Demoledor arcano (área) · Sabio elemental (élite) | INV-01 Fundamentos elementales · 02 Canalización ígnea · 03 Núcleo explosivo · 04 Trayectoria guiada · 05 Concentración de maná · 06 Blindaje térmico · 07 Maestría elemental · 08 Sinergia de investigación · 09 Observación astral · 10 Doctrina del santuario |
| SAB-003 | Ciudadano fundador (obrero: construye, repara, recoge) | Solo familias: progresión del núcleo, producción civil, ingeniería, abastecimiento, resistencia y regeneración, conocimiento |
| SAB-004 | Ninguna: sube el tope de población (como las granjas) | R01 Ampliación residencial · R02 Agricultura doméstica avanzada · R03 Eficiencia hídrica · R04 Eficiencia energética · R05 Regeneración biológica · R06 Adaptación multiespecie · R07 Crianza avanzada |
| SAB-005 | Apoyo, sin combate: U01 Músico · U02 Artista · U03 Mediador · U04 Recreador · U05 Comunicador interespecie · U06 Organizador comunitario | I01 Comunicación interespecie · I02 Coordinación colectiva · I03 Recuperación mental · I04 Creatividad e improvisación · I05 Sincronización de grupos · I06 Gestión emocional · I07 Cooperación durante la reconstrucción |
| SAB-006 | Ninguna (decisión del autor). Produce: P01 Ración preparada · P02 Reserva conservada · P03 Suplemento nutricional · P04 Agua potable envasada · P05 Ración multiespecie | I01 Nutrición avanzada · I02 deportiva · I03 regenerativa · I04 intelectual · I05 Conservación avanzada · I06 Nutrición multiespecie · I07 Procesamiento avanzado · I08 Autonomía alimentaria. Tienda: consumibles C01–C06 |
| BIO-001-A | Ninguna. Da agua, energía, capacidad hídrica y climática, regeneración y crecimiento | Sin lista; 15 iconos |

Ningún paquete fija costes, tiempos ni cifras (todo `null` o «propuesta, no implementar sin aprobación»).

## En qué no casaba con la guerra, y cómo quedó (Berón 2026-12-27)

Berón lo resolvió el 2026-12-27 ([macrocosmos.md](macrocosmos.md) §4, §5 y §5.1):

1. **El conocimiento.** Sigue sin gastarse, pero su producción cuesta: se compra por paquetes en el Centro de ciencias
   (sus INV-01…10). Las demás investigaciones son mejoras con precio que se compran en su edificio, una a la vez.
2. **De dónde sale cada unidad.** Cada una, de su edificio: guerreros de SAB-001, adeptos de SAB-002, constructores y
   exploradores de SAB-003, médicos y estrategas de SAB-005 (los maestros, de SAB-003 desde el 2027-01-02); SAB-004 y SAB-006, sin unidades. Solo salen
   unidades de guerra: los civiles de los paquetes (músico, mediador, ciudadano fundador…) trabajan dentro.
3. **SAB-005** es el Centro de convivencia, de artes, cultura y campeonatos; el cuidado de los animales es del SAB-003
   ([macrocosmos.md](macrocosmos.md) §5.0b).
4. **SAB-006** es el Centro de alimentación y da alimentos y biomasa hasta que SAB-007 tenga lámina. Su tienda de
   consumibles sigue sin equivalente.
5. **De cara o de espaldas.** Todos los edificios dan el frente a la cámara.

Queda sin usar de los paquetes: las unidades avanzadas de SAB-002 (hechicero ígneo, demoledor arcano, sabio elemental),
las investigaciones R02–R07 de SAB-004, I04–I06 de SAB-005 e I02, I03, I06–I08 de SAB-006, y los consumibles.
