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
exports.ExpiryProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const policy_service_1 = require("../services/policy.service");
const audit_service_1 = require("../services/audit.service");
const shared_types_1 = require("@repo/shared-types");
const mock_s3_service_1 = require("../services/mock-s3.service");
const mock_ai_service_1 = require("../services/mock-ai.service");
const prisma_service_1 = require("../services/prisma.service");
const deletion_gateway_1 = require("../gateways/deletion.gateway");
let ExpiryProcessor = class ExpiryProcessor extends bullmq_1.WorkerHost {
    constructor(policyService, auditService, s3Service, aiService, prisma, deletionGateway) {
        super();
        this.policyService = policyService;
        this.auditService = auditService;
        this.s3Service = s3Service;
        this.aiService = aiService;
        this.prisma = prisma;
        this.deletionGateway = deletionGateway;
    }
    async process(job) {
        const { policyId, resourceId } = job.data;
        console.log(`Processing expiry for policy ${policyId}`);
        this.deletionGateway.emitDeletionProgress({
            policyId,
            resourceId: resourceId || 'Analyzing...',
            progress: 10,
            status: 'ANALYZING',
        });
        const policy = await this.policyService.findOne(policyId);
        if (!policy)
            return { error: 'Policy not found' };
        const aiInsight = await this.aiService.generateExplanation(resourceId || 'Unknown Resource', policy.name);
        this.deletionGateway.emitDeletionProgress({
            policyId,
            resourceId: resourceId || 'Cloud Resource',
            progress: 40,
            status: 'DELETING',
            aiInsight,
        });
        if (resourceId) {
            const [bucket, ...keyParts] = resourceId.split('/');
            const key = keyParts.join('/');
            if (key) {
                await this.s3Service.deleteObject(bucket, key);
            }
            else {
                const objects = await this.s3Service.listObjects(bucket);
                await this.s3Service.deleteMultipleObjects(bucket, objects.map(o => o.key));
            }
        }
        this.deletionGateway.emitDeletionProgress({
            policyId,
            resourceId: resourceId || 'Cloud Resource',
            progress: 100,
            status: 'COMPLETED',
            aiInsight,
        });
        await this.policyService.update(policyId, { status: shared_types_1.PolicyStatus.ARCHIVED });
        await this.auditService.create({
            action: 'POLICY_EXPIRED_DATA_DELETED',
            details: `Automated deletion completed for ${resourceId}. ${aiInsight}`,
            performedBy: 'SYSTEM',
            resourceId: policyId,
            aiInsight: aiInsight
        });
        return { status: 'expired', aiInsight };
    }
};
exports.ExpiryProcessor = ExpiryProcessor;
exports.ExpiryProcessor = ExpiryProcessor = __decorate([
    (0, bullmq_1.Processor)('expiry'),
    __metadata("design:paramtypes", [policy_service_1.PolicyService,
        audit_service_1.AuditService,
        mock_s3_service_1.MockS3Service,
        mock_ai_service_1.MockAIService,
        prisma_service_1.PrismaService,
        deletion_gateway_1.DeletionGateway])
], ExpiryProcessor);
//# sourceMappingURL=expiry.processor.js.map