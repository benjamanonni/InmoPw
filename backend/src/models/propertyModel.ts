import db from '../config/database.js';
import type {
    OperationType,
    Property,
    PropertyCreateInput,
    PropertyFilters,
    PropertySortOrder,
    PropertyStatus,
    PropertySummary,
    PropertyType,
    PropertyUpdateInput,
} from '../types/property.js';

export interface PropertyRow {
    id: number;
    tipoPropiedadId: number;
    tipoPropiedadNombre: string;
    titulo: string;
    descripcion: string;
    localidad: string;
    direccion: string;
    precio: number;
    tipoOperacion: OperationType;
    estado: PropertyStatus;
    destacada: number;
    activo: number;
    superficieTotal: number;
    superficieCubierta: number | null;
    dormitorios: number | null;
    banos: number | null;
    imagenPrincipal: string;
    imagenSecundaria: string;
    imagenTerciaria: string;
}

export const PROPERTY_BASE_SELECT = `
  SELECT
    p.id,
    p.tipoPropiedadId,
    tp.nombre AS tipoPropiedadNombre,
    p.titulo,
    p.descripcion,
    p.localidad,
    p.direccion,
    p.precio,
    p.tipoOperacion,
    p.estado,
    p.destacada,
    p.activo,
    p.superficieTotal,
    p.superficieCubierta,
    p.dormitorios,
    p.banos,
    p.imagenPrincipal,
    p.imagenSecundaria,
    p.imagenTerciaria
  FROM Propiedad p
  INNER JOIN TipoPropiedad tp ON p.tipoPropiedadId = tp.id
`;

const ALLOWED_ORDER_BY: Record<PropertySortOrder, string> = {
    asc: 'ORDER BY p.precio ASC, p.id DESC',
    desc: 'ORDER BY p.precio DESC, p.id DESC',
};

const DEFAULT_ORDER_BY = 'ORDER BY p.id DESC';

function escapeLikePattern(value: string): string {
    return value.replace(/[\\%_]/g, '\\$&');
}

export function mapRowToPropertySummary(row: PropertyRow): PropertySummary {
    return {
        id: row.id,
        titulo: row.titulo,
        tipoPropiedad: {
            id: row.tipoPropiedadId,
            nombre: row.tipoPropiedadNombre,
        },
        tipoOperacion: row.tipoOperacion,
        precio: row.precio,
        localidad: row.localidad,
        superficieTotal: row.superficieTotal,
        dormitorios: row.dormitorios,
        banos: row.banos,
        imagenPrincipal: row.imagenPrincipal,
    };
}

export function mapRowToProperty(row: PropertyRow): Property {
    return {
        ...mapRowToPropertySummary(row),
        descripcion: row.descripcion,
        direccion: row.direccion,
        superficieCubierta: row.superficieCubierta,
        imagenSecundaria: row.imagenSecundaria,
        imagenTerciaria: row.imagenTerciaria,
        estado: row.estado,
        activo: row.activo === 1,
        destacada: row.destacada === 1,
    };
}

