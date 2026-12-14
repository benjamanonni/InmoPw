## Base de datos SQLite (Esquema v2 y scripts)

A partir del Sprint 2, la inicialización/migración del esquema y la carga de datos ficticios de prueba están separadas en dos comandos distintos dentro de `backend/`:

### 1. Inicializar o migrar el esquema (`db:init`)

```bash
cd backend
npm run db:init
```

* Crea una base nueva en **esquema v2** (`PRAGMA user_version = 2`) o ejecuta una **migración aditiva y transaccional** sobre una base existente del Sprint 1 sin perder propiedades ni tipos cargados.
* Verifica `PRAGMA foreign_keys = ON`, la presencia de todas las tablas (`TipoPropiedad`, `Propiedad`, `Usuario`, `OperacionComercial`, `Cuota`, `Pago`), los índices únicos parciales y `PRAGMA foreign_key_check`.
* Carga los cuatro tipos fijos de propiedad. Se puede volver a ejecutar para verificar la integridad y completar los tipos faltantes en una base v2 ya existente.
* Las propiedades de demostración se cargan con el comando explícito `db:seed`.

### 2. Cargar datos ficticios de catálogo (`db:seed`)

```bash
cd backend
npm run db:seed
```

* Comando **explícito solo para entornos locales de desarrollo y prueba**.
* Requiere haber ejecutado previamente `npm run db:init` (`user_version >= 2`).
* Carga las propiedades de demostración definidas en `backend/db/seed.sql` dentro de una transacción que también asegura la presencia de los tipos fijos.
* Si la tabla `Propiedad` ya contiene registros, omite la carga sin duplicar datos.
* **No inserta usuarios, contraseñas ni operaciones comerciales ficticias.** No ejecutar sobre una base con datos reales.
