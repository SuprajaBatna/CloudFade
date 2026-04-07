import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/auth.context';
import { UserRole } from '@repo/shared-types';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import UserStorage from './pages/UserStorage';
import UserNotifications from './pages/UserNotifications';
import UserPolicies from './pages/UserPolicies';
import UserLogs from './pages/UserLogs';
import CloudProviderDashboard from './pages/CloudProviderDashboard';
import DashboardRedirect from './pages/DashboardRedirect';
import PolicyList from './pages/PolicyList';
import PolicyForm from './pages/PolicyForm';
import ApprovalList from './pages/ApprovalList';
import AuditLogs from './pages/AuditLogs';
import Layout from './layouts/Layout';
import AccessDenied from './pages/AccessDenied';

const ProtectedRoute = () => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return (
        <Layout>
            <Outlet />
        </Layout>
    );
};

const RoleRoute = ({ allowedRoles }: { allowedRoles: string[] }) => {
    const { user, isAuthenticated } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (!user || !allowedRoles.includes(user.role)) return <Navigate to="/access-denied" replace />;
    return <Outlet />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<DashboardRedirect />} />
                        <Route path="/access-denied" element={<AccessDenied />} />
                        
                        {/* Admin Routes */}
                        <Route element={<RoleRoute allowedRoles={[UserRole.ADMIN]} />}>
                            <Route path="/admin/dashboard" element={<AdminDashboard />} />
                            <Route path="/policies" element={<PolicyList />} />
                            <Route path="/policies/new" element={<PolicyForm />} />
                            <Route path="/policies/:id/edit" element={<PolicyForm />} />
                            <Route path="/approvals" element={<ApprovalList />} />
                            <Route path="/audit" element={<AuditLogs />} />
                        </Route>

                        {/* User Routes */}
                        <Route element={<RoleRoute allowedRoles={[UserRole.USER]} />}>
                            <Route path="/user/dashboard" element={<UserDashboard />} />
                            <Route path="/user/storage" element={<UserStorage />} />
                            <Route path="/user/notifications" element={<UserNotifications />} />
                            <Route path="/user/policies" element={<UserPolicies />} />
                            <Route path="/user/logs" element={<UserLogs />} />
                        </Route>

                        {/* Cloud Provider Routes */}
                        <Route element={<RoleRoute allowedRoles={[UserRole.CLOUD_PROVIDER]} />}>
                            <Route path="/cloud-provider/dashboard" element={<CloudProviderDashboard />} />
                            <Route path="/cloud-provider/policies" element={<PolicyList />} />
                            <Route path="/cloud-provider/approvals" element={<ApprovalList />} />
                        </Route>
                    </Route>

                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
