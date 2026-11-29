# Umbral Inmobiliaria

Proyecto universitario de Programación Web desarrollado por tres integrantes. Su objetivo general es construir una aplicación web para una inmobiliaria; las funcionalidades y reglas del negocio se definirán en las historias correspondientes.

## Estado de US01

Están preparados la estructura de carpetas, npm y su lockfile, TypeScript, ES Modules, las dependencias, los scripts previstos y el repositorio Git local.

**La aplicación todavía no está implementada.** No existen `app.ts`, `src/server.ts`, controladores, servicios, modelos, routers, middlewares, consultas SQL, esquema, datos iniciales, plantillas EJS, interfaz, autenticación, API REST ni pruebas automatizadas. Los estudiantes implementarán US02 manualmente. `db:init` se incorporará en US03 junto con el responsable de SQLite. `frontend/` queda reservado para el Sprint 3 y todavía no tiene React ni un proyecto npm.

## Stack y requisitos

- Node.js **24 LTS**, referencia reproducible **24.22.3**, declarada en `.nvmrc`.
- npm **11.x**, referencia **11.19.1**, declarada en `backend/package.json`.
- Git y un editor de código. GitHub se utilizará para la colaboración cuando el equipo autorice y configure el remoto.
- Express 5, TypeScript, ES Modules, EJS, express-ejs-layouts, better-sqlite3 y dotenv.

Las versiones directas están fijadas en `backend/package.json`; `backend/package-lock.json` conserva el árbol exacto de dependencias. No se requieren SQLite CLI ni un servidor de bases de datos para esta etapa. Si better-sqlite3 no dispone de un binario para otra plataforma, pueden ser necesarias las herramientas de compilación nativa indicadas por su documentación.

Se verificaron los requisitos de Node de los paquetes antes de instalarlos: Express 5 requiere Node >=18 y better-sqlite3 12.11.1 incluye Node 24.x entre sus versiones compatibles. Se eligió better-sqlite3 12.11.1 después de que la reinstalación de 13.2.0 intentara compilar con herramientas C++ ausentes en este equipo. EJS se mantiene en 3.1.10 para corresponder con `@types/ejs` 3.1.5 y la línea EJS 3 utilizada por express-ejs-layouts 2.5.1. La integración funcional y el renderizado quedan pendientes hasta implementar las vistas y el servidor.

