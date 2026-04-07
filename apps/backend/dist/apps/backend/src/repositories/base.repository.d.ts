import { PrismaService } from '../services/prisma.service';
import { IRepository } from './repository.interface';
export declare class BaseRepository<T> implements IRepository<T> {
    protected readonly prisma: PrismaService;
    protected readonly model: any;
    constructor(prisma: PrismaService, model: any);
    findAll(): Promise<T[]>;
    findMany(query: any): Promise<T[]>;
    findById(id: string): Promise<T | null>;
    create(data: any): Promise<T>;
    update(id: string, data: any): Promise<T>;
    delete(id: string): Promise<T>;
}
//# sourceMappingURL=base.repository.d.ts.map