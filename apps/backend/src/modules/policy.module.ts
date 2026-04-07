import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PolicyController } from '../controllers/policy.controller';
import { PolicyService } from '../services/policy.service';
import { PolicyRepository } from '../repositories/policy.repository';
import { PrismaService } from '../services/prisma.service';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'expiry',
        }),
    ],
    controllers: [PolicyController],
    providers: [PolicyService, PolicyRepository],
    exports: [PolicyService],
})
export class PolicyModule { }
