import psutil
import time
from collections import deque
import threading

class LeakDetector:
    def __init__(self, history_size=20, threshold_mb=1024):
        self.history_size = history_size
        self.threshold_bytes = threshold_mb * 1024 * 1024
        # Mapping from pid to a deque of (timestamp, rss_bytes, vms_bytes)
        self.process_history = {}
        self.alerts = deque(maxlen=100) # Keep last 100 alerts
        self.lock = threading.Lock()
        
    def add_alert(self, pid, name, reason, severity):
        alert = {
            "id": f"{pid}-{time.time()}",
            "pid": pid,
            "name": name,
            "reason": reason,
            "severity": severity,
            "timestamp": time.time()
        }
        with self.lock:
            self.alerts.appendleft(alert)

    def analyze_process(self, process_info):
        """Analyze a single process for potential memory leaks."""
        pid = process_info['pid']
        rss = process_info['rss']
        vms = process_info['vms']
        name = process_info['name']
        now = time.time()

        with self.lock:
            if pid not in self.process_history:
                self.process_history[pid] = deque(maxlen=self.history_size)
            
            history = self.process_history[pid]
            history.append((now, rss, vms))
            
            status = "Normal"
            
            # Not enough data to analyze trends
            if len(history) < 5:
                return status
            
            # Rule 1: Threshold breach
            if rss > self.threshold_bytes:
                self.add_alert(pid, name, f"Memory threshold breached (> {self.threshold_bytes / (1024*1024):.0f} MB)", "High")
                return "Suspected Leak"

            # Rule 2: Continuous growth over last 5 samples
            recent_samples = list(history)[-5:]
            continuous_growth = all(recent_samples[i][1] < recent_samples[i+1][1] for i in range(len(recent_samples)-1))
            
            if continuous_growth:
                growth_amount = recent_samples[-1][1] - recent_samples[0][1]
                if growth_amount > 5 * 1024 * 1024:  # Grew more than 5MB in 5 samples
                    self.add_alert(pid, name, "Continuous memory growth detected", "Warning")
                    return "Warning"
                
            # Rule 3: High growth rate (e.g., grew by 50MB within history window)
            oldest_rss = history[0][1]
            if (rss - oldest_rss) > 50 * 1024 * 1024:
                self.add_alert(pid, name, "High memory growth rate detected", "High")
                return "Suspected Leak"
                
            return status

    def get_alerts(self):
        with self.lock:
            return list(self.alerts)
            
    def get_history(self, pid):
        with self.lock:
            if pid in self.process_history:
                # Convert to frontend-friendly format
                return [{"timestamp": t, "rss": r, "vms": v} for t, r, v in self.process_history[pid]]
            return []

    def cleanup_dead_processes(self, active_pids):
        """Remove processes that are no longer running to free memory."""
        with self.lock:
            dead_pids = set(self.process_history.keys()) - set(active_pids)
            for pid in dead_pids:
                del self.process_history[pid]

detector = LeakDetector()
