# Omni — Design System

Omni es un hub personal: películas y series, gimnasio, alacena, gastos y juntadas en un mismo lugar, en web (Mantine) y mobile (Expo + Tamagui). Este sistema documenta **v2**, la dirección visual del epic [#136](https://github.com/Leancoggiola/omni/issues/136): cálida, tranquila y de vida diaria, con identidad propia.

La fuente de verdad sigue siendo el código: `packages/shared/src/theme/tokens.ts` y `docs/design-system.md`. Todo lo que documenta este sistema está en código; donde web y mobile difieren, cada componente lo anota. Última revisión contra el código: 27/11/2026 (`develop@c5a2616`).

## Principios

- **Cálido, nunca frío.** Fondos y bordes tirando a marrón: nada de blanco puro ni gris neutro como fondo (`canvas`, `surface`, `hairline`, `border-subtle`).
- **Un solo primario.** La acción principal y el FAB van en `primary-fill` (marrón casi negro en claro). No hay un segundo color de acción.
- **El acento es escaso.** Terracota (`accent`) marca lo que está en curso o lo que tiene que destacar; si todo es terracota deja de ser acento.
- **Sage es terminado.** `success` significa completado, saldado o visto, nada más.
- **Escalas de 4.** Radios, sombras y casi todo el espaciado y las alturas salen de múltiplos de 4. Quedan afuera `space-3xs`, los paddings de botón y badge y varios interlineados.
- **Misma API en web y mobile.** Un componente se llama igual y tiene las mismas variantes en los dos clientes (`PageHeader` ↔ `ScreenHeader`, `notify*`, `confirm`).

## Voz y contenido

- Español rioplatense, de vos: "Cargá el primero acá abajo", "Te deben $ 24.000".
- Frases cortas, sin signos de exclamación salvo en la bienvenida, sin emoji.
- Mayúscula solo al inicio ("Nueva juntada", no "Nueva Juntada"). Los badges y los separadores de día van en mayúsculas por estilo (`text-xs`, `overline`).
- Montos con `$`, espacio y punto de miles: `$ 96.000`. Fechas cortas: `18/10`, "sábado 18".
- Los botones dicen la acción con verbo: "Agregar gasto", "Marcar como saldado". Nunca "OK" o "Aceptar" solos.
- Los estados vacíos invitan a la acción y explican qué va a pasar ("Cada gasto aparece en este feed y las cuentas se calculan solas").

## Fundamentos visuales

### Fondo

Toda pantalla usa `canvas` con dos manchas radiales suaves: `glow-peach` arriba a la derecha y `glow-lilac` a la izquierda, a media altura (en web van arriba a la izquierda y abajo a la derecha). Son decorativas: el texto siempre va sobre una card o sobre el canvas limpio, nunca sobre la mancha directamente. En oscuro las manchas son apenas perceptibles.

### Superficies

| Superficie | Token | Uso |
| --- | --- | --- |
| Canvas | `canvas` | Fondo de pantalla |
| Card glass | `surface-glass` + `glass-border` + `shadow-card`, `radius-xl` | Contenido agrupado, burbujas del feed, tab bar, navbar |
| Sólida | `surface` | Hojas inferiores, modales, inputs, toasts |
| Destacada | `card-gradient-from` → `card-gradient-to` a 215° | Una por pantalla como máximo (efemérides de Inicio); texto en negro |
| Wash | `primary-surface`, `accent-surface`, `success-surface`, `destructive-surface` | Estados y selección |

### Color

- Texto: `text` sobre todo; `text-dimmed` (alias `text-muted`) para metadatos: `GRAY[6]` en claro, 5,5:1 sobre canvas.
- Marca como texto: `primary` (`BRAND[6]` en claro), también sobre `primary-surface` (5,7:1).
- Todo par de texto llega a AA (4,5:1) en claro **y** en oscuro; lo cuida el test de contraste de `apps/mobile/src/theme/contrast.test.ts`. Los valores de `text-primary` y `text-dimmed` en claro se corrigieron en #137, y los de `destructive`, `warning` e `info` como texto en #318.
- Relleno principal: `primary-fill` con `on-primary-fill`. Destructivo: `destructive-fill`. Terminar algo: `success-fill`.
- Nada de verdes ni azules crudos de Mantine (`color="green"`): usar los alias semánticos. `info` es el único azul.
- Colores de avatar por persona: marca para el usuario propio y, para el resto, sage, terracota, marca y gris en ese orden (`participantTones` de `@omni/shared`); siempre con iniciales, nunca solo color.

### Tipografía

- **Montserrat** (400 · 500 · 600 · 700) para todo el texto de la UI, en web y mobile.
- **Bricolage Grotesque** 800 para títulos display (700 en `display-md` y en títulos de estados): títulos de pantalla, el nombre del saludo, montos protagonistas y títulos de estados vacíos. Sin itálica: una palabra por título puede ir en `primary` (`display-accent`), en el mismo peso: "Gastos **compartidos**".
- Bricolage Grotesque nunca va en párrafos, labels ni botones.
- Botones y labels en peso 600; títulos de card en 700.

### Espaciado, radios y alturas

- Margen lateral mobile `space-md` (16); padding de card `space-lg` (20); entre secciones `space-xl` (24).
- Radios: inputs y banners `radius-md` (12), toasts `radius-lg` (16), cards `radius-xl` (24), hojas `radius-2xl` (32), pills `radius-full`.
- Controles: 36 / 44 / 48 (`control-sm` / `-md` / `-lg`). 44 es el mínimo tocable: lo más chico completa con `hitSlop`.

### Elevación

`shadow-card` para lo que está apoyado y `shadow-float` para lo que flota (tab bar, FAB, toasts). `shadow-sheet` va hacia arriba, en hojas fijas al borde inferior. Las sombras son cálidas (marrón con poca opacidad), no grises.

### Íconos

Phosphor en los dos clientes (`@phosphor-icons/react` y `phosphor-react-native`) con el mismo nombre. Regular por defecto, `fill` en el ítem activo de la tab bar y `bold` dentro de botones. Tamaños: 16 en botones sm, 18 en md, 20–22 en navegación. Un ícono nuevo se elige una vez y se usa igual en los dos clientes. Las previews de este sistema dibujan íconos de trazo aproximados: el nombre real de Phosphor está en el README de cada componente.

### Movimiento

Hojas que suben desde abajo, toasts que entran desde arriba y el progreso del carrusel de efemérides. Con "reducir movimiento" todo queda quieto.

## Patrones

- **Feed + hoja inferior** (División de gastos): el contenido se lee como una conversación (`FeedItem`) y lo que se carga o se resuelve vive en una hoja fija abajo (`QuickComposer`, `Sheet`).
- **Lista con acción flotante**: filas (`ListRow`) en cards glass y un `Fab` para crear.
- **Card destacada**: una sola por pantalla, con el degradé de marca (`HighlightCard`).
- Botones en mobile: centrados, a lo ancho y apilados (confirmar arriba en filled, cancelar abajo en outline). En web: alineados a la derecha.
- Estados obligatorios en toda pantalla con datos: carga, vacío y error (`States`).

## Estado de implementación

Todo está en código. Web y mobile difieren en botones, chips, selector segmentado, estados, inputs, switch, botón de ícono y toasts: cada componente lo anota y las previews dibujan la forma de mobile.

La dirección v2 viene del epic [#136](https://github.com/Leancoggiola/omni/issues/136).

## Claro y oscuro

Todo existe en los dos temas: cada token de color tiene valor claro y oscuro, cada preview de componente muestra las dos versiones lado a lado, y cada canvas de módulo tiene cada pantalla en claro y en oscuro. Una pieza que se ve bien solo en un tema no está terminada.

## Cómo se usa

- Cada módulo tiene su canvas de diseño (páginas Mobile, Web y Estados) hecho sobre este sistema, que es el predeterminado. Ninguna pantalla nueva se codea sin su canvas ([#48](https://github.com/Leancoggiola/omni/issues/48)).
- En el código, los colores salen siempre de los tokens semánticos (`SEMANTIC` en mobile, CSS vars `--mantine-color-*` en web); nunca hex sueltos.

## No sincronizado

- Fuentes: Montserrat y Bricolage Grotesque son de Google Fonts; no hay archivos en el sistema.
- Íconos: Phosphor no se copió como asset; las previews usan trazos aproximados.
- Componentes: las previews son **renditions estáticas** en HTML, escritas a mano desde `apps/mobile/src/shared/ui` y `apps/web/src/shared/ui`. No se construyó la librería real (Tamagui y Mantine no corren acá).
- Escalas crudas no incluidas: GRAY, DARK, BLUE, GREEN, RED, ORANGE, INDIGO, LIME, YELLOW, PINK (se usan solo vía semánticos).
