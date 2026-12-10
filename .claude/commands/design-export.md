---
description: Sincroniza docs/design con los canvas de diseño (artifacts tipo Design) que cambiaron.
allowed-tools: Bash, Read, Write, mcp__claude-artifacts__list_artifacts, mcp__claude-artifacts__get_artifact, mcp__claude-artifacts__read_file, mcp__claude-artifacts__list_assets, mcp__claude-artifacts__read_asset
---

Exportá a `docs/design/` los canvas listados en `docs/design/canvases.json`. $ARGUMENTS puede nombrar carpetas (`/design-export comidas gimnasio`) o `todo`; sin argumentos, solo los que cambiaron.

1. **Qué cambió.** `list_artifacts` (query `Omni`) y comparar la `version` de cada slug con la del manifiesto. Un canvas sin cambios se saltea salvo que $ARGUMENTS lo pida. Un canvas «Omni · …» que no está en el manifiesto se agrega (carpeta en kebab-case, sin acentos) antes de seguir.
2. **Descargar** a una carpeta nueva del scratchpad (`<descargas>`): `read_file` con `paths` guarda cada archivo en `<descargas>/<slug>/...`.
   - `project/canvas.json` primero; después todos los boards de su `boards` en tandas de hasta 32 rutas.
   - El CSS del módulo (`moduleCss`) y, si el theme o el logo se cargan como archivo del proyecto, `project/omni-theme.css` y `project/logo.png`.
   - Si un board referencia `/_blob/<id>` que no está en `assets` del manifiesto: `list_assets` del canvas, identificar el upload por `content_type` y `sha256` (el theme compartido y el logo tienen los hashes de `shared`) y agregarlo al mapa; un CSS de módulo nuevo se baja con `read_asset` y se escribe tal cual en `<descargas>/<slug>/project/<moduleCss>` con un heredoc de bash (no con Write: Prettier lo reformatea), verificando el sha256.
   - Si cambió el Design System: `project/README.md` y `project/tokens.json` de su slug, y actualizar los hashes de `shared` si el theme o el logo cambiaron.
   - Para las capturas, `artifact-type/dc-runtime.js` de cualquier canvas (es el runtime de los boards; nunca se versiona).
3. **Exportar:** `node .claude/skills/canvas-modulo/scripts/export-docs.mjs <descargas> --only <carpetas> --runtime <descargas>/<slug>/artifact-type/dc-runtime.js`. Corrige cualquier problema que liste (uploads sin mapear, archivos faltantes) y repetí.
4. **Manifiesto:** actualizar `version` de cada canvas exportado y `npx prettier --write docs/design/canvases.json`.
5. **Revisar:** abrir dos o tres capturas nuevas de `shots/` y el diff de los `README.md` (las notas de decisión son el contrato para web y mobile).

Al final: tabla carpeta → versión anterior → nueva → boards, más los problemas que hayan quedado. No commitees sin que te lo pidan.
