import { useEffect, useState } from 'react';
import { getPolicies, deletePolicy, mockPolicies, seedDefaultPolicies } from '../services/policy.service';
import { PolicyDTO, CloudProvider } from '@repo/shared-types';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import {
    ShieldCheck,
    Plus,
    MoreVertical,
    Trash2,
    Edit3,
    Search,
    Cloud,
    Calendar,
    Zap,
    ChevronDown
} from 'lucide-react';

export default function PolicyList() {
    const [policies, setPolicies] = useState<PolicyDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [providerFilter, setProviderFilter] = useState<string>('ALL');
    const [showProviderDropdown, setShowProviderDropdown] = useState(false);

    useEffect(() => {
        loadPolicies();
    }, []);

    const loadPolicies = async () => {
        try {
            const data = await getPolicies();
            
            // If no policies exist, seed default policies
            if (data.length === 0) {
                try {
                    await seedDefaultPolicies();
                    // Reload policies after seeding
                    const seededData = await getPolicies();
                    setPolicies(seededData);
                } catch (seedError) {
                    console.error('Failed to seed default policies', seedError);
                    setPolicies(data); // Set empty array if seeding fails
                }
            } else {
                setPolicies(data);
            }
        } catch (error) {
            console.error('Failed to load policies', error);
        } finally {
            setLoading(false);
        }
    };

    const getFilteredPolicies = () => {
        if (providerFilter === 'ALL') {
            return policies;
        }
        return policies.filter(policy => policy.provider === providerFilter);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this policy?')) {
            await deletePolicy(id);
            loadPolicies();
        }
    };

    const handleMock = async () => {
        setLoading(true);
        try {
            await mockPolicies();
            await loadPolicies();
        } catch (error) {
            console.error('Failed to generate mock policies', error);
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                        <span>Governance</span>
                        <span className="text-slate-700">/</span>
                        <span className="text-blue-400">Policies</span>
                    </nav>
                    <h1 className="text-4xl font-extrabold tracking-tight">Active Policies</h1>
                </div>
                <div className="flex gap-4">
                    <button onClick={handleMock} className="flex items-center gap-2 px-6 py-3 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-400 rounded-2xl transition-all font-bold text-sm shadow-xl shadow-purple-600/10 group">
                        <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        Mock AWS Policies
                    </button>
                    <Link to="/policies/new" className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-2xl transition-all font-bold text-sm shadow-xl shadow-blue-600/20 group">
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                        Create New Policy
                    </Link>
                </div>
            </div>

            <div className="glass-card rounded-[2rem] overflow-hidden border border-white/5">
                <div className="p-6 border-b border-white/5 flex items-center justify-between gap-4 bg-white/5 backdrop-blur-md">
                    <div className="relative w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Filter by name or provider..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-xs"
                        />
                    </div>
                    
                    <div className="relative">
                        <button
                            onClick={() => setShowProviderDropdown(!showProviderDropdown)}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl transition-all text-sm font-medium text-slate-300 hover:text-white"
                        >
                            <Cloud className="w-4 h-4" />
                            <span>{providerFilter === 'ALL' ? 'All Providers' : providerFilter}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${showProviderDropdown ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {showProviderDropdown && (
                            <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden">
                                <button
                                    onClick={() => {
                                        setProviderFilter('ALL');
                                        setShowProviderDropdown(false);
                                    }}
                                    className={`w-full px-4 py-3 text-left text-sm hover:bg-white/10 transition-colors flex items-center gap-2 ${providerFilter === 'ALL' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-300'}`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${providerFilter === 'ALL' ? 'bg-blue-400' : 'bg-slate-600'}`}></span>
                                    All Providers
                                </button>
                                <button
                                    onClick={() => {
                                        setProviderFilter(CloudProvider.AWS);
                                        setShowProviderDropdown(false);
                                    }}
                                    className={`w-full px-4 py-3 text-left text-sm hover:bg-white/10 transition-colors flex items-center gap-2 border-t border-white/5 ${providerFilter === CloudProvider.AWS ? 'bg-orange-500/20 text-orange-400' : 'text-slate-300'}`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${providerFilter === CloudProvider.AWS ? 'bg-orange-400' : 'bg-slate-600'}`}></span>
                                    AWS
                                </button>
                                <button
                                    onClick={() => {
                                        setProviderFilter(CloudProvider.GCP);
                                        setShowProviderDropdown(false);
                                    }}
                                    className={`w-full px-4 py-3 text-left text-sm hover:bg-white/10 transition-colors flex items-center gap-2 border-t border-white/5 ${providerFilter === CloudProvider.GCP ? 'bg-blue-500/20 text-blue-400' : 'text-slate-300'}`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${providerFilter === CloudProvider.GCP ? 'bg-blue-400' : 'bg-slate-600'}`}></span>
                                    GCP
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-white/5">
                                <th className="px-8 py-5 text-left">Policy Identity</th>
                                <th className="px-8 py-5 text-left">Cloud Provider</th>
                                <th className="px-8 py-5 text-left">Status</th>
                                <th className="px-8 py-5 text-left">Creation Date</th>
                                <th className="px-8 py-5 text-right">Operational Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {getFilteredPolicies().map((policy) => (
                                <tr key={policy.id} className="group hover:bg-white/5 transition-colors">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/10 text-blue-400">
                                                <ShieldCheck className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm tracking-tight">{policy.name}</p>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">ID: {policy.id.substring(0, 8)}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2 text-slate-300">
                                            <Cloud className="w-4 h-4 text-slate-600" />
                                            <span className="text-sm font-medium">{policy.provider}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase border ${policy.status === 'ACTIVE'
                                                ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                                : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${policy.status === 'ACTIVE' ? 'bg-green-400' : 'bg-slate-400'}`}></span>
                                            {policy.status}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Calendar className="w-4 h-4" />
                                            <span className="text-xs">{format(new Date(policy.createdAt), 'MMM d, yyyy')}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex justify-end items-center gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <Link
                                                to={`/policies/${policy.id}/edit`}
                                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                                                title="Edit Settings"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(policy.id)}
                                                className="p-2 rounded-lg bg-red-500/5 hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                                                title="Revoke Policy"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {getFilteredPolicies().length === 0 && (
                    <div className="p-20 text-center space-y-4">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                            <ShieldCheck className="w-8 h-8 text-slate-700" />
                        </div>
                        <p className="text-slate-500 font-medium">
                            {policies.length === 0 
                                ? 'Loading default policies...' 
                                : `No policies found for ${providerFilter === 'ALL' ? 'all providers' : providerFilter}.`
                            }
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

