import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth.context';
import { Database, CheckCircle, ShieldCheck, XCircle } from 'lucide-react';
import { getPolicies, deletePolicy } from '../services/policy.service';
import { deletionWorkflowService, DeletionRequest } from '../services/deletion-workflow.service';
import { PolicyDTO } from '@repo/shared-types';

export default function CloudProviderDashboard() {
    const { user } = useAuth();
    const [policies, setPolicies] = useState<PolicyDTO[]>([]);
    const [pendingRequests, setPendingRequests] = useState<DeletionRequest[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [policyData, requests] = await Promise.all([
                    getPolicies(),
                    deletionWorkflowService.listProviderRequests(),
                ]);
                setPolicies(policyData);
                setPendingRequests(requests);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    const refreshRequests = async () => {
        const requests = await deletionWorkflowService.listProviderRequests();
        setPendingRequests(requests);
    };

    const handleProviderAction = async (id: string, approve: boolean) => {
        try {
            if (approve) {
                await deletionWorkflowService.providerApprove(id);
            } else {
                await deletionWorkflowService.providerReject(id);
            }
            await refreshRequests();
        } catch (err) {
            console.error(err);
            alert('Failed to update request status');
        }
    };

    const handleRemovePolicy = async (id: string) => {
        if(confirm('Delete unused policy?')) {
            try {
                await deletePolicy(id);
                setPolicies(prev => prev.filter(p => p.id !== id));
            } catch (err) {
                console.error(err);
                alert('Failed to delete policy.');
            }
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Cloud Provider Console</h1>
                    <p className="text-slate-400 flex items-center gap-2">
                        Welcome back, <span className="text-white font-medium">{user?.firstName}</span>. Manage policies and review snapshot changes.
                    </p>
                </div>
                 <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl transition-colors text-sm font-medium text-white shadow-lg shadow-purple-500/20">
                        <Database className="w-4 h-4" />
                        Scan Environments
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-purple-400">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Managed Policies</h3>
                    <p className="text-3xl font-bold tracking-tight">{policies.length}</p>
                </div>
                
                <div className="glass-card p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-green-400">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Pending Deletion Requests</h3>
                    <p className="text-3xl font-bold tracking-tight">{pendingRequests.length}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-8 rounded-3xl space-y-6">
                     <div className="flex items-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-green-400" />
                        <h3 className="text-xl font-bold">Pending Deletion Requests</h3>
                    </div>
                    <div className="space-y-4">
                        {pendingRequests.length === 0 ? (
                            <div className="text-slate-400 text-sm">No provider deletion requests pending approval.</div>
                        ) : pendingRequests.map(request => (
                            <div key={request.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <p className="text-white font-bold text-sm mb-1">File: {request.fileId}</p>
                                    <p className="text-slate-400 text-xs">Request status: {request.status}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleProviderAction(request.id, true)} className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-xs font-bold uppercase transition-colors">Accept</button>
                                    <button onClick={() => handleProviderAction(request.id, false)} className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-bold uppercase transition-colors">Reject</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="glass-card p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-purple-400" />
                        <h3 className="text-xl font-bold">Active & Unused Policies</h3>
                    </div>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {policies.length === 0 ? (
                            <div className="text-slate-400 text-sm">No policies governed under this provider.</div>
                        ) : policies.map(policy => (
                            <div key={policy.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                                <div>
                                    <p className="text-white font-bold text-sm mb-1">{policy.name}</p>
                                    <p className="text-slate-400 text-xs">{policy.status === 'ACTIVE' ? 'Active' : 'Unused'}</p>
                                </div>
                                <button onClick={() => handleRemovePolicy(policy.id)} className="text-red-400 hover:text-red-300 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-xs font-bold transition-colors">
                                    REMOVE
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
