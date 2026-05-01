import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-xl text-sm">
                <p className="text-slate-400 mb-2">{new Date(label * 1000).toLocaleTimeString()}</p>
                {payload.map((entry, index) => (
                    <div key={index} className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-slate-300">{entry.name}:</span>
                        <span className="font-mono font-medium" style={{ color: entry.color }}>
                            {formatBytes(entry.value)}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const MemoryChart = ({ history, processName }) => {
    if (!history || history.length === 0) {
        return (
            <div className="h-full flex items-center justify-center text-slate-500 bg-slate-800 rounded-xl border border-slate-700 shadow-lg">
                <p>Select a process to view memory history</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-slate-800 rounded-xl border border-slate-700 shadow-lg p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                <span>Live Memory Usage: <span className="text-white">{processName}</span></span>
            </h3>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis 
                            dataKey="timestamp" 
                            type="number" 
                            domain={['dataMin', 'dataMax']} 
                            tickFormatter={(unixTime) => new Date(unixTime * 1000).toLocaleTimeString()}
                            stroke="#64748b"
                            fontSize={12}
                        />
                        <YAxis 
                            tickFormatter={formatBytes} 
                            stroke="#64748b"
                            fontSize={12}
                            width={80}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
                        <Line 
                            type="monotone" 
                            dataKey="rss" 
                            name="RSS (Resident)" 
                            stroke="#3b82f6" 
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                        />
                        <Line 
                            type="monotone" 
                            dataKey="vms" 
                            name="VMS (Virtual)" 
                            stroke="#8b5cf6" 
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default MemoryChart;
