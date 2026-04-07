import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { AuditLog, Prisma } from '@prisma/client';

@Injectable()
export class AuditRepository extends BaseRepository<AuditLog> {
    constructor(prisma: PrismaService) {
        super(prisma, prisma.auditLog);
    }

    async findByUser(userId: string): Promise<AuditLog[]> {
        return this.prisma.auditLog.findMany({
            where: { performedBy: userId },
            orderBy: { timestamp: 'desc' },
        });
    }

    async findByResource(resourceId: string): Promise<AuditLog[]> {
        return this.prisma.auditLog.findMany({
            where: { resourceId },
            orderBy: { timestamp: 'desc' },
        });
    }
}
