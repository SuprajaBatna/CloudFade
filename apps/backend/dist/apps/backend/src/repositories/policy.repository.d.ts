import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { Policy } from '@prisma/client';
export declare class PolicyRepository extends BaseRepository<Policy> {
    private readonly prismaService;
    constructor(prismaService: PrismaService);
    findByCreator(userId: string): Promise<Policy[]>;
}
//# sourceMappingURL=policy.repository.d.ts.map