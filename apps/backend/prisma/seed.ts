import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { UserRole, CloudProvider, PolicyStatus, ApprovalStatus } from '@repo/shared-types';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');
    
    // Clear existing data cleanly
    const deleteTable = async (promise: Promise<any>, tableName: string) => {
        try {
            await promise;
        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            console.warn(`Skipping ${tableName} cleanup (table may not exist):`, msg);
        }
    };

    await deleteTable(prisma.auditLog.deleteMany(), 'AuditLog');
    await deleteTable(prisma.approval.deleteMany(), 'Approval');
    await deleteTable(prisma.policyVersion.deleteMany(), 'PolicyVersion');
    await deleteTable(prisma.deletionTask.deleteMany(), 'DeletionTask');
    await deleteTable(prisma.expiryMetadata.deleteMany(), 'ExpiryMetadata');
    await deleteTable(prisma.deletionRequest.deleteMany(), 'DeletionRequest');
    await deleteTable(prisma.notification.deleteMany(), 'Notification');
    await deleteTable(prisma.policy.deleteMany(), 'Policy');
    await deleteTable(prisma.user.deleteMany(), 'User');

    const seedPassword = process.env.SEED_PASSWORD || 'password123';
    const hashedPassword = await bcrypt.hash(seedPassword, 10);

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
    }).catch(e => prisma.user.create({
        data: {
            email: 'user@cloudfade.com',
            firstName: 'Standard',
            lastName: 'User',
            password: hashedPassword,
            role: 'USER',
        }
    })); // Handle binding issue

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
            rules: { days: 30, resourceType: 'S3_BUCKET' },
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

    console.log('Database seeded successfully!', { admin: admin.email, user: user.email, provider: provider.email });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
