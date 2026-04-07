import { ConfigService } from '@nestjs/config';
import { FileInfo } from '@repo/shared-types';
export declare class GcpService {
    private configService;
    private readonly storage;
    private readonly logger;
    private readonly bucketName;
    constructor(configService: ConfigService);
    listObjects(): Promise<FileInfo[]>;
    uploadObject(key: string, buffer: Buffer, contentType: string): Promise<void>;
    deleteObject(key: string): Promise<void>;
    getBucketName(): string;
}
//# sourceMappingURL=gcp.service.d.ts.map