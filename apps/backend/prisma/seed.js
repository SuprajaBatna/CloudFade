const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database from JS...');
    
    try {
        // Clear existing data cleanly
        await prisma.auditLog.deleteMany();
        await prisma.approval.deleteMany();
        await prisma.policyVersion.deleteMany();
        await prisma.deletionTask.deleteMany();
        await prisma.expiryMetadata.deleteMany();
        await prisma.policy.deleteMany();
        await prisma.user.deleteMany();

        const hashedPassword = await bcrypt.hash('Password123!', 10);

        const admin = await prisma.user.create({
            data: {
                email: 'admin@cloudfade.com',
                firstName: 'System',
                lastName: 'Administrator',
                password: hashedPassword,
                role: 'ADMIN',
            }
        });

        const user = await prisma.user.create({
            data: {
                email: 'user@cloudfade.com',
                firstName: 'Standard',
                lastName: 'User',
                password: hashedPassword,
                role: 'USER',
            }
        });

        const provider = await prisma.user.create({
            data: {
                email: 'provider@cloudfade.com',
                firstName: 'AWS',
                lastName: 'Representative',
                password: hashedPassword,
                role: 'CLOUD_PROVIDER',
            }
        });

        const policy = await prisma.policy.create({
            data: {
                name: 'Standard S3 Rotation',
                description: 'Deletes S3 objects older than 30 days',
                provider: 'AWS',
                status: 'ACTIVE',
                rules: { 
                    days: 30, 
                    resourceType: 'S3_BUCKET',
                    maxFileSize: 10 * 1024 * 1024, // 10MB
                    allowedTypes: ['image/png', 'image/jpeg', 'application/pdf', 'text/plain']
                },
                createdBy: admin.id,
            }
        });

        await prisma.approval.create({
            data: {
                policyId: policy.id,
                requestedBy: admin.id,
                status: 'PENDING',
            }
        });

        await prisma.auditLog.create({
            data: {
                action: 'POLICY_CREATED',
                details: 'Created Standard S3 Rotation policy',
                performedBy: admin.id,
                resourceId: policy.id,
            }
        });

        console.log('Database seeded successfully!', { 
            admin: admin.email, 
            user: user.email, 
            provider: provider.email 
        });
    } catch (error) {
        console.error('Seed Error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
