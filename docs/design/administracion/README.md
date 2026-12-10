# Omni · Administración

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/AdS96mycgHCPfo2cRTFji6) (versión `1795783227-543a`). No editar a mano: se pisa en cada exportación.

34 boards (cada uno con su par `-oscuro`), 4 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Administración · claro | 1440×980 | [ver](shots/Main.jpg) |
| [Web-crear](Web-crear.dc.html) | 2 · Crear usuario · claro | 1440×980 | [ver](shots/Web-crear.jpg) |
| [Web-creado](Web-creado.dc.html) | 3 · Usuario creado · claro | 1440×980 | [ver](shots/Web-creado.jpg) |
| [Web-eliminar](Web-eliminar.dc.html) | 4 · Eliminar usuario · claro | 1440×980 | [ver](shots/Web-eliminar.jpg) |
| [Web-eliminado](Web-eliminado.dc.html) | 5 · Usuario eliminado · claro | 1440×980 | [ver](shots/Web-eliminado.jpg) |

### Decisiones y notas

#### Cambios en esta página (27/11, según develop@c5a2616)

Barra web: Gimnasio, Alacena y Dividir gastos figuran habilitados; siguen como Pronto solo Gastos y PC Control (NAV_REGISTRY).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Mas-admin](Mas-admin.dc.html) | 1 · Más (ADMIN) · claro | 390×844 | [ver](shots/Mas-admin.jpg) |
| [Mas-abajo](Mas-abajo.dc.html) | 2 · Más, final de la lista · claro | 390×844 | [ver](shots/Mas-abajo.jpg) |
| [Mas-usuario](Mas-usuario.dc.html) | 3 · Más (USER) · claro | 390×844 | [ver](shots/Mas-usuario.jpg) |

### Decisiones y notas

#### Administración solo aparece para rol ADMIN, en una tarjeta propia debajo de Módulos, y abre la pantalla de usuarios. La mesa 2 muestra el final de la lista con el scroll al fondo.

#### Cambios en esta página (27/11, según develop@c5a2616)

"Más": Gimnasio, Dividir gastos y Administración están habilitados y llevan chevron. Gastos y PC Control siguen como Próximamente.

## Estados

Filas: Estados y casos borde

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando usuarios · claro | 1440×980 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Error al cargar · claro | 1440×980 | [ver](shots/Est-error.jpg) |
| [Est-vacio](Est-vacio.dc.html) | Sin usuarios · claro | 1440×980 | [ver](shots/Est-vacio.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando · claro | 1440×980 | [ver](shots/Est-despertando.jpg) |
| [Est-crear-validacion](Est-crear-validacion.dc.html) | Crear: validación · claro | 1440×980 | [ver](shots/Est-crear-validacion.jpg) |
| [Est-crear-fallo](Est-crear-fallo.dc.html) | Crear: usuario duplicado · claro | 1440×980 | [ver](shots/Est-crear-fallo.jpg) |
| [Est-eliminar-fallo](Est-eliminar-fallo.dc.html) | Eliminar falló · claro | 1440×980 | [ver](shots/Est-eliminar-fallo.jpg) |

## Administración mobile (#235)

Filas: Administración mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Exp-admin](Exp-admin.dc.html) | Administración mobile · claro | 390×844 | [ver](shots/Exp-admin.jpg) |
| [Exp-crear](Exp-crear.dc.html) | Crear usuario mobile · claro | 390×844 | [ver](shots/Exp-crear.jpg) |

### Decisiones y notas

#### Administración y Crear usuario en mobile ya están implementadas (#235). Estas mesas fueron el diseño de partida y no se volvieron a comparar con el código. En web, un USER que entra a /admin vuelve a Inicio sin aviso (AdminRoute).
