import { Request, Response } from 'express';
import { prisma } from '../../config/db'; // <-- Check this path! It might be '../config/db'

// 1. Check if the user is already in a family (Upgraded getFamilyMembers)
export const getFamilyMembers = async (req: Request, res: Response): Promise<void> => {
  try {
    const familyMember = await prisma.familyMember.findFirst({
      where: { userId: req.user!.id },
      include: {
        family: {
          include: {
            members: {
              include: { user: true } // This returns the whole family roster!
            }
          }
        }
      }
    });

    if (!familyMember) {
      res.status(404).json({ error: 'User does not belong to a family yet' });
      return;
    }

    res.status(200).json(familyMember.family);
  } catch (error) {
    console.error('[Get Family Error]:', error);
    res.status(500).json({ error: 'Failed to fetch family status' });
  }
};

// 2. Create a New Family
export const createFamily = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name } = req.body;
    const userId = req.user!.id;

    // Generate a random 6-character alphanumeric invite code (e.g., "A7X9WQ")
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const family = await prisma.family.create({
      data: {
        name,
        inviteCode,
        members: {
          create: {
            userId: userId,
            role: 'admin', // The creator becomes the Admin
          }
        }
      }
    });

    res.status(201).json(family);
  } catch (error) {
    console.error('[Create Family Error]:', error);
    res.status(500).json({ error: 'Failed to create family' });
  }
};

// 3. Join an Existing Family
export const joinFamily = async (req: Request, res: Response): Promise<void> => {
  try {
    const { inviteCode } = req.body;
    const userId = req.user!.id;

    // Find the family by the code
    const family = await prisma.family.findUnique({
      where: { inviteCode }
    });

    if (!family) {
      res.status(404).json({ error: 'Invalid invite code. Please check and try again.' });
      return;
    }

    // Connect the user to the family
    await prisma.familyMember.create({
      data: {
        familyId: family.id,
        userId: userId,
        role: 'member'
      }
    });

    res.status(200).json(family);
  } catch (error) {
    console.error('[Join Family Error]:', error);
    // Usually fails here if the user is already in the family (Prisma Unique Constraint)
    res.status(400).json({ error: 'Failed to join family. You might already be a member.' });
  }
};