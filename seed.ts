import { prisma } from './src/config/db';

async function generateDummyUser() {
    try {
        console.log('⏳ Attempting to create user...');

        const user = await prisma.user.create({
            data: {
                firstName: 'Mohammad',
                email: 'mohammad.admin@example.com',
                cognitoSub: 'local-admin-secure-001',
            },
        });

        console.log('✅ SUCCESS! User created.');
        console.log('👇 COPY THIS EXACT UUID: 👇');
        console.log(user.id);
        console.log('---------------------------');

    } catch (error) {
        console.error('❌ DATABASE ERROR:', error);
    } finally {
        await prisma.$disconnect();
    }
}

generateDummyUser();