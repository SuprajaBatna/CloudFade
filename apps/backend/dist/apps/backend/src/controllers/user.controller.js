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
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
const roles_guard_1 = require("../guards/roles.guard");
const roles_decorator_1 = require("../decorators/roles.decorator");
const shared_types_1 = require("@repo/shared-types");
const swagger_1 = require("@nestjs/swagger");
const deletion_request_new_repository_1 = require("../repositories/deletion-request-new.repository");
const file_record_repository_1 = require("../repositories/file-record.repository");
const log_service_1 = require("../services/log.service");
class ApproveRejectDto {
}
let UserController = class UserController {
    constructor(deletionRequestRepository, fileRecordRepository, logService) {
        this.deletionRequestRepository = deletionRequestRepository;
        this.fileRecordRepository = fileRecordRepository;
        this.logService = logService;
    }
    async approve(body, req) {
        const userId = req.user.userId;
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
        if (deletionRequest.file.userId !== userId) {
            throw new common_1.BadRequestException('You can only approve/reject your own file deletion requests');
        }
        if (deletionRequest.status !== 'PENDING') {
            throw new common_1.BadRequestException('This request has already been processed');
        }
        await this.deletionRequestRepository.update(requestId, {
            status: 'USER_APPROVED',
        });
        await this.logService.log('USER_APPROVED', deletionRequest.fileId, userId, `User approved deletion of file: ${deletionRequest.file.fileName}`);
        return { success: true, message: 'File deletion approved' };
    }
    async reject(body, req) {
        const userId = req.user.userId;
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
        if (deletionRequest.file.userId !== userId) {
            throw new common_1.BadRequestException('You can only approve/reject your own file deletion requests');
        }
        if (deletionRequest.status !== 'PENDING') {
            throw new common_1.BadRequestException('This request has already been processed');
        }
        await this.deletionRequestRepository.update(requestId, {
            status: 'USER_REJECTED',
        });
        await this.fileRecordRepository.update(deletionRequest.fileId, {
            status: 'ACTIVE',
        });
        await this.logService.log('USER_REJECTED', deletionRequest.fileId, userId, `User rejected deletion of file: ${deletionRequest.file.fileName}`);
        return { success: true, message: 'File deletion rejected' };
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Post)('approve'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER),
    (0, swagger_1.ApiBody)({ type: ApproveRejectDto }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ApproveRejectDto, Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)('reject'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER),
    (0, swagger_1.ApiBody)({ type: ApproveRejectDto }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ApproveRejectDto, Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "reject", null);
exports.UserController = UserController = __decorate([
    (0, swagger_1.ApiTags)('user'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('user'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [deletion_request_new_repository_1.DeletionRequestNewRepository,
        file_record_repository_1.FileRecordRepository,
        log_service_1.LogService])
], UserController);
//# sourceMappingURL=user.controller.js.map