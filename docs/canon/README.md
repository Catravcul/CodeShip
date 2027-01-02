# Canon: los documentos maestros de Berón

Aquí viven las bases del mundo que escribe Berón. Son la fuente: lo que digan los `docs/design/*.md` sobre la filosofía
del universo, la Sabana o BIO-001 se apoya en estos archivos y, si choca, se anota en
[contradicciones.md](contradicciones.md) hasta que Berón decida (no se resuelve en silencio).

| Archivo | Documento | Versión | Qué fija |
|---|---|---|---|
| [universo.md](universo.md) | Documento Maestro del Universo | V1.1, 25 dic 2026 | Filosofía (adoración, ir a la raíz, autonomía), superar la depredación sin eliminar depredadores, santuarios Tierra/Agua/Aire/Fuego, migración, IA común, guerras amistosas y reconstrucción itinerante, elementales, horizonte (célula → átomo, Tierra → universo, ramificación temporal) |
| [sabana.md](sabana.md) | Documento Maestro del Santuario 01 — La Sabana | V4.8, 25 dic 2026 | Catálogo SAB-001 a SAB-026 con su papel RTS y de mundo abierto, zonas A–F, reglas de los edificios-árbol, protocolo de una plantilla por interior, mapa SAB-MAP-001 (8 × 8 km), FAU-001 a 022, producción 3D y rendimiento |
| [bio-001.md](bio-001.md) | BIO-001, Comandante del Agua | V1.0, 21 dic 2026 | Anatomía aprobada (baobab, hojas negras, frutos-río), esfera basal sumergida, ciclo capullo → flor → fruto-río, variantes A–D, programa de 24 plantillas Blender |

Las respuestas de Berón a esas contradicciones: [decisiones.md](decisiones.md).

Imágenes que traen los documentos: [img/](img/) (SAB-001 frontal, SAB-004 original, BIO-001 V0.9).

## Jerarquía (Sabana §11, Universo §09)

1. Las decisiones explícitas de Berón y los modelos aprobados.
2. El documento maestro vigente.
3. El mapa territorial validado.
4. Los conceptos generados (láminas, infografías): orientativos.

Las cifras de las láminas generadas (64 km², 3 000 ciudadanos, alturas de 80–200 m…) no se dan por aprobadas salvo que
el maestro las adopte (el mapa de 8 × 8 km lo adopta como provisional, §20).

## Cómo leerlos sin gastar

- **Edificio-árbol de la Sabana**: Sabana §03, §05 (su fila del catálogo), §13–§19 (la actualización de su edificio) y
  §17 «Protocolo obligatorio: una plantilla por interior». Luego [../edificios-arbol/README.md](../edificios-arbol/README.md).
- **Mapa y fauna de la Sabana**: Sabana §20–§22. Luego [../design/sabana-map.md](../design/sabana-map.md).
- **RTS (macrocosmos)**: Sabana §07 y §09, Universo §04. Luego [../design/macrocosmos.md](../design/macrocosmos.md).
- **BIO-001 y sus extensiones mini**: bio-001.md entero y Sabana §15, §18, §19.

## Cuando llegue una versión nueva

Convertir el .docx con `pandoc DOC.docx -t gfm --wrap=none --extract-media=tmp -o tmp.md`, reemplazar el archivo entero
(sin retocar el texto), mover las imágenes a `img/` como JPG, cambiar la versión en la tabla de arriba y revisar
[contradicciones.md](contradicciones.md). Lo que haya que construir va a [../pendientes.md](../pendientes.md) (sección CN).

El repositorio común `santuarios-canon` (para CodeShip y Cold Sanctuary) aún no existe; su borrador está en la carpeta
del proyecto (`/mnt/project-files/santuarios-canon/`), con una copia de estos maestros en `maestros/`.
