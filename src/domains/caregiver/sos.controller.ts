import { Request, Response } from 'express';
import { prisma } from '../../config/db';

// 1. Trigger an Emergency Alert
export const triggerSos = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        const { family_id } = req.body;

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        // Create the active alert
        const alert = await prisma.sosAlert.create({
            data: {
                userId: userId,
                familyId: family_id,
                status: 'active',
            }
        });

        res.status(201).json({
            message: 'SOS Alert Dispatched!',
            id: alert.id,
            status: alert.status,
            triggered_at: alert.triggeredAt
        });

    } catch (error) {
        console.error('[Trigger SOS Error]:', error);
        res.status(500).json({ error: 'Failed to trigger SOS alert' });
    }
};

// 2. Resolve an Emergency Alert
export const resolveSos = async (req: Request, res: Response): Promise<void> => {
    try {
        const resolverId = req.user?.id; // The person clicking "Resolved"
        const { sosId } = req.params;
        const { status } = req.body; // Expecting "resolved" or "false_alarm"

        if (!resolverId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        // Validate they sent a correct status
        if (status !== 'resolved' && status !== 'false_alarm') {
            res.status(400).json({ error: 'Status must be resolved or false_alarm' });
            return;
        }

        // Update the existing alert
        const resolvedAlert = await prisma.sosAlert.update({
            where: { id: sosId },
            data: {
                status: status,
                resolvedAt: new Date(), // Stamps the exact moment it was handled
                resolvedById: resolverId,
            }
        });

        res.status(200).json({
            message: 'SOS Alert updated',
            id: resolvedAlert.id,
            status: resolvedAlert.status
        });

    } catch (error) {
        console.error('[Resolve SOS Error]:', error);
        res.status(500).json({ error: 'Failed to resolve SOS alert' });
    }
};