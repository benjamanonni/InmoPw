import fs from 'node:fs';
import path from 'node:path';
import db from './database.js';
import { initializePropertyTypes } from './propertyTypes.js';

const TARGET_SCHEMA_VERSION = 2;

const S1_TABLES = ['TipoPropiedad', 'Propiedad'] as const;
const S2_REQUIRED_TABLES = [
    'TipoPropiedad',
    'Propiedad',
    'Usuario',
    'OperacionComercial',
    'Cuota',
    'Pago',
] as const;

const S2_REQUIRED_INDEXES = [
    'idx_operacion_abierta_por_propiedad',
    'idx_pago_vigente_por_cuota',
] as const;

const REQUIRED_PROPIEDAD_COLUMNS = [
    'id',
    'tipoPropiedadId',
    'titulo',
    'descripcion',
    'localidad',
    'direccion',
    'precio',
    'tipoOperacion',
    'estado',
    'destacada',
    'activo',
    'superficieTotal',
    'superficieCubierta',
    'dormitorios',
    'banos',
    'imagenPrincipal',
    'imagenSecundaria',
    'imagenTerciaria',
] as const;

function getExistingTables(): Set<string> {
    const rows = db
        .prepare(
            `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`
        )
        .all() as { name: string }[];
    return new Set(rows.map((row) => row.name));
}

function getExistingIndexes(): Set<string> {
    const rows = db
        .prepare(
            `SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%'`
        )
        .all() as { name: string }[];
    return new Set(rows.map((row) => row.name));
}

function getTableColumns(tableName: string): Set<string> {
    const rows = db.prepare(`PRAGMA table_info(${tableName})`).all() as {
        name: string;
    }[];
    return new Set(rows.map((row) => row.name));
}

function verifyS1Tables(existingTables: Set<string>): boolean {
    const presentS1 = S1_TABLES.filter((table) => existingTables.has(table));

    if (presentS1.length === 0) {
        return false;
    }

    if (presentS1.length !== S1_TABLES.length) {
        throw new Error(
            `Esquema Sprint 1 incompleto: se encontraron [${presentS1.join(', ')}], faltan tablas base.`
        );
    }

    const tipoColumns = getTableColumns('TipoPropiedad');
    if (!tipoColumns.has('id') || !tipoColumns.has('nombre')) {
        throw new Error('La tabla TipoPropiedad no coincide con el esquema esperado de Sprint 1.');
    }

    const propColumns = getTableColumns('Propiedad');
    const missingColumns = REQUIRED_PROPIEDAD_COLUMNS.filter(
        (col) => !propColumns.has(col)
    );
    if (missingColumns.length > 0) {
        throw new Error(
            `La tabla Propiedad no coincide con Sprint 1. Faltan columnas: ${missingColumns.join(', ')}.`
        );
    }

    return true;
}

function verifyS2SchemaAndIntegrity(): void {
    const tables = getExistingTables();
    const missingTables = S2_REQUIRED_TABLES.filter((table) => !tables.has(table));
    if (missingTables.length > 0) {
        throw new Error(
            `Faltan tablas requeridas para el esquema v${TARGET_SCHEMA_VERSION}: ${missingTables.join(', ')}.`
        );
    }

    const indexes = getExistingIndexes();
    const missingIndexes = S2_REQUIRED_INDEXES.filter(
        (index) => !indexes.has(index)
    );
    if (missingIndexes.length > 0) {
        throw new Error(
            `Faltan índices críticos para el esquema v${TARGET_SCHEMA_VERSION}: ${missingIndexes.join(', ')}.`
        );
    }

    const fkViolations = db.pragma('foreign_key_check') as unknown[];
    if (fkViolations.length > 0) {
        throw new Error(
            `Se detectaron ${fkViolations.length} violaciones de claves foráneas en la base de datos.`
        );
    }
}

export function initializeDatabase(): void {
    const foreignKeys = db.pragma('foreign_keys', { simple: true });
    if (foreignKeys !== 1) {
        throw new Error('PRAGMA foreign_keys debe estar activo antes de migrar.');
    }

    const currentVersion = Number(db.pragma('user_version', { simple: true }));

    if (currentVersion > TARGET_SCHEMA_VERSION) {
        throw new Error(
            `La base de datos está en versión ${currentVersion}, superior a la soportada (${TARGET_SCHEMA_VERSION}).`
        );
    }

    if (currentVersion === TARGET_SCHEMA_VERSION) {
        verifyS2SchemaAndIntegrity();
        initializePropertyTypes();
        console.log(
            `Esquema SQLite v${TARGET_SCHEMA_VERSION} ya actualizado y verificado (foreign_keys = ON).`
        );
        return;
    }

    const dbDir = path.resolve(process.cwd(), 'db');
    const schemaPath = path.join(dbDir, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

    const existingTables = getExistingTables();
    const isExistingS1Db = verifyS1Tables(existingTables);

    const migrateToV2 = db.transaction(() => {
        db.exec(schemaSql);
        verifyS2SchemaAndIntegrity();
        initializePropertyTypes();
        db.pragma(`user_version = ${TARGET_SCHEMA_VERSION}`);
    });

    migrateToV2();

    if (isExistingS1Db) {
        const { count } = db
            .prepare('SELECT COUNT(*) AS count FROM Propiedad')
            .get() as { count: number };
        console.log(
            `Migración aditiva a esquema v${TARGET_SCHEMA_VERSION} completada. Se conservaron ${count} propiedades existentes.`
        );
    } else {
        console.log(
            `Base de datos nueva inicializada en esquema v${TARGET_SCHEMA_VERSION} (sin propiedades de demostración).`
        );
    }
}

initializeDatabase();
