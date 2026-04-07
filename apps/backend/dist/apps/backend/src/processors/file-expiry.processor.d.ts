import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../services/prisma.service';
import { DeletionWorkflowService } from '../services/deletion-workflow.service';
export declare class FileExpiryProcessor extends WorkerHost {
    private prisma;
    private deletionWorkflowService;
    private readonly logger;
    constructor(prisma: PrismaService, deletionWorkflowService: DeletionWorkflowService);
    process(job: Job<{
        fileId: string;
    }>): Promise<void>;
}
//# sourceMappingURL=file-expiry.processor.d.ts.map