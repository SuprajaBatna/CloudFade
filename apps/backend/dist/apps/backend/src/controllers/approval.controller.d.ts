import { ApprovalService } from '../services/approval.service';
import { CreateApprovalDto, UpdateApprovalDto } from '@repo/shared-types';
export declare class ApprovalController {
    private readonly approvalService;
    constructor(approvalService: ApprovalService);
    create(createApprovalDto: CreateApprovalDto, req: any): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }>;
    findAll(): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }[]>;
    findPending(): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }>;
    update(id: string, updateApprovalDto: UpdateApprovalDto, req: any): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }>;
}
//# sourceMappingURL=approval.controller.d.ts.map