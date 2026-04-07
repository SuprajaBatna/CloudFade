import { PolicyRepository } from '../repositories/policy.repository';
import { PolicyDTO } from '@repo/shared-types';
export declare class PolicyService {
    private readonly policyRepository;
    constructor(policyRepository: PolicyRepository);
    create(data: any): Promise<PolicyDTO>;
    findAll(): Promise<PolicyDTO[]>;
    findOne(id: string): Promise<PolicyDTO | null>;
    update(id: string, data: any): Promise<PolicyDTO>;
    delete(id: string): Promise<PolicyDTO>;
}
//# sourceMappingURL=policy.service.d.ts.map