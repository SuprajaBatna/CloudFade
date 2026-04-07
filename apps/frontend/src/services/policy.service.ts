import { api } from './api';
import { PolicyDTO } from '@repo/shared-types';

export const getPolicies = async (): Promise<PolicyDTO[]> => {
    const response = await api.get('/policies');
    return response.data;
};

export const getPolicy = async (id: string): Promise<PolicyDTO> => {
    const response = await api.get(`/policies/${id}`);
    return response.data;
};

export const createPolicy = async (data: any): Promise<PolicyDTO> => {
    const response = await api.post('/policies', data);
    return response.data;
};

export const updatePolicy = async (id: string, data: any): Promise<PolicyDTO> => {
    const response = await api.put(`/policies/${id}`, data);
    return response.data;
};

export const deletePolicy = async (id: string): Promise<void> => {
    await api.delete(`/policies/${id}`);
};

export const mockPolicies = async (): Promise<any> => {
    const response = await api.post('/policies/mock');
    return response.data;
};

export const seedDefaultPolicies = async (): Promise<any> => {
    const response = await api.post('/policies/seed-defaults');
    return response.data;
};
