import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth.context';
import { UserRole } from '@repo/shared-types';
import {
    LayoutDashboard,
    ShieldCheck,
    ClipboardList,
    History,
    LogOut,
    Search,
    Bell,
    User,
    Cloud,
} from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
    const { logout, user } = useAuth();
    const location = useLocation();

    const isActive = (path: string) => location.pathname.startsWith(path);

    let navItems: { path: string, label: string, icon: any }[] = [];
    if (user?.role === UserRole.ADMIN) {
        navItems = [
            { path: '/admin/dashboard', label: 'Admin Overview', icon: LayoutDashboard },
            { path: '/policies', label: 'Policies', icon: ShieldCheck },
            { path: '/approvals', label: 'Approvals', icon: ClipboardList },
            { path: '/audit', label: 'Audit Logs', icon: History },
        ];
    } else if (user?.role === UserRole.CLOUD_PROVIDER) {
        navItems = [
            { path: '/cloud-provider/dashboard', label: 'Provider Console', icon: LayoutDashboard },
            { path: '/cloud-provider/policies', label: 'Policies', icon: ShieldCheck },
            { path: '/cloud-provider/approvals', label: 'Approvals', icon: ClipboardList },
        ];
    } else {
        navItems = [
            { path: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { path: '/user/storage', label: 'Storage', icon: Cloud },
            { path: '/user/notifications', label: 'Notifications', icon: Bell },
            { path: '/user/policies', label: 'Policies', icon: ShieldCheck },
            { path: '/user/logs', label: 'Logs', icon: History },
        ];
    }

    return (
        <div className="flex h-screen bg-background text-foreground">
            {/* Sidebar */}
            <aside className="w-64 glass-sidebar flex flex-col z-20">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg neon-glow-blue">
                            CF
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-gradient">CloudFade</h1>
                    </div>

                    <div className="mb-8 p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold truncate">{user?.firstName || 'User'}</p>
                            <p className="text-xs text-slate-500 truncate">{user?.role || 'Admin'}</p>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive(item.path)
                                            ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 ${isActive(item.path) ? 'text-blue-400' : 'group-hover:text-blue-400'}`} />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto p-6 border-t border-white/5">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 w-full px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors group"
                    >
                        <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-background to-background">
                {/* Top Header */}
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 backdrop-blur-md sticky top-0 z-10">
                    <div className="relative w-96 group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search governance logs..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all text-sm"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-colors relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-background"></span>
                        </button>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-auto p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

