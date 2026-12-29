# AGENTS.md — GYMTONY (GYM TONY PRO)

## Idioma y comunicación
- Responder siempre en **español** en explicaciones, planes y resúmenes, salvo que el usuario pida otro idioma.

## Descripción y despliegue
PWA de entrenamiento personal (`GYM TONY PRO`) en **HTML/CSS/JavaScript puro**, sin paso de build ni bundler.
- Se publica en **GitHub Pages** directamente desde la raíz de `main` (`https://jstony2000.github.io/GYMTONY/`).
- No hacer push directo a `main` con cambios sin verificar.

## Invariante crítico: versionado sincronizado y caché PWA
Cuando modifiques la aplicación y necesites que los clientes PWA reciban la actualización, **mantén sincronizada la versión en los 3 archivos**:
1. `version.json` (`versionCode` y `versionName`)
2. `app.js` (`APP_VERSION` y `APP_VERSION_CODE`)
3. `sw.js` (`const CACHE = 'gymtony-pro-vX.Y.Z';`)

Si añades archivos estáticos críticos nuevos (iconos, logos, JSON), añádelos también al array `CORE` de `sw.js`.

## Estructura clave
- `index.html`, `app.js`, `styles.css` — Interfaz y lógica principal.
- `sw.js`, `manifest.json`, `version.json` — Service Worker, manifiesto PWA y control de versiones.
- `gymtony_data.json`, `videos_catalog.json` — Catálogo de rutinas y vídeos.
- `ejercicios/`, `VIDEOS/`, `icons/`, `logos/` — Recursos multimedia (carpeta `VIDEOS/` pesada; evitar lecturas masivas innecesarias).

## Convenciones y verificación
- **Seguridad XSS:** escapar siempre cualquier texto dinámico con `esc()` antes de insertarlo en `innerHTML`.
- **Codificación:** respetar UTF-8 y tildes en español (ver `SPANISH_ACCENT_MAP` / `restoreSpanishAccents` en `app.js`).
- **Verificación rápida antes de PR/commit:**
  - `node --check app.js && node --check sw.js`
  - `jq empty manifest.json version.json gymtony_data.json videos_catalog.json`

## Seguridad
- Este repositorio es **público**. Nunca subir claves, tokens ni datos personales privados.
