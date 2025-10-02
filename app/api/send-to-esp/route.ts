import { NextRequest, NextResponse } from "next/server";
import { SerialPort } from "serialport";
import fs from "fs";
import path from "path";

// ⚠️ ควรใช้ environment variable แทน hardcode
const SERIAL_PATH = process.env.SERIAL_PORT || "/dev/ttyUSB0";
const BAUD_RATE = 115200;
const CHUNK_SIZE = 128;

// ⚠️ ปัญหา: สร้าง serial port ใหม่ทุกครั้ง ควรใช้ singleton pattern
let serialPort: SerialPort | null = null;

function getSerialPort(): Promise<SerialPort> {
  return new Promise((resolve, reject) => {
    if (serialPort && serialPort.isOpen) {
      resolve(serialPort);
      return;
    }

    serialPort = new SerialPort({
      path: SERIAL_PATH,
      baudRate: BAUD_RATE,
    });

    serialPort.on("open", () => {
      console.log("Serial port opened");
      resolve(serialPort!);
    });

    serialPort.on("error", (err) => {
      console.error("Serial port error:", err);
      serialPort = null;
      reject(err);
    });
  });
}

export async function POST(req: NextRequest) {
  let port: SerialPort | null = null;

  try {
    const body = await req.json();
    const filename = body.filename as string;

    if (!filename) {
      return NextResponse.json({ error: "Missing filename" }, { status: 400 });
    }

    const filepath = path.join(process.cwd(), "uploads", filename);
    if (!fs.existsSync(filepath)) {
      return NextResponse.json({ error: "File not found on server" }, { status: 404 });
    }

    // ⚠️ เพิ่ม error handling สำหรับ serial port
    port = await getSerialPort();
    const fileBuffer = fs.readFileSync(filepath);

    // Send metadata
    await writeToPort(port, `UPLOAD_START|${filename}|${fileBuffer.length}\n`);

    // Send chunks
    const totalChunks = Math.ceil(fileBuffer.length / CHUNK_SIZE);
    for (let i = 0; i < fileBuffer.length; i += CHUNK_SIZE) {
      const chunk = fileBuffer.slice(i, i + CHUNK_SIZE);
      const base64Chunk = chunk.toString("base64");
      const chunkNum = Math.floor(i / CHUNK_SIZE);
      
      await writeToPort(port, `UPLOAD_CHUNK|${chunkNum}|${base64Chunk}\n`);
      console.log(`Sent chunk ${chunkNum + 1}/${totalChunks}`);
      
      // ⚠️ รอให้ ESP32 ประมวลผล (อาจต้องปรับค่า delay)
      await new Promise((r) => setTimeout(r, 50));
    }

    // Finalize
    await writeToPort(port, `UPLOAD_END|${filename}\n`);
    await writeToPort(port, `EXECUTE|${filename}\n`);

    return NextResponse.json({ 
      message: "File transmitted successfully", 
      chunks: totalChunks 
    });

  } catch (e: any) {
    console.error("Send to ESP error:", e);
    return NextResponse.json({ 
      error: `Transmission failed: ${e.message}` 
    }, { status: 500 });
  }
}

// Helper function
function writeToPort(port: SerialPort, data: string): Promise<void> {
  return new Promise((resolve, reject) => {
    port.write(data, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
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
