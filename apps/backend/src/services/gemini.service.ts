import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService {
    private readonly logger = new Logger(GeminiService.name);
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');
        if (!apiKey) {
            this.logger.warn('GEMINI_API_KEY not found in environment variables');
            return;
        }

        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    }

    async generateDeletionExplanation(fileName: string, expiryTime: Date): Promise<string> {
        if (!this.model) {
            return `File "${fileName}" has expired and is scheduled for deletion based on the automatic expiry policy set for ${expiryTime.toISOString()}.`;
        }

        try {
            const prompt = `Explain why a file named "${fileName}" that was set to expire on ${expiryTime.toISOString()} is being deleted based on an automatic expiry policy. Keep the explanation concise and user-friendly.`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const explanation = response.text().trim();

            return explanation || `File "${fileName}" has expired and is scheduled for deletion based on the automatic expiry policy.`;
        } catch (error) {
            this.logger.error('Error generating explanation with Gemini:', error);
            return `File "${fileName}" has expired and is scheduled for deletion based on the automatic expiry policy set for ${expiryTime.toISOString()}.`;
        }
    }
}