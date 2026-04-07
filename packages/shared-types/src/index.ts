import { IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';

export enum UserRole {
    ADMIN = 'ADMIN',
    USER = 'USER',
    AUDITOR = 'AUDITOR',
    CLOUD_PROVIDER = 'CLOUD_PROVIDER',
}

export enum PolicyStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    ARCHIVED = 'ARCHIVED',
    DRAFT = 'DRAFT',
}

export enum CloudProvider {
    AWS = 'AWS',
    AZURE = 'AZURE',
    GCP = 'GCP',
}

export enum ApprovalStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

export enum DeletionStatus {
    PENDING = 'PENDING',
    RUNNING = 'RUNNING',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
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

export enum DeletionRequestStatus {
    PENDING = 'PENDING',
    USER_APPROVED = 'USER_APPROVED',
    USER_REJECTED = 'USER_REJECTED',
    PROVIDER_APPROVED = 'PROVIDER_APPROVED',
    PROVIDER_REJECTED = 'PROVIDER_REJECTED',
    CANCELLED = 'CANCELLED',
    DELETED = 'DELETED',
}

export enum DeletionDecision {
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

export enum NotificationStatus {
    UNREAD = 'UNREAD',
    READ = 'READ',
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

export class CreateAuditLogDto {
    @IsString()
    action!: string;

    @IsString()
    details!: string;

    @IsString()
    performedBy!: string;

    @IsString()
    @IsOptional()
    resourceId?: string;

    @IsString()
    @IsOptional()
    aiInsight?: string;
}

export class CreateApprovalDto {
    @IsString()
    policyId!: string;

    @IsString()
    requestedBy!: string;

    @IsEnum(ApprovalStatus)
    @IsOptional()
    status?: ApprovalStatus;

    @IsString()
    @IsOptional()
    comments?: string;
}

export class UpdateApprovalDto {
    @IsEnum(ApprovalStatus)
    status!: ApprovalStatus;

    @IsString()
    @IsOptional()
    approvedBy?: string;

    @IsString()
    @IsOptional()
    comments?: string;
}