Referencias: [versiones de Node.js](https://nodejs.org/en/about/previous-releases), [soporte de Express](https://expressjs.com/en/support/), [better-sqlite3](https://github.com/WiseLibs/better-sqlite3), [dependencias de express-ejs-layouts](https://github.com/soarez/express-ejs-layouts/blob/master/package.json) y [módulos de TypeScript](https://www.typescriptlang.org/tsconfig/module.html).

## Estructura

La carpeta del repositorio puede llamarse `inmoPW`; corresponde a la raíz `umbral-inmobiliaria` del enunciado.

```text
inmoPW/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── types/
│   │   └── utils/
│   ├── views/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── partials/
│   ├── public/
│   │   ├── css/
│   │   │   ├── pages/
│   │   │   └── components/
│   │   ├── js/
│   │   └── images/
│   ├── db/
│   ├── .env.example
│   ├── .npmrc
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
├── frontend/
├── .gitignore
├── .nvmrc
├── README.md
└── INFORME-US01.md
```

Las 17 carpetas terminales vacías tienen un `.gitkeep` para que Git las conserve.

El [informe de US01](INFORME-US01.md) detalla las versiones instaladas, verificaciones, incidencias y pendientes. Incluye cómo usar la distribución portátil de Node 24 preparada en este equipo, cuyo Node global permanece en la versión 26.

## Instalación

Instalar o seleccionar Node 24.22.3 y npm 11.19.1. Con nvm-windows ya instalado, por ejemplo, ejecutar `nvm install 24.22.3` y `nvm use 24.22.3`. `.nvmrc` registra la versión; no instala ni cambia Node automáticamente.

Desde la raíz del repositorio, en PowerShell:

```powershell
node --version
npm --version
cd backend
npm ci
Copy-Item .env.example .env
```

Copiar la plantilla solo en la primera instalación, para conservar las personalizaciones de un `.env` ya existente. Ejecutar los comandos npm dentro de `backend/`. No hay un `package.json` en la raíz.

`backend/.npmrc` activa `engine-strict`: una versión distinta de Node 24.x o npm 11.x detiene la instalación con `EBADENGINE`. Seleccionar las versiones indicadas antes de volver a ejecutar `npm ci`. Este comando reinstala las dependencias usando el lockfile; no hace falta ejecutar `npm install` al clonar. Los cambios deliberados de dependencias deben incluir `package.json` y `package-lock.json` juntos.

## Scripts previstos

| Comando (dentro de backend) | Función | Estado al terminar US01 |
| --- | --- | --- |
| `npm run dev` | `tsx watch src/server.ts`: desarrollo con reinicio al cambiar archivos. | Pendiente: falta el punto de entrada. |
| `npm run typecheck` | `tsc --noEmit`: comprobar tipos sin generar JavaScript. | Sin fuentes `.ts`; se espera `TS18003`. |
| `npm run build` | `tsc`: compilar `src/` en `dist/`. | Sin fuentes `.ts`; se espera `TS18003`. |
| `npm start` | `node dist/server.js`: ejecutar el servidor compilado. | Pendiente: faltan el servidor y su compilación. |

Los scripts están declarados y sus herramientas instaladas; todavía no hay una aplicación que pueda arrancar. No se agregó un servidor temporal para validar estos comandos. No existe `db:init` en US01.

## Variables de entorno

`backend/.env.example` contiene únicamente valores locales sin secretos:

| Variable | Valor inicial | Propósito previsto |
| --- | --- | --- |
| `PORT` | `3000` | Puerto del servidor que se implementará en US02. |
| `DB_PATH` | `./db/umbral.sqlite` | Ubicación prevista de SQLite, relativa a `backend/` al ejecutar los scripts allí. |

La carga de dotenv, la validación de estas variables y la resolución efectiva de la ruta se implementarán en las historias posteriores. La plantilla no crea la base de datos. `.env` y las bases locales están ignorados por Git; `.env.example` está versionado.

## Archivos de configuración

- `backend/package.json`: paquete privado, formato `module`, versiones de herramientas y dependencias y los cuatro scripts solicitados. `private` evita su publicación accidental en npm.
- `backend/package-lock.json`: versiones exactas e integridad de las dependencias para `npm ci`; debe conservarse en Git.
- `backend/tsconfig.json`: `target` y biblioteca ES2022, `module` y `moduleResolution` NodeNext, origen `src`, salida `dist` y modo estricto. Comprueba también declaraciones de tipos (`skipLibCheck: false`) y evita emitir ante errores (`noEmitOnError`). Incluye `src/**/*.ts` y excluye dependencias y compilados.
- `backend/.npmrc`: exige las versiones compatibles declaradas en `engines`.
- `backend/.env.example`: plantilla compartida de configuración local.
- `.nvmrc`: referencia exacta de Node para el equipo y gestores compatibles.
- `.gitignore`: excluye dependencias, compilados, entornos locales, SQLite y auxiliares, logs y temporales.
- `.gitkeep`: conserva directorios todavía vacíos sin anticipar implementación.

`type: module` y NodeNext preparan el uso de `import`/`export`. `esModuleInterop` facilita importar dependencias CommonJS. `verbatimModuleSyntax` conserva los imports y exige `import type` cuando corresponda. Los futuros imports relativos de módulos TypeScript deben usar la extensión de salida `.js` para funcionar después de compilar. Los tipos globales iniciales son los de Node; los tipos de las librerías se resolverán al importarlas.

## Trabajo colaborativo con Git

| Rama | Responsabilidad |
| --- | --- |
| `main` | Versiones estables. |
| `develop` | Integración del desarrollo del equipo. |
| `feature/s1-us01-config` | Configuración inicial de esta historia. |

Las tres ramas locales parten del mismo commit inicial de infraestructura. La rama activa al entregar US01 es `feature/s1-us01-config`. Para historias nuevas, partir de `develop`, crear una rama `feature/...`, realizar commits pequeños y solicitar revisión antes de integrar en `develop`. Integrar en `main` cuando la versión esté validada por el equipo. Coordinar entre los tres integrantes los cambios de configuración compartida y del lockfile.

Ejemplo local para comenzar US02, cuando corresponda:

```powershell
git switch develop
git switch -c feature/s1-us02-servidor
```

No se creó un repositorio remoto ni se publicaron cambios. La creación del remoto y las políticas de revisión en GitHub quedan a cargo del equipo con autorización. No se requieren eliminaciones de ramas, reescrituras de historial ni push forzado.

## Responsabilidades generales de MVC + Service

| Carpeta o capa | Responsabilidad prevista |
| --- | --- |
| `routes/` | Asociar URLs y métodos HTTP a los controladores. |
| `controllers/` | Recibir solicitudes, delegar casos de uso y preparar respuestas o vistas. |
| `services/` | Coordinar casos de uso y reglas de negocio. |
| `models/` | Encapsular el acceso a datos conforme a lo que se acuerde para SQLite. |
| `views/` | Presentar datos mediante layouts, páginas y parciales EJS. |
| `middlewares/` | Procesar tareas transversales del ciclo de solicitud/respuesta. |
| `config/` | Centralizar la configuración que implemente el equipo. |
| `types/` | Reunir tipos compartidos cuando sean necesarios. |
| `utils/` | Alojar utilidades compartidas que surjan del desarrollo. |
| `public/` | Servir recursos estáticos cuando se configure Express. |
| `db/` | Contener archivos locales de SQLite y, en historias posteriores, lo acordado para su inicialización. |

Estas son responsabilidades generales, no contratos ni clases implementadas. Los detalles de arquitectura y la asignación de tareas se acordarán entre los estudiantes.
