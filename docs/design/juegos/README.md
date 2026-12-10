# Omni · Juegos

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/LuYLSkcxiQJwgh7wsXDtEj) (versión `1796907651-3218`). No editar a mano: se pisa en cada exportación.

58 boards (cada uno con su par `-oscuro`), 3 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `juegos.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Biblioteca, estado, horas y borrar · Agregar y navegación

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | Mis juegos | 390×844 | [ver](shots/Main.jpg) |
| [Estado](Estado.dc.html) | Cambiar estado | 390×844 | [ver](shots/Estado.jpg) |
| [Detalle](Detalle.dc.html) | Detalle del juego | 390×844 | [ver](shots/Detalle.jpg) |
| [Horas](Horas.dc.html) | Cargar horas | 390×844 | [ver](shots/Horas.jpg) |
| [Borrar](Borrar.dc.html) | Eliminar de la biblioteca | 390×844 | [ver](shots/Borrar.jpg) |
| [Eliminado](Eliminado.dc.html) | Juego eliminado | 390×844 | [ver](shots/Eliminado.jpg) |
| [Agregar](Agregar.dc.html) | Agregar desde el catálogo | 390×844 | [ver](shots/Agregar.jpg) |
| [Agregar-manual](Agregar-manual.dc.html) | Cargar a mano | 390×844 | [ver](shots/Agregar-manual.jpg) |
| [Agregado](Agregado.dc.html) | Juego agregado | 390×844 | [ver](shots/Agregado.jpg) |
| [Mas](Mas.dc.html) | Más → Juegos | 390×844 | [ver](shots/Mas.jpg) |

### Decisiones y notas

#### Omni · Juegos (MVP)

No hay API ni issues todavía: el alcance sale de la idea de Leandro y sus respuestas (un game tracker dentro de Omni) y copia los patrones de Media y Comidas. Las decisiones de alcance están confirmadas por Leandro (10/12/2026). Datos de ejemplo: Ana Gómez.

#### Biblioteca (Mis juegos)

Pantalla de stack: se entra desde Más con Volver (como Comidas), no es tab. Encabezado con cantidad de juegos y horas totales. Búsqueda por título + Select de plataforma en una card y filtro por estado en chips con contador (Todos · Jugando · Pendiente · Terminado). Tres estados, sin Abandonado: Confirmado por Leandro. Orden alfabético como Media (#292): Confirmado por Leandro.

#### Estado y horas

Tocar la pill abre la hoja Cambiar estado (Pendiente, Jugando o Terminado; se cierra al elegir y avisa Estado actualizado). Tocar el título abre el Detalle. Horas jugadas = total acumulado cargado a mano, entero de 0 a 9999 (stepper + +1/+2/+5): Confirmado por Leandro.

#### Fechas y borrar

El Detalle muestra Agregado, Empezado (primera vez en Jugando) y Terminado (al pasar a Terminado). Las fechas se registran solas y no se editan: Confirmado por Leandro. Eliminar pide confirm con lo que se pierde (las horas). Tras borrar vuelve a la lista con el aviso Juego eliminado.

#### Agregar juego

Hoja con búsqueda en el catálogo de IGDB (Twitch) a través de la API de Omni, que consulta IGDB del lado del servidor: portada, año y plataformas. Al elegir un resultado, el Select de plataforma se limita a las del juego. Estado inicial Pendiente / Jugando / Terminado. Si IGDB falla, error con Reintentar y salida a carga manual. Catálogo IGDB + carga manual de respaldo: Confirmado por Leandro.

#### Carga manual

Si el juego no aparece, «Cargalo a mano»: título (obligatorio, máx. 120), plataforma, estado y horas opcionales; sin portada. Entra en el MVP: Confirmado por Leandro. Un registro por juego: agregarlo de nuevo responde 409 Este juego ya está en tu biblioteca, Confirmado por Leandro.

#### Navegación

Nueva entrada del registro: games → «Juegos», path /games, después de Comidas en MAIN_NAV_ORDER, ícono gamepad de Phosphor. En mobile vive en Más; hasta que el PR lo habilite figura «Pronto» / «Próximamente»: Confirmado por Leandro. Comidas sigue Pronto según el registro de origin/develop.

## Web

Filas: Biblioteca y agregar · Detalle, borrar y avisos

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [W-main](W-main.dc.html) | Web · Mis juegos | 1440×1220 | [ver](shots/W-main.jpg) |
| [W-agregar](W-agregar.dc.html) | Web · Agregar juego | 1440×1220 | [ver](shots/W-agregar.jpg) |
| [W-manual](W-manual.dc.html) | Web · Cargar a mano | 1440×1220 | [ver](shots/W-manual.jpg) |
| [W-detalle](W-detalle.dc.html) | Web · Detalle del juego | 1440×1220 | [ver](shots/W-detalle.jpg) |
| [W-borrar](W-borrar.dc.html) | Web · Eliminar juego | 1440×1220 | [ver](shots/W-borrar.jpg) |
| [W-agregado](W-agregado.dc.html) | Web · Avisos de éxito | 1440×1220 | [ver](shots/W-agregado.jpg) |

### Decisiones y notas

#### Web

Grilla de portadas (auto-fill, mínimo 180 px) con plataforma, horas y Select de estado por tarjeta (avisa Estado actualizado). Arriba, cuatro números: Jugando, Pendientes, Terminados y Horas totales (decisión derivada de sacar Abandonado). Toolbar: búsqueda, plataforma y estado en segmented. Agregar abre un modal con el buscador de IGDB como dropdown; «Cargalo a mano» cambia el modal a la carga manual con Volver a buscar.

#### Alcance web

Solo grilla (sin vista Lista) y los cuatro números arriba en el MVP: Confirmado por Leandro. Horas por semana y la estimación para terminar el backlog quedan para una etapa siguiente.

#### Detalle web

Modal (no ruta propia) con estado, plataforma y horas editables; Guardar aplica todo junto. Eliminar abre el alertdialog con el mismo texto que mobile. Modal en vez de ruta: Confirmado por Leandro.

## Estados

Filas: Lista: carga, error, vacía, filtros y servidor · Agregar y detalle: catálogo, 409, horas y 404 · Web: vacía, error y carga

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando la biblioteca | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Error al cargar | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-vacia](Est-vacia.dc.html) | Biblioteca vacía | 390×844 | [ver](shots/Est-vacia.jpg) |
| [Est-filtros](Est-filtros.dc.html) | Sin resultados por filtros | 390×844 | [ver](shots/Est-filtros.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando | 390×844 | [ver](shots/Est-despertando.jpg) |
| [Est-catalogo](Est-catalogo.dc.html) | El catálogo no responde | 390×844 | [ver](shots/Est-catalogo.jpg) |
| [Est-sin-resultados](Est-sin-resultados.dc.html) | Sin resultados en el catálogo | 390×844 | [ver](shots/Est-sin-resultados.jpg) |
| [Est-duplicado](Est-duplicado.dc.html) | Juego duplicado (409) | 390×844 | [ver](shots/Est-duplicado.jpg) |
| [Est-horas](Est-horas.dc.html) | Horas inválidas | 390×844 | [ver](shots/Est-horas.jpg) |
| [Est-404](Est-404.dc.html) | El juego ya no existe (404) | 390×844 | [ver](shots/Est-404.jpg) |
| [W-est-vacia](W-est-vacia.dc.html) | Web · Biblioteca vacía | 1440×980 | [ver](shots/W-est-vacia.jpg) |
| [W-est-error](W-est-error.dc.html) | Web · Error al cargar | 1440×980 | [ver](shots/W-est-error.jpg) |
| [W-est-carga](W-est-carga.dc.html) | Web · Cargando + API despertando | 1440×980 | [ver](shots/W-est-carga.jpg) |

### Decisiones y notas

#### Estados de la lista

LoadingState con skeleton; ErrorState con Reintentar (el error de SWR siempre se muestra, nunca como vacío); EmptyState con Agregar juego; sin resultados por filtros con Limpiar filtros. Server-wake: banner info arriba, como en el resto de Omni.

#### Errores de agregar y detalle

IGDB caído: error dentro de la hoja con Reintentar y salida a carga manual. Sin resultados: invita a cargarlo a mano. Duplicado: la API responde 409 Este juego ya está en tu biblioteca (banner arriba, Agregar deshabilitado). Horas fuera de rango: Ingresá un número entero entre 0 y 9999. 404: el juego se borró desde otro dispositivo. Textos propuestos: Confirmado por Leandro.
