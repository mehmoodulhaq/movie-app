import jwt from 'jsonwebtoken';

// In-memory store for revoked token signatures
// We store signatures to save space, rather than full tokens.
const revokedSignatures = new Set<string>();

/**
 * Adds a token to the blacklist until it naturally expires.
 */
export function addToBlacklist(token: string) {
    try {
        const decoded = jwt.decode(token) as { exp?: number;[key: string]: any } | null;
        if (!decoded || !decoded.exp) return;

        // Use signature part as ID if possible, or full token
        const signature = token.split('.')[2] || token;

        // Calculate time until expiry (in ms)
        const timeUntilExpiry = (decoded.exp * 1000) - Date.now();

        if (timeUntilExpiry > 0) {
            revokedSignatures.add(signature);

            // Auto-remove after expiry to prevent memory leak
            // (Set timeout is usually okay for 15m intervals)
            setTimeout(() => {
                revokedSignatures.delete(signature);
            }, timeUntilExpiry);
        }
    } catch (err) {
        console.error('Failed to blacklist token', err);
    }
}

/**
 * Checks if a token is in the blacklist.
 */
export function isBlacklisted(token: string): boolean {
    const signature = token.split('.')[2] || token;
    return revokedSignatures.has(signature);
}
