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
exports.ApprovalService = void 0;
const common_1 = require("@nestjs/common");
const approval_repository_1 = require("../repositories/approval.repository");
const shared_types_1 = require("@repo/shared-types");
let ApprovalService = class ApprovalService {
    constructor(approvalRepository) {
        this.approvalRepository = approvalRepository;
    }
    async create(createApprovalDto) {
        return this.approvalRepository.create({
            policy: { connect: { id: createApprovalDto.policyId } },
            requestedBy: createApprovalDto.requestedBy,
            status: createApprovalDto.status || shared_types_1.ApprovalStatus.PENDING,
            comments: createApprovalDto.comments,
        });
    }
    async findAll() {
        return this.approvalRepository.findAll();
    }
    async findOne(id) {
        return this.approvalRepository.findById(id);
    }
    async findPending() {
        return this.approvalRepository.findPending();
    }
    async update(id, updateApprovalDto) {
        return this.approvalRepository.update(id, updateApprovalDto);
    }
    async delete(id) {
        return this.approvalRepository.delete(id);
    }
};
exports.ApprovalService = ApprovalService;
exports.ApprovalService = ApprovalService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [approval_repository_1.ApprovalRepository])
], ApprovalService);
//# sourceMappingURL=approval.service.js.map