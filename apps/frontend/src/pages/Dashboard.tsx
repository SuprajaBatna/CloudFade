import { useAuth } from '../store/auth.context';
import DeletionTracker from '../components/DeletionTracker';
import {
    Zap,
    Shield,
    Activity,
    BarChart3,
    AlertCircle,
    TrendingUp,
    Settings
} from 'lucide-react';

export default function Dashboard() {
    const { user } = useAuth();

    const stats = [
        { label: 'Active Policies', value: '12', icon: Shield, color: 'text-blue-400', trend: '+2 this week' },
        { label: 'Total Deletions', value: '1,204', icon: Zap, color: 'text-purple-400', trend: '85% automated' },
        { label: 'Compliance Score', value: '98%', icon: BarChart3, color: 'text-cyan-400', trend: 'Target: 95%' },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Platform Overview</h1>
                    <p className="text-slate-400 flex items-center gap-2">
                        Welcome back, <span className="text-white font-medium">{user?.firstName}</span>. Your infrastructure is secure.
                        <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse ml-2" title="Live monitoring active"></span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors text-sm font-medium">
                        <Activity className="w-4 h-4" />
                        Live Feed
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors text-sm font-medium text-white shadow-lg shadow-blue-500/20">
                        <Settings className="w-4 h-4" />
                        Configure
                    </button>
                </div>
            </div>

            {/* Live Monitoring Section (Primary Focus) */}
            <section className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative">
                    <DeletionTracker />
                </div>
            </section>

            {/* Quick Stats Grid */}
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

            {/* Insights and Activity Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Governance Insights Card */}
                <div className="lg:col-span-2 glass-card p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 text-cyan-400" />
                        <h3 className="text-xl font-bold">Governance Intelligence</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <p className="text-slate-400 text-sm leading-relaxed">
                                AI-driven monitoring is currently analyzing <span className="text-white font-medium">S3 storage spikes</span> and identifying orphaned snapshots across all regions.
                            </p>
                            <div className="flex items-center gap-4 py-3 px-4 bg-white/5 border border-white/5 rounded-2xl">
                                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                                <span className="text-xs text-slate-300">3 buckets flagged for exceeding retention limits.</span>
                            </div>
                        </div>
                        <div className="aspect-[16/9] bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden group">
                            <div className="w-full h-full p-4 flex flex-col justify-end bg-black/40 group-hover:bg-black/20 transition-all duration-500">
                                <p className="font-bold text-sm">Storage Optimization</p>
                                <p className="text-[10px] text-slate-400">View detailed forecast →</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* System Status / Mini Sidebar style */}
                <div className="glass-card p-6 rounded-3xl space-y-6 flex flex-col">
                    <h3 className="text-lg font-bold px-2">Cloud Connectivity</h3>
                    <div className="flex-1 space-y-4">
                        {[
                            { name: 'AWS Production', status: 'Healthy', signal: 'bg-green-500' },
                            { name: 'AWS Sandbox', status: 'Warning', signal: 'bg-amber-500' },
                            { name: 'AI Reasoning API', status: 'Standby', signal: 'bg-blue-500' }
                        ].map((node) => (
                            <div key={node.name} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${node.signal} neon-glow-blue`}></div>
                                    <span className="text-sm font-medium">{node.name}</span>
                                </div>
                                <span className="text-[10px] text-slate-500 font-bold uppercase">{node.status}</span>
                            </div>
                        ))}
                    </div>
                    <button className="w-full py-4 text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-400/5 hover:bg-blue-400/10 rounded-2xl border border-blue-400/10 transition-all">
                        View Network Map
                    </button>
                </div>
            </div>
        </div>
    );
}

