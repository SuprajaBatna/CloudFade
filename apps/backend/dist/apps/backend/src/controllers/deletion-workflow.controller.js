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
exports.DeletionWorkflowController = void 0;
const common_1 = require("@nestjs/common");
const deletion_workflow_service_1 = require("../services/deletion-workflow.service");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
const roles_guard_1 = require("../guards/roles.guard");
const roles_decorator_1 = require("../decorators/roles.decorator");
const shared_types_1 = require("@repo/shared-types");
const swagger_1 = require("@nestjs/swagger");
let DeletionWorkflowController = class DeletionWorkflowController {
    constructor(deletionWorkflowService) {
        this.deletionWorkflowService = deletionWorkflowService;
    }
    getUserRequests(req) {
        return this.deletionWorkflowService.getUserDeletionRequests(req.user.userId);
    }
    getProviderRequests() {
        return this.deletionWorkflowService.getProviderPendingRequests();
    }
    userApprove(id, req) {
        return this.deletionWorkflowService.userApprove(id, req.user.userId);
    }
    userReject(id, req) {
        return this.deletionWorkflowService.userReject(id, req.user.userId);
    }
    providerApprove(id, req) {
        return this.deletionWorkflowService.providerApprove(id, req.user.userId);
    }
    providerReject(id, req) {
        return this.deletionWorkflowService.providerReject(id, req.user.userId);
    }
    getNotifications(req) {
        return this.deletionWorkflowService.getUserNotifications(req.user.userId);
    }
    markNotificationRead(id) {
        return this.deletionWorkflowService.markNotificationRead(id);
    }
};
exports.DeletionWorkflowController = DeletionWorkflowController;
__decorate([
    (0, common_1.Get)('requests'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER, shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "getUserRequests", null);
__decorate([
    (0, common_1.Get)('requests/provider'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.CLOUD_PROVIDER, shared_types_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "getProviderRequests", null);
__decorate([
    (0, common_1.Patch)('requests/:id/user-approve'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "userApprove", null);
__decorate([
    (0, common_1.Patch)('requests/:id/user-reject'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "userReject", null);
__decorate([
    (0, common_1.Patch)('requests/:id/provider-approve'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.CLOUD_PROVIDER, shared_types_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "providerApprove", null);
__decorate([
    (0, common_1.Patch)('requests/:id/provider-reject'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.CLOUD_PROVIDER, shared_types_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "providerReject", null);
__decorate([
    (0, common_1.Get)('notifications'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER, shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "getNotifications", null);
__decorate([
    (0, common_1.Patch)('notifications/:id/read'),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.USER, shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DeletionWorkflowController.prototype, "markNotificationRead", null);
exports.DeletionWorkflowController = DeletionWorkflowController = __decorate([
    (0, swagger_1.ApiTags)('deletion-workflow'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('deletion-workflow'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [deletion_workflow_service_1.DeletionWorkflowService])
], DeletionWorkflowController);
//# sourceMappingURL=deletion-workflow.controller.js.map