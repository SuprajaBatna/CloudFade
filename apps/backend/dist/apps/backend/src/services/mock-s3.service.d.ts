export declare class MockS3Service {
    private readonly logger;
    private buckets;
    constructor();
    listBuckets(): Promise<string[]>;
    listObjects(bucketName: string): Promise<any[]>;
    deleteObject(bucketName: string, key: string): Promise<void>;
    deleteMultipleObjects(bucketName: string, keys: string[]): Promise<void>;
}
//# sourceMappingURL=mock-s3.service.d.ts.map