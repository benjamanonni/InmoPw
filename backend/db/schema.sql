PRAGMA foreign_keys = ON;

-- Sprint 1: Catálogo público de propiedades

CREATE TABLE IF NOT EXISTS TipoPropiedad (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE CHECK (length(trim(nombre)) > 0)
);

CREATE TABLE IF NOT EXISTS Propiedad (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipoPropiedadId INTEGER NOT NULL,
  titulo TEXT NOT NULL CHECK (length(trim(titulo)) > 0),
  descripcion TEXT NOT NULL CHECK (length(trim(descripcion)) > 0),
  localidad TEXT NOT NULL CHECK (length(trim(localidad)) > 0),
  direccion TEXT NOT NULL CHECK (length(trim(direccion)) > 0),
  precio INTEGER NOT NULL CHECK (precio > 0),
  tipoOperacion TEXT NOT NULL CHECK (tipoOperacion IN ('VENTA', 'ALQUILER')),
  estado TEXT NOT NULL DEFAULT 'DISPONIBLE' CHECK (estado IN ('DISPONIBLE', 'VENDIDA', 'ALQUILADA')),
  destacada INTEGER NOT NULL DEFAULT 0 CHECK (destacada IN (0, 1)),
  activo INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1)),
  superficieTotal REAL NOT NULL CHECK (superficieTotal > 0),
  superficieCubierta REAL CHECK (superficieCubierta IS NULL OR superficieCubierta > 0),
  dormitorios INTEGER CHECK (dormitorios IS NULL OR dormitorios >= 0),
  banos INTEGER CHECK (banos IS NULL OR banos >= 0),
  imagenPrincipal TEXT NOT NULL CHECK (length(trim(imagenPrincipal)) > 0),
  imagenSecundaria TEXT NOT NULL CHECK (length(trim(imagenSecundaria)) > 0),
  imagenTerciaria TEXT NOT NULL CHECK (length(trim(imagenTerciaria)) > 0),
  FOREIGN KEY (tipoPropiedadId) REFERENCES TipoPropiedad(id) ON DELETE RESTRICT
);


-- Sprint 2: Identidad, operaciones comerciales, cuotas y pagos


CREATE TABLE IF NOT EXISTS Usuario (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL CHECK (length(trim(nombre)) > 0),
  apellido TEXT NOT NULL CHECK (length(trim(apellido)) > 0),
  email TEXT NOT NULL UNIQUE CHECK (
    length(trim(email)) > 0
    AND email = lower(trim(email))
  ),
  contrasenaHash TEXT NOT NULL CHECK (length(trim(contrasenaHash)) > 0),
  rol TEXT NOT NULL CHECK (rol IN ('ADMIN', 'CLIENTE')),
  requiereCambioContrasena INTEGER NOT NULL DEFAULT 1 CHECK (requiereCambioContrasena IN (0, 1)),
  versionCredencial INTEGER NOT NULL DEFAULT 1 CHECK (versionCredencial >= 1)
);

CREATE TABLE IF NOT EXISTS OperacionComercial (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  propiedadId INTEGER NOT NULL,
  clienteId INTEGER NOT NULL,
  tipoOperacion TEXT NOT NULL CHECK (tipoOperacion IN ('VENTA', 'ALQUILER')),
  fechaInicio TEXT NOT NULL CHECK (
    fechaInicio GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
  ),
  fechaFinalizacion TEXT CHECK (
    fechaFinalizacion IS NULL
    OR (
      fechaFinalizacion GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
      AND fechaFinalizacion >= fechaInicio
    )
  ),
  importeAcordado INTEGER NOT NULL CHECK (importeAcordado > 0),
  cantidadCuotas INTEGER NOT NULL,
  CHECK (
    (tipoOperacion = 'VENTA' AND cantidadCuotas = 12 AND importeAcordado >= 12)
    OR (tipoOperacion = 'ALQUILER' AND cantidadCuotas = 24 AND importeAcordado > 0)
  ),
  FOREIGN KEY (propiedadId) REFERENCES Propiedad(id) ON DELETE RESTRICT,
  FOREIGN KEY (clienteId) REFERENCES Usuario(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS Cuota (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  operacionId INTEGER NOT NULL,
  numeroCuota INTEGER NOT NULL CHECK (numeroCuota >= 1 AND numeroCuota <= 24),
  fechaVencimiento TEXT NOT NULL CHECK (
    fechaVencimiento GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
  ),
  importe INTEGER NOT NULL CHECK (importe > 0),
  UNIQUE (operacionId, numeroCuota),
  FOREIGN KEY (operacionId) REFERENCES OperacionComercial(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS Pago (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cuotaId INTEGER NOT NULL,
  administradorId INTEGER NOT NULL,
  fechaPago TEXT NOT NULL CHECK (
    fechaPago GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
  ),
  importe INTEGER NOT NULL CHECK (importe > 0),
  fechaAnulacion TEXT,
  administradorAnulacionId INTEGER,
  motivoAnulacion TEXT,
  CHECK (
    (
      fechaAnulacion IS NULL
      AND administradorAnulacionId IS NULL
      AND motivoAnulacion IS NULL
    )
    OR (
      fechaAnulacion IS NOT NULL
      AND length(trim(fechaAnulacion)) > 0
      AND administradorAnulacionId IS NOT NULL
      AND motivoAnulacion IS NOT NULL
      AND length(trim(motivoAnulacion)) > 0
    )
  ),
  FOREIGN KEY (cuotaId) REFERENCES Cuota(id) ON DELETE RESTRICT,
  FOREIGN KEY (administradorId) REFERENCES Usuario(id) ON DELETE RESTRICT,
  FOREIGN KEY (administradorAnulacionId) REFERENCES Usuario(id) ON DELETE RESTRICT
);


-- Índices de integridad comercial y rendimiento


-- Invariante: máximo una operación abierta por inmueble
CREATE UNIQUE INDEX IF NOT EXISTS idx_operacion_abierta_por_propiedad
  ON OperacionComercial (propiedadId)
  WHERE fechaFinalizacion IS NULL;

-- Invariante: máximo un pago vigente por cuota (permite historial de anulados)
CREATE UNIQUE INDEX IF NOT EXISTS idx_pago_vigente_por_cuota
  ON Pago (cuotaId)
  WHERE fechaAnulacion IS NULL;

-- Índices de apoyo para consultas frecuentes por cliente, propiedad y cuota
CREATE INDEX IF NOT EXISTS idx_operacion_cliente
  ON OperacionComercial (clienteId);

CREATE INDEX IF NOT EXISTS idx_operacion_propiedad
  ON OperacionComercial (propiedadId);

CREATE INDEX IF NOT EXISTS idx_pago_cuota
  ON Pago (cuotaId);