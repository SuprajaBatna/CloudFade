import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { LogService } from '../services/log.service';
declare class ProviderActionDto {
    requestId: string;
}
export declare class ProviderController {
    private deletionRequestRepository;
    private fileRecordRepository;
    private logService;
    constructor(deletionRequestRepository: DeletionRequestNewRepository, fileRecordRepository: FileRecordRepository, logService: LogService);
    getRequests(): Promise<any>;
    approve(body: ProviderActionDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    reject(body: ProviderActionDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
export {};
//# sourceMappingURL=provider.controller.d.ts.map