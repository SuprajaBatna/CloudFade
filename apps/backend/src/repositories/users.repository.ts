import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
    constructor(private readonly prismaService: PrismaService) {
        super(prismaService, prismaService.user); // Pass the delegate
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.prismaService.user.findUnique({ where: { email } });
    }
}
