import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { LogService } from '../services/log.service';

@ApiTags('logs')
@ApiBearerAuth()
@Controller('logs')
export class LogsController {
  constructor(private readonly logService: LogService) {}

  @Get()
  async getLogs(
    @Query('fileId') fileId?: string,
    @Query('userId') userId?: string,
    @Query('action') action?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const filter: any = {};
    if (fileId) filter.file_id = fileId;
    if (userId) filter.user_id = userId;
    if (action) filter.action = action;
    if (from) filter.from = new Date(from);
    if (to) filter.to = new Date(to);

    return this.logService.getLogs(filter);
  }
}