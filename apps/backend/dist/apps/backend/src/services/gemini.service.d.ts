import { ConfigService } from '@nestjs/config';
export declare class GeminiService {
    private configService;
    private readonly logger;
    private genAI;
    private model;
    constructor(configService: ConfigService);
    generateDeletionExplanation(fileName: string, expiryTime: Date): Promise<string>;
}
//# sourceMappingURL=gemini.service.d.ts.map