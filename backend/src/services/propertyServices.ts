import db from '../config/database.js';
import { propertyModel } from '../models/propertyModel.js';
import { operationModel } from '../models/operationModel.js';
import type {
    Property,
    PropertyCreateInput,
    PropertyFilters,
    PropertySummary,
    PropertyType,
    PropertyUpdateInput,
} from '../types/property.js';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/httpErrors.js';
export const MAX_FEATURED_PROPERTIES = 3;
export const MAX_RELATED_PROPERTIES = 3;

function verificarLugarParaDestacar(otrasDestacadas: number): void {
    if (otrasDestacadas >= MAX_FEATURED_PROPERTIES) {
        throw new ConflictError(
            `Ya hay ${MAX_FEATURED_PROPERTIES} propiedades destacadas. Quitá una antes de destacar otra.`
        );
    }
}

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
    },

    // US15 (admin)
    listAdminProperties(): Property[] {
        return propertyModel.findAllAdmin();
    },
    getAdminPropertyById(id: number): Property {
        const propiedad = propertyModel.findByIdAdmin(id);
        if (propiedad === null) {
            throw new NotFoundError('No existe una propiedad con ese id.');
        }
        return propiedad;
    },
    createProperty(datos: PropertyCreateInput): Property {
        const crear = db.transaction((): Property => {
            if (datos.destacada) {
                verificarLugarParaDestacar(propertyModel.countPublicFeatured());
            }
            const id = propertyModel.insert(datos);
            const creada = propertyModel.findByIdAdmin(id);
            if (creada === null) {
                throw new Error('No se pudo leer la propiedad recién creada.');
            }
            return creada;
        });
        return crear.immediate();
    },
    updateProperty(id: number, datos: PropertyUpdateInput): Property {
        const editar = db.transaction((): Property => {
            const actual = propertyModel.findByIdAdmin(id);
            if (actual === null) {
                throw new NotFoundError('No existe una propiedad con ese id.');
            }
            if (!actual.activo) {
                throw new ConflictError('La propiedad está dada de baja y no se puede editar.');
            }
            const tieneOperacionAbierta = operationModel.hasOpenForProperty(id);
            if (actual.estado !== 'DISPONIBLE' || tieneOperacionAbierta) {
                const cambiaAlgoBloqueado =
                    datos.precio !== actual.precio ||
                    datos.tipoOperacion !== actual.tipoOperacion ||
                    datos.destacada !== actual.destacada;
                if (cambiaAlgoBloqueado) {
                    const motivo = tieneOperacionAbierta
                        ? 'tiene una operación abierta'
                        : `está ${actual.estado.toLowerCase()}`;
                    throw new ConflictError(
                        `La propiedad ${motivo}: no se puede cambiar el precio, la modalidad ni el destacado.`
                    );
                }
            }
            if (operationModel.hasAnyForProperty(id)) {
                const cambiaIdentidadFisica =
                    datos.tipoPropiedadId !== actual.tipoPropiedad.id ||
                    datos.localidad !== actual.localidad ||
                    datos.direccion !== actual.direccion ||
                    datos.superficieTotal !== actual.superficieTotal ||
                    datos.superficieCubierta !== actual.superficieCubierta ||
                    datos.dormitorios !== actual.dormitorios ||
                    datos.banos !== actual.banos;
                if (cambiaIdentidadFisica) {
                    throw new ConflictError(
                        'La propiedad tiene historial de operaciones: no se puede cambiar el tipo, la localidad, la dirección, las superficies, los dormitorios ni los baños.'
                    );
                }
            }
            if (datos.destacada && actual.estado === 'DISPONIBLE') {
                const otrasDestacadas = propertyModel.countPublicFeatured() - (actual.destacada ? 1 : 0);
                verificarLugarParaDestacar(otrasDestacadas);
            }
            propertyModel.update(id, datos);
            const editada = propertyModel.findByIdAdmin(id);
            if (editada === null) {
                throw new Error('No se pudo leer la propiedad editada.');
            }
            return editada;
        });
        return editar.immediate();
    },
    deactivateProperty(id: number): void {
        const darDeBaja = db.transaction((): void => {
            const actual = propertyModel.findByIdAdmin(id);
            if (actual === null) {
                throw new NotFoundError('No existe una propiedad con ese id.');
            }
            if (!actual.activo) {
                return;
            }
            if (operationModel.hasOpenForProperty(id)) {
                throw new ConflictError(
                    'La propiedad tiene una operación abierta: no se puede dar de baja.'
                );
            }
            propertyModel.deactivate(id);
        });
        darDeBaja.immediate();
    },
};