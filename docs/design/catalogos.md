# Catálogos de cada santuario

Berón (2026-12-15, D176): «los catálogos se respetan». Lo que hay en cada santuario y en cada área suya —especies,
personajes, sitios y objetos—, cada uno con su etiqueta (real, en desarrollo, licencia, ficción), su fuente y su enlace.
**Generado** de `src/modules/catalogos/data/catalogos.ts`; no se edita a mano: se regenera con
`CATALOGOS_ESCRIBIR=1 npx vitest run src/modules/catalogos`.

La prueba común (`src/modules/catalogos/data/catalogos.test.ts`, reglas.md §1.9) compara cada catálogo con lo que su
escena registra, sacado de sus datos (`en-escena.ts`: los mismos registros que lee la escena) y falla si algo sale sin
entrada, si una entrada ya no sale o si le falta fuente, enlace o etiqueta. La fuente y el enlace de una especie salen de
sus propios datos (`fichas.ts`), así que una especie nueva solo necesita su id en el catálogo de su área. Fuera de
estos catálogos: los objetos del 1 (el catálogo de modelos, `MODELS`, con su fuente y etiqueta en cada modelo:
[santuario1.md](santuario1.md) §Catálogo) y el catálogo de adopción del 6 ([catalogo-especies.md](catalogo-especies.md)),
que aquí se cruza por sus especies.

## Santuario 1 (terrestre) (`s1`, 96)

### Especies (34)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Oso polar (Ursus maritimus) | real | Polar Bears International, «Polar bear facts»: machos de 2,4–3 m de largo, https://polarbearsinternational.org/polar-bears-changing-arctic/polar-bear-facts/ | <https://polarbearsinternational.org/polar-bears-changing-arctic/polar-bear-facts/> |
| Lobo ártico (Canis lupus arctos) | real | Wikipedia, https://en.wikipedia.org/wiki/Wolf: cabeza y cuerpo de 105–160 cm; Wikipedia, https://en.wikipedia.org/wiki/Arctic_wolf: algo menor que el lobo del noroeste | <https://en.wikipedia.org/wiki/Wolf> |
| Zorro ártico (Vulpes lagopus) | real | Wikipedia, https://en.wikipedia.org/wiki/Arctic_fox: «The average head-to-rear length of males is 55 cm, ranging from 46–68 cm» | <https://en.wikipedia.org/wiki/Arctic_fox> |
| Liebre ártica (Lepus arcticus) | real | Wikipedia, https://en.wikipedia.org/wiki/Arctic_hare: 43–70 cm; ADW (Animal Diversity Web), https://animaldiversity.org/accounts/Lepus_arcticus/: 480–600 mm | <https://en.wikipedia.org/wiki/Arctic_hare> |
| Reno (Rangifer tarandus) | real | Wikipedia, https://en.wikipedia.org/wiki/Reindeer: los machos, 180–214 cm de largo y 159–182 kg | <https://en.wikipedia.org/wiki/Reindeer> |
| Buey almizclero (Ovibos moschatus) | real | Wikipedia, https://en.wikipedia.org/wiki/Muskox: las hembras, 135–200 cm; los machos, 200–250 cm | <https://en.wikipedia.org/wiki/Muskox> |
| Foca anillada (Pusa hispida) | real | NOAA Fisheries, https://www.fisheries.noaa.gov/species/ringed-seal: miden hasta 1,5 m y pesan 50–70 kg; Wikipedia, https://en.wikipedia.org/wiki/Ringed_seal | <https://www.fisheries.noaa.gov/species/ringed-seal> |
| Morsa (Odobenus rosmarus) | real | Wikipedia, https://en.wikipedia.org/wiki/Walrus: «Length typically ranges from 2.2 to 3.5 m»; la mayoría pesa 800–1 700 kg | <https://en.wikipedia.org/wiki/Walrus> |
| Orca (Orcinus orca) | real | Wikipedia, https://en.wikipedia.org/wiki/Orca: los machos, de 6 a 8 m; NOAA Fisheries, https://www.fisheries.noaa.gov/species/killer-whale | <https://en.wikipedia.org/wiki/Orca> |
| Beluga (Delphinapterus leucas) | real | NOAA Fisheries, https://www.fisheries.noaa.gov/species/beluga-whale: los machos, hasta 4,5–5,5 m; las hembras, algo menos; Wikipedia, https://en.wikipedia.org/wiki/Beluga_whale | <https://www.fisheries.noaa.gov/species/beluga-whale> |
| Ballena jorobada (Megaptera novaeangliae) | real | Wikipedia, https://en.wikipedia.org/wiki/Humpback_whale: el adulto mide en general 14–15 m; NOAA Fisheries, https://www.fisheries.noaa.gov/species/humpback-whale | <https://en.wikipedia.org/wiki/Humpback_whale> |
| Arao de Brünnich (Uria lomvia) | real | Wikipedia, https://en.wikipedia.org/wiki/Thick-billed_murre: 40–48 cm, envergadura de 64–75 cm y ~1 kg | <https://en.wikipedia.org/wiki/Thick-billed_murre> |
| Gaviota marfil (Pagophila eburnea) | real | Wikipedia, https://en.wikipedia.org/wiki/Ivory_gull: 40–43 cm, envergadura de 108–120 cm y 450–700 g | <https://en.wikipedia.org/wiki/Ivory_gull> |
| Pingüino de Adelia (Pygoscelis adeliae) | real | Wikipedia, https://en.wikipedia.org/wiki/Adélie_penguin: «measuring 70–73 cm in length», 3,8–8,2 kg | <https://en.wikipedia.org/wiki/Adélie_penguin> |
| Malamute de Alaska (Canis lupus familiaris) | real | nuestro, de AKC, Alaskan Malamute breed standard, https://www.akc.org/dog-breeds/alaskan-malamute/: alzada de 58–64 cm y el cuerpo algo más largo que alto | <https://www.akc.org/dog-breeds/alaskan-malamute/> |
| Mosca de la fruta (Drosophila melanogaster) | real | Wikipedia, https://en.wikipedia.org/wiki/Drosophila_melanogaster: las hembras miden unos 2,5 mm | <https://en.wikipedia.org/wiki/Drosophila_melanogaster> |
| Mosca común (Musca domestica) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Mariquita de siete puntos (Coccinella septempunctata) | real | Wikipedia, https://en.wikipedia.org/wiki/Coccinella_septempunctata: 7–8 mm | <https://en.wikipedia.org/wiki/Coccinella_septempunctata> |
| Abeja melífera asiática (Apis cerana) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Cerdo (Sus scrofa domesticus) | real | Wikipedia, https://en.wikipedia.org/wiki/Domestic_pig: «adult pigs… body length of 0.9–1.8 m»; pesan 50–350 kg | <https://en.wikipedia.org/wiki/Domestic_pig> |
| Gallina (Gallus gallus domesticus) | real | https://en.wikipedia.org/wiki/Chicken | <https://en.wikipedia.org/wiki/Chicken> |
| Anaconda verde (la colosal del santuario 1) (Eunectes murinus) | real | Wikipedia, Green anaconda, https://en.wikipedia.org/wiki/Green_anaconda: hembras ~4,6 m de media; la más larga verificada, 5,21 m | <https://en.wikipedia.org/wiki/Green_anaconda> |
| Vaca (Bos taurus) | real | Wikipedia, https://en.wikipedia.org/wiki/Cattle: una vaca adulta mide 1,8–2,5 m de cabeza y cuerpo y pesa 500–800 kg (Holstein) | <https://en.wikipedia.org/wiki/Cattle> |
| Oveja (Ovis aries) | real | Wikipedia, https://en.wikipedia.org/wiki/Sheep: 1,2–1,8 m de cabeza y cuerpo; 45–100 kg | <https://en.wikipedia.org/wiki/Sheep> |
| Cabra (Capra hircus) | real | Wikipedia, https://en.wikipedia.org/wiki/Goat: 1–1,5 m; 25–80 kg | <https://en.wikipedia.org/wiki/Goat> |
| Pato (Anas platyrhynchos domesticus) | real | Wikipedia, https://en.wikipedia.org/wiki/Domestic_duck: el pato de Pekín, la raza de carne más criada, mide unos 60 cm; Wikipedia, https://en.wikipedia.org/wiki/American_Pekin | <https://en.wikipedia.org/wiki/Domestic_duck> |
| Pavo (Meleagris gallopavo) | real | Wikipedia, https://en.wikipedia.org/wiki/Domestic_turkey: unos 100 cm; el blanco de engorde, hasta 30 kg | <https://en.wikipedia.org/wiki/Domestic_turkey> |
| Conejo (Oryctolagus cuniculus) | real | Wikipedia, https://en.wikipedia.org/wiki/European_rabbit: 34–50 cm; 1,2–2,5 kg | <https://en.wikipedia.org/wiki/European_rabbit> |
| Visón (Neogale vison) | real | Wikipedia, https://en.wikipedia.org/wiki/American_mink: 34–45 cm de cabeza y cuerpo, cola de 15–23 cm; 0,5–1,5 kg | <https://en.wikipedia.org/wiki/American_mink> |
| Ratón (Mus musculus) | real | https://en.wikipedia.org/wiki/House_mouse | <https://en.wikipedia.org/wiki/House_mouse> |
| Rata (Rattus norvegicus) | real | Wikipedia, https://en.wikipedia.org/wiki/Brown_rat: 20–28 cm de cabeza y cuerpo, cola algo más corta; 250–500 g | <https://en.wikipedia.org/wiki/Brown_rat> |
| Cobaya (Cavia porcellus) | real | Wikipedia, https://en.wikipedia.org/wiki/Guinea_pig: 20–25 cm; 0,7–1,2 kg | <https://en.wikipedia.org/wiki/Guinea_pig> |
| Beagle (Canis lupus familiaris) | real | Wikipedia, https://en.wikipedia.org/wiki/Beagle: 33–41 cm a la cruz; 9–11 kg | <https://en.wikipedia.org/wiki/Beagle> |
| Macaco rhesus (Macaca mulatta) | real | Wikipedia, https://en.wikipedia.org/wiki/Rhesus_macaque: 47–53 cm de cabeza y cuerpo, cola de 20–23 cm; 5–8 kg | <https://en.wikipedia.org/wiki/Rhesus_macaque> |

