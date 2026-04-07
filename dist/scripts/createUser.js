"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = require("../models/User");
const dotenv_1 = __importDefault(require("dotenv"));
const readline_1 = __importDefault(require("readline"));
const logger_1 = __importDefault(require("../config/logger"));
dotenv_1.default.config();
const rl = readline_1.default.createInterface({
    input: process.stdin,
    output: process.stdout
});
const question = (query) => {
    return new Promise((resolve) => {
        rl.question(query, resolve);
    });
};
const createUser = async () => {
    try {
        await mongoose_1.default.connect(process.env.MONGODB_URI);
        logger_1.default.info('Connected to MongoDB');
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
        const role = roles[parseInt(roleChoice) - 1];
        console.log('\nStatus:');
        console.log('1. Active');
        console.log('2. Inactive');
        console.log('3. Suspended');
        const statusChoice = await question('Select status (1-3): ');
        const statuses = ['active', 'inactive', 'suspended'];
        const status = statuses[parseInt(statusChoice) - 1];
        const userData = {
            email,
            password,
            firstName,
            lastName,
            role,
            status
        };
        const user = new User_1.User(userData);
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
    }
    catch (error) {
        logger_1.default.error('Error creating user:', error);
        if (error.code === 11000) {
            console.error('\n❌ Error: User with this email already exists!\n');
        }
        else {
            console.error('\n❌ Error:', error.message, '\n');
        }
        rl.close();
        process.exit(1);
    }
};
createUser();
//# sourceMappingURL=createUser.js.map