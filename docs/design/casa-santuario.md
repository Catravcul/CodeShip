# La Casa Santuario (santuario 8, Tierra)

Berón, 2026-12-17: «el edificio de sanctuary8 será un edificio auto sustentable como si fuera un sanctuary: debe tener
las habitaciones de campos para cosechar, la de hospital, la residencia y de acogida de animales con perros y otra con
gatos… para la residencia se crearía un pasillo con habitación por residente… también se debe crear el exterior…
también agrégale la habitación de yoga y de gym». Es la base del upgrade a compartimentos por plantas y de las
construcciones del macrocosmos (guerreros, avances, recursos).

Berón, 2026-12-18: «el edificio es el mismo que el ring, lo que decía es que se ampliase, fusiónalos… el ring irá bajo
suelo y el restaurante tendrá grandes ventanas como el resto de habitaciones»; «las suites son iguales de momento, se
entra por una puerta así se puede poner más detalles dentro». Hecho: un solo escenario (`ring`), el ring en el sótano y
el restaurante en la planta 1; cada suite se abre por su puerta a su propio compartimento.

- Lámina de diseño (antes del 3D): https://claude.ai/artifact/KR32oqbB539J4kNN713C4Z.
- Referencias de Berón: 22 fotos (torre de cristal con terrazas ajardinadas; AeroFarms; huerto en tierra; habitación de
  hospital luminosa; parque de perros con piscina hueso y terraza de agility; salas de gatos con repisas y casitas;
  gimnasio oscuro y gimnasio con patio de árbol; yoga de madera con ventanal, velas y madera tallada; gimnasios con
  ventanales sobre la ciudad; suite clásica con lámpara de araña, molduras y cortinas pesadas).

## Dónde está

- Escenario `ring` (nivel 8, `levels/data/escenarios.ts`, carga `edificio-ring`), nombre «La Casa Santuario»
  (provisional, Manaos). Portada `S8_CASA`. Protección `RING` «no-hace-falta»: muros, barandillas y la valla.
- El sótano es el edificio del ring (`src/edificio-combate.ts`, opción `casa`): dibuja solo la arena en la escena de la
  casa, con el mismo paseo; su puerta del este es el ascensor al vestíbulo. Con la historia, ella despierta en la jaula.
- Datos y dominio (con pruebas): `src/modules/casa-santuario/` (`data/casa.ts`: plantas, residentes, fuentes; `domain/casa.ts`:
  la placa, el pasillo, las 15 suites, el ascensor).
- Dibujo: `src/adapters/three/casa-santuario-arte.ts` (una función por planta) y `casa-kit.ts` (cajas, muros con
  huecos, cristal, follaje instanciado; cada pieza sólida deja su huella: lo que se ve es lo que se pisa).
- Escena: `src/casa-santuario.ts` (EscenaPropia, abierta por `escena-suelta.ts`).

## Las plantas (cada una, un compartimento a su altura real: 4,2 m de planta a planta; el sótano 17 m, el restaurante 5 m)

Numeración desde 2026-12-18: Sótano (ring), P0 calle, P1 restaurante, P2 granja, P3 huerto, P4 gatos, P5 hospital,
P6–P7 residencia, P8 gimnasio, P9 yoga, cubierta (la tabla de abajo conserva el orden; súmale 1 desde la granja).
- Sótano: el octágono de MMA con gradas, público y jueces (ring-combate.md).
- P1 restaurante: el del ring (barra con la cocina en el centro, mesas redondas, sillones de terciopelo), sin muros
  propios: las fachadas de cristal de la torre son sus grandes ventanales; cocineros y comensales.
- Suites: desde el pasillo solo se ven sus puertas de nogal (molduras, latón, nombre); el botón naranja «Puerta: suite N»
  entra en el compartimento `suite` (todas iguales: araña, artesonado, cortinas, cama capitoné, baño), con su ventanal.

