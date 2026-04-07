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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const log_service_1 = require("../services/log.service");
let LogsController = class LogsController {
    constructor(logService) {
        this.logService = logService;
    }
    async getLogs(fileId, userId, action, from, to) {
        const filter = {};
        if (fileId)
            filter.file_id = fileId;
        if (userId)
            filter.user_id = userId;
        if (action)
            filter.action = action;
        if (from)
            filter.from = new Date(from);
        if (to)
            filter.to = new Date(to);
        return this.logService.getLogs(filter);
    }
};
exports.LogsController = LogsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('fileId')),
    __param(1, (0, common_1.Query)('userId')),
    __param(2, (0, common_1.Query)('action')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], LogsController.prototype, "getLogs", null);
exports.LogsController = LogsController = __decorate([
    (0, swagger_1.ApiTags)('logs'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('logs'),
    __metadata("design:paramtypes", [log_service_1.LogService])
], LogsController);
//# sourceMappingURL=logs.controller.js.map