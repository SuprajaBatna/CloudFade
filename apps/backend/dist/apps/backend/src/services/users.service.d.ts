import { UsersRepository } from '../repositories/users.repository';
import { UserDTO } from '@repo/shared-types';
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: UsersRepository);
    create(data: any): Promise<UserDTO>;
    findByEmail(email: string): Promise<{
        id: string;
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findOne(id: string): Promise<UserDTO | null>;
}
//# sourceMappingURL=users.service.d.ts.map