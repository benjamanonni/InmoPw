import type { UserSummary, LoginInput } from './types';
import { getTokenExpiration } from './tokenUtils';
import { authService } from './authService';
import { createContext, useState, useContext, useEffect } from 'react';
import { setTokenProvider } from '../../services/apiClient';
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserSummary | null>(null);
    const [token, setToken] = useState<string | null>(null);
    async function login(input: LoginInput): Promise<void> {
    const resultado = await authService.login(input);

    setUser(resultado.user);
    setToken(resultado.token);
    function logout(): void {
    setUser(null);
    setToken(null);
    useEffect(() => {
    setTokenProvider(() => token);

    return () => {
        setTokenProvider(() => null);
    };
}, [token]);
}
useEffect(() => {
    if (!token) return;

    const expiration = getTokenExpiration(token);
    const remainingTime = expiration - Date.now();

    const timer = setTimeout(() => {
        setUser(null);
        setToken(null);
    }, Math.max(0, remainingTime));

    return () => clearTimeout(timer);

}, [token]);
}
return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
        {children}
    </AuthContext.Provider>
);

}
export function useAuth() {
    const context = useContext(AuthContext);

    if (context === null) {
        throw new Error('useAuth requiere AuthProvider');
    }

    return context;
}
interface AuthContextValue {
    user: UserSummary | null;
    token: string | null;
    login: (input: LoginInput) => Promise<void>;
    logout: () => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);
