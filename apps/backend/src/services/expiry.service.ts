import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class ExpiryService {
    constructor(@InjectQueue('expiry') private expiryQueue: Queue) { }

    async addExpiryJob(policyId: string, expiryDate: Date) {
        const delay = expiryDate.getTime() - Date.now();
        if (delay > 0) {
            await this.expiryQueue.add(
                'expire-policy',
                { policyId },
                { delay, jobId: `expire-policy-${policyId}` },
            );
        }
    }

    async addFileExpiryJob(fileId: string, expiryDate: Date) {
        const delay = expiryDate.getTime() - Date.now();
        if (delay > 0) {
            await this.expiryQueue.add(
                'expire-file',
                { fileId },
                { delay, jobId: `expire-file-${fileId}` },
            );
        }
    }

    async removeFileExpiryJob(fileId: string) {
        const job = await this.expiryQueue.getJob(`expire-file-${fileId}`);
        if (job) {
            await job.remove();
        }
    }

    async removeExpiryJob(policyId: string) {
        const job = await this.expiryQueue.getJob(`expire-${policyId}`);
        if (job) {
            await job.remove();
        }
    }
}
