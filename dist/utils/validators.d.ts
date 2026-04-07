import { Request, Response, NextFunction } from 'express';
export declare const validateEmail: (email: string) => boolean;
export declare const validateAmount: (amount: number) => boolean;
export declare const validateDate: (date: string) => boolean;
export declare const validate: (validations: any[]) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const userValidation: {
    create: import("express-validator").ValidationChain[];
    update: import("express-validator").ValidationChain[];
};
export declare const financialValidation: {
    create: import("express-validator").ValidationChain[];
    update: import("express-validator").ValidationChain[];
};
export declare const authValidation: {
    login: import("express-validator").ValidationChain[];
    register: import("express-validator").ValidationChain[];
    changePassword: import("express-validator").ValidationChain[];
    forgotPassword: import("express-validator").ValidationChain[];
    resetPassword: import("express-validator").ValidationChain[];
};
export declare const dashboardValidation: {
    getSummary: import("express-validator").ValidationChain[];
    getTrends: import("express-validator").ValidationChain[];
    exportData: import("express-validator").ValidationChain[];
};
export declare const commonValidations: {
    mongoId: (field?: string) => import("express-validator").ValidationChain;
    pagination: () => import("express-validator").ValidationChain[];
    dateRange: () => import("express-validator").ValidationChain[];
};
//# sourceMappingURL=validators.d.ts.map