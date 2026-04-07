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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateApprovalDto = exports.CreateApprovalDto = exports.CreateAuditLogDto = exports.NotificationStatus = exports.DeletionDecision = exports.DeletionRequestStatus = exports.DeletionStatus = exports.ApprovalStatus = exports.CloudProvider = exports.PolicyStatus = exports.UserRole = void 0;
const class_validator_1 = require("class-validator");
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["USER"] = "USER";
    UserRole["AUDITOR"] = "AUDITOR";
    UserRole["CLOUD_PROVIDER"] = "CLOUD_PROVIDER";
})(UserRole || (exports.UserRole = UserRole = {}));
var PolicyStatus;
(function (PolicyStatus) {
    PolicyStatus["ACTIVE"] = "ACTIVE";
    PolicyStatus["INACTIVE"] = "INACTIVE";
    PolicyStatus["ARCHIVED"] = "ARCHIVED";
    PolicyStatus["DRAFT"] = "DRAFT";
})(PolicyStatus || (exports.PolicyStatus = PolicyStatus = {}));
var CloudProvider;
(function (CloudProvider) {
    CloudProvider["AWS"] = "AWS";
    CloudProvider["AZURE"] = "AZURE";
    CloudProvider["GCP"] = "GCP";
})(CloudProvider || (exports.CloudProvider = CloudProvider = {}));
var ApprovalStatus;
(function (ApprovalStatus) {
    ApprovalStatus["PENDING"] = "PENDING";
    ApprovalStatus["APPROVED"] = "APPROVED";
    ApprovalStatus["REJECTED"] = "REJECTED";
})(ApprovalStatus || (exports.ApprovalStatus = ApprovalStatus = {}));
var DeletionStatus;
(function (DeletionStatus) {
    DeletionStatus["PENDING"] = "PENDING";
    DeletionStatus["RUNNING"] = "RUNNING";
    DeletionStatus["COMPLETED"] = "COMPLETED";
    DeletionStatus["FAILED"] = "FAILED";
})(DeletionStatus || (exports.DeletionStatus = DeletionStatus = {}));
var DeletionRequestStatus;
(function (DeletionRequestStatus) {
    DeletionRequestStatus["PENDING"] = "PENDING";
    DeletionRequestStatus["USER_APPROVED"] = "USER_APPROVED";
    DeletionRequestStatus["USER_REJECTED"] = "USER_REJECTED";
    DeletionRequestStatus["PROVIDER_APPROVED"] = "PROVIDER_APPROVED";
    DeletionRequestStatus["PROVIDER_REJECTED"] = "PROVIDER_REJECTED";
    DeletionRequestStatus["CANCELLED"] = "CANCELLED";
    DeletionRequestStatus["DELETED"] = "DELETED";
})(DeletionRequestStatus || (exports.DeletionRequestStatus = DeletionRequestStatus = {}));
var DeletionDecision;
(function (DeletionDecision) {
    DeletionDecision["APPROVED"] = "APPROVED";
    DeletionDecision["REJECTED"] = "REJECTED";
})(DeletionDecision || (exports.DeletionDecision = DeletionDecision = {}));
var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["UNREAD"] = "UNREAD";
    NotificationStatus["READ"] = "READ";
})(NotificationStatus || (exports.NotificationStatus = NotificationStatus = {}));
class CreateAuditLogDto {
}
exports.CreateAuditLogDto = CreateAuditLogDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditLogDto.prototype, "action", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditLogDto.prototype, "details", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAuditLogDto.prototype, "performedBy", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAuditLogDto.prototype, "resourceId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateAuditLogDto.prototype, "aiInsight", void 0);
class CreateApprovalDto {
}
exports.CreateApprovalDto = CreateApprovalDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApprovalDto.prototype, "policyId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApprovalDto.prototype, "requestedBy", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(ApprovalStatus),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateApprovalDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateApprovalDto.prototype, "comments", void 0);
class UpdateApprovalDto {
}
exports.UpdateApprovalDto = UpdateApprovalDto;
__decorate([
    (0, class_validator_1.IsEnum)(ApprovalStatus),
    __metadata("design:type", String)
], UpdateApprovalDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateApprovalDto.prototype, "approvedBy", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateApprovalDto.prototype, "comments", void 0);
//# sourceMappingURL=index.js.map