import os
import time
import psutil
from flask import Flask, jsonify, request
from flask_cors import CORS
from detector import detector
import csv
from io import StringIO
from flask import Response

app = Flask(__name__)
CORS(app)

def get_process_details(p):
    try:
        mem_info = p.memory_info()
        return {
            'pid': p.pid,
            'name': p.name(),
            'rss': mem_info.rss,
            'vms': mem_info.vms,
            'memory_percent': p.memory_percent(),
            'cpu_percent': p.cpu_percent(interval=None), # Non-blocking
            'status': p.status(),
            'username': p.username() if hasattr(p, 'username') else 'N/A',
            'create_time': p.create_time(),
            'exe': p.exe() if hasattr(p, 'exe') else 'N/A',
            'num_threads': p.num_threads() if hasattr(p, 'num_threads') else 0
        }
    except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
        return None

@app.route('/api/processes', methods=['GET'])
def get_processes():
    processes = []
    active_pids = set()
    
    for p in psutil.process_iter(['pid', 'name']):
        details = get_process_details(p)
        if details:
            status = detector.analyze_process(details)
            details['leak_status'] = status
            processes.append(details)
            active_pids.add(p.pid)
            
    # Cleanup dead processes from history
    detector.cleanup_dead_processes(active_pids)
    
    return jsonify(processes)

@app.route('/api/process/<int:pid>/history', methods=['GET'])
def get_process_history(pid):
    history = detector.get_history(pid)
    return jsonify(history)

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    return jsonify(detector.get_alerts())

@app.route('/api/process/<int:pid>/kill', methods=['POST'])
def kill_process(pid):
    try:
        p = psutil.Process(pid)
        p.terminate()
        p.wait(timeout=3)
        return jsonify({"success": True, "message": f"Process {pid} terminated."})
    except psutil.NoSuchProcess:
        return jsonify({"success": False, "error": "Process not found."}), 404
    except psutil.AccessDenied:
        return jsonify({"success": False, "error": "Access denied. Try running as Administrator/Root."}), 403
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/export/csv', methods=['GET'])
def export_csv():
    processes = []
    for p in psutil.process_iter():
        details = get_process_details(p)
        if details:
            status = detector.analyze_process(details)
            details['leak_status'] = status
            processes.append(details)
            
    si = StringIO()
    writer = csv.writer(si)
    writer.writerow(['PID', 'Name', 'RSS (Bytes)', 'VMS (Bytes)', 'Memory %', 'CPU %', 'Status', 'Leak Status'])
    
    for p in processes:
        writer.writerow([p['pid'], p['name'], p['rss'], p['vms'], p['memory_percent'], p['cpu_percent'], p['status'], p['leak_status']])
        
    output = si.getvalue()
    return Response(
        output,
        mimetype="text/csv",
        headers={"Content-disposition": "attachment; filename=processes_export.csv"}
    )

if __name__ == '__main__':
    # Initialize CPU percent for all processes
    for p in psutil.process_iter():
        try:
            p.cpu_percent(interval=None)
        except:
            pass
    app.run(port=5000, debug=True)
