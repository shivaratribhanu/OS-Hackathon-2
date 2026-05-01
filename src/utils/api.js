const API_BASE = 'http://localhost:5000/api';

export const fetchProcesses = async () => {
    const res = await fetch(`${API_BASE}/processes`);
    return res.json();
};

export const fetchProcessHistory = async (pid) => {
    const res = await fetch(`${API_BASE}/process/${pid}/history`);
    return res.json();
};

export const fetchAlerts = async () => {
    const res = await fetch(`${API_BASE}/alerts`);
    return res.json();
};

export const killProcess = async (pid) => {
    const res = await fetch(`${API_BASE}/process/${pid}/kill`, { method: 'POST' });
    return res.json();
};
