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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
let LogService = class LogService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async log(action, file_id, user_id, details) {
        try {
            await this.prisma.log.create({
                data: {
                    action,
                    fileId: file_id,
                    userId: user_id,
                    details,
                },
            });
        }
        catch (error) {
            console.error('Error logging action:', error);
        }
    }
    async getLogs(filter = {}) {
        const where = {};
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
    async getLogsByFile(file_id) {
        return this.getLogs({ file_id });
    }
    async getLogsByUser(user_id) {
        return this.getLogs({ user_id });
    }
    async getLogsByAction(action) {
        return this.getLogs({ action });
    }
};
exports.LogService = LogService;
exports.LogService = LogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LogService);
//# sourceMappingURL=log.service.js.map