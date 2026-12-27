# Edificios de guerra (SAB-001…006, BIO-001 y su mini): revisión contra las láminas RTS

Bucle de Berón (2026-12-27: «bucles de revisión y arreglo con iteración ilimitada»): modelar, pintar el modelo con la luz
de la guerra desde el mismo lado que cada vista de la lámina, lista completa de diferencias, arreglar, repetir.

    pip install bpy pillow numpy
    python3 tools/blender/rts_edificios.py [sab-001 …] [--glb <carpeta>]      # hace los modelos
    npx vite --port 5199 &
    python3 tools/guerra/comparar.py <carpeta cast-love-rts> <carpeta de salida> [sab-001 …]

`comparar.py` deja `<id>/<vista>.jpg` (lámina a la izquierda, modelo a la derecha, una imagen por vista) y una hoja por
edificio. Las vistas de cada lámina (su celda, el giro y la altura de la cámara) están en su tabla `VISTAS`.

## Vueltas y lo que aún difiere

Lo que no puede igualarse: las láminas son pintura con miles de hojas, corteza y brillo; el modelo va en color por vértice,
sin texturas ni transparencia, para dibujar muchos a la vez. Se igualan silueta, alturas, piezas y colores.

| Modelo | Vueltas | Aún difiere |
|---|---|---|
| `sab-001` | 4 | Los árboles de la lámina son más anchos y con hojas de la terraza hacia arriba; aquí el follaje va en un anillo bajo cada terraza. Los troncos son haces rectos, sin la corteza retorcida. |
| `sab-002` | 4 | Las copas son más lisas y oscuras que las de la lámina; el invernadero no deja ver sus plantas (no hay cristal transparente); en la vista cenital faltan parte de los techos verdes de las pasarelas. |
| `sab-003` | 3 | El tronco central es un cono con raíces, no los haces abiertos de la lámina; las cúpulas pequeñas salen beis en vez de cristal gris con luz dentro; los abanicos solares no llevan la rejilla de celdas. |
| `sab-004` | 3 | Las copas no tienen los gajos del borde tan marcados; las cúpulas no llevan el reflejo blanco en forma de llama. |
| `sab-005` | 3 | El árbol de agua es más tieso y con menos ramitas; las barandas no llevan todos sus faroles; faltan las flores del estanque. |
| `sab-006` | 3 | Las raíces son más rectas; el árbol de agua no se abre en lámina bajo la manzana; las cúpulas llevan algo de verde en el cristal en vez de plantas dentro. |
| `bio-001` | 5 | Las hojas son rombos grandes (unas 150) y no los cientos de hojas lobuladas; el tronco no tiene placas de corteza; los ríos de los frutos son hilos opacos. Altura 150 m, copa 135 m y raíces 125 m, las del dosier (provisionales). |
| `bio-001-mini` | 2 | Solo tiene de referencia el árbol de agua de la lámina de SAB-005: menos ramitas y sin halo. |

## Lo aprendido

Va a [lecciones.md](lecciones.md) «Modelos de guerra».
