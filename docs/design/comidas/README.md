# Omni · Comidas

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/98dFYu2ycs2BgqW8TBz8N7) (versión `1796856208-cc07`). No editar a mano: se pisa en cada exportación.

130 boards (cada uno con su par `-oscuro`), 6 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `comidas.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile · Hoy

Filas: Camino feliz: sugerir y elegir · Sobras, turno siguiente, saltear y cambiar · Elegir yo, otra cosa y casos límite

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | ¿Qué comemos? · cena | 390×844 | [ver](shots/Main.jpg) |
| [Sugerencia](Sugerencia.dc.html) | Sugerencia | 390×844 | [ver](shots/Sugerencia.jpg) |
| [Sugerencia-otra](Sugerencia-otra.dc.html) | Otra sugerencia | 390×844 | [ver](shots/Sugerencia-otra.jpg) |
| [Elegida](Elegida.dc.html) | Cena registrada | 390×844 | [ver](shots/Elegida.jpg) |
| [Elegida-sobras](Elegida-sobras.dc.html) | Quedaron sobras | 390×844 | [ver](shots/Elegida-sobras.jpg) |
| [Sobras](Sobras.dc.html) | Con sobras pendientes | 390×844 | [ver](shots/Sobras.jpg) |
| [Sobras-comidas](Sobras-comidas.dc.html) | Comieron sobras | 390×844 | [ver](shots/Sobras-comidas.jpg) |
| [Manana](Manana.dc.html) | Hoy completo → mañana | 390×844 | [ver](shots/Manana.jpg) |
| [Salteada](Salteada.dc.html) | Saltear el turno | 390×844 | [ver](shots/Salteada.jpg) |
| [Cambiar](Cambiar.dc.html) | Cambiar lo registrado | 390×844 | [ver](shots/Cambiar.jpg) |
| [Elegir](Elegir.dc.html) | Elegir yo | 390×844 | [ver](shots/Elegir.jpg) |
| [Otra](Otra.dc.html) | Comimos otra cosa | 390×844 | [ver](shots/Otra.jpg) |
| [Otra-ok](Otra-ok.dc.html) | Otra cosa registrada | 390×844 | [ver](shots/Otra-ok.jpg) |
| [Agotadas](Agotadas.dc.html) | Se acabaron las opciones | 390×844 | [ver](shots/Agotadas.jpg) |
| [Fallback](Fallback.dc.html) | Todo se comió hace poco | 390×844 | [ver](shots/Fallback.jpg) |
| [Sin-platos](Sin-platos.dc.html) | Sin platos para la cena | 390×844 | [ver](shots/Sin-platos.jpg) |

### Decisiones y notas

#### PRÓXIMA COMIDA (Confirmado por Leandro)

Antes de las 16 h el turno es almuerzo; después, cena. Si el turno ya está registrado, pasa al siguiente (cena → almuerzo de mañana). El segmentado Almuerzo/Cena cambia el turno a mano solo para esta pantalla. La hora es la del dispositivo.

SUGERIME
Sorteo con peso entre los platos activos aptos para el turno y que no se comieron en los últimos N días (N = 4 por defecto, ajustable por hogar). Peso = días desde la última vez (Nunca = el máximo). Lo calcula la API (GET /meals/suggestion?slot&exclude=ids) para que web y mobile den lo mismo.

#### OTRA (Confirmado por Leandro)

Cada «Otra» manda los descartados de la ronda en exclude; la ronda vive en el cliente y se reinicia al cambiar de turno o salir de la pantalla. El texto explica por qué se sugiere («Hace 9 días que no la comen»).

LA ELIJO = REGISTRA (Confirmado por Leandro)
Un solo paso: crea la comida del turno (fecha + turno). Toast «Cena registrada». Se corrige con Cambiar o desde el historial.

QUEDARON SOBRAS
Switch en la card registrada. Al prenderlo: toast con la fecha de vencimiento (3 días, Confirmado por Leandro).

#### SOBRAS PENDIENTES

Van arriba de todo y antes del sorteo: «Comer sobras» pasa a ser el botón principal y «Sugerime» queda outline (un solo primario). «Ahora no» las oculta solo para este turno. Si hay más de una, la card muestra la que vence primero y una línea con las demás. Vencen solas a los 3 días: no hay aviso, desaparecen. Comer sobras registra la comida con el plato original y la marca «De sobras»; cuenta como haber comido ese plato para la regla de no repetir. Consume la sobra: si queda más, vuelven a prender «Quedaron sobras».

#### HOY COMPLETO

Con almuerzo y cena registrados, la pantalla ofrece el almuerzo de mañana. Elegir ahí ya registra mañana (Confirmado por Leandro): sirve para saber qué descongelar o comprar.

SALTEAR
Sin confirmación: es barato de deshacer desde el historial. Registra el turno como «Salteada» y avanza.

CAMBIAR
actionSheet: Sugerime otra, Elegir del catálogo, Comimos otra cosa, Borrar registro. Cambiar reemplaza la comida del turno (PUT), no crea otra.

#### ELEGIR YO

Hoja con buscador. Orden: Sobras pendientes, después los aptos para el turno de más viejo a más nuevo (los de la ventana de 4 días van al final con su «Hoy en el almuerzo»/«Ayer»), y al final «Solo almuerzo» (o «Solo cena»). Los pausados no aparecen. Tocar un plato registra igual que «La elijo».

COMIMOS OTRA COSA (Confirmado por Leandro)
Texto libre, máx. 60, autocompleta con lo que cargaron antes en «otra cosa» (no con el catálogo). Switch «Fue cheat meal». Nunca entra al catálogo ni se sugiere; no lleva sobras.

#### SE ACABARON LAS OPCIONES

Cuando el exclude deja el sorteo vacío, se muestra el último plato con un banner info y «Empezar de nuevo» (limpia la ronda).

CATÁLOGO CORTO
Si la ventana de N días deja afuera todo, la API sugiere el que hace más que no comen y la card lo avisa. Nunca se traba.

SIN PLATOS PARA EL TURNO
Catálogo con platos, pero ninguno activo apto: EmptyState con Agregar plato / Ver catálogo. El catálogo vacío del todo es el primer uso (página Estados).

## Mobile · Catálogo

Filas: Catálogo: alta, edición y errores · Pausar, borrar, búsqueda y ajustes

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Catalogo](Catalogo.dc.html) | Catálogo | 390×844 | [ver](shots/Catalogo.jpg) |
| [Plato-form](Plato-form.dc.html) | Nuevo plato | 390×844 | [ver](shots/Plato-form.jpg) |
| [Plato-ok](Plato-ok.dc.html) | Plato agregado | 390×844 | [ver](shots/Plato-ok.jpg) |
| [Plato-duplicado](Plato-duplicado.dc.html) | Nombre repetido (409) | 390×844 | [ver](shots/Plato-duplicado.jpg) |
| [Plato-acciones](Plato-acciones.dc.html) | Acciones del plato | 390×844 | [ver](shots/Plato-acciones.jpg) |
| [Plato-editar](Plato-editar.dc.html) | Editar plato | 390×844 | [ver](shots/Plato-editar.jpg) |
| [Plato-borrar](Plato-borrar.dc.html) | Borrar plato | 390×844 | [ver](shots/Plato-borrar.jpg) |
| [Pausados](Pausados.dc.html) | Pausados | 390×844 | [ver](shots/Pausados.jpg) |
| [Pausado-acciones](Pausado-acciones.dc.html) | Reactivar plato | 390×844 | [ver](shots/Pausado-acciones.jpg) |
| [Busqueda-vacia](Busqueda-vacia.dc.html) | Búsqueda sin resultados | 390×844 | [ver](shots/Busqueda-vacia.jpg) |
| [Ajustes](Ajustes.dc.html) | Ajustes de sugerencias | 390×844 | [ver](shots/Ajustes.jpg) |
| [Plato-404](Plato-404.dc.html) | Plato borrado por Ana (404) | 390×844 | [ver](shots/Plato-404.jpg) |

### Decisiones y notas

#### PLATO (Confirmado por Leandro)

Nombre (obligatorio, 1 a 60, único por hogar sin distinguir mayúsculas ni tildes: 409 «Ya tienen un plato con ese nombre.»), turno (Almuerzo, Cena o Los dos; se muestra «Almuerzo y cena») y esfuerzo opcional (Rápida / Elaborada). Nada de ingredientes, recetas ni macros en el MVP.

LISTA
Orden alfabético (Confirmado por Leandro). Badge a la derecha: «Hoy», «Ayer», «Hace N días» o «Nunca» (este último en color de marca). Filtros: Todos, Almuerzo, Cena, Pausados, con contador. Tocar la fila abre el actionSheet.

#### EDITAR

Misma hoja que el alta; «Guardar cambios» deshabilitado sin cambios. Renombrar no toca el historial: cada comida guarda el nombre del plato al registrarse.

AUTORÍA
Catálogo e historial son del hogar (createdById / updatedById como Alacena). En el historial se ve «Registró Ana» / «Registraste vos».

#### PAUSAR

Saca el plato del sorteo y de «Elegir yo» sin borrarlo (el guiso en verano). Toast «Plato pausado». En Pausados, el actionSheet ofrece Reactivar.

BORRAR
confirm() en hoja: «¿Borrar Milanesas con puré?» / «Sale del catálogo y no se sugiere más. Las comidas del historial lo siguen mostrando.» Las sobras pendientes de ese plato se borran con él (Confirmado por Leandro).

BÚSQUEDA
Sin resultados ofrece «Agregar «pizza»» con el nombre precargado.

#### AJUSTES (por hogar)

Icono de ajustes en el header del catálogo. «No repetir un plato durante» 1 a 14 días (default 4). Las sobras vencen a los 3 días, fijo (se muestra pero no se edita).

404
Si Ana borró el plato mientras lo editabas: toast error «Ese plato ya no existe» y se revalida la lista.

## Mobile · Historial

Filas: Historial: ver, corregir y cargar · Borrar y vacío

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Historial](Historial.dc.html) | Historial | 390×844 | [ver](shots/Historial.jpg) |
| [Hist-acciones](Hist-acciones.dc.html) | Acciones de una comida | 390×844 | [ver](shots/Hist-acciones.jpg) |
| [Hist-editar](Hist-editar.dc.html) | Cambiar una comida | 390×844 | [ver](shots/Hist-editar.jpg) |
| [Hist-pasada](Hist-pasada.dc.html) | Cargar comida pasada | 390×844 | [ver](shots/Hist-pasada.jpg) |
| [Hist-pasada-409](Hist-pasada-409.dc.html) | Turno ya cargado (409) | 390×844 | [ver](shots/Hist-pasada-409.jpg) |
| [Hist-borrar](Hist-borrar.dc.html) | Borrar una comida | 390×844 | [ver](shots/Hist-borrar.jpg) |
| [Hist-borrada](Hist-borrada.dc.html) | Comida borrada | 390×844 | [ver](shots/Hist-borrada.jpg) |
| [Historial-vacio](Historial-vacio.dc.html) | Historial vacío | 390×844 | [ver](shots/Historial-vacio.jpg) |

### Decisiones y notas

#### HISTORIAL

Agrupado por día, del más nuevo al más viejo, siempre con las dos filas (Almuerzo, Cena). Un turno vacío dice «Sin registrar» con «Cargar». Fechas como «Domingo 29/11». «Ver más» trae 10 días más.

BADGES
De sobras (marca), Dejó sobras (acento), Cheat meal (destructivo), Salteada y Fuera del catálogo (atenuados). Una fila puede tener más de uno.

CARGAR COMIDA PASADA
Fecha (hasta 30 días atrás, Confirmado por Leandro), turno y qué comieron: Del catálogo (select), Otra cosa (texto + cheat) o Salteada. Turno ya cargado: 409 en banner con el mensaje de la API.

#### ACCIONES DE UNA COMIDA (actionSheet)

Cambiar lo que comieron, «Quedaron sobras» / «Ya no quedan sobras» (según el estado), Borrar. Cambiar abre la misma hoja con fecha y turno fijos.

#### BORRAR UNA COMIDA

confirm(): «¿Borrar la cena del domingo 29/11?» / «Guiso de lentejas sale del historial y se puede volver a sugerir. Las sobras pendientes de esa comida también se borran.» Toast «Comida borrada». El turno queda «Sin registrar».

## Web

Filas: Web · Hoy · Web · cambiar, elegir, otra cosa y 409 · Web · catálogo · Web · ajustes e historial · Web · primer uso y estados

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [W-hoy](W-hoy.dc.html) | Web · ¿Qué comemos? | 1440×980 | [ver](shots/W-hoy.jpg) |
| [W-sobras](W-sobras.dc.html) | Web · con sobras | 1440×980 | [ver](shots/W-sobras.jpg) |
| [W-sugerencia](W-sugerencia.dc.html) | Web · sugerencia | 1440×980 | [ver](shots/W-sugerencia.jpg) |
| [W-elegida](W-elegida.dc.html) | Web · cena registrada | 1440×980 | [ver](shots/W-elegida.jpg) |
| [W-cambiar](W-cambiar.dc.html) | Web · cambiar lo registrado | 1440×980 | [ver](shots/W-cambiar.jpg) |
| [W-elegir](W-elegir.dc.html) | Web · elegir yo | 1440×980 | [ver](shots/W-elegir.jpg) |
| [W-otra](W-otra.dc.html) | Web · comimos otra cosa | 1440×980 | [ver](shots/W-otra.jpg) |
| [W-409](W-409.dc.html) | Web · Ana registró antes (409) | 1440×980 | [ver](shots/W-409.jpg) |
| [W-catalogo](W-catalogo.dc.html) | Web · catálogo | 1440×980 | [ver](shots/W-catalogo.jpg) |
| [W-catalogo-menu](W-catalogo-menu.dc.html) | Web · menú del plato | 1440×980 | [ver](shots/W-catalogo-menu.jpg) |
| [W-plato-form](W-plato-form.dc.html) | Web · nuevo plato | 1440×980 | [ver](shots/W-plato-form.jpg) |
| [W-plato-borrar](W-plato-borrar.dc.html) | Web · borrar plato | 1440×980 | [ver](shots/W-plato-borrar.jpg) |
| [W-ajustes](W-ajustes.dc.html) | Web · ajustes | 1440×980 | [ver](shots/W-ajustes.jpg) |
| [W-historial](W-historial.dc.html) | Web · historial | 1440×980 | [ver](shots/W-historial.jpg) |
| [W-hist-pasada](W-hist-pasada.dc.html) | Web · cargar comida pasada | 1440×980 | [ver](shots/W-hist-pasada.jpg) |
| [W-hist-borrar](W-hist-borrar.dc.html) | Web · borrar una comida | 1440×980 | [ver](shots/W-hist-borrar.jpg) |
| [W-primer-uso](W-primer-uso.dc.html) | Web · primer uso | 1440×980 | [ver](shots/W-primer-uso.jpg) |
| [W-carga](W-carga.dc.html) | Web · cargando | 1440×980 | [ver](shots/W-carga.jpg) |
| [W-error](W-error.dc.html) | Web · error al cargar | 1440×980 | [ver](shots/W-error.jpg) |

### Decisiones y notas

#### WEB

Mismas reglas y textos que mobile. Dos columnas: a la izquierda el turno (card principal + accesos), a la derecha sobras, el resumen de hoy y ayer. Las tabs Hoy / Catálogo / Historial son rutas (/meals, /meals/catalog, /meals/history).

#### En web, «Cambiar» abre un Menu (no actionSheet) y elegir / otra cosa son modales. Borrar registro usa el mismo alertdialog que el historial.

#### Catálogo en tabla: Plato, Turno, Esfuerzo, Última vez y menú ⋯ (Editar, Pausar, Borrar). «Agregar plato» y Ajustes en el header.

## Estados y errores

Filas: Primer uso y carga · Concurrencia y red

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Primer-uso](Primer-uso.dc.html) | Primer uso | 390×844 | [ver](shots/Primer-uso.jpg) |
| [Tipicos](Tipicos.dc.html) | Platos típicos | 390×844 | [ver](shots/Tipicos.jpg) |
| [Tipicos-ok](Tipicos-ok.dc.html) | Catálogo inicial cargado | 390×844 | [ver](shots/Tipicos-ok.jpg) |
| [Carga](Carga.dc.html) | Cargando | 390×844 | [ver](shots/Carga.jpg) |
| [Error](Error.dc.html) | Error al cargar | 390×844 | [ver](shots/Error.jpg) |
| [Wake](Wake.dc.html) | Servidor despertando | 390×844 | [ver](shots/Wake.jpg) |
| [Hoy-409](Hoy-409.dc.html) | Ana registró antes (409) | 390×844 | [ver](shots/Hoy-409.jpg) |
| [Red](Red.dc.html) | Sin conexión al elegir | 390×844 | [ver](shots/Red.jpg) |

### Decisiones y notas

#### PRIMER USO

Catálogo vacío: EmptyState con «Elegir platos típicos» (hoja con 12 chips, multi-selección) o «Agregar uno a mano». Los típicos entran como «Los dos» y sin esfuerzo, en un solo POST (bulk). La lista de típicos vive en @omni/shared. «Comimos otra cosa» funciona igual sin catálogo.

ESTADOS
LoadingState con skeleton, ErrorState con Reintentar (el error de SWR nunca se muestra como vacío) y server-wake como banner info arriba, con el texto de SERVER_WAKE_MESSAGE.

#### HOGAR COMPARTIDO: DOS PERSONAS A LA VEZ

Una comida por hogar + fecha + turno (único en la base). Si Ana registró la cena mientras vos mirabas la sugerencia, el POST responde 409: banner destructivo con el mensaje de la API en negrita y la línea de ayuda, y la pantalla se revalida mostrando lo que cargó Ana. Hoy revalida al enfocar (como la lista de media).

RED
Toast error «No pudimos registrar la cena» y la sugerencia queda en pantalla para reintentar.

## Navegación

Filas: Navegación e Inicio

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Mas](Mas.dc.html) | Más → Comidas | 390×844 | [ver](shots/Mas.jpg) |
| [Widget](Widget.dc.html) | Widget en Inicio | 390×844 | [ver](shots/Widget.jpg) |

### Decisiones y notas

#### NAVEGACIÓN

Nueva entrada del registro: meals → label «Comidas», path /meals, después de Alacena en MAIN_NAV_ORDER. Mobile: no es tab, se abre desde «Más» como pantalla de stack con Volver (Confirmado por Leandro); el acceso diario rápido es el widget de Inicio. Hasta que el PR la habilite figura «Pronto» / «Próximamente».

WIDGET DE INICIO
Muestra el turno actual: sin elegir (con sobras si hay y botón Sugerime) o ya registrado (nombre del plato y qué falta). Usa los tokens del tema, como los demás widgets.

#### FUERA DEL MVP (Confirmado por Leandro)

Planificar varios días, ingredientes conectados con Alacena (sugerir con lo que hay y mandar faltantes a la lista de compras), recetas, fotos y macros. Fase 2 natural: ingredientes ↔ Alacena.
