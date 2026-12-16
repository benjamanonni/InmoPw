import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropertyTable from './PropertyTable';
import { mensajeDeError } from './propertyErrors';
import { FILTROS_INICIALES, filtrarPropiedades } from './propertyFilters';
import type { FiltroEstado, FiltroSituacion, FiltrosPropiedades } from './propertyFilters';
import { ETIQUETA_ESTADO } from './propertyFormat';
import { propertyService } from './propertyService';
import type { Property } from './types';
import './PropertiesPage.css';

const OPCIONES_ESTADO: { valor: FiltroEstado; texto: string }[] = [
  { valor: 'TODOS', texto: 'Todos' },
  { valor: 'DISPONIBLE', texto: ETIQUETA_ESTADO.DISPONIBLE },
  { valor: 'VENDIDA', texto: ETIQUETA_ESTADO.VENDIDA },
  { valor: 'ALQUILADA', texto: ETIQUETA_ESTADO.ALQUILADA },
];

const OPCIONES_SITUACION: { valor: FiltroSituacion; texto: string }[] = [
  { valor: 'TODAS', texto: 'Todas' },
  { valor: 'ACTIVAS', texto: 'Activas' },
  { valor: 'BAJAS', texto: 'Dadas de baja' },
];

export default function PropertiesPage() {
  const [propiedades, setPropiedades] = useState<Property[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState<FiltrosPropiedades>(FILTROS_INICIALES);

  // Lectura inicial: se pide la lista una vez al entrar. Si se sale antes de que responda, se cancela.
  useEffect(() => {
    const control = new AbortController();

    async function cargarPropiedades() {
      try {
        const lista = await propertyService.getAll(control.signal);
        if (!control.signal.aborted) setPropiedades(lista);
      } catch (e) {
        if (control.signal.aborted) return;
        setError(mensajeDeError(e, 'No se pudieron cargar las propiedades.'));
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }

    cargarPropiedades();
    return () => control.abort();
  }, []);

  // Dato derivado: no se guarda en el estado, se calcula en cada dibujo a partir de la lista y los filtros.
  const visibles = filtrarPropiedades(propiedades, filtros);
  const hayLista = !cargando && !error && propiedades.length > 0;

  return (
    <section className="properties">
      <div className="properties__encabezado">
        <h1>Propiedades</h1>
        <Link className="properties__boton" to="/admin/properties/new">
          Nueva propiedad
        </Link>
      </div>

      {hayLista && (
        <form className="properties__filtros" role="search" aria-label="Filtrar propiedades" onSubmit={(e) => e.preventDefault()}>
          <div className="properties__campo properties__campo--busqueda">
            <label htmlFor="buscar-propiedad">Buscar por título</label>
            <input
              id="buscar-propiedad"
              type="search"
              value={filtros.texto}
              onChange={(e) => setFiltros({ ...filtros, texto: e.target.value })}
              placeholder="Ej.: casa, oficina"
            />
          </div>
          <div className="properties__campo">
            <label htmlFor="filtro-estado">Estado comercial</label>
            <select
              id="filtro-estado"
              value={filtros.estado}
              onChange={(e) => {
                const elegido = OPCIONES_ESTADO.find((opcion) => opcion.valor === e.target.value);
                setFiltros({ ...filtros, estado: elegido?.valor ?? 'TODOS' });
              }}
            >
              {OPCIONES_ESTADO.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.texto}
                </option>
              ))}
            </select>
          </div>
          <div className="properties__campo">
            <label htmlFor="filtro-situacion">Situación</label>
            <select
              id="filtro-situacion"
              value={filtros.situacion}
              onChange={(e) => {
                const elegida = OPCIONES_SITUACION.find((opcion) => opcion.valor === e.target.value);
                setFiltros({ ...filtros, situacion: elegida?.valor ?? 'TODAS' });
              }}
            >
              {OPCIONES_SITUACION.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.texto}
                </option>
              ))}
            </select>
          </div>
        </form>
      )}

      <div aria-busy={cargando}>
        {cargando && <p role="status">Cargando propiedades...</p>}
        {error && (
          <p role="alert" className="properties__error">
            {error}
          </p>
        )}
        {!cargando && !error && propiedades.length === 0 && <p>Todavía no hay propiedades cargadas.</p>}

        {hayLista && (
          <p className="properties__resultado" aria-live="polite">
            Mostrando {visibles.length} de {propiedades.length} propiedades
          </p>
        )}
        {hayLista && visibles.length === 0 && (
          <div className="properties__sin-resultados">
            <p>No se encontraron propiedades con esos filtros.</p>
            <button type="button" className="properties__boton-secundario" onClick={() => setFiltros(FILTROS_INICIALES)}>
              Limpiar filtros
            </button>
          </div>
        )}
        {hayLista && visibles.length > 0 && <PropertyTable propiedades={visibles} />}
      </div>
    </section>
  );
}
