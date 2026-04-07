import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { DeletionWorkflowService } from '../services/deletion-workflow.service';

@Processor('expiry')
export class FileExpiryProcessor extends WorkerHost {
    private readonly logger = new Logger(FileExpiryProcessor.name);

    constructor(
        private prisma: PrismaService,
        private deletionWorkflowService: DeletionWorkflowService,
    ) {
        super();
    }

    async process(job: Job<{ fileId: string }>) {
        if (job.name !== 'expire-file') {
            return;
        }

        const { fileId } = job.data;
        this.logger.log(`Expiry processor handling file ${fileId}`);

        const fileRecord = await this.prisma.storageFile.findUnique({ where: { id: fileId } });
        if (!fileRecord) {
            this.logger.warn(`File ${fileId} not found at expiry time. Skipping.`);
            return;
        }

        try {
            await this.deletionWorkflowService.createDeletionRequestForFile(fileRecord);
            this.logger.log(`Deletion request created for expired file ${fileRecord.name} (${fileId}).`);
        } catch (error) {
            this.logger.error(`Failed to create deletion request for ${fileId}: ${(error as any).message}`);
            throw error;
        }
    }
}
