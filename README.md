# Charlote's Room

Web de minijuegos en pixel art, en catalán, hecha como regalo para Carlota
(en la web se la llama siempre por sus apodos: **My Darliing**, **Charlote** y **Mi niñaa**).

## Cómo abrirla

Abre `index.html` con doble clic. Cada juego guarda su partida solo en el navegador.

Para que la portada muestre el progreso de todos los juegos en cualquier navegador,
lo mejor es servirla desde un servidor (o subirla a un hosting estático):

```
python -m http.server 8765
```

y abrir http://localhost:8765

## Juegos

| Carpeta | Nombre en la web | Tipo |
|---|---|---|
| `games/jardin` | **El jardí de Charlote** | Gestión relajante con 24 plantas reales (19 flores + 5 de huerto). Riego, crecimiento aunque el juego esté cerrado, tiempo meteorológico, día y noche según la hora real, caracoles, pedidos de vecinos, tienda, objetos (aspersor, rusc, compostador, espantaocells) y herbario con datos reales de cada planta. |
| `games/profundis` | **Profundis** | Incremental / idle de minería: picar, contratar, vetas doradas, estratos, renacer y reliquias. |
| `games/gemas` | **Cofre de Gemmes** | Puzzle de juntar 3 con gemas especiales (rayo, bomba, arco iris), objetivos y 3 estrellas por nivel. |
| `games/oleadas` | **Nit de Plagues** | Roguelite de oleadas: WASD para moverse, armas automáticas, mejoras al subir de nivel, jefes y 10 minutos hasta el amanecer. Mejoras permanentes con pétalos. |

## La habitación

La escena de la portada es interactiva (`portal/portal.js`, sección «Habitació interactiva»):
Magí (negro, collar rojo) y Oreo (blanco y negro, collar azul) duermen en la alfombra con su placa;
al tocarlos se despiertan, maúllan y cuentan las moixaines. También responden el ordenador (cambia de
juego y lo resalta), el cuadro del corazón (abre la carta), el flexo, la ventana, las llumetes y la planta.

## Contraseña

Todas las páginas cargan `shared/gate.js` en el `<head>`, que tapa la web hasta escribir la contraseña
(no distingue mayúsculas ni espacios). En el código solo hay un hash de la contraseña, no la contraseña.
Una vez escrita, el navegador la recuerda. Es un candado de navegador, no una protección real:
el repositorio es público y alguien con conocimientos podría saltárselo.

Para cambiarla, calcula el hash nuevo con la función `cyrb53` de `gate.js` (semilla 2026, texto en
minúsculas y sin espacios) y sustituye la constante `HASH`.

## Carta de bienvenida y sincronización

- Al entrar en la portada aparece un sobre con una carta para My Darliing (una vez por visita).
  Se puede releer con el botón **LA TEVA CARTA** del pie de página. El texto está en `index.html`.
- El botón **SINCRONITZA** crea un código comprimido (y un enlace `#sync=...`) con todas las partidas.
  Al abrir el enlace o pegar el código en otro navegador, pregunta y las carga. No usa ningún servidor:
  el código es una foto de las partidas en ese momento, así que hay que generarlo de nuevo cada vez
  que se quiera pasar el progreso de un aparato a otro. Lógica en `portal/sync.js`.

## Estructura

```
index.html            portada (habitación animada + fichas de juegos)
portal/               estilos y lógica de la portada
shared/pixel.css      estilos pixel comunes (cajas, botones, avisos, ventanas)
shared/pixel.js       sprites como texto, formato de números, guardado y sonido chiptune
shared/ui.js          tooltip, avisos y ventanas modales
games/<juego>/        cada juego con su HTML, CSS y JS
```

## Personalizar

- **Plantas del jardín**: `games/jardin/js/plants.js` (nombre, nivel, precios, tiempos, agua, dato curioso y sprite).
- **Apodos**: los mensajes con apodos están en `games/jardin/js/game.js` (constante `NICKS`),
  `games/gemas/gemas.js` (mensaje al ganar), `games/profundis/js/game.js` (bienvenida) e `index.html`.
- **Dificultad**: `games/profundis/js/data.js`, `levelCfg` en `games/gemas/gemas.js` y las tablas
  `WEAPONS` / `ENEMY` en `games/oleadas/oleadas.js`.
- Los sprites se dibujan como filas de texto: cada letra es un color de la paleta `PAL` de `shared/pixel.js`.
