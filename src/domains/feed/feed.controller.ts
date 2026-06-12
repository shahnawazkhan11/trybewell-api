import { Request, Response } from 'express';
import { prisma } from '../../config/db';

// 1. Create a new text or photo update
export const createPost = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        const { family_id, content } = req.body;

        if (!userId) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const post = await prisma.post.create({
            data: {
                userId: userId,
                familyId: family_id,
                content: content,
                postType: 'text_update',
            }
        });

        res.status(201).json({
            message: 'Post created successfully',
            id: post.id
        });

    } catch (error) {
        console.error('[Create Post Error]:', error);
        res.status(500).json({ error: 'Failed to create post' });
    }
};

// 2. Fetch the scrolling timeline for the family
export const getFamilyFeed = async (req: Request, res: Response): Promise<void> => {
    try {
        const { familyId } = req.params;

        // Fetch posts, order by newest first, and include the author's details and any reactions!
        const posts = await prisma.post.findMany({
            where: { familyId: familyId },
            orderBy: { createdAt: 'desc' }, // Newest posts at the top
            take: 20, // Pagination: Only grab the latest 20 posts
            include: {
                user: {
                    select: {
                        firstName: true,
                        avatarUrl: true,
                    }
                },
                reactions: true
            }
        });

        // Map Prisma's camelCase to your Swagger's snake_case contract
        const formattedFeed = posts.map(p => ({
            id: p.id,
            user_id: p.userId,
            family_id: p.familyId,
            content: p.content,
            post_type: p.postType,
            created_at: p.createdAt,
            user: {
                first_name: p.user.firstName,
                avatar_url: p.user.avatarUrl
            },
            reactions: p.reactions
        }));

        res.status(200).json(formattedFeed);

    } catch (error) {
        console.error('[Get Feed Error]:', error);
        res.status(500).json({ error: 'Failed to fetch family feed' });
    }
};