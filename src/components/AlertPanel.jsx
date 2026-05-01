import React from 'react';
import { ShieldAlert, AlertTriangle, Info } from 'lucide-react';

const AlertPanel = ({ alerts }) => {
    return (
        <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg flex flex-col h-full overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-700 bg-slate-900/50">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>Real-Time Alerts</span>
                    <span className="bg-slate-700 text-xs px-2 py-0.5 rounded-full text-slate-300">{alerts.length}</span>
                </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {alerts.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500/50" />
                        <p className="text-sm">System is stable. No leaks detected.</p>
                    </div>
                ) : (
                    alerts.map((alert) => (
                        <div 
                            key={alert.id}
                            className={`p-3 rounded-lg border ${
                                alert.severity === 'High' 
                                ? 'bg-red-500/10 border-red-500/20 text-red-200' 
                                : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
                            } flex items-start space-x-3`}
                        >
                            <div className="mt-0.5">
                                {alert.severity === 'High' ? (
                                    <ShieldAlert className="w-4 h-4 text-red-400" />
                                ) : (
                                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-sm truncate">{alert.name}</span>
                                    <span className="text-xs opacity-70">
                                        {new Date(alert.timestamp * 1000).toLocaleTimeString()}
                                    </span>
                                </div>
                                <p className="text-xs mt-1 opacity-90 break-words">{alert.reason}</p>
                                <p className="text-xs mt-1 font-mono opacity-70">PID: {alert.pid}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// CheckCircle2 needs to be imported if used in empty state
import { CheckCircle2 } from 'lucide-react';

export default AlertPanel;
