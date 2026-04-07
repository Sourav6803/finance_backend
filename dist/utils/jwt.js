"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTokenRemainingTime = exports.isTokenExpired = exports.decodeToken = exports.verifyRefreshToken = exports.verifyToken = exports.generateRefreshToken = exports.generateAccessToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Get secrets with proper error handling
const getJWTSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not defined in environment variables');
    }
    return secret;
};
const getJWTRefreshSecret = () => {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
        throw new Error('JWT_REFRESH_SECRET is not defined in environment variables');
    }
    return secret;
};
/**
 * Generate JWT access token
 * @param payload - Token payload
 * @returns JWT token
 */
const generateAccessToken = (payload) => {
    try {
        const secret = getJWTSecret();
        const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
        return jsonwebtoken_1.default.sign({ id: payload.id, email: payload.email, role: payload.role }, secret, { expiresIn: expiresIn });
    }
    catch (error) {
        console.error('Error generating access token:', error);
        throw new Error('Failed to generate access token');
    }
};
exports.generateAccessToken = generateAccessToken;
/**
 * Generate refresh token
 * @param payload - Token payload
 * @returns Refresh token
 */
const generateRefreshToken = (payload) => {
    try {
        const secret = getJWTRefreshSecret();
        return jsonwebtoken_1.default.sign({ id: payload.id }, secret, { expiresIn: '30d' });
    }
    catch (error) {
        console.error('Error generating refresh token:', error);
        throw new Error('Failed to generate refresh token');
    }
};
exports.generateRefreshToken = generateRefreshToken;
/**
 * Verify JWT token
 * @param token - JWT token
 * @returns Decoded payload
 */
const verifyToken = (token) => {
    try {
        const secret = getJWTSecret();
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        return {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            throw new Error('Token has expired');
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw new Error('Invalid token');
        }
        throw error;
    }
};
exports.verifyToken = verifyToken;
/**
 * Verify refresh token
 * @param token - Refresh token
 * @returns Decoded payload
 */
const verifyRefreshToken = (token) => {
    try {
        const secret = getJWTRefreshSecret();
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        return {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            throw new Error('Refresh token has expired');
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw new Error('Invalid refresh token');
        }
        throw error;
    }
};
exports.verifyRefreshToken = verifyRefreshToken;
/**
 * Decode token without verification (useful for debugging)
 * @param token - JWT token
 * @returns Decoded payload or null
 */
const decodeToken = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        if (!decoded)
            return null;
        return {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };
    }
    catch (error) {
        return null;
    }
};
exports.decodeToken = decodeToken;
/**
 * Check if token is expired
 * @param token - JWT token
 * @returns Boolean indicating if token is expired
 */
const isTokenExpired = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        if (!decoded || !decoded.exp)
            return true;
        const currentTime = Math.floor(Date.now() / 1000);
        return decoded.exp < currentTime;
    }
    catch (error) {
        return true;
    }
};
exports.isTokenExpired = isTokenExpired;
/**
 * Get remaining token lifetime in seconds
 * @param token - JWT token
 * @returns Remaining seconds or 0 if expired
 */
const getTokenRemainingTime = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        if (!decoded || !decoded.exp)
            return 0;
        const currentTime = Math.floor(Date.now() / 1000);
        return Math.max(0, decoded.exp - currentTime);
    }
    catch (error) {
        return 0;
    }
};
exports.getTokenRemainingTime = getTokenRemainingTime;
//# sourceMappingURL=jwt.js.map