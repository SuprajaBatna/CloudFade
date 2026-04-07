import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PolicyService } from '../services/policy.service';
import { AuditService } from '../services/audit.service';
import { MockS3Service } from '../services/mock-s3.service';
import { MockAIService } from '../services/mock-ai.service';
import { PrismaService } from '../services/prisma.service';
import { DeletionGateway } from '../gateways/deletion.gateway';
export declare class ExpiryProcessor extends WorkerHost {
    private readonly policyService;
    private readonly auditService;
    private readonly s3Service;
    private readonly aiService;
    private readonly prisma;
    private readonly deletionGateway;
    constructor(policyService: PolicyService, auditService: AuditService, s3Service: MockS3Service, aiService: MockAIService, prisma: PrismaService, deletionGateway: DeletionGateway);
    process(job: Job<{
        policyId: string;
        resourceId?: string;
    }>): Promise<{
        error: string;
        status?: undefined;
        aiInsight?: undefined;
    } | {
        status: string;
        aiInsight: string;
        error?: undefined;
    }>;
}
//# sourceMappingURL=expiry.processor.d.ts.map