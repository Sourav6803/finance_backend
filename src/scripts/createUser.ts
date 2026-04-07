import mongoose from 'mongoose';
import { User, UserRole, UserStatus } from '../models/User';
import dotenv from 'dotenv';
import readline from 'readline';
import bcrypt from 'bcryptjs';
import logger from '../config/logger';

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query: string): Promise<string> => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

const createUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    logger.info('Connected to MongoDB');

    console.log('\n=== Create New User ===\n');
    
    const email = await question('Email: ');
    const password = await question('Password (min 6 chars): ');
    const firstName = await question('First Name: ');
    const lastName = await question('Last Name: ');
    
    console.log('\nRoles:');
    console.log('1. Viewer');
    console.log('2. Analyst');
    console.log('3. Admin');
    
    const roleChoice = await question('Select role (1-3): ');
    const roles = ['viewer', 'analyst', 'admin'];
    const role = roles[parseInt(roleChoice) - 1] as UserRole;
    
    console.log('\nStatus:');
    console.log('1. Active');
    console.log('2. Inactive');
    console.log('3. Suspended');
    
    const statusChoice = await question('Select status (1-3): ');
    const statuses = ['active', 'inactive', 'suspended'];
    const status = statuses[parseInt(statusChoice) - 1] as UserStatus;
    
    const userData = {
      email,
      password,
      firstName,
      lastName,
      role,
      status
    };
    
    const user = new User(userData);
    await user.save();
    
    console.log('\n=================================');
    console.log('✅ User Created Successfully');
    console.log('=================================');
    console.log(`📧 Email: ${user.email}`);
    console.log(`👤 Name: ${user.firstName} ${user.lastName}`);
    console.log(`🎭 Role: ${user.role}`);
    console.log(`📊 Status: ${user.status}`);
    console.log(`🆔 User ID: ${user.id}`);
    console.log('=================================\n');
    
    rl.close();
    process.exit(0);
  } catch (error: any) {
    logger.error('Error creating user:', error);
    if (error.code === 11000) {
      console.error('\n❌ Error: User with this email already exists!\n');
    } else {
      console.error('\n❌ Error:', error.message, '\n');
    }
    rl.close();
    process.exit(1);
  }
};

createUser();