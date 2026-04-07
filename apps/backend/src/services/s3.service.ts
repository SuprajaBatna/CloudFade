import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    S3Client,
    ListObjectsV2Command,
    PutObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { FileInfo, CloudProvider } from '@repo/shared-types';

@Injectable()
export class S3Service {
    private readonly s3Client: S3Client;
    private readonly logger = new Logger(S3Service.name);
    private readonly bucket: string;

    constructor(private configService: ConfigService) {
        const region = this.configService.get<string>('AWS_REGION');
        const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
        const secretAccessKey = this.configService.get<string>('AWS_SECRET_ACCESS_KEY');
        const useLocalstack = this.configService.get<string>('USE_LOCALSTACK') === 'true';
        this.bucket = this.configService.get<string>('AWS_S3_BUCKET');

        const s3Config: any = {
            region,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        };

        if (useLocalstack) {
            s3Config.endpoint = this.configService.get<string>('AWS_S3_ENDPOINT') || 'http://localhost:4566';
            s3Config.forcePathStyle = true;
        }

        this.s3Client = new S3Client(s3Config);
        this.logger.log(`S3 Client initialized in region: ${region} (LocalStack: ${useLocalstack})`);
    }

    async listObjects(): Promise<FileInfo[]> {
        this.logger.log(`Listing objects from bucket: ${this.bucket}`);
        const command = new ListObjectsV2Command({
            Bucket: this.bucket,
        });

        try {
            const response = await this.s3Client.send(command);
            this.logger.debug(`Raw S3 Response: ${JSON.stringify(response)}`);
            
            if (!response.Contents || response.Contents.length === 0) {
                this.logger.warn(`Bucket ${this.bucket} is empty or no access`);
                return [];
            }
            
            return response.Contents.map(obj => ({
                name: obj.Key?.split('/').pop() || 'unknown',
                size: obj.Size || 0,
                lastModified: obj.LastModified,
                provider: CloudProvider.AWS,
            }));
        } catch (error) {
            this.logger.error(`Error listing objects from S3 bucket ${this.bucket}: ${(error as any).message}`);
            // Return a meaningful error message for the service to handle
            throw new Error(`AWS S3 Error: Unable to list objects in bucket ${this.bucket}. Check IAM permissions for s3:ListBucket.`);
        }
    }

    async uploadObject(key: string, body: Buffer, contentType: string) {
        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: body,
            ContentType: contentType,
        });

        try {
            await this.s3Client.send(command);
            this.logger.log(`Successfully uploaded ${key} to S3`);
        } catch (error) {
            this.logger.error(`Error uploading object to S3: ${(error as any).message}`);
            throw error;
        }
    }

    async deleteObject(key: string) {
        const command = new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        try {
            await this.s3Client.send(command);
            this.logger.log(`Successfully deleted ${key} from S3`);
        } catch (error) {
            this.logger.error(`Error deleting object from S3: ${(error as any).message}`);
            throw error;
        }
    }

    async getObjectStats(key: string) {
        const command = new HeadObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        try {
            const response = await this.s3Client.send(command);
            return {
                size: response.ContentLength,
                lastModified: response.LastModified,
                contentType: response.ContentType,
            };
        } catch (error) {
            this.logger.error(`Error getting object stats from S3: ${(error as any).message}`);
            throw error;
        }
    }

    getBucketName(): string {
        return this.bucket;
    }
}
