import { PolicyService } from '../services/policy.service';
import { PrismaService } from '../services/prisma.service';
import { Queue } from 'bullmq';
import { PolicyDTO } from '@repo/shared-types';
export declare class PolicyController {
    private readonly policyService;
    private readonly prisma;
    private expiryQueue;
    constructor(policyService: PolicyService, prisma: PrismaService, expiryQueue: Queue);
    mockPolicies(req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    testEndpoint(req: any): {
        success: boolean;
        message: string;
    };
    seedDefaults(): Promise<{
        success: boolean;
        message: string;
        policies: any[];
    }>;
    create(createPolicyDto: any, req: any): Promise<PolicyDTO>;
    findAll(): Promise<PolicyDTO[]>;
    findOne(id: string): Promise<PolicyDTO>;
    update(id: string, updatePolicyDto: any): Promise<PolicyDTO>;
    remove(id: string): Promise<PolicyDTO>;
}
//# sourceMappingURL=policy.controller.d.ts.map