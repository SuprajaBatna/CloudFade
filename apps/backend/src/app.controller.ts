import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
    @Get('health')
    getHealth(): { status: string; timestamp: Date } {
        return {
            status: 'ok',
            timestamp: new Date(),
        };
    }
}
