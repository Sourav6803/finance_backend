"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const FinancialRecord_1 = require("../models/FinancialRecord");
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
// Sample financial data for different categories
const sampleRecords = {
    income: [
        { amount: 5000, category: FinancialRecord_1.Category.SALARY, description: 'Monthly Salary', tags: ['salary', 'monthly'] },
        { amount: 1000, category: FinancialRecord_1.Category.FREELANCE, description: 'Freelance Project', tags: ['freelance', 'project'] },
        { amount: 500, category: FinancialRecord_1.Category.INVESTMENT, description: 'Stock Dividends', tags: ['investment', 'dividends'] },
        { amount: 2000, category: FinancialRecord_1.Category.BUSINESS, description: 'Business Revenue', tags: ['business', 'revenue'] },
        { amount: 300, category: FinancialRecord_1.Category.OTHER_INCOME, description: 'Bonus', tags: ['bonus', 'extra'] }
    ],
    expense: [
        { amount: 1500, category: FinancialRecord_1.Category.RENT, description: 'Monthly Rent', tags: ['housing', 'rent'] },
        { amount: 500, category: FinancialRecord_1.Category.GROCERIES, description: 'Monthly Groceries', tags: ['food', 'groceries'] },
        { amount: 300, category: FinancialRecord_1.Category.RESTAURANTS, description: 'Dining Out', tags: ['food', 'restaurant'] },
        { amount: 200, category: FinancialRecord_1.Category.TRANSPORTATION, description: 'Fuel', tags: ['transport', 'fuel'] },
        { amount: 100, category: FinancialRecord_1.Category.ENTERTAINMENT, description: 'Netflix Subscription', tags: ['entertainment', 'subscription'] },
        { amount: 400, category: FinancialRecord_1.Category.SHOPPING, description: 'Clothes Shopping', tags: ['shopping', 'clothes'] },
        { amount: 150, category: FinancialRecord_1.Category.UTILITIES, description: 'Electricity Bill', tags: ['utilities', 'bills'] },
        { amount: 200, category: FinancialRecord_1.Category.HEALTHCARE, description: 'Medicine', tags: ['health', 'medicine'] },
        { amount: 300, category: FinancialRecord_1.Category.EDUCATION, description: 'Online Course', tags: ['education', 'learning'] },
        { amount: 100, category: FinancialRecord_1.Category.INSURANCE, description: 'Health Insurance', tags: ['insurance', 'health'] },
        { amount: 800, category: FinancialRecord_1.Category.TAXES, description: 'Property Tax', tags: ['taxes', 'property'] },
        { amount: 50, category: FinancialRecord_1.Category.OTHER_EXPENSE, description: 'Miscellaneous', tags: ['misc', 'other'] }
    ]
};
// Generate random date within last 6 months
const getRandomDate = () => {
    const now = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);
    const randomTime = sixMonthsAgo.getTime() + Math.random() * (now.getTime() - sixMonthsAgo.getTime());
    return new Date(randomTime);
};
// Generate random amount within range
const getRandomAmount = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
};
// Create income records
const createIncomeRecords = async (userId, count) => {
    const records = [];
    for (let i = 0; i < count; i++) {
        const sample = sampleRecords.income[Math.floor(Math.random() * sampleRecords.income.length)];
        const amount = getRandomAmount(sample.amount * 0.8, sample.amount * 1.2);
        const record = new FinancialRecord_1.FinancialRecord({
            userId,
            amount: Math.round(amount * 100) / 100,
            type: FinancialRecord_1.TransactionType.INCOME,
            category: sample.category,
            date: getRandomDate(),
            description: `${sample.description} - ${new Date().toLocaleDateString()}`,
            notes: `Auto-generated income record ${i + 1}`,
            tags: sample.tags
        });
        records.push(record);
    }
    return Promise.all(records.map(r => r.save()));
};
// Create expense records
const createExpenseRecords = async (userId, count) => {
    const records = [];
    for (let i = 0; i < count; i++) {
        const sample = sampleRecords.expense[Math.floor(Math.random() * sampleRecords.expense.length)];
        const amount = getRandomAmount(sample.amount * 0.7, sample.amount * 1.3);
        const record = new FinancialRecord_1.FinancialRecord({
            userId,
            amount: Math.round(amount * 100) / 100,
            type: FinancialRecord_1.TransactionType.EXPENSE,
            category: sample.category,
            date: getRandomDate(),
            description: `${sample.description} - ${new Date().toLocaleDateString()}`,
            notes: `Auto-generated expense record ${i + 1}`,
            tags: sample.tags
        });
        records.push(record);
    }
    return Promise.all(records.map(r => r.save()));
};
// Create specific type records
const createSpecificRecords = async (userId, type, category, count) => {
    const records = [];
    const numRecords = count || 5;
    let categories = [];
    if (category) {
        categories = sampleRecords[type].filter(c => c.category === category);
    }
    else {
        categories = sampleRecords[type];
    }
    for (let i = 0; i < numRecords; i++) {
        const sample = categories[Math.floor(Math.random() * categories.length)];
        if (!sample)
            continue;
        const amount = getRandomAmount(sample.amount * 0.7, sample.amount * 1.3);
        const record = new FinancialRecord_1.FinancialRecord({
            userId,
            amount: Math.round(amount * 100) / 100,
            type: type === 'income' ? FinancialRecord_1.TransactionType.INCOME : FinancialRecord_1.TransactionType.EXPENSE,
            category: sample.category,
            date: getRandomDate(),
            description: `${sample.description} - ${type} record ${i + 1}`,
            notes: `Auto-generated ${type} record`,
            tags: sample.tags
        });
        records.push(record);
    }
    return Promise.all(records.map(r => r.save()));
};
// Main function
const createFinancialRecords = async () => {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(process.env.MONGODB_URI);
        logger_1.default.info('Connected to MongoDB');
        console.log('\n=================================');
        console.log('📊 Financial Records Generator');
        console.log('=================================\n');
        // Get user ID from prompt
        const userId = await question('Enter User ID: ');
        // Verify user exists
        const user = await User_1.User.findById(userId);
        if (!user) {
            console.error(`\n❌ User with ID ${userId} not found!\n`);
            process.exit(1);
        }
        console.log(`\n✅ User found: ${user.firstName} ${user.lastName} (${user.email})`);
        console.log(`👤 Role: ${user.role}\n`);
        console.log('Select record type to create:');
        console.log('1. Mixed records (Income + Expense)');
        console.log('2. Only Income records');
        console.log('3. Only Expense records');
        console.log('4. Specific category records');
        console.log('5. Monthly budget simulation (Jan-June)');
        console.log('6. Custom number of records');
        const choice = await question('\nEnter your choice (1-6): ');
        let incomeCount = 0;
        let expenseCount = 0;
        let records = [];
        switch (choice) {
            case '1':
                // Mixed records
                incomeCount = parseInt(await question('Number of income records to create: ') || '10');
                expenseCount = parseInt(await question('Number of expense records to create: ') || '20');
                console.log(`\n📝 Creating ${incomeCount} income and ${expenseCount} expense records...`);
                const incomeRecords = await createIncomeRecords(userId, incomeCount);
                const expenseRecords = await createExpenseRecords(userId, expenseCount);
                records = [...incomeRecords, ...expenseRecords];
                break;
            case '2':
                // Only income
                incomeCount = parseInt(await question('Number of income records to create: ') || '10');
                console.log(`\n📝 Creating ${incomeCount} income records...`);
                records = await createIncomeRecords(userId, incomeCount);
                break;
            case '3':
                // Only expense
                expenseCount = parseInt(await question('Number of expense records to create: ') || '20');
                console.log(`\n📝 Creating ${expenseCount} expense records...`);
                records = await createExpenseRecords(userId, expenseCount);
                break;
            case '4':
                // Specific category
                console.log('\nAvailable categories:');
                console.log('\nIncome Categories:');
                console.log('  - salary, freelance, investment, business, other_income');
                console.log('\nExpense Categories:');
                console.log('  - rent, groceries, restaurants, transportation, entertainment');
                console.log('  - shopping, utilities, healthcare, education, insurance, taxes');
                const type = await question('\nEnter type (income/expense): ');
                const category = await question('Enter category: ');
                const numRecords = parseInt(await question('Number of records to create: ') || '5');
                console.log(`\n📝 Creating ${numRecords} ${type} records for category ${category}...`);
                records = await createSpecificRecords(userId, type, category, numRecords);
                break;
            case '5':
                // Monthly budget simulation
                console.log('\n📝 Creating monthly budget simulation for Jan-June 2024...');
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
                for (let i = 0; i < months.length; i++) {
                    const monthDate = new Date(2024, i, 15);
                    // Salary income (fixed)
                    const salaryRecord = new FinancialRecord_1.FinancialRecord({
                        userId,
                        amount: 5000,
                        type: FinancialRecord_1.TransactionType.INCOME,
                        category: FinancialRecord_1.Category.SALARY,
                        date: monthDate,
                        description: `Salary for ${months[i]} 2024`,
                        notes: 'Monthly salary',
                        tags: ['salary', 'monthly']
                    });
                    await salaryRecord.save();
                    // Rent expense (fixed)
                    const rentRecord = new FinancialRecord_1.FinancialRecord({
                        userId,
                        amount: 1500,
                        type: FinancialRecord_1.TransactionType.EXPENSE,
                        category: FinancialRecord_1.Category.RENT,
                        date: monthDate,
                        description: `Rent for ${months[i]} 2024`,
                        notes: 'Monthly rent',
                        tags: ['rent', 'housing']
                    });
                    await rentRecord.save();
                    // Variable expenses
                    const groceriesAmount = getRandomAmount(300, 500);
                    const groceriesRecord = new FinancialRecord_1.FinancialRecord({
                        userId,
                        amount: groceriesAmount,
                        type: FinancialRecord_1.TransactionType.EXPENSE,
                        category: FinancialRecord_1.Category.GROCERIES,
                        date: new Date(2024, i, 20),
                        description: `Groceries for ${months[i]} 2024`,
                        notes: 'Monthly groceries',
                        tags: ['food', 'groceries']
                    });
                    await groceriesRecord.save();
                    const utilitiesAmount = getRandomAmount(150, 250);
                    const utilitiesRecord = new FinancialRecord_1.FinancialRecord({
                        userId,
                        amount: utilitiesAmount,
                        type: FinancialRecord_1.TransactionType.EXPENSE,
                        category: FinancialRecord_1.Category.UTILITIES,
                        date: new Date(2024, i, 25),
                        description: `Utilities for ${months[i]} 2024`,
                        notes: 'Electricity, water, internet',
                        tags: ['utilities', 'bills']
                    });
                    await utilitiesRecord.save();
                    const entertainmentAmount = getRandomAmount(100, 300);
                    const entertainmentRecord = new FinancialRecord_1.FinancialRecord({
                        userId,
                        amount: entertainmentAmount,
                        type: FinancialRecord_1.TransactionType.EXPENSE,
                        category: FinancialRecord_1.Category.ENTERTAINMENT,
                        date: new Date(2024, i, 28),
                        description: `Entertainment for ${months[i]} 2024`,
                        notes: 'Movies, dining out',
                        tags: ['entertainment', 'leisure']
                    });
                    await entertainmentRecord.save();
                    records.push(salaryRecord, rentRecord, groceriesRecord, utilitiesRecord, entertainmentRecord);
                }
                break;
            case '6':
                // Custom number
                incomeCount = parseInt(await question('Number of income records: ') || '5');
                expenseCount = parseInt(await question('Number of expense records: ') || '10');
                console.log(`\n📝 Creating ${incomeCount} income and ${expenseCount} expense records...`);
                const customIncome = await createIncomeRecords(userId, incomeCount);
                const customExpense = await createExpenseRecords(userId, expenseCount);
                records = [...customIncome, ...customExpense];
                break;
            default:
                console.log('Invalid choice! Creating default records...');
                records = await createIncomeRecords(userId, 5);
                const defaultExpense = await createExpenseRecords(userId, 10);
                records = [...records, ...defaultExpense];
        }
        // Calculate summary
        const totalIncome = records
            .filter(r => r.type === FinancialRecord_1.TransactionType.INCOME)
            .reduce((sum, r) => sum + r.amount, 0);
        const totalExpense = records
            .filter(r => r.type === FinancialRecord_1.TransactionType.EXPENSE)
            .reduce((sum, r) => sum + r.amount, 0);
        console.log('\n=================================');
        console.log('✅ Records Created Successfully!');
        console.log('=================================');
        console.log(`📊 Total records created: ${records.length}`);
        console.log(`💰 Total Income: $${totalIncome.toFixed(2)}`);
        console.log(`💸 Total Expenses: $${totalExpense.toFixed(2)}`);
        console.log(`📈 Net Balance: $${(totalIncome - totalExpense).toFixed(2)}`);
        console.log(`👤 User: ${user.firstName} ${user.lastName} (${user.email})`);
        console.log(`🎭 Role: ${user.role}`);
        console.log('=================================\n');
        // Show category breakdown
        const categoryBreakdown = {};
        records.forEach(record => {
            if (!categoryBreakdown[record.category]) {
                categoryBreakdown[record.category] = { count: 0, total: 0 };
            }
            categoryBreakdown[record.category].count++;
            categoryBreakdown[record.category].total += record.amount;
        });
        console.log('📊 Category Breakdown:');
        Object.entries(categoryBreakdown).forEach(([category, data]) => {
            console.log(`  - ${category}: ${data.count} records, $${data.total.toFixed(2)}`);
        });
        console.log('\n✨ You can now view these records in:');
        console.log('   GET /api/v1/financial');
        console.log('   GET /api/v1/dashboard/summary\n');
        rl.close();
        process.exit(0);
    }
    catch (error) {
        logger_1.default.error('Error creating records:', error);
        console.error('\n❌ Error:', error.message);
        rl.close();
        process.exit(1);
    }
};
// Run the script
createFinancialRecords();
//# sourceMappingURL=createFinancialRecords.js.map