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
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const shared_types_1 = require("@repo/shared-types");
const s3_service_1 = require("./s3.service");
const gcp_service_1 = require("./gcp.service");
const azure_service_1 = require("./azure.service");
let StorageService = StorageService_1 = class StorageService {
    constructor(s3Service, gcpService, azureService) {
        this.s3Service = s3Service;
        this.gcpService = gcpService;
        this.azureService = azureService;
        this.logger = new common_1.Logger(StorageService_1.name);
    }
    async listFiles(provider) {
        this.logger.log(`Listing files from provider: ${provider}`);
        switch (provider) {
            case shared_types_1.CloudProvider.AWS:
                return await this.s3Service.listObjects();
            case shared_types_1.CloudProvider.GCP:
                return await this.gcpService.listObjects();
            case shared_types_1.CloudProvider.AZURE:
                return await this.azureService.listObjects();
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }
    async uploadFile(file, key, provider) {
        this.logger.log(`Uploading file to provider: ${provider}, key: ${key}`);
        switch (provider) {
            case shared_types_1.CloudProvider.AWS:
                return await this.s3Service.uploadObject(key, file.buffer, file.mimetype);
            case shared_types_1.CloudProvider.GCP:
                return await this.gcpService.uploadObject(key, file.buffer, file.mimetype);
            case shared_types_1.CloudProvider.AZURE:
                return await this.azureService.uploadObject(key, file.buffer, file.mimetype);
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }
    async deleteFile(fileKey, provider) {
        this.logger.log(`Deleting file from provider: ${provider}, key: ${fileKey}`);
        switch (provider) {
            case shared_types_1.CloudProvider.AWS:
                return await this.s3Service.deleteObject(fileKey);
            case shared_types_1.CloudProvider.GCP:
                return await this.gcpService.deleteObject(fileKey);
            case shared_types_1.CloudProvider.AZURE:
                return await this.azureService.deleteObject(fileKey);
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }
    getBucketName(provider) {
        switch (provider) {
            case shared_types_1.CloudProvider.AWS:
                return this.s3Service.getBucketName();
            case shared_types_1.CloudProvider.GCP:
                return this.gcpService.getBucketName();
            case shared_types_1.CloudProvider.AZURE:
                return this.azureService.getContainerName();
            default:
                throw new Error(`Unsupported provider: ${provider}`);
        }
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [s3_service_1.S3Service,
        gcp_service_1.GcpService,
        azure_service_1.AzureService])
], StorageService);
//# sourceMappingURL=storage.service.js.map