import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth.context';
import { Bell, CheckCircle, XCircle, Clock, Search } from 'lucide-react';
import { deletionWorkflowService, DeletionRequest, NotificationItem } from '../services/deletion-workflow.service';

export default function UserNotifications() {
    const { user } = useAuth();
    const [deletionRequests, setDeletionRequests] = useState<DeletionRequest[]>([]);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const requests = await deletionWorkflowService.listUserRequests();
                setDeletionRequests(requests);
                const notes = await deletionWorkflowService.notifications();
                setNotifications(notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            } catch (error) {
                console.error('Failed to fetch notifications', error);
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
    }, []);

    const handleRequestAction = async (requestId: string, approve: boolean) => {
        try {
            if (approve) {
                await deletionWorkflowService.userApprove(requestId);
            } else {
                await deletionWorkflowService.userReject(requestId);
            }
            const requests = await deletionWorkflowService.listUserRequests();
            setDeletionRequests(requests);
        } catch (error) {
            console.error('Failed to update deletion request status', error);
        }
    };

    const handleMarkNotificationRead = async (notificationId: string) => {
        try {
            await deletionWorkflowService.markNotificationRead(notificationId);
            const notes = await deletionWorkflowService.notifications();
            setNotifications(notes);
        } catch (error) {
            console.error('Failed to mark notification read', error);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-gradient">Notifications</h1>
                    <p className="text-slate-400">Updates on your policy approvals and system actions.</p>
                </div>
            </div>

            <div className="glass-card p-6 rounded-2xl">
                <h2 className="text-2xl font-bold text-white mb-4">Pending Deletion Requests</h2>
                {loading ? (
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}
                    </div>
                ) : deletionRequests.length === 0 ? (
                    <p className="text-slate-400">No pending deletion requests.</p>
                ) : (
                    deletionRequests.map((request) => (
                        <div key={request.id} className="flex justify-between items-center gap-3 bg-white/5 p-3 rounded-xl mb-2">
                            <div>
                                <p className="text-sm font-medium">File ID: {request.fileId}</p>
                                <p className="text-xs text-slate-400">Status: {request.status}</p>
                            </div>
                            {request.status === 'PENDING' && (
                                <div className="flex items-center gap-2">
                                    <button
                                        className="px-3 py-1 text-xs rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                        onClick={() => handleRequestAction(request.id, true)}
                                    >
                                        <CheckCircle className="w-3.5 h-3.5 inline-block mr-1" /> Approve
                                    </button>
                                    <button
                                        className="px-3 py-1 text-xs rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                                        onClick={() => handleRequestAction(request.id, false)}
                                    >
                                        <XCircle className="w-3.5 h-3.5 inline-block mr-1" /> Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            <div className="glass-card p-8 rounded-3xl space-y-6">
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <Search className="w-5 h-5 text-slate-500" />
                    <input type="text" placeholder="Filter notifications..." className="bg-transparent border-none outline-none text-sm w-full" />
                </div>

                <div className="space-y-4">
                    {loading ? (
                        [1, 2, 3].map(i => <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />)
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-20 text-slate-500">
                            <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p>No new notifications at this time.</p>
                        </div>
                    ) : (
                        notifications.map(notif => (
                        <div key={notif.id} className="p-6 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all flex flex-col gap-3">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-2">
                                    <Bell className="w-5 h-5 text-blue-400" />
                                    <p className="font-semibold text-white text-sm">{notif.message}</p>
                                </div>
                                <span className="text-[10px] text-slate-500 font-mono">
                                    {new Date(notif.createdAt).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex gap-2 items-center justify-between">
                                <span className={`text-xs rounded-full px-2 py-1 ${notif.status === 'UNREAD' ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-500/10 text-slate-300'}`}>
                                    {notif.status}
                                </span>
                                {notif.status === 'UNREAD' && (
                                    <button
                                        className="px-3 py-1 text-xs rounded-lg bg-blue-500/20 text-blue-200 hover:bg-blue-500/30"
                                        onClick={() => handleMarkNotificationRead(notif.id)}
                                    >
                                        Mark read
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                    )}
                </div>
            </div>
        </div>
    );
}
