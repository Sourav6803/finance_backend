interface TokenPayload {
    id: string;
    email?: string;
    role?: string;
}
/**
 * Generate JWT access token
 * @param payload - Token payload
 * @returns JWT token
 */
export declare const generateAccessToken: (payload: TokenPayload) => string;
/**
 * Generate refresh token
 * @param payload - Token payload
 * @returns Refresh token
 */
export declare const generateRefreshToken: (payload: TokenPayload) => string;
/**
 * Verify JWT token
 * @param token - JWT token
 * @returns Decoded payload
 */
export declare const verifyToken: (token: string) => TokenPayload;
/**
 * Verify refresh token
 * @param token - Refresh token
 * @returns Decoded payload
 */
export declare const verifyRefreshToken: (token: string) => TokenPayload;
/**
 * Decode token without verification (useful for debugging)
 * @param token - JWT token
 * @returns Decoded payload or null
 */
export declare const decodeToken: (token: string) => TokenPayload | null;
/**
 * Check if token is expired
 * @param token - JWT token
 * @returns Boolean indicating if token is expired
 */
export declare const isTokenExpired: (token: string) => boolean;
/**
 * Get remaining token lifetime in seconds
 * @param token - JWT token
 * @returns Remaining seconds or 0 if expired
 */
export declare const getTokenRemainingTime: (token: string) => number;
export {};
//# sourceMappingURL=jwt.d.ts.map