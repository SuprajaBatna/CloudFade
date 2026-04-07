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
var AzureService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AzureService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let AzureService = AzureService_1 = class AzureService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(AzureService_1.name);
        this.containerName = this.configService.get('AZURE_CONTAINER_NAME') || 'default';
        this.logger.log(`Azure Storage initialized (placeholder) for container: ${this.containerName}`);
    }
    async listObjects() {
        this.logger.warn('Azure Storage listObjects not implemented yet');
        return [];
    }
    async uploadObject(key, buffer, contentType) {
        this.logger.warn('Azure Storage uploadObject not implemented yet');
        throw new Error('Azure Storage upload not implemented yet');
    }
    async deleteObject(key) {
        this.logger.warn('Azure Storage deleteObject not implemented yet');
        throw new Error('Azure Storage delete not implemented yet');
    }
    getContainerName() {
        return this.containerName;
    }
};
exports.AzureService = AzureService;
exports.AzureService = AzureService = AzureService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AzureService);
//# sourceMappingURL=azure.service.js.map