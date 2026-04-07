import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { StorageFile } from '@prisma/client';

@Injectable()
export class StorageFileRepository extends BaseRepository<StorageFile> {
    constructor(prisma: PrismaService) {
        super(prisma, (prisma as any).storageFile);
    }
}
