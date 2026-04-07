import { api } from './api';

export interface FileMetadata {
    id: string;
    name: string;
    key: string;
    bucket: string;
    size: number;
    contentType: string;
    expiryDate: string | null;
    createdAt: string;
    lastModified: string;
    provider: string;
}

export const fileService = {
    async listFiles(provider?: string): Promise<FileMetadata[]> {
        const params = provider ? { provider } : {};
        const response = await api.get('/files', { params });
        return response.data;
    },

    async uploadFile(file: File, expiryDate?: string, provider?: string): Promise<FileMetadata> {
        const formData = new FormData();
        formData.append('file', file);
        if (expiryDate) {
            formData.append('expiryDate', expiryDate);
        }
        if (provider) {
            formData.append('provider', provider);
        }

        const response = await api.post('/files/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    async deleteFile(fileId: string): Promise<void> {
        await api.delete(`/files/${fileId}`);
    },

    async getStats(): Promise<{ totalFiles: number; totalSize: number }> {
        const response = await api.get('/files/stats');
        return response.data;
    },
};
