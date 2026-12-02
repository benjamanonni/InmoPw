-- Datos ficticios de prueba para Sprint 1 (Umbral Inmobiliaria).
-- Las propiedades, precios y rutas de imágenes son recursos ficticios para desarrollo y verificación.

PRAGMA foreign_keys = ON;

-- 1. Tipos fijos de propiedad (no editables por administrador)
INSERT OR IGNORE INTO TipoPropiedad (id, nombre) VALUES
  (1, 'Casa'),
  (2, 'Departamento'),
  (3, 'Oficina'),
  (4, 'Terreno');

-- 2. Propiedades ficticias de prueba
-- Precios almacenados en centavos de ARS (ej: $125.000.000 = 12500000000).
INSERT INTO Propiedad (
  tipoPropiedadId,
  titulo,
  descripcion,
  localidad,
  direccion,
  precio,
  tipoOperacion,
  estado,
  destacada,
  activo,
  superficieTotal,
  superficieCubierta,
  dormitorios,
  banos,
  imagenPrincipal,
  imagenSecundaria,
  imagenTerciaria
) VALUES
  -- 1) Casa en VENTA, disponible y destacada
  (
    1,
    'Casa familiar con patio en Barrio Jardín',
    'Propiedad ficticia de prueba. Amplia casa de tres dormitorios con patio parquizado, quincho y cochera cubierta.',
    'Villa Mercedes',
    'Av. Mitre 1420',
    12500000000,
    'VENTA',
    'DISPONIBLE',
    1,
    1,
    280,
    165,
    3,
    2,
    '/images/casa_la_ribera/01_fachada (1).jpg',
    '/images/casa_la_ribera/02_living (1).jpg',
    '/images/casa_la_ribera/03_piscina.jpg'
  ),
  -- 2) Departamento en ALQUILER, disponible y destacado
  (
    2,
    'Departamento céntrico luminoso',
    'Propiedad ficticia de prueba. Departamento de dos dormitorios con balcón al frente, cocina integrada y excelente iluminación natural.',
    'Villa Mercedes',
    'Pedernera 540, Piso 3',
    48000000,
    'ALQUILER',
    'DISPONIBLE',
    1,
    1,
    68,
    62,
    2,
    1,
    '/images/departamente_centrico/01_fachada.jpg',
    '/images/departamente_centrico/02_living.jpg',
    '/images/departamente_centrico/03_dormitorio.jpg'
  ),
  -- 3) Oficina en ALQUILER, disponible y destacada (dormitorios = NULL, no aplica)
  (
    3,
    'Oficina comercial sobre avenida',
    'Propiedad ficticia de prueba. Espacio profesional con recepción, dos privados, sala de reuniones y dos baños.',
    'San Luis',
    'Av. Illia 310, Oficina 4B',
    62000000,
    'ALQUILER',
    'DISPONIBLE',
    1,
    1,
    85,
    85,
    NULL,
    2,
    -- Recursos ficticios provisorios reutilizados de departamente_centrico
    '/images/departamente_centrico/01_fachada.jpg',
    '/images/departamente_centrico/02_living.jpg',
    '/images/departamente_centrico/03_dormitorio.jpg'
  ),
  -- 4) Terreno en VENTA, disponible (superficieCubierta, dormitorios y banos = NULL)
  (
    4,
    'Terreno esquina listo para construir',
    'Propiedad ficticia de prueba. Lote nivelado en esquina con servicios de agua, luz y gas natural en la puerta.',
    'Merlo',
    'Los Almendros y El Tala s/n',
    3500000000,
    'VENTA',
    'DISPONIBLE',
    0,
    1,
    450,
    NULL,
    NULL,
    NULL,
    -- Recursos ficticios provisorios reutilizados de casa_el_morro
    '/images/casa_el_morro/01_fachada (2).jpg',
    '/images/casa_el_morro/02_comedor.jpg',
    '/images/casa_el_morro/03_patio.jpg'
  ),
  -- 5) Segunda Casa en VENTA (sirve para probar relacionadas, orden por precio y filtro por localidad)
  (
    1,
    'Casa moderna con cochera doble',
    'Propiedad ficticia de prueba. Vivienda de diseño contemporáneo en dos plantas con cocina comedor amplia y galería.',
    'San Luis',
    'Barrio Cerro de la Cruz, Mza 12',
    14800000000,
    'VENTA',
    'DISPONIBLE',
    0,
    1,
    320,
    210,
    3,
    3,
    '/images/casa_contemporanea/01_fachada (3).jpg',
    '/images/casa_contemporanea/02_living (2).jpg',
    '/images/casa_contemporanea/03_patio (1).jpg'
  ),
  -- 6) Monoambiente en ALQUILER (dormitorios = 0, distinto de NULL, y sirve para relacionadas con #2)
  (
    2,
    'Monoambiente moderno a estrenar',
    'Propiedad ficticia de prueba. Ambiente único funcional con kitchenette equipada, placard empotrado y bajas expensas.',
    'Villa Mercedes',
    'Lavalle 280, Piso 1',
    35000000,
    'ALQUILER',
    'DISPONIBLE',
    0,
    1,
    38,
    35,
    0,
    1,
    '/images/departamente_centrico/01_fachada.jpg',
    '/images/departamente_centrico/02_living.jpg',
    '/images/departamente_centrico/03_dormitorio.jpg'
  ),
  -- 7) Casa VENDIDA (aunque destacada = 1, NO debe aparecer en Home, catálogo ni detalle)
  (
    1,
    'Casa reciclada zona estación',
    'Propiedad ficticia de prueba en estado VENDIDA para verificar que el catálogo público la excluye.',
    'Villa Mercedes',
    'Bulevar Sarmiento 890',
    9800000000,
    'VENTA',
    'VENDIDA',
    1,
    1,
    220,
    140,
    2,
    1,
    '/images/casa_el_morro/01_fachada (2).jpg',
    '/images/casa_el_morro/02_comedor.jpg',
    '/images/casa_el_morro/03_patio.jpg'
  ),
  -- 8) Departamento con baja lógica activo = 0 (NO debe aparecer aunque esté DISPONIBLE y destacada = 1)
  (
    2,
    'Departamento en pausa comercial',
    'Propiedad ficticia de prueba con baja lógica (activo = 0) para validar el filtrado público.',
    'San Luis',
    'Rivadavia 715, Piso 2',
    42000000,
    'ALQUILER',
    'DISPONIBLE',
    1,
    0,
    55,
    50,
    1,
    1,
    '/images/departamente_centrico/01_fachada.jpg',
    '/images/departamente_centrico/02_living.jpg',
    '/images/departamente_centrico/03_dormitorio.jpg'
  );