import { LogService } from '../services/log.service';
export declare class LogsController {
    private readonly logService;
    constructor(logService: LogService);
    getLogs(fileId?: string, userId?: string, action?: string, from?: string, to?: string): Promise<{
        id: string;
        createdAt: Date;
        action: string;
        details: string | null;
        fileId: string | null;
        userId: string | null;
    }[]>;
}
//# sourceMappingURL=logs.controller.d.ts.map