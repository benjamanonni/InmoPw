# Umbral Inmobiliaria

Proyecto universitario de Programación Web. El catálogo público del Sprint 1 usa EJS y el Sprint 2 incorpora una API REST para administrar propiedades, clientes, operaciones, pagos y estadísticas. El backend usa Express 5, TypeScript y SQLite con `better-sqlite3`, organizado en rutas, controladores, servicios y modelos. El Sprint 3 incorpora en `frontend/` la SPA en React 19, Vite 8 y TypeScript 7 para el panel administrativo (`ADMIN`) y el portal privado de clientes (`CLIENTE`).

## Instalación local

Usá Node.js 24.x y npm 11.x. Las versiones de referencia del repositorio son Node **24.22.3** (`.nvmrc`) y npm **11.19.1** (`backend/package.json`). Desde la raíz, en PowerShell:

```powershell
cd backend
node --version
npm --version
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Pegá el valor generado en `JWT_SECRET` dentro de `backend/.env` y completá los datos de administrador. Ejecutá los comandos desde `backend/`, donde se resuelven las vistas, los estáticos y las rutas relativas de SQLite.

| Variable | Valor o formato |
| --- | --- |
| `PORT` | `3000` por defecto. Admite puertos del 1 al 65535. |
| `DB_PATH` | `./db/umbral.sqlite` por defecto. Admite una ruta absoluta o relativa a `backend/`. Usá un archivo distinto para pruebas. |
| `CORS_ORIGIN` | `http://localhost:5173` por defecto. Configurá el origen exacto del frontend, incluido el puerto y sin barra final. |
| `JWT_SECRET` | Obligatorio. Hexadecimal, con longitud par y un mínimo de 64 caracteres. |
| `ADMIN_NOMBRE`, `ADMIN_APELLIDO`, `ADMIN_EMAIL` | Identidad del administrador inicial. |
| `ADMIN_PASSWORD` | Contraseña inicial del administrador. Mínimo 12 caracteres y máximo 72 bytes UTF-8. |

```powershell
npm run db:init
npm run db:init-admin
npm run dev
```

