import { CloudProvider, FileInfo } from '@repo/shared-types';
import { S3Service } from './s3.service';
import { GcpService } from './gcp.service';
import { AzureService } from './azure.service';
export declare class StorageService {
    private s3Service;
    private gcpService;
    private azureService;
    private readonly logger;
    constructor(s3Service: S3Service, gcpService: GcpService, azureService: AzureService);
    listFiles(provider: CloudProvider): Promise<FileInfo[]>;
    uploadFile(file: {
        buffer: Buffer;
        mimetype: string;
    }, key: string, provider: CloudProvider): Promise<void>;
    deleteFile(fileKey: string, provider: CloudProvider): Promise<void>;
    getBucketName(provider: CloudProvider): string;
}
//# sourceMappingURL=storage.service.d.ts.map