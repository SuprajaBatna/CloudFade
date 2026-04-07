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
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
const roles_guard_1 = require("../guards/roles.guard");
const roles_decorator_1 = require("../decorators/roles.decorator");
const shared_types_1 = require("@repo/shared-types");
const swagger_1 = require("@nestjs/swagger");
const deletion_request_new_repository_1 = require("../repositories/deletion-request-new.repository");
const file_record_repository_1 = require("../repositories/file-record.repository");
let NotificationsController = class NotificationsController {
    constructor(deletionRequestRepository, fileRecordRepository) {
        this.deletionRequestRepository = deletionRequestRepository;
        this.fileRecordRepository = fileRecordRepository;
    }
    async getNotifications(req) {
        const userId = req.user.userId;
        const deletionRequests = await this.deletionRequestRepository.model.findMany({
            where: { userId },
            include: {
                file: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return deletionRequests.map(request => ({
            id: request.id,
            fileName: request.file.fileName,
            status: request.status,
            reason: request.reason,
            createdAt: request.createdAt,
        }));
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER, shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "getNotifications", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, swagger_1.ApiTags)('notifications'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('notifications'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [deletion_request_new_repository_1.DeletionRequestNewRepository,
        file_record_repository_1.FileRecordRepository])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map