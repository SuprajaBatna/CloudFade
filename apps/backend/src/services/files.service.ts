import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { S3Service } from './s3.service';
import { AuditService } from './audit.service';
import { ExpiryService } from './expiry.service';
import { StorageFileRepository } from '../repositories/storage-file.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { LogService } from './log.service';
import { StorageService } from './storage.service';
import { CloudProvider } from '@repo/shared-types';

@Injectable()
export class FilesService {
    private readonly logger = new Logger(FilesService.name);

    constructor(
        private prisma: PrismaService,
        private s3Service: S3Service,
        private auditService: AuditService,
        private expiryService: ExpiryService,
        private storageFileRepository: StorageFileRepository,
        private fileRecordRepository: FileRecordRepository,
        private logService: LogService,
        private storageService: StorageService,
    ) { }

    async listUserFiles(userId: string) {
        return this.storageFileRepository.findAll(); // Simplified for now
    }

    async listS3Files() {
        const s3Objects = await this.s3Service.listObjects();
        return s3Objects.map(obj => ({
            id: obj.name, // Required for UI key and operations
            name: obj.name, // Requested: file name
            size: obj.size, // Requested: size
            lastModified: obj.lastModified, // Requested: lastModified
            createdAt: obj.lastModified, // Required for UI display
            key: obj.name, // For backward compatibility
            provider: obj.provider,
        }));
    }

    async listFiles(provider: CloudProvider) {
        const files = await this.storageService.listFiles(provider);
        return files.map(file => ({
            id: file.name, // Required for UI key and operations
            name: file.name,
            size: file.size,
            lastModified: file.lastModified,
            createdAt: file.lastModified, // Required for UI display
            key: file.name,
            provider: file.provider,
        }));
    }

    async listAllFiles() {
        const providers = [CloudProvider.AWS, CloudProvider.GCP, CloudProvider.AZURE];
        const providerErrors: Record<string, string> = {};
        const allFilesPromises = providers.map(async (provider) => {
            try {
                return await this.listFiles(provider);
            } catch (error) {
                const message = (error as Error).message;
                providerErrors[provider] = message;
                this.logger.warn(`Failed to fetch files from ${provider}: ${message}`);
                return []; // Return empty array for failed provider
            }
        });
        
        const allFilesArrays = await Promise.all(allFilesPromises);
        // Flatten all arrays into one
        const allFiles = allFilesArrays.flat();

        if (allFiles.length === 0 && Object.keys(providerErrors).length > 0) {
            const details = Object.entries(providerErrors)
                .map(([provider, message]) => `${provider}: ${message}`)
                .join(' | ');
            throw new Error(`Unable to fetch files from cloud providers. ${details}`);
        }

        return allFiles;
    }

    async uploadFile(userId: string, file: any, expiryDate?: Date, provider: CloudProvider = CloudProvider.AWS) {
        // 0. Policy Validation
        const activePolicies = await (this.prisma as any).policy.findMany({
            where: { status: 'ACTIVE' },
        });

        for (const policy of activePolicies) {
            const rules = policy.rules as any;
            if (rules.maxFileSize && file.size > rules.maxFileSize) {
                throw new Error(`File size exceeds limit allowed by policy: ${policy.name}`);
            }
            if (rules.allowedTypes && !rules.allowedTypes.includes(file.mimetype)) {
                throw new Error(`File type ${file.mimetype} not allowed by policy: ${policy.name}`);
            }
        }

        const key = `uploads/${userId}/${Date.now()}-${file.originalname}`;
        const bucket = this.storageService.getBucketName(provider);

        // 1. Upload to selected provider
        await this.storageService.uploadFile(file, key, provider);

        // 2. Insert into file_records
        const expiryTime = new Date();
        expiryTime.setMinutes(expiryTime.getMinutes() + 1); // Add 1 minute

        const fileRecordEntry = await this.fileRecordRepository.create({
            fileName: file.originalname,
            s3Key: key,
            userId: userId,
            expiryTime: expiryTime,
            status: 'ACTIVE',
            provider: provider,
        });

        // 3. Insert into logs (centralized)
        await this.logService.log('FILE_UPLOADED', fileRecordEntry.id, userId, `File uploaded: ${file.originalname}`);

        // 4. Save metadata to Postgres (existing StorageFile)
        const fileRecord = await this.storageFileRepository.create({
            name: file.originalname,
            key,
            bucket,
            size: file.size,
            contentType: file.mimetype,
            ownerId: userId,
            expiryDate: expiryDate ? new Date(expiryDate) : null,
        });

        // 3. Create Audit Log
        await this.auditService.create({
            action: 'UPLOAD',
            details: `Uploaded file: ${file.originalname}`,
            performedBy: userId,
            resourceId: fileRecord.id,
        });

        // 4. Schedule Auto-Deletion if expiryDate is set
        if (fileRecord.expiryDate) {
            await this.expiryService.addFileExpiryJob(fileRecord.id, fileRecord.expiryDate);
        }

        return fileRecord;
    }

    async deleteFile(userId: string, fileId: string) {
        // Use repository to find the file
        const fileRecord = await this.storageFileRepository.findById(fileId);

        if (!fileRecord || fileRecord.ownerId !== userId) {
            throw new Error('File not found or permission denied');
        }

        // Get provider information from file_records table
        const fileRecordEntry = await this.fileRecordRepository.findByS3Key(fileRecord.key);
        const provider = (fileRecordEntry?.provider as CloudProvider) || CloudProvider.AWS;

        // 1. Delete from the correct provider
        await this.storageService.deleteFile(fileRecord.key, provider);

        // 2. Delete from Postgres
        await this.storageFileRepository.delete(fileId);

        // 3. Delete from file_records if it exists
        if (fileRecordEntry) {
            await this.fileRecordRepository.delete(fileRecordEntry.id);
        }

        // 4. Create Audit Log
        await this.auditService.create({
            action: 'DELETE',
            details: `Deleted file: ${fileRecord.name}`,
            performedBy: userId,
            resourceId: fileId,
        });

        // 4a. Centralized log
        await this.logService.log('FILE_DELETED', fileId, userId, `File deleted: ${fileRecord.name}`);

        // 5. Remove scheduled expiry job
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
}
