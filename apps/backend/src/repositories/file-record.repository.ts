import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { FileRecord } from '@prisma/client';

@Injectable()
export class FileRecordRepository extends BaseRepository<FileRecord> {
    constructor(prisma: PrismaService) {
        super(prisma, (prisma as any).fileRecord);
    }

    async findByS3Key(s3Key: string): Promise<FileRecord | null> {
        return this.model.findFirst({ where: { s3Key } });
    }
}