export const propertyModel = {
    findTypes(): PropertyType[] {
        const stmt = db.prepare('SELECT id, nombre FROM TipoPropiedad ORDER BY id ASC');
        return stmt.all() as PropertyType[];
    },

    findAllPublic(): PropertySummary[] {
        const stmt = db.prepare(`
      ${PROPERTY_BASE_SELECT}
      WHERE p.activo = 1 AND p.estado = 'DISPONIBLE'
      ORDER BY p.id DESC
    `);
        const rows = stmt.all() as PropertyRow[];
        return rows.map(mapRowToPropertySummary);
    },
    //tambien buscamos por id 
    findById(id: number): Property | null {
        const stmt = db.prepare(`
        ${PROPERTY_BASE_SELECT}
        WHERE p.id = ?
        AND p.activo = 1
        AND p.estado = 'DISPONIBLE'
    `);
        //transofmr aobjeto sql en un objeto property
        const row = stmt.get(id) as PropertyRow | undefined;
        if (row === undefined) {
            return null;
        }

        return mapRowToProperty(row);
    },
    //buscamos propiedades similares para recomendar
    findRelated(id: number, limit: number): PropertySummary[] {
        const stmt = db.prepare(`
        ${PROPERTY_BASE_SELECT}
        INNER JOIN Propiedad original
            ON p.tipoPropiedadId = original.tipoPropiedadId
            AND p.tipoOperacion = original.tipoOperacion
        WHERE original.id = ?
            AND p.id != original.id
            AND p.activo = 1
            AND p.estado = 'DISPONIBLE'
        ORDER BY p.id DESC
        LIMIT ?
    `);

        const rows = stmt.all(id, limit) as PropertyRow[];

        return rows.map(mapRowToPropertySummary);
    },

    findFeatured(limit: number): PropertySummary[] {
        const stmt = db.prepare(`
      ${PROPERTY_BASE_SELECT}
      WHERE p.activo = 1 AND p.estado = 'DISPONIBLE' AND p.destacada = 1
      ORDER BY p.id DESC
      LIMIT ?
    `);
        const rows = stmt.all(limit) as PropertyRow[];
        return rows.map(mapRowToPropertySummary);
    },

    findLocations(): string[] {
        const stmt = db.prepare(`
      SELECT DISTINCT localidad
      FROM Propiedad
      WHERE activo = 1 AND estado = 'DISPONIBLE'
      ORDER BY localidad ASC
    `);
        const rows = stmt.all() as { localidad: string }[];
        return rows.map((row) => row.localidad);
    },

    findAll(filters: PropertyFilters = {}): PropertySummary[] {
        const conditions: string[] = [
            'p.activo = 1',
            "p.estado = 'DISPONIBLE'",
        ];
        const params: Record<string, string | number> = {};

        const normalizedQuery = filters.query?.trim();
        if (normalizedQuery) {
            conditions.push("LOWER(p.titulo) LIKE LOWER(@query) ESCAPE '\\'");
            params.query = `%${escapeLikePattern(normalizedQuery)}%`;
        }

        if (filters.tipoPropiedadId !== undefined) {
            conditions.push('p.tipoPropiedadId = @tipoPropiedadId');
            params.tipoPropiedadId = filters.tipoPropiedadId;
        }

        if (filters.tipoOperacion !== undefined) {
            conditions.push('p.tipoOperacion = @tipoOperacion');
            params.tipoOperacion = filters.tipoOperacion;
        }

        const normalizedLocation = filters.localidad?.trim();
        if (normalizedLocation) {
            conditions.push('LOWER(p.localidad) = LOWER(@localidad)');
            params.localidad = normalizedLocation;
        }

        if (filters.precioMin !== undefined) {
            conditions.push('p.precio >= @precioMin');
            params.precioMin = filters.precioMin;
        }

        if (filters.precioMax !== undefined) {
            conditions.push('p.precio <= @precioMax');
            params.precioMax = filters.precioMax;
        }

        const orderByClause = filters.orden
            ? ALLOWED_ORDER_BY[filters.orden]
            : DEFAULT_ORDER_BY;

        const sql = `
      ${PROPERTY_BASE_SELECT}
      WHERE ${conditions.join(' AND ')}
      ${orderByClause}
    `;

        const stmt = db.prepare(sql);
        const rows = stmt.all(params) as PropertyRow[];
        return rows.map(mapRowToPropertySummary);
    },

    // US15 (admin): todas las propiedades, sin filtrar por activo ni estado
    findAllAdmin(): Property[] {
        const stmt = db.prepare(`
      ${PROPERTY_BASE_SELECT}
      ORDER BY p.id DESC
    `);
        const rows = stmt.all() as PropertyRow[];
        return rows.map(mapRowToProperty);
    },

    // US15 (admin): una propiedad por id, aunque esté inactiva o vendida
    findByIdAdmin(id: number): Property | null {
        const stmt = db.prepare(`
      ${PROPERTY_BASE_SELECT}
      WHERE p.id = ?
    `);
        const row = stmt.get(id) as PropertyRow | undefined;
        if (row === undefined) {
            return null;
        }
        return mapRowToProperty(row);
    },

    // US15: cuántas destacadas ve hoy el público (activas, disponibles y con destacada = 1)
    countPublicFeatured(): number {
        const stmt = db.prepare(`
      SELECT COUNT(*) AS cantidad
      FROM Propiedad
      WHERE activo = 1 AND estado = 'DISPONIBLE' AND destacada = 1
    `);
        const fila = stmt.get() as { cantidad: number };
        return fila.cantidad;
    },

    // US15: alta; estado y activo los pone el servidor, no el admin
    insert(datos: PropertyCreateInput): number {
        const stmt = db.prepare(`
      INSERT INTO Propiedad (
        tipoPropiedadId, titulo, descripcion, localidad, direccion,
        precio, tipoOperacion, estado, destacada, activo,
        superficieTotal, superficieCubierta, dormitorios, banos,
        imagenPrincipal, imagenSecundaria, imagenTerciaria
      ) VALUES (
        @tipoPropiedadId, @titulo, @descripcion, @localidad, @direccion,
        @precio, @tipoOperacion, 'DISPONIBLE', @destacada, 1,
        @superficieTotal, @superficieCubierta, @dormitorios, @banos,
        @imagenPrincipal, @imagenSecundaria, @imagenTerciaria
      )
    `);
        const resultado = stmt.run({ ...datos, destacada: datos.destacada ? 1 : 0 });
        return Number(resultado.lastInsertRowid);
    },

    // US15: edición; no toca estado ni activo (solo cambian por procesos de negocio)
    update(id: number, datos: PropertyUpdateInput): void {
        const stmt = db.prepare(`
      UPDATE Propiedad SET
        tipoPropiedadId = @tipoPropiedadId, titulo = @titulo, descripcion = @descripcion,
        localidad = @localidad, direccion = @direccion, precio = @precio,
        tipoOperacion = @tipoOperacion, destacada = @destacada,
        superficieTotal = @superficieTotal, superficieCubierta = @superficieCubierta,
        dormitorios = @dormitorios, banos = @banos, imagenPrincipal = @imagenPrincipal,
        imagenSecundaria = @imagenSecundaria, imagenTerciaria = @imagenTerciaria
      WHERE id = @id
    `);
        stmt.run({ ...datos, destacada: datos.destacada ? 1 : 0, id });
    },

    // US15: baja lógica; la fila y su historial se conservan
    deactivate(id: number): void {
        const stmt = db.prepare(`
      UPDATE Propiedad SET activo = 0, destacada = 0
      WHERE id = ?
    `);
        stmt.run(id);
    },

    // US17: transición condicionada al registrar una venta o alquiler (también quita destacada)
    markAsOperated(
        id: number,
        tipoOperacionEsperado: OperationType,
        nuevoEstado: 'VENDIDA' | 'ALQUILADA'
    ): boolean {
        const stmt = db.prepare(`
      UPDATE Propiedad
      SET estado = ?, destacada = 0
      WHERE id = ?
        AND activo = 1
        AND estado = 'DISPONIBLE'
        AND tipoOperacion = ?
    `);
        const resultado = stmt.run(nuevoEstado, id, tipoOperacionEsperado);
        return resultado.changes === 1;
    },

    // US17: transición condicionada al cerrar manualmente un alquiler (no restaura destacada)
    markRentalAsAvailable(id: number): boolean {
        const stmt = db.prepare(`
      UPDATE Propiedad
      SET estado = 'DISPONIBLE'
      WHERE id = ?
        AND estado = 'ALQUILADA'
    `);
        const resultado = stmt.run(id);
        return resultado.changes === 1;
    },

};