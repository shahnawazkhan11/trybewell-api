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

// 2. Get active medications for the user
export const getActiveMedications = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const medications = await prisma.medication.findMany({
            where: {
                userId: userId,
                isActive: true
            }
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