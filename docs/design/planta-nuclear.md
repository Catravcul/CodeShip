# La planta nuclear del santuario 2 (D125, T97; 2026-12-13)

Berón (2026-12-12): «la planta nuclear debe crearse lo más real posible, a escala». Es la **segunda compuerta** de la nave
(la primera, la de arriba, lleva al fondo de la fosa; ver [santuario2.md](santuario2.md) «Las compuertas»). Sin túnel:
al cruzarla, la escena cambia a la planta. Base: Cold Sanctuary `docs/areas/sitio-nuclear.md` §4 y §25 y
`atomic-plant.md` (la Central y la Planta Atómica).

Código: datos `src/modules/aerial-sanctuary/data/planta-nuclear.ts` (salas, puertas, equipos, retos, fuentes), cuentas
`domain/planta-nuclear.ts` (Foucault, Cherenkov, barras del TRIGA, energía del 2, turnos), escena `src/planta-nuclear.ts`
y modelos `src/adapters/three/planta-nuclear-modelos.ts`; la compuerta en la nave, `src/adapters/three/s2-compuerta-planta.ts`.
Pruebas: `domain/planta-nuclear.test.ts`, `data/planta-nuclear.test.ts`.

## Dónde está

- La compuerta, en la pared este de la esfera a media altura (`COMPUERTA_PLANTA`: polar 90°, azimut 0°): lejos de los
  pisos y del fondo, con **≥ 60 m de roca** entre la planta y todo lo demás, como el SFR de Forsmark (CS §4). El sitio
  exacto, **nuestro**.
- En la nave: la compuerta de acero con su aro amarillo, su volante rojo, el trébol magenta y su rótulo «☢ Planta
  nuclear»; en el **Mapa**, «Compuerta de la planta nuclear» y una entrada por sala (`planta-nuclear:<sala>`; desde T108, cada una en su sitio tras la roca y con «Ir» que cruza la compuerta y anda hasta la sala); su tarjeta
  tiene «Cruzar la compuerta: la planta nuclear». Al volver se aparece junto a ella.

## Lo que hay (a escala)

Plano (m; x al este, z al norte): la esclusa (12 × 8 m) → el **acceso** (24 × 20 m) → una **galería** de 8 m entre dos
filas de cavernas de **46 × 30 m** (CS §25), con 12 m de pared y 5 m de bóveda de hormigón proyectado y bulones
(revestimiento como la caverna olímpica de Gjøvik). Columnas de roca de 4 × 4 m (CS §25) y la viga de transferencia
sobre la piscina.

| Sala | Qué tiene | Etiqueta |
| --- | --- | --- |
| Acceso | Taquilla de dosímetros, barrera de zona controlada con torno, **dos pórticos de contaminación**, ducha | real (OIEA GSG-7; Mirion Argos ~1 × 1,3 × 2,3 m) |
| Central (norte-oeste) | **Sala de control** con paneles y mímicos; **pozo del eVinci** (22 m, el reactor al fondo); conversión de potencia (Brayton de aire); calefacción | eVinci: en desarrollo (Westinghouse, 5 MWe/15 MWt, 8 años sin recargar) |
| Servicios (norte-este) | Subestación, **dos diésel de emergencia**, **almacén seco** de combustible gastado (contenedores tipo HI-STORM), **ventilación con filtros HEPA**, toma pasiva, panel de la roca | real (NRC dry cask; ASME AG-1/N510, RG 1.52); diésel y transformador, tamaños nuestros |
| Planta Atómica (sur-oeste) | **TRIGA de 1 MW** en su piscina de **7,3 m** (Penn State), núcleo de 91 elementos en rejilla hexagonal y reflector, **brillo Cherenkov** según la potencia, puente sobre la piscina con los 4 mecanismos de barras, **consola**, conejo neumático, purificación, primario, mesa de Geiger | real (GA TRIGA; NRC NUREG-1537; UT-Austin NETL). Planta de la piscina 8,6 × 4,3 m, nuestra (del volumen) |
| Ciclotrón y física (sur-este) | **Ciclotrón autoblindado tipo PETtrace** (16,5 MeV) y su **celda caliente de FDG**; **péndulo de Foucault** de 67 m y 28 kg que baja por un pozo en la roca, con sus bolos | real (PETtrace; Foucault, Panteón 1851) |

El péndulo gira a la latitud real de la Factorian Deep (60,47° S): **~13,1°/h, al revés que el reloj**, periodo de 16,4 s;
su plano sigue la hora del juego. El Cherenkov aparece a partir de 0,264 MeV para electrones en agua (n = 1,33).

Rendimiento: las paredes, bóvedas y columnas son una sola malla; bulones, lámparas, dosímetros, aletas, elementos de
combustible, barandillas y bolos van **instanciados**; los detalles finos, con **LOD** (se quitan de lejos).

## Retos (botón naranja, como `RETOS_S2`)

