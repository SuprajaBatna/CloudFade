import { Injectable } from '@nestjs/common';
import { PolicyRepository } from '../repositories/policy.repository';
import { PolicyDTO, PolicyStatus, CloudProvider } from '@repo/shared-types';

@Injectable()
export class PolicyService {
    constructor(private readonly policyRepository: PolicyRepository) { }

    async create(data: any): Promise<PolicyDTO> {
        const policy = await this.policyRepository.create({
            ...data,
            status: data.status || PolicyStatus.DRAFT,
        });
        return policy as any;
    }

    async findAll(): Promise<PolicyDTO[]> {
        const policies = await this.policyRepository.findAll();
        return policies as any[];
    }

    async findOne(id: string): Promise<PolicyDTO | null> {
        const policy = await this.policyRepository.findById(id);
        return policy as any;
    }

    async update(id: string, data: any): Promise<PolicyDTO> {
        const policy = await this.policyRepository.update(id, data);
        return policy as any;
    }

    async delete(id: string): Promise<PolicyDTO> {
        const policy = await this.policyRepository.delete(id);
        return policy as any;
    }
}
