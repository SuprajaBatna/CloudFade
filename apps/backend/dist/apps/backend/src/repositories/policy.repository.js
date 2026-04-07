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
exports.PolicyRepository = void 0;
const common_1 = require("@nestjs/common");
const base_repository_1 = require("./base.repository");
const prisma_service_1 = require("../services/prisma.service");
let PolicyRepository = class PolicyRepository extends base_repository_1.BaseRepository {
    constructor(prismaService) {
        super(prismaService, prismaService.policy);
        this.prismaService = prismaService;
    }
    async findByCreator(userId) {
        return this.prismaService.policy.findMany({ where: { createdBy: userId } });
    }
};
exports.PolicyRepository = PolicyRepository;
exports.PolicyRepository = PolicyRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PolicyRepository);
//# sourceMappingURL=policy.repository.js.map