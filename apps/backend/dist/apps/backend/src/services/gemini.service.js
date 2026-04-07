"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GeminiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const generative_ai_1 = require("@google/generative-ai");
let GeminiService = GeminiService_1 = class GeminiService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(GeminiService_1.name);
        const apiKey = this.configService.get('GEMINI_API_KEY');
        if (!apiKey) {
            this.logger.warn('GEMINI_API_KEY not found in environment variables');
            return;
        }
        this.genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    }
    async generateDeletionExplanation(fileName, expiryTime) {
        if (!this.model) {
            return `File "${fileName}" has expired and is scheduled for deletion based on the automatic expiry policy set for ${expiryTime.toISOString()}.`;
        }
        try {
            const prompt = `Explain why a file named "${fileName}" that was set to expire on ${expiryTime.toISOString()} is being deleted based on an automatic expiry policy. Keep the explanation concise and user-friendly.`;
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const explanation = response.text().trim();
            return explanation || `File "${fileName}" has expired and is scheduled for deletion based on the automatic expiry policy.`;
        }
        catch (error) {
            this.logger.error('Error generating explanation with Gemini:', error);
            return `File "${fileName}" has expired and is scheduled for deletion based on the automatic expiry policy set for ${expiryTime.toISOString()}.`;
        }
    }
};
exports.GeminiService = GeminiService;
exports.GeminiService = GeminiService = GeminiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], GeminiService);
//# sourceMappingURL=gemini.service.js.map