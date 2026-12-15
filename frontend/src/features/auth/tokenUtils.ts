export function getTokenExpiration(token: string): number {
    const payload = token.split('.')[1];

    const decoded = JSON.parse(
        atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    );

    return decoded.exp * 1000;
}