import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { UsersModule } from './modules/users.module';
import { AuthModule } from './modules/auth.module';
import { PolicyModule } from './modules/policy.module';
import { BullModule } from '@nestjs/bullmq';
import { ApprovalModule } from './modules/approval.module';
import { AuditModule } from './modules/audit.module';
import { ExpiryModule } from './modules/expiry.module';
import { PrismaModule } from './modules/prisma.module';

import { S3Service } from './services/s3.service';
import { FilesService } from './services/files.service';
import { FilesController } from './controllers/files.controller';
import { DeletionWorkflowController } from './controllers/deletion-workflow.controller';
import { NotificationsController } from './controllers/notifications.controller';
import { UserController } from './controllers/user.controller';
import { LogsController } from './controllers/logs.controller';
import { StorageFileRepository } from './repositories/storage-file.repository';
import { FileRecordRepository } from './repositories/file-record.repository';
import { LogRepository } from './repositories/log.repository';
import { DeletionRequestNewRepository } from './repositories/deletion-request-new.repository';
import { FileExpirySchedulerService } from './services/file-expiry-scheduler.service';
import { GeminiService } from './services/gemini.service';
import { LogService } from './services/log.service';
import { StorageService } from './services/storage.service';
import { GcpService } from './services/gcp.service';
import { AzureService } from './services/azure.service';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        PrismaModule,
        BullModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                connection: {
                    host: configService.get('REDIS_HOST') || 'localhost',
                    port: configService.get('REDIS_PORT') || 6379,
                },
            }),
            inject: [ConfigService],
        }),
        UsersModule,
        AuthModule,
        PolicyModule,
        ApprovalModule,
        AuditModule,
        ExpiryModule,
    ],
    controllers: [AppController, FilesController, DeletionWorkflowController, NotificationsController, UserController, LogsController],
    providers: [S3Service, FilesService, StorageFileRepository, FileRecordRepository, LogRepository, LogService, DeletionRequestNewRepository, FileExpirySchedulerService, StorageService, GcpService, AzureService],
})
export class AppModule { }
