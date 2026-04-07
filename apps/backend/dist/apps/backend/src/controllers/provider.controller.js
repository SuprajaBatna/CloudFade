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
exports.ProviderController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
const roles_guard_1 = require("../guards/roles.guard");
const roles_decorator_1 = require("../decorators/roles.decorator");
const shared_types_1 = require("@repo/shared-types");
const swagger_1 = require("@nestjs/swagger");
const deletion_request_new_repository_1 = require("../repositories/deletion-request-new.repository");
const file_record_repository_1 = require("../repositories/file-record.repository");
const log_service_1 = require("../services/log.service");
class ProviderActionDto {
}
let ProviderController = class ProviderController {
    constructor(deletionRequestRepository, fileRecordRepository, logService) {
        this.deletionRequestRepository = deletionRequestRepository;
        this.fileRecordRepository = fileRecordRepository;
        this.logService = logService;
    }
    async getRequests() {
        const requests = await this.deletionRequestRepository.model.findMany({
            where: { status: 'USER_APPROVED' },
            include: {
                file: true,
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return requests.map(request => ({
            id: request.id,
            fileName: request.file.fileName,
            fileId: request.fileId,
            userId: request.userId,
            userEmail: request.user.email,
            userName: `${request.user.firstName} ${request.user.lastName}`,
            status: request.status,
            reason: request.reason,
            createdAt: request.createdAt,
        }));
    }
    async approve(body, req) {
        const providerId = req.user.userId;
        const { requestId } = body;
        if (!requestId) {
            throw new common_1.BadRequestException('requestId is required');
        }
        const deletionRequest = await this.deletionRequestRepository.model.findUnique({
            where: { id: requestId },
            include: { file: true },
        });
        if (!deletionRequest) {
            throw new common_1.BadRequestException('Deletion request not found');
        }
        if (deletionRequest.status !== 'USER_APPROVED') {
            throw new common_1.BadRequestException('This request must be approved by user first');
        }
        await this.deletionRequestRepository.update(requestId, {
            status: 'PROVIDER_APPROVED',
        });
        await this.logService.log('PROVIDER_APPROVED', deletionRequest.fileId, providerId, `Provider approved deletion of file: ${deletionRequest.file.fileName}`);
        return { success: true, message: 'File deletion approved by provider' };
    }
    async reject(body, req) {
        const providerId = req.user.userId;
        const { requestId } = body;
        if (!requestId) {
            throw new common_1.BadRequestException('requestId is required');
        }
        const deletionRequest = await this.deletionRequestRepository.model.findUnique({
            where: { id: requestId },
            include: { file: true },
        });
        if (!deletionRequest) {
            throw new common_1.BadRequestException('Deletion request not found');
        }
        if (deletionRequest.status !== 'USER_APPROVED') {
            throw new common_1.BadRequestException('This request must be approved by user first');
        }
        await this.deletionRequestRepository.update(requestId, {
            status: 'PROVIDER_REJECTED',
        });
        await this.fileRecordRepository.update(deletionRequest.fileId, {
            status: 'ACTIVE',
        });
        await this.logService.log('PROVIDER_REJECTED', deletionRequest.fileId, providerId, `Provider rejected deletion of file: ${deletionRequest.file.fileName}`);
        return { success: true, message: 'File deletion rejected by provider' };
    }
};
exports.ProviderController = ProviderController;
__decorate([
    (0, common_1.Get)('requests'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.CLOUD_PROVIDER, shared_types_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "getRequests", null);
__decorate([
    (0, common_1.Post)('approve'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.CLOUD_PROVIDER, shared_types_1.UserRole.ADMIN),
    (0, swagger_1.ApiBody)({ type: ProviderActionDto }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ProviderActionDto, Object]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)('reject'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.CLOUD_PROVIDER, shared_types_1.UserRole.ADMIN),
    (0, swagger_1.ApiBody)({ type: ProviderActionDto }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ProviderActionDto, Object]),
    __metadata("design:returntype", Promise)
], ProviderController.prototype, "reject", null);
exports.ProviderController = ProviderController = __decorate([
    (0, swagger_1.ApiTags)('provider'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('provider'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [deletion_request_new_repository_1.DeletionRequestNewRepository,
        file_record_repository_1.FileRecordRepository,
        log_service_1.LogService])
], ProviderController);
//# sourceMappingURL=provider.controller.js.map