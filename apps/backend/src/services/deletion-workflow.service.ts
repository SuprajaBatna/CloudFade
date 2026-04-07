import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { S3Service } from './s3.service';
import { AuditService } from './audit.service';
import { MockAIService } from './mock-ai.service';
import { LogService } from './log.service';
import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { NotificationRepository } from '../repositories/notification.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { StorageFileRepository } from '../repositories/storage-file.repository';
import { DeletionDecision, DeletionRequestStatus, NotificationStatus } from '@repo/shared-types';

@Injectable()
export class DeletionWorkflowService implements OnModuleInit {
    private readonly logger = new Logger(DeletionWorkflowService.name);
    private timer: NodeJS.Timeout;
    private TIMER_INTERVAL_MS = 30_000; // 30 seconds

    constructor(
        private prisma: PrismaService,
        private s3Service: S3Service,
        private auditService: AuditService,
        private deletionRequestRepo: DeletionRequestNewRepository,
        private notificationRepo: NotificationRepository,
        private mockAIService: MockAIService,
        private logService: LogService,
        private fileRecordRepository: FileRecordRepository,
        private storageFileRepository: StorageFileRepository,
    ) {}

    onModuleInit() {
        this.logger.log('Starting deletion workflow scheduler with 30s interval');
        this.timer = setInterval(() => this.checkExpiringFiles(), this.TIMER_INTERVAL_MS);
    }

    async createDeletionRequestForFile(file) {
        const existingRequest = await this.deletionRequestRepo.findByFileId(file.id);
        if (existingRequest && [DeletionRequestStatus.PENDING, DeletionRequestStatus.USER_APPROVED].includes(existingRequest.status as any)) {
            return existingRequest;
        }

        const explanation = await this.mockAIService.generateExplanation(file.fileName || file.name, 'Expiry Policy');
        const deletionRequest = await this.deletionRequestRepo.create({
            fileId: file.id,
            userId: file.userId || file.ownerId,
            status: 'PENDING',
            reason: explanation,
        });

        await this.notificationRepo.create({
            userId: file.userId || file.ownerId,
            message: `Your file ${file.fileName || file.name} is scheduled for deletion`,
            deletionRequestId: deletionRequest.id,
            status: NotificationStatus.UNREAD,
        });

        await this.logService.log('POLICY_TRIGGERED', file.id, file.userId || file.ownerId, `Deletion policy triggered for file ${file.fileName || file.name}`);

        this.logger.log(`Scheduled deletion request ${deletionRequest.id} for file ${file.fileName || file.name}`);
        return deletionRequest;
    }

    private async checkExpiringFiles() {
        try {
            const now = new Date();
            const windowEnd = new Date(now.getTime() + 60_000); // next 1 min

            const expiringFiles = await this.prisma.storageFile.findMany({
                where: {
                    expiryDate: {
                        lte: new Date(),
                    },
                },
            });

            for (const file of expiringFiles) {
                await this.createDeletionRequestForFile(file);
            }
        } catch (error) {
            this.logger.error('Error running checkExpiringFiles scheduler', (error as any).message);
        }
    }

    async getUserDeletionRequests(userId: string) {
        return this.deletionRequestRepo.findMany({ where: { userId }, include: { file: true } });
    }

    async getProviderPendingRequests() {
        return this.deletionRequestRepo.findMany({
            where: { status: DeletionRequestStatus.USER_APPROVED },
            include: { file: true },
        });
    }

    async userApprove(requestId: string, userId: string) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.userId !== userId) {
            throw new Error('Request not found or unauthorized');
        }

        if (request.status !== DeletionRequestStatus.PENDING) {
            throw new Error('Request is not pending');
        }

        const updated = await this.deletionRequestRepo.update(requestId, {
            status: DeletionRequestStatus.USER_APPROVED,
            userDecision: DeletionDecision.APPROVED,
        });

        await this.notificationRepo.create({
            userId,
            message: `You approved deletion for file ${request.fileId}`,
            deletionRequestId: requestId,
            status: NotificationStatus.UNREAD,
        });

        await this.auditService.create({
            action: 'USER_APPROVED',
            details: `User approved deletion request ${requestId}`,
            performedBy: userId,
            resourceId: request.fileId,
        });

        return updated;
    }

    async userReject(requestId: string, userId: string) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.userId !== userId) {
            throw new Error('Request not found or unauthorized');
        }

        if (request.status !== DeletionRequestStatus.PENDING) {
            throw new Error('Request is not pending');
        }

        const updated = await this.deletionRequestRepo.update(requestId, {
            status: DeletionRequestStatus.USER_REJECTED,
            userDecision: DeletionDecision.REJECTED,
        });

        await this.notificationRepo.create({
            userId,
            message: `You rejected deletion for file ${request.fileId}`,
            deletionRequestId: requestId,
            status: NotificationStatus.UNREAD,
        });

        await this.auditService.create({
            action: 'USER_REJECTED',
            details: `User rejected deletion request ${requestId}`,
            performedBy: userId,
            resourceId: request.fileId,
        });

        return updated;
    }

    async providerApprove(requestId: string, providerId: string) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.status !== 'USER_APPROVED') {
            throw new Error('Request not in user-approved state');
        }

        const fileRecord = await this.fileRecordRepository.findById(request.fileId);
        if (!fileRecord) throw new Error('File record not found');

        // Delete from S3
        try {
            await this.s3Service.deleteObject(fileRecord.s3Key);
        } catch (error) {
            this.logger.error(`Failed to delete S3 object: ${(error as any).message}`);
        }

        // Update file record status to DELETED
        await this.fileRecordRepository.update(request.fileId, {
            status: 'DELETED',
        });

        // Update deletion request
        const updated = await this.deletionRequestRepo.update(requestId, {
            status: 'PROVIDER_APPROVED',
        });

        // Create notification
        await this.notificationRepo.create({
            userId: request.userId,
            message: `Cloud provider approved deletion for file ${fileRecord.fileName}. File deleted from S3`,
            deletionRequestId: requestId,
            status: NotificationStatus.UNREAD,
        });

        // Log the actions
        await this.logService.log('PROVIDER_APPROVED', request.fileId, providerId, `Provider approved deletion request ${requestId} for file ${fileRecord.fileName}`);
        await this.logService.log('FILE_DELETED', request.fileId, providerId, `File deleted from S3 by provider ${providerId}`);

        return updated;
    }

    async providerReject(requestId: string, providerId: string) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.status !== 'USER_APPROVED') {
            throw new Error('Request not in user-approved state');
        }

        const updated = await this.deletionRequestRepo.update(requestId, {
            status: 'PROVIDER_REJECTED',
        });

        const fileRecord = await this.fileRecordRepository.findById(request.fileId);

        await this.notificationRepo.create({
            userId: request.userId,
            message: `Cloud provider rejected deletion for file ${fileRecord?.fileName}`,
            deletionRequestId: requestId,
            status: NotificationStatus.UNREAD,
        });

        await this.logService.log('PROVIDER_REJECTED', request.fileId, providerId, `Provider rejected deletion request ${requestId}`);

        return updated;
    }

    async getUserNotifications(userId: string) {
        return this.notificationRepo.findByUserId(userId);
    }

    async markNotificationRead(notificationId: string) {
        return this.notificationRepo.update(notificationId, {
            status: NotificationStatus.READ,
        });
    }
}

