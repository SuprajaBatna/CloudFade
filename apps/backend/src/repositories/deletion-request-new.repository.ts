import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { DeletionRequestNew } from '@prisma/client';

@Injectable()
export class DeletionRequestNewRepository extends BaseRepository<DeletionRequestNew> {
    constructor(prisma: PrismaService) {
        super(prisma, (prisma as any).deletionRequestNew);
    }

    async findByFileId(fileId: string): Promise<DeletionRequestNew | null> {
        return (this.model as any).findFirst({ where: { fileId } });
    }
}