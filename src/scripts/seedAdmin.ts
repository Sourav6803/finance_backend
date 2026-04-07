import mongoose from 'mongoose';
import { User, UserRole, UserStatus } from '../models/User';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import logger from '../config/logger';

dotenv.config();

const createInitialAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI!);
    logger.info('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: UserRole.ADMIN });
    
    if (existingAdmin) {
      logger.info('Admin user already exists');
      console.log('Admin user already exists:', existingAdmin.email);
      process.exit(0);
    }

    // Create initial admin user
    const adminData = {
      email: process.env.ADMIN_EMAIL || 'souravbhukta8@gmail.com.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123456',
      firstName: 'Super',
      lastName: 'Admin',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE
    };

    const admin = new User(adminData);
    await admin.save();

    logger.info('Initial admin user created successfully');
    console.log('\n=================================');
    console.log('✅ Admin User Created Successfully');
    console.log('=================================');
    console.log(`📧 Email: ${adminData.email}`);
    console.log(`🔑 Password: ${adminData.password}`);
    console.log(`👤 Role: ${UserRole.ADMIN}`);
    console.log('=================================\n');
    console.log('⚠️  Please change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    logger.error('Error creating admin user:', error);
    console.error('Failed to create admin user:', error);
    process.exit(1);
  }
};

// Run the seed function
createInitialAdmin();