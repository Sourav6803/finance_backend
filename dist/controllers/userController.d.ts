import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
export declare class UserController {
    /**
     * Get all users (Admin only)
     */
    getAllUsers(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Get user by ID
     */
    getUserById(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Create new user (Admin only)
     */
    createUser(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Update user (Admin only)
     */
    updateUser(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Delete user (Admin only)
     */
    deleteUser(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Get current user profile
     */
    getCurrentUser(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Update current user profile
     */
    updateCurrentUser(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Get user statistics (Admin only)
     */
    getUserStats(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Bulk create users (Admin only)
     */
    bulkCreateUsers(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Update user status (Admin only)
     */
    updateUserStatus(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=userController.d.ts.map