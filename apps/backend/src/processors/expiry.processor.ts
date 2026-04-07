import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PolicyService } from '../services/policy.service';
import { AuditService } from '../services/audit.service';
import { PolicyStatus } from '@repo/shared-types';
import { MockS3Service } from '../services/mock-s3.service';
import { MockAIService } from '../services/mock-ai.service';
import { PrismaService } from '../services/prisma.service';
import { DeletionGateway } from '../gateways/deletion.gateway';

@Processor('expiry')
export class ExpiryProcessor extends WorkerHost {
    constructor(
        private readonly policyService: PolicyService,
        private readonly auditService: AuditService,
        private readonly s3Service: MockS3Service,
        private readonly aiService: MockAIService,
        private readonly prisma: PrismaService,
        private readonly deletionGateway: DeletionGateway,
    ) {
        super();
    }

    async process(job: Job<{ policyId: string, resourceId?: string }>) {
        const { policyId, resourceId } = job.data;
        console.log(`Processing expiry for policy ${policyId}`);

        // Emit Start
        this.deletionGateway.emitDeletionProgress({
            policyId,
            resourceId: resourceId || 'Analyzing...',
            progress: 10,
            status: 'ANALYZING',
        });

        const policy = await this.policyService.findOne(policyId);
        if (!policy) return { error: 'Policy not found' };

        // 1. Generate AI Insight
        const aiInsight = await this.aiService.generateExplanation(
            resourceId || 'Unknown Resource',
            policy.name
        );

        // Emit Progress
        this.deletionGateway.emitDeletionProgress({
            policyId,
            resourceId: resourceId || 'Cloud Resource',
            progress: 40,
            status: 'DELETING',
            aiInsight,
        });

        // 2. Perform Mock S3 Deletion
        if (resourceId) {
            const [bucket, ...keyParts] = resourceId.split('/');
            const key = keyParts.join('/');

            if (key) {
                await this.s3Service.deleteObject(bucket, key);
            } else {
                const objects = await this.s3Service.listObjects(bucket);
                await this.s3Service.deleteMultipleObjects(bucket, objects.map(o => o.key));
            }
        }

        // Emit Success
        this.deletionGateway.emitDeletionProgress({
            policyId,
            resourceId: resourceId || 'Cloud Resource',
            progress: 100,
            status: 'COMPLETED',
            aiInsight,
        });

        // 3. Update policy status
        await this.policyService.update(policyId, { status: PolicyStatus.ARCHIVED } as any);

        // 4. Log audit with AI Insight
        await this.auditService.create({
            action: 'POLICY_EXPIRED_DATA_DELETED',
            details: `Automated deletion completed for ${resourceId}. ${aiInsight}`,
            performedBy: 'SYSTEM',
            resourceId: policyId,
            aiInsight: aiInsight
        } as any);

        return { status: 'expired', aiInsight };
    }
}
