import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { LogService } from '../services/log.service';
declare class ApproveRejectDto {
    requestId: string;
}
export declare class UserController {
    private deletionRequestRepository;
    private fileRecordRepository;
    private logService;
    constructor(deletionRequestRepository: DeletionRequestNewRepository, fileRecordRepository: FileRecordRepository, logService: LogService);
    approve(body: ApproveRejectDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    reject(body: ApproveRejectDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
}
export {};
//# sourceMappingURL=user.controller.d.ts.map