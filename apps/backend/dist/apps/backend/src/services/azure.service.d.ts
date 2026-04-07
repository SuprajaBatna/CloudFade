import { ConfigService } from '@nestjs/config';
import { FileInfo } from '@repo/shared-types';
export declare class AzureService {
    private configService;
    private readonly logger;
    private readonly containerName;
    constructor(configService: ConfigService);
    listObjects(): Promise<FileInfo[]>;
    uploadObject(key: string, buffer: Buffer, contentType: string): Promise<void>;
    deleteObject(key: string): Promise<void>;
    getContainerName(): string;
}
//# sourceMappingURL=azure.service.d.ts.map