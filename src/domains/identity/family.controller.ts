import { Request, Response } from 'express';
import { prisma } from '../../config/db';
import crypto from 'crypto';

export const createFamily = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Family name is required' });
      return;
    }

    // Generate a secure, random 6-character invite code (e.g., "A7B9F2")
    const inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    // Tell Prisma to save this exact data to the PostgreSQL Docker container
    const family = await prisma.family.create({
      data: {
        name,
        inviteCode,
      },
    });

    // Return the exact JSON structure we promised in the Swagger YAML
    res.status(201).json({
      id: family.id,
      name: family.name,
      invite_code: family.inviteCode,
    });

  } catch (error) {
    console.error('[Create Family Error]:', error);
    res.status(500).json({ error: 'Failed to create family group' });
  }
};

export const joinFamily = async (req: Request, res: Response): Promise<void> => {
  try {
    const { invite_code } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // 1. Find the family by the provided invite code
    const family = await prisma.family.findUnique({
      where: { inviteCode: invite_code }
    });

    if (!family) {
      res.status(404).json({ error: 'Invalid invite code' });
      return;
    }

    // 2. Create the relationship (The junction table)
    await prisma.familyMember.create({
      data: {
        familyId: family.id,
        userId: userId,
        role: 'member'
      }
    });

    res.status(200).json({ message: 'Successfully joined the family!' });

  } catch (error) {
    console.error('[Join Family Error]:', error);
    res.status(500).json({ error: 'Failed to join family or user already exists in family' });
  }
};


export const getFamilyMembers = async (req: Request, res: Response): Promise<void> => {
  try {
    // Grab the family ID directly from the URL path
    const { familyId } = req.params;

    // Fetch the members AND include their user profile data
    const members = await prisma.familyMember.findMany({
      where: { familyId: familyId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            email: true,
            avatarUrl: true,
            timezone: true,
            createdAt: true,
          }
        }
      }
    });

    // Format the data to perfectly match our Swagger contract
    const formattedMembers = members.map(m => ({
      family_id: m.familyId,
      user_id: m.userId,
      role: m.role,
      joined_at: m.joinedAt,
      user: {
        id: m.user.id,
        email: m.user.email,
        first_name: m.user.firstName,
        avatar_url: m.user.avatarUrl,
        timezone: m.user.timezone,
        created_at: m.user.createdAt,
      }
    }));

    res.status(200).json(formattedMembers);

  } catch (error) {
    console.error('[Get Family Members Error]:', error);
    res.status(500).json({ error: 'Failed to fetch family members' });
  }
};