| Planta | Qué hay | Fuente | Macrocosmos (propuesta) |
| --- | --- | --- | --- |
| Exterior | Torre de cristal de 38 × 20 m, terrazas voladas de 3 m con jardineras y árboles, núcleo de piedra, plaza con árboles y valla | Bosco Verticale | — |
| Granja ecológica (exterior, al oeste) | La lámina de Berón del 2026-12-18 (`docs/design/referencias/granja-ecologica.jpg`): 20 × 20 m, 12 m al cristal; casa redonda de tejado de hojas en espiral, granero invernadero (la sección), pabellón, molino, noria, estanque, trigo, huerta con goteo, compost y paneles. Modelo de Blender por código: `tools/blender/granja_ecologica.py` → `public/modelos/granja-ecologica.glb`; datos y sólidos: `modules/casa-santuario/domain/granja-ecologica.ts` | Lámina de Berón | — |
| P0 | Vestíbulo (recepción de nogal y travertino) y acogida de perros: césped, piscina en forma de hueso (se nada), 7 suites con frente de vidrio y su nombre, huellas moradas y retratos, caseta, valla blanca | Battersea | Cuartel nivel 1 |
| P1 | Granja vertical: 6 bastidores de 8 bandejas bajo LED morado y blanco, plataforma elevadora, tanques | AeroFarms | Alimento |
| P2 | Invernadero NFT (canales con lechugas) y huerto en tierra con 8 bancales y carteles, abierto a la terraza | NFT (FAO) | Alimento |
| P3 | Gatos: césped, pared cálida con repisas, puentes y casitas, árboles rascadores, hamacas, taburetes, areneros | ISFM | Cuartel nivel 1 |
| P4 | Hospital: control de enfermería, farmacia, veterinaria y 4 habitaciones con ventanal, cama eléctrica, cabecero con monitor y gases, sillón, sofá cama, baño | FGI 2022 | Curación |
| P5–P6 | Residencia clásica: pasillo con alfombra y apliques de latón; 15 suites de 75 m² (araña de cristal, artesonado, cortinas pesadas, cabecero capitoné, bañera exenta); sala común con chimenea en la 5 | Suites de lujo | Suministro |
| P7 | Gimnasio: fuerza oscura (jaulas, discos, mancuernas, tatami y saco), 7 cintas ante el ventanal, patio de cristal con su árbol, bicis de madera | — | Entrenamiento nivel 2 |
| P8 | Yoga: tarima, vigas, paneles tallados, pared de cuerdas, 20 esterillas con cojín, plantas y velas en los ventanales | Iyengar | Avance |
| Cubierta | Agility de los perros (vallas, túnel, eslalon de 12 palos, rampa, rueda) bajo toldo, paneles solares, colmenas | FCI 2018 | Energía |

Residentes de las suites: Doménica, Kushal y personajes del canon (`RESIDENTES`).

## Fotos de Berón al píxel (2026-12-18)

- Suite: la foto de la residencia (cúpula, araña, tres ventanales con cortinas, damasco, cama capitoné a la derecha,
  sofá y butaca a la izquierda, mesa redonda de cristal). Residencias de 5 m de planta a planta (techo 4,2 m).
- Fachada: la segunda foto (torre de cristal en retícula negra, losa blanca volada cada dos plantas con jardín colgante;
  las plantas impares tienen terraza, las pares van a ras). Ver `conTerraza`.
- Gimnasio: oeste, la sala de fuerza oscura de su foto; este, la sala cálida con el patio de cristal y el árbol.

## Moverse

- Dos ascensores en la cara este del núcleo (▲ sube, ▼ baja: despacho por destino): botón naranja, puertas, el viaje a
  2,5 m/s con la planta en la línea de lugar, y se llega delante del mismo ascensor. La escalera está dibujada (cerrada).
- La puerta de la calle une la plaza y el vestíbulo. El Mapa lista cada sala por planta («Ir»).

## Pendiente

- Suites decoradas según su residente (Berón: «de momento iguales»).
- Perros y gatos con morfología y conductas completas (hoy son los modelos de mascota de la nave, escalados); que no
  crucen los muebles.
- El viaje del ascensor con la cabina visible por dentro; misiones de cada planta; el macrocosmos (su hilo).
