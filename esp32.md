# esp32_receiver.py
import machine
import os
import ubinascii
import time
import gc

# UART Configuration
uart = machine.UART(1, baudrate=115200, tx=17, rx=16)

# Constants
UPLOAD_DIR = "/uploads"
TIMEOUT_MS = 5000  # 5 seconds timeout
MAX_RETRIES = 3
MIN_FREE_RAM = 50000  # 50KB minimum free RAM

# Ensure upload directory exists
try:
    if UPLOAD_DIR not in os.listdir():
        os.mkdir(UPLOAD_DIR)
except:
    pass

# Global state
current_file = None
expected_chunk = 0
last_activity = 0
file_metadata = {}

# ===== UTILITY FUNCTIONS =====

def calculate_crc32(data):
    """Calculate CRC32 checksum"""
    return ubinascii.crc32(data)

def check_memory():
    """Check if enough RAM is available"""
    gc.collect()
    free = gc.mem_free()
    log_status(f"Free RAM: {free} bytes")
    return free > MIN_FREE_RAM

def send_ack(chunk_num):
    """Send ACK to confirm chunk received"""
    uart.write(f"ACK|{chunk_num}\n".encode())
    log_status(f"✓ ACK sent for chunk {chunk_num}")

def send_nack(chunk_num, reason):
    """Send NACK to request retransmission"""
    uart.write(f"NACK|{chunk_num}|{reason}\n".encode())
    log_status(f"✗ NACK sent for chunk {chunk_num}: {reason}")

def send_status(status, message):
    """Send status update to Ground Station"""
    uart.write(f"STATUS|{status}|{message}\n".encode())

def log_status(msg):
    """Print status message"""
    print(f"[{time.ticks_ms()}] {msg}")
    uart.write(f"LOG|{msg}\n".encode())

def reset_upload_state():
    """Reset upload state"""
    global current_file, expected_chunk, file_metadata
    if current_file:
        try:
            current_file.close()
        except:
            pass
        current_file = None
    expected_chunk = 0
    file_metadata = {}
    gc.collect()

# ===== COMMAND HANDLERS =====

def handle_upload_start(parts):
    """Handle UPLOAD_START command"""
    global current_file, expected_chunk, file_metadata, last_activity
    
    try:
        filename = parts[1]
        filesize = int(parts[2])
        checksum = parts[3] if len(parts) > 3 else None
        
        # Check memory
        if not check_memory():
            send_status("ERROR", "Insufficient memory")
            return False
        
        # Close any existing file
        reset_upload_state()
        
        # Store metadata
        file_metadata = {
            'filename': filename,
            'filesize': filesize,
            'checksum': checksum,
            'chunks_received': 0,
            'start_time': time.ticks_ms()
        }
        
        # Open new file
        filepath = f"{UPLOAD_DIR}/{filename}"
        current_file = open(filepath, "wb")
        expected_chunk = 0
        last_activity = time.ticks_ms()
        
        send_status("READY", f"Ready to receive {filename} ({filesize} bytes)")
        send_ack(-1)  # ACK for start command
        return True
        
    except Exception as e:
        log_status(f"ERROR in UPLOAD_START: {e}")
        send_status("ERROR", str(e))
        reset_upload_state()
        return False

def handle_upload_chunk(parts):
    """Handle UPLOAD_CHUNK command with verification"""
    global expected_chunk, last_activity
    
    try:
        chunk_num = int(parts[1])
        data_b64 = parts[2]
        received_crc = int(parts[3]) if len(parts) > 3 else None
        
        # Check if chunk is expected
        if chunk_num != expected_chunk:
            send_nack(chunk_num, f"Expected chunk {expected_chunk}, got {chunk_num}")
            return False
        
        # Decode data
        raw_data = ubinascii.a2b_base64(data_b64)
        
        # Verify checksum if provided
        if received_crc is not None:
            calculated_crc = calculate_crc32(raw_data)
            if calculated_crc != received_crc:
                send_nack(chunk_num, f"Checksum mismatch")
                return False
        
        # Write to file
        if current_file:
            current_file.write(raw_data)
            file_metadata['chunks_received'] += 1
            expected_chunk += 1
            last_activity = time.ticks_ms()
            
            # Send ACK
            send_ack(chunk_num)
            
            # Periodic memory check
            if chunk_num % 10 == 0:
                check_memory()
            
            return True
        else:
            send_nack(chunk_num, "No file opened")
            return False
            
    except Exception as e:
        log_status(f"ERROR in UPLOAD_CHUNK: {e}")
        send_nack(chunk_num, str(e))
        return False

