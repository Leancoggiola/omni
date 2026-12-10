# Omni · Gastos personales

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/CouSjiCbe2s2vwLM6fciPa) (versión `1796907576-f5fb`). No editar a mano: se pisa en cada exportación.

88 boards (cada uno con su par `-oscuro`), 5 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `gastos.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile · Gastos

Filas: Camino feliz: ver el mes y cargar un gasto · Editar y borrar un gasto · Filtro, meses anteriores y validación

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | Gastos del mes | 390×844 | [ver](shots/Main.jpg) |
| [Agregar](Agregar.dc.html) | Agregar gasto | 390×844 | [ver](shots/Agregar.jpg) |
| [Agregar-ok](Agregar-ok.dc.html) | Gasto guardado | 390×844 | [ver](shots/Agregar-ok.jpg) |
| [Por-categoria](Por-categoria.dc.html) | Por categoría | 390×844 | [ver](shots/Por-categoria.jpg) |
| [Gasto-acciones](Gasto-acciones.dc.html) | Opciones del gasto | 390×844 | [ver](shots/Gasto-acciones.jpg) |
| [Gasto-editar](Gasto-editar.dc.html) | Editar gasto | 390×844 | [ver](shots/Gasto-editar.jpg) |
| [Gasto-borrar](Gasto-borrar.dc.html) | Borrar gasto | 390×844 | [ver](shots/Gasto-borrar.jpg) |
| [Gasto-borrado](Gasto-borrado.dc.html) | Gasto borrado | 390×844 | [ver](shots/Gasto-borrado.jpg) |
| [Filtro](Filtro.dc.html) | Filtro por categoría | 390×844 | [ver](shots/Filtro.jpg) |
| [Filtro-vacio](Filtro-vacio.dc.html) | Categoría sin gastos | 390×844 | [ver](shots/Filtro-vacio.jpg) |
| [Mes-anterior](Mes-anterior.dc.html) | Mes anterior | 390×844 | [ver](shots/Mes-anterior.jpg) |
| [Agregar-error](Agregar-error.dc.html) | Faltan datos | 390×844 | [ver](shots/Agregar-error.jpg) |

### Decisiones y notas

#### Gastos personales: qué cubre

Gastos del mes (total, por categoría, filtro y meses anteriores) y recordatorios de pago, en web y mobile, claro y oscuro.

API: /api/expenses (lista y resumen por mes, alta, edición y borrado) y /api/expenses/reminders (alta, edición, pagar, posponer, borrar). Contrato en @omni/shared/expenses.

Verificado en código: [V]. Decisión de diseño: [S], confirmada por Leandro (10/12/2026).

#### Pendiente en el código (no es diseño)

[V] API_PATHS no tiene rutas de /api/expenses: hay que sumarlas a packages/shared/src/api/paths.ts antes de los hooks.

[V] NAV_REGISTRY tiene expenses con availableOn: []: figura como Pronto hasta que el PR lo habilite en web y mobile.

[V] Las etiquetas de categoría no existen en shared (solo FOOD, TRANSPORT…). Propuesta [S]: Comida, Transporte, Salidas, Salud, Educación, Hogar, Ropa, Servicios, Suscripciones, Otros. Confirmado por Leandro.

#### Montos y fechas

[V] Montos con formatMoney de shared: $250.390,50 (siempre con centavos). Máximo 9.999.999.999,99 y mayor a 0.

[V] El mes es YYYY-MM y la fecha de cada gasto es solo día (sin hora), en hora de Argentina.

[S] En pantalla: fechas dd/mm, el año solo si no es el actual. Entrada de monto con coma decimal (6.500,50). Confirmado por Leandro.

#### Pantalla del mes

[V] Resumen del mes con GET /summary?month=: total, cantidad de gastos, categorías activas y montos por categoría.
[V] La lista viene de GET /?month= ordenada por fecha, más nueva primero, 50 por página.

[S] Arriba dos secciones: Gastos y Recordatorios (badge con la cantidad de vencidos). Abre siempre en el mes actual. Confirmado por Leandro.
[S] Las categorías se ordenan por monto (la API las devuelve alfabéticas) y se muestran las 3 mayores; «Ver las N categorías» abre la hoja completa. Confirmado por Leandro.
[S] Lista agrupada por día con el subtotal del día. Confirmado por Leandro.

#### Agregar gasto

[V] Campos: monto (> 0), concepto (1 a 200), categoría (obligatoria, sin valor por defecto en la API), fecha y notas (hasta 500, opcional).

[S] Fecha con Hoy / Ayer / Otra (dd/mm/aaaa), igual que Dividir gastos. Se puede cargar una fecha futura (la API no lo impide): Confirmado por Leandro.
[S] Al guardar: se cierra la hoja, aviso «Gasto guardado» con concepto y monto, y se refrescan lista y resumen. Si la fecha es de otro mes, el aviso dice «Lo guardamos en noviembre». Confirmado por Leandro.

#### Opciones de un gasto

[V] Tocar la fila abre una hoja con Editar y Borrar (PATCH y DELETE /:id).
[V] Un gasto que salió de pagar un recordatorio tiene reminderId: la fila dice «Desde un recordatorio».
[V] Borrarlo o editarlo no toca el recordatorio (la API no lo revierte); la hoja lo aclara.

[S] Editar usa la misma hoja que Agregar, con los datos cargados y «Guardar cambios». Confirmado por Leandro.

#### Borrar

[V] confirm() de mobile: hoja con Borrar gasto (rojo) arriba y Cancelar abajo. No hay papelera ni deshacer en la API.
[S] Texto: «Se descuenta $X del total de <mes>». Si vino de un recordatorio suma «El recordatorio sigue como está». Confirmado por Leandro.
[S] Aviso «Gasto borrado» al terminar. Confirmado por Leandro.

#### Filtro y meses

[V] category filtra la lista y también el resumen (mismo query); los contadores de recordatorios no dependen del mes ni del filtro.
[S] Chips de categoría con scroll horizontal, «Todas» primero. Con filtro, el resumen dice «<Categoría> en <mes>» sin barras. Confirmado por Leandro.
[S] Flechas de mes: no se puede pasar del mes actual; hacia atrás sin límite. Confirmado por Leandro.

#### Validación

[V] Límites del contrato: monto > 0 y ≤ 9.999.999.999,99; concepto 1 a 200; notas hasta 500.
[S] Mensajes: «Ingresá un monto mayor a $0», «Ingresá un concepto», «Elegí una categoría». Se valida al enviar y el foco va al primer campo con error. Confirmado por Leandro.
[V] Si la API rechaza con 400 se muestra su message tal cual.

## Mobile · Recordatorios

Filas: Pagar un recordatorio · Crear, posponer, editar y borrar · Completados y sin recordatorios

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Recordatorios](Recordatorios.dc.html) | Recordatorios pendientes | 390×844 | [ver](shots/Recordatorios.jpg) |
| [Rec-acciones](Rec-acciones.dc.html) | Opciones del recordatorio | 390×844 | [ver](shots/Rec-acciones.jpg) |
| [Rec-pagar](Rec-pagar.dc.html) | Registrar pago | 390×844 | [ver](shots/Rec-pagar.jpg) |
| [Rec-pagado](Rec-pagado.dc.html) | Pago registrado | 390×844 | [ver](shots/Rec-pagado.jpg) |
| [Rec-nuevo](Rec-nuevo.dc.html) | Nuevo recordatorio | 390×844 | [ver](shots/Rec-nuevo.jpg) |
| [Rec-posponer](Rec-posponer.dc.html) | Posponer | 390×844 | [ver](shots/Rec-posponer.jpg) |
| [Rec-editar](Rec-editar.dc.html) | Editar recordatorio | 390×844 | [ver](shots/Rec-editar.jpg) |
| [Rec-borrar](Rec-borrar.dc.html) | Borrar recordatorio | 390×844 | [ver](shots/Rec-borrar.jpg) |
| [Rec-completados](Rec-completados.dc.html) | Completados | 390×844 | [ver](shots/Rec-completados.jpg) |
| [Rec-acciones-completado](Rec-acciones-completado.dc.html) | Opciones de un completado | 390×844 | [ver](shots/Rec-acciones-completado.jpg) |
| [Rec-vacio](Rec-vacio.dc.html) | Sin recordatorios | 390×844 | [ver](shots/Rec-vacio.jpg) |

### Decisiones y notas

#### Lista de recordatorios

[V] GET /reminders ordena pendientes primero y por vencimiento. Cada uno trae isOverdue y daysUntilDue.
[S] Etiqueta: «Venció hace N días» (rojo), «Vence hoy» (acento), «Mañana», «En N días». Confirmado por Leandro.
[S] Pendientes y Completados como pestañas; abre en Pendientes. Confirmado por Leandro.
[V] Prioridad Baja/Media/Alta y repetición Una vez/Todos los meses vienen del contrato. [S] No cambian el orden. Confirmado por Leandro.

#### Registrar pago

[V] POST /reminders/:id/complete pide monto y categoría (obligatorios) y fecha opcional (hoy por defecto). Crea un gasto con el título del recordatorio como concepto.
[V] Si es «Todos los meses» sigue pendiente y pasa al mes siguiente (mismo día; si no existe, el último del mes). Si es «Una vez» queda completado.
[S] La hoja explica las dos cosas antes de confirmar. La categoría arranca vacía, no recuerda la del pago anterior. Confirmado por Leandro.

#### Crear y editar

[V] Título 1 a 120, vence (fecha), repetición (obligatoria), prioridad (Media por defecto) y descripción hasta 500.
[S] Repetición arranca en «Todos los meses» (es lo más común). Confirmado por Leandro.
[V] Un completado no se edita (409 «No se puede editar un recordatorio completado»): sus opciones solo ofrecen Borrar.

#### Posponer y borrar

[V] POST /snooze acepta days (1 a 90) o until (una fecha), no ambos. Solo pendientes (409 si no).
[S] Opciones: 1 día, 3 días, 1 semana y Elegir fecha, cada una con la fecha que queda. Confirmado por Leandro.
[V] Borrar el recordatorio no borra los gastos que generó.
[V] confirm() en hoja, Borrar recordatorio arriba en rojo.

#### Completados y vacío

[V] Completados con GET /reminders?status=COMPLETED: solo quedan los de «Una vez».
[S] Badge «Pagado el dd/mm» con la fecha de updatedAt. Confirmado por Leandro (la API no guarda la fecha de pago del recordatorio; el gasto sí).
[S] Vacío: «No tenés recordatorios» con Nuevo recordatorio. No promete avisos: las notificaciones todavía no existen (epic #48).

## Web

Filas: Web: mes, alta y opciones · Web: borrar, pagar y posponer · Web: nuevo recordatorio y filtro vacío

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [W-main](W-main.dc.html) | Web · Gastos del mes | 1440×1240 | [ver](shots/W-main.jpg) |
| [W-agregar](W-agregar.dc.html) | Web · Agregar gasto | 1440×1240 | [ver](shots/W-agregar.jpg) |
| [W-gasto-menu](W-gasto-menu.dc.html) | Web · Opciones del gasto | 1440×1240 | [ver](shots/W-gasto-menu.jpg) |
| [W-borrar](W-borrar.dc.html) | Web · Borrar gasto | 1440×1240 | [ver](shots/W-borrar.jpg) |
| [W-pagar](W-pagar.dc.html) | Web · Registrar pago | 1440×1240 | [ver](shots/W-pagar.jpg) |
| [W-posponer](W-posponer.dc.html) | Web · Más opciones del recordatorio | 1440×1240 | [ver](shots/W-posponer.jpg) |
| [W-rec-nuevo](W-rec-nuevo.dc.html) | Web · Nuevo recordatorio | 1440×1240 | [ver](shots/W-rec-nuevo.jpg) |
| [W-filtro-vacio](W-filtro-vacio.dc.html) | Web · Categoría sin gastos | 1440×980 | [ver](shots/W-filtro-vacio.jpg) |

### Decisiones y notas

#### Web

[S] Una sola pantalla: arriba mes y categoría, 4 números (total, gastos, pendientes, vencidos), tabla de gastos a la izquierda y Recordatorios + Por categoría a la derecha. Confirmado por Leandro.
[V] Paridad de acciones con mobile; Nuevo recordatorio y Agregar gasto en el header, primario a la derecha.
[S] Alta y edición en modal; opciones de un gasto en menú (Editar, Borrar). Confirmado por Leandro.
[S] Tabla con paginado «Ver más» al pasar 50 gastos (límite de la API). Confirmado por Leandro.

#### Web: recordatorios

[V] confirm de web: alertdialog centrado, Cancelar y Borrar a la derecha.
[S] Cada recordatorio tiene «Pagar» a la vista y el resto en el menú ⋯ (posponer, editar, borrar). Confirmado por Leandro.
[S] Elegir fecha abre un selector de fecha. Confirmado por Leandro.

## Estados y errores

Filas: Mobile: carga, error, vacío y bloqueo · Mobile: conflictos y errores al guardar · Web: carga, error, vacío y conflicto

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Carga](Carga.dc.html) | Cargando | 390×844 | [ver](shots/Carga.jpg) |
| [Wake](Wake.dc.html) | Servidor despertando | 390×844 | [ver](shots/Wake.jpg) |
| [Error](Error.dc.html) | Error al cargar | 390×844 | [ver](shots/Error.jpg) |
| [Mes-vacio](Mes-vacio.dc.html) | Mes sin gastos | 390×844 | [ver](shots/Mes-vacio.jpg) |
| [Bloqueado](Bloqueado.dc.html) | Módulo protegido | 390×844 | [ver](shots/Bloqueado.jpg) |
| [Rec-409](Rec-409.dc.html) | Recordatorio desactualizado | 390×844 | [ver](shots/Rec-409.jpg) |
| [Gasto-404](Gasto-404.dc.html) | Gasto que ya no existe | 390×844 | [ver](shots/Gasto-404.jpg) |
| [Guardar-error](Guardar-error.dc.html) | No se pudo guardar | 390×844 | [ver](shots/Guardar-error.jpg) |
| [W-carga](W-carga.dc.html) | Web · Cargando | 1440×980 | [ver](shots/W-carga.jpg) |
| [W-error](W-error.dc.html) | Web · Error al cargar | 1440×980 | [ver](shots/W-error.jpg) |
| [W-mes-vacio](W-mes-vacio.dc.html) | Web · Mes sin gastos | 1440×980 | [ver](shots/W-mes-vacio.jpg) |
| [W-409](W-409.dc.html) | Web · Recordatorio ya completado | 1440×1240 | [ver](shots/W-409.jpg) |

### Decisiones y notas

#### Estados

[V] LoadingState, ErrorState y EmptyState de @/shared/ui. El error de SWR siempre se muestra, nunca como vacío.
[V] Server-wake: banner info arriba con «Despertando el servidor, puede tardar hasta un minuto y medio…».
[V] La API no distingue primer uso de mes vacío: un solo estado vacío por mes.
[S] Textos de error y vacío. Confirmado por Leandro.

#### Módulo protegido

[V] Gastos está en SENSITIVE_MODULES: con la biometría activada, <SensitiveGate module="expenses"> pide huella o rostro al entrar (vale 5 minutos o hasta pasar a segundo plano).
[V] Textos del gate: «Módulo protegido», «Verificá tu huella para ver esta información.», «Desbloquear con huella» (cambia según el tipo de biometría).
[V] Web no tiene bloqueo.

#### Conflictos

[V] 409 «El recordatorio cambió mientras se procesaba, reintentá» (otro dispositivo lo pagó o pospuso a la vez), «El recordatorio ya está completado», «Solo se pueden posponer recordatorios pendientes».
[V] 404 «Gasto no encontrado» y «Recordatorio no encontrado».
[S] Se muestran con notifyError usando el message de la API, se cierra la hoja y se refresca la lista. Confirmado por Leandro.
[S] Un error de red al guardar deja la hoja abierta con lo cargado y un banner arriba. Confirmado por Leandro.

## Navegación

Filas: Entrada al módulo

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Mas](Mas.dc.html) | Más · Gastos habilitado | 390×844 | [ver](shots/Mas.jpg) |

### Decisiones y notas

#### Navegación

[V] Gastos no es tab de mobile (tabs: Inicio, Media, Alacena, Más): se entra desde Más. En web está en la barra lateral, entre Gimnasio y PC Control.
[V] Ruta /expenses (NAV_REGISTRY). Hoy figura como Pronto: el PR que sume las pantallas cambia availableOn a web y mobile.
[S] Mobile: pantalla con Volver a Más; Gastos y Recordatorios son secciones de la misma pantalla. Confirmado por Leandro.
