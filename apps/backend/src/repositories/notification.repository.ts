import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { Notification } from '@prisma/client';

@Injectable()
export class NotificationRepository extends BaseRepository<Notification> {
    constructor(prisma: PrismaService) {
        super(prisma, (prisma as any).notification);
    }

    async findByUserId(userId: string): Promise<Notification[]> {
        return (this.model as any).findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
}
