# Informe de entrega — US01

Fecha: 29 de noviembre de 2026. Proyecto: `C:\benja\trabajo\inmoPW`.

## Resultado y alcance

Infraestructura inicial configurada para que tres integrantes continúen con US02 manualmente. La carpeta de destino estaba vacía y no pertenecía a un repositorio Git. Se utilizó directamente como raíz del proyecto.

No se implementaron aplicación, servidor, capas de negocio, rutas, middlewares, SQL, esquema, datos, vistas, interfaces, autenticación, API, React ni pruebas automatizadas. No se creó el script `db:init`.

## Archivos creados

| Archivo o grupo | Función |
| --- | --- |
| `.gitignore` | Excluir node_modules, dist, entornos locales, SQLite y auxiliares, logs y temporales, conservando `.env.example`. |
| `.nvmrc` | Fijar Node 24.22.3 como referencia. |
| `backend/.npmrc` | Activar `engine-strict` para exigir Node 24.x y npm 11.x durante la instalación. |
| `backend/package.json` | Paquete privado ESM, dependencias exactas, herramientas y scripts dev/typecheck/build/start. |
| `backend/package-lock.json` | Conservar resoluciones e integridad para instalaciones reproducibles con npm ci. |
| `backend/tsconfig.json` | ES2022, NodeNext, src → dist, comprobación estricta y exclusiones. |
| `backend/.env.example` | Definir PORT=3000 y DB_PATH=./db/umbral.sqlite, sin secretos. |
| `README.md` | Documentar instalación, scripts, entorno, Git, estructura, capas y límites de US01. |
| `INFORME-US01.md` | Registrar versiones, verificaciones, incidencias y pendientes de la entrega. |
| 17 archivos `.gitkeep` | Conservar las carpetas vacías solicitadas. |

Se crearon `.gitkeep` en `backend/src/{config,controllers,services,models,routes,middlewares,types,utils}`, `backend/views/{layouts,pages,partials}`, `backend/public/css/{pages,components}`, `backend/public/{js,images}`, `backend/db` y `frontend`. No había archivos previos que modificar. npm generó `backend/node_modules`, excluido de Git.

## Versiones instaladas

Entorno de validación: Windows x64, **Node 24.22.3**, **npm 11.19.1**, Git **2.56.0.windows.3**.

| Dependencia de ejecución | Versión |
| --- | --- |
| express | 5.3.0 |
| ejs | 3.1.10 |
| express-ejs-layouts | 2.5.1 |
| better-sqlite3 | 12.11.1 |
| dotenv | 18.0.10 |

| Dependencia de desarrollo | Versión |
| --- | --- |
| typescript | 7.0.2 |
| tsx | 4.23.15 |
| @types/node | 24.19.4 |
| @types/express | 5.0.6 |
| @types/ejs | 3.1.5 |
| @types/better-sqlite3 | 9.6.0 |
| @types/express-ejs-layouts | 2.5.4 |

No se agregaron dependencias directas adicionales a las solicitadas. Las dependencias transitivas corresponden a estos paquetes. La existencia de `@types/express-ejs-layouts` se comprobó antes de instalarlo.

## Decisiones

- Se consultaron las versiones y los requisitos de Node en npm antes de instalar. Express 5 requiere Node >=18; better-sqlite3 12.11.1 declara compatibilidad con Node 24.x. Los tipos de Express y Node se mantuvieron en sus respectivas líneas 5 y 24.
- Se eligió EJS 3.1.10 para mantener correspondencia con sus tipos 3.1.5 y con la línea EJS 3 utilizada por express-ejs-layouts. La integración funcional completa se verificará al implementar las vistas.
- Se fijaron versiones directas exactas y se conservó el lockfile. No se utilizó `--force` ni se desactivaron verificaciones de integridad.
- `type: module`, `module: NodeNext` y `moduleResolution: NodeNext` preparan ESM. `esModuleInterop` admite imports de dependencias CommonJS y `verbatimModuleSyntax` requiere distinguir imports de tipos. Los futuros imports relativos deben usar extensión `.js`.
- TypeScript comprueba tipos estrictamente, incluidas declaraciones de bibliotecas, y no emite ante errores. Los tipos globales iniciales son los de Node; las librerías incorporarán sus tipos al importarlas.
- `.nvmrc`, `engines`, `packageManager` y `.npmrc` documentan y verifican el entorno sin incorporar herramientas adicionales al proyecto.
- La ruta SQLite es una convención documentada relativa a backend; su carga y resolución efectiva pertenecen a historias posteriores.

