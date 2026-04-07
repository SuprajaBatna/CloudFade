import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth.context';
import { LayoutDashboard, Cloud, Bell, ShieldCheck, History, TrendingUp, Activity, CheckCircle, XCircle } from 'lucide-react';
import { fileService } from '../services/file.service';
import { getAuditLogs } from '../services/audit.service';
import { deletionWorkflowService, DeletionRequest } from '../services/deletion-workflow.service';
import { Link } from 'react-router-dom';

export default function UserDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ totalFiles: 0, totalSize: 0 });
    const [recentLogs, setRecentLogs] = useState<any[]>([]);
    const [pendingRequests, setPendingRequests] = useState<DeletionRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [s3Stats, logs, requests] = await Promise.all([
                    fileService.getStats(),
                    getAuditLogs(),
                    deletionWorkflowService.listUserRequests(),
                ]);
                setStats(s3Stats);
                setRecentLogs(logs.slice(0, 5));
                setPendingRequests(requests.filter(r => r.status === 'PENDING'));
            } catch (error) {
                console.error('Failed to fetch user dashboard data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleRequestAction = async (requestId: string, approve: boolean) => {
        try {
            if (approve) {
                await deletionWorkflowService.userApprove(requestId);
            } else {
                await deletionWorkflowService.userReject(requestId);
            }
            const requests = await deletionWorkflowService.listUserRequests();
            setPendingRequests(requests.filter(r => r.status === 'PENDING'));
        } catch (error) {
            console.error('Failed to update request status', error);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Dashboard</h1>
                    <p className="text-slate-400 flex items-center gap-2">
                        Welcome back, <span className="text-white font-medium">{user?.firstName}</span>. Your governance overview.
                    </p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-blue-500/20 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                            <Cloud className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Total Files in S3</h3>
                    <p className="text-3xl font-bold tracking-tight">{loading ? '...' : stats.totalFiles}</p>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Storage Utilized</h3>
                    <p className="text-3xl font-bold tracking-tight">{loading ? '...' : formatSize(stats.totalSize)}</p>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-white/5 hover:border-amber-500/20 transition-all group hidden lg:block">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
                            <Activity className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Security Health</h3>
                    <p className="text-3xl font-bold tracking-tight text-green-400">Optimized</p>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold">Pending Deletion Requests</h2>
                    <Link to="/user/notifications" className="text-sm text-blue-400 hover:text-blue-300">View all</Link>
                </div>
                {loading ? (
                    <p className="text-slate-400">Loading requests...</p>
                ) : pendingRequests.length === 0 ? (
                    <p className="text-slate-500">No pending deletion requests at this time.</p>
                ) : (
                    <div className="space-y-3">
                        {pendingRequests.map((request) => (
                            <div key={request.id} className="flex items-center justify-between bg-white/5 p-3 rounded-lg">
                                <div>
                                    <p className="text-sm text-white">File: {request.fileId}</p>
                                    <p className="text-xs text-slate-400">Requested: {new Date(request.createdAt).toLocaleString()}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleRequestAction(request.id, true)}
                                        className="px-3 py-1 text-xs rounded-md bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                    >
                                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" /> Approve
                                    </button>
                                    <button
                                        onClick={() => handleRequestAction(request.id, false)}
                                        className="px-3 py-1 text-xs rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/30"
                                    >
                                        <XCircle className="w-3.5 h-3.5 inline mr-1" /> Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2 glass-card p-8 rounded-3xl space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <History className="w-6 h-6 text-cyan-400" />
                            <h3 className="text-xl font-bold">Recent Operations</h3>
                        </div>
                        <Link to="/user/logs" className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest">
                            View All
                        </Link>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse" />)}
                            </div>
                        ) : recentLogs.length === 0 ? (
                            <p className="text-slate-500 text-sm italic">No recent activity found.</p>
                        ) : (
                            recentLogs.map((log) => (
                                <div key={log.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 transition-colors group hover:bg-white/10">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-lg ${
                                            log.action === 'UPLOAD' ? 'bg-green-500/20 text-green-400' :
                                            log.action === 'DELETE' ? 'bg-red-500/20 text-red-400' :
                                            'bg-blue-500/20 text-blue-400'
                                        }`}>
                                            <Activity className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-white">{log.action}</p>
                                            <p className="text-xs text-slate-500">{log.details}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-medium text-slate-500">{new Date(log.timestamp).toLocaleDateString()}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions / Shortcuts */}
                <div className="space-y-6">
                    <div className="glass-card p-8 rounded-3xl space-y-6">
                        <h3 className="text-lg font-bold">Recommended Actions</h3>
                        <div className="space-y-3">
                            <Link to="/user/storage" className="flex items-center gap-3 p-4 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-2xl transition-all group">
                                <Cloud className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                                <span className="text-sm font-semibold">Manage S3 Storage</span>
                            </Link>
                            <Link to="/user/notifications" className="flex items-center gap-3 p-4 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/20 rounded-2xl transition-all group">
                                <Bell className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                                <span className="text-sm font-semibold">Review Notifications</span>
                            </Link>
                            <Link to="/user/policies" className="flex items-center gap-3 p-4 bg-slate-800/50 hover:bg-slate-800 border border-white/5 rounded-2xl transition-all group">
                                <ShieldCheck className="w-5 h-5 text-slate-400 group-hover:scale-110 transition-transform" />
                                <span className="text-sm font-semibold text-slate-300">View Active Policies</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
