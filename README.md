# Umbral Inmobiliaria

Proyecto universitario de Programación Web. El catálogo público del Sprint 1 usa EJS y el Sprint 2 incorpora una API REST para administrar propiedades, clientes, operaciones, pagos y estadísticas. El backend usa Express 5, TypeScript y SQLite con `better-sqlite3`, organizado en rutas, controladores, servicios y modelos. `frontend/` queda reservado para React en el Sprint 3.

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
