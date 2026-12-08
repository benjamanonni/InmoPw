import db from '../config/database.js';
import type {
    OperationType,
    Property,
    PropertyFilters,
    PropertySortOrder,
    PropertyStatus,
    PropertySummary,
    PropertyType,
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

};