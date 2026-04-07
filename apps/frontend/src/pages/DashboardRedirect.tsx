import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth.context';
import { UserRole } from '@repo/shared-types';

export default function DashboardRedirect() {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;
        
        if (user.role === UserRole.ADMIN) {
            navigate('/admin/dashboard', { replace: true });
        } else if (user.role === UserRole.CLOUD_PROVIDER) {
            navigate('/cloud-provider/dashboard', { replace: true });
        } else {
            navigate('/user/dashboard', { replace: true });
        }
    }, [user, navigate]);

    return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );
}
