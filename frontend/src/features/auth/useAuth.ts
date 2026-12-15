import { createContext, useContext } from 'react';
import type { UserSummary, LoginInput, ChangePasswordInput } from './types';

interface AuthContextValue {
    user: UserSummary | null;
    token: string | null;
    login: (input: LoginInput) => Promise<void>;
    logout: () => void;
    changePassword: (input: ChangePasswordInput) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === null) {
        throw new Error('useAuth requiere AuthProvider');
    }
    return context;
}
