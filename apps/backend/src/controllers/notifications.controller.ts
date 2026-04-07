import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '@repo/shared-types';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
    constructor(
        private deletionRequestRepository: DeletionRequestNewRepository,
        private fileRecordRepository: FileRecordRepository,
    ) {}

    @Get()
    @Roles(UserRole.USER, UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    async getNotifications(@Request() req) {
        const userId = req.user.userId;

        // Get deletion requests for the user
        const deletionRequests = await (this.deletionRequestRepository as any).model.findMany({
            where: { userId },
            include: {
                file: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        // Format the response with file name and status
        return deletionRequests.map(request => ({
            id: request.id,
            fileName: request.file.fileName,
            status: request.status,
            reason: request.reason,
            createdAt: request.createdAt,
        }));
    }
}