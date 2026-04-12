import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Storage } from '@google-cloud/storage';
import { FileInfo, CloudProvider } from '@repo/shared-types';
import { existsSync } from 'fs';
import { isAbsolute, resolve } from 'path';

@Injectable()
export class GcpService {
    private readonly storage: Storage;
    private readonly logger = new Logger(GcpService.name);
    private readonly bucketName: string;

    constructor(private configService: ConfigService) {
        const projectId = this.configService.get<string>('GCP_PROJECT_ID');
        const configuredCredentialPath =
            this.configService.get<string>('GCP_KEY_FILENAME') ||
            this.configService.get<string>('GOOGLE_APPLICATION_CREDENTIALS');

        let keyFilename = configuredCredentialPath;
        if (configuredCredentialPath && !isAbsolute(configuredCredentialPath)) {
            const fromCwd = resolve(process.cwd(), configuredCredentialPath);
            const fromBackendRoot = resolve(process.cwd(), 'apps/backend', configuredCredentialPath);
            keyFilename = existsSync(fromCwd) ? fromCwd : fromBackendRoot;
        }

        this.bucketName = this.configService.get<string>('GCP_BUCKET_NAME');

        this.storage = new Storage({
            projectId,
            keyFilename,
        });

        this.logger.log(`GCP Storage initialized for project: ${projectId}, bucket: ${this.bucketName}`);
    }

    async listObjects(): Promise<FileInfo[]> {
        this.logger.log(`Listing objects from GCP bucket: ${this.bucketName}`);
        try {
            const [files] = await this.storage.bucket(this.bucketName).getFiles();
            return files.map(file => ({
                name: file.name.split('/').pop() || 'unknown',
                size: Number(file.metadata.size) || 0,
                lastModified: new Date(file.metadata.updated),
                provider: CloudProvider.GCP,
            }));
        } catch (error) {
            this.logger.error(`Error listing objects from GCP bucket ${this.bucketName}: ${(error as any).message}`);
            throw new Error(`GCP Storage Error: Unable to list objects in bucket ${this.bucketName}.`);
        }
    }

    async uploadObject(key: string, buffer: Buffer, contentType: string) {
        const file = this.storage.bucket(this.bucketName).file(key);
        try {
            await file.save(buffer, {
                contentType,
                metadata: {
                    cacheControl: 'public, max-age=31536000',
                },
            });
            this.logger.log(`Successfully uploaded ${key} to GCP Storage`);
        } catch (error) {
            this.logger.error(`Error uploading object to GCP Storage: ${(error as any).message}`);
            throw error;
        }
    }

    async deleteObject(key: string) {
        const file = this.storage.bucket(this.bucketName).file(key);
        try {
            await file.delete();
            this.logger.log(`Successfully deleted ${key} from GCP Storage`);
        } catch (error) {
            this.logger.error(`Error deleting object from GCP Storage: ${(error as any).message}`);
            throw error;
        }
    }

    getBucketName(): string {
        return this.bucketName;
    }
}