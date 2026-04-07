"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var MockAIService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockAIService = void 0;
const common_1 = require("@nestjs/common");
let MockAIService = MockAIService_1 = class MockAIService {
    constructor() {
        this.logger = new common_1.Logger(MockAIService_1.name);
        this.patterns = [
            "Security protocol 4.1: Removing legacy debug dumps to prevent potential data leakage.",
            "Storage Optimization: Purging session logs older than 30 days as per data retention policy.",
            "GDPR Compliance: Removing identifiable user records after the mandatory 5-year retention period.",
            "Cost Governance: Deleting orphaned temporary build artifacts to reduce unnecessary S3 costs.",
            "Redundancy Purge: Removing deprecated system snapshots following the migration to v2.0."
        ];
    }
    async generateExplanation(resourceName, policyName) {
        this.logger.log(`Generating AI explanation for ${resourceName} under policy ${policyName}`);
        const index = Math.abs(resourceName.length + policyName.length) % this.patterns.length;
        const baseReason = this.patterns[index];
        return `[AI Insight] ${baseReason} (Resource: ${resourceName}, Policy: ${policyName})`;
    }
};
exports.MockAIService = MockAIService;
exports.MockAIService = MockAIService = MockAIService_1 = __decorate([
    (0, common_1.Injectable)()
], MockAIService);
//# sourceMappingURL=mock-ai.service.js.map