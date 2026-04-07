import { User, IUser, UserRole, UserStatus } from '../models/User';
import { AuditLog, ActionType } from '../models/AuditLog';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import logger from '../config/logger';
import { generateRandomString } from '../utils/helper';

export class UserService {
  async createUser(userData: Partial<IUser>, requesterId: string): Promise<IUser> {
    const user = new User(userData);
    await user.save();
    
    await this.logAudit(requesterId, ActionType.CREATE, 'User', user.id, userData);
    logger.info(`User created: ${user.email} by ${requesterId}`);
    
    return user;
  }
  
  async getAllUsers(page: number = 1, limit: number = 10, filters?: any) {
    const skip = (page - 1) * limit;
    const query: any = {};
    
    if (filters?.role) query.role = filters.role;
    if (filters?.status) query.status = filters.status;
    if (filters?.search) {
      query.$or = [
        { email: { $regex: filters.search, $options: 'i' } },
        { firstName: { $regex: filters.search, $options: 'i' } },
        { lastName: { $regex: filters.search, $options: 'i' } }
      ];
    }
    
    const [users, total] = await Promise.all([
      User.find(query).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(query)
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
  
  async getUserById(id: string): Promise<IUser | null> {
    return User.findById(id).select('-password');
  }
  
  async updateUser(id: string, updates: Partial<IUser>, requesterId: string): Promise<IUser | null> {
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 12);
    }
    
    const user = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (user) {
      await this.logAudit(requesterId, ActionType.UPDATE, 'User', id, updates);
      logger.info(`User updated: ${user.email} by ${requesterId}`);
    }
    
    return user;
  }
  
  async deleteUser(id: string, requesterId: string): Promise<boolean> {
    const result = await User.findByIdAndDelete(id);
    
    if (result) {
      await this.logAudit(requesterId, ActionType.DELETE, 'User', id, { email: result.email });
      logger.info(`User deleted: ${result.email} by ${requesterId}`);
    }
    
    return !!result;
  }
  
  async login(email: string, password: string, ipAddress: string, userAgent: string) {
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Invalid credentials');
    }
    
    if (user.status !== UserStatus.ACTIVE) {
      throw new Error('Account is not active');
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Generate tokens
    const token = this.generateToken(user.id);
    const refreshToken = this.generateRefreshToken(user.id);
    
    await this.logAudit(user.id, ActionType.LOGIN, 'Auth', user.id, { ipAddress, userAgent });
    logger.info(`User logged in: ${user.email}`);
    
    return {
      user: user.toJSON(),
      token,
      refreshToken
    };
  }

  private generateToken(userId: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not defined in environment variables');
    }
    
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    
    return jwt.sign(
        { id: userId }, 
        secret, 
        { expiresIn: expiresIn } as jwt.SignOptions
    );
  }

  private generateRefreshToken(userId: string): string {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: '30d'
    });
  }
  
  private async logAudit(userId: string, action: ActionType, resource: string, resourceId?: string, details?: any) {
    const auditLog = new AuditLog({
      userId,
      action,
      resource,
      resourceId,
      details
    });
    await auditLog.save();
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findById(userId).select('+password');
    
    if (!user) {
        throw new Error('User not found');
    }
    
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
        throw new Error('Current password is incorrect');
    }
    
    user.password = newPassword;
    await user.save();
    
    await this.logAudit(userId, ActionType.UPDATE, 'User', userId, { action: 'password_change' });
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email });
    
    if (!user) {
        // Don't reveal if user exists for security
        return;
    }
    
    // Generate reset token (in production, store in database with expiry)
    const resetToken = generateRandomString(64);
    
    // In production, send email with reset link
    logger.info(`Password reset token for ${email}: ${resetToken}`);
    
    // Store token in database with expiry (implement this)
    // await PasswordReset.create({ userId: user.id, token: resetToken, expiresAt: new Date(Date.now() + 3600000) });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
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
  async getUserStats(): Promise<any> {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: UserStatus.ACTIVE });
    const inactiveUsers = await User.countDocuments({ status: UserStatus.INACTIVE });
    const suspendedUsers = await User.countDocuments({ status: UserStatus.SUSPENDED });
    
    const usersByRole = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('firstName lastName email role status createdAt');
    
    // Get user registration trends (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const registrationTrend = await User.aggregate([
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
  async bulkCreateUsers(usersData: Partial<IUser>[], requesterId: string): Promise<IUser[]> {
    const createdUsers: IUser[] = [];
    const errors: any[] = [];
    
    for (const userData of usersData) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({ email: userData.email });
        if (!existingUser) {
          const user = new User(userData);
          await user.save();
          createdUsers.push(user);
          await this.logAudit(requesterId, ActionType.CREATE, 'User', user.id, userData);
        } else {
          errors.push({ email: userData.email, error: 'User already exists' });
        }
      } catch (error: any) {
        errors.push({ email: userData.email, error: error.message });
        logger.error(`Failed to create user ${userData.email}:`, error);
      }
    }
    
    logger.info(`Bulk created ${createdUsers.length} users by ${requesterId}`);
    
    return createdUsers;
  }
  
  /**
   * Update user status
   */
  async updateUserStatus(id: string, status: UserStatus, requesterId: string): Promise<IUser | null> {
    const user = await User.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (user) {
      await this.logAudit(requesterId, ActionType.UPDATE, 'User', id, { status });
      logger.info(`User status updated: ${user.email} to ${status} by ${requesterId}`);
    }
    
    return user;
  }
}