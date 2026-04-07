import { AuditService } from '../services/audit.service';
export declare class AuditController {
    private readonly auditService;
    constructor(auditService: AuditService);
    findAll(req: any): Promise<{
        id: string;
        action: string;
        details: string;
        performedBy: string;
        resourceId: string | null;
        aiInsight: string | null;
        timestamp: Date;
    }[]>;
}
//# sourceMappingURL=audit.controller.d.ts.map