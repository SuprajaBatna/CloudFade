import { ConfigService } from '@nestjs/config';
import { FileInfo } from '@repo/shared-types';
export declare class S3Service {
    private configService;
    private readonly s3Client;
    private readonly logger;
    private readonly bucket;
    constructor(configService: ConfigService);
    listObjects(): Promise<FileInfo[]>;
    uploadObject(key: string, body: Buffer, contentType: string): Promise<void>;
    deleteObject(key: string): Promise<void>;
    getObjectStats(key: string): Promise<{
        size: number;
        lastModified: Date;
        contentType: string;
    }>;
    getBucketName(): string;
}
//# sourceMappingURL=s3.service.d.ts.map