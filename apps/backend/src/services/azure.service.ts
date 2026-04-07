import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInfo } from '@repo/shared-types';

@Injectable()
export class AzureService {
    private readonly logger = new Logger(AzureService.name);
    private readonly containerName: string;

    constructor(private configService: ConfigService) {
        this.containerName = this.configService.get<string>('AZURE_CONTAINER_NAME') || 'default';
        this.logger.log(`Azure Storage initialized (placeholder) for container: ${this.containerName}`);
    }

    async listObjects(): Promise<FileInfo[]> {
        this.logger.warn('Azure Storage listObjects not implemented yet');
        // Placeholder implementation
        return [];
    }

    async uploadObject(key: string, buffer: Buffer, contentType: string) {
        this.logger.warn('Azure Storage uploadObject not implemented yet');
        // Placeholder implementation - throw error for now
        throw new Error('Azure Storage upload not implemented yet');
    }

    async deleteObject(key: string) {
        this.logger.warn('Azure Storage deleteObject not implemented yet');
        // Placeholder implementation - throw error for now
        throw new Error('Azure Storage delete not implemented yet');
    }

    getContainerName(): string {
        return this.containerName;
    }
}