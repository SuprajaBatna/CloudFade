import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
    Activity,
    CheckCircle2,
    Loader2,
    ShieldAlert,
    Sparkles
} from 'lucide-react';

interface DeletionEvent {
    policyId: string;
    resourceId: string;
    progress: number;
    status: string;
    aiInsight?: string;
}

export default function DeletionTracker() {
    const [activeDeletions, setActiveDeletions] = useState<Record<string, DeletionEvent>>({});

    useEffect(() => {
        const socket: Socket = io('http://localhost:3000');

        socket.on('deletionProgress', (data: DeletionEvent) => {
            setActiveDeletions((prev) => ({
                ...prev,
                [data.policyId]: data,
            }));

            if (data.status === 'COMPLETED') {
                setTimeout(() => {
                    setActiveDeletions((prev) => {
                        const next = { ...prev };
                        delete next[data.policyId];
                        return next;
                    });
                }, 8000);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const deletions = Object.values(activeDeletions);

    if (deletions.length === 0) return null;

    return (
        <div className="glass-card p-8 rounded-3xl border-l-[6px] border-l-blue-500 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Activity className="w-24 h-24 text-blue-400" />
            </div>

            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                </span>
                Live Governance Actions
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {deletions.map((del) => (
                    <div key={del.policyId} className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4 text-slate-500" />
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Policy: {del.policyId.substring(0, 8)}
                                </span>
                            </div>
                            <div className={`flex items-center gap-2 text-[10px] font-black uppercase px-2 py-1 rounded-full border ${del.status === 'COMPLETED'
                                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                    : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                }`}>
                                {del.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <Loader2 className="w-3 h-3 animate-spin" />}
                                {del.status}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-bold text-slate-500">
                                <span>PROGRESS</span>
                                <span>{del.progress}%</span>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
                                <div
                                    className={`h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(59,130,246,0.5)] ${del.status === 'COMPLETED' ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600'
                                        }`}
                                    style={{ width: `${del.progress}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3 hover:bg-white/10 transition-colors">
                            <p className="text-xs text-slate-400 flex items-center gap-2">
                                <span className="w-1 h-3 bg-blue-500/50 rounded-full"></span>
                                Target: <span className="text-slate-200 font-medium truncate">{del.resourceId}</span>
                            </p>

                            {del.aiInsight && (
                                <div className="flex gap-3">
                                    <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 h-fit">
                                        <Sparkles className="w-4 h-4 text-blue-400" />
                                    </div>
                                    <p className="text-xs leading-relaxed text-slate-300 italic">
                                        {del.aiInsight}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

