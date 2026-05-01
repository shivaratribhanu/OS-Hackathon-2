import React from 'react';
import { AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';

const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const ProcessTable = ({ processes, searchTerm, filterStatus, sortConfig, onSort, onSelectProcess }) => {
    
    let filtered = processes.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (filterStatus !== 'All') {
        if (filterStatus === 'Suspicious') {
            filtered = filtered.filter(p => p.leak_status !== 'Normal');
        } else {
            filtered = filtered.filter(p => p.leak_status === filterStatus);
        }
    }

    filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const getStatusIcon = (status) => {
        if (status === 'Suspected Leak') return <ShieldAlert className="w-4 h-4 text-red-400" />;
        if (status === 'Warning') return <AlertCircle className="w-4 h-4 text-amber-400" />;
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    };

    return (
        <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden flex flex-col h-full">
            <div className="overflow-y-auto flex-1">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-900/50 sticky top-0 backdrop-blur-sm">
                        <tr>
                            <th className="px-4 py-3 cursor-pointer hover:text-white" onClick={() => onSort('pid')}>PID</th>
                            <th className="px-4 py-3 cursor-pointer hover:text-white" onClick={() => onSort('name')}>Name</th>
                            <th className="px-4 py-3 cursor-pointer hover:text-white" onClick={() => onSort('rss')}>Memory (RSS)</th>
                            <th className="px-4 py-3 cursor-pointer hover:text-white" onClick={() => onSort('cpu_percent')}>CPU %</th>
                            <th className="px-4 py-3 cursor-pointer hover:text-white" onClick={() => onSort('leak_status')}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(p => (
                            <tr 
                                key={p.pid} 
                                onClick={() => onSelectProcess(p)}
                                className={`border-b border-slate-700/50 cursor-pointer transition-colors ${
                                    p.leak_status === 'Suspected Leak' ? 'bg-red-500/5 hover:bg-red-500/10' :
                                    p.leak_status === 'Warning' ? 'bg-amber-500/5 hover:bg-amber-500/10' :
                                    'hover:bg-slate-700/50'
                                }`}
                            >
                                <td className="px-4 py-3 font-mono text-slate-400">{p.pid}</td>
                                <td className="px-4 py-3 font-medium text-slate-200">{p.name}</td>
                                <td className="px-4 py-3 font-mono text-blue-300">{formatBytes(p.rss)}</td>
                                <td className="px-4 py-3 font-mono">{p.cpu_percent.toFixed(1)}%</td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center space-x-2">
                                        {getStatusIcon(p.leak_status)}
                                        <span className={
                                            p.leak_status === 'Suspected Leak' ? 'text-red-400' :
                                            p.leak_status === 'Warning' ? 'text-amber-400' : 'text-emerald-400'
                                        }>
                                            {p.leak_status}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <div className="p-8 text-center text-slate-500">
                        No processes found matching criteria.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProcessTable;
