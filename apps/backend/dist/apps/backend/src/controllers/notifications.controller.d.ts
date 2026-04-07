import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
export declare class NotificationsController {
    private deletionRequestRepository;
    private fileRecordRepository;
    constructor(deletionRequestRepository: DeletionRequestNewRepository, fileRecordRepository: FileRecordRepository);
    getNotifications(req: any): Promise<any>;
}
//# sourceMappingURL=notifications.controller.d.ts.map