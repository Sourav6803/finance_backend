import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
export declare const cacheMiddleware: (duration?: number) => (req: AuthRequest, res: Response, next: NextFunction) => Promise<void | Response<any, Record<string, any>>>;
//# sourceMappingURL=cache.d.ts.map