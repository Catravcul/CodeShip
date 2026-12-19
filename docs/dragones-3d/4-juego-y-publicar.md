# 4. Al juego, publicar y comprobar

[Índice](README.md) · Anterior: [3-huesos-y-vuelo.md](3-huesos-y-vuelo.md) · Siguiente: [5-lecciones.md](5-lecciones.md)

## Los archivos de un dragón

| Archivo (ejemplo: sabana) | Qué tiene |
| --- | --- |
| `tools/blender/dragon_sabana.py` | El modelo |
| `public/modelos/dragon-sabana.glb` | Lo exportado; se sube al repositorio |
| `src/modules/lengai/data/dragon-sabana.ts` | Medidas con su fuente, escala y ajustes de la ronda |
| `src/modules/lengai/domain/guardian.ts` y su prueba | Por dónde vuela, calculado de lo que rodea |
| `src/adapters/three/dragon-sabana.ts` | Carga el modelo y pone los huesos en cada fotograma |
| `src/lengai.ts` | Lo crea, lo actualiza, lo pone en el Mapa y lo expone en `prueba.dragon` |
| `tools/dragon-sabana/` | Galería: el dragón solo, con vistas fijas (necesita Node) |

Para otro dragón, copia el adaptador y cambia modelo, escala, `RECOGIDA`, `PLEGADA` y cara.

## Lo que ya está hecho y no hay que repetir

- **Vuelo y baile**: `estadoDragon` (`aerial-sanctuary/domain/dragon.ts`) da posición, rumbo, ángulo del ala, pliegue y
  cabeceo. Es el mismo para todos.
- **Tamaño**: `escalaProtector(largo)`. Todos los protectores miden lo mismo de largo (unos 3,6 km en la escena).
- **Cara**: `CaraExpresiva`. Con la boca modelada, no pases boca; con cejas modeladas, `sinArco: true`.

## Ajustes al cargar

- `frustumCulled = false`: con huesos, los límites son los del reposo y el dragón desaparecería por los bordes.
- Un poco de luz propia en piel y placas, para que el lado en sombra no se vea negro.
- La membrana, de dos caras y con un brillo que sube a contraluz.
- El iris, multiplicado por 2,2.

## Publicar

1. Copia `prueba.glb` a `public/modelos/<dragon>.glb`.
2. Añade el cambio a `CHANGELOG.md` y al documento del santuario.
3. Commit, trae `integracion` a tu rama, y sube la rama a las dos referencias:

       git fetch origin integracion && git merge --no-edit origin/integracion
       git push origin <rama> <rama>:integracion

   Berón quiere que en CodeShip se suba directamente a `integracion` para probarlo en vivo. Inténtalo siempre. Si el
   permiso lo bloquea, no busques otro camino: dale el comando a Berón.
4. La web de pruebas se publica sola, normalmente en uno o dos minutos. Está lista cuando el tamaño del `.glb` es el nuevo:

       curl -sI https://catravcul.github.io/CodeShip/modelos/<dragon>.glb | grep -i content-length

   Si solo cambió código, mira que la acción «Web de pruebas» del commit haya acabado bien.

## Comprobar en vivo

En el navegador integrado, abre `https://catravcul.github.io/CodeShip/?prueba=1&v=<commit>` (el `v` evita la versión
guardada) y ejecuta esto en la página:

    await fetch("/CodeShip/modelos/dragon-sabana.glb", { cache: "reload" });
    [...document.querySelectorAll("button")]
      .find((b) => (b.getAttribute("aria-label") || b.textContent).includes("Entrar: La sabana recreada")).click();
    while (!window.codeshipPropia?.prueba?.dragon) await new Promise((r) => setTimeout(r, 500));
    await codeshipPropia.prueba.dragon.listo;
    codeshipPropia.prueba.fijarHora(16.5);
    const raiz = "https://raw.githubusercontent.com/Catravcul/CodeShip/integracion/";
    (0, eval)(await (await fetch(raiz + "tools/blender/comprobar/en-vivo.js")).text());
    await banco.listo;

La pantalla de carga tarda unos segundos en quitarse: espera antes de la captura. Después:

- `banco.vista({ vuelta: Math.PI, escala: 2 })` para verlo de cara; `vuelta: 0`, desde atrás.
- Los [tres momentos del vuelo](3-huesos-y-vuelo.md#qué-mirar).
- Que tenga todos sus huesos (`codeshipPropia.prueba.dragon.huesos.size`) y que la consola no dé errores.
- `banco.soltar()` al acabar.

## Cómo es el PC de Berón

- Blender: `C:\Program Files\Blender Foundation\Blender 5.1\blender.exe`, por línea de comandos. No hace falta tener la
  aplicación abierta. Su Python (`5.1\python\bin\python.exe`) sirve para cualquier script: el sistema no tiene otro.
- No hay `node_modules`, así que `tsc` no se puede correr: repasa el TypeScript con cuidado antes de subir y mira que la
  acción «Web de pruebas» acabe bien. Hay un Node dentro de Unity (busca `node.exe` en
  `C:\Program Files\Unity\Hub\Editor`, carpeta `Emscripten`) que sirve para `node --check` y `npm run check:docs`.
- Git necesita `git -c core.protectNTFS=false …`: hay una captura con un nombre que Windows no admite.
- En los scripts usa rutas `C:/…`; las `/c/…` de Git Bash solo valen como argumentos.
- Los cambios largos, en un archivo de script y no en una orden kilométrica de terminal, que falla.
- Dos núcleos y 16 GB: un solo Blender a la vez.

## Contárselo a Berón

En español y corto: qué cambió, el enlace y dos o tres imágenes (una del juego, no solo de Blender). Di lo que aún se ve
mal antes de que lo encuentre él.