Abrí [el catálogo local](http://localhost:3000/) o entrá a `/properties` para ver el listado. El catálogo empieza vacío en una base nueva. Si querés cargar propiedades ficticias en una base de desarrollo, ejecutá `npm run db:seed`. `db:init` prepara SQLite v2 con los cuatro tipos fijos, sirve también para migrar una base del Sprint 1 y se puede volver a ejecutar. Para migrar una base existente, hacé una copia de respaldo antes de apuntar `DB_PATH` al archivo. [Detalles de SQLite](backend/readme_base_de_datos_sprint_2.md).

Para verificar y ejecutar el backend compilado:

```powershell
npm run typecheck
npm run build
npm start
```

## API para el frontend

Usá `http://localhost:3000/api` como URL base local. Enviá `Content-Type: application/json` cuando haya cuerpo JSON y `Authorization: Bearer <token>` en las rutas privadas.

1. `POST /auth/login` recibe `{ "email": "...", "password": "..." }` y devuelve `{ token, user }`. El token dura 30 minutos.
2. Si `user.requiereCambioContrasena` es `true`, enviá `{ "currentPassword": "...", "newPassword": "..." }` a `POST /auth/change-password` con ese token. Aplica también al administrador inicial. La respuesta es `204` y hay que volver a iniciar sesión para obtener un token vigente.
3. Un `401` indica que la autenticación falta o dejó de ser válida. Un `403` indica falta de permiso o, con el código `CHANGE_PASSWORD_REQUIRED`, que primero se debe cambiar la contraseña. Los errores de la API incluyen `error` y pueden incluir `code`.

Las rutas de la tabla son relativas a `/api`.

| Área | Método y ruta | Acceso |
| --- | --- | --- |
| Propiedades | `GET /property-types`, `GET /properties`, `POST /properties`, `GET /properties/:id`, `PUT /properties/:id`, `DELETE /properties/:id` | ADMIN |
| Clientes | `GET /clients`, `GET /clients/:id`, `POST /clients` con nombre, apellido y email | ADMIN |
| Operaciones | `GET /operations`, `GET /operations/:id`, `POST /operations` con `propiedadId` y `clienteId`, `POST /operations/:id/close` para alquileres | ADMIN |
| Pagos | `POST /installments/:id/payments` con cuerpo opcional (`fechaPago` opcional), `POST /payments/:id/void` con `motivo` | ADMIN |
| Portal | `GET /me/operations`, `GET /me/operations/:id` | CLIENTE titular |
| Estadísticas | `GET /stats` | ADMIN |

El alta de cliente devuelve `{ user, temporaryPassword }`. Guardá la contraseña temporal solo el tiempo necesario para entregársela al cliente. Los importes de la API están en centavos enteros. En una venta, el monto acordado se reparte en 12 cuotas. En un alquiler, el monto acordado es mensual y se repite en 24 cuotas. Las fechas comerciales se expresan en `YYYY-MM-DD` y el primer vencimiento cae el día 10 del mes siguiente al alta.

## Frontend (Sprint 3)

La SPA de administración y portal de clientes vive en `frontend/` (React 19 + Vite 8 + TypeScript 7) y abre en `http://localhost:5173/app/` (puerto fijo con `strictPort: true`, alineado con `CORS_ORIGIN` del backend; la base `/app/` es la misma que en producción).

Desde la raíz del repositorio (clon limpio), en PowerShell:

```powershell
cd frontend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

| Variable | Valor local por defecto | Notas |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:3000/api` | URL base de la API REST (sin barra final). Las variables `VITE_*` son públicas en el bundle y **no admiten secretos**. |

Comandos de verificación y build (dentro de `frontend/`):

```powershell
npm run typecheck
npm run lint
npm run build
npm run preview
```

Más detalles en [frontend/README.md](frontend/README.md).

## Modo producción: un solo servidor

En producción Express sirve todo desde un mismo puerto: el sitio público (EJS) en `/`, la API en `/api` y el panel React compilado en `/app`. No hace falta CORS porque la página y la API salen del mismo servidor. Con `backend/.env` ya configurado, desde la raíz, en PowerShell:

```powershell
cd frontend
$env:VITE_API_BASE_URL = "/api"
npm run build
Remove-Item Env:VITE_API_BASE_URL
cd ..\backend
npm run build
npm start
```

Abrí [el sitio](http://localhost:3000/) y entrá al panel con **Mi cuenta** o en `http://localhost:3000/app/`. Si recargás una pantalla del panel, Express devuelve la aplicación y React Router dibuja la ruta; la sesión vive en memoria, así que al recargar hay que iniciar sesión otra vez.

`VITE_API_BASE_URL` se fija al compilar: Vite la escribe dentro del bundle y tiene prioridad sobre `frontend/.env`. En Git Bash anteponé `MSYS_NO_PATHCONV=1` (`MSYS_NO_PATHCONV=1 VITE_API_BASE_URL=/api npm run build`); sin eso, Git Bash convierte `/api` en una ruta de Windows y el panel no encuentra la API.

Sin `frontend/dist`, `/app` responde 404 y el resto del sitio funciona igual.

## Demo del flujo completo

Con una base de prueba (otro `DB_PATH`) preparada con `npm run db:init`, `npm run db:seed` y `npm run db:init-admin`:

1. Entrá con el administrador inicial: el sistema pide cambiar la contraseña y volver a iniciar sesión.
2. En **Clientes → Nuevo cliente**, creá un cliente y copiá la contraseña temporal, que se muestra una sola vez.
3. En **Operaciones → Nueva operación**, elegí una propiedad disponible y el cliente. Una venta genera 12 cuotas y un alquiler, 24.
4. En el detalle de la operación, usá **Registrar pago** en una cuota y, si querés, **Anular pago** con un motivo.
5. Cerrá sesión y entrá con el cliente y su contraseña temporal: la cambia y ve solo sus operaciones, cuotas y pagos vigentes.
6. En el sitio público, la propiedad vendida o alquilada ya no aparece en el catálogo.
