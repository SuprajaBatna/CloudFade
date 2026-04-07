import { Injectable } from '@nestjs/common';
import { ApprovalRepository } from '../repositories/approval.repository';
import { CreateApprovalDto, UpdateApprovalDto } from '@repo/shared-types';
import { ApprovalStatus } from '@repo/shared-types';

@Injectable()
export class ApprovalService {
    constructor(private readonly approvalRepository: ApprovalRepository) { }

    async create(createApprovalDto: CreateApprovalDto) {
        return this.approvalRepository.create({
            policy: { connect: { id: createApprovalDto.policyId } },
            requestedBy: createApprovalDto.requestedBy,
            status: createApprovalDto.status || ApprovalStatus.PENDING,
            comments: (createApprovalDto as any).comments,
        });
    }

    async findAll() {
        return this.approvalRepository.findAll();
    }

    async findOne(id: string) {
        return this.approvalRepository.findById(id);
    }

    async findPending() {
        return this.approvalRepository.findPending();
    }

    async update(id: string, updateApprovalDto: UpdateApprovalDto) {
        return this.approvalRepository.update(id, updateApprovalDto);
    }

    async delete(id: string) {
        return this.approvalRepository.delete(id);
    }
}
