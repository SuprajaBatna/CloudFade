import { api } from './api';
import { ApprovalDTO, UpdateApprovalDto } from '@repo/shared-types';

export const getApprovals = async (): Promise<ApprovalDTO[]> => {
    const response = await api.get('/approvals');
    return response.data;
};

export const getPendingApprovals = async (): Promise<ApprovalDTO[]> => {
    const response = await api.get('/approvals/pending');
    return response.data;
};

export const updateApprovalStatus = async (id: string, data: UpdateApprovalDto): Promise<ApprovalDTO> => {
    const response = await api.patch(`/approvals/${id}`, data);
    return response.data;
};

export const deleteApproval = async (id: string): Promise<void> => {
    await api.delete(`/approvals/${id}`);
};
