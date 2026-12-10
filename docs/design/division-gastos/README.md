# Omni · División de gastos

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/T15fsZDQX4aasss1MLLUjF) (versión `1795783209-37c5`). No editar a mano: se pisa en cada exportación.

56 boards (cada uno con su par `-oscuro`), 4 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Juntadas · claro | 390×844 | [ver](shots/Main.jpg) |
| [Nueva](Nueva.dc.html) | 2 · Nueva juntada · claro | 390×844 | [ver](shots/Nueva.jpg) |
| [Creada](Creada.dc.html) | 3 · Recién creada · claro | 390×844 | [ver](shots/Creada.jpg) |
| [Feed](Feed.dc.html) | 4 · Feed · claro | 390×844 | [ver](shots/Feed.jpg) |
| [Gasto](Gasto.dc.html) | 5 · Agregar gasto · claro | 390×844 | [ver](shots/Gasto.jpg) |
| [Saldar](Saldar.dc.html) | 6 · Saldar cuentas · claro | 390×844 | [ver](shots/Saldar.jpg) |
| [Saldada](Saldada.dc.html) | 7 · Saldada · claro | 390×844 | [ver](shots/Saldada.jpg) |
| [Amigos](Amigos.dc.html) | 8 · Amigos · claro | 390×844 | [ver](shots/Amigos.jpg) |

### Decisiones y notas

#### Confirmado por Leandro (25/11/2026)

Navegación: Juntadas vive dentro de las tabs, con "Más" activo. Feed, Saldada y Amigos son pantallas con Volver, sin tab bar.

Es módulo sensible: pide huella o rostro si está activada.

Montos con centavos, como la web (formatMoney): "$9.000,00". Los boards los muestran abreviados.

#### Cambios en esta página

· Amigos: alta con Nombre y Alias (obligatorio en la API), estado sin cantidad de juntadas ("Al día", "Debe $X", "Le deben $X") y el lápiz abre la hoja de edición.
· Nueva juntada: "Otra" y "Amigo nuevo" abren campos en la misma hoja.
· Agregar gasto: una sola línea "Se divide entre…", bajo los chips.
· Feed: tocar la burbuja abre las opciones del gasto.
· Saldada: suma el menú ⋯.

#### Carga rápida (un solo campo)

El número inicial es el monto (acepta 27.000,50) y el resto es el detalle: "27000 Bebidas". Se envía desde el teclado. El + abre la hoja completa con eso ya cargado. Se divide siempre entre todos.

Sin marcar pagos por transferencia: paridad con web. Compartir usa el Share nativo con nombre, fecha, total y transferencias.

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-juntada](Web-juntada.dc.html) | Web · Juntada · claro | 1440×980 | [ver](shots/Web-juntada.jpg) |
| [Web-nueva](Web-nueva.dc.html) | Web · Nueva juntada · claro | 1440×980 | [ver](shots/Web-nueva.jpg) |
| [Web-amigos](Web-amigos.dc.html) | Web · Amigos guardados · claro | 1440×980 | [ver](shots/Web-amigos.jpg) |

### Decisiones y notas

#### Cambios en esta página (27/11, según develop@c5a2616)

Barra web: Gimnasio, Alacena y Dividir gastos habilitados; siguen como Pronto solo Gastos y PC Control.

## Estados

Filas: Estados y casos borde

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando · claro | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Error · claro | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando · claro | 390×844 | [ver](shots/Est-despertando.jpg) |
| [Est-borrar](Est-borrar.dc.html) | Borrar gasto · claro | 390×844 | [ver](shots/Est-borrar.jpg) |
| [Est-solo](Est-solo.dc.html) | Juntada sin participantes · claro | 390×844 | [ver](shots/Est-solo.jpg) |
| [Est-sin-personas](Est-sin-personas.dc.html) | Gasto sin personas · claro | 390×844 | [ver](shots/Est-sin-personas.jpg) |

### Decisiones y notas

#### Juntada con una sola persona (juntadas viejas)

Sin botón "Agregar participantes": la API no permite sumar gente a una juntada creada. Solo el aviso, como la web, y sin carga de gastos.

Confirmado por Leandro (25/11/2026).

## Flujos mobile

Filas: Flujos mobile · fila 1 · Flujos mobile · fila 2

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-sin-juntadas](Est-sin-juntadas.dc.html) | Sin juntadas · claro | 390×844 | [ver](shots/Est-sin-juntadas.jpg) |
| [Est-fecha](Est-fecha.dc.html) | Nueva juntada · otra fecha · claro | 390×844 | [ver](shots/Est-fecha.jpg) |
| [Est-amigo-nuevo](Est-amigo-nuevo.dc.html) | Nueva juntada · amigo nuevo · claro | 390×844 | [ver](shots/Est-amigo-nuevo.jpg) |
| [Est-menu](Est-menu.dc.html) | Opciones de la juntada · claro | 390×844 | [ver](shots/Est-menu.jpg) |
| [Est-borrar-juntada](Est-borrar-juntada.dc.html) | Borrar juntada · claro | 390×844 | [ver](shots/Est-borrar-juntada.jpg) |
| [Est-gasto-menu](Est-gasto-menu.dc.html) | Opciones del gasto · claro | 390×844 | [ver](shots/Est-gasto-menu.jpg) |
| [Est-gasto-error](Est-gasto-error.dc.html) | Error al agregar un gasto · claro | 390×844 | [ver](shots/Est-gasto-error.jpg) |
| [Est-carga-rapida-error](Est-carga-rapida-error.dc.html) | Error en la carga rápida · claro | 390×844 | [ver](shots/Est-carga-rapida-error.jpg) |
| [Amigos-editar](Amigos-editar.dc.html) | Editar amigo · claro | 390×844 | [ver](shots/Amigos-editar.jpg) |
| [Amigos-borrar](Amigos-borrar.dc.html) | Borrar amigo · claro | 390×844 | [ver](shots/Amigos-borrar.jpg) |
| [Amigos-vacio](Amigos-vacio.dc.html) | Sin amigos · claro | 390×844 | [ver](shots/Amigos-vacio.jpg) |

### Decisiones y notas

#### Nueva juntada

Fecha: Hoy, Ayer u Otra. "Otra" muestra un campo dd/mm/aaaa con máscara; errores: "Ingresá una fecha válida" y "La fecha no puede ser futura".

"Amigo nuevo" agrega por nombre solo a esta juntada (no se guarda como amigo), como la web. Chip con X para quitarlo.

Errores: "Ingresá un nombre" y "Agregá al menos un participante".

#### Menús y confirmaciones

⋯ de la juntada (también saldada): solo "Eliminar juntada", con confirmación; al borrar vuelve a Juntadas.

Tocar un gasto: "Eliminar gasto" y confirmación. En una juntada saldada las burbujas no responden.

#### Errores al agregar

En la hoja: banner con el mensaje de la API (o "No se pudo agregar el gasto") y no se pierde lo escrito.

En la carga rápida: toast de error y el texto queda en el campo.

#### Amigos

Editar y eliminar viven en la hoja del lápiz. "Guardar cambios" arranca deshabilitado. Eliminar un amigo no borra su participación en juntadas pasadas.

El saldo es contra el grupo en las juntadas activas, no contra vos.
