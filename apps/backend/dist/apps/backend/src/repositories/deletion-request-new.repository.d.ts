import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { DeletionRequestNew } from '@prisma/client';
export declare class DeletionRequestNewRepository extends BaseRepository<DeletionRequestNew> {
    constructor(prisma: PrismaService);
    findByFileId(fileId: string): Promise<DeletionRequestNew | null>;
}
//# sourceMappingURL=deletion-request-new.repository.d.ts.map