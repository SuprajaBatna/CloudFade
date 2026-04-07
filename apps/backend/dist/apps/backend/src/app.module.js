"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_controller_1 = require("./app.controller");
const users_module_1 = require("./modules/users.module");
const auth_module_1 = require("./modules/auth.module");
const policy_module_1 = require("./modules/policy.module");
const bullmq_1 = require("@nestjs/bullmq");
const approval_module_1 = require("./modules/approval.module");
const audit_module_1 = require("./modules/audit.module");
const expiry_module_1 = require("./modules/expiry.module");
const prisma_module_1 = require("./modules/prisma.module");
const s3_service_1 = require("./services/s3.service");
const files_service_1 = require("./services/files.service");
const files_controller_1 = require("./controllers/files.controller");
const deletion_workflow_controller_1 = require("./controllers/deletion-workflow.controller");
const notifications_controller_1 = require("./controllers/notifications.controller");
const user_controller_1 = require("./controllers/user.controller");
const logs_controller_1 = require("./controllers/logs.controller");
const storage_file_repository_1 = require("./repositories/storage-file.repository");
const file_record_repository_1 = require("./repositories/file-record.repository");
const log_repository_1 = require("./repositories/log.repository");
const deletion_request_new_repository_1 = require("./repositories/deletion-request-new.repository");
const file_expiry_scheduler_service_1 = require("./services/file-expiry-scheduler.service");
const log_service_1 = require("./services/log.service");
const storage_service_1 = require("./services/storage.service");
const gcp_service_1 = require("./services/gcp.service");
const azure_service_1 = require("./services/azure.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            prisma_module_1.PrismaModule,
            bullmq_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    connection: {
                        host: configService.get('REDIS_HOST') || 'localhost',
                        port: configService.get('REDIS_PORT') || 6379,
                    },
                }),
                inject: [config_1.ConfigService],
            }),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            policy_module_1.PolicyModule,
            approval_module_1.ApprovalModule,
            audit_module_1.AuditModule,
            expiry_module_1.ExpiryModule,
        ],
        controllers: [app_controller_1.AppController, files_controller_1.FilesController, deletion_workflow_controller_1.DeletionWorkflowController, notifications_controller_1.NotificationsController, user_controller_1.UserController, logs_controller_1.LogsController],
        providers: [s3_service_1.S3Service, files_service_1.FilesService, storage_file_repository_1.StorageFileRepository, file_record_repository_1.FileRecordRepository, log_repository_1.LogRepository, log_service_1.LogService, deletion_request_new_repository_1.DeletionRequestNewRepository, file_expiry_scheduler_service_1.FileExpirySchedulerService, storage_service_1.StorageService, gcp_service_1.GcpService, azure_service_1.AzureService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map