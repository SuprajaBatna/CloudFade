import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class LogService {
  constructor(private readonly prisma: PrismaService) {}

  async log(action: string, file_id: string | null, user_id: string | null, details: string | null) {
    try {
      await this.prisma.log.create({
        data: {
          action,
          fileId: file_id,
          userId: user_id,
          details,
        },
      });
    } catch (error) {
      console.error('Error logging action:', error);
    }
  }

  async getLogs(filter: { file_id?: string; user_id?: string; action?: string; from?: Date; to?: Date } = {}) {
    const where: any = {};

    if (filter.file_id) {
      where.fileId = filter.file_id;
    }
    if (filter.user_id) {
      where.userId = filter.user_id;
    }
    if (filter.action) {
      where.action = filter.action;
    }
    if (filter.from || filter.to) {
      where.createdAt = {};
      if (filter.from) {
        where.createdAt.gte = filter.from;
      }
      if (filter.to) {
        where.createdAt.lte = filter.to;
      }
    }

    return this.prisma.log.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLogsByFile(file_id: string) {
    return this.getLogs({ file_id });
  }

  async getLogsByUser(user_id: string) {
    return this.getLogs({ user_id });
  }

  async getLogsByAction(action: string) {
    return this.getLogs({ action });
  }
}