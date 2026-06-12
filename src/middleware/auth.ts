import { Request, Response, NextFunction } from 'express';

// Tell TypeScript we are safely adding a custom 'user' property to Express
declare global {
    namespace Express {
        interface Request {
            user?: { id: string };
        }
    }
}

// A fake authentication layer for local development
export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
    // In production, this will verify an AWS Cognito JWT token.
    // For now, we hardcode the UUID of the user you just created in Prisma Studio!
    req.user = {
        id: "1060b514-fed5-4c14-bb08-5d310b6b1daf"
    };

    next(); // Move on to the controller
};