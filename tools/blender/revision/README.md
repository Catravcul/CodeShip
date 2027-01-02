# Revisión de personajes

Guiones para el bucle de modelado, revisión y corrección de `tools/blender/persona_realista.py`.

- `goa.sh <id> <vistas>`: construye un personaje y deja la hoja de vistas en `$SP/rev.jpg` y el glb en `$SP/glb3/<id>.glb`. Tarda de 5 a 7 minutos. Un solo Blender a la vez.
- `sheet.py -- salida.jpg a.jpg,b.jpg columnas`: junta imágenes del mismo tamaño.
- `espalda.py -- glb salida.png`: cuerpo entero por detrás. `pie.py -- glb salida.png`: botas.
- `cabeza.py -- glb z1,z2,...`: rangos x e y de cada malla a esas alturas. Sirve para colocar piezas sin que se hundan.
- `lado.py -- glb prefijo`: cabeza desde ambos lados con cada malla de un color. Sirve para saber qué pieza es la que sobra.
- `construir.py base.blend salida <id>`: lo mismo sin Blender instalado, con el módulo de Python `bpy` (Kushal, Nevaeh y Doménica, menos de un minuto cada uno). `base.blend` es el de Human Base Meshes, fuera del repo.

Kushal, Nevaeh y Doménica tienen su ropa, su pelo y su calzado en `../lamina_<id>.py` y se publican tal cual salen. Para compararlos: su lámina al lado de la galería del juego (`npx vite` y `?personas=Kushal&anim=quieta`), quietos, andando, corriendo y saltando.

Las fotos y las hojas de comparación con fotos no se suben nunca al repo.
