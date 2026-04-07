import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { S3Service } from './s3.service';
import { AuditService } from './audit.service';
import { MockAIService } from './mock-ai.service';
import { LogService } from './log.service';
import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { NotificationRepository } from '../repositories/notification.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { StorageFileRepository } from '../repositories/storage-file.repository';
export declare class DeletionWorkflowService implements OnModuleInit {
    private prisma;
    private s3Service;
    private auditService;
    private deletionRequestRepo;
    private notificationRepo;
    private mockAIService;
    private logService;
    private fileRecordRepository;
    private storageFileRepository;
    private readonly logger;
    private timer;
    private TIMER_INTERVAL_MS;
    constructor(prisma: PrismaService, s3Service: S3Service, auditService: AuditService, deletionRequestRepo: DeletionRequestNewRepository, notificationRepo: NotificationRepository, mockAIService: MockAIService, logService: LogService, fileRecordRepository: FileRecordRepository, storageFileRepository: StorageFileRepository);
    onModuleInit(): void;
    createDeletionRequestForFile(file: any): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    private checkExpiringFiles;
    getUserDeletionRequests(userId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }[]>;
    getProviderPendingRequests(): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }[]>;
    userApprove(requestId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    userReject(requestId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    providerApprove(requestId: string, providerId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    providerReject(requestId: string, providerId: string): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    getUserNotifications(userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        userId: string;
        message: string;
        deletionRequestId: string | null;
    }[]>;
    markNotificationRead(notificationId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        userId: string;
        message: string;
        deletionRequestId: string | null;
    }>;
}
//# sourceMappingURL=deletion-workflow.service.d.ts.map