import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { LoginInput, ChangePasswordInput, LoginResult } from './types';
import type { ApiError } from '../../services/httpErrors';
import { setTokenProvider, setAuthErrorHandler } from '../../services/apiClient';
import { authService } from './authService';
import { getTokenExpiration } from './tokenUtils';
import { AuthContext } from './useAuth';

type Session = LoginResult & { expiresAt: number };

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    // Referencia a la sesión actual para callbacks externos a React.
    // Se actualiza junto con el estado, antes de las primeras peticiones privadas.
    const sessionRef = useRef<Session | null>(null);
    const loginAttempt = useRef(0);

    const updateSession = useCallback((next: Session | null) => {
        sessionRef.current = next;
        setSession(next);
    }, []);

    const logout = useCallback(() => {
        loginAttempt.current += 1;
        updateSession(null);
    }, [updateSession]);

    async function login(input: LoginInput): Promise<void> {
        const attempt = ++loginAttempt.current;
        const result = await authService.login(input);

        if (attempt !== loginAttempt.current) return;

        const expiresAt = getTokenExpiration(result.token);
        if (expiresAt === null || expiresAt <= Date.now()) {
            throw new Error('La sesión recibida no es válida. Intentá iniciar sesión nuevamente.');
        }

        updateSession({ ...result, expiresAt });
    }

    async function changePassword(input: ChangePasswordInput): Promise<void> {
        const previousToken = sessionRef.current?.token;
        await authService.changePassword(input);

        // Un resultado de una sesión anterior no debe cerrar una sesión nueva.
        if (previousToken && sessionRef.current?.token === previousToken) {
            logout();
        }
    }

    useLayoutEffect(() => {
        setTokenProvider(() => {
            const current = sessionRef.current;
            if (!current) return null;
            if (current.expiresAt <= Date.now()) {
                logout();
                return null;
            }
            return current.token;
        });

        setAuthErrorHandler((error: ApiError, requestToken, path) => {
            const current = sessionRef.current;
            if (!current || current.token !== requestToken) return;

            if (error.status === 401) {
                // S2 devuelve 401 sin código específico para la contraseña actual
                // incorrecta. Mantener la sesión solo en ese caso conocido.
                const isChangePassword = path.replace(/^\/+/, '') === 'auth/change-password';
                if (isChangePassword && error.message === 'Credenciales incorrectas') return;
                logout();
            } else if (error.status === 403 && error.code === 'CHANGE_PASSWORD_REQUIRED') {
                if (!current.user.requiereCambioContrasena) {
                    updateSession({
                        ...current,
                        user: { ...current.user, requiereCambioContrasena: true },
                    });
                }
            }
        });

        return () => {
            setTokenProvider(() => null);
            setAuthErrorHandler(() => {});
        };
    }, [logout, updateSession]);

    const token = session?.token ?? null;
    const expiresAt = session?.expiresAt ?? null;

    useEffect(() => {
        if (!token || expiresAt === null) return;

        let timer: ReturnType<typeof setTimeout> | undefined;

        function checkExpiration() {
            clearTimeout(timer);
            if (sessionRef.current?.token !== token || expiresAt === null) return;

            const remaining = expiresAt - Date.now();
            if (remaining <= 0) {
                logout();
            } else {
                timer = setTimeout(checkExpiration, Math.min(remaining, 2_147_483_647));
            }
        }

        checkExpiration();
        window.addEventListener('focus', checkExpiration);
        document.addEventListener('visibilitychange', checkExpiration);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('focus', checkExpiration);
            document.removeEventListener('visibilitychange', checkExpiration);
        };
    }, [token, expiresAt, logout]);

    return (
        <AuthContext.Provider value={{
            user: session?.user ?? null,
            token,
            login,
            logout,
            changePassword,
        }}>
            {children}
        </AuthContext.Provider>
    );
}
