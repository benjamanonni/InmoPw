import db from './database.js';

export function initializePropertyTypes(): void {
    db.exec(`
        INSERT INTO TipoPropiedad (id, nombre) VALUES
            (1, 'Casa'),
            (2, 'Departamento'),
            (3, 'Oficina'),
            (4, 'Terreno')
        ON CONFLICT DO NOTHING;
    `);
}
