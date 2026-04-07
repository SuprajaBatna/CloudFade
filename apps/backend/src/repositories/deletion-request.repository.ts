import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { DeletionRequest } from '@prisma/client';

@Injectable()
export class DeletionRequestRepository extends BaseRepository<DeletionRequest> {
    constructor(prisma: PrismaService) {
        super(prisma, (prisma as any).deletionRequest);
    }

    async findByFileId(fileId: string): Promise<DeletionRequest | null> {
        return (this.model as any).findFirst({ where: { fileId } });
    }

    async findMany(query: any): Promise<DeletionRequest[]> {
        return (this.model as any).findMany(query);
    }

    async findPendingRequests(): Promise<DeletionRequest[]> {
        return (this.model as any).findMany({
            where: { status: 'PENDING' },
            include: { file: true },
        });
    }
}
