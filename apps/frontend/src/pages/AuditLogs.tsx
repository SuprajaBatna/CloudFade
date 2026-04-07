import { useEffect, useState } from 'react';
import { getAuditLogs } from '../services/audit.service';
import { AuditLogDTO } from '@repo/shared-types';
import { format } from 'date-fns';
import {
    History,
    Terminal,
    Sparkles,
    User,
    Box,
    ChevronRight,
    Filter
} from 'lucide-react';

export default function AuditLogs() {
    const [logs, setLogs] = useState<AuditLogDTO[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        try {
            const data = await getAuditLogs();
            setLogs(data);
        } catch (error) {
            console.error('Failed to load audit logs', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                        <span>Governance</span>
                        <span className="text-slate-700">/</span>
                        <span className="text-blue-400">Audit Trail</span>
                    </nav>
                    <h1 className="text-4xl font-extrabold tracking-tight">System Ledger</h1>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors text-xs font-bold uppercase tracking-widest text-slate-400">
                    <Filter className="w-4 h-4" />
                    Filter Logs
                </button>
            </div>

            <div className="space-y-4">
                {logs.length === 0 ? (
                    <div className="glass-card p-20 text-center rounded-[2rem]">
                        <Terminal className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                        <p className="text-slate-500 font-medium">No governance activity recorded yet.</p>
                    </div>
                ) : (
                    logs.map((log) => (
                        <div key={log.id} className="glass-card p-6 rounded-3xl border border-white/5 hover:border-white/10 transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 opacity-[0.02] group-hover:opacity-10 transition-opacity">
                                <Terminal className="w-20 h-20 text-white" />
                            </div>

                            <div className="flex flex-col md:flex-row gap-6 relative">
                                {/* Time and User Section */}
                                <div className="md:w-48 shrink-0 space-y-1">
                                    <div className="flex items-center gap-2 text-blue-400">
                                        <History className="w-4 h-4" />
                                        <span className="text-sm font-black tabular-nums">
                                            {format(new Date(log.timestamp), 'HH:mm:ss')}
                                        </span>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                                        {format(new Date(log.timestamp), 'MMM d, yyyy')}
                                    </p>
                                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
                                        <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center">
                                            <User className="w-3 h-3 text-slate-400" />
                                        </div>
                                        <span className="text-xs font-medium text-slate-300 truncate">{log.performedBy}</span>
                                    </div>
                                </div>

                                {/* Action and Details */}
                                <div className="flex-1 space-y-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-lg bg-blue-500/10 border border-blue-500/10 text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">
                                                {log.action}
                                            </div>
                                            <h3 className="text-base font-bold text-slate-200 leading-tight">
                                                {log.details.split('.')[0]}.
                                            </h3>
                                        </div>
                                        {log.resourceId && (
                                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-slate-400 text-[10px] font-bold">
                                                <Box className="w-3.5 h-3.5" />
                                                <span className="truncate max-w-[120px]">{log.resourceId}</span>
                                            </div>
                                        )}
                                    </div>

                                    {log.aiInsight && (
                                        <div className="p-4 rounded-2xl bg-blue-400/5 border border-blue-400/10 flex gap-4 group/ai hover:bg-blue-400/10 transition-colors">
                                            <div className="p-2 rounded-xl bg-blue-400/10 text-blue-400 h-fit">
                                                <Sparkles className="w-4 h-4 animate-pulse" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 opacity-60 group-hover/ai:opacity-100 transition-opacity">
                                                    AI Governance Reasoning
                                                </p>
                                                <p className="text-sm text-slate-300 leading-relaxed italic">
                                                    "{log.aiInsight}"
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="hidden md:flex items-center px-4 self-center text-slate-700 group-hover:text-blue-500/50 transition-colors">
                                    <ChevronRight className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