| Reto | Dónde | Pasos | Animación |
| --- | --- | --- | --- |
| **Arranque del TRIGA** (palabra «Arranque») | Consola del TRIGA | 10: dosímetro y registro, piscina, fuente de neutrones, SCRAM, megafonía, transitoria, shim 1, shim 2, regulación hasta crítico, 1 MW en automático | Las barras suben en su orden (`posicionesArranque`); al paso 9 crítico y luego a 1 MW: el Cherenkov se enciende; cámara sobre la piscina. Si falla: SCRAM |
| **Pórtico de contaminación** («Contaminación») | Pórtico 1 del acceso | 7 (fondo, fuente de comprobación, alarma, retirar la fuente, medida de frente y de espaldas, registro) | Luces del pórtico, la fuente, la postura de la persona |
| **Cambio del filtro de ventilación** («Filtro») | Ventilación HEPA | 8 (presión diferencial, tren de reserva, guantes y dosímetro, bolsa, filtro nuevo, prueba de fugas ≥ 99,95 %, registro) | Cambia el tren, se abre la puerta, sale el filtro en su bolsa, la presión diferencial baja |
| **Ciclotrón: F-18 y FDG** («Ciclotrón») | Consola del ciclotrón | 7 (blanco de O-18, haz, transferencia, síntesis ~25 min, control de calidad) | Haz, línea de transferencia, celda caliente, vial |

Las cuentas de las barras (dominio): transitoria 0,017, shim 0,020 × 2, regulación 0,008 Δk/k; exceso 0,022; β 0,0073;
subcrítico con fuente, potencia = q/−ρ (Cold Sanctuary, `atomic-plant.md` §5).

## Personal y energía

- **Irosene** (5 h, Planta Atómica) y **Lizmibet** (4 h, Central), las que viven en el 2 según la jornada de Cold
  Sanctuary (casa de inicio s2n1). Se las ve en su puesto según la hora (`enLaPlanta`): 9 h consola del TRIGA / sala de
  control, 10 h conejo, 12 h purificación / toma pasiva, 13 h consola del ciclotrón / panel de la roca, 15 h péndulo.
- **Traje** (Berón 2026-12-22): en la planta visten el uniforme nuclear de la lámina PER-001.10 (traje beige con
  bandas violetas, casco con pantalla y respirador; `NUCLEAR` en `sanctuary-one/domain/ropa.ts`). Quien tiene modelo
  realista (Irosene) lleva el modelado; quien aún tiene el modelo antiguo (Lizmibet), la figura con sus colores.
- **Energía del 2** (consola de la planta del 2, `energiaS2`): da el eVinci (5 000 kW); usa la electrólisis, la ósmosis,
  los racks de LED y las salas de la planta (124 kW, CS §25: 2 × 46 × 30 m × 45 W/m²).

## El mando y la vista (T119, D157, D158; 2026-12-14)

Entre por el Mapa o por la compuerta, la planta tiene el mando entero del anfitrión de compuertas (`host.mando`): los
hechizos, Misiones (+) y el Mapa (−) de la nave (dentro, el Mapa lleva a sus salas: `ir`), la Guía y el Plano de la
planta en dos botones del HUD, Ajustes, Vista con el cambio 1.ª/3.ª persona de la nave (primera por defecto: sus ojos a 1,55 m y su
cuerpo oculto) y las marchas L/R (andar, correr × x1…x9, las mismas de la nave). En la nave, el cartel de la compuerta
crece con ella (×`ESCALA_NAVE.factor`: la compuerta de 21 m de radio y el cartel de ~8 m de alto, nuestro) para leerse
desde lejos.

## Decisiones nuestras (dudas resueltas sin Berón)

- El sitio de la compuerta (polar 90°, azimut 0°) y la planta de la piscina (del volumen de Penn State).
- El tamaño del eVinci en su pozo, el de los diésel y el del transformador.
- El TRIGA empieza parado y queda a 1 MW tras el reto de arranque (hasta salir de la escena).
- Irosene y Lizmibet también tienen puesto en el Cuartel del 2 (T95): **pendiente de que Berón diga** qué manda.

## Lo que queda

- Derribar los bolos del péndulo con la hora; el pulso del TRIGA (2,2 % Δk/k) como reto avanzado.
- Más retos de máquina: el diésel de emergencia, la carga de un contenedor seco, el conejo neumático.
- Gente de los otros turnos (CS) y el centro de emergencias.

![El puente sobre la piscina del TRIGA, con el brillo Cherenkov abajo](../screenshots/t97-planta-triga-puente.jpg)
![Reto del arranque: la piscina vista desde arriba con la hoja del reto](../screenshots/t97-planta-reto-arranque.jpg)

## Volar dentro (H5, 2026-12-15)

A sube y X baja con el control de la gravedad, hasta 2 m bajo la bóveda; pasa por encima de las máquinas y se posa en ellas.
Para que se vea amplio, las salas son 1,5 veces más altas que en §25: cavernas 18 m + 7 m de bóveda, galería y acceso 9 + 3 m (nuestro).
