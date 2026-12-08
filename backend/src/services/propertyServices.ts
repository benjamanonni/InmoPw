import { propertyModel } from '../models/propertyModel.js';
import type { Property, PropertyFilters, PropertySummary, PropertyType } from '../types/property.js';
import { BadRequestError, NotFoundError } from '../utils/httpErrors.js';
export const MAX_FEATURED_PROPERTIES = 3;
export const MAX_RELATED_PROPERTIES = 3;

//metodo relacionado a todas las propiedades 
export const propertyService = {
    getPropertyTypes(): PropertyType[] {
        return propertyModel.findTypes();
    },
    getPublicProperties(): PropertySummary[] {
        return propertyModel.findAllPublic();
    },
    getFeaturedProperties(): PropertySummary[] {
        return propertyModel.findFeatured(MAX_FEATURED_PROPERTIES);
    },

    getPropertyById(id: number): Property {
        const propiedad = propertyModel.findById(id);
        if (propiedad === null) {
            throw new NotFoundError("no existe propiedad con ese id");
        }
        return propiedad;
    },
    getRelatedProperties(id: number): PropertySummary[] {
        return propertyModel.findRelated(id, MAX_RELATED_PROPERTIES);
    },
    getPropertyLocations(): string[] {
        return propertyModel.findLocations();
    },
    getProperties(filters: PropertyFilters = {}): PropertySummary[] {
        if (
            filters.precioMin !== undefined &&
            filters.precioMax !== undefined &&
            filters.precioMin > filters.precioMax
        ) {
            throw new BadRequestError('El precio mínimo no puede ser mayor al precio máximo.');
        }

        if (filters.orden !== undefined && filters.tipoOperacion === undefined) {
            throw new BadRequestError(
                'Para ordenar por precio es necesario seleccionar una modalidad comercial (VENTA o ALQUILER).'
            );
        }

        return propertyModel.findAll(filters);
    }
};