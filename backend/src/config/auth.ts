import 'dotenv/config';

const jwtSecret = process.env.JWT_SECRET;
if (jwtSecret === undefined || jwtSecret === "") {
    throw new Error("JWT_SECRET no está configurado");
}
if (jwtSecret.length < 64) {
    throw new Error("JWT_SECRET tiene una longitud insuficiente");
}
if (/[^0-9a-fA-F]/.test(jwtSecret)) {
    throw new Error("JWT_SECRET debe ser hexadecimal");
}
if (jwtSecret.length % 2 !== 0) {
    throw new Error("Formato hexadecimal inválido");
}
export const JWT_ALGORITHM = "HS256";
export const JWT_EXPIRATION = "30m";
export const BCRYPT_ROUNDS = 12;
export const JWT_SECRET = jwtSecret;