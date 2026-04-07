import { OnModuleInit } from '@nestjs/common';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { DeletionWorkflowService } from './deletion-workflow.service';
export declare class FileExpirySchedulerService implements OnModuleInit {
    private fileRecordRepository;
    private deletionWorkflowService;
    private readonly logger;
    constructor(fileRecordRepository: FileRecordRepository, deletionWorkflowService: DeletionWorkflowService);
    onModuleInit(): void;
    private startScheduler;
    private processExpiredFiles;
}
//# sourceMappingURL=file-expiry-scheduler.service.d.ts.map