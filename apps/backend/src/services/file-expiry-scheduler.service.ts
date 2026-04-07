import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as cron from 'node-cron';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { DeletionWorkflowService } from './deletion-workflow.service';

@Injectable()
export class FileExpirySchedulerService implements OnModuleInit {
    private readonly logger = new Logger(FileExpirySchedulerService.name);

    constructor(
        private fileRecordRepository: FileRecordRepository,
        private deletionWorkflowService: DeletionWorkflowService,
    ) {}

    onModuleInit() {
        this.startScheduler();
    }

    private startScheduler() {
        // Run every 30 seconds
        cron.schedule('*/30 * * * * *', async () => {
            try {
                await this.processExpiredFiles();
            } catch (error) {
                this.logger.error('Error in file expiry scheduler:', error);
            }
        });

        this.logger.log('File expiry scheduler started - runs every 30 seconds');
    }

    private async processExpiredFiles() {
        try {
            // Find all active files where expiry_time <= current time
            const expiredFiles = await (this.fileRecordRepository as any).model.findMany({
                where: {
                    status: 'ACTIVE',
                    expiryTime: {
                        lte: new Date(),
                    },
                },
            });

            if (expiredFiles.length === 0) {
                return;
            }

            this.logger.log(`Found ${expiredFiles.length} expired files to process`);

            for (const file of expiredFiles) {
                try {
                    await this.deletionWorkflowService.createDeletionRequestForFile(file);
                    this.logger.log(`Processed expired file: ${file.fileName} (${file.id})`);
                } catch (error) {
                    this.logger.error(`Error processing expired file ${file.id}:`, error);
                }
            }
        } catch (error) {
            this.logger.error('Error finding expired files:', error);
        }
    }
}