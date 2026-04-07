import { ApprovalRepository } from '../repositories/approval.repository';
import { CreateApprovalDto, UpdateApprovalDto } from '@repo/shared-types';
export declare class ApprovalService {
    private readonly approvalRepository;
    constructor(approvalRepository: ApprovalRepository);
    create(createApprovalDto: CreateApprovalDto): Promise<{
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
    update(id: string, updateApprovalDto: UpdateApprovalDto): Promise<{
        id: string;
        policyId: string;
        requestedBy: string;
        status: import(".prisma/client").$Enums.ApprovalStatus;
        comments: string | null;
        approvedBy: string | null;
        requestedAt: Date;
        actionedAt: Date | null;
    }>;
    delete(id: string): Promise<{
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
//# sourceMappingURL=approval.service.d.ts.map