def handle_upload_end(parts):
    """Handle UPLOAD_END command"""
    global current_file, file_metadata
    
    try:
        filename = parts[1]
        expected_crc = int(parts[2]) if len(parts) > 2 else None
        
        if current_file:
            current_file.close()
            current_file = None
            
            # Verify final file if checksum provided
            if expected_crc:
                filepath = f"{UPLOAD_DIR}/{filename}"
                with open(filepath, 'rb') as f:
                    file_data = f.read()
                    calculated_crc = calculate_crc32(file_data)
                    
                    if calculated_crc != expected_crc:
                        send_status("ERROR", "Final checksum verification failed")
                        os.remove(filepath)
                        reset_upload_state()
                        return False
            
            # Calculate transfer time
            elapsed = time.ticks_diff(time.ticks_ms(), file_metadata['start_time'])
            
            send_status("SUCCESS", f"Upload complete: {filename} ({file_metadata['chunks_received']} chunks, {elapsed}ms)")
            send_ack(-2)  # ACK for end command
            
            reset_upload_state()
            return True
        else:
            send_status("ERROR", "No file to close")
            return False
            
    except Exception as e:
        log_status(f"ERROR in UPLOAD_END: {e}")
        send_status("ERROR", str(e))
        reset_upload_state()
        return False

def handle_execute(parts):
    """Handle EXECUTE command"""
    try:
        filename = parts[1]
        filepath = f"{UPLOAD_DIR}/{filename}"
        
        if filename not in os.listdir(UPLOAD_DIR):
            send_status("ERROR", f"File not found: {filename}")
            return False
        
        send_status("EXECUTING", f"Running {filename}...")
        log_status(f"Executing {filename}")
        
        # Execute the Python script
        with open(filepath) as f:
            code = f.read()
            exec(code, {'__name__': '__main__'})
        
        send_status("SUCCESS", f"Execution complete: {filename}")
        return True
        
    except Exception as e:
        log_status(f"ERROR in EXECUTE: {e}")
        send_status("ERROR", f"Execution failed: {str(e)}")
        return False

def handle_ping(parts):
    """Handle PING command"""
    send_status("PONG", f"RAM: {gc.mem_free()} bytes")

# ===== MAIN COMMAND PROCESSOR =====

def process_line(line):
    """Process incoming command line"""
    try:
        parts = line.strip().split("|")
        if len(parts) == 0:
            return
        
        cmd = parts[0]
        
        handlers = {
            "UPLOAD_START": handle_upload_start,
            "UPLOAD_CHUNK": handle_upload_chunk,
            "UPLOAD_END": handle_upload_end,
            "EXECUTE": handle_execute,
            "PING": handle_ping
        }
        
        handler = handlers.get(cmd)
        if handler:
            handler(parts)
        else:
            log_status(f"Unknown command: {cmd}")
            
    except Exception as e:
        log_status(f"Processing error: {e}")
        send_status("ERROR", str(e))

# ===== TIMEOUT CHECKER =====

def check_timeout():
    """Check for timeout during upload"""
    global last_activity, current_file
    
    if current_file and last_activity > 0:
        elapsed = time.ticks_diff(time.ticks_ms(), last_activity)
        if elapsed > TIMEOUT_MS:
            log_status(f"TIMEOUT: No data for {elapsed}ms")
            send_status("TIMEOUT", "Upload timed out")
            reset_upload_state()

# ===== MAIN LOOP =====

log_status("CubeSat receiver started")
send_status("READY", "System initialized")

while True:
    try:
        # Check for incoming data
        if uart.any():
            line = uart.readline()
            if line:
                decoded = line.decode('utf-8', 'ignore').strip()
                if decoded:
                    process_line(decoded)
        
        # Check timeout
        check_timeout()
        
        # Periodic garbage collection
        if time.ticks_ms() % 10000 == 0:
            gc.collect()
        
        time.sleep_ms(10)
        
    except KeyboardInterrupt:
        log_status("System stopped by user")
        break
    except Exception as e:
        log_status(f"Main loop error: {e}")
        reset_upload_state()
        time.sleep(1)
