# Omni · Alacena

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/NoEeE4KGtSwqRmesPaqweZ) (versión `1795783245-0646`). No editar a mano: se pisa en cada exportación.

84 boards (cada uno con su par `-oscuro`), 4 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `alacena.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Inventario · claro | 390×844 | [ver](shots/Main.jpg) |
| [Alertas](Alertas.dc.html) | 2 · Alertas · claro | 390×844 | [ver](shots/Alertas.jpg) |
| [Detalle](Detalle.dc.html) | 3 · Detalle del producto · claro | 390×844 | [ver](shots/Detalle.jpg) |
| [Editar](Editar.dc.html) | 4 · Editar producto · claro | 390×844 | [ver](shots/Editar.jpg) |
| [Alta](Alta.dc.html) | 5 · Alta de producto · claro | 390×844 | [ver](shots/Alta.jpg) |
| [Borrar](Borrar.dc.html) | 6 · Eliminar producto · claro | 390×844 | [ver](shots/Borrar.jpg) |
| [Lista](Lista.dc.html) | 7 · Lista de compras · claro | 390×844 | [ver](shots/Lista.jpg) |
| [Generar](Generar.dc.html) | 8 · Generar desde bajo stock · claro | 390×844 | [ver](shots/Generar.jpg) |
| [Agregar-item](Agregar-item.dc.html) | 9 · Agregar a la lista · claro | 390×844 | [ver](shots/Agregar-item.jpg) |
| [Comprado](Comprado.dc.html) | 10 · Marcar como comprado · claro | 390×844 | [ver](shots/Comprado.jpg) |
| [Lista-compartida](Lista-compartida.dc.html) | 11 · Lista vinculada con autoría · claro | 390×844 | [ver](shots/Lista-compartida.jpg) |
| [Detalle-compartido](Detalle-compartido.dc.html) | 12 · Detalle vinculado con autoría · claro | 390×844 | [ver](shots/Detalle-compartido.jpg) |

### Decisiones y notas

#### Inventario y Lista de compras son las dos vistas de la tab Alacena (segmentado arriba). Los 3 contadores salen de GET /pantry/summary y filtran el inventario (bajo stock y por vencer). Producto: GET/POST/PATCH/DELETE /pantry/products; ajuste rápido de cantidad con PATCH quantity. Categorías y unidades son los enums de shared; los nombres en español son propuesta (shared no tiene labels).

#### Cambios en esta página (27/11, según develop@c5a2616)

Inventario, lista de compras y Generar en orden alfabético (#292): español, sin distinguir mayúsculas ni tildes y números en orden natural.

#### Autoría (#223): sin vincular no se muestra nada, igual que hoy. Vinculada: avatar chico en cada ítem de la lista y 'Agregado por' solo en el detalle del producto. Sale de createdById + GET /household (resolveItemAuthor). 'Editado por' no existe en la API: ver Exploraciones.

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-inventario](Web-inventario.dc.html) | Web · Inventario · claro | 1440×980 | [ver](shots/Web-inventario.jpg) |
| [Web-producto](Web-producto.dc.html) | Web · Detalle y edición · claro | 1440×980 | [ver](shots/Web-producto.jpg) |
| [Web-alta](Web-alta.dc.html) | Web · Alta de producto · claro | 1440×980 | [ver](shots/Web-alta.jpg) |
| [Web-lista](Web-lista.dc.html) | Web · Lista de compras · claro | 1440×980 | [ver](shots/Web-lista.jpg) |
| [Web-generar](Web-generar.dc.html) | Web · Generar desde bajo stock · claro | 1440×980 | [ver](shots/Web-generar.jpg) |
| [Web-lista-compartida](Web-lista-compartida.dc.html) | Web · Lista vinculada con autoría · claro | 1440×980 | [ver](shots/Web-lista-compartida.jpg) |
| [Web-borrar](Web-borrar.dc.html) | Web · Eliminar producto · claro | 1440×980 | [ver](shots/Web-borrar.jpg) |
| [Web-comprado](Web-comprado.dc.html) | Web · Marcar como comprado · claro | 1440×980 | [ver](shots/Web-comprado.jpg) |

### Decisiones y notas

#### En web el inventario es una tabla con búsqueda, categoría y los 4 contadores del resumen. Detalle y edición, alta, eliminar y marcar como comprado abren en modal centrado (el equivalente web de la hoja inferior). La lista de compras va en dos columnas (pendientes y comprados). El ítem de Alacena en el navbar hoy está deshabilitado: el diseño lo muestra habilitado.

#### Cambios en esta página (27/11, según develop@c5a2616)

Barra web: Gimnasio, Alacena y Dividir gastos figuran habilitados; siguen como Pronto solo Gastos y PC Control (NAV_REGISTRY).
Inventario y lista de compras en orden alfabético (#292).

## Estados

Filas: Estados y casos borde · mobile · Estados · web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Inventario cargando · claro | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Inventario con error · claro | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-vacia](Est-vacia.dc.html) | Alacena vacía · claro | 390×844 | [ver](shots/Est-vacia.jpg) |
| [Est-filtros](Est-filtros.dc.html) | Sin resultados por filtros · claro | 390×844 | [ver](shots/Est-filtros.jpg) |
| [Est-sin-alertas](Est-sin-alertas.dc.html) | Sin alertas · claro | 390×844 | [ver](shots/Est-sin-alertas.jpg) |
| [Est-lista-carga](Est-lista-carga.dc.html) | Lista cargando · claro | 390×844 | [ver](shots/Est-lista-carga.jpg) |
| [Est-lista-error](Est-lista-error.dc.html) | Lista con error · claro | 390×844 | [ver](shots/Est-lista-error.jpg) |
| [Est-lista-vacia](Est-lista-vacia.dc.html) | Lista vacía · claro | 390×844 | [ver](shots/Est-lista-vacia.jpg) |
| [Est-lista-completa](Est-lista-completa.dc.html) | Todo comprado · claro | 390×844 | [ver](shots/Est-lista-completa.jpg) |
| [Est-generar-vacio](Est-generar-vacio.dc.html) | Generar sin bajo stock · claro | 390×844 | [ver](shots/Est-generar-vacio.jpg) |
| [Est-duplicado](Est-duplicado.dc.html) | Producto duplicado · claro | 390×844 | [ver](shots/Est-duplicado.jpg) |
| [Est-comprar-fallo](Est-comprar-fallo.dc.html) | No se pudo marcar comprado · claro | 390×844 | [ver](shots/Est-comprar-fallo.jpg) |
| [Est-autor-eliminado](Est-autor-eliminado.dc.html) | Autor con cuenta eliminada · claro | 390×844 | [ver](shots/Est-autor-eliminado.jpg) |
| [Est-limpiar](Est-limpiar.dc.html) | Limpiar comprados · claro | 390×844 | [ver](shots/Est-limpiar.jpg) |
| [Web-est-carga](Web-est-carga.dc.html) | Web · Inventario cargando · claro | 1440×980 | [ver](shots/Web-est-carga.jpg) |
| [Web-est-error](Web-est-error.dc.html) | Web · Inventario con error · claro | 1440×980 | [ver](shots/Web-est-error.jpg) |
| [Web-est-vacia](Web-est-vacia.dc.html) | Web · Alacena vacía · claro | 1440×980 | [ver](shots/Web-est-vacia.jpg) |
| [Web-est-lista-vacia](Web-est-lista-vacia.dc.html) | Web · Lista vacía · claro | 1440×980 | [ver](shots/Web-est-lista-vacia.jpg) |

### Decisiones y notas

#### Duplicado: la API responde 409 'Ya existe un producto con ese nombre' (unicidad por hogar y nombre normalizado). Marcar comprado: 400 si falta la categoría de un producto nuevo y 409 si el ítem ya estaba marcado (por ejemplo, lo tildó la otra persona). El aviso global de API despertando no se dibuja en cada pantalla.

## Exploraciones

Filas: Exploraciones · propuestas

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Expl-categorias](Expl-categorias.dc.html) | Propuesta · Agrupar por categoría · claro | 390×844 | [ver](shots/Expl-categorias.jpg) |
| [Expl-vencidos](Expl-vencidos.dc.html) | Propuesta · Producto vencido · claro | 390×844 | [ver](shots/Expl-vencidos.jpg) |
| [Expl-editar-item](Expl-editar-item.dc.html) | Propuesta · Editar o destildar ítem · claro | 390×844 | [ver](shots/Expl-editar-item.jpg) |
| [Expl-escaneo](Expl-escaneo.dc.html) | Propuesta · Escanear código de barras · claro | 390×844 | [ver](shots/Expl-escaneo.jpg) |

### Decisiones y notas

#### Propuesta, no existe en el código: inventario agrupado por categoría, con encabezado por grupo. Usa solo el campo category que ya trae GET /pantry/products.

#### Propuesta, la API no lo cubre: isExpiringSoon solo marca de hoy a 7 días, así que un producto ya vencido no tiene alerta. Habría que exponer un flag o calcularlo en el cliente con expiresAt.

#### Propuesta, requiere API nueva: editar la cantidad de un ítem de la lista y destildar un ítem comprado. Hoy solo existen agregar, tildar como comprado, borrar y limpiar comprados. Destildar tendría que decidir si revierte el stock sumado.

#### Propuesta, la API no lo soporta: alta rápida escaneando el código de barras. Necesitaría un campo barcode y un catálogo para resolver el nombre. Se muestra solo para evaluar si vale la pena.

#### Editado por (#223): la API solo guarda createdById y updatedAt. Para mostrar quién editó por última vez hace falta un updatedById en productos y en ítems. Se decidió no incluirlo en las pantallas.
