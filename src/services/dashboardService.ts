import { FinancialRecord, TransactionType } from '../models/FinancialRecord';
import { cacheGet, cacheSet } from '../config/redis';
import logger from '../config/logger';
import mongoose from 'mongoose';

export class DashboardService {
  async getDashboardSummary(userId: string, period: string = 'month') {
    const cacheKey = `dashboard:${userId}:${period}`;
    
    // Try to get from cache
    const cachedData = await cacheGet(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    const dateRange = this.getDateRange(period);
    const query = {
      userId: new mongoose.Types.ObjectId(userId),
      date: { $gte: dateRange.startDate, $lte: dateRange.endDate }
    };
    
    const records = await FinancialRecord.find(query);
    
    const summary = {
      period,
      dateRange: {
        start: dateRange.startDate,
        end: dateRange.endDate
      },
      totals: this.calculateTotals(records),
      categoryBreakdown: this.getCategoryBreakdownObject(records),
      recentTransactions: await this.getRecentTransactions(userId, 10),
      trends: await this.getTrends(userId, 6),
      insights: this.generateInsights(records)
    };
    
    // Cache for 5 minutes
    await cacheSet(cacheKey, summary, 300);
    
    return summary;
  }
  
  // Public method for trends
  async getTrends(userId: string, months: number = 6) {
    const cacheKey = `trends:${userId}:${months}`;
    
    const cachedData = await cacheGet(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - (months - 1));
    
    const monthlyData = await FinancialRecord.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          date: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);
    
    const trends = this.formatTrends(monthlyData);
    await cacheSet(cacheKey, trends, 600);
    
    return trends;
  }
  
