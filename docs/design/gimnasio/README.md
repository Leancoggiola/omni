# Omni · Gimnasio

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/TBh86u8BzX9SGdZBmTX6i5) (versión `1795999394-4e2c`). No editar a mano: se pisa en cada exportación.

186 boards (cada uno con su par `-oscuro`), 9 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `gym.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Gimnasio · mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | Plan por días | 390×844 | [ver](shots/Main.jpg) |
| [Agregar](Agregar.dc.html) | Agregar ejercicio | 390×844 | [ver](shots/Agregar.jpg) |
| [Peso](Peso.dc.html) | Peso e historial | 390×844 | [ver](shots/Peso.jpg) |
| [Planes](Planes.dc.html) | Mis planes | 390×844 | [ver](shots/Planes.jpg) |
| [Archivado](Archivado.dc.html) | Plan archivado | 390×844 | [ver](shots/Archivado.jpg) |
| [Ordenar](Ordenar.dc.html) | Reordenar un día | 390×844 | [ver](shots/Ordenar.jpg) |

### Decisiones y notas

#### El plan se organiza por día de la semana (GymWeekday). Un día existe mientras tenga ejercicios: se crea al agregar el primero y se borra al quedar vacío, así que no hay 'crear día' ni días vacíos. Lunes a domingo salen en orden fijo; los nombres en español salen de GYM_WEEKDAY_LABELS.

#### Cada ejercicio es una variante del catálogo del usuario (nombre + series + repeticiones) con un solo peso actual. El mismo ejercicio en otro día o en otro plan comparte peso e historial, y editarlo cambia todos los planes, también los archivados. El peso y el historial salen de PATCH /exercises/:id/weight y GET /exercises/:id/weight-history.

#### CAMBIOS EN ESTA PÁGINA

Plan por días: ahora hay «⋯» en la cabecera del plan (Renombrar, Archivar, Eliminar), «⋯» junto al nombre de cada día, y el nombre del ejercicio es tocable (Editar, Mover de día, Quitar). El viernes repite Sentadilla 4 × 12 con el mismo peso para mostrar que la variante se comparte. Plan archivado: «Desarchivar plan» y «Eliminar plan» ahora navegan. Los flujos nuevos están en las páginas Planes, Ejercicios y días, Peso e historial, Catálogo al agregar, Errores y avisos y Navegación.

## Web

Filas: Gimnasio · web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-plan](Web-plan.dc.html) | Plan por días | 1440×980 | [ver](shots/Web-plan.jpg) |
| [Web-peso](Web-peso.dc.html) | Peso e historial | 1440×980 | [ver](shots/Web-peso.jpg) |
| [Web-agregar](Web-agregar.dc.html) | Agregar ejercicio | 1440×980 | [ver](shots/Web-agregar.jpg) |

### Decisiones y notas

#### La web sigue el patrón de Alacena y Dividir gastos: barra lateral de módulos a la izquierda, cabecera con título y acciones, tarjetas de resumen y contenido en columnas. Los días van en columnas; cargar peso y agregar ejercicio abren un modal centrado, el equivalente de la hoja inferior de mobile. En el código Gimnasio todavía figura como "Pronto" en la barra lateral (disponible solo en la API): acá se muestra habilitado porque es el diseño a implementar (issue #48).

#### CAMBIOS EN ESTA PÁGINA

Cabecera: «Nuevo plan», «Agregar ejercicio» y «⋯» (Renombrar, Archivar, Eliminar). El botón suelto «Archivar plan» pasó al menú. En cada día, el ícono de ordenar se reemplazó por «⋯» (Agregar ejercicio a este día, Ordenar, Cambiar de día, Borrar día) y la papelera de cada fila por «⋯» (Editar, Mover de día, Quitar del día). Un solo camino para cada acción.

## Estados

Filas: Estados y casos borde · mobile · Estados · web · Estados de planes · mobile · Estados de planes · web (1 de 2) · Estados de planes · web (2 de 2)

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-vacio](Est-vacio.dc.html) | Sin planes | 390×844 | [ver](shots/Est-vacio.jpg) |
| [Est-sindias](Est-sindias.dc.html) | Plan sin días | 390×844 | [ver](shots/Est-sindias.jpg) |
| [Est-error](Est-error.dc.html) | Error al cargar | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-conflicto](Est-conflicto.dc.html) | Ya está en ese día (409) | 390×844 | [ver](shots/Est-conflicto.jpg) |
| [Est-nuevo](Est-nuevo.dc.html) | Ejercicio nuevo | 390×844 | [ver](shots/Est-nuevo.jpg) |
| [Web-est-carga](Web-est-carga.dc.html) | Web · cargando | 1440×980 | [ver](shots/Web-est-carga.jpg) |
| [Web-est-error](Web-est-error.dc.html) | Web · error | 1440×980 | [ver](shots/Web-est-error.jpg) |
| [Est-m-planes-error](Est-m-planes-error.dc.html) | Mis planes · error al cargar | 390×844 | [ver](shots/Est-m-planes-error.jpg) |
| [Est-m-sin-activos](Est-m-sin-activos.dc.html) | Sin planes activos | 390×844 | [ver](shots/Est-m-sin-activos.jpg) |
| [Est-m-archivados](Est-m-archivados.dc.html) | Archivados · lista | 390×844 | [ver](shots/Est-m-archivados.jpg) |
| [Est-m-archivados-vacio](Est-m-archivados-vacio.dc.html) | Archivados vacío | 390×844 | [ver](shots/Est-m-archivados-vacio.jpg) |
| [Est-w-sin-planes](Est-w-sin-planes.dc.html) | Web · sin planes | 1440×980 | [ver](shots/Est-w-sin-planes.jpg) |
| [Est-w-sin-activos](Est-w-sin-activos.dc.html) | Web · sin planes activos | 1440×980 | [ver](shots/Est-w-sin-activos.jpg) |
| [Est-w-sin-dias](Est-w-sin-dias.dc.html) | Web · plan sin días | 1440×980 | [ver](shots/Est-w-sin-dias.jpg) |
| [Est-w-archivados-vacio](Est-w-archivados-vacio.dc.html) | Web · archivados vacío | 1440×980 | [ver](shots/Est-w-archivados-vacio.jpg) |
| [Est-w-planes-error](Est-w-planes-error.dc.html) | Web · error al cargar los planes | 1440×980 | [ver](shots/Est-w-planes-error.jpg) |

### Decisiones y notas

#### Errores de la API que la UI tiene que mostrar: 409 'El ejercicio ya está en ese día' al agregar la misma variante dos veces en un día; 409 'Ya existe un ejercicio con ese nombre, series y repeticiones' al editar una variante hasta que coincide con otra; 409 'El plan ya tiene ese día' al mover un día; 409 'El plan está archivado' al intentar editar un plan archivado.

#### ESTADOS DE PLANES

Sin planes: «Todavía no tenés planes» + Crear plan. Sin planes activos (hay archivados): «No tenés planes activos» con Crear plan y Ver archivados. Archivados vacío: «No tenés planes archivados». Plan sin días: «Este plan está vacío». Error de lista: «No se pudieron cargar tus planes» + Reintentar. Cada estado existe en web y en mobile, en claro y oscuro.
«Sin resultados»: Gimnasio no tiene búsqueda de planes, así que ese estado vive en el catálogo al agregar (página Catálogo al agregar).
Confirmado por Leandro.

## Planes

Filas: Planes · mobile · Planes · web (1 de 2) · Planes · web (2 de 2)

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Pl-m-nuevo](Pl-m-nuevo.dc.html) | Nuevo plan | 390×844 | [ver](shots/Pl-m-nuevo.jpg) |
| [Pl-m-nuevo-error](Pl-m-nuevo-error.dc.html) | Nuevo plan · nombre vacío | 390×844 | [ver](shots/Pl-m-nuevo-error.jpg) |
| [Pl-m-menu](Pl-m-menu.dc.html) | Acciones del plan | 390×844 | [ver](shots/Pl-m-menu.jpg) |
| [Pl-m-renombrar](Pl-m-renombrar.dc.html) | Renombrar plan | 390×844 | [ver](shots/Pl-m-renombrar.jpg) |
| [Pl-m-eliminar](Pl-m-eliminar.dc.html) | Eliminar plan | 390×844 | [ver](shots/Pl-m-eliminar.jpg) |
| [Pl-w-menu](Pl-w-menu.dc.html) | Acciones del plan | 1440×980 | [ver](shots/Pl-w-menu.jpg) |
| [Pl-w-nuevo](Pl-w-nuevo.dc.html) | Nuevo plan | 1440×980 | [ver](shots/Pl-w-nuevo.jpg) |
| [Pl-w-nuevo-error](Pl-w-nuevo-error.dc.html) | Nuevo plan · nombre vacío | 1440×980 | [ver](shots/Pl-w-nuevo-error.jpg) |
| [Pl-w-renombrar](Pl-w-renombrar.dc.html) | Renombrar plan | 1440×980 | [ver](shots/Pl-w-renombrar.jpg) |
| [Pl-w-eliminar](Pl-w-eliminar.dc.html) | Eliminar plan | 1440×980 | [ver](shots/Pl-w-eliminar.jpg) |
| [Pl-w-archivado](Pl-w-archivado.dc.html) | Plan archivado | 1440×1120 | [ver](shots/Pl-w-archivado.jpg) |

### Decisiones y notas

#### CREAR Y RENOMBRAR UN PLAN

Crear: botón «Nuevo plan» (FAB en Mis planes, «Crear plan» en el vacío; en web, botón de la cabecera). Hoja o modal con un solo campo: Nombre, obligatorio, máx. 120 (GYM_PLAN_NAME_MAX), con contador N/120. Vacío o solo espacios: «Ponele un nombre al plan» bajo el campo, sin llamar a la API. POST /plans responde 201: se abre el plan nuevo (sin días) y avisa «Plan creado».
Renombrar: PATCH /plans/:id con la misma hoja y el nombre cargado. «Guardar nombre» queda deshabilitado mientras no cambie.
No hay nombres únicos: dos planes pueden llamarse igual. Si el POST da timeout no se reintenta solo: se recarga la lista para ver si se creó.

#### DÓNDE VIVE CADA ACCIÓN DE UN PLAN

Plan activo: botón «⋯» de la cabecera (mobile: hoja de acciones; web: menú) con Renombrar, Archivar y Eliminar.
Mobile: el menú es actionSheet() (título, opciones con ícono y Cancelar; sin subtítulos). Pedir una opción «destructive» para pintar Eliminar y Quitar en rojo. Plan archivado: botones visibles y sin «⋯»: «Desarchivar plan» y «Eliminar plan» (mobile al pie, web en la cabecera). Renombrar no existe (409 si se intenta).
Archivar y desarchivar no piden confirmación porque se revierten, y avisan «Plan archivado» / «Plan desarchivado». Tras archivar, el plan queda abierto en solo lectura (en web el selector pasa a Archivados). Tras desarchivar vuelve a editable.
CAMBIO en web: el botón suelto «Archivar plan» pasó al menú «⋯» para igualar a mobile.
Confirmado por Leandro.

#### ELIMINAR UN PLAN

Siempre confirma, activo o archivado. Texto: «Se borran {plan}, sus {N} días y {M} ejercicios. Los ejercicios que no uses en otro plan se borran con su peso y su historial. No se puede deshacer.» N y M salen de dayCount y exerciseCount del resumen. DELETE /plans/:id borra días, ejercicios y variantes sin uso (archivadas incluidas).
Plan vacío: «Se borra {plan}, que no tiene ejercicios.» Después: mobile vuelve a Mis planes (misma pestaña); web abre el primer plan activo, o en Archivados el siguiente archivado, o el estado vacío. Avisa «Plan eliminado».
Confirmación: web usa alertdialog (patrón al-modal de Alacena: foco en Cancelar, Esc cancela, botones a la derecha); mobile usa confirm(), que es una hoja inferior con título, texto y botones apilados (confirmar arriba, Cancelar abajo), como el Borrar de Alacena. La hoja que lo origina se cierra antes de abrirlo.

#### PLAN ARCHIVADO EN WEB

Solo lectura: banner «Plan archivado» arriba, tarjetas de día sin menús, el peso como etiqueta que abre el historial en solo lectura, y en la cabecera «Desarchivar plan» y «Eliminar plan». No hay «Agregar ejercicio» ni «Nuevo plan» dentro de un plan archivado. Toda escritura responde 409 «El plan está archivado». El selector queda en la pestaña Archivados.

## Ejercicios y días

Filas: Ejercicios · mobile · Días · mobile · Ejercicios · web (1 de 3) · Ejercicios y días · web (2 de 3) · Días · web (3 de 3)

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Ej-m-menu](Ej-m-menu.dc.html) | Opciones del ejercicio | 390×844 | [ver](shots/Ej-m-menu.jpg) |
| [Ej-m-editar](Ej-m-editar.dc.html) | Editar ejercicio | 390×844 | [ver](shots/Ej-m-editar.jpg) |
| [Ej-m-editar-409](Ej-m-editar-409.dc.html) | Editar · ya existe (409) | 390×844 | [ver](shots/Ej-m-editar-409.jpg) |
| [Ej-m-mover](Ej-m-mover.dc.html) | Mover de día | 390×844 | [ver](shots/Ej-m-mover.jpg) |
| [Ej-m-mover-409](Ej-m-mover-409.dc.html) | Mover · ya está en ese día (409) | 390×844 | [ver](shots/Ej-m-mover-409.jpg) |
| [Ej-m-quitar](Ej-m-quitar.dc.html) | Quitar ejercicio | 390×844 | [ver](shots/Ej-m-quitar.jpg) |
| [Di-m-menu](Di-m-menu.dc.html) | Opciones del día | 390×844 | [ver](shots/Di-m-menu.jpg) |
| [Di-m-cambiar](Di-m-cambiar.dc.html) | Cambiar de día | 390×844 | [ver](shots/Di-m-cambiar.jpg) |
| [Di-m-cambiar-409](Di-m-cambiar-409.dc.html) | Cambiar de día · ya existe (409) | 390×844 | [ver](shots/Di-m-cambiar-409.jpg) |
| [Di-m-borrar](Di-m-borrar.dc.html) | Borrar día | 390×844 | [ver](shots/Di-m-borrar.jpg) |
| [Di-m-ordenar-409](Di-m-ordenar-409.dc.html) | Reordenar · lista desactualizada (409) | 390×844 | [ver](shots/Di-m-ordenar-409.jpg) |
| [Ej-w-menu](Ej-w-menu.dc.html) | Opciones del ejercicio | 1440×980 | [ver](shots/Ej-w-menu.jpg) |
| [Ej-w-editar](Ej-w-editar.dc.html) | Editar ejercicio | 1440×980 | [ver](shots/Ej-w-editar.jpg) |
| [Ej-w-editar-409](Ej-w-editar-409.dc.html) | Editar · ya existe (409) | 1440×980 | [ver](shots/Ej-w-editar-409.jpg) |
| [Ej-w-mover](Ej-w-mover.dc.html) | Mover de día | 1440×980 | [ver](shots/Ej-w-mover.jpg) |
| [Ej-w-mover-409](Ej-w-mover-409.dc.html) | Mover · ya está en ese día (409) | 1440×980 | [ver](shots/Ej-w-mover-409.jpg) |
| [Ej-w-quitar](Ej-w-quitar.dc.html) | Quitar ejercicio | 1440×980 | [ver](shots/Ej-w-quitar.jpg) |
| [Di-w-menu](Di-w-menu.dc.html) | Opciones del día | 1440×980 | [ver](shots/Di-w-menu.jpg) |
| [Di-w-cambiar](Di-w-cambiar.dc.html) | Cambiar de día | 1440×980 | [ver](shots/Di-w-cambiar.jpg) |
| [Di-w-cambiar-409](Di-w-cambiar-409.dc.html) | Cambiar de día · ya existe (409) | 1440×980 | [ver](shots/Di-w-cambiar-409.jpg) |
| [Di-w-borrar](Di-w-borrar.dc.html) | Borrar día | 1440×980 | [ver](shots/Di-w-borrar.jpg) |
| [Di-w-ordenar](Di-w-ordenar.dc.html) | Ordenar ejercicios | 1440×980 | [ver](shots/Di-w-ordenar.jpg) |
| [Di-w-ordenar-409](Di-w-ordenar-409.dc.html) | Ordenar · lista desactualizada (409) | 1440×1120 | [ver](shots/Di-w-ordenar-409.jpg) |

### Decisiones y notas

#### MENÚ DEL EJERCICIO Y EDITAR

Mobile: tocar el nombre del ejercicio abre sus opciones. Web: «⋯» de la fila. Opciones: Editar, Mover de día, Quitar del día. El chip de peso es otra zona táctil y abre el peso.
Editar cambia nombre, series y repeticiones de la variante y se ve en TODOS los planes que la usan, también los archivados: por eso el aviso. Si tiene peso y cambian series o repeticiones se suma un registro al historial; cambiar solo el nombre no. Series vacías = sin series (opcional).
409 «Ya existe un ejercicio con ese nombre, series y repeticiones»: banner dentro del formulario, que no se cierra. Las variantes no se fusionan.
Confirmado por Leandro.

#### MOVER UN EJERCICIO DE DÍA

PATCH /exercises/:id con weekday. Mueve solo esa fila, la deja al final del día elegido y crea el día si no existía. Si el día de origen queda vacío, se borra. 409 «El ejercicio ya está en ese día» cuando el destino ya tiene la misma variante (ej: Sentadilla 4 × 12 del lunes al viernes).
Formato de series y repeticiones en toda la UI: «4 series · 12 repeticiones» (se agrega «repeticiones» solo si reps es solo dígitos; «1 serie»); con repeticiones no numéricas «3 series · AMRAP» o «3 series · 60 s»; sin series solo las repeticiones. En el historial: «4 × 12».

#### QUITAR UN EJERCICIO

Siempre confirma. El cliente no sabe si la variante está en otro plan, por eso el texto dice «si no lo usás…». Si la misma variante sigue en otro día del plan (mismo catalogId) el texto cambia: «Se quita solo de este día. Sentadilla 4 × 12 también está en el viernes: su peso y su historial se conservan.»
Si es el último ejercicio del día se suma «Es el último del lunes: el día también se borra.»
Éxito: «Ejercicio quitado».

#### FORMULARIO DE EJERCICIO Y TEXTOS

Editar y Mover son dos formularios separados: Editar manda solo name, sets y reps; Mover manda solo weekday. Así cada 409 es inequívoco: Editar → archivado o variante duplicada; Mover → archivado o «ya está en ese día». El cliente arma el texto por acción y no compara strings.
Regla de los banners de error: título en negrita = mensaje de la API tal cual; debajo, una línea fija de ayuda del cliente.
Validación (cliente, antes de llamar): nombre obligatorio ≤ 120 «Ponele un nombre al ejercicio»; repeticiones obligatorias ≤ 40 «Ingresá las repeticiones»; series entero 1–1000 o vacío «Ingresá un número entero entre 1 y 1000». Un 400 inesperado muestra el fallback de la acción.
Singulares: «1 día», «1 ejercicio». Borrar un plan vacío: «Se borra {plan}, que no tiene ejercicios.» Sin peso, el texto omite «(35 kg)». Una variante sin peso al elegirla: «Ya la tenés en tu catálogo, sin peso cargado.»

#### MENÚ DEL DÍA Y CAMBIAR DE DÍA

«⋯» junto al nombre del día: Agregar ejercicio a este día (abre Agregar con ese día elegido), Ordenar ejercicios, Cambiar de día, Borrar día. Un día no se crea a mano: existe mientras tenga ejercicios.
Cambiar de día: PATCH /days/:id con weekday; mueve todos los ejercicios juntos. Los días que el plan ya tiene salen deshabilitados («ya tiene ejercicios»). Si igual llega el 409 «El plan ya tiene ese día» (otro dispositivo) se muestra como banner sin cerrar. Los días nunca se fusionan.
Borrar día confirma y avisa «Día borrado».
Confirmado por Leandro.

#### REORDENAR (WEB Y MOBILE IGUAL)

Solo flechas subir/bajar, sin arrastrar. Se guarda el día completo con PUT /days/:id/exercises/order. Web: «⋯» del día → «Ordenar ejercicios» pone esa tarjeta en modo orden con Cancelar y Guardar orden; el ícono de ordenar suelto desaparece (un solo camino). Foco: tras mover una fila el foco queda en su botón y se anuncia «Sentadilla, posición 2 de 3».
409 «La lista no coincide con los ejercicios del día»: banner con ese texto exacto y botón «Recargar el día», que vuelve a pedir el plan y deja el modo orden abierto con la lista nueva. Guardar orden queda deshabilitado hasta recargar.
Cancelar o cerrar una hoja con datos sin guardar descarta sin preguntar. Éxito: «Orden guardado».
Confirmado por Leandro.

#### VISTA DEL PLAN: CUENTAS Y ATAJOS

Tarjetas web: «Días» cuenta los días del plan; «Ejercicios» las filas (el mismo ejercicio en dos días cuenta dos); «Sin peso cargado» las filas sin peso.
Tira L–D (mobile): tocar un día con ejercicios hace scroll hasta él; un día vacío abre Agregar con ese día elegido.
Chip de plan (mobile): abre Mis planes. La flecha Volver de Mis planes regresa al plan; la del plan regresa a Más.
Ordenar con 1 ejercicio: la opción no aparece en el menú del día. Modo orden en web: el resto de los controles de la página queda deshabilitado; cambiar de plan o de pestaña descarta sin preguntar.
Confirmado por Leandro.

## Peso e historial

Filas: Peso · mobile · Peso · web (1 de 2) · Peso · web (2 de 2)

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Pe-m-primero](Pe-m-primero.dc.html) | Primer peso | 390×844 | [ver](shots/Pe-m-primero.jpg) |
| [Pe-m-error](Pe-m-error.dc.html) | Peso inválido | 390×844 | [ver](shots/Pe-m-error.jpg) |
| [Pe-m-quitar](Pe-m-quitar.dc.html) | Quitar peso | 390×844 | [ver](shots/Pe-m-quitar.jpg) |
| [Pe-m-historial](Pe-m-historial.dc.html) | Historial · ver más | 390×844 | [ver](shots/Pe-m-historial.jpg) |
| [Pe-m-historial-cargando](Pe-m-historial-cargando.dc.html) | Historial · cargando más | 390×844 | [ver](shots/Pe-m-historial-cargando.jpg) |
| [Pe-m-historial-error](Pe-m-historial-error.dc.html) | Historial · error al cargar | 390×844 | [ver](shots/Pe-m-historial-error.jpg) |
| [Pe-m-solo-lectura](Pe-m-solo-lectura.dc.html) | Peso · plan archivado | 390×844 | [ver](shots/Pe-m-solo-lectura.jpg) |
| [Pe-w-primero](Pe-w-primero.dc.html) | Primer peso | 1440×980 | [ver](shots/Pe-w-primero.jpg) |
| [Pe-w-error](Pe-w-error.dc.html) | Peso inválido | 1440×980 | [ver](shots/Pe-w-error.jpg) |
| [Pe-w-quitar](Pe-w-quitar.dc.html) | Quitar peso | 1440×980 | [ver](shots/Pe-w-quitar.jpg) |
| [Pe-w-historial](Pe-w-historial.dc.html) | Historial · ver más | 1440×980 | [ver](shots/Pe-w-historial.jpg) |
| [Pe-w-historial-cargando](Pe-w-historial-cargando.dc.html) | Historial · cargando más | 1440×980 | [ver](shots/Pe-w-historial-cargando.jpg) |
| [Pe-w-historial-error](Pe-w-historial-error.dc.html) | Historial · error al cargar | 1440×980 | [ver](shots/Pe-w-historial-error.jpg) |
| [Peso-w-solo-lectura](Peso-w-solo-lectura.dc.html) | Peso · plan archivado | 1440×1120 | [ver](shots/Peso-w-solo-lectura.jpg) |

### Decisiones y notas

#### PRIMER PESO Y ESCRITURA EXACTA

El chip punteado «Cargar peso» abre la hoja con «—» y sin historial («Todavía no hay registros…»). El «+» arranca en 2,5 kg y Guardar queda deshabilitado hasta que haya un número. El número central se puede tocar para escribir el peso exacto (teclado decimal, coma, hasta 2 decimales). 0 es válido (la API acepta ≥ 0). Guardar también queda deshabilitado si el valor no cambió.

#### VALIDACIÓN Y QUITAR PESO

Negativo: «El peso no puede ser negativo». Sobre 999.999,99: «El peso máximo es 999.999,99 kg». Texto no numérico: «Ingresá un número». El error va bajo el contador y bloquea Guardar.
Quitar peso: botón rojo visible solo si hay peso. PATCH con weightKg: null. Borra el peso en todos los planes que usan la variante y NO borra el historial (la API no registra nada). Sin confirmación; avisa «Peso quitado».
Confirmado por Leandro.

#### HISTORIAL PAGINADO Y SOLO LECTURA

GET /exercises/:id/weight-history, más nuevo primero, de a 5; «Ver más registros» suma la página siguiente. Fila: peso, series × repeticiones de ese momento y fecha dd/mm (con año si no es el actual). Si el peso no cambió pero sí el esquema: «Cambiaron las series o repeticiones (antes 3 × 12)». La carga y el error del historial son propios («No se pudo cargar el historial» + Reintentar) y no bloquean guardar.
Plan archivado: la hoja es solo lectura (banner, peso actual e historial, sin stepper): el historial se puede leer aunque el plan esté archivado.
Tras guardar o quitar un peso se vuelve a pedir la primera página y el plan completo: PATCH devuelve solo el ejercicio y el mismo peso aparece en todos los días y planes de esa variante.

#### REVALIDAR Y ALGORITMOS

La aclaración «Cambiaron las series o repeticiones (antes A × B)» la deduce el cliente: aparece cuando una entrada tiene el mismo peso que la siguiente más vieja ya cargada y distinto esquema. Si la más vieja está en otra página no se muestra; si se quitó el peso y se volvió a cargar el mismo, puede verse como cambio de esquema y se acepta. Confirmado por Leandro.
Después de guardar o quitar un peso, o de editar un ejercicio: revalidar el plan, el historial de ese ejercicio y el catálogo.
Decimales: el máximo de 2 lo pone el cliente (la API acepta más y la base redondea sin avisar). Confirmado por Leandro.

## Catálogo al agregar

Filas: Catálogo · mobile · Catálogo · web (1 de 2) · Catálogo · web (2 de 2)

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Ca-m-vacio](Ca-m-vacio.dc.html) | Catálogo · campo vacío | 390×844 | [ver](shots/Ca-m-vacio.jpg) |
| [Ca-m-cargando](Ca-m-cargando.dc.html) | Catálogo · buscando | 390×844 | [ver](shots/Ca-m-cargando.jpg) |
| [Ca-m-error](Ca-m-error.dc.html) | Catálogo · error de búsqueda | 390×844 | [ver](shots/Ca-m-error.jpg) |
| [Ca-m-sin](Ca-m-sin.dc.html) | Catálogo · sin coincidencias | 390×844 | [ver](shots/Ca-m-sin.jpg) |
| [Ca-m-muchos](Ca-m-muchos.dc.html) | Catálogo · muchas coincidencias | 390×844 | [ver](shots/Ca-m-muchos.jpg) |
| [Ca-w-vacio](Ca-w-vacio.dc.html) | Catálogo · campo vacío | 1440×980 | [ver](shots/Ca-w-vacio.jpg) |
| [Ca-w-cargando](Ca-w-cargando.dc.html) | Catálogo · buscando | 1440×980 | [ver](shots/Ca-w-cargando.jpg) |
| [Ca-w-error](Ca-w-error.dc.html) | Catálogo · error de búsqueda | 1440×980 | [ver](shots/Ca-w-error.jpg) |
| [Ca-w-sin](Ca-w-sin.dc.html) | Catálogo · sin coincidencias | 1440×980 | [ver](shots/Ca-w-sin.jpg) |
| [Ca-w-muchos](Ca-w-muchos.dc.html) | Catálogo · muchas coincidencias | 1440×980 | [ver](shots/Ca-w-muchos.jpg) |

### Decisiones y notas

#### BÚSQUEDA EN EL CATÁLOGO

GET /exercises/catalog?q&limit. Se busca desde 2 letras, con 300 ms de espera, pidiendo limit=20 (el máximo; el default es 10). Con el campo vacío o 1 letra no hay lista, solo la ayuda. Buscando: 2 filas de carga y el formulario sigue usable. Error: una línea con Reintentar que no bloquea agregar. Sin coincidencias: «Sin resultados para «Hip» en tu catálogo». Si vuelven 20, la lista (con scroll interno) cierra con «Mostramos 20 coincidencias. Escribí más para afinar la búsqueda.» La API busca por «contiene» y ordena por nombre, no por uso. Las variantes sin peso muestran «Sin peso».

#### VARIANTE EXISTENTE O EJERCICIO NUEVO

Elegir una sugerencia rellena nombre, series y repeticiones y muestra «Ya la hiciste: se reutiliza su peso (60 kg) y su historial.». Si después se edita y ya no coincide, pasa al aviso general. La API decide: es la misma variante si coinciden nombre (sin mayúsculas ni espacios en los bordes), series (incluido «sin series») y repeticiones (sin espacios ni mayúsculas). El cliente compara igual; si la coincidencia no vino en los 20 resultados, el aviso es el suave: «Si ya lo tenés con las mismas series y repeticiones, se reutiliza su peso y su historial.»
Misma variante dos veces en un día: 409 «El ejercicio ya está en ese día» (board «Ya está en ese día»).
Día preseleccionado: el del «⋯» desde el que se abrió; con el botón principal, el de hoy en hora local (getDay() empieza en domingo: mapear a MONDAY…SUNDAY). Confirmado por Leandro.

## Errores y avisos

Filas: Errores · mobile · Errores · web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Er-m-404](Er-m-404.dc.html) | Plan no encontrado (404) | 390×844 | [ver](shots/Er-m-404.jpg) |
| [Er-m-toasts](Er-m-toasts.dc.html) | Avisos: éxito y error | 390×844 | [ver](shots/Er-m-toasts.jpg) |
| [Er-m-red-form](Er-m-red-form.dc.html) | Sin conexión al guardar | 390×844 | [ver](shots/Er-m-red-form.jpg) |
| [Er-m-archivado-409](Er-m-archivado-409.dc.html) | Plan archivado desde otro dispositivo | 390×844 | [ver](shots/Er-m-archivado-409.jpg) |
| [Er-w-404](Er-w-404.dc.html) | Plan no encontrado (404) | 1440×980 | [ver](shots/Er-w-404.jpg) |
| [Er-w-toasts](Er-w-toasts.dc.html) | Avisos: éxito y error | 1440×980 | [ver](shots/Er-w-toasts.jpg) |
| [Er-w-red-form](Er-w-red-form.dc.html) | Sin conexión al guardar | 1440×980 | [ver](shots/Er-w-red-form.jpg) |
| [Er-w-archivado-409](Er-w-archivado-409.dc.html) | Plan archivado desde otro dispositivo | 1440×1120 | [ver](shots/Er-w-archivado-409.jpg) |

### Decisiones y notas

#### MENSAJES EXACTOS

La API devuelve estos textos en español y el cliente los muestra tal cual (getErrorMessage). 404: «Plan no encontrado», «Día no encontrado», «Ejercicio no encontrado». 409: «El plan está archivado», «El ejercicio ya está en ese día», «Ya existe un ejercicio con ese nombre, series y repeticiones», «El plan ya tiene ese día», «La lista no coincide con los ejercicios del día».
Red o error inesperado: el fallback propio de cada acción (tabla de al lado). Timeout: «El servidor tardó demasiado en responder. Revisá tu conexión e intentá de nuevo.» 504 en una escritura: «El servidor tardó demasiado en procesar el pedido. Revisá si se aplicó antes de intentar de nuevo.» Servidor dormido: «Despertando el servidor, puede tardar hasta un minuto y medio…» (patrón global, no se rediseña).

#### QUÉ HACE LA UI

Carga (GET) que falla: estado de error con Reintentar; los 4xx no se reintentan solos. 404 al abrir un plan: pantalla «Plan no encontrado» con «Ver mis planes», sin Reintentar. Escritura con 404: aviso con el texto de la API y se vuelve a pedir el plan.
Escritura con 409 «El plan está archivado» (se archivó desde otro dispositivo): se cierra la hoja o el modal, aviso con el texto, y se revalida: el plan pasa a solo lectura.
Otros 409 de formulario: banner dentro del formulario, que no se cierra.
Red en una escritura: aviso de error y el formulario queda abierto con lo que se cargó.

#### TEXTOS DE LOS AVISOS

Éxito: Plan creado · Plan renombrado · Plan archivado · Plan desarchivado · Plan eliminado · Ejercicio agregado · Ejercicio actualizado · Ejercicio movido · Ejercicio quitado · Día cambiado · Día borrado · Orden guardado · Peso guardado · Peso quitado.
Fallback de error: No se pudo crear el plan · No se pudo renombrar el plan · No se pudo archivar el plan · No se pudo desarchivar el plan · No se pudo eliminar el plan · No se pudo agregar el ejercicio · No se pudo guardar el ejercicio · No se pudo mover el ejercicio · No se pudo quitar el ejercicio · No se pudo cambiar el día · No se pudo borrar el día · No se pudo guardar el orden · No se pudo guardar el peso · No se pudo quitar el peso. Un 400 de validación no debería llegar (el cliente valida antes): si llega, el fallback de la acción. En listas: No se pudieron cargar tus planes · No se pudo cargar tu plan.

## Navegación

Filas: Navegación · mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Na-m-mas](Na-m-mas.dc.html) | Más → Gimnasio | 390×844 | [ver](shots/Na-m-mas.jpg) |

### Decisiones y notas

#### NAVEGACIÓN

Mobile: Gimnasio NO es una tab. Las tabs son Inicio, Media y Alacena; Gimnasio se abre desde «Más» → fila «Gimnasio», como pantalla de stack encima de las tabs: sin barra de tabs y con flecha Volver que regresa a Más. «Mis planes» es otra pantalla del stack (/gym/plans). Web: ítem «Gimnasio» de la barra lateral.
Plan por defecto: /gym abre el último plan visto en ese dispositivo; si no hay o ya no existe, el primero de GET /plans (activos primero, el más nuevo primero); sin planes activos, «No tenés planes activos». Mis planes pagina de a 50 con «Ver más»; el selector de la web pide hasta 100.
Confirmado por Leandro.

#### ESTADO EN EL CÓDIGO

packages/shared/src/navigation/registry.ts tiene gym: { availableOn: [] }. Por eso hoy Gimnasio figura «Pronto» en la barra de web y «Próximamente» en «Más». El diseño lo muestra habilitado porque es lo que se implementa: los PR de web y mobile tienen que pasarlo a ['web', 'mobile'] (hasta entonces el ítem no navega). Gastos, PC Control y, en mobile, Dividir gastos siguen en «Próximamente».
