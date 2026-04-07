import { DeletionWorkflowService } from '../services/deletion-workflow.service';
export declare class DeletionWorkflowController {
    private readonly deletionWorkflowService;
    constructor(deletionWorkflowService: DeletionWorkflowService);
    getUserRequests(req: any): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }[]>;
    getProviderRequests(): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }[]>;
    userApprove(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    userReject(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    providerApprove(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    providerReject(id: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DeletionRequestStatusNew;
        fileId: string;
        userId: string;
        reason: string | null;
    }>;
    getNotifications(req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        userId: string;
        message: string;
        deletionRequestId: string | null;
    }[]>;
    markNotificationRead(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.NotificationStatus;
        userId: string;
        message: string;
        deletionRequestId: string | null;
    }>;
}
//# sourceMappingURL=deletion-workflow.controller.d.ts.map