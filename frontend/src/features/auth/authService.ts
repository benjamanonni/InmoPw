import { apiClient } from '../../services/apiClient';

import type {
    LoginInput,
    LoginResult,
    ChangePasswordInput
} from './types';

export const authService = {
    login(input: LoginInput): Promise<LoginResult> {
        return apiClient.post<LoginResult>(
            '/auth/login',
            input,
            { auth: false }
        );
    },
    changePassword(input: ChangePasswordInput): Promise<void> {
    return apiClient.post<void>(
        '/auth/change-password',
        input
    );
}
};