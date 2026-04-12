import { useState, useEffect } from 'react';
import { useAuth } from '../store/auth.context';
import { Cloud, Clock, Eye, AlertTriangle, File as FileIcon, Upload, Trash2, Loader2 } from 'lucide-react';
import { getApprovals } from '../services/approval.service';
import { fileService, FileMetadata } from '../services/file.service';

export default function UserStorage() {
    const { user } = useAuth();
    const [approvalsCount, setApprovalsCount] = useState(0);
    const [files, setFiles] = useState<FileMetadata[]>([]);
    const [filesError, setFilesError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState<string>('ALL');

    useEffect(() => {
        fetchData();
    }, [selectedProvider]);

    const fetchData = async () => {
        setLoading(true);
        setFilesError(null);
        try {
            // Fetch files (critical)
            try {
                const providerParam = selectedProvider === 'ALL' ? 'ALL' : selectedProvider;
                const s3Files = await fileService.listFiles(providerParam);
                setFiles(s3Files);
            } catch (fileError) {
                console.error('Failed to fetch files:', fileError);
                setFiles([]);
                const errorMessage = (fileError as any)?.response?.data?.message || (fileError as Error)?.message || 'Failed to fetch files from selected provider(s).';
                setFilesError(Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage);
            }

            // Fetch approvals (optional, roles-dependent)
            try {
                const approvals = await getApprovals();
                setApprovalsCount(approvals.filter(a => a.status === 'PENDING').length);
            } catch (approvalError) {
                console.warn('Failed to fetch approvals (likely permission restricted):', approvalError);
                setApprovalsCount(0);
            }

        } catch (error) {
            console.error('Error in fetchData:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            // Default 30 day expiry for demo
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + 30);
            
            await fileService.uploadFile(file, expiryDate.toISOString(), selectedProvider);
            await fetchData();
            alert(`File "${file.name}" uploaded successfully to ${selectedProvider} with 30-day auto-expiry.`);
        } catch (error) {
            console.error(error);
            alert(`Upload failed. Please check your ${selectedProvider} configuration.`);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (fileId: string) => {
        if (!window.confirm('Are you sure you want to delete this file from storage?')) return;

        try {
            await fileService.deleteFile(fileId);
            await fetchData();
        } catch (error) {
            console.error(error);
            alert('Deletion failed.');
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleAutoDelete = () => {
        alert('Set Auto-Delete Timer applied to 30 days for selected resources.');
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Resources</h1>
                    <p className="text-slate-400 flex items-center gap-2">
                        Welcome back, <span className="text-white font-medium">{user?.firstName}</span>. Manage your allocated data and view activity.
                    </p>
                </div>
                <div className="flex gap-3">
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-sm font-medium text-white shadow-lg cursor-pointer ${uploading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20'}`}>
                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        {uploading ? 'Uploading...' : 'Upload Resource'}
                        <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
                    </label>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-amber-400">
                            <Cloud className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Active Storage Buckets</h3>
                    <p className="text-3xl font-bold tracking-tight">{new Set(files.map((file) => file.bucket)).size}</p>
                </div>
                
                <div className="glass-card p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-400">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-400 mb-1">Awaiting Approvals</h3>
                    <p className="text-3xl font-bold tracking-tight">{approvalsCount}</p>
                </div>
            </div>


            <div className="glass-card p-8 rounded-3xl space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Eye className="w-6 h-6 text-purple-400" />
                        <h3 className="text-xl font-bold">Recent File Operations</h3>
                    </div>
                    <div className="flex items-center gap-3">
                        <label className="text-sm font-medium text-slate-400">Provider:</label>
                        <select
                            value={selectedProvider}
                            onChange={(e) => setSelectedProvider(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="ALL">All</option>
                            <option value="AWS">AWS</option>
                            <option value="GCP">GCP</option>
                            <option value="AZURE">Azure</option>
                        </select>
                    </div>
                </div>
                <div className="space-y-4">
                    {filesError && (
                        <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/10 text-red-300 text-sm">
                            {filesError}
                        </div>
                    )}
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                    ) : files.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">
                            {selectedProvider === 'ALL' 
                                ? 'No files found in your storage across all providers.' 
                                : `No files found in ${selectedProvider} storage.`
                            }
                        </p>
                    ) : (
                        files.map(file => (
                            <div key={file.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                                        <FileIcon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-white text-sm">{file.name}</p>
                                        <p className="text-xs text-slate-400">
                                            {formatSize(file.size)} • {new Date(file.createdAt).toLocaleDateString()}
                                            <span className="ml-2 px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-[10px] font-medium">
                                                {file.provider}
                                            </span>
                                            {file.expiryDate && <span className="text-amber-500 ml-2 italic"> • Expires: {new Date(file.expiryDate).toLocaleDateString()}</span>}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                        Active
                                    </span>
                                    <button 
                                        onClick={() => handleDelete(file.id)}
                                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                        title="Delete from storage"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
