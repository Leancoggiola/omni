# Omni · Login

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/RS1pzHJa9Z483Fm8qWvpeJ) (versión `1795783184-3f09`). No editar a mano: se pisa en cada exportación.

28 boards (cada uno con su par `-oscuro`), 4 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Login · claro | 390×844 | [ver](shots/Main.jpg) |
| [Recordado](Recordado.dc.html) | 2 · Usuario recordado · claro | 390×844 | [ver](shots/Recordado.jpg) |
| [Foco](Foco.dc.html) | 3 · Foco en contraseña · claro | 390×844 | [ver](shots/Foco.jpg) |
| [Validacion](Validacion.dc.html) | 4 · Validación por campo · claro | 390×844 | [ver](shots/Validacion.jpg) |
| [Error](Error.dc.html) | 5 · Error del servidor · claro | 390×844 | [ver](shots/Error.jpg) |
| [Ingresando](Ingresando.dc.html) | 6 · Ingresando · claro | 390×844 | [ver](shots/Ingresando.jpg) |
| [Arranque](Arranque.dc.html) | 7 · Arranque en frío · claro | 390×844 | [ver](shots/Arranque.jpg) |

### Decisiones y notas

#### Cambios en esta página (27/11, según develop@c5a2616)

Mesa 7: animación de arranque en frío (#332). Sigue a la splash nativa (mismo fondo según el sistema y logo de 200). El logo gira como mínimo 800 ms y mientras la sesión no se resuelve; con la pantalla destino lista crece hacia su centro y la capa se desvanece en 400 ms (login, Inicio o sesión sin verificar). Con reducir movimiento queda quieto y solo se desvanece en 250 ms. La mesa repite la secuencia en bucle.

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-login](Web-login.dc.html) | Web · Login · claro | 1440×980 | [ver](shots/Web-login.jpg) |
| [Web-despertando](Web-despertando.dc.html) | Web · API despertando · claro | 1440×980 | [ver](shots/Web-despertando.jpg) |

## Estados

Filas: Estados y casos borde

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Verificando sesión · claro | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-sesion](Est-sesion.dc.html) | Sesión sin verificar · claro | 390×844 | [ver](shots/Est-sesion.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando · claro | 390×844 | [ver](shots/Est-despertando.jpg) |
| [Est-offline](Est-offline.dc.html) | Sin conexión (hoy) · claro | 390×844 | [ver](shots/Est-offline.jpg) |

## Exploraciones

Filas: Propuesta

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Exp-offline](Exp-offline.dc.html) | Sin conexión · propuesta · claro | 390×844 | [ver](shots/Exp-offline.jpg) |
