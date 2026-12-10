# Omni · Inicio

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/WFjcPzKkX5L65Ew6QEZkNj) (versión `1795783250-8285`). No editar a mano: se pisa en cada exportación.

30 boards (cada uno con su par `-oscuro`), 5 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Inicio con efemérides · claro | 390×844 | [ver](shots/Main.jpg) |
| [Vacio](Vacio.dc.html) | 2 · Sin efemérides hoy · claro | 390×844 | [ver](shots/Vacio.jpg) |

### Decisiones y notas

#### Cambios en esta página (27/11, según develop@c5a2616)

Inicio según el código: debajo del saludo y las efemérides van Clima (#58) y "Seguís viendo", fijos. Se sacaron "Tus widgets", Editar y la hoja "Qué ver en Inicio" (pasaron a la página Propuesta). Cada efeméride dura 5 s (#293).

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-inicio](Web-inicio.dc.html) | Web · Inicio · claro | 1440×980 | [ver](shots/Web-inicio.jpg) |
| [Est-web-clima](Est-web-clima.dc.html) | Web · ubicación bloqueada y nada en curso · claro | 1440×980 | [ver](shots/Est-web-clima.jpg) |

### Decisiones y notas

#### Cambios en esta página (27/11, según develop@c5a2616)

El Clima va al lado de las efemérides, dentro de la card del saludo. Se sacaron "Tus widgets" y Personalizar. Efemérides de 5 s. Barra web: Gimnasio, Alacena y Dividir gastos habilitados.

## Estados

Filas: Estados y casos borde

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando · claro | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Error de efemérides · claro | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando · claro | 390×844 | [ver](shots/Est-despertando.jpg) |
| [Est-una](Est-una.dc.html) | Una sola efeméride (sin carrusel) · claro | 390×844 | [ver](shots/Est-una.jpg) |
| [Est-clima-ubicacion](Est-clima-ubicacion.dc.html) | Clima sin ubicación · claro | 390×844 | [ver](shots/Est-clima-ubicacion.jpg) |
| [Est-clima-error](Est-clima-error.dc.html) | Clima y lista con error · claro | 390×844 | [ver](shots/Est-clima-error.jpg) |
| [Est-curso-vacio](Est-curso-vacio.dc.html) | Nada en curso y clima desactualizado · claro | 390×844 | [ver](shots/Est-curso-vacio.jpg) |

### Decisiones y notas

#### Cambios en esta página (27/11, según develop@c5a2616)

Los estados muestran el Inicio completo. Mesas nuevas: clima sin ubicación, clima y lista con error, nada en curso y último dato del clima. La ubicación bloqueada de web está en la página Web.

## Propuesta: personalizar (#190, #191)

Filas: Propuesta

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Prop-widgets](Prop-widgets.dc.html) | Propuesta · mobile · claro | 390×844 | [ver](shots/Prop-widgets.jpg) |
| [Prop-web-widgets](Prop-web-widgets.dc.html) | Propuesta · web · claro | 1440×980 | [ver](shots/Prop-web-widgets.jpg) |

### Decisiones y notas

#### No está en el código: es el diseño de "Tus widgets" y "Qué ver en Inicio" que estaba en las mesas principales, guardado para #190 y #191. No incluye todavía el widget Juntadas activas ni el interruptor del Clima.

## Widgets del celular

Filas: Widgets del celular

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Wid-home](Wid-home.dc.html) | Inicio del celular · claro | 390×844 | [ver](shots/Wid-home.jpg) |
| [Wid-catalogo](Wid-catalogo.dc.html) | Catálogo de widgets · claro | 840×1080 | [ver](shots/Wid-catalogo.jpg) |

### Decisiones y notas

#### Ideas para cuando llegue cada módulo

Gimnasio: la rutina de hoy y la racha de la semana. Toque: empieza la rutina.

Alacena: lo que vence esta semana, con cantidad.

Gastos: lo gastado en el mes. Toque: agrega un gasto.

PC Control: encender o apagar la PC con un toque, con su estado.

#### Otros formatos

Atajos al mantener apretado el ícono de Omni: Agregar gasto, Nueva juntada y Buscar en Media.

Pantalla de bloqueo: solo el monto de Te deben.

Ajustes rápidos: un mosaico para Agregar gasto.
