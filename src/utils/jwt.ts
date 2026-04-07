import jwt from 'jsonwebtoken';

interface TokenPayload {
  id: string;
  email?: string;
  role?: string;
}

// Get secrets with proper error handling
const getJWTSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return secret;
};

const getJWTRefreshSecret = (): string => {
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
export const generateAccessToken = (payload: TokenPayload): string => {
  try {
    const secret = getJWTSecret();
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    
    return jwt.sign(
      { id: payload.id, email: payload.email, role: payload.role },
      secret,
      { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] }
    );
  } catch (error) {
    console.error('Error generating access token:', error);
    throw new Error('Failed to generate access token');
  }
};

/**
 * Generate refresh token
 * @param payload - Token payload
 * @returns Refresh token
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  try {
    const secret = getJWTRefreshSecret();
    
    return jwt.sign(
      { id: payload.id },
      secret,
      { expiresIn: '30d' as jwt.SignOptions['expiresIn'] }
    );
  } catch (error) {
    console.error('Error generating refresh token:', error);
    throw new Error('Failed to generate refresh token');
  }
};

/**
 * Verify JWT token
 * @param token - JWT token
 * @returns Decoded payload
 */
export const verifyToken = (token: string): TokenPayload => {
  try {
    const secret = getJWTSecret();
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    
    return {
      id: decoded.id as string,
      email: decoded.email as string,
      role: decoded.role as string
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token has expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
};

/**
 * Verify refresh token
 * @param token - Refresh token
 * @returns Decoded payload
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    const secret = getJWTRefreshSecret();
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    
    return {
      id: decoded.id as string,
      email: decoded.email as string,
      role: decoded.role as string
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Refresh token has expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid refresh token');
    }
    throw error;
  }
};

/**
 * Decode token without verification (useful for debugging)
 * @param token - JWT token
 * @returns Decoded payload or null
 */
export const decodeToken = (token: string): TokenPayload | null => {
  try {
    const decoded = jwt.decode(token) as jwt.JwtPayload;
    if (!decoded) return null;
    
    return {
      id: decoded.id as string,
      email: decoded.email as string,
      role: decoded.role as string
    };
  } catch (error) {
    return null;
  }
};

/**
 * Check if token is expired
 * @param token - JWT token
 * @returns Boolean indicating if token is expired
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = jwt.decode(token) as jwt.JwtPayload;
    if (!decoded || !decoded.exp) return true;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

/**
 * Get remaining token lifetime in seconds
 * @param token - JWT token
 * @returns Remaining seconds or 0 if expired
 */
export const getTokenRemainingTime = (token: string): number => {
  try {
    const decoded = jwt.decode(token) as jwt.JwtPayload;
    if (!decoded || !decoded.exp) return 0;
    
    const currentTime = Math.floor(Date.now() / 1000);
    return Math.max(0, decoded.exp - currentTime);
  } catch (error) {
    return 0;
  }
};