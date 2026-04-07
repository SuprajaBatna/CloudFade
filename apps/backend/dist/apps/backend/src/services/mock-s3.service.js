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
var MockS3Service_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockS3Service = void 0;
const common_1 = require("@nestjs/common");
let MockS3Service = MockS3Service_1 = class MockS3Service {
    constructor() {
        this.logger = new common_1.Logger(MockS3Service_1.name);
        this.buckets = new Map();
        this.buckets.set('cloudfade-test-bucket', [
            'logs/temp-01.log',
            'logs/temp-02.log',
            'junk/marketing-draft-2022.pdf',
            'system/debug-dump-v1.zip'
        ]);
    }
    async listBuckets() {
        return Array.from(this.buckets.keys());
    }
    async listObjects(bucketName) {
        const objects = this.buckets.get(bucketName) || [];
        return objects.map(key => ({
            key,
            size: Math.floor(Math.random() * 1024 * 1024),
            lastModified: new Date()
        }));
    }
    async deleteObject(bucketName, key) {
        this.logger.log(`Mocking deletion of ${key} from bucket ${bucketName}`);
        const objects = this.buckets.get(bucketName) || [];
        const filtered = objects.filter(o => o !== key);
        this.buckets.set(bucketName, filtered);
    }
    async deleteMultipleObjects(bucketName, keys) {
        for (const key of keys) {
            await this.deleteObject(bucketName, key);
        }
    }
};
exports.MockS3Service = MockS3Service;
exports.MockS3Service = MockS3Service = MockS3Service_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], MockS3Service);
//# sourceMappingURL=mock-s3.service.js.map