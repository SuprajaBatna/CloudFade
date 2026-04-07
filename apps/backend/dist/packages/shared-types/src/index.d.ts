export declare enum UserRole {
    ADMIN = "ADMIN",
    USER = "USER",
    AUDITOR = "AUDITOR",
    CLOUD_PROVIDER = "CLOUD_PROVIDER"
}
export declare enum PolicyStatus {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    ARCHIVED = "ARCHIVED",
    DRAFT = "DRAFT"
}
export declare enum CloudProvider {
    AWS = "AWS",
    AZURE = "AZURE",
    GCP = "GCP"
}
export declare enum ApprovalStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare enum DeletionStatus {
    PENDING = "PENDING",
    RUNNING = "RUNNING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED"
}
export interface UserDTO {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
}
export interface PolicyDTO {
    id: string;
    name: string;
    description?: string;
    provider: CloudProvider;
    status: PolicyStatus;
    rules: Record<string, any>;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
    expiryDate?: Date;
}
export interface ApprovalDTO {
    id: string;
    policyId: string;
    requestedBy: string;
    approvedBy?: string;
    status: ApprovalStatus;
    comments?: string;
    requestedAt: Date;
    actionedAt?: Date;
}
export interface AuditLogDTO {
    id: string;
    action: string;
    details: string;
    performedBy: string;
    timestamp: Date;
    resourceId?: string;
    aiInsight?: string;
}
export interface LogDTO {
    id: string;
    action: string;
    fileId?: string;
    userId?: string;
    details?: string;
    createdAt: Date;
}
export interface FileInfo {
    name: string;
    size: number;
    lastModified: Date;
    provider: CloudProvider;
}
export interface ExpiryMetadataDTO {
    id: string;
    policyId: string;
    expiryDate: Date;
    autoDelete: boolean;
    notificationSent: boolean;
    resourceId: string;
}
export declare enum DeletionRequestStatus {
    PENDING = "PENDING",
    USER_APPROVED = "USER_APPROVED",
    USER_REJECTED = "USER_REJECTED",
    PROVIDER_APPROVED = "PROVIDER_APPROVED",
    PROVIDER_REJECTED = "PROVIDER_REJECTED",
    CANCELLED = "CANCELLED",
    DELETED = "DELETED"
}
export declare enum DeletionDecision {
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare enum NotificationStatus {
    UNREAD = "UNREAD",
    READ = "READ"
}
export interface DeletionRequestDTO {
    id: string;
    fileId: string;
    policyId?: string;
    userId: string;
    status: DeletionRequestStatus;
    userDecision?: DeletionDecision;
    providerDecision?: DeletionDecision;
    explanation?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface NotificationDTO {
    id: string;
    userId: string;
    message: string;
    deletionRequestId?: string;
    status: NotificationStatus;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateAuditLogDto {
    action: string;
    details: string;
    performedBy: string;
    resourceId?: string;
    aiInsight?: string;
}
export declare class CreateApprovalDto {
    policyId: string;
    requestedBy: string;
    status?: ApprovalStatus;
    comments?: string;
}
export declare class UpdateApprovalDto {
    status: ApprovalStatus;
    approvedBy?: string;
    comments?: string;
}
//# sourceMappingURL=index.d.ts.map