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
var FileExpiryProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileExpiryProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../services/prisma.service");
const deletion_workflow_service_1 = require("../services/deletion-workflow.service");
let FileExpiryProcessor = FileExpiryProcessor_1 = class FileExpiryProcessor extends bullmq_1.WorkerHost {
    constructor(prisma, deletionWorkflowService) {
        super();
        this.prisma = prisma;
        this.deletionWorkflowService = deletionWorkflowService;
        this.logger = new common_1.Logger(FileExpiryProcessor_1.name);
    }
    async process(job) {
        if (job.name !== 'expire-file') {
            return;
        }
        const { fileId } = job.data;
        this.logger.log(`Expiry processor handling file ${fileId}`);
        const fileRecord = await this.prisma.storageFile.findUnique({ where: { id: fileId } });
        if (!fileRecord) {
            this.logger.warn(`File ${fileId} not found at expiry time. Skipping.`);
            return;
        }
        try {
            await this.deletionWorkflowService.createDeletionRequestForFile(fileRecord);
            this.logger.log(`Deletion request created for expired file ${fileRecord.name} (${fileId}).`);
        }
        catch (error) {
            this.logger.error(`Failed to create deletion request for ${fileId}: ${error.message}`);
            throw error;
        }
    }
};
exports.FileExpiryProcessor = FileExpiryProcessor;
exports.FileExpiryProcessor = FileExpiryProcessor = FileExpiryProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('expiry'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        deletion_workflow_service_1.DeletionWorkflowService])
], FileExpiryProcessor);
//# sourceMappingURL=file-expiry.processor.js.map