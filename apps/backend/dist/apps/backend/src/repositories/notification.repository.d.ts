import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { Notification } from '@prisma/client';
export declare class NotificationRepository extends BaseRepository<Notification> {
    constructor(prisma: PrismaService);
    findByUserId(userId: string): Promise<Notification[]>;
}
//# sourceMappingURL=notification.repository.d.ts.map