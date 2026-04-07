import { useState, useEffect } from 'react';
import { History, Search, Filter, ArrowUpRight, ArrowDownRight, RefreshCw, Loader2 } from 'lucide-react';
import { getAuditLogs } from '../services/audit.service';

export default function UserLogs() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading(true);
            try {
                const data = await getAuditLogs();
                setLogs(data);
            } catch (error) {
                console.error('Failed to fetch logs', error);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.details.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             log.action.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'ALL' || log.action === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-gradient">Audit History</h1>
                    <p className="text-slate-400">Complete record of every resource lifecycle event linked to your account.</p>
                </div>
            </div>

            <div className="glass-card p-8 rounded-3xl space-y-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10 group focus-within:border-blue-500/50 transition-all">
                        <Search className="w-5 h-5 text-slate-500 group-focus-within:text-blue-400" />
                        <input 
                            type="text" 
                            placeholder="Search by action or resource ID..." 
                            className="bg-transparent border-none outline-none text-sm w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                        <Filter className="w-5 h-5 text-slate-500" />
                        <select 
                            className="bg-transparent border-none outline-none text-sm text-slate-300"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="ALL">All Actions</option>
                            <option value="UPLOAD">Uploads</option>
                            <option value="DELETE">Deletions</option>
                            <option value="AUTO_DELETE">Auto-Deletions</option>
                            <option value="POLICY_EXPIRED_DATA_DELETED">Policy Expiry</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="pb-4 text-xs font-bold text-slate-500 uppercase tracking-widest pl-4">Timestamp</th>
                                <th className="pb-4 text-xs font-bold text-slate-500 uppercase tracking-widest px-4">Action</th>
                                <th className="pb-4 text-xs font-bold text-slate-500 uppercase tracking-widest px-4">Details</th>
                                <th className="pb-4 text-xs font-bold text-slate-500 uppercase tracking-widest px-4">Entity ID</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i}>
                                        <td colSpan={4} className="py-6 px-4"><div className="h-4 bg-white/5 rounded animate-pulse" /></td>
                                    </tr>
                                ))
                            ) : filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="py-20 text-center text-slate-500 italic">No logs found matching your criteria.</td>
                                </tr>
                            ) : (
                                filteredLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="py-5 pl-4">
                                            <span className="text-xs text-slate-400 font-mono">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="py-5 px-4">
                                            <div className="flex items-center gap-2">
                                                {log.action === 'UPLOAD' ? <ArrowUpRight className="w-4 h-4 text-green-400" /> : 
                                                 log.action === 'DELETE' ? <ArrowDownRight className="w-4 h-4 text-red-400" /> :
                                                 <RefreshCw className="w-4 h-4 text-blue-400" />}
                                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                                    log.action === 'UPLOAD' ? 'bg-green-500/10 text-green-400' :
                                                    log.action === 'DELETE' ? 'bg-red-500/10 text-red-400' :
                                                    'bg-blue-500/10 text-blue-400'
                                                }`}>
                                                    {log.action}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-4 max-w-sm">
                                            <p className="text-sm text-slate-300 truncate font-medium">{log.details}</p>
                                        </td>
                                        <td className="py-5 px-4">
                                            <span className="text-[10px] bg-slate-800 text-slate-500 px-2 py-1 rounded font-mono border border-white/5">
                                                {log.resourceId || 'N/A'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
