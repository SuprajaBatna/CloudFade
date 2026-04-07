import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MockS3Service {
    private readonly logger = new Logger(MockS3Service.name);
    private buckets: Map<string, string[]> = new Map();

    constructor() {
        // Seed some test data
        this.buckets.set('cloudfade-test-bucket', [
            'logs/temp-01.log',
            'logs/temp-02.log',
            'junk/marketing-draft-2022.pdf',
            'system/debug-dump-v1.zip'
        ]);
    }

    async listBuckets(): Promise<string[]> {
        return Array.from(this.buckets.keys());
    }

    async listObjects(bucketName: string): Promise<any[]> {
        const objects = this.buckets.get(bucketName) || [];
        return objects.map(key => ({
            key,
            size: Math.floor(Math.random() * 1024 * 1024),
            lastModified: new Date()
        }));
    }

    async deleteObject(bucketName: string, key: string): Promise<void> {
        this.logger.log(`Mocking deletion of ${key} from bucket ${bucketName}`);
        const objects = this.buckets.get(bucketName) || [];
        const filtered = objects.filter(o => o !== key);
        this.buckets.set(bucketName, filtered);
    }

    async deleteMultipleObjects(bucketName: string, keys: string[]): Promise<void> {
        for (const key of keys) {
            await this.deleteObject(bucketName, key);
        }
    }
}
