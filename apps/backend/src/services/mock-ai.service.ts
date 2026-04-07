import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MockAIService {
    private readonly logger = new Logger(MockAIService.name);

    private patterns = [
        "Security protocol 4.1: Removing legacy debug dumps to prevent potential data leakage.",
        "Storage Optimization: Purging session logs older than 30 days as per data retention policy.",
        "GDPR Compliance: Removing identifiable user records after the mandatory 5-year retention period.",
        "Cost Governance: Deleting orphaned temporary build artifacts to reduce unnecessary S3 costs.",
        "Redundancy Purge: Removing deprecated system snapshots following the migration to v2.0."
    ];

    async generateExplanation(resourceName: string, policyName: string): Promise<string> {
        this.logger.log(`Generating AI explanation for ${resourceName} under policy ${policyName}`);

        // Pick a pattern based on the policy or resource name, or just random
        const index = Math.abs(resourceName.length + policyName.length) % this.patterns.length;
        const baseReason = this.patterns[index];

        return `[AI Insight] ${baseReason} (Resource: ${resourceName}, Policy: ${policyName})`;
    }
}
