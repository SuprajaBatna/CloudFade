"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var FileExpirySchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileExpirySchedulerService = void 0;
const common_1 = require("@nestjs/common");
const cron = __importStar(require("node-cron"));
const file_record_repository_1 = require("../repositories/file-record.repository");
const deletion_workflow_service_1 = require("./deletion-workflow.service");
let FileExpirySchedulerService = FileExpirySchedulerService_1 = class FileExpirySchedulerService {
    constructor(fileRecordRepository, deletionWorkflowService) {
        this.fileRecordRepository = fileRecordRepository;
        this.deletionWorkflowService = deletionWorkflowService;
        this.logger = new common_1.Logger(FileExpirySchedulerService_1.name);
    }
    onModuleInit() {
        this.startScheduler();
    }
    startScheduler() {
        cron.schedule('*/30 * * * * *', async () => {
            try {
                await this.processExpiredFiles();
            }
            catch (error) {
                this.logger.error('Error in file expiry scheduler:', error);
            }
        });
        this.logger.log('File expiry scheduler started - runs every 30 seconds');
    }
    async processExpiredFiles() {
        try {
            const expiredFiles = await this.fileRecordRepository.model.findMany({
                where: {
                    status: 'ACTIVE',
                    expiryTime: {
                        lte: new Date(),
                    },
                },
            });
            if (expiredFiles.length === 0) {
                return;
            }
            this.logger.log(`Found ${expiredFiles.length} expired files to process`);
            for (const file of expiredFiles) {
                try {
                    await this.deletionWorkflowService.createDeletionRequestForFile(file);
                    this.logger.log(`Processed expired file: ${file.fileName} (${file.id})`);
                }
                catch (error) {
                    this.logger.error(`Error processing expired file ${file.id}:`, error);
                }
            }
        }
        catch (error) {
            this.logger.error('Error finding expired files:', error);
        }
    }
};
exports.FileExpirySchedulerService = FileExpirySchedulerService;
exports.FileExpirySchedulerService = FileExpirySchedulerService = FileExpirySchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [file_record_repository_1.FileRecordRepository,
        deletion_workflow_service_1.DeletionWorkflowService])
], FileExpirySchedulerService);
//# sourceMappingURL=file-expiry-scheduler.service.js.map