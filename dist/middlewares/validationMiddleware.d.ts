import { Request, Response, NextFunction } from 'express';
import { ValidationChain } from 'express-validator';
export declare const handleValidationErrors: (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export declare const userValidations: {
    createUser: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    updateUser: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    getUsers: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    userId: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
};
export declare const financialValidations: {
    createRecord: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    updateRecord: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    getRecords: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    recordId: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
};
export declare const authValidations: {
    login: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    refreshToken: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    changePassword: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    forgotPassword: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    resetPassword: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
};
export declare const dashboardValidations: {
    getSummary: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    getTrends: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
    exportData: (((req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined) | ValidationChain)[];
};
//# sourceMappingURL=validationMiddleware.d.ts.map