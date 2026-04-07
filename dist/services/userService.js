"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const User_1 = require("../models/User");
const AuditLog_1 = require("../models/AuditLog");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const logger_1 = __importDefault(require("../config/logger"));
const helper_1 = require("../utils/helper");
class UserService {
    async createUser(userData, requesterId) {
        const user = new User_1.User(userData);
        await user.save();
        await this.logAudit(requesterId, AuditLog_1.ActionType.CREATE, 'User', user.id, userData);
        logger_1.default.info(`User created: ${user.email} by ${requesterId}`);
        return user;
    }
    async getAllUsers(page = 1, limit = 10, filters) {
        const skip = (page - 1) * limit;
        const query = {};
        if (filters?.role)
            query.role = filters.role;
        if (filters?.status)
            query.status = filters.status;
        if (filters?.search) {
            query.$or = [
                { email: { $regex: filters.search, $options: 'i' } },
                { firstName: { $regex: filters.search, $options: 'i' } },
                { lastName: { $regex: filters.search, $options: 'i' } }
            ];
        }
        const [users, total] = await Promise.all([
            User_1.User.find(query).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
            User_1.User.countDocuments(query)
        ]);
        return {
            users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }
    async getUserById(id) {
        return User_1.User.findById(id).select('-password');
    }
    async updateUser(id, updates, requesterId) {
        if (updates.password) {
            updates.password = await bcryptjs_1.default.hash(updates.password, 12);
        }
        const user = await User_1.User.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).select('-password');
        if (user) {
            await this.logAudit(requesterId, AuditLog_1.ActionType.UPDATE, 'User', id, updates);
            logger_1.default.info(`User updated: ${user.email} by ${requesterId}`);
        }
        return user;
    }
    async deleteUser(id, requesterId) {
        const result = await User_1.User.findByIdAndDelete(id);
        if (result) {
            await this.logAudit(requesterId, AuditLog_1.ActionType.DELETE, 'User', id, { email: result.email });
            logger_1.default.info(`User deleted: ${result.email} by ${requesterId}`);
        }
        return !!result;
    }
    async login(email, password, ipAddress, userAgent) {
        const user = await User_1.User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            throw new Error('Invalid credentials');
        }
        if (user.status !== User_1.UserStatus.ACTIVE) {
            throw new Error('Account is not active');
        }
        // Update last login
        user.lastLogin = new Date();
        await user.save();
        // Generate tokens
        const token = this.generateToken(user.id);
        const refreshToken = this.generateRefreshToken(user.id);
        await this.logAudit(user.id, AuditLog_1.ActionType.LOGIN, 'Auth', user.id, { ipAddress, userAgent });
        logger_1.default.info(`User logged in: ${user.email}`);
        return {
            user: user.toJSON(),
            token,
            refreshToken
        };
    }
    generateToken(userId) {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
        return jsonwebtoken_1.default.sign({ id: userId }, secret, { expiresIn: expiresIn });
    }
    generateRefreshToken(userId) {
        return jsonwebtoken_1.default.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
            expiresIn: '30d'
        });
    }
    async logAudit(userId, action, resource, resourceId, details) {
        const auditLog = new AuditLog_1.AuditLog({
            userId,
            action,
            resource,
            resourceId,
            details
        });
        await auditLog.save();
    }
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User_1.User.findById(userId).select('+password');
        if (!user) {
            throw new Error('User not found');
        }
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            throw new Error('Current password is incorrect');
        }
        user.password = newPassword;
        await user.save();
        await this.logAudit(userId, AuditLog_1.ActionType.UPDATE, 'User', userId, { action: 'password_change' });
    }
    async forgotPassword(email) {
        const user = await User_1.User.findOne({ email });
        if (!user) {
            // Don't reveal if user exists for security
            return;
        }
        // Generate reset token (in production, store in database with expiry)
        const resetToken = (0, helper_1.generateRandomString)(64);
        // In production, send email with reset link
        logger_1.default.info(`Password reset token for ${email}: ${resetToken}`);
        // Store token in database with expiry (implement this)
        // await PasswordReset.create({ userId: user.id, token: resetToken, expiresAt: new Date(Date.now() + 3600000) });
    }
    async resetPassword(token, newPassword) {
        // In production, verify token from database
        // For now, we'll assume token is valid
        // Find user by token (implement this)
        // const resetRequest = await PasswordReset.findOne({ token, expiresAt: { $gt: new Date() } });
        // if (!resetRequest) throw new Error('Invalid or expired token');
        // const user = await User.findById(resetRequest.userId);
        // if (!user) throw new Error('User not found');
        // user.password = newPassword;
        // await user.save();
        // await resetRequest.deleteOne();
        // throw new Error('Password reset not fully implemented - add database storage for reset tokens');
    }
    /**
     * Get user statistics
     */
    async getUserStats() {
        const totalUsers = await User_1.User.countDocuments();
        const activeUsers = await User_1.User.countDocuments({ status: User_1.UserStatus.ACTIVE });
        const inactiveUsers = await User_1.User.countDocuments({ status: User_1.UserStatus.INACTIVE });
        const suspendedUsers = await User_1.User.countDocuments({ status: User_1.UserStatus.SUSPENDED });
        const usersByRole = await User_1.User.aggregate([
            {
                $group: {
                    _id: '$role',
                    count: { $sum: 1 }
                }
            }
        ]);
        const recentUsers = await User_1.User.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select('firstName lastName email role status createdAt');
        // Get user registration trends (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const registrationTrend = await User_1.User.aggregate([
            {
                $match: {
                    createdAt: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
            }
        ]);
        return {
            total: totalUsers,
            active: activeUsers,
            inactive: inactiveUsers,
            suspended: suspendedUsers,
            byRole: usersByRole,
            recent: recentUsers,
            registrationTrend: registrationTrend,
            activePercentage: totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0
        };
    }
    /**
     * Bulk create users
     */
    async bulkCreateUsers(usersData, requesterId) {
        const createdUsers = [];
        const errors = [];
        for (const userData of usersData) {
            try {
                // Check if user already exists
                const existingUser = await User_1.User.findOne({ email: userData.email });
                if (!existingUser) {
                    const user = new User_1.User(userData);
                    await user.save();
                    createdUsers.push(user);
                    await this.logAudit(requesterId, AuditLog_1.ActionType.CREATE, 'User', user.id, userData);
                }
                else {
                    errors.push({ email: userData.email, error: 'User already exists' });
                }
            }
            catch (error) {
                errors.push({ email: userData.email, error: error.message });
                logger_1.default.error(`Failed to create user ${userData.email}:`, error);
            }
        }
        logger_1.default.info(`Bulk created ${createdUsers.length} users by ${requesterId}`);
        return createdUsers;
    }
    /**
     * Update user status
     */
    async updateUserStatus(id, status, requesterId) {
        const user = await User_1.User.findByIdAndUpdate(id, { $set: { status } }, { new: true, runValidators: true }).select('-password');
        if (user) {
            await this.logAudit(requesterId, AuditLog_1.ActionType.UPDATE, 'User', id, { status });
            logger_1.default.info(`User status updated: ${user.email} to ${status} by ${requesterId}`);
        }
        return user;
    }
}
exports.UserService = UserService;
//# sourceMappingURL=userService.js.map