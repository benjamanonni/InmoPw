import fs from 'node:fs';
import path from 'node:path';
import type { PropertyCreateInput } from '../types/property.js';
import { BadRequestError } from './httpErrors.js';

type Modo = 'crear' | 'editar';
type Cuerpo = Record<string, unknown>;

const CAMPOS_PERMITIDOS: readonly string[] = [
    'tipoPropiedadId',
    'titulo',
    'descripcion',
    'localidad',
    'direccion',
    'precio',
    'tipoOperacion',
    'superficieTotal',
    'superficieCubierta',
    'dormitorios',
    'banos',
    'imagenPrincipal',
    'imagenSecundaria',
    'imagenTerciaria',
    'destacada',
];

interface CamposSegunTipo {
    superficieCubierta: boolean;
    dormitorios: boolean;
    banos: boolean;
}

// Modelo de datos: cubierta en casa/departamento/oficina; dormitorios en casa/departamento; baños en casa/departamento/oficina
const APLICA_POR_TIPO: Record<number, CamposSegunTipo> = {
    1: { superficieCubierta: true, dormitorios: true, banos: true },
    2: { superficieCubierta: true, dormitorios: true, banos: true },
    3: { superficieCubierta: true, dormitorios: false, banos: true },
    4: { superficieCubierta: false, dormitorios: false, banos: false },
};

const CARPETA_PUBLICA = path.resolve('public');
const CARPETA_IMAGENES = path.join(CARPETA_PUBLICA, 'images');

function exigir(cuerpo: Cuerpo, campo: string): unknown {
    if (!Object.hasOwn(cuerpo, campo)) {
        throw new BadRequestError(`Falta el campo ${campo}.`);
    }
    return cuerpo[campo];
}

function leerTexto(cuerpo: Cuerpo, campo: string): string {
    const valor = exigir(cuerpo, campo);
    if (typeof valor !== 'string' || valor.trim() === '') {
        throw new BadRequestError(`El campo ${campo} debe ser un texto no vacío.`);
    }
    return valor.trim();
}

function leerEnteroPositivo(cuerpo: Cuerpo, campo: string): number {
    const valor = exigir(cuerpo, campo);
    if (typeof valor !== 'number' || !Number.isSafeInteger(valor) || valor <= 0) {
        throw new BadRequestError(`El campo ${campo} debe ser un número entero mayor que 0.`);
    }
    return valor;
}

function leerSuperficie(valor: unknown, campo: string): number {
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) {
        throw new BadRequestError(`El campo ${campo} debe ser un número mayor que 0.`);
    }
    return valor;
}

function leerCantidad(valor: unknown, campo: string): number {
    if (typeof valor !== 'number' || !Number.isSafeInteger(valor) || valor < 0) {
        throw new BadRequestError(`El campo ${campo} debe ser un número entero mayor o igual que 0.`);
    }
    return valor;
}

function leerSegunTipo(
    cuerpo: Cuerpo,
    campo: string,
    aplica: boolean,
    leer: (valor: unknown, campo: string) => number
): number | null {
    const valor = exigir(cuerpo, campo);
    if (!aplica) {
        if (valor !== null) {
            throw new BadRequestError(`El campo ${campo} debe ser null para este tipo de propiedad.`);
        }
        return null;
    }
    return leer(valor, campo);
}

function leerImagen(cuerpo: Cuerpo, campo: string): string {
    const ruta = leerTexto(cuerpo, campo);
    const rutaEnDisco = path.join(CARPETA_PUBLICA, ruta);
    const dentroDeImagenes =
        ruta.startsWith('/images/') && rutaEnDisco.startsWith(CARPETA_IMAGENES + path.sep);
    if (!dentroDeImagenes || !fs.existsSync(rutaEnDisco) || !fs.statSync(rutaEnDisco).isFile()) {
        throw new BadRequestError(`El campo ${campo} debe ser la ruta de una imagen existente en /images/.`);
    }
    return ruta;
}

export function parsePropertyInput(body: unknown, modo: Modo): PropertyCreateInput {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new BadRequestError('El cuerpo de la petición debe ser un objeto JSON.');
    }
    const cuerpo = body as Cuerpo;

    for (const campo of Object.keys(cuerpo)) {
        if (!CAMPOS_PERMITIDOS.includes(campo)) {
            throw new BadRequestError(`El campo ${campo} no está permitido.`);
        }
    }

    const tipoPropiedadId = leerEnteroPositivo(cuerpo, 'tipoPropiedadId');
    const aplica = APLICA_POR_TIPO[tipoPropiedadId];
    if (aplica === undefined) {
        throw new BadRequestError('El tipoPropiedadId no corresponde a un tipo de propiedad existente.');
    }

    const titulo = leerTexto(cuerpo, 'titulo');
    const descripcion = leerTexto(cuerpo, 'descripcion');
    const localidad = leerTexto(cuerpo, 'localidad');
    const direccion = leerTexto(cuerpo, 'direccion');
    const precio = leerEnteroPositivo(cuerpo, 'precio');

    const tipoOperacion = exigir(cuerpo, 'tipoOperacion');
    if (tipoOperacion !== 'VENTA' && tipoOperacion !== 'ALQUILER') {
        throw new BadRequestError('El campo tipoOperacion debe ser VENTA o ALQUILER.');
    }

    const superficieTotal = leerSuperficie(exigir(cuerpo, 'superficieTotal'), 'superficieTotal');
    const superficieCubierta = leerSegunTipo(cuerpo, 'superficieCubierta', aplica.superficieCubierta, leerSuperficie);
    if (superficieCubierta !== null && superficieCubierta > superficieTotal) {
        throw new BadRequestError('La superficieCubierta no puede ser mayor que la superficieTotal.');
    }
    const dormitorios = leerSegunTipo(cuerpo, 'dormitorios', aplica.dormitorios, leerCantidad);
    const banos = leerSegunTipo(cuerpo, 'banos', aplica.banos, leerCantidad);

    const imagenPrincipal = leerImagen(cuerpo, 'imagenPrincipal');
    const imagenSecundaria = leerImagen(cuerpo, 'imagenSecundaria');
    const imagenTerciaria = leerImagen(cuerpo, 'imagenTerciaria');

    let destacada = false;
    if (Object.hasOwn(cuerpo, 'destacada')) {
        const valor = cuerpo['destacada'];
        if (typeof valor !== 'boolean') {
            throw new BadRequestError('El campo destacada debe ser true o false.');
        }
        destacada = valor;
    } else if (modo === 'editar') {
        throw new BadRequestError('Falta el campo destacada.');
    }

    return {
        tipoPropiedadId,
        titulo,
        descripcion,
        localidad,
        direccion,
        precio,
        tipoOperacion,
        superficieTotal,
        superficieCubierta,
        dormitorios,
        banos,
        imagenPrincipal,
        imagenSecundaria,
        imagenTerciaria,
        destacada,
    };
}
