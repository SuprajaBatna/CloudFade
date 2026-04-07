import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { AuditLog } from '@prisma/client';
export declare class AuditRepository extends BaseRepository<AuditLog> {
    constructor(prisma: PrismaService);
    findByUser(userId: string): Promise<AuditLog[]>;
    findByResource(resourceId: string): Promise<AuditLog[]>;
}
//# sourceMappingURL=audit.repository.d.ts.map