import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { Policy } from '@prisma/client';

@Injectable()
export class PolicyRepository extends BaseRepository<Policy> {
    constructor(private readonly prismaService: PrismaService) {
        super(prismaService, prismaService.policy);
    }

    async findByCreator(userId: string): Promise<Policy[]> {
        return this.prismaService.policy.findMany({ where: { createdBy: userId } });
    }
}
