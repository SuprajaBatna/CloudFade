import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApprovalService } from '../services/approval.service';
import { CreateApprovalDto, UpdateApprovalDto } from '@repo/shared-types';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@repo/shared-types';

@ApiTags('approvals')
@ApiBearerAuth()
@Controller('approvals')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApprovalController {
    constructor(private readonly approvalService: ApprovalService) { }

    @Post()
    create(@Body() createApprovalDto: CreateApprovalDto, @Request() req) {
        // Force requestedBy to be the current user
        createApprovalDto.requestedBy = req.user.userId;
        return this.approvalService.create(createApprovalDto);
    }

    @Get()
    @Roles(UserRole.ADMIN)
    findAll() {
        return this.approvalService.findAll();
    }

    @Get('pending')
    @Roles(UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    findPending() {
        return this.approvalService.findPending();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.approvalService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.ADMIN, UserRole.CLOUD_PROVIDER)
    update(@Param('id') id: string, @Body() updateApprovalDto: UpdateApprovalDto, @Request() req) {
        if (updateApprovalDto.status !== 'PENDING') {
            updateApprovalDto.approvedBy = req.user.userId;
        }
        return this.approvalService.update(id, updateApprovalDto as any);
    }

    @Delete(':id')
    @Roles(UserRole.ADMIN)
    remove(@Param('id') id: string) {
        return this.approvalService.delete(id);
    }
}
