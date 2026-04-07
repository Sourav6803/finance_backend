"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const userService_1 = require("../services/userService");
const express_validator_1 = require("express-validator");
const jwt_1 = require("../utils/jwt");
const logger_1 = __importDefault(require("../config/logger"));
const helper_1 = require("../utils/helper");
const userService = new userService_1.UserService();
class AuthController {
    async login(req, res) {
        try {
            const errors = (0, express_validator_1.validationResult)(req);
            if (!errors.isEmpty()) {
                return (0, helper_1.sendResponse)(res, 400, false, null, errors.array()[0].msg);
            }
            const { email, password } = req.body;
            const ipAddress = req.ip || req.socket.remoteAddress || '';
            const userAgent = req.headers['user-agent'] || '';
            const result = await userService.login(email, password, ipAddress, userAgent);
            //   sendResponse(res, 200, true, result, 'Login successful');
            (0, helper_1.sendSuccess)(res, 200, result, 'Login successful');
        }
        catch (error) {
            logger_1.default.error('Login error:', error);
            (0, helper_1.sendResponse)(res, 401, false, null, error.message);
        }
    }
    async logout(req, res) {
        try {
            // In production, you would blacklist the token
            (0, helper_1.sendResponse)(res, 200, true, null, 'Logged out successfully');
        }
        catch (error) {
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
    async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            const decoded = (0, jwt_1.verifyRefreshToken)(refreshToken);
            const accessToken = (0, jwt_1.generateAccessToken)({ id: decoded.id });
            (0, helper_1.sendResponse)(res, 200, true, { accessToken }, 'Token refreshed');
        }
        catch (error) {
            (0, helper_1.sendResponse)(res, 401, false, null, 'Invalid refresh token');
        }
    }
    async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;
            await userService.changePassword(req.user.id, currentPassword, newPassword);
            (0, helper_1.sendResponse)(res, 200, true, null, 'Password changed successfully');
        }
        catch (error) {
            (0, helper_1.sendResponse)(res, 400, false, null, error.message);
        }
    }
    async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            await userService.forgotPassword(email);
            (0, helper_1.sendResponse)(res, 200, true, null, 'Password reset email sent');
        }
        catch (error) {
            (0, helper_1.sendResponse)(res, 400, false, null, error.message);
        }
    }
    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;
            await userService.resetPassword(token, newPassword);
            (0, helper_1.sendResponse)(res, 200, true, null, 'Password reset successfully');
        }
        catch (error) {
            (0, helper_1.sendResponse)(res, 400, false, null, error.message);
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=authController.js.map