import { PrismaService } from './prisma.service';
import { S3Service } from './s3.service';
import { AuditService } from './audit.service';
import { ExpiryService } from './expiry.service';
import { StorageFileRepository } from '../repositories/storage-file.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { LogService } from './log.service';
import { StorageService } from './storage.service';
import { CloudProvider } from '@repo/shared-types';
export declare class FilesService {
    private prisma;
    private s3Service;
    private auditService;
    private expiryService;
    private storageFileRepository;
    private fileRecordRepository;
    private logService;
    private storageService;
    private readonly logger;
    constructor(prisma: PrismaService, s3Service: S3Service, auditService: AuditService, expiryService: ExpiryService, storageFileRepository: StorageFileRepository, fileRecordRepository: FileRecordRepository, logService: LogService, storageService: StorageService);
    listUserFiles(userId: string): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        expiryDate: Date | null;
        bucket: string;
        key: string;
        size: number;
        contentType: string | null;
        ownerId: string;
    }[]>;
    listS3Files(): Promise<{
        id: string;
        name: string;
        size: number;
        lastModified: Date;
        createdAt: Date;
        key: string;
        provider: CloudProvider;
    }[]>;
    listFiles(provider: CloudProvider): Promise<{
        id: string;
        name: string;
        size: number;
        lastModified: Date;
        createdAt: Date;
        key: string;
        provider: CloudProvider;
    }[]>;
    listAllFiles(): Promise<{
        id: string;
        name: string;
        size: number;
        lastModified: Date;
        createdAt: Date;
        key: string;
        provider: CloudProvider;
    }[]>;
    uploadFile(userId: string, file: any, expiryDate?: Date, provider?: CloudProvider): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        expiryDate: Date | null;
        bucket: string;
        key: string;
        size: number;
        contentType: string | null;
        ownerId: string;
    }>;
    deleteFile(userId: string, fileId: string): Promise<void>;
    getS3Stats(): Promise<{
        totalFiles: number;
        totalSize: number;
    }>;
}
//# sourceMappingURL=files.service.d.ts.map