import type { NextFunction, Request, Response } from 'express';
import { propertyService } from '../services/propertyServices.js';
import type {
    OperationType,
    PropertyFilters,
    PropertySortOrder,
} from '../types/property.js';
import { BadRequestError } from '../utils/httpErrors.js';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;
const PRICE_ARS_REGEX = /^\d+(?:\.\d{1,2})?$/;

function readSingleQueryValue(raw: unknown, fieldName: string): string | undefined {
    if (raw === undefined) {
        return undefined;
    }

    if (typeof raw !== 'string') {
        throw new BadRequestError(`El parámetro "${fieldName}" no puede repetirse ni tener formato compuesto.`);
    }

    const normalized = raw.trim();
    return normalized === '' ? undefined : normalized;
}

function parsePositiveInt(raw: string, fieldName: string): number {
    if (!POSITIVE_INT_REGEX.test(raw)) {
        throw new BadRequestError(`El parámetro "${fieldName}" debe ser un número entero positivo.`);
    }

    const parsed = Number(raw);
    if (!Number.isSafeInteger(parsed)) {
        throw new BadRequestError(`El parámetro "${fieldName}" supera el rango numérico permitido.`);
    }

    return parsed;
}

function parsePriceToCents(raw: string, fieldName: string): number {
    if (!PRICE_ARS_REGEX.test(raw)) {
        throw new BadRequestError(
            `El parámetro "${fieldName}" debe ser un monto en pesos ARS no negativo (hasta 2 decimales).`
        );
    }

    const cents = Math.round(Number(raw) * 100);
    if (!Number.isSafeInteger(cents)) {
        throw new BadRequestError(`El parámetro "${fieldName}" supera el monto permitido.`);
    }

    return cents;
}

function parseOperation(raw: string): OperationType {
    const normalized = raw.toUpperCase();
    if (normalized !== 'VENTA' && normalized !== 'ALQUILER') {
        throw new BadRequestError('La operación comercial debe ser VENTA o ALQUILER.');
    }
    return normalized;
}

function parseSortOrder(raw: string): PropertySortOrder {
    const normalized = raw.toLowerCase();
    if (normalized !== 'asc' && normalized !== 'desc') {
        throw new BadRequestError('El parámetro "orden" solo admite "asc" o "desc".');
    }
    return normalized;
}

export function getCatalog(req: Request, res: Response, next: NextFunction): void {
    try {
        const filters: PropertyFilters = {};

        const query = readSingleQueryValue(req.query.query, 'query');
        if (query !== undefined) {
            filters.query = query;
        }

        const rawTypeId = readSingleQueryValue(req.query.tipoPropiedadId, 'tipoPropiedadId');
        if (rawTypeId !== undefined) {
            filters.tipoPropiedadId = parsePositiveInt(rawTypeId, 'tipoPropiedadId');
        }

        const rawOperation = readSingleQueryValue(req.query.tipoOperacion, 'tipoOperacion');
        if (rawOperation !== undefined) {
            filters.tipoOperacion = parseOperation(rawOperation);
        }

        const localidad = readSingleQueryValue(req.query.localidad, 'localidad');
        if (localidad !== undefined) {
            filters.localidad = localidad;
        }

        const rawPrecioMin = readSingleQueryValue(req.query.precioMin, 'precioMin');
        if (rawPrecioMin !== undefined) {
            filters.precioMin = parsePriceToCents(rawPrecioMin, 'precioMin');
        }

        const rawPrecioMax = readSingleQueryValue(req.query.precioMax, 'precioMax');
        if (rawPrecioMax !== undefined) {
            filters.precioMax = parsePriceToCents(rawPrecioMax, 'precioMax');
        }

        const rawOrden = readSingleQueryValue(req.query.orden, 'orden');
        if (rawOrden !== undefined) {
            filters.orden = parseSortOrder(rawOrden);
        }

        if (
            filters.precioMin !== undefined &&
            filters.precioMax !== undefined &&
            filters.precioMin > filters.precioMax
        ) {
            throw new BadRequestError('El precio mínimo no puede ser mayor al precio máximo.');
        }

        if (filters.orden !== undefined && filters.tipoOperacion === undefined) {
            throw new BadRequestError(
                'Para ordenar por precio tenés que seleccionar primero una operación (Venta o Alquiler).'
            );
        }

        const types = propertyService.getPropertyTypes();

        if (
            filters.tipoPropiedadId !== undefined &&
            !types.some((type) => type.id === filters.tipoPropiedadId)
        ) {
            throw new BadRequestError('El tipo de propiedad seleccionado no existe.');
        }

        const locations = propertyService.getPropertyLocations();
        const properties = propertyService.getProperties(filters);

        res.status(200).render('pages/catalog', {
            title: 'Propiedades',
            estilos: ['catalog'],
            properties,
            types,
            locations,
            filters,
        });
    } catch (error) {
        next(error);
    }
}