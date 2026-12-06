import { propertyModel } from '../models/propertyModel.js';
import type { PropertySummary, PropertyType } from '../types/property.js';

export const MAX_FEATURED_PROPERTIES = 3;
export const MAX_RELATED_PROPERTIES = 3;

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

};