import time
import os

print(f"Starting dummy leak script with PID: {os.getpid()}")
print("This script will continuously allocate memory to simulate a memory leak.")

leaked_data = []
chunk_size = 5 * 1024 * 1024  # 5 MB per iteration

try:
    while True:
        print(f"Allocating {chunk_size / (1024*1024)} MB...")
        # Create a large byte array and append to list to prevent garbage collection
        leaked_data.append(bytearray(chunk_size))
        time.sleep(2)  # Wait 2 seconds between allocations to be visible in charts
except KeyboardInterrupt:
    print("Stopping leak script.")
