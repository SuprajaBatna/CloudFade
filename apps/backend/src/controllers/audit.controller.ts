import { Controller, Get, UseGuards, Request, Query } from '@nestjs/common';
import { AuditService } from '../services/audit.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@repo/shared-types';

@ApiTags('audit')
@ApiBearerAuth()
@Controller('audit')
@UseGuards(JwtAuthGuard)
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    @Get()
    async findAll(@Request() req) {
        // Only admins can view all logs
        if (req.user.role === UserRole.ADMIN) {
            return this.auditService.findAll();
        }
        // Users can only view their own logs
        return this.auditService.findByUser(req.user.userId);
    }
}
