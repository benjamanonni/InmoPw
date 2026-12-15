import { apiClient } from '../../services/apiClient';
import type { Property, PropertyCreateInput, PropertyType, PropertyUpdateInput } from './types';

// Llamadas a la API de propiedades (US15). Todas pasan por apiClient (US27), que agrega el token del ADMIN.
// Las lecturas aceptan un AbortSignal para poder cancelarlas si la pantalla se cierra antes de que respondan.
export const propertyService = {
  getTypes(signal?: AbortSignal): Promise<PropertyType[]> {
    return apiClient.get<PropertyType[]>('/property-types', { signal });
  },

  /** Todas las propiedades, activas e inactivas y en cualquier estado comercial. */
  getAll(signal?: AbortSignal): Promise<Property[]> {
    return apiClient.get<Property[]>('/properties', { signal });
  },

  getById(id: number, signal?: AbortSignal): Promise<Property> {
    return apiClient.get<Property>(`/properties/${id}`, { signal });
  },

  create(input: PropertyCreateInput): Promise<Property> {
    return apiClient.post<Property>('/properties', input);
  },

  update(id: number, input: PropertyUpdateInput): Promise<Property> {
    return apiClient.put<Property>(`/properties/${id}`, input);
  },

  /** Baja lógica: la API responde 204 y la propiedad queda con activo = false. */
  deactivate(id: number): Promise<void> {
    return apiClient.delete(`/properties/${id}`);
  },
};
