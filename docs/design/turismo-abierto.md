# Los turistas del mundo abierto: la Terminal, sus vehículos y quien llega

> Berón 2027-01-02: «los turistas se deben aplicar a todos los santuarios siendo que son piezas clave de la estrategia, se pueden
> usar edificios provisionales».

De sus documentos (cast-love, `11-Terminal-de-vuelo` y el roster de los 11 edificios): la Terminal es el edificio 11, en lugar propio; el
transporte público es de las Residencias, la ambulancia del Hospital y los bomberos de Gestión Hídrica; todos los vehículos vuelan,
ruedan y nadan. **La forma, los sitios, las paradas, los recorridos y los números son nuestros y provisionales**: no hay lámina.

## Qué se ve

- **La Terminal**: pista, sala de llegadas por la que se entra, torre de control y un sitio para cada vehículo. La misma en todos, con los
  tonos de cada santuario, y sobre lo que haga falta: tierra, un pontón, una nube o una roca que flota.
- **La nave** baja, para 48 s y se va. El bus, la ambulancia y los bomberos la esperan. Después el bus va a cada parada, la ambulancia
  a la del hospital o la más parecida, y los bomberos a por agua. En el fondo de la fosa son submarinos.
- **Los turistas**, tres por parada, con sombrero y mochila: bajan de la nave, pasan por la sala, suben al bus, se quedan en su parada a
  mirar el santuario y, en la ronda siguiente, vuelven a la nave. Son cuatro humanos del santuario, no muñecos.
- **En el Mapa**, «Turismo»: la Terminal y cada parada, con «Ir».

## Dónde

| Mundo | Terminal | Paradas del bus |
| --- | --- | --- |
| Sabana | en la llanura, al este de SAB-002 | SAB-002, SAB-003, SAB-004 |
| Polo del dragón | pontón en el estrecho | Servicios, Entrenamiento, Ciencias, Producción |
| Terreno Polar | pontón en el estrecho | Convivencia, Ciencias, Cultivo |
| Nubes | roca que flota junto a las islas | Residencias, Alimentación, Convivencia |
| Oasis | al suroeste del lago | Residencias, Maestro, Ciencias, las terrazas calientes |
| Fondo de la fosa | en la llanura, al oeste de la compuerta | la compuerta, las chimeneas, los xenofióforos |
| Reino de las nubes | nube propia | Ciencias, Servicios, Entrenamiento |
| La isla | pontón junto a la costa | la estación de la estepa, la explanada sur, el collado |
| Earth medio | su isla-árbol ([earth-medium.md](earth-medium.md)) | Maestro, Alimentación, Convivencia, Residencias |

Sin ellos, con su razón en `SIN_TURISMO`: la órbita y el Sol (aún sin edificios donde recibirlos), la nave y la planta nuclear (interiores: sus
turistas llegan por el fondo), la Casa Santuario (un edificio por dentro) y la selva (solo mapa de guerra; allí sí los tiene).

En las guerras ([macrocosmos.md](macrocosmos.md) §3.3) hay Terminal, vuelos y vehículos en los seis santuarios y en los ocho mapas.

## Cómo está hecho

- `modules/transporte`: `domain/horario.ts` (dónde está cada vehículo a una hora), `data/santuarios.ts` (los sitios), `application/plan.ts`
  (de un sitio y su suelo, los recorridos y el horario) y `application/turistas.ts`. Todo sale de la hora: no se guarda nada.
- `src/turismo-abierto.ts` (`TurismoAbierto`) lo junta para una escena: `root`, `frame`, `sobre(terreno)` para quien anda con `Paseo`,
  `frena` para quien nada sin terreno (el fondo) y `cajas` para el mundo de cajas del reino y la isla.
- Dibujo: `adapters/three/terminal-vuelo.ts`, `transporte-abierto.ts` y `turistas-vista.ts` (una malla por turista, unos 4.500 triángulos).
- `ocupado(sitio, x, z)`: ahí no se siembra nada. `orillasTurismo`: por ahí no ronda ningún animal que ataque (el oso del polo).

**Santuario nuevo**: su entrada en `TURISMO`, `TurismoAbierto` en su escena y `ocupado` en lo que siembre. `application/plan.test.ts` falla si
un escenario no está ni en `TURISMO` ni en `SIN_TURISMO`, si algo roza un edificio o el suelo, o si los turistas pierden el bus o la nave.

## Falta

La lámina de la Terminal y de sus vehículos (de Berón; [pendientes](../pendientes.md) LS49) y las cifras.
