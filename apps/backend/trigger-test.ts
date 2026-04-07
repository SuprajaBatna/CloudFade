const { PrismaClient } = require('@prisma/client');
const { Queue } = require('bullmq');
const IORedis = require('ioredis');

const prisma = new PrismaClient();
const connection = new IORedis({
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null,
});

async function triggerTest() {
    console.log('--- CloudFade Governance Test ---');

    const user = await prisma.user.findFirst({
        where: { email: 'batna.supraja@gmail.com' }
    });

    if (!user) {
        console.error('Admin user not found. Please run seed script or ensure user exists.');
        process.exit(1);
    }

    let policy = await prisma.policy.findFirst({
        where: { name: 'Mini-Project Test Policy' }
    });

    if (!policy) {
        console.log('Creating test policy...');
        policy = await prisma.policy.create({
            data: {
                name: 'Mini-Project Test Policy',
                description: 'Auto-delete temporary logs',
                status: 'ACTIVE',
                provider: 'AWS',
                schedule: '*/1 * * * *',
                resourcePattern: 'cloudfade-test-bucket/logs/temp-01.log',
                createdBy: user.id
            }
        });
    }

    const expiryQueue = new Queue('expiry', { connection });

    console.log(`Adding job for policy ${policy.id} to queue...`);
    await expiryQueue.add('expire-policy', {
        policyId: policy.id,
        resourceId: 'cloudfade-test-bucket/logs/temp-01.log'
    });

    console.log('Job added! Wait 5 seconds for processing...');
    await new Promise(r => setTimeout(r, 10000));

    console.log('Checking Audit Logs...');
    const logs = await prisma.auditLog.findMany({
        where: { resourceId: policy.id },
        orderBy: { timestamp: 'desc' }
    });

    console.log('--- Results ---');
    if (logs.length === 0) {
        console.log('No logs found. Is the backend running? Check terminals.');
    }
    logs.forEach(log => {
        console.log(`[${log.timestamp.toISOString()}] ${log.action}: ${log.details}`);
        if (log.aiInsight) {
            console.log(`✨ AI Insight: ${log.aiInsight}`);
        }
    });

    await connection.quit();
    process.exit(0);
}

triggerTest();
