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
exports.PolicyController = void 0;
const common_1 = require("@nestjs/common");
const policy_service_1 = require("../services/policy.service");
const prisma_service_1 = require("../services/prisma.service");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../guards/jwt-auth.guard");
const roles_guard_1 = require("../guards/roles.guard");
const roles_decorator_1 = require("../decorators/roles.decorator");
const shared_types_1 = require("@repo/shared-types");
let PolicyController = class PolicyController {
    constructor(policyService, prisma, expiryQueue) {
        this.policyService = policyService;
        this.prisma = prisma;
        this.expiryQueue = expiryQueue;
        console.log('PolicyController instantiated');
    }
    async mockPolicies(req) {
        const mockPolicies = [
            { name: 'S3 Unencrypted Object Retention', description: 'Automatically deletes unencrypted objects after a grace period.', provider: shared_types_1.CloudProvider.AWS, status: shared_types_1.PolicyStatus.ACTIVE, rules: { type: 'RETAIN', days: 0 } },
            { name: 'EC2 Orphaned Snapshot Cleanup', description: 'Removes old snapshots that are no longer associated with AMIs.', provider: shared_types_1.CloudProvider.AWS, status: shared_types_1.PolicyStatus.ACTIVE, rules: { type: 'DELETE', unusedDays: 30 } },
            { name: 'IAM Inactive User Key Rotation', description: 'Deactivates access keys not used for 90 days.', provider: shared_types_1.CloudProvider.AWS, status: shared_types_1.PolicyStatus.ACTIVE, rules: { type: 'DEACTIVATE', days: 90 } }
        ];
        for (const mp of mockPolicies) {
            const policy = await this.policyService.create(Object.assign(Object.assign({}, mp), { createdBy: req.user.userId }));
            const expiryDate = new Date(Date.now() + 2 * 60 * 1000);
            await this.prisma.expiryMetadata.create({
                data: {
                    policyId: policy.id,
                    expiryDate,
                    autoDelete: true,
                    resourceId: `mock-aws-resource/policies/${policy.id}`
                }
            });
            await this.expiryQueue.add('expire-policy', { policyId: policy.id, resourceId: `mock-aws-resource/policies/${policy.id}` }, { delay: 2 * 60 * 1000, jobId: `expire-${policy.id}` });
        }
        return { success: true, message: 'Mock AWS policies generated with 2-minute auto-deletion.' };
    }
    testEndpoint(req) {
        return { success: true, message: 'Test endpoint working.' };
    }
    async seedDefaults() {
        const defaultPolicies = [
            {
                name: 'S3 Unencrypted Object Retention',
                description: 'Automatically deletes unencrypted S3 objects after a grace period.',
                provider: shared_types_1.CloudProvider.AWS,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'RETAIN', days: 7 }
            },
            {
                name: 'EC2 Orphaned Snapshot Cleanup',
                description: 'Removes old EBS snapshots that are no longer associated with AMIs.',
                provider: shared_types_1.CloudProvider.AWS,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'DELETE', unusedDays: 30 }
            },
            {
                name: 'IAM Inactive User Key Rotation',
                description: 'Deactivates access keys not used for 90 days.',
                provider: shared_types_1.CloudProvider.AWS,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'DEACTIVATE', days: 90 }
            },
            {
                name: 'RDS Unencrypted Database Cleanup',
                description: 'Identifies and flags unencrypted RDS instances.',
                provider: shared_types_1.CloudProvider.AWS,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'FLAG', severity: 'HIGH' }
            },
            {
                name: 'GCS Public Bucket Detection',
                description: 'Detects GCS buckets with public access permissions.',
                provider: shared_types_1.CloudProvider.GCP,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'FLAG', severity: 'CRITICAL' }
            },
            {
                name: 'Compute Engine Disk Cleanup',
                description: 'Removes unattached persistent disks older than 30 days.',
                provider: shared_types_1.CloudProvider.GCP,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'DELETE', unusedDays: 30 }
            },
            {
                name: 'BigQuery Dataset Encryption',
                description: 'Ensures all BigQuery datasets have encryption enabled.',
                provider: shared_types_1.CloudProvider.GCP,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'ENCRYPT', algorithm: 'AES256' }
            },
            {
                name: 'Storage Account Encryption',
                description: 'Ensures all Azure Storage accounts have encryption enabled.',
                provider: shared_types_1.CloudProvider.AZURE,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'ENCRYPT', algorithm: 'AES256' }
            },
            {
                name: 'VM Disk Cleanup',
                description: 'Removes unattached managed disks older than 45 days.',
                provider: shared_types_1.CloudProvider.AZURE,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'DELETE', unusedDays: 45 }
            },
            {
                name: 'Key Vault Access Policies',
                description: 'Ensures proper access policies are set for Key Vaults.',
                provider: shared_types_1.CloudProvider.AZURE,
                status: shared_types_1.PolicyStatus.ACTIVE,
                rules: { type: 'VALIDATE', requiredPermissions: ['get', 'list'] }
            }
        ];
        const createdPolicies = [];
        for (const policyData of defaultPolicies) {
            try {
                const policy = await this.policyService.create(Object.assign(Object.assign({}, policyData), { createdBy: 'system' }));
                createdPolicies.push(policy);
            }
            catch (error) {
                console.error(`Failed to create policy ${policyData.name}:`, error);
            }
        }
        return {
            success: true,
            message: `Successfully seeded ${createdPolicies.length} default policies`,
            policies: createdPolicies
        };
    }
    async create(createPolicyDto, req) {
        return this.policyService.create(Object.assign(Object.assign({}, createPolicyDto), { createdBy: req.user.userId }));
    }
    async findAll() {
        return this.policyService.findAll();
    }
    async findOne(id) {
        return this.policyService.findOne(id);
    }
    async update(id, updatePolicyDto) {
        return this.policyService.update(id, updatePolicyDto);
    }
    async remove(id) {
        return this.policyService.delete(id);
    }
};
exports.PolicyController = PolicyController;
__decorate([
    (0, common_1.Post)('mock'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "mockPolicies", null);
__decorate([
    (0, common_1.Post)('test'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PolicyController.prototype, "testEndpoint", null);
__decorate([
    (0, common_1.Post)('seed-defaults'),
    (0, common_1.UseGuards)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "seedDefaults", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(shared_types_1.UserRole.ADMIN, shared_types_1.UserRole.CLOUD_PROVIDER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PolicyController.prototype, "remove", null);
exports.PolicyController = PolicyController = __decorate([
    (0, swagger_1.ApiTags)('policies'),
    (0, common_1.Controller)('policies'),
    __param(2, (0, bullmq_1.InjectQueue)('expiry')),
    __metadata("design:paramtypes", [policy_service_1.PolicyService,
        prisma_service_1.PrismaService,
        bullmq_2.Queue])
], PolicyController);
//# sourceMappingURL=policy.controller.js.map