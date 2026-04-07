import { Module } from '@nestjs/common';
import { MockS3Service } from '../services/mock-s3.service';
import { MockAIService } from '../services/mock-ai.service';

@Module({
    providers: [MockS3Service, MockAIService],
    exports: [MockS3Service, MockAIService],
})
export class CloudGovernanceModule { }
