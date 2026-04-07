import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { UserService } from '../services/userService';
import { sendSuccess, sendError } from '../utils/helper';
import logger from '../config/logger';

const userService = new UserService();

export class UserController {
  /**
   * Get all users (Admin only)
   */
  async getAllUsers(req: AuthRequest, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filters = {
        role: req.query.role as string,
        status: req.query.status as string,
        search: req.query.search as string
      };
      
      const result = await userService.getAllUsers(page, limit, filters);
      
      sendSuccess(res, 200, result, 'Users retrieved successfully');
    } catch (error: any) {
      logger.error('Get all users error:', error);
      sendError(res, 500, error.message);
    }
  }
  
  /**
   * Get user by ID
   */
  async getUserById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);
      
      if (!user) {
        return sendError(res, 404, 'User not found');
      }
      
      // Check if user is requesting their own data or is admin
      if (req.user.id !== id && req.user.role !== 'admin') {
        return sendError(res, 403, 'You can only access your own user data');
      }
      
      sendSuccess(res, 200, user, 'User retrieved successfully');
    } catch (error: any) {
      logger.error('Get user by ID error:', error);
      sendError(res, 500, error.message);
    }
  }
  
  /**
   * Create new user (Admin only)
   */
  async createUser(req: AuthRequest, res: Response) {
    try {
      const userData = req.body;
      const user = await userService.createUser(userData, req.user.id);
      
      // Remove password from response
      const userResponse = user.toJSON();
      delete userResponse.password;
      
      sendSuccess(res, 201, userResponse, 'User created successfully');
    } catch (error: any) {
      logger.error('Create user error:', error);
      
      // Handle duplicate email error
      if (error.code === 11000) {
        sendError(res, 409, 'User with this email already exists');
      } else {
        sendError(res, 400, error.message);
      }
    }
  }
  
  /**
   * Update user (Admin only)
   */
  async updateUser(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // Check if user exists
      const existingUser = await userService.getUserById(id);
      if (!existingUser) {
        return sendError(res, 404, 'User not found');
      }
      
      // Prevent role escalation if not admin
      if (updates.role && req.user.role !== 'admin') {
        return sendError(res, 403, 'Only admins can change user roles');
      }
      
      const user = await userService.updateUser(id, updates, req.user.id);
      
      if (!user) {
        return sendError(res, 404, 'User not found');
      }
      
      sendSuccess(res, 200, user, 'User updated successfully');
    } catch (error: any) {
      logger.error('Update user error:', error);
      sendError(res, 400, error.message);
    }
  }
  
  /**
   * Delete user (Admin only)
   */
  async deleteUser(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      
      // Prevent self-deletion
      if (id === req.user.id) {
        return sendError(res, 400, 'You cannot delete your own account');
      }
      
      const deleted = await userService.deleteUser(id, req.user.id);
      
      if (!deleted) {
        return sendError(res, 404, 'User not found');
      }
      
      sendSuccess(res, 200, null, 'User deleted successfully');
    } catch (error: any) {
      logger.error('Delete user error:', error);
      sendError(res, 500, error.message);
    }
  }
  
  /**
   * Get current user profile
   */
  async getCurrentUser(req: AuthRequest, res: Response) {
    try {
      const user = await userService.getUserById(req.user.id);
      
      if (!user) {
        return sendError(res, 404, 'User not found');
      }
      
      sendSuccess(res, 200, user, 'Current user retrieved successfully');
    } catch (error: any) {
      logger.error('Get current user error:', error);
      sendError(res, 500, error.message);
    }
  }
  
  /**
   * Update current user profile
   */
  async updateCurrentUser(req: AuthRequest, res: Response) {
    try {
      const updates = req.body;
      
      // Prevent users from changing their own role or status
      delete updates.role;
      delete updates.status;
      delete updates.email; // Prevent email change through this endpoint
      
      const user = await userService.updateUser(req.user.id, updates, req.user.id);
      
      if (!user) {
        return sendError(res, 404, 'User not found');
      }
      
      sendSuccess(res, 200, user, 'Profile updated successfully');
    } catch (error: any) {
      logger.error('Update current user error:', error);
      sendError(res, 400, error.message);
    }
  }
  
  /**
   * Get user statistics (Admin only)
   */
  async getUserStats(req: AuthRequest, res: Response) {
    try {
      const stats = await userService.getUserStats();
      
      sendSuccess(res, 200, stats, 'User statistics retrieved successfully');
    } catch (error: any) {
      logger.error('Get user stats error:', error);
      sendError(res, 500, error.message);
    }
  }
  
  /**
   * Bulk create users (Admin only)
   */
  async bulkCreateUsers(req: AuthRequest, res: Response) {
    try {
      const { users } = req.body;
      
      if (!Array.isArray(users) || users.length === 0) {
        return sendError(res, 400, 'Users array is required');
      }
      
      if (users.length > 100) {
        return sendError(res, 400, 'Cannot create more than 100 users at once');
      }
      
      const results = await userService.bulkCreateUsers(users, req.user.id);
      
      sendSuccess(res, 201, results, `${results.length} users created successfully`);
    } catch (error: any) {
      logger.error('Bulk create users error:', error);
      sendError(res, 400, error.message);
    }
  }
  
  /**
   * Update user status (Admin only)
   */
  async updateUserStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      // Prevent self-status change
      if (id === req.user.id) {
        return sendError(res, 400, 'You cannot change your own status');
      }
      
      const user = await userService.updateUserStatus(id, status, req.user.id);
      
      if (!user) {
        return sendError(res, 404, 'User not found');
      }
      
      sendSuccess(res, 200, user, 'User status updated successfully');
    } catch (error: any) {
      logger.error('Update user status error:', error);
      sendError(res, 400, error.message);
    }
  }
}