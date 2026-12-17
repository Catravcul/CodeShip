# La Casa Santuario (santuario 8, Tierra)

Berón, 2026-12-17: «el edificio de sanctuary8 será un edificio auto sustentable como si fuera un sanctuary: debe tener
las habitaciones de campos para cosechar, la de hospital, la residencia y de acogida de animales con perros y otra con
gatos… para la residencia se crearía un pasillo con habitación por residente… también se debe crear el exterior…
también agrégale la habitación de yoga y de gym». Es la base del upgrade a compartimentos por plantas y de las
construcciones del macrocosmos (guerreros, avances, recursos).

- Lámina de diseño (antes del 3D): https://claude.ai/artifact/KR32oqbB539J4kNN713C4Z.
- Referencias de Berón: 22 fotos (torre de cristal con terrazas ajardinadas; AeroFarms; huerto en tierra; habitación de
  hospital luminosa; parque de perros con piscina hueso y terraza de agility; salas de gatos con repisas y casitas;
  gimnasio oscuro y gimnasio con patio de árbol; yoga de madera con ventanal, velas y madera tallada; gimnasios con
  ventanales sobre la ciudad; suite clásica con lámpara de araña, molduras y cortinas pesadas).

## Dónde está

- Escenario `casa` (nivel 8, `levels/data/escenarios.ts`, carga `edificio-casa`), en la misma ciudad que el ring
  (provisional, Manaos). Portada `S8_CASA`. Protección «no-hace-falta»: muros, barandillas y la valla de la parcela.
- Datos y dominio (con pruebas): `src/modules/casa-santuario/` (`data/casa.ts`: plantas, residentes, fuentes; `domain/casa.ts`:
  la placa, el pasillo, las 15 suites, el ascensor).
- Dibujo: `src/adapters/three/casa-santuario-arte.ts` (una función por planta) y `casa-kit.ts` (cajas, muros con
  huecos, cristal, follaje instanciado; cada pieza sólida deja su huella: lo que se ve es lo que se pisa).
- Escena: `src/casa-santuario.ts` (EscenaPropia, abierta por `escena-suelta.ts`).

## Las plantas (cada una, un compartimento a su altura real: 4,2 m de planta a planta)

| Planta | Qué hay | Fuente | Macrocosmos (propuesta) |
| --- | --- | --- | --- |
| Exterior | Torre de cristal de 38 × 20 m, terrazas voladas de 3 m con jardineras y árboles, núcleo de piedra, plaza con árboles y valla | Bosco Verticale | — |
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

## Moverse

- Dos ascensores en la cara este del núcleo (▲ sube, ▼ baja: despacho por destino): botón naranja, puertas, el viaje a
  2,5 m/s con la planta en la línea de lugar, y se llega delante del mismo ascensor. La escalera está dibujada (cerrada).
- La puerta de la calle une la plaza y el vestíbulo. El Mapa lista cada sala por planta («Ir»).

## Pendiente

- Suites iguales o decoradas según su residente (pregunta abierta a Berón).
- Perros y gatos con morfología y conductas completas (hoy son los modelos de mascota de la nave, escalados); que no
  crucen los muebles.
- El viaje del ascensor con la cabina visible por dentro; misiones de cada planta; el macrocosmos (su hilo).
