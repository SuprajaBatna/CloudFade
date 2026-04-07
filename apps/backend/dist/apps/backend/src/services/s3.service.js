"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var S3Service_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3Service = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_s3_1 = require("@aws-sdk/client-s3");
const shared_types_1 = require("@repo/shared-types");
let S3Service = S3Service_1 = class S3Service {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(S3Service_1.name);
        const region = this.configService.get('AWS_REGION');
        const accessKeyId = this.configService.get('AWS_ACCESS_KEY_ID');
        const secretAccessKey = this.configService.get('AWS_SECRET_ACCESS_KEY');
        const useLocalstack = this.configService.get('USE_LOCALSTACK') === 'true';
        this.bucket = this.configService.get('AWS_S3_BUCKET');
        const s3Config = {
            region,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        };
        if (useLocalstack) {
            s3Config.endpoint = this.configService.get('AWS_S3_ENDPOINT') || 'http://localhost:4566';
            s3Config.forcePathStyle = true;
        }
        this.s3Client = new client_s3_1.S3Client(s3Config);
        this.logger.log(`S3 Client initialized in region: ${region} (LocalStack: ${useLocalstack})`);
    }
    async listObjects() {
        this.logger.log(`Listing objects from bucket: ${this.bucket}`);
        const command = new client_s3_1.ListObjectsV2Command({
            Bucket: this.bucket,
        });
        try {
            const response = await this.s3Client.send(command);
            this.logger.debug(`Raw S3 Response: ${JSON.stringify(response)}`);
            if (!response.Contents || response.Contents.length === 0) {
                this.logger.warn(`Bucket ${this.bucket} is empty or no access`);
                return [];
            }
            return response.Contents.map(obj => {
                var _a;
                return ({
                    name: ((_a = obj.Key) === null || _a === void 0 ? void 0 : _a.split('/').pop()) || 'unknown',
                    size: obj.Size || 0,
                    lastModified: obj.LastModified,
                    provider: shared_types_1.CloudProvider.AWS,
                });
            });
        }
        catch (error) {
            this.logger.error(`Error listing objects from S3 bucket ${this.bucket}: ${error.message}`);
            throw new Error(`AWS S3 Error: Unable to list objects in bucket ${this.bucket}. Check IAM permissions for s3:ListBucket.`);
        }
    }
    async uploadObject(key, body, contentType) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: body,
            ContentType: contentType,
        });
        try {
            await this.s3Client.send(command);
            this.logger.log(`Successfully uploaded ${key} to S3`);
        }
        catch (error) {
            this.logger.error(`Error uploading object to S3: ${error.message}`);
            throw error;
        }
    }
    async deleteObject(key) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        try {
            await this.s3Client.send(command);
            this.logger.log(`Successfully deleted ${key} from S3`);
        }
        catch (error) {
            this.logger.error(`Error deleting object from S3: ${error.message}`);
            throw error;
        }
    }
    async getObjectStats(key) {
        const command = new client_s3_1.HeadObjectCommand({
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
        }
        catch (error) {
            this.logger.error(`Error getting object stats from S3: ${error.message}`);
            throw error;
        }
    }
    getBucketName() {
        return this.bucket;
    }
};
exports.S3Service = S3Service;
exports.S3Service = S3Service = S3Service_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], S3Service);
//# sourceMappingURL=s3.service.js.map