import mongoose from 'mongoose';
export declare class DashboardService {
    getDashboardSummary(userId: string, period?: string): Promise<any>;
    getTrends(userId: string, months?: number): Promise<any>;
    getCategoryBreakdown(userId: string, period?: string): Promise<any>;
    getRecentActivity(userId: string, limit?: number): Promise<any>;
    getInsights(userId: string): Promise<any>;
    exportData(userId: string, format?: string, startDate?: string, endDate?: string): Promise<string | (mongoose.Document<unknown, {}, import("../models/FinancialRecord").IFinancialRecord, {}, {}> & import("../models/FinancialRecord").IFinancialRecord & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    private calculateTotals;
    private getCategoryBreakdownObject;
    private calculateCategoryBreakdown;
    private getRecentTransactions;
    private formatTrends;
    private generateInsights;
    private generateAdvancedInsights;
    private getMostFrequentCategory;
    private getTopSpendingCategories;
    private calculateMonthlySpending;
    private calculateMonthlyAverage;
    private getDateRange;
    private convertToCSV;
}
//# sourceMappingURL=dashboardService.d.ts.map