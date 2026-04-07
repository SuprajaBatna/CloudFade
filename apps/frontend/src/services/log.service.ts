import { api } from './api';
import { LogDTO } from '@repo/shared-types';

export const getLogs = async (params?: {
  fileId?: string;
  userId?: string;
  action?: string;
  from?: string;
  to?: string;
}): Promise<LogDTO[]> => {
  const response = await api.get('/logs', { params });
  return response.data;
};
