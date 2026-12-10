# Omni · Media

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/45koqUdjjThdptGn55TwF2) (versión `1795783237-e6e2`). No editar a mano: se pisa en cada exportación.

30 boards (cada uno con su par `-oscuro`), 4 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `media.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Mi lista · claro | 390×844 | [ver](shots/Main.jpg) |
| [Estado](Estado.dc.html) | 2 · Cambiar estado · claro | 390×844 | [ver](shots/Estado.jpg) |
| [Agregar](Agregar.dc.html) | 3 · Agregar desde TMDB · claro | 390×844 | [ver](shots/Agregar.jpg) |
| [Borrar](Borrar.dc.html) | 4 · Eliminar de la lista · claro | 390×844 | [ver](shots/Borrar.jpg) |
| [Expl-grilla](Expl-grilla.dc.html) | 5 · Mi lista en grilla · claro | 390×844 | [ver](shots/Expl-grilla.jpg) |

### Decisiones y notas

#### Mi lista: búsqueda por título y tipo en una card, estado debajo (Todos · Pendiente · Viendo · Vista). Tocar la pill abre Cambiar estado; el tacho pide confirmación (¿Eliminar? · Esta acción no se puede deshacer.). El botón flotante abre Agregar desde TMDB.

#### Cambios en esta página (27/11, según develop@c5a2616)

Lista en orden alfabético (#292). El encabezado suma el selector Lista / Grilla (#237) y la grilla, que estaba como propuesta en Exploraciones, pasa a ser la mesa 5. El título es "Películas y series".

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-media](Web-media.dc.html) | Web · Películas y Series · claro | 1440×980 | [ver](shots/Web-media.jpg) |
| [Web-agregar](Web-agregar.dc.html) | Web · Agregar película / serie · claro | 1440×980 | [ver](shots/Web-agregar.jpg) |

### Decisiones y notas

#### En web la vista por defecto es la grilla (3 columnas, 4 desde lg en el código; el canvas usa columnas auto-fill de 232 px mínimo) y el control Grilla/Lista solo aparece desde sm. El estado se cambia con un Select por ítem y avisa Estado actualizado. Eliminar abre el confirm ¿Eliminar?.

#### Cambios en esta página (27/11, según develop@c5a2616)

Barra web: Gimnasio, Alacena y Dividir gastos habilitados. Lista en orden alfabético (#292).

## Estados

Filas: Estados y casos borde

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando la lista · claro | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Error al cargar · claro | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-vacia](Est-vacia.dc.html) | Lista vacía · claro | 390×844 | [ver](shots/Est-vacia.jpg) |
| [Est-filtros](Est-filtros.dc.html) | Sin resultados por filtros · claro | 390×844 | [ver](shots/Est-filtros.jpg) |
| [Est-tmdb](Est-tmdb.dc.html) | TMDB no responde · claro | 390×844 | [ver](shots/Est-tmdb.jpg) |
| [Est-duplicado](Est-duplicado.dc.html) | Título duplicado · claro | 390×844 | [ver](shots/Est-duplicado.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando · claro | 390×844 | [ver](shots/Est-despertando.jpg) |

### Decisiones y notas

#### TMDB no responde: web y mobile muestran el error No se pudo buscar en TMDB con Reintentar dentro del modal o sheet. Duplicado: la API responde 409 Este elemento ya está en tu lista (por ejemplo, si se agregó desde otro dispositivo).

## Lista compartida (#224)

Filas: Lista compartida entre dos personas (#224)

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Compartida-web](Compartida-web.dc.html) | Web · Lista compartida · claro y oscuro | 1440×2040 | [ver](shots/Compartida-web.jpg) |
| [Compartida-mobile](Compartida-mobile.dc.html) | Mobile · Lista compartida · claro y oscuro | 860×844 | [ver](shots/Compartida-mobile.jpg) |

### Decisiones y notas

#### Cada ítem muestra quién lo agregó (Vos, el nombre de la pareja o Cuenta eliminada). La lista revalida al enfocar y se refresca cada 20 s mientras la pantalla está visible. Los estados vacío, carga y error son los de Mi lista.
