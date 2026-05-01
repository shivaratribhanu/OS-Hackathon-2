import React from 'react';
import { Activity, Play, Pause, RefreshCw, Download } from 'lucide-react';

const Navbar = ({ isPaused, setIsPaused, onRefresh }) => {
    return (
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700 shadow-sm">
            <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                    <Activity className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white tracking-wide">Memory Profiler</h1>
                    <p className="text-xs text-slate-400">& Leak Detector</p>
                </div>
            </div>
            
            <div className="flex items-center space-x-3">
                <button 
                    onClick={() => setIsPaused(!isPaused)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                        isPaused ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span className="text-sm font-medium">{isPaused ? 'Resume' : 'Pause'}</span>
                </button>
                
                <button 
                    onClick={onRefresh}
                    className="p-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors"
                    title="Manual Refresh"
                >
                    <RefreshCw className="w-4 h-4" />
                </button>

                <a 
                    href="http://localhost:5000/api/export/csv" 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded-lg transition-colors"
                >
                    <Download className="w-4 h-4" />
                    <span className="text-sm font-medium">Export CSV</span>
                </a>
            </div>
        </div>
    );
};

export default Navbar;
