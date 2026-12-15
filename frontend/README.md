# Umbral Inmobiliaria — Frontend (Sprint 3)

Aplicación SPA en React 19, TypeScript 7 y Vite 8 para el panel administrativo (`ADMIN`) y el portal privado de clientes (`CLIENTE`). El catálogo público permanece en EJS dentro de `backend/`.

## Requisitos

- Node.js `24.x` (referencia `.nvmrc`: `24.22.3`)
- npm `11.x` (`engine-strict=true` en `.npmrc`)

## Puesta en marcha local

Ejecutar los comandos desde `frontend/`:

```powershell
cd frontend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

*(En bash/macOS/Linux podés copiar la plantilla con `cp -n .env.example .env`.)*

El servidor de desarrollo corre en `http://localhost:5173` (`strictPort: true` en `vite.config.ts`), alineado con `CORS_ORIGIN` del backend.

## Variables de entorno

| Variable | Valor local por defecto | Descripción |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:3000/api` | URL base de la API REST del backend (sin barra final). |

Las variables con prefijo `VITE_*` se incrustan en el bundle cliente y son públicas: **nunca guardes secretos** en `.env` del frontend ni versiones `.env` (solo `.env.example`).

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Levanta el servidor de desarrollo Vite en `http://localhost:5173`. |
| `npm run typecheck` | Verifica tipos TypeScript (`tsc -b`) sin emitir archivos. |
| `npm run lint` | Ejecuta el linter estático (`oxlint`). |
| `npm run build` | Valida tipos y genera el bundle de producción en `dist/`. |
| `npm run preview` | Sirve localmente el build generado en `dist/`. |

```

*(En bash/macOS/Linux podés copiar la plantilla con `cp -n .env.example .env`.)*

El servidor de desarrollo corre en `http://localhost:5173` (`strictPort: true` en `vite.config.ts`), alineado con `CORS_ORIGIN` del backend.

## Variables de entorno

| Variable | Valor local por defecto | Descripción |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:3000/api` | URL base de la API REST del backend (sin barra final). |

Las variables con prefijo `VITE_*` se incrustan en el bundle cliente y son públicas: **nunca guardes secretos** en `.env` del frontend ni versiones `.env` (solo `.env.example`).

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Levanta el servidor de desarrollo Vite en `http://localhost:5173`. |
| `npm run typecheck` | Verifica tipos TypeScript (`tsc -b`) sin emitir archivos. |
| `npm run lint` | Ejecuta el linter estático (`oxlint`). |
| `npm run build` | Valida tipos y genera el bundle de producción en `dist/`. |
| `npm run preview` | Sirve localmente el build generado en `dist/`. |