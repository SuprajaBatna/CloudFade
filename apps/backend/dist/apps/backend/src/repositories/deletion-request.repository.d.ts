import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { DeletionRequest } from '@prisma/client';
export declare class DeletionRequestRepository extends BaseRepository<DeletionRequest> {
    constructor(prisma: PrismaService);
    findByFileId(fileId: string): Promise<DeletionRequest | null>;
    findMany(query: any): Promise<DeletionRequest[]>;
    findPendingRequests(): Promise<DeletionRequest[]>;
}
//# sourceMappingURL=deletion-request.repository.d.ts.map