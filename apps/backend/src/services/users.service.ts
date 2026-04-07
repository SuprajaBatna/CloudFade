import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../repositories/users.repository';
import { UserDTO, UserRole } from '@repo/shared-types';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) { }

    async create(data: any): Promise<UserDTO> {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        let firstName = data.firstName || '';
        let lastName = data.lastName || '';
        
        if (data.name) {
            const parts = data.name.trim().split(' ');
            firstName = parts[0];
            lastName = parts.slice(1).join(' ');
        }

        const user = await this.usersRepository.create({
            email: data.email,
            firstName,
            lastName,
            password: hashedPassword,
            role: data.role || UserRole.USER,
        });
        const { password, ...result } = user;
        return result as any; // Cast to DTO
    }

    async findByEmail(email: string) {
        return this.usersRepository.findByEmail(email);
    }

    async findOne(id: string): Promise<UserDTO | null> {
        const user = await this.usersRepository.findById(id);
        if (!user) return null;
        const { password, ...result } = user;
        return result as any;
    }
}
