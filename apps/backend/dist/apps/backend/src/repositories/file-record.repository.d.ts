import { PrismaService } from '../services/prisma.service';
import { BaseRepository } from './base.repository';
import { FileRecord } from '@prisma/client';
export declare class FileRecordRepository extends BaseRepository<FileRecord> {
    constructor(prisma: PrismaService);
    findByS3Key(s3Key: string): Promise<FileRecord | null>;
}
//# sourceMappingURL=file-record.repository.d.ts.map