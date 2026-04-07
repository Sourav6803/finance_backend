import mongoose, { Schema, Document } from 'mongoose';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

export enum Category {
  // Income categories
  SALARY = 'salary',
  FREELANCE = 'freelance',
  INVESTMENT = 'investment',
  BUSINESS = 'business',
  OTHER_INCOME = 'other_income',
  
  // Expense categories
  HOUSING = 'housing',
  TRANSPORTATION = 'transportation',
  FOOD = 'food',
  HEALTHCARE = 'healthcare',
  ENTERTAINMENT = 'entertainment',
  SHOPPING = 'shopping',
  UTILITIES = 'utilities',
  EDUCATION = 'education',
  OTHER_EXPENSE = 'other_expense',
  RENT = 'rent',
  GROCERIES = 'groceries',
  RESTAURANTS = 'restaurants',
  INSURANCE = 'insurance',
  TAXES = 'taxes',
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
  createdBy?: mongoose.Types.ObjectId; // Track who created the record (admin)
}

const FinancialRecordSchema = new Schema<IFinancialRecord>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },
  type: {
    type: String,
    enum: Object.values(TransactionType),
    required: true
  },
  category: {
    type: String,
    enum: Object.values(Category),
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  tags: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
FinancialRecordSchema.index({ userId: 1, date: -1 });
FinancialRecordSchema.index({ userId: 1, type: 1, date: -1 });
FinancialRecordSchema.index({ userId: 1, category: 1, date: -1 });

export const FinancialRecord = mongoose.model<IFinancialRecord>('FinancialRecord', FinancialRecordSchema);