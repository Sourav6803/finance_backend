import { IUser, UserStatus } from '../models/User';
export declare class UserService {
    createUser(userData: Partial<IUser>, requesterId: string): Promise<IUser>;
    getAllUsers(page?: number, limit?: number, filters?: any): Promise<{
        users: (import("mongoose").Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getUserById(id: string): Promise<IUser | null>;
    updateUser(id: string, updates: Partial<IUser>, requesterId: string): Promise<IUser | null>;
    deleteUser(id: string, requesterId: string): Promise<boolean>;
    login(email: string, password: string, ipAddress: string, userAgent: string): Promise<{
        user: import("mongoose").FlattenMaps<IUser> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        };
        token: string;
        refreshToken: string;
    }>;
    private generateToken;
    private generateRefreshToken;
    private logAudit;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, newPassword: string): Promise<void>;
    /**
     * Get user statistics
     */
    getUserStats(): Promise<any>;
    /**
     * Bulk create users
     */
    bulkCreateUsers(usersData: Partial<IUser>[], requesterId: string): Promise<IUser[]>;
    /**
     * Update user status
     */
    updateUserStatus(id: string, status: UserStatus, requesterId: string): Promise<IUser | null>;
}
//# sourceMappingURL=userService.d.ts.map