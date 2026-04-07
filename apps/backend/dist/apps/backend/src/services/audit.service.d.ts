import { AuditRepository } from '../repositories/audit.repository';
import { CreateAuditLogDto } from '@repo/shared-types';
export declare class AuditService {
    private readonly auditRepository;
    constructor(auditRepository: AuditRepository);
    create(createAuditLogDto: CreateAuditLogDto): Promise<{
        id: string;
        action: string;
        details: string;
        performedBy: string;
        resourceId: string | null;
        aiInsight: string | null;
        timestamp: Date;
    }>;
    findAll(): Promise<{
        id: string;
        action: string;
        details: string;
        performedBy: string;
        resourceId: string | null;
        aiInsight: string | null;
        timestamp: Date;
    }[]>;
    findByUser(userId: string): Promise<{
        id: string;
        action: string;
        details: string;
        performedBy: string;
        resourceId: string | null;
        aiInsight: string | null;
        timestamp: Date;
    }[]>;
}
//# sourceMappingURL=audit.service.d.ts.map