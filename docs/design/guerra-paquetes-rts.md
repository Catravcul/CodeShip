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
| `bio-001` | Comandante del Agua colosal (150 m) | RTS-01 | 10 200 | 123 KB |
| `bio-001-mini` | Mini Comandante (el de la lámina de SAB-005) | SAB-005 RTS-00 | 2 100 | 21 KB |

Se dibujan una vez por tipo (instancias), así que varios en pantalla cuestan una llamada cada tipo.
**BIO-001**: la lámina RTS conserva casi todo el detalle de la normal (cada hoja, raíz y flor); para la guerra se hizo este
modelo propio, y el mini para los puntos clave del mapa (`ligero("bio-001-mini")`). El colosal completo del mundo abierto
sigue pendiente (CN2).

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

## En qué no casa con la guerra de hoy (para Berón)

1. **El conocimiento.** Hoy se acumula y desbloquea edificios y niveles sin gastarse (marcas 80, 150, 500 y 1000). Los
   paquetes traen investigaciones como mejoras que se piden una a una en un edificio. No chocan en el gasto (ningún paquete
   pone precio), pero sí en la forma: hoy no existe «investigar una mejora». Caben como marcas nuevas de conocimiento, o
   como mejoras con cola: falta decidir cuál.
2. **De dónde sale cada unidad.** Hoy se recluta por nivel (el 1 en Residencias, el 2 en la escuela…). Los paquetes
   reparten por oficio: guerreros en SAB-001, hechiceros en SAB-002, obreros en SAB-003, apoyo en SAB-005, y SAB-004 y
   SAB-006 sin unidades.
3. **SAB-005** hace hoy de «acogida de animales»; su paquete es convivencia (unidades de apoyo y cohesión).
4. **SAB-006** hace hoy de «campos» (da alimentos y biomasa); su paquete dice que solo procesa y que quien cultiva es
   SAB-007. Y trae una tienda de consumibles que hoy no tiene equivalente.
5. **De cara o de espaldas.** En la guerra cada edificio mira al centro del campo, así que los propios se ven por detrás
   (no se ve la cúpula del árbol de luz, ni la manzana, ni el anfiteatro). Las láminas piden el frente a la cámara.
