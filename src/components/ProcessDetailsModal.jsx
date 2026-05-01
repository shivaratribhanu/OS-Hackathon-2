import React from 'react';
import { X, Skull, Activity, HardDrive, Clock, User, Terminal } from 'lucide-react';

const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const ProcessDetailsModal = ({ process, onClose, onKill }) => {
    if (!process) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
            <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-900/50">
                    <div className="flex items-center space-x-3">
                        <Terminal className="w-5 h-5 text-blue-400" />
                        <div>
                            <h2 className="text-lg font-bold text-white">{process.name}</h2>
                            <p className="text-xs text-slate-400 font-mono">PID: {process.pid}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                            <div className="flex items-center space-x-2 text-slate-400 mb-1">
                                <HardDrive className="w-4 h-4" />
                                <span className="text-xs font-semibold uppercase tracking-wider">Memory (RSS)</span>
                            </div>
                            <p className="text-2xl font-mono text-blue-400">{formatBytes(process.rss)}</p>
                        </div>
                        
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                            <div className="flex items-center space-x-2 text-slate-400 mb-1">
                                <Activity className="w-4 h-4" />
                                <span className="text-xs font-semibold uppercase tracking-wider">CPU Usage</span>
                            </div>
                            <p className="text-2xl font-mono text-emerald-400">{process.cpu_percent.toFixed(1)}%</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                                <span className="text-sm text-slate-400 flex items-center"><User className="w-3 h-3 mr-2"/> User</span>
                                <span className="text-sm text-slate-200">{process.username}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                                <span className="text-sm text-slate-400 flex items-center"><Activity className="w-3 h-3 mr-2"/> Threads</span>
                                <span className="text-sm text-slate-200">{process.num_threads}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-700/50 pb-2">
                                <span className="text-sm text-slate-400 flex items-center"><Clock className="w-3 h-3 mr-2"/> Started</span>
                                <span className="text-sm text-slate-200">{new Date(process.create_time * 1000).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-400">Status</span>
                                <span className="text-sm text-slate-200 capitalize">{process.status}</span>
                            </div>
                        </div>
                    </div>

                    <div className="col-span-2 bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Executable Path</span>
                        <p className="text-sm font-mono text-slate-300 break-all">{process.exe}</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-700 bg-slate-900/50 flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-slate-400">Leak Status:</span>
                        <span className={`text-sm font-semibold ${
                            process.leak_status === 'Suspected Leak' ? 'text-rose-400' :
                            process.leak_status === 'Warning' ? 'text-amber-400' : 'text-emerald-400'
                        }`}>
                            {process.leak_status}
                        </span>
                    </div>
                    <button 
                        onClick={() => {
                            if (window.confirm(`Are you sure you want to kill process ${process.name} (${process.pid})?`)) {
                                onKill(process.pid);
                            }
                        }}
                        className="flex items-center space-x-2 px-4 py-2 bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 rounded-lg transition-colors font-medium text-sm"
                    >
                        <Skull className="w-4 h-4" />
                        <span>Force Kill Process</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProcessDetailsModal;
