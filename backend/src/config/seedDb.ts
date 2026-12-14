import fs from 'node:fs';
import path from 'node:path';
import db from './database.js';
import { initializePropertyTypes } from './propertyTypes.js';

const MIN_SCHEMA_VERSION = 2;

export function seedCatalogDatabase(): void {
    const currentVersion = Number(db.pragma('user_version', { simple: true }));

    if (currentVersion < MIN_SCHEMA_VERSION) {
        throw new Error(
            `El esquema está en versión ${currentVersion}. Ejecutá "npm run db:init" antes de cargar los datos de prueba.`
        );
    }

    const existingProperties = db
        .prepare('SELECT COUNT(*) AS count FROM Propiedad')
        .get() as { count: number };

    if (existingProperties.count > 0) {
        console.log(
            `Se omitió el seed: la tabla Propiedad ya contiene ${existingProperties.count} registros.`
        );
        return;
    }

    const seedPath = path.resolve(process.cwd(), 'db', 'seed.sql');
    const seedSql = fs.readFileSync(seedPath, 'utf-8');

    const runSeed = db.transaction(() => {
        initializePropertyTypes();
        db.exec(seedSql);
    });

    runSeed();

    const { count } = db
        .prepare('SELECT COUNT(*) AS count FROM Propiedad')
        .get() as { count: number };

    console.log(
        `Datos ficticios de catálogo cargados correctamente (${count} propiedades, sin credenciales ni operaciones).`
    );
}

seedCatalogDatabase();