### Personajes (49)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [linduarda.md](../cold-sanctuary/personajes/linduarda.md) |
| Lizmibet | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [lizmibet.md](../cold-sanctuary/personajes/lizmibet.md) |
| Goluis | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [goluis.md](../cold-sanctuary/personajes/goluis.md) |
| Panterilia | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [panterilia.md](../cold-sanctuary/personajes/panterilia.md) |
| Gohageneis | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [gohageneis.md](../cold-sanctuary/personajes/gohageneis.md) |
| Irosene | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [irosene.md](../cold-sanctuary/personajes/irosene.md) |
| JefeConstruccion | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [tote.md](../cold-sanctuary/personajes/tote.md) |
| Andrea | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [andrea.md](../cold-sanctuary/personajes/andrea.md) |
| Nesvitor | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [nesvitor.md](../cold-sanctuary/personajes/nesvitor.md) |
| Amykhuz | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [amykhuz.md](../cold-sanctuary/personajes/amykhuz.md) |
| Karen | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [karen.md](../cold-sanctuary/personajes/karen.md) |
| Alicita | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [alicita.md](../cold-sanctuary/personajes/alicita.md) |
| Ducristin | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [ducristin.md](../cold-sanctuary/personajes/ducristin.md) |
| Josedrilo | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [josedrilo.md](../cold-sanctuary/personajes/josedrilo.md) |
| Maite | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [maite.md](../cold-sanctuary/personajes/maite.md) |
| Shalva | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [shalva.md](../cold-sanctuary/personajes/shalva.md) |
| Adaguchi | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [adaguchi.md](../cold-sanctuary/personajes/adaguchi.md) |
| Gallarle | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [gallarle.md](../cold-sanctuary/personajes/gallarle.md) |
| Julian | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [julian.md](../cold-sanctuary/personajes/julian.md) |
| Fausto | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [fausto.md](../cold-sanctuary/personajes/fausto.md) |
| David | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [david.md](../cold-sanctuary/personajes/david.md) |
| Adonis | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [adonis.md](../cold-sanctuary/personajes/adonis.md) |
| Yulo | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [yulo.md](../cold-sanctuary/personajes/yulo.md) |
| Lale | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [lale.md](../cold-sanctuary/personajes/lale.md) |
| Ivelyna | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [ivelyna.md](../cold-sanctuary/personajes/ivelyna.md) |
| Luciana | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [luciana.md](../cold-sanctuary/personajes/luciana.md) |
| Malena | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [malena.md](../cold-sanctuary/personajes/malena.md) |
| Consol | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [consol.md](../cold-sanctuary/personajes/consol.md) |
| Fernando | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [fernando.md](../cold-sanctuary/personajes/fernando.md) |
| Kushal | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [kushal.md](../cold-sanctuary/personajes/kushal.md) |
| Nevaeh | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [README.md](../cold-sanctuary/personajes/README.md) |
| Sadhguru | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [sadhguru.md](../cold-sanctuary/personajes/sadhguru.md) |
| Neo | licencia | Cold Sanctuary, Assets/Scripts/Progression/WorkdayDirector.cs (Staff: el personal en su orden fijo) y docs/personajes/ | [neo.md](../cold-sanctuary/personajes/neo.md) |
| La gallina | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Gallina (Gallus gallus domesticus): https://en.wikipedia.org/wiki/Chicken) | [maestros-s1.md](../design/maestros-s1.md) |
| La vaca | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Vaca (Bos taurus): Wikipedia, https://en.wikipedia.org/wiki/Cattle: una vaca adulta mide 1,8–2,5 m de cabeza y cuerpo y pesa 500–800 kg (Holstein)) | [maestros-s1.md](../design/maestros-s1.md) |
| La oveja | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Oveja (Ovis aries): Wikipedia, https://en.wikipedia.org/wiki/Sheep: 1,2–1,8 m de cabeza y cuerpo; 45–100 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| La cabra | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Cabra (Capra hircus): Wikipedia, https://en.wikipedia.org/wiki/Goat: 1–1,5 m; 25–80 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El pato | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Pato (Anas platyrhynchos domesticus): Wikipedia, https://en.wikipedia.org/wiki/Domestic_duck: el pato de Pekín, la raza de carne más criada, mide unos 60 cm; W… | [maestros-s1.md](../design/maestros-s1.md) |
| El pavo | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Pavo (Meleagris gallopavo): Wikipedia, https://en.wikipedia.org/wiki/Domestic_turkey: unos 100 cm; el blanco de engorde, hasta 30 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El conejo | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Conejo (Oryctolagus cuniculus): Wikipedia, https://en.wikipedia.org/wiki/European_rabbit: 34–50 cm; 1,2–2,5 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El visón | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Visón (Neogale vison): Wikipedia, https://en.wikipedia.org/wiki/American_mink: 34–45 cm de cabeza y cuerpo, cola de 15–23 cm; 0,5–1,5 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El zorro ártico | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Zorro ártico (Vulpes lagopus): Wikipedia, https://en.wikipedia.org/wiki/Arctic_fox: «The average head-to-rear length of males is 55 cm, ranging from 46–68 cm») | [maestros-s1.md](../design/maestros-s1.md) |
| El ratón | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Ratón (Mus musculus): https://en.wikipedia.org/wiki/House_mouse) | [maestros-s1.md](../design/maestros-s1.md) |
| La rata | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Rata (Rattus norvegicus): Wikipedia, https://en.wikipedia.org/wiki/Brown_rat: 20–28 cm de cabeza y cuerpo, cola algo más corta; 250–500 g) | [maestros-s1.md](../design/maestros-s1.md) |
| La cobaya | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Cobaya (Cavia porcellus): Wikipedia, https://en.wikipedia.org/wiki/Guinea_pig: 20–25 cm; 0,7–1,2 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El beagle | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Beagle (Canis lupus familiaris): Wikipedia, https://en.wikipedia.org/wiki/Beagle: 33–41 cm a la cruz; 9–11 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El macaco | ficción | CastLove, docs/design/maestros-s1.md (su papel; su especie, Macaco rhesus (Macaca mulatta): Wikipedia, https://en.wikipedia.org/wiki/Rhesus_macaque: 47–53 cm de cabeza y cuerpo, cola de 20–23 cm; 5–8 kg) | [maestros-s1.md](../design/maestros-s1.md) |
| El cerdo (emblema) | ficción | CastLove, docs/design/cerdo-gigante.md (su papel; su especie, Cerdo (Sus scrofa domesticus): Wikipedia, https://en.wikipedia.org/wiki/Domestic_pig: «adult pigs… body length of 0.9–1.8 m»; pesan 50–350 kg) | [cerdo-gigante.md](../design/cerdo-gigante.md) |
| La anaconda (protectora) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Anaconda verde (la colosal del santuario 1) (Eunectes murinus): Wikipedia, Green anaconda, https://en.wikipedia.org/wiki/Green_anaconda: hembras ~4,… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |

### Sitios (13)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Edificio-árbol: Servicios | licencia | Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Towers.cs (torres-árbol: Servicios (55, 102) 40 × 38, Entrenamiento (−77, 52) 36 × 26 girada 90°, Ciencias (92, −117) 32 × 20 girada 90°, Producción (−180, −140) 26 × 20 … | [santuario1.md](../design/santuario1.md) |
| Edificio-árbol: Entrenamiento | licencia | Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Towers.cs (torres-árbol: Servicios (55, 102) 40 × 38, Entrenamiento (−77, 52) 36 × 26 girada 90°, Ciencias (92, −117) 32 × 20 girada 90°, Producción (−180, −140) 26 × 20 … | [santuario1.md](../design/santuario1.md) |
| Edificio-árbol: Ciencias | licencia | Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Towers.cs (torres-árbol: Servicios (55, 102) 40 × 38, Entrenamiento (−77, 52) 36 × 26 girada 90°, Ciencias (92, −117) 32 × 20 girada 90°, Producción (−180, −140) 26 × 20 … | [santuario1.md](../design/santuario1.md) |
| Edificio-árbol: Producción | licencia | Cold Sanctuary, Assets/Editor/SampleSceneBuilder.Towers.cs (torres-árbol: Servicios (55, 102) 40 × 38, Entrenamiento (−77, 52) 36 × 26 girada 90°, Ciencias (92, −117) 32 × 20 girada 90°, Producción (−180, −140) 26 × 20 … | [santuario1.md](../design/santuario1.md) |
| Edificio-árbol: Árbol de los Campos | licencia | Cold Sanctuary, Assets/Scripts/World/TreeSpec.cs (HelixTower: tronco de agua de 20 m y pared de acrílico de 1 m, primer piso a 64 m, un nivel cada 22 m, puntas de 20 m que suben 12 m, puertas de 7 × 7 m; Árbol de los Ca… | [santuario1.md](../design/santuario1.md) |
| Casquete Norte (la aldea) | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| Casquete Centro (el hub) | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| Casquete Sur (hielo fijo del glaciar) | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| Casquete Este (retirado) | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| Casquete Oeste (salvaje) | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| Casquete Norte salvaje | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| La lengua del glaciar Petermann | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |
| La costa libre de hielo (Ellesmere) | licencia | Cold Sanctuary, Assets/Editor/PolarLandscapeBuilder.cs (Islands: 6 casquetes de lóbulos (x, z, radio), mapa de ±250 m, agua a −0,25 m, laguna en (60, 25) de 28 m) | [santuario1.md](../design/santuario1.md) |

## Santuario 1: la sabana del Serengeti (`s1-area2`, 27)

### Especies (13)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Ñu azul (Connochaetes taurinus mearnsi) | real | Wikipedia, https://en.wikipedia.org/wiki/Blue_wildebeest: 170–240 cm de cabeza y cuerpo, 115–145 cm a la cruz; la subespecie del Serengeti, C. t. mearnsi | <https://en.wikipedia.org/wiki/Blue_wildebeest> |
| Cebra de llanura (Equus quagga boehmi) | real | Wikipedia, https://en.wikipedia.org/wiki/Plains_zebra: 217–246 cm de cabeza y cuerpo, 127–140 cm a la cruz; la de Grant, E. q. boehmi, la del Serengeti | <https://en.wikipedia.org/wiki/Plains_zebra> |
| Gacela de Thomson (Eudorcas thomsonii) | real | Wikipedia, https://en.wikipedia.org/wiki/Thomson's_gazelle: 80–120 cm de cabeza y cuerpo, 55–82 cm a la cruz, 15–35 kg | <https://en.wikipedia.org/wiki/Thomson's_gazelle> |
| Guepardo (Acinonyx jubatus) | real | Wikipedia, https://en.wikipedia.org/wiki/Cheetah: 1,1–1,5 m de cabeza y cuerpo, cola de 60–80 cm, 67–94 cm a la cruz | <https://en.wikipedia.org/wiki/Cheetah> |
| León (Panthera leo) | real | Wikipedia, https://en.wikipedia.org/wiki/Lion: los machos, 184–208 cm de cabeza y cuerpo, cola de 60–100 cm, ~1,2 m a la cruz | <https://en.wikipedia.org/wiki/Lion> |
| Hiena manchada (Crocuta crocuta) | real | Wikipedia, https://en.wikipedia.org/wiki/Spotted_hyena: 95–166 cm de cabeza y cuerpo, 70–92 cm a la cruz; las hembras, mayores que los machos | <https://en.wikipedia.org/wiki/Spotted_hyena> |
| Elefante africano de sabana (Loxodonta africana) | real | Wikipedia, https://en.wikipedia.org/wiki/African_bush_elephant: los machos, 6–7,5 m de cabeza y cuerpo, 3,2 m a la cruz de media y ~6 t | <https://en.wikipedia.org/wiki/African_bush_elephant> |
| Jirafa masái (Giraffa tippelskirchi) | real | Wikipedia, https://en.wikipedia.org/wiki/Giraffe: 3,8–4,7 m de cabeza y cuerpo, 4,3–5,7 m de alto los machos; la del Serengeti, la masái (Wikipedia, https://en.wikipedia.org/wiki/Masai_giraffe) | <https://en.wikipedia.org/wiki/Giraffe> |
| Búfalo cafre (Syncerus caffer) | real | Wikipedia, https://en.wikipedia.org/wiki/African_buffalo: 1,7–3,4 m de cabeza y cuerpo, 1–1,7 m a la cruz, 500–1 000 kg | <https://en.wikipedia.org/wiki/African_buffalo> |
| Hipopótamo (Hippopotamus amphibius) | real | Wikipedia, https://en.wikipedia.org/wiki/Hippopotamus: 2,9–5,05 m de cabeza y cuerpo, ~1,5 m a la cruz, los machos ~1 500 kg | <https://en.wikipedia.org/wiki/Hippopotamus> |
| Cocodrilo del Nilo (Crocodylus niloticus) | real | Wikipedia, https://en.wikipedia.org/wiki/Nile_crocodile: los machos adultos, 3,5–5 m de largo total (la mitad, la cola); 225–750 kg | <https://en.wikipedia.org/wiki/Nile_crocodile> |
| Pangolín terrestre (emblema de la sabana del santuario 1) (Smutsia temminckii) | real | EOL / ADW, Smutsia temminckii, https://api.eol.org/pages/337648/articles: 40–70 cm de cabeza y cuerpo y otro tanto de cola, 7–18 kg | <https://api.eol.org/pages/337648/articles> |
| Deinoterio (guardián de la sabana del santuario 1) (Deinotherium bozasi) | real | nuestro: ~7 m de la frente a la grupa, de su alzada de ~3,6 m (Wikipedia, https://en.wikipedia.org/wiki/Deinotherium; Larramendi 2016) con la proporción del elefante africano | <https://en.wikipedia.org/wiki/Deinotherium> |

### Personajes (2)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| El pangolín terrestre (emblema de la sabana) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Pangolín terrestre (emblema de la sabana del santuario 1) (Smutsia temminckii): EOL / ADW, Smutsia temminckii, https://api.eol.org/pages/337648/arti… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |
| El deinoterio (guardián de la sabana) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Deinoterio (guardián de la sabana del santuario 1) (Deinotherium bozasi): nuestro: ~7 m de la frente a la grupa, de su alzada de ~3,6 m (Wikipedia, … | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |

### Sitios (12)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| La llegada a la sabana | ficción | nuestro (K7): el paso entre las dos áreas del 1 | [santuario1-sabana.md](../design/santuario1-sabana.md) |
| La madriguera del pangolín (emblema) | real | EOL / ADW, Smutsia temminckii, https://api.eol.org/pages/337648/articles: la cría nace en un refugio bajo tierra (a menudo la madriguera vieja de un oricteropo, Wikipedia, https://en.wikipedia.org/wiki/Ground_pangolin);… | <https://api.eol.org/pages/337648/articles> |
| Las llanuras de hierba corta | real | Wikipedia, https://en.wikipedia.org/wiki/Serengeti; Sinclair y Norton-Griffiths 1979 | <https://en.wikipedia.org/wiki/Serengeti> |
| Los kopjes de los leones | real | Wikipedia, https://en.wikipedia.org/wiki/Kopje; Wikipedia, https://en.wikipedia.org/wiki/Serengeti; Packer 2023, «The Lion: Behavior, Ecology, and Conservation» | <https://en.wikipedia.org/wiki/Kopje> |
| El bosque de acacias | real | Wikipedia, https://en.wikipedia.org/wiki/Vachellia_tortilis | <https://en.wikipedia.org/wiki/Vachellia_tortilis> |
| La charca de los búfalos | real | Wikipedia, https://en.wikipedia.org/wiki/African_buffalo | <https://en.wikipedia.org/wiki/African_buffalo> |
| La madriguera de las hienas | real | Wikipedia, https://en.wikipedia.org/wiki/Spotted_hyena | <https://en.wikipedia.org/wiki/Spotted_hyena> |
| El vado del río (el cruce) | real | Wikipedia, https://en.wikipedia.org/wiki/Mara_River; Wikipedia, https://en.wikipedia.org/wiki/Nile_crocodile | <https://en.wikipedia.org/wiki/Mara_River> |
| La poza de los hipopótamos | real | Wikipedia, https://en.wikipedia.org/wiki/Hippopotamus | <https://en.wikipedia.org/wiki/Hippopotamus> |
| Los kopjes de Moru | real | Wikipedia, https://en.wikipedia.org/wiki/Serengeti_National_Park: los kopjes de Moru | <https://en.wikipedia.org/wiki/Serengeti_National_Park> |
| La gran migración | real | Wikipedia, https://en.wikipedia.org/wiki/Serengeti: ~1,3 millones de ñus, con ~200 000 cebras y gacelas, dan la vuelta cada año siguiendo las lluvias (en el sentido de las agujas del reloj) | <https://en.wikipedia.org/wiki/Serengeti> |
| El guardián: el deinoterio | ficción | Wikipedia, https://en.wikipedia.org/wiki/Olduvai_Gorge; Wikipedia, https://en.wikipedia.org/wiki/Deinotherium; su talla y que guarde, ficción (D134) | <https://en.wikipedia.org/wiki/Olduvai_Gorge> |

## Santuario 2: la nave (`s2-nave`, 90)

### Especies (26)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Pulpo común (el gigante del globo) (Octopus vulgaris) | real | Jereb, Roper, Norman y Finn 2016, FAO Cephalopods of the World 3 (Octopus vulgaris): largo del manto hasta ~25 cm, brazos hasta ~1 m | <https://doi.org/10.3389/fphys.2017.00462> |
| Hydra (maestra del santuario 2) (Hydra vulgaris) | real | Wikipedia, https://en.wikipedia.org/wiki/Hydra_(genus): «usually 10 mm long when fully extended»; la columna, de 1 a 20 mm según la especie y lo que se estire | <https://en.wikipedia.org/wiki/Hydra_(genus> |
| Estrella de mar que se divide (maestro del santuario 2) (Coscinasterias tenuispina) | real | Wikipedia, https://en.wikipedia.org/wiki/Coscinasterias_tenuispina: hasta ~20 cm de diámetro | <https://en.wikipedia.org/wiki/Coscinasterias_tenuispina> |
| Medusa inmortal (maestro del santuario 2) (Turritopsis dohrnii) | real | Wikipedia, https://en.wikipedia.org/wiki/Turritopsis_dohrnii: la campana, ~4,5 mm de diámetro, algo más alta que ancha | <https://en.wikipedia.org/wiki/Turritopsis_dohrnii> |
| Tardígrado (maestro del santuario 2) (Milnesium tardigradum) | real | https://www.sciencedaily.com/releases/2008/09/080908135906.htm | <https://www.sciencedaily.com/releases/2008/09/080908135906.htm> |
| Rotífero (maestro del santuario 2) (Philodina roseola) | real | Wikipedia, https://en.wikipedia.org/wiki/Bdelloidea: los bdeloideos miden de 0,15 a 0,7 mm; Philodina roseola, ~0,4 mm | <https://en.wikipedia.org/wiki/Bdelloidea> |
| Gusano de Pompeya (maestro del santuario 2) (Alvinella pompejana) | real | Wikipedia, https://en.wikipedia.org/wiki/Pompeii_worm: de ~10 cm, hasta 13 cm | <https://en.wikipedia.org/wiki/Pompeii_worm> |
| Esponja de vidrio gigante (maestro del santuario 2) (Monorhaphis chuni) | real | Wikipedia, https://en.wikipedia.org/wiki/Monorhaphis: la espícula basal, hasta ~3 m | <https://en.wikipedia.org/wiki/Monorhaphis> |
| Almeja de Islandia (maestro del santuario 2) (Arctica islandica) | real | Wikipedia, https://en.wikipedia.org/wiki/Ocean_quahog: la concha, hasta ~12 cm | <https://en.wikipedia.org/wiki/Ocean_quahog> |
| Tiburón de Groenlandia (maestro del santuario 2) (Somniosus microcephalus) | real | Wikipedia, https://en.wikipedia.org/wiki/Greenland_shark: de 2,4 a 4,8 m, hasta 6,4 m | <https://en.wikipedia.org/wiki/Greenland_shark> |
| Gusano de tubo de las filtraciones frías (maestro del santuario 2) (Lamellibrachia luymes… | real | Wikipedia, https://en.wikipedia.org/wiki/Lamellibrachia_luymesi: el tubo, de 2 m o más | <https://en.wikipedia.org/wiki/Lamellibrachia_luymesi> |
| Nautilo (maestro del santuario 2) (Nautilus pompilius) | real | Wikipedia, https://en.wikipedia.org/wiki/Chambered_nautilus: la concha, hasta ~20 cm de diámetro | <https://en.wikipedia.org/wiki/Chambered_nautilus> |
| Celacanto (maestro del santuario 2) (Latimeria chalumnae) | real | Wikipedia, https://en.wikipedia.org/wiki/West_Indian_Ocean_coelacanth: hasta ~2 m | <https://en.wikipedia.org/wiki/West_Indian_Ocean_coelacanth> |
| Hallucigenia (maestra del santuario 2; extinta) (Hallucigenia sparsa) | real | Smith y Caron 2015, Nature 523: 75–78: de 10 a 35 mm (aquí, 25 mm) | <https://en.wikipedia.org/wiki/Hallucigenia> |
| Cangrejo herradura (emblema del santuario 2) (Limulus polyphemus) | real | Wikipedia, https://en.wikipedia.org/wiki/Atlantic_horseshoe_crab: la hembra, hasta 60 cm con el telson | <https://en.wikipedia.org/wiki/Atlantic_horseshoe_crab> |
| Kraken (protector del santuario 2; un pulpo gigante) (Kraken (ficción sobre Octopus vulga… | ficción | nuestro: su manto, 1,25 veces el de un pulpo para sus brazos (brazos de 2,4 mantos en vez de 3, Jereb, Roper, Norman y Finn 2016, FAO Cephalopods of the World 3 (Octopus vulgaris: brazos de ~3 largos de manto)); ficción | <https://doi.org/10.1016/j.cub.2012.09.001> |
| Gamba de las fuentes (Rimicaris exoculata) | real | Wikipedia, https://en.wikipedia.org/wiki/Rimicaris_exoculata | <https://en.wikipedia.org/wiki/Rimicaris_exoculata> |
| Cerdito de mar (Scotoplanes globosa) | real | Wikipedia, https://en.wikipedia.org/wiki/Scotoplanes | <https://en.wikipedia.org/wiki/Scotoplanes> |
| Pez linterna (Myctophum punctatum) | real | Wikipedia, https://en.wikipedia.org/wiki/Myctophum_punctatum | <https://en.wikipedia.org/wiki/Myctophum_punctatum> |
| Calamar vampiro (Vampyroteuthis infernalis) | real | Wikipedia, https://en.wikipedia.org/wiki/Vampire_squid | <https://en.wikipedia.org/wiki/Vampire_squid> |
| Isópodo gigante (Bathynomus giganteus) | real | Wikipedia, https://en.wikipedia.org/wiki/Bathynomus_giganteus | <https://en.wikipedia.org/wiki/Bathynomus_giganteus> |
| Medusa Atolla (Atolla wyvillei) | real | Wikipedia, https://en.wikipedia.org/wiki/Atolla_wyvillei | <https://en.wikipedia.org/wiki/Atolla_wyvillei> |
| Pulpo dumbo (Grimpoteuthis sp.) | real | Wikipedia, https://en.wikipedia.org/wiki/Grimpoteuthis | <https://en.wikipedia.org/wiki/Grimpoteuthis> |
| Pez víbora (Chauliodus sloani) | real | Wikipedia, https://en.wikipedia.org/wiki/Sloane%27s_viperfish | <https://en.wikipedia.org/wiki/Sloane%27s_viperfish> |
| Rape abisal (la hembra) (Melanocetus johnsonii) | real | Wikipedia, https://en.wikipedia.org/wiki/Melanocetus_johnsonii | <https://en.wikipedia.org/wiki/Melanocetus_johnsonii> |
| Tiburón duende (Mitsukurina owstoni) | real | Wikipedia, https://en.wikipedia.org/wiki/Goblin_shark | <https://en.wikipedia.org/wiki/Goblin_shark> |

### Personajes (52)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lizmibet | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gohageneis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Irosene | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Andrea | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nesvitor | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Amykhuz | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Karen | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adaguchi | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Julian | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fausto | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| David | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adonis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ivelyna | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Luciana | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Malena | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| El pulpo | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Pulpo común (el gigante del globo) (Octopus vulgaris): Jereb, Roper, Norman y Finn 2016, FAO Cephalopods of the World 3 (Octopus vulgaris): largo del manto has… | [maestros-s2.md](../design/maestros-s2.md) |
| La hydra | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Hydra (maestra del santuario 2) (Hydra vulgaris): Wikipedia, https://en.wikipedia.org/wiki/Hydra_(genus): «usually 10 mm long when fully extended»; la columna,… | [maestros-s2.md](../design/maestros-s2.md) |
| La estrella de mar | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Estrella de mar que se divide (maestro del santuario 2) (Coscinasterias tenuispina): Wikipedia, https://en.wikipedia.org/wiki/Coscinasterias_tenuispina: hasta … | [maestros-s2.md](../design/maestros-s2.md) |
| La medusa inmortal | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Medusa inmortal (maestro del santuario 2) (Turritopsis dohrnii): Wikipedia, https://en.wikipedia.org/wiki/Turritopsis_dohrnii: la campana, ~4,5 mm de diámetro,… | [maestros-s2.md](../design/maestros-s2.md) |
| El tardígrado | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Tardígrado (maestro del santuario 2) (Milnesium tardigradum): https://www.sciencedaily.com/releases/2008/09/080908135906.htm) | [maestros-s2.md](../design/maestros-s2.md) |
| El rotífero | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Rotífero (maestro del santuario 2) (Philodina roseola): Wikipedia, https://en.wikipedia.org/wiki/Bdelloidea: los bdeloideos miden de 0,15 a 0,7 mm; Philodina r… | [maestros-s2.md](../design/maestros-s2.md) |
| El gusano de Pompeya | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Gusano de Pompeya (maestro del santuario 2) (Alvinella pompejana): Wikipedia, https://en.wikipedia.org/wiki/Pompeii_worm: de ~10 cm, hasta 13 cm) | [maestros-s2.md](../design/maestros-s2.md) |
| La esponja de vidrio | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Esponja de vidrio gigante (maestro del santuario 2) (Monorhaphis chuni): Wikipedia, https://en.wikipedia.org/wiki/Monorhaphis: la espícula basal, hasta ~3 m) | [maestros-s2.md](../design/maestros-s2.md) |
| La almeja de Islandia | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Almeja de Islandia (maestro del santuario 2) (Arctica islandica): Wikipedia, https://en.wikipedia.org/wiki/Ocean_quahog: la concha, hasta ~12 cm) | [maestros-s2.md](../design/maestros-s2.md) |
| El tiburón de Groenlandia | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Tiburón de Groenlandia (maestro del santuario 2) (Somniosus microcephalus): Wikipedia, https://en.wikipedia.org/wiki/Greenland_shark: de 2,4 a 4,8 m, hasta 6,4… | [maestros-s2.md](../design/maestros-s2.md) |
| El gusano de tubo | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Gusano de tubo de las filtraciones frías (maestro del santuario 2) (Lamellibrachia luymesi): Wikipedia, https://en.wikipedia.org/wiki/Lamellibrachia_luymesi: e… | [maestros-s2.md](../design/maestros-s2.md) |
| El nautilo | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Nautilo (maestro del santuario 2) (Nautilus pompilius): Wikipedia, https://en.wikipedia.org/wiki/Chambered_nautilus: la concha, hasta ~20 cm de diámetro) | [maestros-s2.md](../design/maestros-s2.md) |
| El celacanto | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Celacanto (maestro del santuario 2) (Latimeria chalumnae): Wikipedia, https://en.wikipedia.org/wiki/West_Indian_Ocean_coelacanth: hasta ~2 m) | [maestros-s2.md](../design/maestros-s2.md) |
| La hallucigenia | ficción | CastLove, docs/design/maestros-s2.md (su papel; su especie, Hallucigenia (maestra del santuario 2; extinta) (Hallucigenia sparsa): Smith y Caron 2015, Nature 523: 75–78: de 10 a 35 mm (aquí, 25 mm)) | [maestros-s2.md](../design/maestros-s2.md) |
| El cangrejo herradura | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Cangrejo herradura (emblema del santuario 2) (Limulus polyphemus): Wikipedia, https://en.wikipedia.org/wiki/Atlantic_horseshoe_crab: la hembra, hast… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |
| Irosene | licencia | Cold Sanctuary, docs/sistemas/jornada-y-rotacion.md («Casa de inicio: Irosene y Lizmibet en s2n1»; Planta Atómica 5 h, Central Nuclear 4 h) y tareas-por-area.md («Marino (s2): la planta nuclear») | [irosene.md](../cold-sanctuary/personajes/irosene.md) |
| Lizmibet | licencia | Cold Sanctuary, docs/sistemas/jornada-y-rotacion.md («Casa de inicio: Irosene y Lizmibet en s2n1»; Planta Atómica 5 h, Central Nuclear 4 h) y tareas-por-area.md («Marino (s2): la planta nuclear») | [lizmibet.md](../cold-sanctuary/personajes/lizmibet.md) |
| El cangrejo herradura (emblema) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Cangrejo herradura (emblema del santuario 2) (Limulus polyphemus): Wikipedia, https://en.wikipedia.org/wiki/Atlantic_horseshoe_crab: la hembra, hast… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |
| El kraken (protector) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Kraken (protector del santuario 2; un pulpo gigante) (Kraken (ficción sobre Octopus vulgaris; la leyenda noruega, Pontoppidan 1752–53)): nuestro: su… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |

### Sitios (10)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| El Sol | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Mercurio | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Venus | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Tierra | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Marte | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Júpiter | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Saturno | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Urano | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Neptuno | real | NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/: diámetros, años siderales, oblicuidades); E. M. Standish, JPL, «Keplerian Elements for Approximate Positions of the Major Planets» (tabla 1, J… | <https://nssdc.gsfc.nasa.gov/planetary/factsheet/> |
| Sagitario A*, en el polo de abajo | real | Event Horizon Telescope Collaboration 2022, ApJL 930: L12 (la sombra de Sagitario A*); su tamaño en la nave, nuestro (D58) | <https://en.wikipedia.org/wiki/Sagittarius_A*> |

### Objetos (2)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Compuerta de arriba: el fondo de la fosa | ficción | CastLove, D123 y D138: Al fondo de la fosa de las Sandwich del Sur, a 7434 m | [santuario2.md](../design/santuario2.md) |
| Compuerta de la planta nuclear | ficción | CastLove, D123 y D138: A la planta nuclear, tras 60 m de roca: la Central y la Planta Atómica | [santuario2.md](../design/santuario2.md) |

## Santuario 2: el fondo de la fosa (`s2-fondo`, 60)

### Especies (17)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Holoturia Elpidia (Elpidia sp.) | real | Wikipedia, https://en.wikipedia.org/wiki/Elpidia: de 2 a 6 cm; Jamieson, Stewart, Weston y Bongiovanni 2021, «Hadal fauna of the South Sandwich Trench, Southern Ocean: baited camera survey from the Five Deeps Expedition… | <https://en.wikipedia.org/wiki/Elpidia> |
| Anfípodo Hirondellea (Hirondellea dubia) | real | Dahl 1959 (la especie; GBIF https://gbif.org/species/5864208); el largo, ~3 cm, supuesto del género (Hirondellea gigas, hasta ~4,5 cm: Wikipedia, https://en.wikipedia.org/wiki/Hirondellea_gigas); Jamieson, Stewart, West… | <https://gbif.org/species/5864208> |
| Anfípodo gigante Eurythenes (Eurythenes andhakarae) | real | d'Udekem d'Acoz y Havermans 2015 (la especie; GBIF https://gbif.org/species/127691975); el largo, 10 cm, supuesto del género (Eurythenes, de 4 a 15 cm: Wikipedia, https://en.wikipedia.org/wiki/Eurythenes); Jamieson, Ste… | <https://gbif.org/species/127691975> |
| Pez caracol hadal (Liparidae sp.) | real | Jamieson, Stewart, Weston y Bongiovanni 2021, «Hadal fauna of the South Sandwich Trench, Southern Ocean: baited camera survey from the Five Deeps Expedition», Deep-Sea Research II 194: 104987 (de 6 044 a 8 265 m: tres p… | <https://en.wikipedia.org/wiki/Snailfish> |
| Anfípodo Bathycallisoma (Bathycallisoma schellenbergi) | real | Jamieson, Stewart, Weston y Bongiovanni 2021, «Hadal fauna of the South Sandwich Trench, Southern Ocean: baited camera survey from the Five Deeps Expedition», Deep-Sea Research II 194: 104987 (de 6 044 a 8 265 m: tres p… | <https://en.wikipedia.org/wiki/Amphipoda> |
| Ofiura hadal (Ophiuroidea (Ophiuridae)) | real | Jamieson, Stewart, Weston y Bongiovanni 2021, «Hadal fauna of the South Sandwich Trench, Southern Ocean: baited camera survey from the Five Deeps Expedition», Deep-Sea Research II 194: 104987 (de 6 044 a 8 265 m: tres p… | <https://en.wikipedia.org/wiki/Brittle_star> |
| Enypniastes (holoturia nadadora) (Enypniastes eximia) | real | Wikipedia, https://en.wikipedia.org/wiki/Enypniastes (hasta ~25 cm, del océano Austral; vive de ~500 a más de 5 000 m: aquí, a 8 000 m, licencia del fondo cuidado) | <https://en.wikipedia.org/wiki/Enypniastes> |
| Poliqueto de escamas Macellicephala (Macellicephala sp. (Polynoidae)) | real | ~5 cm, del género (Wikipedia, https://en.wikipedia.org/wiki/Polynoidae); los polinoides viven en todas las fosas (Jamieson 2015, The Hadal Zone) | <https://en.wikipedia.org/wiki/Polynoidae> |
| Bassozetus (pez cusk) (Bassozetus sp. (Ophidiidae)) | real | Wikipedia, https://en.wikipedia.org/wiki/Bassozetus (de 20 a 60 cm); los ofídidos llegan a lo hadal (Linley et al. 2016, Deep-Sea Research I 114: 99–110; Abyssobrotula galatheae, 8 370 m en Puerto Rico); en esta fosa no… | <https://en.wikipedia.org/wiki/Bassozetus> |
| Hyalonema (esponja de vidrio) (Hyalonema sp.) | real | Wikipedia, https://en.wikipedia.org/wiki/Hyalonema (el cuerpo de unos 10–20 cm sobre su manojo de espículas, de hasta medio metro) | <https://en.wikipedia.org/wiki/Hyalonema> |
| Lirio de mar Bathycrinus (Bathycrinus sp.) | real | Wikipedia, https://en.wikipedia.org/wiki/Bathycrinus (crinoideos con tallo de las fosas, hasta más de 9 000 m); el alto, ~40 cm, supuesto | <https://en.wikipedia.org/wiki/Bathycrinus> |
| Pluma de mar Umbellula (Umbellula sp.) | real | Wikipedia, https://en.wikipedia.org/wiki/Umbellula (los tallos más largos pasan de 2 m); el alto, 1,2 m, supuesto | <https://en.wikipedia.org/wiki/Umbellula> |
| Bathypathes (coral negro) (Bathypathes sp. (Antipatharia)) | real | Wikipedia, https://en.wikipedia.org/wiki/Antipatharia (los corales negros llegan hasta ~8 600 m); el alto, 80 cm, supuesto | <https://en.wikipedia.org/wiki/Antipatharia> |
| Keratoisis (coral bambú) (Keratoisis sp. (Isididae)) | real | Wikipedia, https://en.wikipedia.org/wiki/Isididae (los corales bambú, de hasta unos metros); el alto, 1 m, supuesto | <https://en.wikipedia.org/wiki/Isididae> |
| Xenofióforos (Xenophyophorea) | real | Wikipedia, https://en.wikipedia.org/wiki/Xenophyophorea (hasta 20 cm; los más hondos, a 10 641 m en la fosa de las Marianas: Gooday et al. 2017) | <https://en.wikipedia.org/wiki/Xenophyophorea> |
| Pez borrón (emblema del fondo de la fosa del santuario 2) (Psychrolutes marcidus) | real | Wikipedia, https://en.wikipedia.org/wiki/Psychrolutes_marcidus: hasta ~30 cm | <https://en.wikipedia.org/wiki/Psychrolutes_marcidus> |
| Ichthyotitan (guardián del fondo de la fosa del santuario 2) (Ichthyotitan severnensis) | real | Wikipedia, https://en.wikipedia.org/wiki/Ichthyotitan: ~25 m (22–26 m), por sus surangulares comparados con Shonisaurus sikanniensis; Lomax, de la Salle, Perillo, Reynolds, Reynolds y Waldron 2024, «A giant Late Triassi… | <https://en.wikipedia.org/wiki/Ichthyotitan> |

### Personajes (35)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lizmibet | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gohageneis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Irosene | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Andrea | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nesvitor | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Amykhuz | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Karen | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adaguchi | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Julian | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fausto | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| David | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adonis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ivelyna | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Luciana | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Malena | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| El pez borrón (emblema del fondo) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Pez borrón (emblema del fondo de la fosa del santuario 2) (Psychrolutes marcidus): Wikipedia, https://en.wikipedia.org/wiki/Psychrolutes_marcidus: h… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |
| El Ichthyotitan (guardián del fondo) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Ichthyotitan (guardián del fondo de la fosa del santuario 2) (Ichthyotitan severnensis): Wikipedia, https://en.wikipedia.org/wiki/Ichthyotitan: ~25 … | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |

### Sitios (8)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| La compuerta del fondo | ficción | CastLove, D123: la esclusa de la nave abre al fondo de la fosa | [santuario2.md](../design/santuario2.md) |
| El submarino: el DSV Limiting Factor | real | Wikipedia, DSV Limiting Factor (Triton 36000/2; bajó a la fosa de las Sandwich del Sur en 2019) | <https://en.wikipedia.org/wiki/DSV_Limiting_Factor> |
| Las chimeneas hidrotermales | real | White et al. 2002 (el brillo débil de las chimeneas hidrotermales); Wikipedia, Hydrothermal vent | <https://en.wikipedia.org/wiki/Hydrothermal_vent> |
| El volcán submarino | real | Wikipedia, South Sandwich Islands (un arco volcánico activo sobre la fosa) | <https://en.wikipedia.org/wiki/South_Sandwich_Islands> |
| La carroña y la fauna hadal | real | Jamieson, Stewart, Weston y Bongiovanni 2021, «Hadal fauna of the South Sandwich Trench, Southern Ocean: baited camera survey from the Five Deeps Expedition», Deep-Sea Research II 194: 104987 (de 6 044 a 8 265 m: tres p… | <https://en.wikipedia.org/wiki/Snailfish> |
| El emblema del fondo: el pez borrón | ficción | CastLove, D163 (B3): el emblema del fondo; la especie, Wikipedia, Psychrolutes marcidus | <https://en.wikipedia.org/wiki/Blobfish> |
| El guardián: el Ichthyotitan | ficción | CastLove, D163 (B4): el guardián del fondo; la especie, Lomax et al. 2024 (Ichthyotitan severnensis), Wikipedia | <https://en.wikipedia.org/wiki/Ichthyotitan> |
| El campo de xenofióforos | real | Wikipedia, https://en.wikipedia.org/wiki/Xenophyophorea (hasta 20 cm; los más hondos, a 10 641 m en la fosa de las Marianas: Gooday et al. 2017) | <https://en.wikipedia.org/wiki/Xenophyophorea> |

## Santuario 3: el reino de las nubes (`s3-reino`, 76)

### Especies (18)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Mosca de la fruta (Drosophila melanogaster) | real | Wikipedia, https://en.wikipedia.org/wiki/Drosophila_melanogaster: las hembras miden unos 2,5 mm | <https://en.wikipedia.org/wiki/Drosophila_melanogaster> |
| Langosta migratoria (Locusta migratoria) | real | https://en.wikipedia.org/wiki/Schistocerca_melanocera (el gran saltamontes pintado, endémico de Galápagos; come hojas); https://en.wikipedia.org/wiki/Galápagos_hawk (el gavilán come saltamontes grandes) | <https://en.wikipedia.org/wiki/Schistocerca_melanocera> |
| Hormiga de los bosques (reina) (Formica) | real | Wikipedia, https://en.wikipedia.org/wiki/Formica: las reinas, de unos 9–10 mm | <https://en.wikipedia.org/wiki/Formica> |
| Apolo del Himalaya (Parnassius epaphus) | real | Wikipedia, https://en.wikipedia.org/wiki/Parnassius: envergadura de ~5,5 cm; el cuerpo, ~40 % de ella (nuestro, como INSECT_LENGTH) | <https://en.wikipedia.org/wiki/Parnassius> |
| Mariquita de siete puntos (Coccinella septempunctata) | real | Wikipedia, https://en.wikipedia.org/wiki/Coccinella_septempunctata: 7–8 mm | <https://en.wikipedia.org/wiki/Coccinella_septempunctata> |
| Crisopa verde (Chrysoperla carnea) | real | Wikipedia, https://en.wikipedia.org/wiki/Chrysoperla_carnea: el adulto, de 1 a 2 cm con las alas plegadas | <https://en.wikipedia.org/wiki/Chrysoperla_carnea> |
| Abeja melífera asiática (Apis cerana) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Abejorro de Gilgit (Bombus tunicatus) | real | Wikipedia, https://en.wikipedia.org/wiki/Bumblebee: las reinas, de unos 2 cm | <https://en.wikipedia.org/wiki/Bumblebee> |
| Escarabajo del estiércol (Aphodius (Aphodiinae)) | real | Wikipedia, https://en.wikipedia.org/wiki/Aphodiinae: de 3 a 15 mm | <https://en.wikipedia.org/wiki/Aphodiinae> |
| Avispón asiático (Vespa velutina) | real | Wikipedia, https://en.wikipedia.org/wiki/Asian_hornet: reinas de ~30 mm | <https://en.wikipedia.org/wiki/Asian_hornet> |
| Mantis religiosa (Mantis religiosa) | real | Wikipedia, https://en.wikipedia.org/wiki/European_mantis: 6–7 cm la hembra | <https://en.wikipedia.org/wiki/European_mantis> |
| Cucaracha americana (Periplaneta americana) | real | https://en.wikipedia.org/wiki/Nadezhda_(cockroach) | <https://en.wikipedia.org/wiki/Nadezhda_(cockroach> |
| Mosca ladrona (Asilidae (como Machimus)) | real | Wikipedia, https://en.wikipedia.org/wiki/Asilidae: Machimus, de unos 2 cm | <https://en.wikipedia.org/wiki/Asilidae> |
| Libélula migradora (Pantala flavescens) | real | Wikipedia, https://en.wikipedia.org/wiki/Pantala_flavescens: cuerpo de 4,5–5 cm, envergadura de 72–84 mm | <https://en.wikipedia.org/wiki/Pantala_flavescens> |
| Mosca común (Musca domestica) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Sírfido de bandas (Episyrphus balteatus) | real | Wikipedia, https://en.wikipedia.org/wiki/Episyrphus_balteatus: 9–12 mm | <https://en.wikipedia.org/wiki/Episyrphus_balteatus> |
| Escarabajo enterrador (Nicrophorus nepalensis) | real | Wikipedia, https://en.wikipedia.org/wiki/Nicrophorus_nepalensis: ~20 mm | <https://en.wikipedia.org/wiki/Nicrophorus_nepalensis> |
| Dragón (protector del santuario 3; el cuerpo, de un azdárquido) (Draco (ficción; cuerpo d… | ficción | nuestro: 5 m de hocico a cadera y 6 m de cola, 11 m en total; Wikipedia, https://en.wikipedia.org/wiki/Quetzalcoatlus: cabeza y cuello de más de 3 m | <https://en.wikipedia.org/wiki/Quetzalcoatlus> |

### Personajes (52)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Karen | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [karen.md](../cold-sanctuary/personajes/karen.md) |
| Julian | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [julian.md](../cold-sanctuary/personajes/julian.md) |
| Linduarda | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [linduarda.md](../cold-sanctuary/personajes/linduarda.md) |
| Lizmibet | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [lizmibet.md](../cold-sanctuary/personajes/lizmibet.md) |
| Adaguchi | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [adaguchi.md](../cold-sanctuary/personajes/adaguchi.md) |
| Luciana | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [luciana.md](../cold-sanctuary/personajes/luciana.md) |
| Andrea | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [andrea.md](../cold-sanctuary/personajes/andrea.md) |
| Fausto | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [fausto.md](../cold-sanctuary/personajes/fausto.md) |
| David | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [david.md](../cold-sanctuary/personajes/david.md) |
| Adonis | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [adonis.md](../cold-sanctuary/personajes/adonis.md) |
| Ivelyna | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [ivelyna.md](../cold-sanctuary/personajes/ivelyna.md) |
| Malena | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [malena.md](../cold-sanctuary/personajes/malena.md) |
| Amykhuz | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [amykhuz.md](../cold-sanctuary/personajes/amykhuz.md) |
| Gohageneis | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [gohageneis.md](../cold-sanctuary/personajes/gohageneis.md) |
| Nesvitor | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [nesvitor.md](../cold-sanctuary/personajes/nesvitor.md) |
| Irosene | licencia | Cold Sanctuary, docs/personajes/*.md (aspecto atestiguado por sus fotos; estaturas estimadas allí) y Assets/Scripts/Avatar/CubeHair.cs; Cold Sanctuary, Assets/Scripts/Progression/WorkRoster.cs (jornada desde el 2026-11-… | [irosene.md](../cold-sanctuary/personajes/irosene.md) |
| La mosca de la fruta | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Mosca de la fruta (Drosophila melanogaster): Wikipedia, https://en.wikipedia.org/wiki/Drosophila_melanogaster: las hembras miden unos 2,5 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| La langosta | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Langosta migratoria (Locusta migratoria): https://en.wikipedia.org/wiki/Schistocerca_melanocera (el gran saltamontes pintado, endémico de Galápagos; come hojas… | [maestros-s3.md](../design/maestros-s3.md) |
| La hormiga | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Hormiga de los bosques (reina) (Formica): Wikipedia, https://en.wikipedia.org/wiki/Formica: las reinas, de unos 9–10 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| La mariposa apolo | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Apolo del Himalaya (Parnassius epaphus): Wikipedia, https://en.wikipedia.org/wiki/Parnassius: envergadura de ~5,5 cm; el cuerpo, ~40 % de ella (nuestro, como I… | [maestros-s3.md](../design/maestros-s3.md) |
| La mariquita | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Mariquita de siete puntos (Coccinella septempunctata): Wikipedia, https://en.wikipedia.org/wiki/Coccinella_septempunctata: 7–8 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| La crisopa | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Crisopa verde (Chrysoperla carnea): Wikipedia, https://en.wikipedia.org/wiki/Chrysoperla_carnea: el adulto, de 1 a 2 cm con las alas plegadas) | [maestros-s3.md](../design/maestros-s3.md) |
| La abeja | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Abeja melífera asiática (Apis cerana): https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf) | [maestros-s3.md](../design/maestros-s3.md) |
| El abejorro | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Abejorro de Gilgit (Bombus tunicatus): Wikipedia, https://en.wikipedia.org/wiki/Bumblebee: las reinas, de unos 2 cm) | [maestros-s3.md](../design/maestros-s3.md) |
| El escarabajo pelotero | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Escarabajo del estiércol (Aphodius (Aphodiinae)): Wikipedia, https://en.wikipedia.org/wiki/Aphodiinae: de 3 a 15 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| El avispón | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Avispón asiático (Vespa velutina): Wikipedia, https://en.wikipedia.org/wiki/Asian_hornet: reinas de ~30 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| La mantis | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Mantis religiosa (Mantis religiosa): Wikipedia, https://en.wikipedia.org/wiki/European_mantis: 6–7 cm la hembra) | [maestros-s3.md](../design/maestros-s3.md) |
| La cucaracha | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Cucaracha americana (Periplaneta americana): https://en.wikipedia.org/wiki/Nadezhda_(cockroach)) | [maestros-s3.md](../design/maestros-s3.md) |
| El asílido | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Mosca ladrona (Asilidae (como Machimus)): Wikipedia, https://en.wikipedia.org/wiki/Asilidae: Machimus, de unos 2 cm) | [maestros-s3.md](../design/maestros-s3.md) |
| La libélula | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Libélula migradora (Pantala flavescens): Wikipedia, https://en.wikipedia.org/wiki/Pantala_flavescens: cuerpo de 4,5–5 cm, envergadura de 72–84 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| La mosca | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Mosca común (Musca domestica): https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf) | [maestros-s3.md](../design/maestros-s3.md) |
| El sírfido | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Sírfido de bandas (Episyrphus balteatus): Wikipedia, https://en.wikipedia.org/wiki/Episyrphus_balteatus: 9–12 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| El escarabajo enterrador | ficción | CastLove, docs/design/maestros-s3.md (su papel; su especie, Escarabajo enterrador (Nicrophorus nepalensis): Wikipedia, https://en.wikipedia.org/wiki/Nicrophorus_nepalensis: ~20 mm) | [maestros-s3.md](../design/maestros-s3.md) |
| La abeja (emblema) | ficción | CastLove, docs/design/pupa-abeja.md (su papel; su especie, Abeja melífera asiática (Apis cerana): https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf) | [pupa-abeja.md](../design/pupa-abeja.md) |
| El dragón (protector) | ficción | CastLove, docs/design/dragon.md (su papel; su especie, Dragón (protector del santuario 3; el cuerpo, de un azdárquido) (Draco (ficción; cuerpo de Quetzalcoatlus northropi)): nuestro: 5 m de hocico a cadera y 6 m de cola… | [dragon.md](../design/dragon.md) |

### Sitios (6)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Reino de las nubes | ficción | CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube) | [nubes.md](../design/nubes.md) |
| Lanzadera de cohetes | ficción | CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube) | [nubes.md](../design/nubes.md) |
| Parque energético | ficción | CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube) | [nubes.md](../design/nubes.md) |
| Muelle aéreo | ficción | CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube) | [nubes.md](../design/nubes.md) |
| Plataforma de tripulación | ficción | CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube) | [nubes.md](../design/nubes.md) |
| Glaciar | ficción | CastLove, D62 (Berón 2026-12-11: el 3 sobre las nubes, a 40 km, cada piso en su nube) | [nubes.md](../design/nubes.md) |

## Santuario 3: la Isla de las alturas (`s3-isla`, 59)

### Especies (23)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Fitoplancton del afloramiento (diatomeas y dinoflagelados) | real | https://en.wikipedia.org/wiki/Galápagos_Islands (la corriente de Cromwell aflora al oeste del archipiélago y trae nutrientes: el mar de Galápagos es muy productivo); Jackson 1993, «Galápagos: A Natural History» (Univers… | <https://en.wikipedia.org/wiki/Galápagos_Islands> |
| Algas rojas y verdes de la orilla (Ulva, Centroceras, Hypnea, Gelidium) | real | https://en.wikipedia.org/wiki/Marine_iguana (la iguana marina come casi solo algas rojas y verdes de las rocas entre mareas y del fondo; en los años de El Niño las algas que comen mueren y las iguanas pasan hambre); Wik… | <https://en.wikipedia.org/wiki/Marine_iguana> |
| Manglar rojo (Rhizophora mangle) | real | https://en.wikipedia.org/wiki/Rhizophora_mangle (el mangle rojo, con raíces en zancos sobre el agua salada; nativo de Galápagos); Wiggins y Porter 1971, Flora of the Galápagos Islands; zonas de Santa Cruz: litoral 0–11 … | <https://en.wikipedia.org/wiki/Rhizophora_mangle> |
| Opuntia gigante (tuna) (Opuntia echios var. gigantea) | real | https://en.wikipedia.org/wiki/Opuntia_echios (endémica de Galápagos; la variedad gigantea de Santa Cruz es un árbol de hasta 12 m con tronco de corteza roja; sus pencas, flores y frutos los comen las iguanas terrestres … | <https://en.wikipedia.org/wiki/Opuntia_echios> |
| Palo santo (Bursera graveolens) | real | https://en.wikipedia.org/wiki/Bursera_graveolens (árbol de la zona árida que pierde las hojas en la estación seca y se queda gris y blanco; hojas nuevas con las lluvias de enero); Wiggins y Porter 1971, Flora of the Gal… | <https://en.wikipedia.org/wiki/Bursera_graveolens> |
| Abrojo y hierbas de semilla (Tribulus cistoides, Portulaca, Chamaesyce) | real | https://en.wikipedia.org/wiki/Tribulus_cistoides (su fruto duro de espinas, el abrojo, solo lo parten los pinzones de pico grande); Grant y Grant 2002, «Unpredictable evolution in a 30-year study of Darwin's finches», S… | <https://en.wikipedia.org/wiki/Tribulus_cistoides> |
| Bosque de Scalesia (Scalesia pedunculata) | real | https://en.wikipedia.org/wiki/Scalesia_pedunculata (margarita árbol endémica, de hasta 15–20 m; forma bosques de una sola especie en la zona húmeda de Santa Cruz y crece deprisa); Wiggins y Porter 1971, Flora of the Gal… | <https://en.wikipedia.org/wiki/Scalesia_pedunculata> |
| Matorral de Miconia (Miconia robinsoniana) | real | https://en.wikipedia.org/wiki/Miconia_robinsoniana (arbusto endémico de 2–5 m, de hojas rojizas; un cinturón en las tierras altas de Santa Cruz y San Cristóbal); Wiggins y Porter 1971, Flora of the Galápagos Islands; zo… | <https://en.wikipedia.org/wiki/Miconia_robinsoniana> |
| Pampa y pastos de las tierras altas (Pteridium arachnoideum, Cyathea weatherbyana, Cyperu… | real | Wiggins y Porter 1971, Flora of the Galápagos Islands; zonas de Santa Cruz: litoral 0–11 m, árida 11–122 m, transición 122–183 m, húmeda desde 183 m (Scalesia, parda, Miconia, pampa) (en lo alto, la pampa de helechos, j… | <https://en.wikipedia.org/wiki/Galápagos_tortoise> |
| Langosta migratoria (Locusta migratoria) | real | https://en.wikipedia.org/wiki/Schistocerca_melanocera (el gran saltamontes pintado, endémico de Galápagos; come hojas); https://en.wikipedia.org/wiki/Galápagos_hawk (el gavilán come saltamontes grandes) | <https://en.wikipedia.org/wiki/Schistocerca_melanocera> |
| Insectos y arañas de la zona árida (Coleoptera, Diptera, Lepidoptera, Araneae) | real | https://en.wikipedia.org/wiki/Microlophus (las lagartijas de lava comen sobre todo insectos y arañas, y algo de plantas); https://en.wikipedia.org/wiki/Galápagos_mockingbird (los cucuves comen artrópodos); Charles Darwi… | <https://en.wikipedia.org/wiki/Microlophus> |
| Peces de superficie (sardinas y anchovetas) (Sardinops sagax, Engraulidae, Exocoetidae) | real | https://en.wikipedia.org/wiki/Blue-footed_booby (los piqueros de patas azules se lanzan en picado sobre sardinas, anchovetas, caballas y peces voladores); https://en.wikipedia.org/wiki/Magnificent_frigatebird (la fragat… | <https://en.wikipedia.org/wiki/Blue-footed_booby> |
| Tortuga gigante de Santa Cruz (Chelonoidis porteri) | real | https://en.wikipedia.org/wiki/Galápagos_tortoise (las mayores tortugas vivas: más de 400 kg y caparazón de hasta 1,87 m; las hembras, mucho menores; viven más de 100 años; maduran a los 20–25; se aparean todo el año con… | <https://en.wikipedia.org/wiki/Galápagos_tortoise> |
| Iguana terrestre de Galápagos (Conolophus subcristatus) | real | https://en.wikipedia.org/wiki/Galápagos_land_iguana (de 1 a 1,5 m con la cola y hasta 13 kg; amarilla y parda; come sobre todo Opuntia, pencas, flores y frutos, de donde saca el agua; las hembras ponen de 2 a 25 huevos … | <https://en.wikipedia.org/wiki/Galápagos_land_iguana> |
| Iguana marina (Amblyrhynchus cristatus) | real | https://en.wikipedia.org/wiki/Marine_iguana (el único lagarto que se alimenta en el mar: pasta algas en las rocas y bucea; toma el sol apiñada en la lava negra para calentarse; estornuda la sal; en Santa Cruz los machos… | <https://en.wikipedia.org/wiki/Marine_iguana> |
| Lagartija de lava de Santa Cruz (Microlophus indefatigabilis) | real | https://en.wikipedia.org/wiki/Microlophus_indefatigabilis (la lagartija de lava de Santa Cruz, endémica); https://en.wikipedia.org/wiki/Microlophus (insectívoras, también comen algo de plantas; los machos, mayores, hace… | <https://en.wikipedia.org/wiki/Microlophus_indefatigabilis> |
| Pinzón terrestre mediano (Geospiza fortis) | real | https://en.wikipedia.org/wiki/Medium_ground_finch (uno de los pinzones de Darwin; 12–16 cm, ~20 g; el macho negro, la hembra parda listada; parte semillas con su pico robusto; cría en la estación de lluvias, 2–5 huevos)… | <https://en.wikipedia.org/wiki/Medium_ground_finch> |
| Cucuve de Galápagos (Mimus parvulus) | real | https://en.wikipedia.org/wiki/Galápagos_mockingbird (25–26 cm; corre por el suelo más que vuela; come artrópodos, huevos, carroña y las flores y frutos de Opuntia; cría en grupo: los jóvenes ayudan a criar a los pollos … | <https://en.wikipedia.org/wiki/Galápagos_mockingbird> |
| Piquero de patas azules (Sula nebouxii) | real | https://en.wikipedia.org/wiki/Blue-footed_booby (81 cm y 1,5 m de envergadura; las hembras, mayores (~1,8 kg); se lanza al mar en picado desde 10–30 m; el macho enseña sus patas azules levantándolas por turnos y apunta … | <https://en.wikipedia.org/wiki/Blue-footed_booby> |
| Fragata magnífica (Fregata magnificens) | real | https://en.wikipedia.org/wiki/Magnificent_frigatebird (89–114 cm y 2,17–2,44 m de envergadura, la mayor relación de ala a peso de todas las aves; 1,1–1,6 kg, la hembra mayor; no se posa en el agua: toma peces de la supe… | <https://en.wikipedia.org/wiki/Magnificent_frigatebird> |
| Gavilán de Galápagos (Buteo galapagoensis) | real | https://en.wikipedia.org/wiki/Galápagos_hawk (endémico; 55 cm y ~1,2 m de envergadura, la hembra mayor; el depredador más alto de las islas: lagartijas de lava, iguanas jóvenes, crías de tortuga, ratas, ciempiés, saltam… | <https://en.wikipedia.org/wiki/Galápagos_hawk> |
| Paloma bravía (emblema de la isla del santuario 3) (Columba livia) | real | Wikipedia, https://en.wikipedia.org/wiki/Rock_dove: 29–37 cm, 62–72 cm de alas, 238–380 g | <https://en.wikipedia.org/wiki/Rock_dove> |
| Quetzalcoatlus (guardián de la isla del santuario 3) (Quetzalcoatlus northropi) | real | nuestro: ~7,7 m del pico a la cola: Paul 2022 da ~3,5 m a Q. lawsoni (4,5–5 m de alas); Q. northropi, con 10–11 m de alas, ~2,2 veces (Wikipedia, https://en.wikipedia.org/wiki/Quetzalcoatlus) | <https://en.wikipedia.org/wiki/Quetzalcoatlus> |

### Personajes (35)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lizmibet | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gohageneis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Irosene | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Andrea | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nesvitor | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Amykhuz | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Karen | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adaguchi | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Julian | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fausto | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| David | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adonis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ivelyna | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Luciana | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Malena | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| La paloma bravía (emblema de la isla) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Paloma bravía (emblema de la isla del santuario 3) (Columba livia): Wikipedia, https://en.wikipedia.org/wiki/Rock_dove: 29–37 cm, 62–72 cm de alas, … | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |
| El Quetzalcoatlus (guardián de la isla) | ficción | CastLove, docs/design/emblemas-y-protectores.md (su papel; su especie, Quetzalcoatlus (guardián de la isla del santuario 3) (Quetzalcoatlus northropi): nuestro: ~7,7 m del pico a la cola: Paul 2022 da ~3,5 m a Q. lawson… | [emblemas-y-protectores.md](../design/emblemas-y-protectores.md) |

### Sitios (1)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| La Isla de las alturas (Santa Cruz, Galápagos) | real | https://en.wikipedia.org/wiki/Galápagos_Islands (la corriente de Cromwell aflora al oeste del archipiélago y trae nutrientes: el mar de Galápagos es muy productivo); Jackson 1993, «Galápagos: A Natural History» (Univers… | <https://en.wikipedia.org/wiki/Galápagos_Islands> |

## Santuario 1: earth medio, en mundo abierto (`s1-earth-medium`, 74)

### Especies (26)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Tricerátops (Triceratops horridus) | real | Wikipedia, https://en.wikipedia.org/wiki/Triceratops: 8–9 m, unos 3 m de alto y de 5 a 13,5 t | <https://en.wikipedia.org/wiki/Triceratops> |
| Edmontosaurio (Edmontosaurus annectens) | real | Wikipedia, https://en.wikipedia.org/wiki/Edmontosaurus_annectens: hasta 11–12 m; 5,6 t de media | <https://en.wikipedia.org/wiki/Edmontosaurus_annectens> |
| Anquilosaurio (Ankylosaurus magniventris) | real | Wikipedia, https://en.wikipedia.org/wiki/Ankylosaurus: 6–8 m, 1,4–1,7 m de alto en la cadera y 4,8–8 t | <https://en.wikipedia.org/wiki/Ankylosaurus> |
| Paquicefalosaurio (Pachycephalosaurus wyomingensis) | real | Wikipedia, https://en.wikipedia.org/wiki/Pachycephalosaurus: unos 4,5 m y 370–450 kg | <https://en.wikipedia.org/wiki/Pachycephalosaurus> |
| Tiranosaurio (Tyrannosaurus rex) | real | Wikipedia, https://en.wikipedia.org/wiki/Tyrannosaurus: Sue mide 12,3–12,4 m; 3,7–4 m de alto en la cadera y 8,4–9,2 t los mayores | <https://en.wikipedia.org/wiki/Tyrannosaurus> |
| Anzu (Anzu wyliei) | real | Wikipedia, https://en.wikipedia.org/wiki/Anzu_wyliei: 3,5–3,75 m, hasta 1,5 m de alto en la cadera y 200–300 kg | <https://en.wikipedia.org/wiki/Anzu_wyliei> |
| Aquerorraptor (Acheroraptor temertyorum) | real | Wikipedia, https://en.wikipedia.org/wiki/Acheroraptor: del tamaño de Deinonychus, unos 3,3–3,4 m; de él solo hay un maxilar y una mandíbula | <https://en.wikipedia.org/wiki/Acheroraptor> |
| Ornitomimo (Ornithomimus) | real | Wikipedia, https://en.wikipedia.org/wiki/Ornithomimus: O. edmontonicus, 3,8 m y 170 kg; en Hell Creek hay ornitomímidos, el 5 % de sus dinosaurios (Wikipedia, https://en.wikipedia.org/wiki/Hell_Creek_Formation) | <https://en.wikipedia.org/wiki/Ornithomimus> |
| Tescelosaurio (Thescelosaurus neglectus) | real | Wikipedia, https://en.wikipedia.org/wiki/Thescelosaurus: 3–4 m y 200–300 kg | <https://en.wikipedia.org/wiki/Thescelosaurus> |
| Campsosaurio (Champsosaurus) | real | Wikipedia, https://en.wikipedia.org/wiki/Champsosaurus: la mayoría, 1,5 m; el mayor, 3–3,5 m | <https://en.wikipedia.org/wiki/Champsosaurus> |
| Manatí amazónico (Trichechus inunguis) | real | Wikipedia, https://en.wikipedia.org/wiki/Amazonian_manatee: los adultos libres miden 1,62–2,30 m y pesan 120–270 kg; el más pequeño de los manatíes | <https://en.wikipedia.org/wiki/Amazonian_manatee> |
| Caimán negro (Melanosuchus niger) | real | Wikipedia, https://en.wikipedia.org/wiki/Black_caiman: la mayoría de los adultos, 2,2–2,9 m de largo total; machos viejos de más de 5 m y 400–500 kg; aquí uno de ~4 m (la mitad, la cola) | <https://en.wikipedia.org/wiki/Black_caiman> |
| Pirarucú (Arapaima gigas) | real | Wikipedia, https://en.wikipedia.org/wiki/Arapaima_gigas: normalmente ~2 m, hasta 4,5 m citados; adultos de hasta 200 kg | <https://en.wikipedia.org/wiki/Arapaima_gigas> |
| Jaguar (Panthera onca) | real | Wikipedia, https://en.wikipedia.org/wiki/Jaguar: 1,12–1,85 m de cabeza y cuerpo, cola de 45–75 cm, 68–75 cm a la cruz; Ramalho, Main, Alvarenga y Oliveira-Santos 2021, «Walking on water: the unexpected evolution of arbo… | <https://en.wikipedia.org/wiki/Jaguar> |
| Charapa (tortuga arrau) (Podocnemis expansa) | real | Wikipedia, https://en.wikipedia.org/wiki/Arrau_turtle: caparazón de hasta 1,07 m; las hembras adultas, 64–71 cm de media; los machos, 40–50 cm; hasta 90 kg | <https://en.wikipedia.org/wiki/Arrau_turtle> |
| Boto (delfín rosado) (Inia geoffrensis) | real | Wikipedia, https://en.wikipedia.org/wiki/Amazon_river_dolphin: los machos, hasta 2,55 m y 185 kg; las hembras, hasta 2,15 m y 150 kg | <https://en.wikipedia.org/wiki/Amazon_river_dolphin> |
| Conífera de tronco rojo (Sequoiaxylon / Taxodioxylon) | real | de su pariente de hoy, la metasecuoya, hasta 50 m (Wikipedia, https://en.wikipedia.org/wiki/Metasequoia_glyptostroboides) | [earth-medium.md](../design/earth-medium.md) |
| Conífera de paraguas (Elatides y araucarias) | real | de su pariente de hoy, la araucaria de Chile, hasta 40 m (Wikipedia, https://en.wikipedia.org/wiki/Araucaria_araucana) | [earth-medium.md](../design/earth-medium.md) |
| Plátano de sombra (Platanites) | real | de su pariente de hoy, el plátano occidental, 30–40 m (Wikipedia, https://en.wikipedia.org/wiki/Platanus_occidentalis) | [earth-medium.md](../design/earth-medium.md) |
| Ginkgo (Ginkgo) | real | de su pariente de hoy, el ginkgo, 20–35 m (Wikipedia, https://en.wikipedia.org/wiki/Ginkgo_biloba) | [earth-medium.md](../design/earth-medium.md) |
| Magnolia (Magnolia) | real | de su pariente de hoy, las magnolias pequeñas, de 5 a 12 m (Wikipedia, https://en.wikipedia.org/wiki/Magnolia_virginiana) | [earth-medium.md](../design/earth-medium.md) |
| Palmera de abanico (Sabalites) | real | de su pariente de hoy, el palmito sabal, hasta 20 m (Wikipedia, https://en.wikipedia.org/wiki/Sabal_palmetto) | [earth-medium.md](../design/earth-medium.md) |
| Cicadeoidea (Nilssoniocladus) | real | de su pariente de hoy, las cícadas bajas, de 1 a 3 m (Wikipedia, https://en.wikipedia.org/wiki/Cycas_revoluta) | [earth-medium.md](../design/earth-medium.md) |
| Helecho (Polypodiopsida) | real | de su pariente de hoy, el helecho real, 0,6–1,6 m (Wikipedia, https://en.wikipedia.org/wiki/Osmunda_regalis) | [earth-medium.md](../design/earth-medium.md) |
| Cola de caballo (Equisetum) | real | de su pariente de hoy, la cola de caballo de invierno, 0,9–1,5 m (Wikipedia, https://en.wikipedia.org/wiki/Equisetum_hyemale) | [earth-medium.md](../design/earth-medium.md) |
| Hojas flotantes (Nymphaeales) | real | nuestro: la hoja va sobre el agua y la flor asoma un palmo | [earth-medium.md](../design/earth-medium.md) |

### Personajes (33)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Lizmibet | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Gohageneis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Irosene | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Andrea | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Nesvitor | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Amykhuz | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Karen | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Adaguchi | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Julian | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Fausto | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| David | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Adonis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Ivelyna | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Luciana | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Malena | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [earth-medium.md](../design/earth-medium.md) |

### Sitios (15)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Bosque abierto de coníferas y helechos | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Llanura de helechos | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Río, humedal y lagunas | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Lomas rocosas y escarpes | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Edificio Maestro | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Residencias | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Centro de Alimentación | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Centro Energético | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Taller | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Gestión Hídrica | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Centro de Entrenamiento | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Centro de Ciencias | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Centro de Convivencia, Artes y Cultura | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Hospital | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |
| Terminal de Vuelo | ficción | CastLove, las láminas de Berón de Santuario-de-la-tierra (2027-01-02) | [earth-medium.md](../design/earth-medium.md) |

## Santuario 3: las nubes en mundo abierto (`s3-nubes`, 65)

### Especies (16)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Libélula gigante (Meganeura monyi) | real | nuestro: el cuerpo que toca a un ala de 32 cm (Wikipedia, https://en.wikipedia.org/wiki/Meganeura) con las proporciones de una libélula | <https://en.wikipedia.org/wiki/Meganeura> |
| Insecto de seis alas (Mazothairos enormis) | real | nuestro: el cuerpo que toca a unos 55 cm de alas (Wikipedia, https://en.wikipedia.org/wiki/Palaeodictyoptera) con las proporciones de su orden | <https://en.wikipedia.org/wiki/Palaeodictyoptera> |
| Milpiés gigante (Arthropleura armata) | real | Wikipedia, https://en.wikipedia.org/wiki/Arthropleura: el mayor, de 1,9 a 2,63 m | <https://en.wikipedia.org/wiki/Arthropleura> |
| Milpiés de espinas (Myriacantherpestes sp.) | real | Wikipedia, https://en.wikipedia.org/wiki/Myriacantherpestes: los mayores, unos 30 cm | <https://en.wikipedia.org/wiki/Myriacantherpestes> |
| Acorazado de las ciénagas (Hibbertopterus scouleri) | real | Wikipedia, https://en.wikipedia.org/wiki/Hibbertopterus: unos 1,6 m el que dejó el rastro de St Andrews; los mayores, 1,8–2 m | <https://en.wikipedia.org/wiki/Hibbertopterus> |
| Escorpión gigante (Pulmonoscorpius kirktonensis) | real | Wikipedia, https://en.wikipedia.org/wiki/Pulmonoscorpius: el mayor, unos 70 cm; los completos, hasta 28 cm | <https://en.wikipedia.org/wiki/Pulmonoscorpius> |
| Abeja melífera asiática (Apis cerana) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Paloma migratoria (Ectopistes migratorius) | real | Wikipedia, https://en.wikipedia.org/wiki/Passenger_pigeon: el macho, 39–41 cm | <https://en.wikipedia.org/wiki/Passenger_pigeon> |
| Abejorro de Gilgit (Bombus tunicatus) | real | Wikipedia, https://en.wikipedia.org/wiki/Bumblebee: las reinas, de unos 2 cm | <https://en.wikipedia.org/wiki/Bumblebee> |
| Apolo del Himalaya (Parnassius epaphus) | real | Wikipedia, https://en.wikipedia.org/wiki/Parnassius: envergadura de ~5,5 cm; el cuerpo, ~40 % de ella (nuestro, como INSECT_LENGTH) | <https://en.wikipedia.org/wiki/Parnassius> |
| Buitre dorsiblanco bengalí (Gyps bengalensis) | real | Wikipedia, https://en.wikipedia.org/wiki/White-rumped_vulture: 75–93 cm | <https://en.wikipedia.org/wiki/White-rumped_vulture> |
| Langosta migratoria (Locusta migratoria) | real | https://en.wikipedia.org/wiki/Schistocerca_melanocera (el gran saltamontes pintado, endémico de Galápagos; come hojas); https://en.wikipedia.org/wiki/Galápagos_hawk (el gavilán come saltamontes grandes) | <https://en.wikipedia.org/wiki/Schistocerca_melanocera> |
| Helecho arbóreo (Psaronius) | real | Wikipedia, https://en.wikipedia.org/wiki/Psaronius | <https://en.wikipedia.org/wiki/Psaronius> |
| Árbol de escamas (Lepidodendron) | real | Kerp, «A History of Palaeozoic Forests», Universidad de Hamburgo, https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html | <https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html> |
| Árbol de sellos (Sigillaria) | real | Kerp, «A History of Palaeozoic Forests», Universidad de Hamburgo, https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html: 20–30 m | <https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html> |
| Cola de caballo gigante (Calamites) | real | Kerp, «A History of Palaeozoic Forests», Universidad de Hamburgo, https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html | <https://www-archiv.fdm.uni-hamburg.de/b-online/kerp/ewald1.html> |

### Personajes (33)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Lizmibet | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Gohageneis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Irosene | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Andrea | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Nesvitor | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Amykhuz | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Karen | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Adaguchi | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Julian | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Fausto | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| David | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Adonis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Ivelyna | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Luciana | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Malena | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [nubes-abierto.md](../design/nubes-abierto.md) |

### Sitios (16)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Bosque de niebla y copas | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Pradera de viento y flores | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Humedales y lagunas | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Farallones y refugios rocosos | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Meseta de nubes y corrientes altas | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Edificio Maestro | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Residencias | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Centro de alimentación | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Huerto solar | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Taller | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Gestión hídrica | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Centro de entrenamiento | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Centro de ciencias | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Centro de convivencia | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| Hospital | ficción | CastLove, las láminas de Berón de air/clouds (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |
| El Comandante del Gas, colosal | ficción | CastLove, la lámina «Santuario de las nubes» de Berón (2027-01-01) | [nubes-abierto.md](../design/nubes-abierto.md) |

## Santuario 4 (subterráneo): el oasis (`s4`, 61)

### Especies (12)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Proteo (Proteus anguinus) | real | Wikipedia, https://en.wikipedia.org/wiki/Olm: 20–30 cm, hasta 40; de media, 23–25 | <https://en.wikipedia.org/wiki/Olm> |
| Gaovica de Popovo (Delminichthys ghetaldii) | real | Slow Food, https://www.fondazioneslowfood.com/en/?p=100709: unos 10 cm; FishBase, https://www.fishbase.se/summary/26629: hasta 13 | <https://www.fondazioneslowfood.com/en/?p=100709> |
| Gamba de las cuevas (Spelaeocaris sp. (Atyidae)) | real | nuestro, del caparazón de unos 7 mm que da ZooKeys (Spelaeocaris electa, sp. nov.), https://pmc.ncbi.nlm.nih.gov/articles/PMC12856486/ | <https://pmc.ncbi.nlm.nih.gov/articles/PMC12856486/> |
| Anfípodo de las cuevas (Niphargus balcanicus) | real | Diversity 2023, 15(8): 912 (las especies subterráneas de la cueva de Vjetrenica), https://www.mdpi.com/1424-2818/15/8/912: más de 30 mm, el mayor de los nueve Niphargus de Vjetrenica | <https://www.mdpi.com/1424-2818/15/8/912> |
| Murciélago grande de herradura (Rhinolophus ferrumequinum) | real | Wikipedia, https://en.wikipedia.org/wiki/Greater_horseshoe_bat: de 57 a 71 mm de cuerpo, con 35–43 mm de cola | <https://en.wikipedia.org/wiki/Greater_horseshoe_bat> |
| Cochinilla blanca de las cuevas (Titanethes albus) | real | ZooKeys 2012 (la muda de Titanethes albus), https://pmc.ncbi.nlm.nih.gov/articles/PMC3335403: 1,5 cm | <https://pmc.ncbi.nlm.nih.gov/articles/PMC3335403> |
| Escarabajo de cuello fino (Graciliella apfelbecki (forma de Leptodirus)) | real | Diversity 2023, 15(8): 912 (las especies subterráneas de la cueva de Vjetrenica), https://www.mdpi.com/1424-2818/15/8/912: 8 mm, de los mayores de su familia y de los más hechos a la cueva | <https://www.mdpi.com/1424-2818/15/8/912> |
| Ajolote (Ambystoma mexicanum) | real | Wikipedia, https://en.wikipedia.org/wiki/Axolotl: de 15 a 45 cm; lo más común, unos 23 | <https://en.wikipedia.org/wiki/Axolotl> |
| Murciélago moreno norteamericano (Myotis lucifugus) | real | nuestro, sin la cola: Wikipedia, https://en.wikipedia.org/wiki/Little_brown_bat da de 8 a 9,5 cm con ella | <https://en.wikipedia.org/wiki/Little_brown_bat> |
| Salangana de nido blanco (Aerodramus fuciphagus) | real | Wikipedia, https://en.wikipedia.org/wiki/Edible-nest_swiftlet: unos 14 cm | <https://en.wikipedia.org/wiki/Edible-nest_swiftlet> |
| Perrito de la pradera (Cynomys ludovicianus) | real | Wikipedia, https://en.wikipedia.org/wiki/Black-tailed_prairie_dog: 36–43 cm de cuerpo, con 7,6–10 de cola | <https://en.wikipedia.org/wiki/Black-tailed_prairie_dog> |
| Conejo (Oryctolagus cuniculus) | real | Wikipedia, https://en.wikipedia.org/wiki/European_rabbit: 34–50 cm; 1,2–2,5 kg | <https://en.wikipedia.org/wiki/European_rabbit> |

### Personajes (34)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Linduarda | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lizmibet | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Goluis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Panterilia | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gohageneis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Irosene | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Tote | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Andrea | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nesvitor | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Amykhuz | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Karen | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Alicita | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ducristin | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Josedrilo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Maite | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Shalva | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adaguchi | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Gallarle | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Julian | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fausto | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| David | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Adonis | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Yulo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Lale | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Ivelyna | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Luciana | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Malena | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Consol | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Fernando | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Kushal | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Nevaeh | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Sadhguru | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| Neo | ficción | Berón (2027-01-01): los humanos que tenemos, en todos los santuarios | [reglas.md](../design/reglas.md) |
| El dragón del oasis, guardián de la caverna | ficción | CastLove, docs/design/oasis.md (su papel; su especie, dragon-oasis: sin ficha) | [oasis.md](../design/oasis.md) |

### Sitios (15)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| El mirador | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| El gran árbol violeta | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| El lago | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Las terrazas calientes | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| La isla de los árboles sombrilla | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| La meseta de la cascada | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| El colosal de fuego | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| El colosal de agua | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Edificio Maestro | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Residencias | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Centro de ciencias | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Centro de entrenamiento | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Centro de convivencia | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Centro de alimentación | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |
| Huerto colgante | ficción | CastLove, las láminas y las palabras de Berón (2026-12-28): el oasis que hicieron juntos un colosal de agua y uno de fuego | [oasis.md](../design/oasis.md) |

## Santuario 6 (espacio): la estación y la nave (`s6`, 55)

### Especies (55)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Gato común (Felis catus) | real | https://en.wikipedia.org/wiki/Cat | <https://en.wikipedia.org/wiki/Cat> |
| Gato siamés (Felis catus) | real | https://en.wikipedia.org/wiki/Siamese_cat | <https://en.wikipedia.org/wiki/Siamese_cat> |
| Maine Coon (Felis catus) | real | https://en.wikipedia.org/wiki/Maine_Coon | <https://en.wikipedia.org/wiki/Maine_Coon> |
| Chihuahua (Canis familiaris) | real | https://en.wikipedia.org/wiki/Chihuahua_(dog_breed) | <https://en.wikipedia.org/wiki/Chihuahua_(dog_breed> |
| Perro mestizo pequeño (Canis familiaris) | real | https://en.wikipedia.org/wiki/Soviet_space_dogs | <https://en.wikipedia.org/wiki/Soviet_space_dogs> |
| Ratón (Mus musculus) | real | https://en.wikipedia.org/wiki/House_mouse | <https://en.wikipedia.org/wiki/House_mouse> |
| Gallina (Gallus gallus domesticus) | licencia | https://en.wikipedia.org/wiki/Chicken | <https://en.wikipedia.org/wiki/Chicken> |
| Gallina Leghorn (Gallus gallus domesticus) | licencia | https://en.wikipedia.org/wiki/Leghorn_chicken | <https://en.wikipedia.org/wiki/Leghorn_chicken> |
| Gallina sedosa (Gallus gallus domesticus) | licencia | https://en.wikipedia.org/wiki/Silkie | <https://en.wikipedia.org/wiki/Silkie> |
| Codorniz japonesa (Coturnix japonica) | real | https://en.wikipedia.org/wiki/Japanese_quail | <https://en.wikipedia.org/wiki/Japanese_quail> |
| Medaka (Oryzias latipes) | real | https://en.wikipedia.org/wiki/Japanese_rice_fish | <https://en.wikipedia.org/wiki/Japanese_rice_fish> |
| Medaka naranja (Oryzias latipes) | real | https://en.wikipedia.org/wiki/Japanese_rice_fish | <https://en.wikipedia.org/wiki/Japanese_rice_fish> |
| Medaka Hd-rR (Oryzias latipes) | real | https://en.wikipedia.org/wiki/Japanese_rice_fish | <https://en.wikipedia.org/wiki/Japanese_rice_fish> |
| Pez cebra (Danio rerio) | real | https://english.ihb.cas.cn/newsroom/itm/202501/t20250117_898908.html | <https://english.ihb.cas.cn/newsroom/itm/202501/t20250117_898908.html> |
| Pez espada (xifo) (Xiphophorus helleri) | real | https://saemobilus.sae.org/papers/cebas-minimodule-development-realization-perspectives-1999-01-1988 | <https://saemobilus.sae.org/papers/cebas-minimodule-development-realization-perspectives-1999-01-1988> |
| Tilapia (Oreochromis mossambicus) | real | https://dlr.de/en/latest/news/2013/20130419_lift-off-mini-ecosystem-and-mini-satellites-en-route-to-space_6797/@@download/file | <https://dlr.de/en/latest/news/2013/20130419_lift-off-mini-ecosystem-and-mini-satellites-en-route-to-space_6797/@@download/file> |
| Pez ciego de las cavernas (Astyanax mexicanus) | licencia | https://www.sciencenews.org/blog/wild-things/blind-cavefish-got-no-circadian-rhythm | <https://www.sciencenews.org/blog/wild-things/blind-cavefish-got-no-circadian-rhythm> |
| Fúndulo (mummichog) (Fundulus heteroclitus) | real | https://en.wikipedia.org/wiki/Mummichog | <https://en.wikipedia.org/wiki/Mummichog> |
| Pez sapo (Opsanus tau) | real | https://en.wikipedia.org/wiki/Oyster_toadfish | <https://en.wikipedia.org/wiki/Oyster_toadfish> |
| Caracol Biomphalaria (Biomphalaria glabrata) | real | https://www.cdc.gov/dpdx/schistosomiasis/index.html | <https://www.cdc.gov/dpdx/schistosomiasis/index.html> |
| Biomphalaria albina (Biomphalaria glabrata) | real | https://en.wikipedia.org/wiki/Biomphalaria_glabrata | <https://en.wikipedia.org/wiki/Biomphalaria_glabrata> |
| Caracol nerita (Neritina natalensis) | licencia | https://www.chewy.com/education/fish/general/nerite-snail-care-guide | <https://www.chewy.com/education/fish/general/nerite-snail-care-guide> |
| Gamba roja (cherry) (Neocaridina davidi) | licencia | https://ouci.dntb.gov.ua/works/4MzpZ1xl | <https://ouci.dntb.gov.ua/works/4MzpZ1xl> |
| Gamba amano (Caridina multidentata) | licencia | https://en.wikipedia.org/wiki/Caridina_multidentata | <https://en.wikipedia.org/wiki/Caridina_multidentata> |
| ʻŌpaeʻula (gamba roja de charca) (Halocaridina rubra) | licencia | https://en.wikipedia.org/wiki/Halocaridina_rubra | <https://en.wikipedia.org/wiki/Halocaridina_rubra> |
| Anfípodo (Hyalella azteca) | real | https://www.jstage.jst.go.jp/article/bss/12/4/12_4_377/_article | <https://www.jstage.jst.go.jp/article/bss/12/4/12_4_377/_article> |
| Cochinilla de agua (Asellus aquaticus) | licencia | https://www.frontiersin.org/articles/10.3389/fevo.2021.748212 | <https://www.frontiersin.org/articles/10.3389/fevo.2021.748212> |
| Dafnia (pulga de agua) (Daphnia magna) | real | https://www.jstage.jst.go.jp/article/bss/12/4/12_4_377/_article | <https://www.jstage.jst.go.jp/article/bss/12/4/12_4_377/_article> |
| Copépodo | real | https://mdpi.com/2075-1729/12/1/47 | <https://mdpi.com/2075-1729/12/1/47> |
| Artemia (Artemia franciscana) | real | https://ntrs.nasa.gov/citations/19950029060 | <https://ntrs.nasa.gov/citations/19950029060> |
| Grillo (Acheta domesticus) | real | https://www.nasa.gov/wp-content/uploads/2023/05/sts-090-press-kit.pdf | <https://www.nasa.gov/wp-content/uploads/2023/05/sts-090-press-kit.pdf> |
| Grillo de dos manchas (Gryllus bimaculatus) | licencia | https://en.wikipedia.org/wiki/Gryllus_bimaculatus | <https://en.wikipedia.org/wiki/Gryllus_bimaculatus> |
| Polilla de la soja (Anticarsia gemmatalis) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Mosca común (Musca domestica) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Mosca soldado negra (Hermetia illucens) | licencia | https://www.frontiersin.org/articles/10.3389/fsufs.2021.745894/full | <https://www.frontiersin.org/articles/10.3389/fsufs.2021.745894/full> |
| Gusano de seda (Bombyx mori) | real | https://covid-19.chinadaily.com.cn/usa/china/2016-11/10/content_27332553.htm | <https://covid-19.chinadaily.com.cn/usa/china/2016-11/10/content_27332553.htm> |
| Tenebrio (gusano de la harina) (Tenebrio molitor) | licencia | https://buaa.globalimpact.cn/en/publications/feasibility-of-feeding-yellow-mealworm-tenebrio-molitor-l-in-bior/ | <https://buaa.globalimpact.cn/en/publications/feasibility-of-feeding-yellow-mealworm-tenebrio-molitor-l-in-bior/> |
| Supergusano (Zophobas morio) | licencia | https://en.wikipedia.org/wiki/Zophobas_morio | <https://en.wikipedia.org/wiki/Zophobas_morio> |
| Cucaracha americana (Periplaneta americana) | real | https://en.wikipedia.org/wiki/Nadezhda_(cockroach) | <https://en.wikipedia.org/wiki/Nadezhda_(cockroach> |
| Abeja melífera asiática (Apis cerana) | real | https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf | <https://ntrs.nasa.gov/api/citations/19850027266/downloads/19850027266.pdf> |
| Lombriz roja (Eisenia fetida) | licencia | https://www.gpsdaily.com/reports/Earthworms_can_reproduce_in_Mars-like_soil_999.html | <https://www.gpsdaily.com/reports/Earthworms_can_reproduce_in_Mars-like_soil_999.html> |
| Lombriz de tierra común (Lumbricus terrestris) | licencia | https://en.wikipedia.org/wiki/Lumbricus_terrestris | <https://en.wikipedia.org/wiki/Lumbricus_terrestris> |
| Colémbolo (Folsomia candida) | licencia | https://collemboles.fr/en/biotope-and-role/71-springtails-bioindicators.html | <https://collemboles.fr/en/biotope-and-role/71-springtails-bioindicators.html> |
| Colémbolo de ensayo (Folsomia candida) | licencia | https://www.iso.org/standard/57458.html | <https://www.iso.org/standard/57458.html> |
| Cochinilla de la humedad (Porcellio scaber) | licencia | https://en.wikipedia.org/wiki/Woodlouse | <https://en.wikipedia.org/wiki/Woodlouse> |
| Cochinilla bola (Armadillidium vulgare) | licencia | https://en.wikipedia.org/wiki/Armadillidium_vulgare | <https://en.wikipedia.org/wiki/Armadillidium_vulgare> |
| Tardígrado (maestro del santuario 2) (Milnesium tardigradum) | real | https://www.sciencedaily.com/releases/2008/09/080908135906.htm | <https://www.sciencedaily.com/releases/2008/09/080908135906.htm> |
| Medusa luna (Aurelia aurita / A. labiata) | real | https://www.spacecentre.co.uk/news/space-now-blog/from-the-sea-to-the-stars-jellyfish-in-space/ | <https://www.spacecentre.co.uk/news/space-now-blog/from-the-sea-to-the-stars-jellyfish-in-space/> |
| Calamar bobtail hawaiano (Euprymna scolopes) | real | https://hawaii.edu/news/2021/06/24/squids-in-space | <https://hawaii.edu/news/2021/06/24/squids-in-space> |
| Granadero abisal (Coryphaenoides acrolepis) | licencia | https://www.aanderaa.com/media/pdfs/drazen-et-al-2005-hyperbaric-fish-incubator-reduced-size.pdf | <https://www.aanderaa.com/media/pdfs/drazen-et-al-2005-hyperbaric-fish-incubator-reduced-size.pdf> |
| Ceratófilo (cola de zorro) (Ceratophyllum demersum) | real | https://english.ihb.cas.cn/newsroom/itm/202501/t20250117_898908.html | <https://english.ihb.cas.cn/newsroom/itm/202501/t20250117_898908.html> |
| Cultivos (trigo, papa, hortalizas) | real | https://www.nasa.gov/missions/station/growing-plants-in-space/ | <https://www.nasa.gov/missions/station/growing-plants-in-space/> |
| Euglena (Euglena gracilis) | real | https://dlr.de/en/latest/news/2013/20130419_lift-off-mini-ecosystem-and-mini-satellites-en-route-to-space_6797/@@download/file | <https://dlr.de/en/latest/news/2013/20130419_lift-off-mini-ecosystem-and-mini-satellites-en-route-to-space_6797/@@download/file> |
| Bacterias nitrificantes del biofiltro | real | https://iss.jaxa.jp/en/kiboexp/pm/aqh | <https://iss.jaxa.jp/en/kiboexp/pm/aqh> |
| Bacterias del hidrógeno (Cupriavidus necator y afines) | licencia | https://en.wikipedia.org/wiki/Solar_Foods | <https://en.wikipedia.org/wiki/Solar_Foods> |

## Santuario 8: el Sol (`s8`, 38)

### Especies (1)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Ofanim (seres del Sol) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |

### Personajes (19)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| Doménica, ofan | ficción | CastLove, D168 (Berón 2026-12-15: «Doménica era un ser del Sol… va hasta el núcleo… un pozo que parece el universo… aparece en la Tierra transformada en humana»), docs/plan-2026-12-15.md | [santuario8-sol.md](../design/santuario8-sol.md) |
| Zohar (Los constructores: levanta arcos) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Ardén (Los constructores: levanta arcos) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Selá (Los constructores: calcula campos) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Corel (Los constructores: funde quarks) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Nogah (Los guardianes de la memoria: guarda lo visto) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Ilún (Los guardianes de la memoria: guarda lo visto) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Radía (Los guardianes de la memoria: cuenta historias) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Helia (La clase de quarks: maestra de quarks) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Fotia (La clase de quarks: aprende) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Lumen (La clase de quarks: aprende) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Ignea (La clase de quarks: aprende) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Talía (La clase de quarks: aprende) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Amarí (Los de la acogida: recibe a los que llegan) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Orén (Los de la acogida: recibe a los que llegan) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Sirel (Los de la acogida: cuida a los cansados) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Eloén (Los que descansan en la mancha: vigila la mancha grande) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Kaelo (Los que descansan en la mancha: sueña con el núcleo) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |
| Ninar (Los que descansan en la mancha: vigila la mancha grande) | ficción | Ezequiel 1:15–21 y 10:9–13 (ruedas dentro de ruedas, llenas de ojos; dominio público); el diseño es nuestro (D167) | [santuario8-sol.md](../design/santuario8-sol.md) |

### Sitios (18)

| Qué | Etiqueta | Fuente | Enlace |
| --- | --- | --- | --- |
| El núcleo | real | NASA MSFC, The Solar Interior, https://solarscience.msfc.nasa.gov/interior.shtml | <https://solarscience.msfc.nasa.gov/interior.shtml> |
| La zona radiativa | real | NASA MSFC, The Solar Interior, https://solarscience.msfc.nasa.gov/interior.shtml | <https://solarscience.msfc.nasa.gov/interior.shtml> |
| La zona convectiva | real | NASA MSFC, The Solar Interior, https://solarscience.msfc.nasa.gov/interior.shtml | <https://solarscience.msfc.nasa.gov/interior.shtml> |
| La fotosfera | real | NASA MSFC, The Photosphere, https://solarscience.msfc.nasa.gov/surface.shtml | <https://solarscience.msfc.nasa.gov/surface.shtml> |
| La cromosfera | real | NASA MSFC, The Photosphere, https://solarscience.msfc.nasa.gov/surface.shtml | <https://solarscience.msfc.nasa.gov/surface.shtml> |
| La región de transición | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| La corona | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| La mancha de cabeza | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| La segunda umbra de cabeza | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| El delta, umbra norte | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| El delta, umbra sur | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| La mancha grande | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| La mancha de cola | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| Un poro del oeste | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| Un poro del centro | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| Un poro de cabeza | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| Un poro de cola | real | NASA, Sun facts, https://science.nasa.gov/sun/facts | <https://science.nasa.gov/sun/facts> |
| El punto de descenso | ficción | CastLove, D168 (Berón 2026-12-15: «Doménica era un ser del Sol… va hasta el núcleo… un pozo que parece el universo… aparece en la Tierra transformada en humana»), docs/plan-2026-12-15.md | [santuario8-sol.md](../design/santuario8-sol.md) |
