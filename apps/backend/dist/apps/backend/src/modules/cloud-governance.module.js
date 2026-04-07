"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudGovernanceModule = void 0;
const common_1 = require("@nestjs/common");
const mock_s3_service_1 = require("../services/mock-s3.service");
const mock_ai_service_1 = require("../services/mock-ai.service");
let CloudGovernanceModule = class CloudGovernanceModule {
};
exports.CloudGovernanceModule = CloudGovernanceModule;
exports.CloudGovernanceModule = CloudGovernanceModule = __decorate([
    (0, common_1.Module)({
        providers: [mock_s3_service_1.MockS3Service, mock_ai_service_1.MockAIService],
        exports: [mock_s3_service_1.MockS3Service, mock_ai_service_1.MockAIService],
    })
], CloudGovernanceModule);
//# sourceMappingURL=cloud-governance.module.js.map