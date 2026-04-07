import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPolicy, getPolicy, updatePolicy } from '../services/policy.service';
import { CloudProvider, PolicyStatus } from '@repo/shared-types';
import {
    ShieldCheck,
    ArrowLeft,
    Save,
    Cloud,
    Activity,
    FileText,
    Info
} from 'lucide-react';

export default function PolicyForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = !!id;

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        provider: CloudProvider.AWS,
        status: PolicyStatus.DRAFT,
        rules: {},
    });

    useEffect(() => {
        if (isEditing) {
            loadPolicy();
        }
    }, [id]);

    const loadPolicy = async () => {
        try {
            const data = await getPolicy(id!);
            setFormData({
                name: data.name,
                description: data.description || '',
                provider: data.provider,
                status: data.status,
                rules: data.rules,
            });
        } catch (error) {
            console.error('Failed to load policy', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await updatePolicy(id!, formData);
            } else {
                await createPolicy(formData);
            }
            navigate('/policies');
        } catch (error) {
            console.error('Failed to save policy', error);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/policies')}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all group"
                >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </button>
                <div>
                    <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">
                        <span>Governance</span>
                        <span className="text-slate-700">/</span>
                        <span className="text-blue-400">Policy Editor</span>
                    </nav>
                    <h1 className="text-3xl font-extrabold tracking-tight">
                        {isEditing ? 'Legacy Refinement' : 'New Directive'}
                    </h1>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="glass-card p-8 rounded-[2rem] space-y-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <ShieldCheck className="w-24 h-24 text-blue-400" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Basic Info */}
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Policy Designation</label>
                                <div className="relative">
                                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <input
                                        type="text"
                                        placeholder="e.g. S3 Retention Policy"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium transition-all"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Description & Scope</label>
                                <textarea
                                    placeholder="Describe the objective of this policy..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium transition-all min-h-[120px]"
                                />
                            </div>
                        </div>

                        {/* Configuration */}
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Cloud Infrastructure</label>
                                <div className="relative">
                                    <Cloud className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <select
                                        value={formData.provider}
                                        onChange={(e) => setFormData({ ...formData, provider: e.target.value as CloudProvider })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium transition-all appearance-none cursor-pointer"
                                    >
                                        {Object.values(CloudProvider).map((provider) => (
                                            <option key={provider} value={provider} className="bg-slate-900">{provider}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Operational Status</label>
                                <div className="relative">
                                    <Activity className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value as PolicyStatus })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium transition-all appearance-none cursor-pointer"
                                    >
                                        {Object.values(PolicyStatus).map((status) => (
                                            <option key={status} value={status} className="bg-slate-900">{status}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex gap-3">
                                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                                <p className="text-[10px] leading-relaxed text-slate-400 font-medium">
                                    Changes to active policies will trigger a secondary compliance audit. Ensure all parameters align with organizational retention standards.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        type="submit"
                        className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 group"
                    >
                        <Save className="w-5 h-5 transition-transform group-hover:scale-110" />
                        {isEditing ? 'Commit Changes' : 'Initialize Directive'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/policies')}
                        className="px-8 bg-white/5 hover:bg-white/10 text-slate-400 font-bold py-4 rounded-2xl transition-all border border-white/10"
                    >
                        Discard
                    </button>
                </div>
            </form>
        </div>
    );
}

