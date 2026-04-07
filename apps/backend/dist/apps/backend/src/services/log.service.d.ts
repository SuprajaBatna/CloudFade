import { PrismaService } from './prisma.service';
export declare class LogService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    log(action: string, file_id: string | null, user_id: string | null, details: string | null): Promise<void>;
    getLogs(filter?: {
        file_id?: string;
        user_id?: string;
        action?: string;
        from?: Date;
        to?: Date;
    }): Promise<{
        id: string;
        createdAt: Date;
        action: string;
        details: string | null;
        fileId: string | null;
        userId: string | null;
    }[]>;
    getLogsByFile(file_id: string): Promise<{
        id: string;
        createdAt: Date;
        action: string;
        details: string | null;
        fileId: string | null;
        userId: string | null;
    }[]>;
    getLogsByUser(user_id: string): Promise<{
        id: string;
        createdAt: Date;
        action: string;
        details: string | null;
        fileId: string | null;
        userId: string | null;
    }[]>;
    getLogsByAction(action: string): Promise<{
        id: string;
        createdAt: Date;
        action: string;
        details: string | null;
        fileId: string | null;
        userId: string | null;
    }[]>;
}
//# sourceMappingURL=log.service.d.ts.map