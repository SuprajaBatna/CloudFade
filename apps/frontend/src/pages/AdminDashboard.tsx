import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth.context';
import DeletionTracker from '../components/DeletionTracker';
import { Shield, Zap, BarChart3, TrendingUp, AlertCircle, Settings, Activity, ListOrdered } from 'lucide-react';
import { getPolicies } from '../services/policy.service';
import { getApprovals } from '../services/approval.service';
import { getAuditLogs } from '../services/audit.service';
import { getLogs } from '../services/log.service';
import { fileService } from '../services/file.service';

export default function AdminDashboard() {
    const { user } = useAuth();
    const [recentLogs, setRecentLogs] = useState<any[]>([]);
    const [systemLogs, setSystemLogs] = useState<any[]>([]);
    const [stats, setStats] = useState([
        { label: 'Active Policies', value: '...', icon: Shield, color: 'text-blue-400', trend: 'Loading' },
        { label: 'Total Deletions', value: '1,204', icon: Zap, color: 'text-purple-400', trend: '85% automated' },
        { label: 'Pending Approvals', value: '...', icon: AlertCircle, color: 'text-amber-400', trend: 'Loading' },
    ]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [policies, approvals, logs, systemLogsData, s3Stats] = await Promise.all([
                    getPolicies(),
                    getApprovals(),
                    getAuditLogs(),
                    getLogs({ from: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), to: new Date().toISOString() }),
                    fileService.getStats()
                ]);

                const formatSize = (bytes: number) => {
                    const k = 1024;
                    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
                    if (bytes === 0) return '0 Bytes';
                    const i = Math.floor(Math.log(bytes) / Math.log(k));
                    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
                };

                setStats([
                    { label: 'Active Policies', value: policies.filter(p => p.status === 'ACTIVE').length.toString(), icon: Shield, color: 'text-blue-400', trend: 'Live' },
                    { label: 'S3 Files', value: s3Stats.totalFiles.toString(), icon: Zap, color: 'text-purple-400', trend: formatSize(s3Stats.totalSize) },
                    { label: 'Pending Approvals', value: approvals.filter(a => a.status === 'PENDING').length.toString(), icon: AlertCircle, color: 'text-amber-400', trend: 'Needs review' },
                ]);

                setRecentLogs(logs.slice(0, 5));
                setSystemLogs(systemLogsData.slice(0, 10));
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            }
        };
        fetchDashboardData();
    }, []);

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Admin Overview</h1>
                    <p className="text-slate-400 flex items-center gap-2">
                        Welcome back, <span className="text-white font-medium">{user?.firstName}</span>. System is fully operational.
                        <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse ml-2" title="Live monitoring active"></span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors text-sm font-medium">
                        <Activity className="w-4 h-4" />
                        Live Logs
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors text-sm font-medium text-white shadow-lg shadow-blue-500/20">
                        <Settings className="w-4 h-4" />
                        Config
                    </button>
                </div>
            </div>

            <section className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative">
                    <DeletionTracker />
                </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="glass-card p-6 rounded-2xl group hover:border-white/20 transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl bg-white/5 border border-white/5 ${stat.color}`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-white/5 px-2 py-1 rounded-full">
                                {stat.trend}
                            </span>
                        </div>
                        <h3 className="text-sm font-medium text-slate-400 mb-1">{stat.label}</h3>
                        <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                    </div>
                ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 glass-card p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 text-cyan-400" />
                        <h3 className="text-xl font-bold">Policy Compliance Feed</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                         <div className="space-y-3">
                            <p className="text-slate-400 text-sm leading-relaxed">
                                AI-driven monitoring is currently analyzing <span className="text-white font-medium">S3 storage spikes</span> globally.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-3">
                        <ListOrdered className="w-6 h-6 text-purple-400" />
                        <h3 className="text-xl font-bold">Log Timeline</h3>
                    </div>
                    <div className="space-y-4">
                        {systemLogs.length > 0 ? systemLogs.map(log => (
                            <div key={log.id} className="text-sm pb-3 border-b border-white/5 last:border-0">
                                <div className="flex justify-between gap-4">
                                    <span className="font-bold text-white">{log.action}</span>
                                    <span className="text-slate-400 text-[10px]">{new Date(log.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="text-slate-300 text-xs">{log.details || 'No details provided'}</p>
                                <p className="text-[10px] text-slate-500">fileId: {log.fileId ?? 'n/a'} userId: {log.userId ?? 'n/a'}</p>
                            </div>
                        )) : (
                            <span className="text-slate-500 text-sm">No recent logs available.</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
