import { Request, Response } from 'express';
import { prisma } from '../../config/db';

export const submitCheckin = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        const { checkin_date, mood_score, sleep_hours, water_ml, step_count, journal_note } = req.body;

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        // Convert the string date (e.g., "2026-06-13") into a proper JavaScript Date object
        const dateObj = new Date(checkin_date);

        // 1. Check if the user already logged data for this exact date
        const existingCheckin = await prisma.dailyCheckin.findUnique({
            where: {
                // This targets the @@unique([userId, checkinDate]) constraint we wrote in the schema
                userId_checkinDate: {
                    userId: userId,
                    checkinDate: dateObj,
                }
            }
        });

        if (existingCheckin) {
            res.status(409).json({ error: 'A check-in for this date already exists.' });
            return;
        }

        // 2. Save the new wellness data
        const checkin = await prisma.dailyCheckin.create({
            data: {
                userId: userId,
                checkinDate: dateObj,
                moodScore: mood_score,
                sleepHours: sleep_hours,
                waterMl: water_ml,
                stepCount: step_count,
                journalNote: journal_note,
            }
        });

        res.status(201).json({
            message: 'Daily check-in saved successfully!',
            id: checkin.id
        });

    } catch (error) {
        console.error('[Submit Checkin Error]:', error);
        res.status(500).json({ error: 'Failed to submit daily check-in' });
    }
};