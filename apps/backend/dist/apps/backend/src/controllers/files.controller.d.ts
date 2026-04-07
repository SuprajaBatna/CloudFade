import { FilesService } from '../services/files.service';
import { CloudProvider } from '@repo/shared-types';
export declare class FilesController {
    private readonly filesService;
    constructor(filesService: FilesService);
    list(provider?: string): Promise<{
        id: string;
        name: string;
        size: number;
        lastModified: Date;
        createdAt: Date;
        key: string;
        provider: CloudProvider;
    }[]>;
    upload(req: any, file: any, expiryDate?: string, provider?: CloudProvider): Promise<{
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
    remove(req: any, id: string): Promise<void>;
    getStats(): Promise<{
        totalFiles: number;
        totalSize: number;
    }>;
}
//# sourceMappingURL=files.controller.d.ts.map