

import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../middlewares/auth';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import logger from '../config/logger';
import { sendResponse, sendSuccess } from '../utils/helper';

const userService = new UserService();

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return sendResponse(res, 400, false, null,errors.array()[0].msg);
      }
      
      const { email, password } = req.body;
      const ipAddress = req.ip || req.socket.remoteAddress || '';
      const userAgent = req.headers['user-agent'] || '';
      
      const result = await userService.login(email, password, ipAddress, userAgent);
      
    //   sendResponse(res, 200, true, result, 'Login successful');
      sendSuccess(res, 200, result, 'Login successful');
    } catch (error: any) {
      logger.error('Login error:', error);
      sendResponse(res, 401, false, null, error.message);
    }
  }
  
  async logout(req: AuthRequest, res: Response) {
    try {
      // In production, you would blacklist the token
      sendResponse(res, 200, true, null, 'Logged out successfully');
    } catch (error: any) {
      sendResponse(res, 500, false, null, error.message);
    }
  }
  
  async refreshToken(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      const decoded = verifyRefreshToken(refreshToken);
      
      const accessToken = generateAccessToken({ id: decoded.id });
      
      sendResponse(res, 200, true, { accessToken }, 'Token refreshed');
    } catch (error: any) {
      sendResponse(res, 401, false, null, 'Invalid refresh token');
    }
  }
  
  async changePassword(req: AuthRequest, res: Response) {
    try {
      const { currentPassword, newPassword } = req.body;
      await userService.changePassword(req.user.id, currentPassword, newPassword);
      
      sendResponse(res, 200, true, null, 'Password changed successfully');
    } catch (error: any) {
      sendResponse(res, 400, false, null, error.message);
    }
  }
  
  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;
      await userService.forgotPassword(email);
      
      sendResponse(res, 200, true, null, 'Password reset email sent');
    } catch (error: any) {
      sendResponse(res, 400, false, null, error.message);
    }
  }
  
  async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body;
      await userService.resetPassword(token, newPassword);
      
      sendResponse(res, 200, true, null, 'Password reset successfully');
    } catch (error: any) {
      sendResponse(res, 400, false, null, error.message);
    }
  }
}