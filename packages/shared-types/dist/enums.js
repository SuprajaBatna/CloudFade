"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeletionStatus = exports.ApprovalStatus = exports.CloudProvider = exports.PolicyStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["USER"] = "USER";
    UserRole["AUDITOR"] = "AUDITOR";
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
