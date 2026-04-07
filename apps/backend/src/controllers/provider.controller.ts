import { Controller, Get, Post, Body, Request, UseGuards, BadRequestException } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '@repo/shared-types';
import { ApiTags, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { LogService } from '../services/log.service';

class ProviderActionDto {
    requestId: string;
}

@ApiTags('provider')
@ApiBearerAuth()
@Controller('provider')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProviderController {
    constructor(
        private deletionRequestRepository: DeletionRequestNewRepository,
        private fileRecordRepository: FileRecordRepository,
        private logService: LogService,
    ) {}

    @Get('requests')
    @Roles(UserRole.CLOUD_PROVIDER, UserRole.ADMIN)
    async getRequests() {
        // Get all deletion requests that have been approved by users
        const requests = await (this.deletionRequestRepository as any).model.findMany({
            where: { status: 'USER_APPROVED' },
            include: {
                file: true,
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Format the response
        return requests.map(request => ({
            id: request.id,
            fileName: request.file.fileName,
            fileId: request.fileId,
            userId: request.userId,
            userEmail: request.user.email,
            userName: `${request.user.firstName} ${request.user.lastName}`,
            status: request.status,
            reason: request.reason,
            createdAt: request.createdAt,
        }));
    }

    @Post('approve')
    @Roles(UserRole.CLOUD_PROVIDER, UserRole.ADMIN)
    @ApiBody({ type: ProviderActionDto })
    async approve(@Body() body: ProviderActionDto, @Request() req) {
        const providerId = req.user.userId;
        const { requestId } = body;

        if (!requestId) {
            throw new BadRequestException('requestId is required');
        }

        // Get the deletion request
        const deletionRequest = await (this.deletionRequestRepository as any).model.findUnique({
            where: { id: requestId },
            include: { file: true },
        });

        if (!deletionRequest) {
            throw new BadRequestException('Deletion request not found');
        }

        // Check if request is USER_APPROVED
        if (deletionRequest.status !== 'USER_APPROVED') {
            throw new BadRequestException('This request must be approved by user first');
        }

        // Update deletion request status
        await this.deletionRequestRepository.update(requestId, {
            status: 'PROVIDER_APPROVED',
        });

        // Insert log
        await this.logService.log('PROVIDER_APPROVED', deletionRequest.fileId, providerId, `Provider approved deletion of file: ${deletionRequest.file.fileName}`);

        return { success: true, message: 'File deletion approved by provider' };
    }

    @Post('reject')
    @Roles(UserRole.CLOUD_PROVIDER, UserRole.ADMIN)
    @ApiBody({ type: ProviderActionDto })
    async reject(@Body() body: ProviderActionDto, @Request() req) {
        const providerId = req.user.userId;
        const { requestId } = body;

        if (!requestId) {
            throw new BadRequestException('requestId is required');
        }

        // Get the deletion request
        const deletionRequest = await (this.deletionRequestRepository as any).model.findUnique({
            where: { id: requestId },
            include: { file: true },
        });

        if (!deletionRequest) {
            throw new BadRequestException('Deletion request not found');
        }

        // Check if request is USER_APPROVED
        if (deletionRequest.status !== 'USER_APPROVED') {
            throw new BadRequestException('This request must be approved by user first');
        }

        // Update deletion request status
        await this.deletionRequestRepository.update(requestId, {
            status: 'PROVIDER_REJECTED',
        });

        // Update file record status back to ACTIVE
        await this.fileRecordRepository.update(deletionRequest.fileId, {
            status: 'ACTIVE',
        });

        // Insert log
        await this.logService.log('PROVIDER_REJECTED', deletionRequest.fileId, providerId, `Provider rejected deletion of file: ${deletionRequest.file.fileName}`);

        return { success: true, message: 'File deletion rejected by provider' };
    }
}