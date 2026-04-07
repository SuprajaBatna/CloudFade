import { useEffect, useState } from 'react';
import { getApprovals, updateApprovalStatus } from '../services/approval.service';
import { ApprovalDTO, ApprovalStatus } from '@repo/shared-types';
import { format } from 'date-fns';
import {
    CheckCircle2,
    XCircle,
    Clock,
    User,
    FileCheck,
    ShieldAlert,
    MessageSquare
} from 'lucide-react';

export default function ApprovalList() {
    const [approvals, setApprovals] = useState<ApprovalDTO[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadApprovals();
    }, []);

    const loadApprovals = async () => {
        try {
            const data = await getApprovals();
            setApprovals(data);
        } catch (error) {
            console.error('Failed to load approvals', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id: string, status: ApprovalStatus) => {
        const comment = window.prompt(`Reason for ${status.toLowerCase()}:`);
        if (comment !== null) {
            try {
                await updateApprovalStatus(id, { status, comments: comment });
                loadApprovals();
            } catch (error) {
                console.error(`Failed to ${status} approval`, error);
            }
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                        <span>Governance</span>
                        <span className="text-slate-700">/</span>
                        <span className="text-blue-400">Approval Queue</span>
                    </nav>
                    <h1 className="text-4xl font-extrabold tracking-tight">Compliance Gate</h1>
                </div>
            </div>

            <div className="space-y-4">
                {approvals.length === 0 ? (
                    <div className="glass-card p-20 text-center rounded-[2rem]">
                        <CheckCircle2 className="w-12 h-12 text-green-500/20 mx-auto mb-4" />
                        <p className="text-slate-500 font-medium">All governance requests have been cleared.</p>
                    </div>
                ) : (
                    approvals.map((approval) => (
                        <div key={approval.id} className="glass-card p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group">
                            <div className="flex flex-col md:flex-row gap-8">
                                {/* Left Section: Identity */}
                                <div className="md:w-64 shrink-0 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/10 flex items-center justify-center text-blue-400">
                                            <FileCheck className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Resource Directive</p>
                                            <p className="font-bold text-slate-200">ID: {approval.policyId.substring(0, 8)}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2 pt-4 border-t border-white/5">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <User className="w-3.5 h-3.5" />
                                            <span className="text-xs font-medium">{approval.requestedBy}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-500">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span className="text-[10px] uppercase font-bold tracking-tight">
                                                {format(new Date(approval.requestedAt), 'MMM d, h:mm a')}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Section: Content & Actions */}
                                <div className="flex-1 space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 ${approval.status === 'APPROVED' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                approval.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                    'bg-red-500/10 text-red-400 border-red-500/20'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${approval.status === 'APPROVED' ? 'bg-green-400' :
                                                    approval.status === 'PENDING' ? 'bg-amber-400 animate-pulse' :
                                                        'bg-red-400'
                                                }`}></span>
                                            {approval.status}
                                        </div>
                                    </div>

                                    {approval.status === 'PENDING' ? (
                                        <div className="flex gap-4">
                                            <button
                                                onClick={() => handleAction(approval.id, ApprovalStatus.APPROVED)}
                                                className="flex-1 px-6 py-3 rounded-2xl bg-green-600/20 border border-green-600/30 text-green-400 font-bold text-xs uppercase tracking-widest hover:bg-green-600 hover:text-white transition-all shadow-lg shadow-green-600/5"
                                            >
                                                Authorize
                                            </button>
                                            <button
                                                onClick={() => handleAction(approval.id, ApprovalStatus.REJECTED)}
                                                className="flex-1 px-6 py-3 rounded-2xl bg-red-600/20 border border-red-600/30 text-red-400 font-bold text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-lg shadow-red-600/5"
                                            >
                                                Revoke
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex gap-3 text-slate-400">
                                            <MessageSquare className="w-4 h-4 shrink-0" />
                                            <p className="text-xs italic font-medium">Compliance verification complete. Status finalized.</p>
                                        </div>
                                    )}

                                    <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex gap-3">
                                        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                        <p className="text-[10px] leading-relaxed text-slate-500 font-bold uppercase tracking-tight">
                                            Sensitive Operation: Proceed with verified credentials only.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

