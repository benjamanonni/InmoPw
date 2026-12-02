PRAGMA foreign_keys = ON;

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