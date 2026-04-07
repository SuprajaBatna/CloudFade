import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { Approval } from '@prisma/client';
export declare class ApprovalRepository extends BaseRepository<Approval> {
    constructor(prisma: PrismaService);
    findByPolicyId(policyId: string): Promise<Approval[]>;
    findPending(): Promise<Approval[]>;
}
//# sourceMappingURL=approval.repository.d.ts.map