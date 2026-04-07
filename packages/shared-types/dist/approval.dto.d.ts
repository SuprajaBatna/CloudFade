import { ApprovalStatus } from './enums';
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
//# sourceMappingURL=approval.dto.d.ts.map