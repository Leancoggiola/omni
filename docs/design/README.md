# Diseños de Omni

> Exportado desde los canvas de diseño (artifacts tipo Design sobre el Design System) con `.claude/skills/canvas-modulo/scripts/export-docs.mjs`. No editar a mano: el canvas es la fuente de verdad y cada exportación pisa esta carpeta. Para actualizarla, `/design-export`.

Cada carpeta tiene un `README.md` con las páginas del canvas, los boards (claro; el oscuro es el par `-oscuro`), las capturas y las notas de decisión, que son el contrato de UI para web y mobile.

| Módulo | Boards | Canvas |
| --- | --- | --- |
| [Login](login/README.md) | 28 | [abrir](https://claude.ai/artifact/RS1pzHJa9Z483Fm8qWvpeJ) |
| [Inicio](inicio/README.md) | 30 | [abrir](https://claude.ai/artifact/WFjcPzKkX5L65Ew6QEZkNj) |
| [Media](media/README.md) | 30 | [abrir](https://claude.ai/artifact/45koqUdjjThdptGn55TwF2) |
| [Lista compartida de películas](lista-compartida/README.md) | 2 | [abrir](https://claude.ai/artifact/UgZi5nYEoZtQox6ujkEaEZ) |
| [Gimnasio](gimnasio/README.md) | 186 | [abrir](https://claude.ai/artifact/TBh86u8BzX9SGdZBmTX6i5) |
| [Alacena](alacena/README.md) | 84 | [abrir](https://claude.ai/artifact/NoEeE4KGtSwqRmesPaqweZ) |
| [Comidas](comidas/README.md) | 130 | [abrir](https://claude.ai/artifact/98dFYu2ycs2BgqW8TBz8N7) |
| [División de gastos](division-gastos/README.md) | 56 | [abrir](https://claude.ai/artifact/T15fsZDQX4aasss1MLLUjF) |
| [Notificaciones](notificaciones/README.md) | 36 | [abrir](https://claude.ai/artifact/WxgizhroKXxkmXChSjYu6s) |
| [Perfil y Más](perfil/README.md) | 26 | [abrir](https://claude.ai/artifact/LSMeWq5zY9s2ZFVygsjkDJ) |
| [Administración](administracion/README.md) | 34 | [abrir](https://claude.ai/artifact/AdS96mycgHCPfo2cRTFji6) |
| [Gastos personales](gastos-personales/README.md) | 88 | [abrir](https://claude.ai/artifact/CouSjiCbe2s2vwLM6fciPa) |
| [Juegos](juegos/README.md) | 58 | [abrir](https://claude.ai/artifact/LuYLSkcxiQJwgh7wsXDtEj) |

## Compartido

- `_shared/omni-theme.css`: theme del Design System (tokens claro/oscuro y clases `om-*`).
- `_shared/ds/README.md` y `_shared/ds/tokens.json`: voz, fundamentos y tokens del [Design System](https://claude.ai/artifact/LVyYp2tYiGaebDzsMpagj4).
- `canvases.json`: qué canvas se exporta a qué carpeta y cómo se mapean sus uploads.

## Ver los boards en el navegador

Los `*.dc.html` necesitan el runtime de los canvas en `_shared/support.js`, que no se versiona. Se obtiene con la tool de artifacts (`read_file` de `artifact-type/dc-runtime.js` de cualquier canvas) y lo copia el exportador con `--runtime`. Con el runtime en su lugar, servir `docs/design/` con cualquier servidor estático y abrir `<módulo>/<Board>.dc.html`. Sin runtime, usar las capturas de `shots/`.
