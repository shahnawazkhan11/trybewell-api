import { Request, Response, NextFunction } from 'express';
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { prisma } from '../config/db';

// Initialize the cryptographic verifier using your secure environment variables
const verifier = CognitoJwtVerifier.create({
    userPoolId: process.env.COGNITO_USER_POOL_ID!,
    tokenUse: "id", // <-- Changed this so it can read user profiles!
    clientId: process.env.COGNITO_CLIENT_ID!,
});

export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // 1. Extract the token from the standard Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ error: 'Unauthorized - Missing or invalid token format' });
            return;
        }

        const token = authHeader.split(' ')[1];

        // 2. Cryptographically verify the token validity with AWS Cognito
        const payload = await verifier.verify(token);

        // 3. Find the matching user record in your PostgreSQL database using the unique Cognito ID (sub)
        let user = await prisma.user.findUnique({
            where: { cognitoSub: payload.sub }
        });

        // 4. Just-In-Time (JIT) Provisioning: If the user exists in Cognito but not in our DB yet, create them!
        if (!user) {
            user = await prisma.user.create({
                data: {
                    cognitoSub: payload.sub,
                    email: payload.email as string || `${payload.sub}@temporary.com`,
                    firstName: payload.given_name as string || "Unknown", // Real data from AWS!
                    lastName: payload.family_name as string || "User",    // Real data from AWS!
                }
            });
        }

        // 5. Attach the authenticated user's database ID to the request object
        req.user = { id: user.id };
        next();

    } catch (error) {
        console.error('[AWS Auth Verification Failed]:', error);
        res.status(401).json({ error: 'Unauthorized - Token verification failed' });
    }
};