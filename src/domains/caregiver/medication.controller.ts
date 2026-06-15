import { Request, Response } from 'express';
import { prisma } from '../../config/db';

// 1. Add a new medication schedule
export const addMedication = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        const { name, dosage, frequency_notes, reminder_times, is_active } = req.body;

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const medication = await prisma.medication.create({
            data: {
                userId: userId,
                name: name,
                dosage: dosage,
                frequencyNotes: frequency_notes,
                reminderTimes: reminder_times || [], // Array of times like ["08:00", "20:00"]
                isActive: is_active !== undefined ? is_active : true,
            }
        });

        res.status(201).json(medication);

    } catch (error) {
        console.error('[Add Medication Error]:', error);
        res.status(500).json({ error: 'Failed to add medication' });
    }
};

// 2. Get active medications for ALL members of the user's family
export const getActiveMedications = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
 // Find which family this user belongs to
        const membership = await prisma.familyMember.findFirst({
            where: { userId },
            select: { familyId: true },
        });
        if (!membership) {
            // User has no family yet — return only their own medications
            const medications = await prisma.medication.findMany({
                where: { userId, isActive: true },
                include: { user: { select: { id: true, firstName: true, lastName: true } } },
            });
            res.status(200).json(medications);
            return;
        }
        // Get all member userIds in that family
        const familyMembers = await prisma.familyMember.findMany({
            where: { familyId: membership.familyId },
            select: { userId: true },
        });
        const memberIds = familyMembers.map((m) => m.userId);

        
        
        
        
        const medications = await prisma.medication.findMany({
            where: {

                 userId: { in: memberIds },
                isActive: true,
            },
            include: {
                user: { select: { id: true, firstName: true, lastName: true } },
            },
            orderBy: { createdAt: 'asc' },
                
            
        });

        res.status(200).json(medications);     

    } catch (error) {
        console.error('[Get Medications Error]:', error);
        res.status(500).json({ error: 'Failed to fetch medications' });
    }
};

// 3. Log a specific dose (Taken, Skipped, or Late)
export const logMedication = async (req: Request, res: Response): Promise<void> => {
    try {
        const { medicationId } = req.params;
        const { status } = req.body;

        // Validate the status matches our strict requirements
        if (!['taken', 'skipped', 'late'].includes(status)) {
            res.status(400).json({ error: 'Status must be taken, skipped, or late' });
            return;
        }

        const log = await prisma.medicationLog.create({
            data: {
                medicationId: medicationId,
                status: status,
            }
        });

        res.status(201).json({
            message: `Medication marked as ${status}`,
            id: log.id
        });

    } catch (error) {
        console.error('[Log Medication Error]:', error);
        res.status(500).json({ error: 'Failed to log medication dose' });
    }
};