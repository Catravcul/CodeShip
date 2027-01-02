# El Comandante del Agua colosal (BIO-001-A) y su lago

> **Berón, 2026-12-27**: «los insignia y guardianes nacen del colosal, de modo que saldrán de las aguas que el colosal
> produce […] que cree un gran lago para que dentro se formen los insignia […] deben seguir las etapas prenatales y ser
> transparentes las protecciones para poder ver el proceso, para verlo sería necesario entrar en el lago […] en medio de
> las ramas, bajo el núcleo».

Canon: [bio-001.md](../canon/bio-001.md) (manda la imagen V0.9; 1 u = 1 m; 150 m; Z = 0 es el agua; la esfera negra de la
base, sumergida entera). Escenario: [sabana-map.md](sabana-map.md).

## El árbol

- Se hace con `tools/blender/comandante_colosal.py`: `vistas <carpeta>` lo dibuja como las láminas, `blend <archivo>`
  guarda el `.blend` y `exportar` escribe `public/modelos/comandante/`. La forma está en `comandante_forma.py`; las hojas,
  flores y depósitos, en `comandante_piezas.py`.
- La madera lleva tres detalles según la distancia (150 000, 45 000 y 11 000 triángulos); las piezas repetidas se
  dibujan por instancias. Se carga al acercarse a 1 500 m; antes se ve su bulto.
- El de la guerra es este mismo, aligerado por partes ([guerra-paquetes-rts.md](guerra-paquetes-rts.md)).
- Es sólido: se anda sobre sus raíces y ramas (`domain/comandante-colosal.ts`, `crearMadera`).

## El lago

- 430 m de ancho, 47 de hondo, a la cota 18, con agua todo el año; desagua por el arroyo del Comandante (`domain/hidro.ts`).
  Sus medidas son nuestras (ficción): las láminas no traen el lago.
- Se bucea (`domain/buceo.ts`): se nada hacia donde se mira; A sube y X baja. El Mapa lleva a «Bajo el lago del Comandante».

## Las seis protecciones

- Una mayor, bajo el núcleo y dentro de la jaula de raíces, con la insignia que va a nacer; cinco menores entre las
  raíces, con las siguientes (`domain/gestacion-lago.ts`). Se turnan las seis insignias de la Sabana. El sitio de las
  protecciones es una `Cuna`: el Polo tiene la suya, bajo el [Comandante Solar](comandante-solar.md).
- Las etapas, los días y las medidas son las del catálogo de insignias (`modules/insignias`), con su fuente. El reloj es
  **ficción**: cada etapa dura lo mismo en pantalla, y cada 100 s nace una. El tamaño dibujado también: un cigoto a escala
  no se vería. «Mirar» dice la etapa, el día y la medida reales.
- El cuerpo es una sola piel fundida sobre el esqueleto de la especie (`adapters/three/feto-fundido.ts`), encogido, con las
  proporciones de cada etapa (aproximación nuestra). Sin colmillos, cuernos ni melena hasta después de nacer.
- Al nacer sale por el hueco de la jaula, sin crecer mientras sale, sube por el agua y se va volando.

## Pruebas

`comandante-colosal.test.ts`, `buceo.test.ts`, `gestacion-lago.test.ts`, `feto-fundido.test.ts`, `relieve.test.ts`.

## Láminas

Hechas con las ocho de `comandante-colosal`. No falta ninguna; ayudarían la 09 (núcleo), la 21 (filamentos) o una del lago.
