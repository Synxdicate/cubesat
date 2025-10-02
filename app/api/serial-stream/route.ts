import { SerialPort } from "serialport";

const SERIAL_PATH = process.env.SERIAL_PORT || "/dev/ttyUSB0";
const BAUD_RATE = 115200;

// ⚠️ ปัญหาเดิม: เปิด port หลายตัวพร้อมกัน ทำให้เกิด conflict
let streamPort: SerialPort | null = null;

export async function GET() {
  // ⚠️ ถ้า port เปิดอยู่แล้ว ให้ปิดก่อน
  if (streamPort && streamPort.isOpen) {
    await new Promise((resolve) => streamPort!.close(resolve));
  }

  streamPort = new SerialPort({
    path: SERIAL_PATH,
    baudRate: BAUD_RATE,
  });

  const stream = new ReadableStream({
    start(controller) {
      streamPort!.on("data", (data) => {
        controller.enqueue(`data: ${data.toString().trim()}\n\n`);
      });

      // ⚠️ เพิ่ม error handling
      streamPort!.on("error", (err) => {
        console.error("Serial stream error:", err);
        controller.enqueue(`data: [ERROR] ${err.message}\n\n`);
      });

      streamPort!.on("close", () => {
        console.log("Serial port closed");
        controller.close();
      });
    },
    cancel() {
      if (streamPort && streamPort.isOpen) {
        streamPort.close();
      }
      streamPort = null;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
