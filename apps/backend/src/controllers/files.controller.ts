import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    UseGuards,
    Request,
    UploadedFile,
    UseInterceptors,
    Body,
    Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { FilesService } from '../services/files.service';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody, ApiQuery } from '@nestjs/swagger';
import { CloudProvider } from '@repo/shared-types';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
    constructor(private readonly filesService: FilesService) {}

    @Get()
    @ApiQuery({ name: 'provider', required: false, enum: ['AWS', 'GCP', 'AZURE', 'ALL'], description: 'Cloud provider to fetch files from. Use ALL to fetch from all providers.' })
    async list(@Query('provider') provider?: string) {
        if (provider === 'ALL') {
            return this.filesService.listAllFiles();
        } else if (provider && Object.values(CloudProvider).includes(provider as CloudProvider)) {
            return this.filesService.listFiles(provider as CloudProvider);
        }
        // Default to AWS for backward compatibility
        return this.filesService.listS3Files();
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: { type: 'string', format: 'binary' },
                expiryDate: { type: 'string', format: 'date-time' },
                provider: { type: 'string', enum: ['AWS', 'GCP', 'AZURE'] },
            },
        },
    })
    async upload(
        @Request() req,
        @UploadedFile() file: any,
        @Body('expiryDate') expiryDate?: string,
        @Body('provider') provider?: CloudProvider,
    ) {
        return this.filesService.uploadFile(
            req.user.userId,
            file,
            expiryDate ? new Date(expiryDate) : undefined,
            provider,
        );
    }

    @Delete(':id')
    async remove(@Request() req, @Param('id') id: string) {
        return this.filesService.deleteFile(req.user.userId, id);
    }

    @Get('stats')
    async getStats() {
        return this.filesService.getS3Stats();
    }
}
