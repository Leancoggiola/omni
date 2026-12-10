# Omni · Notificaciones

> Generado por `.claude/skills/canvas-modulo/scripts/export-docs.mjs` desde [el canvas](https://claude.ai/artifact/WxgizhroKXxkmXChSjYu6s) (versión `1795091522-e9b5`). No editar a mano: se pisa en cada exportación.

36 boards (cada uno con su par `-oscuro`), 3 páginas. Los boards (`*.dc.html`) usan `../_shared/omni-theme.css` y `notificaciones.css`; las capturas claras están en `shots/`. Para abrirlos en el navegador ver [docs/design/README.md](../README.md).

## Mobile

Filas: Mobile

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Main](Main.dc.html) | 1 · Bandeja · claro | 390×844 | [ver](shots/Main.jpg) |
| [Entrada](Entrada.dc.html) | 2 · Inicio con la campana · claro | 390×844 | [ver](shots/Entrada.jpg) |
| [Permiso](Permiso.dc.html) | 3 · Pedir permiso · claro | 390×844 | [ver](shots/Permiso.jpg) |
| [Ajustes](Ajustes.dc.html) | 4 · Ajustes por tipo · claro | 390×844 | [ver](shots/Ajustes.jpg) |
| [Push](Push.dc.html) | 5 · Push del resumen (Android) · claro | 390×844 | [ver](shots/Push.jpg) |

### Decisiones y notas

#### Propuesta completa de #48: nada de esto existe hoy en el código (el módulo viejo se borró en #112). La bandeja es una ruta de stack, como Perfil: se abre desde la campana de Inicio, que muestra las no leídas, y desde una fila Notificaciones en Más. Cada mañana a las 8:00 (hora de Argentina) llega un push con el resumen; en la bandeja cada aviso queda por separado.

#### Qué avisa: la efeméride del día, los gastos vencidos y los que vencen hoy, y las juntadas con deuda sin saldar una vez por semana (acá, los lunes). Control: un interruptor general y uno por tipo. Se propone una pantalla propia de Ajustes, a la que se llega desde la bandeja y desde Perfil › Preferencias, en lugar del switch único de hoy. El permiso de Android se pide recién después de la hoja explicativa.

## Web

Filas: Web

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Web-bandeja](Web-bandeja.dc.html) | Web · Bandeja · claro | 1440×980 | [ver](shots/Web-bandeja.jpg) |
| [Web-panel](Web-panel.dc.html) | Web · Panel de la campana · claro | 1440×980 | [ver](shots/Web-panel.jpg) |
| [Web-permiso](Web-permiso.dc.html) | Web · Activar push en el navegador · claro | 1440×980 | [ver](shots/Web-permiso.jpg) |
| [Web-ajustes](Web-ajustes.dc.html) | Web · Ajustes por tipo · claro | 1440×980 | [ver](shots/Web-ajustes.jpg) |
| [Web-bloqueado](Web-bloqueado.dc.html) | Web · Navegador bloqueado · claro | 1440×980 | [ver](shots/Web-bloqueado.jpg) |
| [Web-sin-soporte](Web-sin-soporte.dc.html) | Web · Navegador sin push · claro | 1440×980 | [ver](shots/Web-sin-soporte.jpg) |

### Decisiones y notas

#### Web: la campana vive en el navbar, al lado del logo, con el contador de no leídas. El panel muestra los últimos avisos y Ver todas lleva a la bandeja. El permiso del navegador (Web Push) se pide solo cuando la persona toca Activar en el aviso de la bandeja, nunca al cargar la página. Navegador bloqueado o sin soporte: la bandeja sigue funcionando y lo explica.

## Estados

Filas: Estados y casos borde

| Board | Título | Tamaño | Captura |
| --- | --- | --- | --- |
| [Est-carga](Est-carga.dc.html) | Cargando · claro | 390×844 | [ver](shots/Est-carga.jpg) |
| [Est-error](Est-error.dc.html) | Error al cargar · claro | 390×844 | [ver](shots/Est-error.jpg) |
| [Est-vacia](Est-vacia.dc.html) | Estás al día · claro | 390×844 | [ver](shots/Est-vacia.jpg) |
| [Est-despertando](Est-despertando.dc.html) | API despertando · claro | 390×844 | [ver](shots/Est-despertando.jpg) |
| [Est-apagadas](Est-apagadas.dc.html) | Notificaciones apagadas · claro | 390×844 | [ver](shots/Est-apagadas.jpg) |
| [Est-denegado](Est-denegado.dc.html) | Permiso denegado en Android · claro | 390×844 | [ver](shots/Est-denegado.jpg) |
| [Est-pref](Est-pref.dc.html) | No se pudo guardar · claro | 390×844 | [ver](shots/Est-pref.jpg) |

### Decisiones y notas

#### A definir al tomarlo (#48): dónde corre el envío programado (la API se duerme sin tráfico), el registro de dispositivos y qué hacer con un token vencido, qué guarda la bandeja y por cuánto tiempo, y si el control por tipo vive en Perfil o en esta pantalla propia. Apagadas = el interruptor general en off: la bandeja conserva el historial y ofrece activarlas.
