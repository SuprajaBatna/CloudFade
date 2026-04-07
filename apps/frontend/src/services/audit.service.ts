import { api } from './api';
import { AuditLogDTO } from '@repo/shared-types';

export const getAuditLogs = async (userId?: string): Promise<AuditLogDTO[]> => {
    const url = userId ? `/audit?userId=${userId}` : '/audit';
    const response = await api.get(url);
    return response.data;
};
