import { Controller, Post, Body, Request, UseGuards, BadRequestException } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '@repo/shared-types';
import { ApiTags, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { DeletionRequestNewRepository } from '../repositories/deletion-request-new.repository';
import { FileRecordRepository } from '../repositories/file-record.repository';
import { LogService } from '../services/log.service';

class ApproveRejectDto {
    requestId: string;
}

@ApiTags('user')
@ApiBearerAuth()
@Controller('user')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
    constructor(
        private deletionRequestRepository: DeletionRequestNewRepository,
        private fileRecordRepository: FileRecordRepository,
        private logService: LogService,
    ) {}

    @Post('approve')
    @Roles(UserRole.USER)
    @ApiBody({ type: ApproveRejectDto })
    async approve(@Body() body: ApproveRejectDto, @Request() req) {
        const userId = req.user.userId;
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

        // Check if user owns the file
        if (deletionRequest.file.userId !== userId) {
            throw new BadRequestException('You can only approve/reject your own file deletion requests');
        }

        // Check if request is still pending
        if (deletionRequest.status !== 'PENDING') {
            throw new BadRequestException('This request has already been processed');
        }

        // Update deletion request status
        await this.deletionRequestRepository.update(requestId, {
            status: 'USER_APPROVED',
        });

        // Insert log
        await this.logService.log('USER_APPROVED', deletionRequest.fileId, userId, `User approved deletion of file: ${deletionRequest.file.fileName}`);

        return { success: true, message: 'File deletion approved' };
    }

    @Post('reject')
    @Roles(UserRole.USER)
    @ApiBody({ type: ApproveRejectDto })
    async reject(@Body() body: ApproveRejectDto, @Request() req) {
        const userId = req.user.userId;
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

        // Check if user owns the file
        if (deletionRequest.file.userId !== userId) {
            throw new BadRequestException('You can only approve/reject your own file deletion requests');
        }

        // Check if request is still pending
        if (deletionRequest.status !== 'PENDING') {
            throw new BadRequestException('This request has already been processed');
        }

        // Update deletion request status
        await this.deletionRequestRepository.update(requestId, {
            status: 'USER_REJECTED',
        });

        // Update file record status back to ACTIVE
        await this.fileRecordRepository.update(deletionRequest.fileId, {
            status: 'ACTIVE',
        });

        // Insert log
        await this.logService.log('USER_REJECTED', deletionRequest.fileId, userId, `User rejected deletion of file: ${deletionRequest.file.fileName}`);

        return { success: true, message: 'File deletion rejected' };
    }
}