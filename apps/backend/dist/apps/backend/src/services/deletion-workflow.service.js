"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DeletionWorkflowService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeletionWorkflowService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const s3_service_1 = require("./s3.service");
const audit_service_1 = require("./audit.service");
const mock_ai_service_1 = require("./mock-ai.service");
const log_service_1 = require("./log.service");
const deletion_request_new_repository_1 = require("../repositories/deletion-request-new.repository");
const notification_repository_1 = require("../repositories/notification.repository");
const file_record_repository_1 = require("../repositories/file-record.repository");
const storage_file_repository_1 = require("../repositories/storage-file.repository");
const shared_types_1 = require("@repo/shared-types");
let DeletionWorkflowService = DeletionWorkflowService_1 = class DeletionWorkflowService {
    constructor(prisma, s3Service, auditService, deletionRequestRepo, notificationRepo, mockAIService, logService, fileRecordRepository, storageFileRepository) {
        this.prisma = prisma;
        this.s3Service = s3Service;
        this.auditService = auditService;
        this.deletionRequestRepo = deletionRequestRepo;
        this.notificationRepo = notificationRepo;
        this.mockAIService = mockAIService;
        this.logService = logService;
        this.fileRecordRepository = fileRecordRepository;
        this.storageFileRepository = storageFileRepository;
        this.logger = new common_1.Logger(DeletionWorkflowService_1.name);
        this.TIMER_INTERVAL_MS = 30000;
    }
    onModuleInit() {
        this.logger.log('Starting deletion workflow scheduler with 30s interval');
        this.timer = setInterval(() => this.checkExpiringFiles(), this.TIMER_INTERVAL_MS);
    }
    async createDeletionRequestForFile(file) {
        const existingRequest = await this.deletionRequestRepo.findByFileId(file.id);
        if (existingRequest && [shared_types_1.DeletionRequestStatus.PENDING, shared_types_1.DeletionRequestStatus.USER_APPROVED].includes(existingRequest.status)) {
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
            status: shared_types_1.NotificationStatus.UNREAD,
        });
        await this.logService.log('POLICY_TRIGGERED', file.id, file.userId || file.ownerId, `Deletion policy triggered for file ${file.fileName || file.name}`);
        this.logger.log(`Scheduled deletion request ${deletionRequest.id} for file ${file.fileName || file.name}`);
        return deletionRequest;
    }
    async checkExpiringFiles() {
        try {
            const now = new Date();
            const windowEnd = new Date(now.getTime() + 60000);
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
        }
        catch (error) {
            this.logger.error('Error running checkExpiringFiles scheduler', error.message);
        }
    }
    async getUserDeletionRequests(userId) {
        return this.deletionRequestRepo.findMany({ where: { userId }, include: { file: true } });
    }
    async getProviderPendingRequests() {
        return this.deletionRequestRepo.findMany({
            where: { status: shared_types_1.DeletionRequestStatus.USER_APPROVED },
            include: { file: true },
        });
    }
    async userApprove(requestId, userId) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.userId !== userId) {
            throw new Error('Request not found or unauthorized');
        }
        if (request.status !== shared_types_1.DeletionRequestStatus.PENDING) {
            throw new Error('Request is not pending');
        }
        const updated = await this.deletionRequestRepo.update(requestId, {
            status: shared_types_1.DeletionRequestStatus.USER_APPROVED,
            userDecision: shared_types_1.DeletionDecision.APPROVED,
        });
        await this.notificationRepo.create({
            userId,
            message: `You approved deletion for file ${request.fileId}`,
            deletionRequestId: requestId,
            status: shared_types_1.NotificationStatus.UNREAD,
        });
        await this.auditService.create({
            action: 'USER_APPROVED',
            details: `User approved deletion request ${requestId}`,
            performedBy: userId,
            resourceId: request.fileId,
        });
        return updated;
    }
    async userReject(requestId, userId) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.userId !== userId) {
            throw new Error('Request not found or unauthorized');
        }
        if (request.status !== shared_types_1.DeletionRequestStatus.PENDING) {
            throw new Error('Request is not pending');
        }
        const updated = await this.deletionRequestRepo.update(requestId, {
            status: shared_types_1.DeletionRequestStatus.USER_REJECTED,
            userDecision: shared_types_1.DeletionDecision.REJECTED,
        });
        await this.notificationRepo.create({
            userId,
            message: `You rejected deletion for file ${request.fileId}`,
            deletionRequestId: requestId,
            status: shared_types_1.NotificationStatus.UNREAD,
        });
        await this.auditService.create({
            action: 'USER_REJECTED',
            details: `User rejected deletion request ${requestId}`,
            performedBy: userId,
            resourceId: request.fileId,
        });
        return updated;
    }
    async providerApprove(requestId, providerId) {
        const request = await this.deletionRequestRepo.findById(requestId);
        if (!request || request.status !== 'USER_APPROVED') {
            throw new Error('Request not in user-approved state');
        }
        const fileRecord = await this.fileRecordRepository.findById(request.fileId);
        if (!fileRecord)
            throw new Error('File record not found');
        try {
            await this.s3Service.deleteObject(fileRecord.s3Key);
        }
        catch (error) {
            this.logger.error(`Failed to delete S3 object: ${error.message}`);
        }
        await this.fileRecordRepository.update(request.fileId, {
            status: 'DELETED',
        });
        const updated = await this.deletionRequestRepo.update(requestId, {
            status: 'PROVIDER_APPROVED',
        });
        await this.notificationRepo.create({
            userId: request.userId,
            message: `Cloud provider approved deletion for file ${fileRecord.fileName}. File deleted from S3`,
            deletionRequestId: requestId,
            status: shared_types_1.NotificationStatus.UNREAD,
        });
        await this.logService.log('PROVIDER_APPROVED', request.fileId, providerId, `Provider approved deletion request ${requestId} for file ${fileRecord.fileName}`);
        await this.logService.log('FILE_DELETED', request.fileId, providerId, `File deleted from S3 by provider ${providerId}`);
        return updated;
    }
    async providerReject(requestId, providerId) {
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
            message: `Cloud provider rejected deletion for file ${fileRecord === null || fileRecord === void 0 ? void 0 : fileRecord.fileName}`,
            deletionRequestId: requestId,
            status: shared_types_1.NotificationStatus.UNREAD,
        });
        await this.logService.log('PROVIDER_REJECTED', request.fileId, providerId, `Provider rejected deletion request ${requestId}`);
        return updated;
    }
    async getUserNotifications(userId) {
        return this.notificationRepo.findByUserId(userId);
    }
    async markNotificationRead(notificationId) {
        return this.notificationRepo.update(notificationId, {
            status: shared_types_1.NotificationStatus.READ,
        });
    }
};
exports.DeletionWorkflowService = DeletionWorkflowService;
exports.DeletionWorkflowService = DeletionWorkflowService = DeletionWorkflowService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        s3_service_1.S3Service,
        audit_service_1.AuditService,
        deletion_request_new_repository_1.DeletionRequestNewRepository,
        notification_repository_1.NotificationRepository,
        mock_ai_service_1.MockAIService,
        log_service_1.LogService,
        file_record_repository_1.FileRecordRepository,
        storage_file_repository_1.StorageFileRepository])
], DeletionWorkflowService);
//# sourceMappingURL=deletion-workflow.service.js.map