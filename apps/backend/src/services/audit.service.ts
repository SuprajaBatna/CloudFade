import { Injectable } from '@nestjs/common';
import { AuditRepository } from '../repositories/audit.repository';
import { CreateAuditLogDto } from '@repo/shared-types';

@Injectable()
export class AuditService {
    constructor(private readonly auditRepository: AuditRepository) { }

    async create(createAuditLogDto: CreateAuditLogDto) {
        return this.auditRepository.create({
            action: createAuditLogDto.action,
            details: createAuditLogDto.details,
            performedBy: createAuditLogDto.performedBy,
            resourceId: createAuditLogDto.resourceId,
        });
    }

    async findAll() {
        return this.auditRepository.findAll();
    }

    async findByUser(userId: string) {
        return this.auditRepository.findByUser(userId);
    }
}
