import { Module } from '@nestjs/common';
import { ApprovalService } from '../services/approval.service';
import { ApprovalController } from '../controllers/approval.controller';
import { ApprovalRepository } from '../repositories/approval.repository';
import { PrismaService } from '../services/prisma.service';

@Module({
    controllers: [ApprovalController],
    providers: [ApprovalService, ApprovalRepository],
    exports: [ApprovalService],
})
export class ApprovalModule { }
