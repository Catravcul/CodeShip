# El duelo amistoso: superar a las criaturas poderosas jugando con ellas

> Berón, 2026-12-07 16:30: «un ejemplo era sanctuary1, donde se va de jugar con los osos polares de modo que ellos
> aplican toda su fuerza y el jugador con los hechizos logra dominar a los animales resistiendo sus ataques y
> devolviéndoles respuestas amistosas, como jugar con un gatito: se le alienta a cazar la mano, se esquiva o bloquea sus
> ataques y se le devuelven caricias o juegos o bromas, también se reciben voluntariamente algunos ataques para que el
> gatito pueda liberar su deseo de atinar y no se frustre, y se le alaba y engrandece además de ofrecerle premios
> comestibles, pues el objetivo en cierta forma es ayudarle a que se desarrolle… con los insectos gigantes de sanctuary3
> sería igual: en el duelo el jugador debe poder bloquear, esquivar y recibir los ataques/hechizos y responder de forma
> amigable».

![El avispón en su puesto a talla humana; el aviso de su ataque; ella esquiva; vinculado: «Insectos superados 1/17»; el santuario 4 abierto](../screenshots/s3t21-encargados-duelo.jpg)

**Para qué.** Para pasar de un santuario al siguiente hay que superar a sus criaturas más poderosas
([santuario-espacial.md](santuario-espacial.md) §10); superarlas no es vencerlas, es **jugar con ellas hasta que
descarguen su fuerza, satisfechas y vinculadas**. Es un sistema común a todos los santuarios: el 3 lo usa con sus 17
insectos gigantes ([santuario3-puestos.md](santuario3-puestos.md) «Encargados»); el 1 lo usará con los osos polares
(pendiente, en el plan). No es el duelo mental del espacio (`mind-duel`, retos de código con un asteroide).

**De Cold Sanctuary** (solo lectura, `docs/sistemas/world-topology-and-planes.md` §4.1 «Combate como juego»): no se
quita vida sino **tensión**; al descargarla la criatura queda serena; con más **excitación** descarga antes pero **pierde
el control de su fuerza** y golpea más fuerte («hay que jugar el ritmo y esquivar, no solo tapear»); el juego se
**desbloquea** con el vínculo (en el santuario 3, superar antes el reto de su puesto); y al terminar se la cuida (los
premios comestibles). El vínculo y la satisfacción vienen de `bond-activity-system.md`.

## El dominio (`src/modules/duelo-amistoso/domain/duelo.ts`)

`DueloAmistoso(criatura, jugador?, seed?)`, puro y determinista: `tick(dt)` corre su reloj (avisa el siguiente ataque y
golpea el que no se respondió), `actuar(accion)` responde, `estado`, `ataque` (el que carga y cuánto le queda),
`resultado`.

| Qué | Cómo |
| --- | --- |
| La criatura (`CriaturaDuelo`) | su **tensión** (1 = corriente; las poderosas, más), su **ritmo** (s de calma entre ataques), su **paciencia** y sus **ataques**: golpes (se bloquean o se esquivan) y hechizos (solo se esquivan), cada uno con su **fuerza**, su **aviso** (s para responder: se le ve cargarlo), su **lado** (izquierda, derecha o de frente) y su gesto |
| Defensa (con un ataque en el aire) | **bloquear** (un golpe; amortigua el 90 %), **esquivar** a la izquierda o a la derecha (hacia el otro lado del que viene; de frente vale cualquiera), **recibir a propósito** (la mitad del daño: atina, baja mucho su frustración y sube el vínculo). Sin respuesta a tiempo golpea **sin control** (×1,3) |
| Cariño (entre ataques) | **caricia** (calma; harta si está muy frustrada), **juego** (moverle la mano para que la cace: la excita y descarga), **broma**, **alabar** (baja la frustración), **premio** comestible (3 por duelo). Repetir la misma seguida vale la mitad cada vez |
| Frustración | sube con cada ataque que no atina (÷ paciencia), baja al atinar, al recibir y con alabanzas, bromas y premios; a 1 **se frustra y se va** |
| Excitación | sube con cada ataque y con el juego: descarga más deprisa, ataca antes (hasta un 40 %) y golpea más fuerte |
| Fin | **vinculada** (gana): tensión 0 con el vínculo en el umbral (0,8); **cansada**: tensión 0 sin vínculo (se interrumpe, se repite); **agotada**: sin energía; **frustrada** |

