import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { IRepository } from './repository.interface';

@Injectable()
export class BaseRepository<T> implements IRepository<T> {
    constructor(
        protected readonly prisma: PrismaService,
        protected readonly model: any, // Prisma Delegate
    ) { }

    async findAll(): Promise<T[]> {
        return this.model.findMany();
    }

    async findMany(query: any): Promise<T[]> {
        return this.model.findMany(query);
    }

    async findById(id: string): Promise<T | null> {
        return this.model.findUnique({ where: { id } });
    }

    async create(data: any): Promise<T> {
        return this.model.create({ data });
    }

    async update(id: string, data: any): Promise<T> {
        return this.model.update({ where: { id }, data });
    }

    async delete(id: string): Promise<T> {
        return this.model.delete({ where: { id } });
    }
}
