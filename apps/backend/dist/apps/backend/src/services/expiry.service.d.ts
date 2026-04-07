import { Queue } from 'bullmq';
export declare class ExpiryService {
    private expiryQueue;
    constructor(expiryQueue: Queue);
    addExpiryJob(policyId: string, expiryDate: Date): Promise<void>;
    addFileExpiryJob(fileId: string, expiryDate: Date): Promise<void>;
    removeFileExpiryJob(fileId: string): Promise<void>;
    removeExpiryJob(policyId: string): Promise<void>;
}
//# sourceMappingURL=expiry.service.d.ts.map