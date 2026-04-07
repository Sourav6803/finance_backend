import mongoose, { Document } from 'mongoose';
export declare enum TransactionType {
    INCOME = "income",
    EXPENSE = "expense"
}
export declare enum Category {
    SALARY = "salary",
    FREELANCE = "freelance",
    INVESTMENT = "investment",
    BUSINESS = "business",
    OTHER_INCOME = "other_income",
    HOUSING = "housing",
    TRANSPORTATION = "transportation",
    FOOD = "food",
    HEALTHCARE = "healthcare",
    ENTERTAINMENT = "entertainment",
    SHOPPING = "shopping",
    UTILITIES = "utilities",
    EDUCATION = "education",
    OTHER_EXPENSE = "other_expense",
    RENT = "rent",
    GROCERIES = "groceries",
    RESTAURANTS = "restaurants",
    INSURANCE = "insurance",
    TAXES = "taxes"
}
export interface IFinancialRecord extends Document {
    userId: mongoose.Types.ObjectId;
    amount: number;
    type: TransactionType;
    category: Category;
    date: Date;
    description: string;
    notes?: string;
    tags?: string[];
    createdAt: Date;
    updatedAt: Date;
    createdBy?: mongoose.Types.ObjectId;
}
export declare const FinancialRecord: mongoose.Model<IFinancialRecord, {}, {}, {}, mongoose.Document<unknown, {}, IFinancialRecord, {}, {}> & IFinancialRecord & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=FinancialRecord.d.ts.map