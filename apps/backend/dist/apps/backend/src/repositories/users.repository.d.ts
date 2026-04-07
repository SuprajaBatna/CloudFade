import { BaseRepository } from './base.repository';
import { PrismaService } from '../services/prisma.service';
import { User } from '@prisma/client';
export declare class UsersRepository extends BaseRepository<User> {
    private readonly prismaService;
    constructor(prismaService: PrismaService);
    findByEmail(email: string): Promise<User | null>;
}
//# sourceMappingURL=users.repository.d.ts.map