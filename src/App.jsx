import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProcessTable from './components/ProcessTable';
import MemoryChart from './components/MemoryChart';
import AlertPanel from './components/AlertPanel';
import ProcessDetailsModal from './components/ProcessDetailsModal';
import { fetchProcesses, fetchProcessHistory, fetchAlerts, killProcess } from './utils/api';
import { Search, Filter, Server, ShieldAlert, Zap } from 'lucide-react';

function App() {
    const [processes, setProcesses] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [isPaused, setIsPaused] = useState(false);
    
    // UI State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All'); // All, Suspicious, Normal
    const [sortConfig, setSortConfig] = useState({ key: 'rss', direction: 'desc' });
    
    // Selection
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [history, setHistory] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);

    const loadData = async () => {
        try {
            const procs = await fetchProcesses();
            setProcesses(procs);
            const alts = await fetchAlerts();
            setAlerts(alts);
            
            if (selectedProcess) {
                const hist = await fetchProcessHistory(selectedProcess.pid);
                setHistory(hist);
                
                // Update selected process details if modal is open
                const updatedProc = procs.find(p => p.pid === selectedProcess.pid);
                if (updatedProc) {
                    setSelectedProcess(updatedProc);
                }
            }
        } catch (error) {
            console.error("Failed to fetch data", error);
        }
    };

    useEffect(() => {
        loadData();
        const interval = setInterval(() => {
            if (!isPaused) {
                loadData();
            }
        }, 2000); // 2-second refresh
        return () => clearInterval(interval);
    }, [isPaused, selectedProcess]);

    const handleSort = (key) => {
        let direction = 'desc';
        if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = 'asc';
        }
        setSortConfig({ key, direction });
    };

    const handleSelectProcess = async (process) => {
        setSelectedProcess(process);
        const hist = await fetchProcessHistory(process.pid);
        setHistory(hist);
    };

    const handleKill = async (pid) => {
        try {
            const res = await killProcess(pid);
            if (res.success) {
                alert(res.message);
                setModalOpen(false);
                setSelectedProcess(null);
                loadData();
            } else {
                alert("Failed: " + res.error);
            }
        } catch (e) {
            alert("Error killing process");
        }
    };

    // Derived Metrics
    const totalMemBytes = processes.reduce((acc, p) => acc + p.rss, 0);
    const suspiciousCount = processes.filter(p => p.leak_status !== 'Normal').length;
    const highestConsumer = processes.length > 0 ? [...processes].sort((a,b)=>b.rss - a.rss)[0] : null;

    const formatBytes = (bytes) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
            <Navbar isPaused={isPaused} setIsPaused={setIsPaused} onRefresh={loadData} />
            
            <main className="flex-1 p-6 grid grid-cols-12 gap-6 h-[calc(100vh-73px)] overflow-hidden">
                
                {/* Left Column: Process List */}
                <div className="col-span-12 lg:col-span-8 flex flex-col space-y-6 h-full">
                    
                    {/* Summary Cards */}
                    <div className="grid grid-cols-4 gap-4 flex-shrink-0">
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex items-center space-x-4">
                            <div className="p-3 bg-blue-500/20 rounded-lg"><Server className="w-6 h-6 text-blue-400"/></div>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider">Total Processes</p>
                                <p className="text-2xl font-bold">{processes.length}</p>
                            </div>
                        </div>
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex items-center space-x-4">
                            <div className="p-3 bg-indigo-500/20 rounded-lg"><Zap className="w-6 h-6 text-indigo-400"/></div>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider">Total Memory</p>
                                <p className="text-2xl font-bold font-mono">{formatBytes(totalMemBytes)}</p>
                            </div>
                        </div>
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex items-center space-x-4">
                            <div className="p-3 bg-rose-500/20 rounded-lg"><ShieldAlert className="w-6 h-6 text-rose-400"/></div>
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider">Suspicious</p>
                                <p className="text-2xl font-bold text-rose-400">{suspiciousCount}</p>
                            </div>
                        </div>
                        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm flex items-center space-x-4">
                            <div className="p-3 bg-amber-500/20 rounded-lg"><Activity className="w-6 h-6 text-amber-400"/></div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-slate-400 uppercase tracking-wider">Top Consumer</p>
                                <p className="text-sm font-bold truncate">{highestConsumer?.name || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Controls & Table */}
                    <div className="flex-1 flex flex-col min-h-0 bg-slate-800 rounded-xl border border-slate-700 shadow-sm p-4">
                        <div className="flex justify-between items-center mb-4 flex-shrink-0">
                            <div className="relative w-64">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Search processes..." 
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-slate-200 placeholder-slate-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            
                            <div className="flex items-center space-x-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2">
                                <Filter className="w-4 h-4 text-slate-400" />
                                <select 
                                    className="bg-transparent text-sm focus:outline-none text-slate-300"
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                >
                                    <option value="All">All Processes</option>
                                    <option value="Suspicious">Suspicious / Warnings</option>
                                    <option value="Normal">Normal Only</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex-1 min-h-0">
                            <ProcessTable 
                                processes={processes} 
                                searchTerm={searchTerm}
                                filterStatus={filterStatus}
                                sortConfig={sortConfig}
                                onSort={handleSort}
                                onSelectProcess={(p) => {
                                    handleSelectProcess(p);
                                    setModalOpen(true);
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Charts and Alerts */}
                <div className="col-span-12 lg:col-span-4 flex flex-col space-y-6 h-full">
                    <div className="h-1/2 min-h-0">
                        <MemoryChart history={history} processName={selectedProcess?.name} />
                    </div>
                    <div className="h-1/2 min-h-0">
                        <AlertPanel alerts={alerts} />
                    </div>
                </div>

            </main>

            {modalOpen && selectedProcess && (
                <ProcessDetailsModal 
                    process={selectedProcess} 
                    onClose={() => setModalOpen(false)}
                    onKill={handleKill}
                />
            )}
        </div>
    );
}

export default App;
