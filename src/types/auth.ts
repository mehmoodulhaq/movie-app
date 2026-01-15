/**
 * User profile information
 */
export interface User {
    id: string;
    email: string;
    name: string;
}

/**
 * Session information for active devices/logins
 */
export interface Session {
    id: string;
    createdAt: string;
    expiresAt: string;
    revoked: boolean;
    replacedByTokenId?: string | null;
}

/**
 * Authentication state in Redux store
 */
export interface AuthState {
    user: User | null;
    token: string | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
    sessions: Session[];
    sessionsLoading: boolean;
    sessionsError: string | null;
}

/**
 * Credentials for sign in
 */
export interface SignInCredentials {
    email: string;
    password: string;
    rememberMe?: boolean;
}

/**
 * Credentials for sign up
 */
export interface SignUpCredentials {
    email: string;
    password: string;
    name: string;
}
