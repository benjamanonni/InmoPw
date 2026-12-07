import { propertyModel } from '../models/propertyModel.js';
import type { Property, PropertySummary, PropertyType } from '../types/property.js';
import { NotFoundError } from '../utils/httpErrors.js';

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

    getPropertyById(id:number): Property{
        const propiedad=propertyModel.findById(id);
        if(propiedad===null){
            throw new NotFoundError("no existe propiedad con ese id");
        }
        return propiedad;
    },
    getRelatedProperties(id: number): PropertySummary[]{
        return propertyModel.findRelated(id,MAX_RELATED_PROPERTIES);
    }
};