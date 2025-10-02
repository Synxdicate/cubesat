import { NextRequest, NextResponse } from "next/server";
import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const SERIAL_PATH = process.env.SERIAL_PORT || "/dev/ttyUSB0";
const BAUD_RATE = 115200;
const CHUNK_SIZE = 128;
const MAX_RETRIES = 3;
const ACK_TIMEOUT = 5000; // 5 seconds

let serialPort: SerialPort | null = null;
let parser: ReadlineParser | null = null;

// Calculate CRC32
function calculateCRC32(buffer: Buffer): number {
  return crypto.createHash('crc32').update(buffer).digest().readUInt32BE(0);
}

// Get or create serial port
async function getSerialPort(): Promise<SerialPort> {
  if (serialPort?.isOpen) {
    return serialPort;
  }

  return new Promise((resolve, reject) => {
    serialPort = new SerialPort({
      path: SERIAL_PATH,
      baudRate: BAUD_RATE,
    });

    parser = serialPort.pipe(new ReadlineParser({ delimiter: "\n" }));

    serialPort.on("open", () => {
      console.log("✓ Serial port opened");
      resolve(serialPort!);
    });

    serialPort.on("error", (err) => {
      console.error("✗ Serial port error:", err);
      serialPort = null;
      parser = null;
      reject(err);
    });
  });
}

// Wait for ACK/NACK response
function waitForResponse(
  expectedChunk: number,
  timeout: number = ACK_TIMEOUT
): Promise<{ success: boolean; message?: string }> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve({ success: false, message: "Timeout" });
    }, timeout);

    const responseHandler = (line: string) => {
      const parts = line.trim().split("|");
      const cmd = parts[0];

      if (cmd === "ACK") {
        const chunkNum = parseInt(parts[1]);
        if (chunkNum === expectedChunk) {
          clearTimeout(timer);
          parser?.off("data", responseHandler);
          resolve({ success: true });
        }
      } else if (cmd === "NACK") {
        const chunkNum = parseInt(parts[1]);
        const reason = parts[2] || "Unknown error";
        if (chunkNum === expectedChunk) {
          clearTimeout(timer);
          parser?.off("data", responseHandler);
          resolve({ success: false, message: reason });
        }
      }
    };

    parser?.on("data", responseHandler);
  });
}

// Send command and wait for ACK
async function sendWithRetry(
  port: SerialPort,
  data: string,
  chunkNum: number,
  maxRetries: number = MAX_RETRIES
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    port.write(data);
    
    const response = await waitForResponse(chunkNum);
    
    if (response.success) {
      return true;
    }

    console.log(`Retry ${attempt}/${maxRetries} for chunk ${chunkNum}: ${response.message}`);
    
    if (attempt === maxRetries) {
      throw new Error(`Failed after ${maxRetries} attempts: ${response.message}`);
    }
    
    await new Promise((r) => setTimeout(r, 100));
  }
  
  return false;
}

export async function POST(req: NextRequest) {
  let port: SerialPort | null = null;
  const startTime = Date.now();

  try {
    const body = await req.json();
    const filename = body.filename as string;

    if (!filename) {
      return NextResponse.json({ error: "Missing filename" }, { status: 400 });
    }

    const filepath = path.join(process.cwd(), "uploads", filename);
    if (!fs.existsSync(filepath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    port = await getSerialPort();
    const fileBuffer = fs.readFileSync(filepath);
    const fileCRC = calculateCRC32(fileBuffer);
    const totalChunks = Math.ceil(fileBuffer.length / CHUNK_SIZE);

    console.log(`Starting upload: ${filename} (${fileBuffer.length} bytes, ${totalChunks} chunks)`);

    // 1. Send UPLOAD_START with checksum
    const startCmd = `UPLOAD_START|${filename}|${fileBuffer.length}|${fileCRC}\n`;
    await sendWithRetry(port, startCmd, -1);
    console.log("✓ Upload initialized");

    // 2. Send chunks with CRC
    for (let i = 0; i < fileBuffer.length; i += CHUNK_SIZE) {
      const chunk = fileBuffer.slice(i, i + CHUNK_SIZE);
      const chunkNum = Math.floor(i / CHUNK_SIZE);
      const chunkCRC = calculateCRC32(chunk);
      const base64Chunk = chunk.toString("base64");
      
      const chunkCmd = `UPLOAD_CHUNK|${chunkNum}|${base64Chunk}|${chunkCRC}\n`;
      await sendWithRetry(port, chunkCmd, chunkNum);
      
      console.log(`✓ Chunk ${chunkNum + 1}/${totalChunks} sent`);
    }

    // 3. Send UPLOAD_END
    const endCmd = `UPLOAD_END|${filename}|${fileCRC}\n`;
    await sendWithRetry(port, endCmd, -2);
    console.log("✓ Upload finalized");

    // 4. Send EXECUTE command
    const execCmd = `EXECUTE|${filename}\n`;
    port.write(execCmd);

    const elapsed = Date.now() - startTime;
    const speed = (fileBuffer.length / 1024 / (elapsed / 1000)).toFixed(2);

    return NextResponse.json({
      success: true,
      message: "File transmitted successfully",
      stats: {
        filename,
        size: fileBuffer.length,
        chunks: totalChunks,
        duration: elapsed,
        speed: `${speed} KB/s`,
      },
    });

  } catch (e: any) {
    console.error("Transmission error:", e);
    return NextResponse.json(
      { error: `Transmission failed: ${e.message}` },
      { status: 500 }
    );
  }
}

// อันนี้เป็นโค้ดที่ใช้บน esp32 ใช้รับไฟล์ผ่าน serial port 

// import machine, os, ubinascii

// uart = machine.UART(1, baudrate=115200, tx=17, rx=16)

// UPLOAD_DIR = "/uploads"
// if not UPLOAD_DIR in os.listdir():
//     os.mkdir(UPLOAD_DIR)

// current_file = None

// def process_line(line):
//     global current_file
//     try:
//         parts = line.split("|")
//         cmd = parts[0]

//         if cmd == "UPLOAD_START":
//             filename, filesize = parts[1], int(parts[2])
//             current_file = open(UPLOAD_DIR + "/" + filename, "wb")
//             print("Start upload:", filename, filesize)

//         elif cmd == "UPLOAD_CHUNK":
//             seq, data = int(parts[1]), parts[2]
//             raw = ubinascii.a2b_base64(data)
//             current_file.write(raw)
//             print("Chunk", seq, "ok")

//         elif cmd == "UPLOAD_END":
//             if current_file:
//                 current_file.close()
//                 print("Upload complete:", parts[1])

//         elif cmd == "EXECUTE":
//             filename = parts[1]
//             path = UPLOAD_DIR + "/" + filename
//             if filename in os.listdir(UPLOAD_DIR):
//                 print("Executing", filename)
//                 exec(open(path).read(), {})
//             else:
//                 print("File not found:", filename)

//     except Exception as e:
//         print("Error:", e)

// while True:
//     if uart.any():
//         line = uart.readline().decode().strip()
//         process_line(line)
