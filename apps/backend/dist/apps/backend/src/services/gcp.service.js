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
var GcpService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GcpService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const storage_1 = require("@google-cloud/storage");
const shared_types_1 = require("@repo/shared-types");
let GcpService = GcpService_1 = class GcpService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(GcpService_1.name);
        const projectId = this.configService.get('GCP_PROJECT_ID');
        const keyFilename = this.configService.get('GCP_KEY_FILENAME');
        this.bucketName = this.configService.get('GCP_BUCKET_NAME');
        this.storage = new storage_1.Storage({
            projectId,
            keyFilename,
        });
        this.logger.log(`GCP Storage initialized for project: ${projectId}, bucket: ${this.bucketName}`);
    }
    async listObjects() {
        this.logger.log(`Listing objects from GCP bucket: ${this.bucketName}`);
        try {
            const [files] = await this.storage.bucket(this.bucketName).getFiles();
            return files.map(file => ({
                name: file.name.split('/').pop() || 'unknown',
                size: Number(file.metadata.size) || 0,
                lastModified: new Date(file.metadata.updated),
                provider: shared_types_1.CloudProvider.GCP,
            }));
        }
        catch (error) {
            this.logger.error(`Error listing objects from GCP bucket ${this.bucketName}: ${error.message}`);
            throw new Error(`GCP Storage Error: Unable to list objects in bucket ${this.bucketName}.`);
        }
    }
    async uploadObject(key, buffer, contentType) {
        const file = this.storage.bucket(this.bucketName).file(key);
        try {
            await file.save(buffer, {
                contentType,
                metadata: {
                    cacheControl: 'public, max-age=31536000',
                },
            });
            this.logger.log(`Successfully uploaded ${key} to GCP Storage`);
        }
        catch (error) {
            this.logger.error(`Error uploading object to GCP Storage: ${error.message}`);
            throw error;
        }
    }
    async deleteObject(key) {
        const file = this.storage.bucket(this.bucketName).file(key);
        try {
            await file.delete();
            this.logger.log(`Successfully deleted ${key} from GCP Storage`);
        }
        catch (error) {
            this.logger.error(`Error deleting object from GCP Storage: ${error.message}`);
            throw error;
        }
    }
    getBucketName() {
        return this.bucketName;
    }
};
exports.GcpService = GcpService;
exports.GcpService = GcpService = GcpService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], GcpService);
//# sourceMappingURL=gcp.service.js.map