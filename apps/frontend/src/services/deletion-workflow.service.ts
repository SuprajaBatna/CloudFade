import { api } from './api';

export interface DeletionRequest {
    id: string;
    fileId: string;
    policyId?: string;
    userId: string;
    status: string;
    userDecision?: string;
    providerDecision?: string;
    explanation?: string;
    createdAt: string;
    updatedAt: string;
}

export interface NotificationItem {
    id: string;
    userId: string;
    message: string;
    deletionRequestId?: string;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export const deletionWorkflowService = {
    async listUserRequests(): Promise<DeletionRequest[]> {
        const response = await api.get('/deletion-workflow/requests');
        return response.data;
    },

    async listProviderRequests(): Promise<DeletionRequest[]> {
        const response = await api.get('/deletion-workflow/requests/provider');
        return response.data;
    },

    async userApprove(requestId: string): Promise<DeletionRequest> {
        const response = await api.patch(`/deletion-workflow/requests/${requestId}/user-approve`);
        return response.data;
    },

    async userReject(requestId: string): Promise<DeletionRequest> {
        const response = await api.patch(`/deletion-workflow/requests/${requestId}/user-reject`);
        return response.data;
    },

    async providerApprove(requestId: string): Promise<DeletionRequest> {
        const response = await api.patch(`/deletion-workflow/requests/${requestId}/provider-approve`);
        return response.data;
    },

    async providerReject(requestId: string): Promise<DeletionRequest> {
        const response = await api.patch(`/deletion-workflow/requests/${requestId}/provider-reject`);
        return response.data;
    },

    async notifications(): Promise<NotificationItem[]> {
        const response = await api.get('/deletion-workflow/notifications');
        return response.data;
    },

    async markNotificationRead(notificationId: string): Promise<NotificationItem> {
        const response = await api.patch(`/deletion-workflow/notifications/${notificationId}/read`);
        return response.data;
    },
};
