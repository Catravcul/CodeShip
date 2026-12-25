# Decisiones de Berón sobre el canon

Respuestas de Berón a las [contradicciones](contradicciones.md). Mandan sobre los maestros donde estos callan o chocan
(jerarquía del [README](README.md): decisiones explícitas del autor primero).

## 2026-12-25 23:12 — combate, unidades y santuarios

> «Los combates cuerpo a cuerpo también involucran hechizos, es así como un humano puede enfrentarse a un dragón solo con
> acciones aparentemente físicas, está documentado que los hechizeros dependiendo de su nivel pueden modificar sus
> propios órganos, células y hasta átomos, de modo que sus capacidades físicas son extraordinarias, hay hechizeros que
> profundizan aquí y se vuelven físicamente muy poderosos, hay otros que se enfocan más en invocaciones y otras cosas y
> su combate entonces trata más de campos de protección, teletransporte, proyectiles, etc; las unidades involucran ambas
> cosas […] todavía no sabemos cuantos hay, los iniciales son los del elemento tierra, antes hablábamos de un solo
> santuario de tierra que era el hielo y se estableció el orden de tierra-agua-aire-fuego-nucleo, luego se agregó el
> espacio y el sol con números temporales, ese orden sigue aplicándose pero ahora puede haber más de un santuario por
> elemento, luego la historia de domenica propondrá su propio orden de que santuarios visita y cuando».

- **D-C1. El combate físico es hechicería.** El «combate físico sin armas» del maestro de la Sabana §09 y los hechizos
  del macrocosmos son lo mismo: el cuerpo a cuerpo usa hechizos. Según su nivel, un hechicero modifica sus propios
  órganos, células y hasta átomos, y por eso un humano puede plantar cara a un dragón con acciones que parecen solo
  físicas. Hay dos inclinaciones:
  - **Cuerpo** (hacia dentro): se transforma y se vuelve físicamente muy poderoso.
  - **Invocación** (hacia fuera): campos de protección, teletransporte, proyectiles, invocaciones.
- **D-C2. Las unidades involucran ambas cosas**: cada unidad combina las dos inclinaciones. Cómo se juntan con los cinco
  niveles y las profesiones del maestro: ver la propuesta de abajo (pendiente de Berón).
- **D-C6. Santuarios por elemento, en orden.** El orden de los elementos es Tierra → Agua → Aire → Fuego → Núcleo, y
  después Espacio y Sol (con números provisionales). Ese orden sigue, pero **puede haber más de un santuario por
  elemento**, y aún no se sabe cuántos habrá. Los primeros son los de Tierra. La historia de Doménica propondrá su
  propio orden de visita y cuándo.
- **D-C7. El hielo es Tierra.** Al principio, el único santuario de Tierra era el del hielo; Sabana, Amazonia y el
  glaciar son santuarios de Tierra, y el glaciar sigue en el 1.

## 2026-12-25 23:14 — recursos

> Al proponerle pasar a los cinco recursos del maestro de la Sabana: «Sí, nuestro sistema era más antiguo».

- **D-C3.** El macrocosmos usa biomasa, materia técnica, energía, alimentos y conocimiento (Sabana §07); el agua es
  un sistema secundario y el tope de población lo suben las Residencias (SAB-004). Aplicado en
  `src/modules/macrocosmos/` y [../design/macrocosmos.md](../design/macrocosmos.md) §3.
- Criterio que se desprende: donde el sistema del juego es más antiguo que el maestro, se propone adoptar el maestro.

## 2026-12-25 23:19 — unidades

> A la propuesta de que cada unidad tenga nivel, profesión y estilo de combate repartido entre cuerpo e invocación
> («un guerrero sería 80 % cuerpo y 20 % invocación»): «Sí».

- **D-C2b.** Cada unidad = **nivel** × **profesión** × **inclinación**:

| Rasgo | Qué decide | Valores |
|---|---|---|
| **Nivel** | Su rango, su potencia y su tope: quién es | 1 fauna en forma humana, 2 maestros, 3 emblemas, 4 guardián y barrera, 5 héroes |
| **Profesión** (maestro Sabana §09) | Su papel fuera del combate | constructor, agricultor, científico, ingeniero, guerrero, estratega, médico, explorador, piloto, especialista en simbiosis |
| **Inclinación** (D-C1) | Cómo combate | reparto entre cuerpo e invocación que suma 100 % (guerrero 80/20, científico 20/80…) |

  La profesión da el reparto de partida y el nivel su potencia; con la experiencia, héroes y maestros pueden inclinarse
  más hacia un lado. El gimnasio refuerza el cuerpo y la sala de yoga las invocaciones. Aplicado en
  `src/modules/macrocosmos/` (`PROFESIONES`, `COMBATE`, `inclinacion`, `ataque`, `inclinar`) y en
  [../design/macrocosmos.md](../design/macrocosmos.md) §4.
