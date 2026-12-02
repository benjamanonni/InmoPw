import fs from 'node:fs';
import path from 'node:path';
import db from './database.js';

const dbDir = path.resolve(process.cwd(), 'db');
const schemaPath = path.join(dbDir, 'schema.sql');
const seedPath = path.join(dbDir, 'seed.sql');

const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schemaSql);

const existingProperties = db
    .prepare('SELECT COUNT(*) AS count FROM Propiedad')
    .get() as { count: number };

if (existingProperties.count === 0) {
    const seedSql = fs.readFileSync(seedPath, 'utf-8');
    db.exec(seedSql);
    console.log('Base de datos inicializada con esquema y datos de prueba.');
} else {
    console.log(
        `Esquema verificado. Se omitió el seed porque ya existen ${existingProperties.count} propiedades.`
    );
}