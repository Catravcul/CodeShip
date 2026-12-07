# El desarrollo del pulpo común, del huevo a la paralarva y al adulto

Investigación para T12 ([plan-2026-12-07.md](../plan-2026-12-07.md)), 2026-12-07. Pedido de Berón (12:41): «el pulpo se
deforma mucho en su animación de nacimiento… cuando realiza el volteo vertical sobresale del huevo, además obtiene un
buen tamaño de cuerpo con tentáculos pequeños y luego de pronto los tentáculos empiezan a crecer y abrirse mientras el
resto del cuerpo se encoge, ¿es así en la vida real?». Diseño que sale de aquí: [pulpo-gigante.md](../design/pulpo-gigante.md),
`src/modules/fauna/data/morfologia/pulpo.ts` y `src/modules/sanctuary-one/domain/pulpo.ts`.

## La respuesta corta

**No.** Ningún pulpo encoge el cuerpo al nacer ni le crecen los brazos en el huevo. La paralarva de *Octopus vulgaris*
nace con **los brazos cortos, un tercio de su manto, y tres ventosas en cada uno**; los brazos crecen **después**, durante
semanas, más deprisa que el manto (crecimiento alométrico), hasta ser algo más largos que el manto cuando se asienta en el
fondo (7–8 semanas) y unas tres veces el manto de adulto. El cuerpo nunca encoge: solo crece más despacio que los brazos.

## El huevo y sus dos inversiones (el «volteo» es real)

| Qué | Dato | Fuente |
|---|---|---|
| Huevo (corion) | ~2,5 mm de largo y ~1 mm de ancho; con un pedúnculo con el que la hembra lo cuelga, en ristras, del techo de la guarida | [Deryckere et al. 2020, BMC Dev. Biol. 20: 7](https://doi.org/10.1186/s12861-020-00212-6) ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7164171)) |
| Dónde empieza | el disco germinal (blastodisco) en el polo animal, del lado del micrópilo, **opuesto al pedúnculo** | ídem |
| Primera inversión | al final del estadio VII, el embrión **migra sobre el vitelo del micrópilo al lado del pedúnculo**; tarda 7–36 h según la temperatura | ídem |
| Vitelo externo | de igual tamaño que el embrión (1:1) en el XIV, 1:3 en el XVI, 1:4 en el XVIII, 1:6 en el XIX, mínimo en el XX; sin vitelo externo al nacer | ídem |
| Segunda inversión | en el estadio XIX (XIX.1 antes, XIX.2 después): «coloca al embrión para eclosionar»; ~7 días después, a 19 °C, empieza la eclosión | ídem |
| Duración | ~1 mes a 19 °C | ídem |
| Eclosión | la glándula de eclosión (órgano de Hoyle), en la punta dorsal del manto, libera enzimas que disuelven el corion; **sale primero el manto**; los órganos de Kölliker le impiden volver a deslizarse dentro | ídem |

Supuesto nuestro (aproximado): tras la segunda inversión el manto mira al extremo libre (el del micrópilo), por donde nace:
la glándula de eclosión está en la punta del manto y el manto sale primero.

## La paralarva y cómo crece

| Qué | Dato | Fuente |
|---|---|---|
| Al nacer | brazos **más cortos que el manto, con 3 ventosas** | [Fernández-Gago, Heß, Gensler y Rocha 2017, Front. Physiol. 8: 462](https://doi.org/10.3389/fphys.2017.00462) |
| A los 5 días | manto dorsal 2,08 mm, brazo 0,63 mm (manto/brazo 3,3), 3 ventosas | ídem |
| A los 35 días | manto 3,56 mm, brazo 1,44 mm (2,5), 7 ventosas funcionales y 3 en formación | ídem |
| La paralarva | manto alargado, cónico; cabeza ancha y ojos saltones; brazos cortos y casi iguales; 3 ventosas primarias | [Naturalis, Zooplankton of the South Atlantic: *Octopus vulgaris*](https://sat-zooplankton.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=26054) |
| Al asentarse | 7,5–11 mm de manto (normalmente 8–10) a las 7–8 semanas; **los brazos algo más largos que el manto**, 25–30 ventosas cada uno | ídem |
| Adulto | manto hasta ~25 cm, brazos hasta ~1 m (unas tres o cuatro veces el manto) | Jereb, Roper, Norman y Finn 2016, *FAO Cephalopods of the World* 3 |

## Lo que se hace en el juego

- Un solo modelo, el pulpo de la librería de morfología, con las proporciones de su edad (`proporciones(dias)`): las mismas
  piezas en el huevo, en la boquilla y en el mar.
- El huevo cuelga con el pedúnculo arriba; el blastodisco empieza abajo, pasa arriba (VII), el embrión crece con los brazos
  hacia el vitelo, se enrosca y se da la vuelta (XIX) sin salirse del corion y nace por abajo, el manto primero.
- La paralarva nace con los brazos de un tercio del manto y 3 ventosas; en el mar, los brazos crecen con los días (0,4 del
  manto a los 35, 1,1 a los 60, 3 de adulto) y el manto un 20 % (ficción: el gigante del globo).
- **Ficción:** el tamaño (el recién nacido mide 0,4 del globo), el huevo algo más ancho que el real (0,6 del largo del
  recién nacido en lugar de 0,5) para que se dé la vuelta sin aplastarse, y el ritmo (el mes del huevo en los minutos del
  ajuste).
