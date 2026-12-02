import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const rawDbPath = process.env.DB_PATH?.trim() || './db/umbral.sqlite';
const resolvedDbPath = path.resolve(process.cwd(), rawDbPath);

fs.mkdirSync(path.dirname(resolvedDbPath), { recursive: true });

const db = new Database(resolvedDbPath);

db.pragma('foreign_keys = ON');

const foreignKeysEnabled = db.pragma('foreign_keys', { simple: true });
if (foreignKeysEnabled !== 1) {
    throw new Error('No se pudieron activar las claves foráneas en SQLite.');
}

export default db;