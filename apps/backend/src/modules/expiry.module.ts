import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ExpiryService } from '../services/expiry.service';
import { ExpiryProcessor } from '../processors/expiry.processor';
import { PolicyModule } from './policy.module';
import { AuditModule } from './audit.module';
import { FileExpiryProcessor } from '../processors/file-expiry.processor';
import { FilesService } from '../services/files.service';
import { DeletionGateway } from '../gateways/deletion.gateway';
import { S3Service } from '../services/s3.service';
import { GcpService } from '../services/gcp.service';
import { AzureService } from '../services/azure.service';
import { StorageFileRepository } from '../repositories/storage-file.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { MockS3Service } from '../services/mock-s3.service';
import { MockAIService } from '../services/mock-ai.service';
import { DeletionWorkflowService } from '../services/deletion-workflow.service';
import { LogService } from '../services/log.service';
import { StorageService } from '../services/storage.service';
import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { NotificationRepository } from '../repositories/notification.repository';
import { DeletionWorkflowController } from '../controllers/deletion-workflow.controller';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'expiry',
        }),
        PolicyModule,
        AuditModule,
    ],
    controllers: [
        DeletionWorkflowController,
    ],
    providers: [
        ExpiryService,
        ExpiryProcessor,
        FileExpiryProcessor,
        DeletionGateway,
        FilesService,
        StorageFileRepository,
        FileRecordRepository,
        DeletionWorkflowService,
        DeletionRequestNewRepository,
        NotificationRepository,
        LogService,
        S3Service,
        GcpService,
        AzureService,
        StorageService,
        MockS3Service,
        MockAIService,
    ],
    exports: [ExpiryService, DeletionGateway, DeletionWorkflowService],
})
export class ExpiryModule { }
