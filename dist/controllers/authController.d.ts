import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
export declare class AuthController {
    login(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    logout(req: AuthRequest, res: Response): Promise<void>;
    refreshToken(req: Request, res: Response): Promise<void>;
    changePassword(req: AuthRequest, res: Response): Promise<void>;
    forgotPassword(req: Request, res: Response): Promise<void>;
    resetPassword(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=authController.d.ts.map