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
var FilesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const s3_service_1 = require("./s3.service");
const audit_service_1 = require("./audit.service");
const expiry_service_1 = require("./expiry.service");
const storage_file_repository_1 = require("../repositories/storage-file.repository");
const file_record_repository_1 = require("../repositories/file-record.repository");
const log_service_1 = require("./log.service");
const storage_service_1 = require("./storage.service");
const shared_types_1 = require("@repo/shared-types");
let FilesService = FilesService_1 = class FilesService {
    constructor(prisma, s3Service, auditService, expiryService, storageFileRepository, fileRecordRepository, logService, storageService) {
        this.prisma = prisma;
        this.s3Service = s3Service;
        this.auditService = auditService;
        this.expiryService = expiryService;
        this.storageFileRepository = storageFileRepository;
        this.fileRecordRepository = fileRecordRepository;
        this.logService = logService;
        this.storageService = storageService;
        this.logger = new common_1.Logger(FilesService_1.name);
    }
    async listUserFiles(userId) {
        return this.storageFileRepository.findAll();
    }
    async listS3Files() {
        const s3Objects = await this.s3Service.listObjects();
        return s3Objects.map(obj => ({
            id: obj.name,
            name: obj.name,
            size: obj.size,
            lastModified: obj.lastModified,
            createdAt: obj.lastModified,
            key: obj.name,
            provider: obj.provider,
        }));
    }
    async listFiles(provider) {
        const files = await this.storageService.listFiles(provider);
        return files.map(file => ({
            id: file.name,
            name: file.name,
            size: file.size,
            lastModified: file.lastModified,
            createdAt: file.lastModified,
            key: file.name,
            provider: file.provider,
        }));
    }
    async listAllFiles() {
        const providers = [shared_types_1.CloudProvider.AWS, shared_types_1.CloudProvider.GCP, shared_types_1.CloudProvider.AZURE];
        const allFilesPromises = providers.map(async (provider) => {
            try {
                return await this.listFiles(provider);
            }
            catch (error) {
                this.logger.warn(`Failed to fetch files from ${provider}: ${error.message}`);
                return [];
            }
        });
        const allFilesArrays = await Promise.all(allFilesPromises);
        return allFilesArrays.flat();
    }
    async uploadFile(userId, file, expiryDate, provider = shared_types_1.CloudProvider.AWS) {
        const activePolicies = await this.prisma.policy.findMany({
            where: { status: 'ACTIVE' },
        });
        for (const policy of activePolicies) {
            const rules = policy.rules;
            if (rules.maxFileSize && file.size > rules.maxFileSize) {
                throw new Error(`File size exceeds limit allowed by policy: ${policy.name}`);
            }
            if (rules.allowedTypes && !rules.allowedTypes.includes(file.mimetype)) {
                throw new Error(`File type ${file.mimetype} not allowed by policy: ${policy.name}`);
            }
        }
        const key = `uploads/${userId}/${Date.now()}-${file.originalname}`;
        const bucket = this.storageService.getBucketName(provider);
        await this.storageService.uploadFile(file, key, provider);
        const expiryTime = new Date();
        expiryTime.setMinutes(expiryTime.getMinutes() + 1);
        const fileRecordEntry = await this.fileRecordRepository.create({
            fileName: file.originalname,
            s3Key: key,
            userId: userId,
            expiryTime: expiryTime,
            status: 'ACTIVE',
            provider: provider,
        });
        await this.logService.log('FILE_UPLOADED', fileRecordEntry.id, userId, `File uploaded: ${file.originalname}`);
        const fileRecord = await this.storageFileRepository.create({
            name: file.originalname,
            key,
            bucket,
            size: file.size,
            contentType: file.mimetype,
            ownerId: userId,
            expiryDate: expiryDate ? new Date(expiryDate) : null,
        });
        await this.auditService.create({
            action: 'UPLOAD',
            details: `Uploaded file: ${file.originalname}`,
            performedBy: userId,
            resourceId: fileRecord.id,
        });
        if (fileRecord.expiryDate) {
            await this.expiryService.addFileExpiryJob(fileRecord.id, fileRecord.expiryDate);
        }
        return fileRecord;
    }
    async deleteFile(userId, fileId) {
        const fileRecord = await this.storageFileRepository.findById(fileId);
        if (!fileRecord || fileRecord.ownerId !== userId) {
            throw new Error('File not found or permission denied');
        }
        const fileRecordEntry = await this.fileRecordRepository.findByS3Key(fileRecord.key);
        const provider = (fileRecordEntry === null || fileRecordEntry === void 0 ? void 0 : fileRecordEntry.provider) || shared_types_1.CloudProvider.AWS;
        await this.storageService.deleteFile(fileRecord.key, provider);
        await this.storageFileRepository.delete(fileId);
        if (fileRecordEntry) {
            await this.fileRecordRepository.delete(fileRecordEntry.id);
        }
        await this.auditService.create({
            action: 'DELETE',
            details: `Deleted file: ${fileRecord.name}`,
            performedBy: userId,
            resourceId: fileId,
        });
        await this.logService.log('FILE_DELETED', fileId, userId, `File deleted: ${fileRecord.name}`);
        await this.expiryService.removeFileExpiryJob(fileId);
    }
    async getS3Stats() {
        const files = await this.storageFileRepository.findAll();
        const totalSize = files.reduce((sum, f) => sum + f.size, 0);
        return {
            totalFiles: files.length,
            totalSize,
        };
    }
};
exports.FilesService = FilesService;
exports.FilesService = FilesService = FilesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        s3_service_1.S3Service,
        audit_service_1.AuditService,
        expiry_service_1.ExpiryService,
        storage_file_repository_1.StorageFileRepository,
        file_record_repository_1.FileRecordRepository,
        log_service_1.LogService,
        storage_service_1.StorageService])
], FilesService);
//# sourceMappingURL=files.service.js.map