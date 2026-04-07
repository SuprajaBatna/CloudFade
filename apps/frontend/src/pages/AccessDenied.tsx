import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AccessDenied() {
    return (
        <div className="flex items-center justify-center min-h-[80vh] bg-background">
            <div className="text-center p-8 glass-card rounded-[2rem] max-w-md w-full animate-in fade-in zoom-in-95 duration-500">
                <div className="mx-auto w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                    <ShieldAlert className="w-10 h-10 text-red-500" />
                </div>
                <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Access Denied</h1>
                <p className="text-slate-400 mb-8 leading-relaxed font-medium">
                    You don't have the required permissions to view this page. Please contact your administrator if you believe this is an error.
                </p>
                <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 w-full bg-white/5 hover:bg-white/10 text-white font-bold py-3 px-6 rounded-xl transition-all border border-white/10"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Return to Dashboard
                </Link>
            </div>
        </div>
    );
}