Referencias utilizadas: [Node.js](https://nodejs.org/en/about/previous-releases), [Express](https://expressjs.com/en/support/), [better-sqlite3](https://github.com/WiseLibs/better-sqlite3), [express-ejs-layouts](https://github.com/soarez/express-ejs-layouts/blob/master/package.json) y [TypeScript](https://www.typescriptlang.org/tsconfig/module.html). Las versiones exactas y los requisitos se contrastaron con los metadatos del registro npm.

## Verificaciones realizadas

| Verificación | Resultado |
| --- | --- |
| Versiones de Node, npm, tsc y tsx | Confirmadas en el entorno Node 24. |
| `npm ci` con el lockfile final | Correcto: instaló 129 paquetes y auditó 130; 0 vulnerabilidades informadas en esa ejecución. |
| Integridad del lockfile tras npm ci | SHA256 idéntico antes y después: `E432337B4D4498A74D18A3CC952654719195747581A6AA25E980435ED66B68E1`. |
| `npm ls --depth=0` | Las 12 dependencias directas presentes, sin conflictos informados. |
| Importación ESM de las cinco dependencias de ejecución | Correcta. |
| Carga de better-sqlite3 | Apertura y cierre de una base exclusivamente en memoria, sin consultas SQL ni archivos locales. |
| Carpetas | Las 17 carpetas terminales existen y contienen únicamente `.gitkeep`. |
| Configuración | JSON válido; ES2022, NodeNext, src, dist, strict y ESM coinciden con lo solicitado. |
| `npm run typecheck` | Código 1, diagnóstico esperado TS18003 por ausencia de fuentes TypeScript. No constituye una comprobación exitosa de tipos de la futura aplicación. |
| `npm run build` | Código 1, diagnóstico esperado TS18003. No se generó dist. |
| Reglas Git | Comprobadas con `git check-ignore` para dependencias, compilados, .env, SQLite, WAL/SHM/journal, logs y temporales. |
| Archivos compartidos | `.env.example`, package-lock.json y `.gitkeep` no quedan ignorados. |

Estas fueron verificaciones puntuales de infraestructura, sin crear archivos de pruebas ni un servidor de demostración.

## Incidencias y soluciones

1. **Node global diferente de la referencia.** El equipo tenía Node 26.13.0 y npm 11.20.0. Se descargó la distribución oficial portátil de Node 24.22.3 con npm 11.19.1 y se comprobó el SHA256 del ZIP contra `SHASUMS256.txt` oficial. Se usó solo en los procesos de validación, sin cambiar Node global ni el PATH persistente.
2. **Primera reinstalación de better-sqlite3 13.2.0 fallida.** Aunque sus requisitos declarados admiten Node 24, npm ci intentó ejecutar node-gyp y faltaba un toolset C++ en Visual Studio. Se seleccionó better-sqlite3 12.11.1, se regeneró el lockfile mediante npm y se repitió npm ci correctamente; además se verificó su módulo nativo. No fue necesario instalar compiladores.
3. **Avisos de descarga transitorios.** npm reintentó cuatro tarballs tras advertencias de integridad; la instalación terminó correctamente sin desactivar la validación de integridad.
4. **Avisos de npm.** Se informó que la dependencia transitiva `prebuild-install` 7.1.3 ya no recibe mantenimiento y que esbuild/better-sqlite3 tienen scripts no cubiertos por una lista explícita allowScripts. La instalación, tsx y la carga nativa funcionaron con la configuración final; no se agregaron permisos globales ni dependencias para ocultar los avisos.
5. **TS18003.** Es consecuencia de mantener `src` sin implementación según el alcance; no se crearon fuentes artificiales para eliminarlo.

La distribución portátil quedó en `%LOCALAPPDATA%\Umbral\toolchains\node-v24.22.3-win-x64`, fuera del repositorio. Para utilizarla en una sesión de PowerShell:

```powershell
$node24Directory = Join-Path $env:LOCALAPPDATA 'Umbral\toolchains\node-v24.22.3-win-x64'
$env:Path = "$node24Directory;$env:Path"
Set-Location 'C:\benja\trabajo\inmoPW\backend'
node --version
npm --version
npm ci
```

## Pendientes de historias posteriores

- Implementar `src/server.ts` y la aplicación en US02, con la configuración efectiva de Express, EJS y dotenv que acuerde el equipo.
- Repetir typecheck y build con fuentes reales; verificar que se genere `dist/server.js` y que `npm start` funcione.
- Verificar el reinicio de `npm run dev` con un servidor real. No se ejecutaron scripts de arranque sin su punto de entrada.
- Verificar el renderizado de EJS y layouts al disponer de vistas reales.
- Resolver la conexión, el esquema, los datos y `db:init` en US03 en coordinación con el responsable de SQLite.
- Desarrollar frontend en Sprint 3. No se instaló React.

## Estado de Git

Repositorio local inicializado con un commit de infraestructura. Ramas locales `main`, `develop` y `feature/s1-us01-config` creadas sobre ese mismo commit inicial; queda activa `feature/s1-us01-config`. Los archivos de configuración, documentación y `.gitkeep` están versionados. node_modules y los demás archivos excluidos no forman parte del commit.

No se configuró remoto, no se creó un repositorio en GitHub y no se realizaron publicaciones, push, eliminaciones de ramas ni reescrituras de historial. El identificador del commit y el estado final del árbol se comprueban al entregar para evitar que este informe deba contener su propio hash.
