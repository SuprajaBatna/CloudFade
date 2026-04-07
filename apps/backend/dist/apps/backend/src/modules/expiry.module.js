"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpiryModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const expiry_service_1 = require("../services/expiry.service");
const expiry_processor_1 = require("../processors/expiry.processor");
const policy_module_1 = require("./policy.module");
const audit_module_1 = require("./audit.module");
const file_expiry_processor_1 = require("../processors/file-expiry.processor");
const files_service_1 = require("../services/files.service");
const deletion_gateway_1 = require("../gateways/deletion.gateway");
const s3_service_1 = require("../services/s3.service");
const gcp_service_1 = require("../services/gcp.service");
const azure_service_1 = require("../services/azure.service");
const storage_file_repository_1 = require("../repositories/storage-file.repository");
const file_record_repository_1 = require("../repositories/file-record.repository");
const mock_s3_service_1 = require("../services/mock-s3.service");
const mock_ai_service_1 = require("../services/mock-ai.service");
const deletion_workflow_service_1 = require("../services/deletion-workflow.service");
const log_service_1 = require("../services/log.service");
const storage_service_1 = require("../services/storage.service");
const deletion_request_new_repository_1 = require("../repositories/deletion-request-new.repository");
const notification_repository_1 = require("../repositories/notification.repository");
const deletion_workflow_controller_1 = require("../controllers/deletion-workflow.controller");
let ExpiryModule = class ExpiryModule {
};
exports.ExpiryModule = ExpiryModule;
exports.ExpiryModule = ExpiryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            bullmq_1.BullModule.registerQueue({
                name: 'expiry',
            }),
            policy_module_1.PolicyModule,
            audit_module_1.AuditModule,
        ],
        controllers: [
            deletion_workflow_controller_1.DeletionWorkflowController,
        ],
        providers: [
            expiry_service_1.ExpiryService,
            expiry_processor_1.ExpiryProcessor,
            file_expiry_processor_1.FileExpiryProcessor,
            deletion_gateway_1.DeletionGateway,
            files_service_1.FilesService,
            storage_file_repository_1.StorageFileRepository,
            file_record_repository_1.FileRecordRepository,
            deletion_workflow_service_1.DeletionWorkflowService,
            deletion_request_new_repository_1.DeletionRequestNewRepository,
            notification_repository_1.NotificationRepository,
            log_service_1.LogService,
            s3_service_1.S3Service,
            gcp_service_1.GcpService,
            azure_service_1.AzureService,
            storage_service_1.StorageService,
            mock_s3_service_1.MockS3Service,
            mock_ai_service_1.MockAIService,
        ],
        exports: [expiry_service_1.ExpiryService, deletion_gateway_1.DeletionGateway, deletion_workflow_service_1.DeletionWorkflowService],
    })
], ExpiryModule);
//# sourceMappingURL=expiry.module.js.map