  // Public method for category breakdown
  async getCategoryBreakdown(userId: string, period: string = 'month') {
    const cacheKey = `category-breakdown:${userId}:${period}`;
    
    const cachedData = await cacheGet(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    const dateRange = this.getDateRange(period);
    const records = await FinancialRecord.find({
      userId: new mongoose.Types.ObjectId(userId),
      date: { $gte: dateRange.startDate, $lte: dateRange.endDate }
    });
    
    const breakdown = this.calculateCategoryBreakdown(records);
    await cacheSet(cacheKey, breakdown, 300);
    
    return breakdown;
  }
  
  // Public method for recent activity
  async getRecentActivity(userId: string, limit: number = 10) {
    const cacheKey = `recent-activity:${userId}:${limit}`;
    
    const cachedData = await cacheGet(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    const activities = await FinancialRecord.find({ 
      userId: new mongoose.Types.ObjectId(userId) 
    })
      .sort({ createdAt: -1 })
      .limit(limit);
    
    await cacheSet(cacheKey, activities, 60);
    
    return activities;
  }
  
  // Public method for insights
  async getInsights(userId: string) {
    const cacheKey = `insights:${userId}`;
    
    const cachedData = await cacheGet(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    // Get last 6 months of records
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const records = await FinancialRecord.find({
      userId: new mongoose.Types.ObjectId(userId),
      date: { $gte: sixMonthsAgo }
    });
    
    const insights = this.generateAdvancedInsights(records);
    await cacheSet(cacheKey, insights, 600);
    
    return insights;
  }
  
  // Public method for export
  async exportData(userId: string, format: string = 'csv', startDate?: string, endDate?: string) {
    const query: any = { 
      userId: new mongoose.Types.ObjectId(userId)
    };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    const records = await FinancialRecord.find(query).sort({ date: -1 });
    
    if (format === 'csv') {
      return this.convertToCSV(records);
    } else if (format === 'json') {
      return records;
    } else {
      return records;
    }
  }
  
  // Private helper methods
  private calculateTotals(records: any[]) {
    const income = records
      .filter(r => r.type === TransactionType.INCOME)
      .reduce((sum, r) => sum + r.amount, 0);
    
    const expenses = records
      .filter(r => r.type === TransactionType.EXPENSE)
      .reduce((sum, r) => sum + r.amount, 0);
    
    return {
      income,
      expenses,
      netBalance: income - expenses,
      totalTransactions: records.length,
      averageTransactionValue: records.length > 0 
        ? records.reduce((sum, r) => sum + r.amount, 0) / records.length 
        : 0,
      savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0
    };
  }
  
  private getCategoryBreakdownObject(records: any[]) {
    const breakdown: any = {};
    
    records.forEach(record => {
      if (!breakdown[record.category]) {
        breakdown[record.category] = {
          total: 0,
          count: 0,
          type: record.type,
          percentage: 0
        };
      }
      breakdown[record.category].total += record.amount;
      breakdown[record.category].count += 1;
    });
    
    // Calculate percentages
    const totalExpenses = records
      .filter(r => r.type === TransactionType.EXPENSE)
      .reduce((sum, r) => sum + r.amount, 0);
    
    Object.keys(breakdown).forEach(category => {
      if (breakdown[category].type === TransactionType.EXPENSE && totalExpenses > 0) {
        breakdown[category].percentage = (breakdown[category].total / totalExpenses) * 100;
      }
    });
    
    return breakdown;
  }
  
  private calculateCategoryBreakdown(records: any[]) {
    const breakdown: any = {
      income: {},
      expense: {}
    };
    
    records.forEach(record => {
      const type = record.type === TransactionType.INCOME ? 'income' : 'expense';
      if (!breakdown[type][record.category]) {
        breakdown[type][record.category] = {
          total: 0,
          count: 0,
          average: 0
        };
      }
      breakdown[type][record.category].total += record.amount;
      breakdown[type][record.category].count += 1;
      breakdown[type][record.category].average = 
        breakdown[type][record.category].total / breakdown[type][record.category].count;
    });
    
    return breakdown;
  }
  
  private async getRecentTransactions(userId: string, limit: number) {
    return FinancialRecord.find({ 
      userId: new mongoose.Types.ObjectId(userId) 
    })
      .sort({ date: -1 })
      .limit(limit)
      .select('amount type category date description');
  }
  
  private formatTrends(data: any[]) {
    const trendsMap: any = {};
    
    data.forEach(item => {
      const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      if (!trendsMap[key]) {
        trendsMap[key] = { 
          month: key, 
          income: 0, 
          expenses: 0,
          savings: 0
        };
      }
      if (item._id.type === TransactionType.INCOME) {
        trendsMap[key].income = item.total;
      } else {
        trendsMap[key].expenses = item.total;
      }
      trendsMap[key].savings = trendsMap[key].income - trendsMap[key].expenses;
    });
    
    return Object.values(trendsMap);
  }
  
  private generateInsights(records: any[]) {
    const insights: any[] = [];
    
    // Highest expense insight
    const highestExpense = records
      .filter(r => r.type === TransactionType.EXPENSE)
      .sort((a, b) => b.amount - a.amount)[0];
    
    if (highestExpense) {
      insights.push({
        type: 'warning',
        title: 'Highest Expense',
        message: `Your highest expense is in ${highestExpense.category}: $${highestExpense.amount.toFixed(2)}`,
        category: highestExpense.category,
        amount: highestExpense.amount
      });
    }
    
    // Most frequent category insight
    const frequentCategory = this.getMostFrequentCategory(records);
    if (frequentCategory) {
      insights.push({
        type: 'info',
        title: 'Most Frequent Activity',
        message: `Your most frequent transactions are in ${frequentCategory.category} (${frequentCategory.count} times)`,
        category: frequentCategory.category,
        count: frequentCategory.count
      });
    }
    
    // Spending trend insight
    const monthlySpending = this.calculateMonthlySpending(records);
    if (monthlySpending.increasing) {
      insights.push({
        type: 'warning',
        title: 'Spending Trend',
        message: 'Your spending has been increasing over the last 3 months. Consider reviewing your budget.',
        trend: 'increasing'
      });
    }
    
    // Savings insight
    const totals = this.calculateTotals(records);
    if (totals.savingsRate > 20) {
      insights.push({
        type: 'success',
        title: 'Great Savings Rate!',
        message: `You're saving ${totals.savingsRate.toFixed(1)}% of your income. Keep it up!`,
        savingsRate: totals.savingsRate
      });
    } else if (totals.savingsRate < 10 && totals.savingsRate > 0) {
      insights.push({
        type: 'warning',
        title: 'Low Savings Rate',
        message: 'Consider reducing expenses to increase your savings rate.',
        savingsRate: totals.savingsRate
      });
    }
    
    return insights;
  }
  
  private generateAdvancedInsights(records: any[]) {
    const insights: any[] = this.generateInsights(records);
    
    // Add more advanced insights
    const topCategories = this.getTopSpendingCategories(records, 3);
    if (topCategories.length > 0) {
      insights.push({
        type: 'info',
        title: 'Top Spending Categories',
        message: `Your top spending categories are: ${topCategories.map(c => c.category).join(', ')}`,
        categories: topCategories,
        category: topCategories[0]?.category // Add for compatibility
      });
    }
    
    // Monthly average insight
    const monthlyAverage = this.calculateMonthlyAverage(records);
    if (monthlyAverage > 0) {
      insights.push({
        type: 'info',
        title: 'Monthly Average',
        message: `Your average monthly spending is $${monthlyAverage.toFixed(2)}`,
        average: monthlyAverage,
        amount: monthlyAverage // Add for compatibility
      });
    }
    
    // Budget recommendation insight
    if (records.length > 0) {
      const topCategory = topCategories[0];
      if (topCategory && topCategory.amount > 1000) {
        insights.push({
          type: 'recommendation',
          title: 'Budget Recommendation',
          message: `Consider setting a budget limit for ${topCategory.category} to optimize your spending.`,
          category: topCategory.category,
          recommendedLimit: (topCategory.amount * 0.8).toFixed(2)
        });
      }
    }
    
    return insights;
  }
  
  private getMostFrequentCategory(records: any[]) {
    const categoryCount: Record<string, number> = {};
    records.forEach(record => {
      categoryCount[record.category] = (categoryCount[record.category] || 0) + 1;
    });
    
    let maxCount = 0;
    let mostFrequent = null;
    
    for (const [category, count] of Object.entries(categoryCount)) {
      if (count > maxCount) {
        maxCount = count;
        mostFrequent = { category, count: count as number };
      }
    }
    
    return mostFrequent;
  }
  
  private getTopSpendingCategories(records: any[], limit: number) {
    const categorySpending: Record<string, number> = {};
    
    records
      .filter(r => r.type === TransactionType.EXPENSE)
      .forEach(record => {
        categorySpending[record.category] = (categorySpending[record.category] || 0) + record.amount;
      });
    
    return Object.entries(categorySpending)
      .map(([category, amount]) => ({ category, amount: amount as number }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, limit);
  }
  
  private calculateMonthlySpending(records: any[]) {
    const now = new Date();
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(now.getMonth() - 3);
    
    const recentRecords = records.filter(r => 
      r.type === TransactionType.EXPENSE && 
      new Date(r.date) >= threeMonthsAgo
    );
    
    if (recentRecords.length < 2) return { increasing: false };
    
    const monthlyGroups: Record<string, number> = {};
    recentRecords.forEach(record => {
      const monthKey = `${new Date(record.date).getFullYear()}-${new Date(record.date).getMonth()}`;
      monthlyGroups[monthKey] = (monthlyGroups[monthKey] || 0) + record.amount;
    });
    
    const monthlyValues = Object.values(monthlyGroups);
    let increasing = true;
    for (let i = 1; i < monthlyValues.length; i++) {
      if (monthlyValues[i] <= monthlyValues[i - 1]) {
        increasing = false;
        break;
      }
    }
    
    return { increasing };
  }
  
  private calculateMonthlyAverage(records: any[]) {
    const expenses = records.filter(r => r.type === TransactionType.EXPENSE);
    if (expenses.length === 0) return 0;
    
    const total = expenses.reduce((sum, r) => sum + r.amount, 0);
    const uniqueMonths = new Set(
      expenses.map(r => `${new Date(r.date).getFullYear()}-${new Date(r.date).getMonth()}`)
    );
    
    return uniqueMonths.size > 0 ? total / uniqueMonths.size : 0;
  }
  
  private getDateRange(period: string) {
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }
    
    return { startDate, endDate: now };
  }
  
  private convertToCSV(records: any[]): string {
    if (records.length === 0) return '';
    
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Description', 'Notes', 'Tags'];
    const rows = records.map(record => [
      record.date.toISOString().split('T')[0],
      record.type,
      record.category,
      record.amount.toString(),
      `"${record.description.replace(/"/g, '""')}"`,
      record.notes ? `"${record.notes.replace(/"/g, '""')}"` : '',
      record.tags ? record.tags.join(';') : ''
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    return csvContent;
  }
}