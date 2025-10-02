import { SerialPort } from "serialport";
import { ReadlineParser } from "@serialport/parser-readline";

const SERIAL_PATH = process.env.SERIAL_PORT || "/dev/ttyUSB0";
const BAUD_RATE = 115200;

let streamPort: SerialPort | null = null;
let parser: ReadlineParser | null = null;

export async function GET() {
  // Close existing port if open
  if (streamPort?.isOpen) {
    await new Promise<void>((resolve) => {
      streamPort!.close(() => resolve());
    });
  }

  return new Promise((resolve) => {
    streamPort = new SerialPort({
      path: SERIAL_PATH,
      baudRate: BAUD_RATE,
    });

    parser = streamPort.pipe(new ReadlineParser({ delimiter: "\n" }));

    const stream = new ReadableStream({
      start(controller) {
        // Send initial connection message
        controller.enqueue(`data: [SYSTEM] Serial connection established\n\n`);

        parser!.on("data", (line: string) => {
          const trimmed = line.trim();
          if (trimmed) {
            // Parse ESP32 messages
            if (trimmed.startsWith("STATUS|")) {
              const parts = trimmed.split("|");
              const status = parts[1];
              const message = parts[2];
              controller.enqueue(`data: [${status}] ${message}\n\n`);
            } else if (trimmed.startsWith("LOG|")) {
              const message = trimmed.substring(4);
              controller.enqueue(`data: ${message}\n\n`);
            } else if (trimmed.startsWith("ACK|")) {
              const chunk = trimmed.split("|")[1];
              controller.enqueue(`data: ✓ ACK received for chunk ${chunk}\n\n`);
            } else if (trimmed.startsWith("NACK|")) {
              const parts = trimmed.split("|");
              const chunk = parts[1];
              const reason = parts[2] || "Unknown";
              controller.enqueue(`data: ✗ NACK for chunk ${chunk}: ${reason}\n\n`);
            } else {
              controller.enqueue(`data: ${trimmed}\n\n`);
            }
          }
        });

        streamPort!.on("error", (err) => {
          console.error("Serial stream error:", err);
          controller.enqueue(`data: [ERROR] ${err.message}\n\n`);
        });

        streamPort!.on("close", () => {
          console.log("Serial port closed");
          controller.enqueue(`data: [SYSTEM] Connection closed\n\n`);
          controller.close();
        });
      },
      cancel() {
        if (streamPort?.isOpen) {
          streamPort.close();
        }
        streamPort = null;
        parser = null;
      },
    });

    resolve(
      new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      })
    );
  });
}
