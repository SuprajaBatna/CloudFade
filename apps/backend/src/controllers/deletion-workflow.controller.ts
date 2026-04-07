import { Controller, Get, Patch, Param, Request, UseGuards } from '@nestjs/common';
import { DeletionWorkflowService } from '../services/deletion-workflow.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '@repo/shared-types';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('deletion-workflow')
@ApiBearerAuth()
@Controller('deletion-workflow')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeletionWorkflowController {
    constructor(private readonly deletionWorkflowService: DeletionWorkflowService) {}

    @Get('requests')
    @Roles(UserRole.USER, UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    getUserRequests(@Request() req) {
        return this.deletionWorkflowService.getUserDeletionRequests(req.user.userId);
    }

    @Get('requests/provider')
    @Roles(UserRole.CLOUD_PROVIDER, UserRole.ADMIN)
    getProviderRequests() {
        return this.deletionWorkflowService.getProviderPendingRequests();
    }

    @Patch('requests/:id/user-approve')
    @Roles(UserRole.USER)
    userApprove(@Param('id') id: string, @Request() req) {
        return this.deletionWorkflowService.userApprove(id, req.user.userId);
    }

    @Patch('requests/:id/user-reject')
    @Roles(UserRole.USER)
    userReject(@Param('id') id: string, @Request() req) {
        return this.deletionWorkflowService.userReject(id, req.user.userId);
    }

    @Patch('requests/:id/provider-approve')
    @Roles(UserRole.CLOUD_PROVIDER, UserRole.ADMIN)
    providerApprove(@Param('id') id: string, @Request() req) {
        return this.deletionWorkflowService.providerApprove(id, req.user.userId);
    }

    @Patch('requests/:id/provider-reject')
    @Roles(UserRole.CLOUD_PROVIDER, UserRole.ADMIN)
    providerReject(@Param('id') id: string, @Request() req) {
        return this.deletionWorkflowService.providerReject(id, req.user.userId);
    }

    @Get('notifications')
    @Roles(UserRole.USER, UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    getNotifications(@Request() req) {
        return this.deletionWorkflowService.getUserNotifications(req.user.userId);
    }

    @Patch('notifications/:id/read')
    @Roles(UserRole.USER, UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    markNotificationRead(@Param('id') id: string) {
        return this.deletionWorkflowService.markNotificationRead(id);
    }
}
