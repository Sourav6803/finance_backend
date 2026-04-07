"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = require("../models/User");
const dotenv_1 = __importDefault(require("dotenv"));
const logger_1 = __importDefault(require("../config/logger"));
dotenv_1.default.config();
const createInitialAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(process.env.MONGODB_URI);
        logger_1.default.info('Connected to MongoDB');
        // Check if admin already exists
        const existingAdmin = await User_1.User.findOne({ role: User_1.UserRole.ADMIN });
        if (existingAdmin) {
            logger_1.default.info('Admin user already exists');
            console.log('Admin user already exists:', existingAdmin.email);
            process.exit(0);
        }
        // Create initial admin user
        const adminData = {
            email: process.env.ADMIN_EMAIL || 'souravbhukta8@gmail.com.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123456',
            firstName: 'Super',
            lastName: 'Admin',
            role: User_1.UserRole.ADMIN,
            status: User_1.UserStatus.ACTIVE
        };
        const admin = new User_1.User(adminData);
        await admin.save();
        logger_1.default.info('Initial admin user created successfully');
        console.log('\n=================================');
        console.log('✅ Admin User Created Successfully');
        console.log('=================================');
        console.log(`📧 Email: ${adminData.email}`);
        console.log(`🔑 Password: ${adminData.password}`);
        console.log(`👤 Role: ${User_1.UserRole.ADMIN}`);
        console.log('=================================\n');
        console.log('⚠️  Please change the password after first login!\n');
        process.exit(0);
    }
    catch (error) {
        logger_1.default.error('Error creating admin user:', error);
        console.error('Failed to create admin user:', error);
        process.exit(1);
    }
};
// Run the seed function
createInitialAdmin();
//# sourceMappingURL=seedAdmin.js.map