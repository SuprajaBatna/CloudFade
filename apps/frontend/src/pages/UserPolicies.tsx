import { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, Info } from 'lucide-react';
import { getPolicies } from '../services/policy.service';
import { PolicyDTO } from '@repo/shared-types';

export default function UserPolicies() {
    const [policies, setPolicies] = useState<PolicyDTO[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPolicies = async () => {
            try {
                const data = await getPolicies();
                setPolicies(data.filter(p => p.status === 'ACTIVE'));
            } catch (error) {
                console.error('Failed to fetch policies', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPolicies();
    }, []);

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-gradient">Active Policies</h1>
                    <p className="text-slate-400">Global governance rules currently applied to your storage resources.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                    [1, 2].map(i => <div key={i} className="h-64 glass-card rounded-3xl animate-pulse" />)
                ) : policies.length === 0 ? (
                    <div className="md:col-span-2 text-center py-20 text-slate-500 glass-card rounded-3xl">
                        <ShieldCheck className="w-12 h-12 mx-auto mb-4 opacity-10" />
                        <p>No active policies found.</p>
                    </div>
                ) : (
                    policies.map(policy => (
                        <div key={policy.id} className="glass-card p-8 rounded-3xl border border-white/5 hover:border-blue-500/20 transition-all flex flex-col group">
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
                                    <ShieldCheck className="w-8 h-8" />
                                </div>
                                <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-[10px] font-bold uppercase tracking-widest">
                                    Enforced
                                </span>
                            </div>
                            
                            <h3 className="text-xl font-bold mb-2 text-white">{policy.name}</h3>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-1">
                                {policy.description}
                            </p>

                            <div className="space-y-4 pt-6 border-t border-white/5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-500 uppercase font-bold tracking-tight">Provider</span>
                                    <span className="text-slate-200 font-medium px-2 py-1 bg-white/5 rounded-lg">{policy.provider}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-500 uppercase font-bold tracking-tight">Constraint</span>
                                    <span className="text-blue-400 font-bold">{JSON.stringify(policy.rules)}</span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex gap-4">
                <Info className="w-6 h-6 text-blue-400 shrink-0" />
                <p className="text-sm text-blue-200/80 leading-relaxed">
                    Policies are globally enforced and cannot be modified by standard users. Please contact your system administrator if you believe a resource is incorrectly flagged.
                </p>
            </div>
        </div>
    );
}
