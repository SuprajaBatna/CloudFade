import { Injectable, Logger } from '@nestjs/common';
import { CloudProvider, FileInfo } from '@repo/shared-types';
import { S3Service } from './s3.service';
import { GcpService } from './gcp.service';
import { AzureService } from './azure.service';

@Injectable()
export class StorageService {
    private readonly logger = new Logger(StorageService.name);

    constructor(
        private s3Service: S3Service,
        private gcpService: GcpService,
        private azureService: AzureService,
    ) {}

    async listFiles(provider: CloudProvider): Promise<FileInfo[]> {
        this.logger.log(`Listing files from provider: ${provider}`);

        switch (provider) {
            case CloudProvider.AWS:
                return await this.s3Service.listObjects();
            case CloudProvider.GCP:
                return await this.gcpService.listObjects();
            case CloudProvider.AZURE:
                return await this.azureService.listObjects();
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }

    async uploadFile(file: { buffer: Buffer; mimetype: string }, key: string, provider: CloudProvider) {
        this.logger.log(`Uploading file to provider: ${provider}, key: ${key}`);

        switch (provider) {
            case CloudProvider.AWS:
                return await this.s3Service.uploadObject(key, file.buffer, file.mimetype);
            case CloudProvider.GCP:
                return await this.gcpService.uploadObject(key, file.buffer, file.mimetype);
            case CloudProvider.AZURE:
                return await this.azureService.uploadObject(key, file.buffer, file.mimetype);
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }

    async deleteFile(fileKey: string, provider: CloudProvider) {
        this.logger.log(`Deleting file from provider: ${provider}, key: ${fileKey}`);

        switch (provider) {
            case CloudProvider.AWS:
                return await this.s3Service.deleteObject(fileKey);
            case CloudProvider.GCP:
                return await this.gcpService.deleteObject(fileKey);
            case CloudProvider.AZURE:
                return await this.azureService.deleteObject(fileKey);
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }

    getBucketName(provider: CloudProvider): string {
        switch (provider) {
            case CloudProvider.AWS:
                return this.s3Service.getBucketName();
            case CloudProvider.GCP:
                return this.gcpService.getBucketName();
            case CloudProvider.AZURE:
                return this.azureService.getContainerName();
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }
}