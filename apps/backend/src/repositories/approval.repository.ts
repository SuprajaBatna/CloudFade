import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { Prisma, Approval } from '@prisma/client';

@Injectable()
export class ApprovalRepository extends BaseRepository<Approval> {
    constructor(prisma: PrismaService) {
        super(prisma, prisma.approval);
    }

    async findByPolicyId(policyId: string): Promise<Approval[]> {
        return this.prisma.approval.findMany({
            where: { policyId },
        });
    }

    async findPending(): Promise<Approval[]> {
        return this.prisma.approval.findMany({
            where: { status: 'PENDING' },
            include: { policy: true },
        });
    }
}
