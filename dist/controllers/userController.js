"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const userService_1 = require("../services/userService");
const helper_1 = require("../utils/helper");
const logger_1 = __importDefault(require("../config/logger"));
const userService = new userService_1.UserService();
class UserController {
    /**
     * Get all users (Admin only)
     */
    async getAllUsers(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const filters = {
                role: req.query.role,
                status: req.query.status,
                search: req.query.search
            };
            const result = await userService.getAllUsers(page, limit, filters);
            (0, helper_1.sendSuccess)(res, 200, result, 'Users retrieved successfully');
        }
        catch (error) {
            logger_1.default.error('Get all users error:', error);
            (0, helper_1.sendError)(res, 500, error.message);
        }
    }
    /**
     * Get user by ID
     */
    async getUserById(req, res) {
        try {
            const { id } = req.params;
            const user = await userService.getUserById(id);
            if (!user) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            // Check if user is requesting their own data or is admin
            if (req.user.id !== id && req.user.role !== 'admin') {
                return (0, helper_1.sendError)(res, 403, 'You can only access your own user data');
            }
            (0, helper_1.sendSuccess)(res, 200, user, 'User retrieved successfully');
        }
        catch (error) {
            logger_1.default.error('Get user by ID error:', error);
            (0, helper_1.sendError)(res, 500, error.message);
        }
    }
    /**
     * Create new user (Admin only)
     */
    async createUser(req, res) {
        try {
            const userData = req.body;
            const user = await userService.createUser(userData, req.user.id);
            // Remove password from response
            const userResponse = user.toJSON();
            delete userResponse.password;
            (0, helper_1.sendSuccess)(res, 201, userResponse, 'User created successfully');
        }
        catch (error) {
            logger_1.default.error('Create user error:', error);
            // Handle duplicate email error
            if (error.code === 11000) {
                (0, helper_1.sendError)(res, 409, 'User with this email already exists');
            }
            else {
                (0, helper_1.sendError)(res, 400, error.message);
            }
        }
    }
    /**
     * Update user (Admin only)
     */
    async updateUser(req, res) {
        try {
            const { id } = req.params;
            const updates = req.body;
            // Check if user exists
            const existingUser = await userService.getUserById(id);
            if (!existingUser) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            // Prevent role escalation if not admin
            if (updates.role && req.user.role !== 'admin') {
                return (0, helper_1.sendError)(res, 403, 'Only admins can change user roles');
            }
            const user = await userService.updateUser(id, updates, req.user.id);
            if (!user) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            (0, helper_1.sendSuccess)(res, 200, user, 'User updated successfully');
        }
        catch (error) {
            logger_1.default.error('Update user error:', error);
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    /**
     * Delete user (Admin only)
     */
    async deleteUser(req, res) {
        try {
            const { id } = req.params;
            // Prevent self-deletion
            if (id === req.user.id) {
                return (0, helper_1.sendError)(res, 400, 'You cannot delete your own account');
            }
            const deleted = await userService.deleteUser(id, req.user.id);
            if (!deleted) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            (0, helper_1.sendSuccess)(res, 200, null, 'User deleted successfully');
        }
        catch (error) {
            logger_1.default.error('Delete user error:', error);
            (0, helper_1.sendError)(res, 500, error.message);
        }
    }
    /**
     * Get current user profile
     */
    async getCurrentUser(req, res) {
        try {
            const user = await userService.getUserById(req.user.id);
            if (!user) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            (0, helper_1.sendSuccess)(res, 200, user, 'Current user retrieved successfully');
        }
        catch (error) {
            logger_1.default.error('Get current user error:', error);
            (0, helper_1.sendError)(res, 500, error.message);
        }
    }
    /**
     * Update current user profile
     */
    async updateCurrentUser(req, res) {
        try {
            const updates = req.body;
            // Prevent users from changing their own role or status
            delete updates.role;
            delete updates.status;
            delete updates.email; // Prevent email change through this endpoint
            const user = await userService.updateUser(req.user.id, updates, req.user.id);
            if (!user) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            (0, helper_1.sendSuccess)(res, 200, user, 'Profile updated successfully');
        }
        catch (error) {
            logger_1.default.error('Update current user error:', error);
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    /**
     * Get user statistics (Admin only)
     */
    async getUserStats(req, res) {
        try {
            const stats = await userService.getUserStats();
            (0, helper_1.sendSuccess)(res, 200, stats, 'User statistics retrieved successfully');
        }
        catch (error) {
            logger_1.default.error('Get user stats error:', error);
            (0, helper_1.sendError)(res, 500, error.message);
        }
    }
    /**
     * Bulk create users (Admin only)
     */
    async bulkCreateUsers(req, res) {
        try {
            const { users } = req.body;
            if (!Array.isArray(users) || users.length === 0) {
                return (0, helper_1.sendError)(res, 400, 'Users array is required');
            }
            if (users.length > 100) {
                return (0, helper_1.sendError)(res, 400, 'Cannot create more than 100 users at once');
            }
            const results = await userService.bulkCreateUsers(users, req.user.id);
            (0, helper_1.sendSuccess)(res, 201, results, `${results.length} users created successfully`);
        }
        catch (error) {
            logger_1.default.error('Bulk create users error:', error);
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    /**
     * Update user status (Admin only)
     */
    async updateUserStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            // Prevent self-status change
            if (id === req.user.id) {
                return (0, helper_1.sendError)(res, 400, 'You cannot change your own status');
            }
            const user = await userService.updateUserStatus(id, status, req.user.id);
            if (!user) {
                return (0, helper_1.sendError)(res, 404, 'User not found');
            }
            (0, helper_1.sendSuccess)(res, 200, user, 'User status updated successfully');
        }
        catch (error) {
            logger_1.default.error('Update user status error:', error);
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=userController.js.map