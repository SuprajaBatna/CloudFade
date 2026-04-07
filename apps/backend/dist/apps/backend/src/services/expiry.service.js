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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpiryService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let ExpiryService = class ExpiryService {
    constructor(expiryQueue) {
        this.expiryQueue = expiryQueue;
    }
    async addExpiryJob(policyId, expiryDate) {
        const delay = expiryDate.getTime() - Date.now();
        if (delay > 0) {
            await this.expiryQueue.add('expire-policy', { policyId }, { delay, jobId: `expire-policy-${policyId}` });
        }
    }
    async addFileExpiryJob(fileId, expiryDate) {
        const delay = expiryDate.getTime() - Date.now();
        if (delay > 0) {
            await this.expiryQueue.add('expire-file', { fileId }, { delay, jobId: `expire-file-${fileId}` });
        }
    }
    async removeFileExpiryJob(fileId) {
        const job = await this.expiryQueue.getJob(`expire-file-${fileId}`);
        if (job) {
            await job.remove();
        }
    }
    async removeExpiryJob(policyId) {
        const job = await this.expiryQueue.getJob(`expire-${policyId}`);
        if (job) {
            await job.remove();
        }
    }
};
exports.ExpiryService = ExpiryService;
exports.ExpiryService = ExpiryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)('expiry')),
    __metadata("design:paramtypes", [bullmq_2.Queue])
], ExpiryService);
//# sourceMappingURL=expiry.service.js.map