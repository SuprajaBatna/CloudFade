import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { Log } from '@prisma/client';

@Injectable()
export class LogRepository extends BaseRepository<Log> {
    constructor(prisma: PrismaService) {
        super(prisma, (prisma as any).log);
    }
}