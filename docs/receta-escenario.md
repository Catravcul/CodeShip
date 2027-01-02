# Receta: recrear un escenario realista (como el polo)

Berón 2026-12-17: «crea un plan para poder recrear escenarios como hemos hecho con el polo». Lo que se hizo con el polo
(PR #259–#266, [design/polo.md](design/polo.md)), ordenado para repetirlo. Cada fase es una ronda: un PR a `integracion`
que se fusiona y publica solo, y Berón la revisa en vivo antes de la siguiente.

## Fase 0. Entrada (Berón)

- Fotos del sitio (6–10: paisaje, suelo de cerca, fauna, lo que más le guste) y una frase: qué santuario y qué bioma.
- Si hay sitio real decidido, el nombre; si no, lo elegimos nosotros (paso 1).

## La ley de los santuarios (desde el principio, Berón 2026-12-26)

Cada escenario necesita: un **guardián al nivel del dragón** (o el kraken, el Ichthyotitan, el Quetzalcoatlus), la
**catástrofe natural** de sus límites (su barrera, paso 6), sus **seis insignias** (animales de su hábitat, de los
más dañados por los humanos: `src/modules/insignias/data/insignias.ts`, y sus puestos en `application/cortejos.ts`), su **jefe final** y **un maestro por cada especie** de su fauna (animales de esa fauna con inteligencia humana y
poderes de hechicero, que toman forma humana). Además, sin excepción ([reglas.md](design/reglas.md) §6.3, §6.6 y §6.7):

- **Toda su flora y su fauna, al doble de su tamaño real** (en las guerras no: allí llevan su propia medida).
- **Todos los humanos que tenemos** (`HUMANOS`, 33): sus corros y dónde se pisa en `modules/<escenario>/application/gente.ts`
  (como los del oasis o la selva), dibujados con `src/gente-escena.ts`, en el Mapa y a la vista al llegar; su fila en
  `HUMANOS_EN` (`modules/personajes/data/humanos.ts`) y en `src/gente-santuarios.test.ts`. Con ellos, al menos 34 × 5 animales (§6.2).
- **Toda su fauna se puede retar**: `retar` en su escena (`EscenaPropia` no compila sin él; su clase de fauna implementa
  `FaunaRetable`, `src/duelos-fauna.ts`) y su fila en `RETAR_EN` (`modules/duelo-amistoso/data/retar.ts`).

Al crear el escenario, dalo de alta en
`src/modules/levels/data/ley-santuarios.ts` con lo que aún le falta en `faltaConocida`, y mira qué falta con
`npx tsx tools/canon/ley-santuarios.ts`. Detalle: [canon/decisiones.md](canon/decisiones.md).

## Fase 1. El sitio y el suelo (ronda 1, PR #259)

1. **Elegir un lugar real que reúna todas las fotos** (polo: estrecho de Hinlopen, Svalbard). Buscar fuentes (cifras,
   alturas, especies) → `modules/<escenario>/data/<sitio>.ts` con `FUENTES_…` y etiqueta real / ficción / nuestro.
   Apuntar qué juntamos nosotros (en el polo, 1,4 × 1,4 km de piezas que de verdad están a decenas de km).
2. **El suelo como dominio puro** (`domain/<suelo>.ts`, con pruebas): una función `lugar(x, z)` que dice qué hay en cada
   punto (en el polo: mar, témpano, banquisa, iceberg, acantilado, pedrera, glaciar, playa) y su altura. Todo lo demás
   (dibujo, colisión, mapa, hogares) la consulta: lo que se ve es lo que se pisa.
3. **Las piezas de las fotos, una a una**, al detalle (`adapters/three/<escenario>-arte.ts`): primero lo grande
   (se dibuja una vez), luego lo menudo por secciones.
4. **Secciones** (compartimentos comunes, `modules/compartimentos`): 4–6 zonas; lo menudo y los animales se cargan al
   cruzar ([design/compartimentos.md](design/compartimentos.md)).
5. **Cielo real**: Sol a la latitud del sitio, estaciones y hora en el Mapa (`polo/domain/sol.ts`).
6. **Barrera esférica** (`protecciones.ts`, guarda `barreras-escenarios.test.ts`): una propia del sitio (polo: whiteout;
   selva: el bosque que da vueltas).
7. **Registro**: `levels/data/escenarios.ts`, su carga en `escena-suelta.ts`, foto de carga (`ui/loading-pictures.ts`),
   entrada en el mapa del mundo; hechizos en escena (`hechizos-escenas.test.ts`).
8. **Moverse**: andar, nadar, caer al agua **y volver a salir** (Berón cayó al mar del polo y no pudo subir: probarlo).

## Fase 2. Fauna y flora con sus hogares (rondas 2–3, PR #260/#261)

Por **cada especie**: buscar fotos y dónde vive o cría (cueva, cornisa alta, conducto, respiradero, playa…), y **construir
esa estructura al detalle** antes de poner al animal. Luego:

- **Una familia por especie** con su hogar realista (`domain/hogares.ts`): miembros con escala por edad, `LUGARES_DE`
  (en qué `lugar` puede estar), fuente. Prueba: cada especie tiene hogar, dentro de la barrera y en su lugar.
- Flora que proceda, en su sitio (musgo, líquenes, algas…), y toda la fauna, a escala ×2 fuera (regla de los santuarios, §6.3).
- Tratos con la persona (`data/tratos-<escenario>.ts`, reusando los comunes, sin copias) y `alcanzaEnAltura`.
- Guarda `fauna-escenarios.test.ts` (forma + comportamiento + trato de cada animal).
- Mapa: categoría «Fauna» con «Ir» al hogar de cada especie.

## Fase 3. Vida real de las familias (rondas 4–6, PR #262–#264)

- **El padre fuera**: cerca o nómada, con su ruta y su grupo si lo hay (`Fuera` en hogares.ts).
- **Manadas** donde la especie las forme (cuántas familias y por qué); el área crece para abastecerlas.
- **Capacidad** (m² por miembro) y **radio de seguridad** que la especie busca (lejos de depredadores, sin agua, altura
  mínima…), cada uno con su prueba.
- **Ventana «Fauna»** (botón 🐾, `ui/fauna-window.ts`): el escenario envuelto en un globo, un punto por animal y por
  hogar, filtros por especie, globo con Ir / Seguir / Info. Se reutiliza tal cual: el escenario solo aporta su
  `vistaFauna()` (hogares, animales, `fondo(x, z)` y radio).

## Cada ronda (cómo se trabaja)

1. Rama desde `integracion`; pruebas primero en `domain/`.
2. Comprobar en vivo con Playwright (vista del sitio, el hogar de cada animal, el mapa, la fauna filtrada).
3. `tsc`, `lint:arch`, `check:docs`, pruebas de lo tocado y las guardas comunes (`barreras-`, `fauna-`, `hechizos-`,
   `camera-stick.test.ts` si hay una ventana nueva que gira con el dedo).
4. `docs/design/<escenario>.md` con una sección por ronda y la cita de Berón; línea en CHANGELOG; pendientes en
   `docs/pendientes.md`.
5. `/code-review`, PR, fusionar y publicar sin preguntar.

## Lo que costó en el polo (evitarlo desde el principio)

- Formas cuadradas vistas desde el cielo y tamaños pequeños: mirar desde arriba en la primera ronda.
- Puntos de vista demasiado cerca de un animal que ataca: colocarlos con el radio de seguridad de su especie.
- Varias familias o animales en el mismo sitio: el mapa los separa (corro), pero el hogar debe tener sitio para todos.
- Una escena nueva en tercera persona coloca su cámara con `Walker.libre` (el dedo la gira: reglas §5.7) y se apunta en la guarda UI-07 (`camera-stick.test.ts`); una ventana con mapa 3D que gira con el dedo, también.
