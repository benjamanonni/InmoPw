// Solo decodifica exp para gestionar la sesión visual. No verifica la firma.
export function getTokenExpiration(token: string): number | null {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some(part => !part)) return null;

    try {
        const payload = parts[1];
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
        const decoded: unknown = JSON.parse(atob(padded));

        if (typeof decoded !== 'object' || decoded === null ||
            !('exp' in decoded) || typeof decoded.exp !== 'number') {
            return null;
        }

        const expiration = decoded.exp * 1000;
        return Number.isFinite(expiration) && expiration > 0 ? expiration : null;
    } catch {
        return null;
    }
}