Los números son nuestros (licencia de juego, `REGLAS`), para que un duelo dure de medio minuto a dos y haya que mezclar
defensa y cariño. Prueba: `duelo.test.ts` (avisa y golpea sin control; bloquear, esquivar al otro lado, los hechizos no se
bloquean; la frustración y recibir a propósito; las respuestas amistosas y los premios contados; repetir aburre; la
excitación; ganar vinculada; agotada, frustrada y cansada; determinista).

## La pantalla y el mando (`src/ui/duelo-view.ts`)

Arriba, con quién y cuatro barras: **tu energía**, **su tensión**, **frustración** y **vínculo** (con la marca del
umbral), lo último que pasó y los premios. En medio, en rojo, el **aviso**: el ataque, por dónde viene, qué se puede hacer
y una barra con el tiempo que queda. Al acabar, el resultado con «Continuar»; la × deja el duelo. Los botones son los del
**mando** ([reglas.md](reglas.md) §5.1, 44 px; quien abre el duelo lo toma con `GamePad.use`):

| Botón | Acción |
| --- | --- |
| B | Bloquear |
| ◀ / ▶ | Esquivar a la izquierda / a la derecha |
| A | Recibir a propósito |
| Y | Caricia |
| X | Jugar (moverle la mano) |
| L | Broma |
| R | Alabar |
| ZR | Premio |

**Las animaciones** (santuario 3): frente a frente a 2,4 m, la cámara de lado (el mando de la cámara gira alrededor). El
insecto-humano carga cada ataque con su gesto (`coger`, `virabhadrasana-1`, `volar`, `senalar`…) y se lanza hacia ella al
golpear; ella esquiva dando un paso al lado, se protege (`brace`), abre los brazos al recibir, tiende la mano en la caricia
y el premio, levanta los brazos al alabar y se tambalea si la alcanzan.

## Santuario 3: un duelo por insecto (`aerial-sanctuary/data/duelos-insectos.ts`)

Cada uno con dos golpes de lo que su especie hace (la patada de salto de la langosta, los brazos raptores de la mantis,
la bola de élitros de la mariquita…) y su **hechizo propio** (el de [santuario3-puestos.md](santuario3-puestos.md)
«Encargados»), que solo se esquiva. Su fuerza y su tensión crecen con su estatura (de la mosca de la fruta a la mantis);
su ritmo y su paciencia son su estilo. Se le reta en su puesto mientras está de turno («Duelo amistoso» en la tarjeta),
cuando ella ya superó el reto de ese puesto. Vinculado, le enseña su hechizo y cuenta en **«Insectos superados n/17»**
(tarjeta, Misiones, Personajes); con los 17 se abre el santuario 4 (los colosales, el pulpo y la abeja de la celda, no
cuentan). Se guarda en la partida (`insectos` del estado del 3, `saves/domain/aerial-state.ts`), y la pantalla de inicio
lo dice en la tarjeta del 4 (`levelChoices(…, opened)`).

## Pendiente

- El santuario 1: los osos polares con este mismo dominio (sus ataques, su tensión mayor y su paciencia).
- Los hechizos aprendidos van al **grimorio** (T23, [grimorio.md](grimorio.md)) y se lanzan desde el mando, pero aún no
  hacen nada en el duelo: usarlos como respuestas (Cold Sanctuary: «el jugador con los hechizos logra dominar a los
  animales»).
- Golpes con «lado arriba» (agacharse) y combos; la energía de partida desde la Forma de la tripulación.
