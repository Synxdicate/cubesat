"use client";
import { useEffect, useState, useRef } from "react";
import { Radio, Trash2, Download } from "lucide-react";

export default function SerialLog() {
  const [logs, setLogs] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  // ⚠️ Auto-scroll เมื่อมี log ใหม่
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    const eventSource = new EventSource("/api/serial-stream");
    
    eventSource.onopen = () => {
      setIsConnected(true);
      setLogs(prev => [...prev, "[SYSTEM] Connected to Ground Station"]);
    };

    eventSource.onmessage = (e) => {
      const timestamp = new Date().toLocaleTimeString("th-TH");
      setLogs((prev) => [...prev, `[${timestamp}] ${e.data}`]);
    };

    eventSource.onerror = () => {
      setIsConnected(false);
      setLogs(prev => [...prev, "[ERROR] Connection lost. Reconnecting..."]);
    };

    return () => {
      eventSource.close();
      setIsConnected(false);
    };
  }, []);

  const clearLogs = () => {
    setLogs([]);
  };

  const downloadLogs = () => {
    const logText = logs.join("\n");
    const blob = new Blob([logText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cubesat-log-${new Date().toISOString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Radio className={isConnected ? "text-green-500 animate-pulse" : "text-red-500"} />
            <h1 className="text-3xl font-bold">📡 Ground Station Log</h1>
            <span className={`text-sm px-3 py-1 rounded ${
              isConnected ? "bg-green-900 text-green-300" : "bg-red-900 text-red-300"
            }`}>
              {isConnected ? "● LIVE" : "● OFFLINE"}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={downloadLogs}
              className="flex items-center gap-2 bg-blue-700 px-4 py-2 rounded hover:bg-blue-600"
            >
              <Download size={18} /> Export
            </button>
            <button
              onClick={clearLogs}
              className="flex items-center gap-2 bg-red-700 px-4 py-2 rounded hover:bg-red-600"
            >
              <Trash2 size={18} /> Clear
            </button>
          </div>
        </div>

        {/* Log Display */}
        <div className="border-2 border-green-700 rounded-xl bg-gray-900 h-[75vh] overflow-y-auto p-4 shadow-2xl">
          {logs.length === 0 ? (
            <p className="text-green-700 text-center py-10">Waiting for data...</p>
          ) : (
            logs.map((line, idx) => (
              <div 
                key={idx} 
                className="py-1 hover:bg-gray-800 px-2 rounded text-sm font-mono"
              >
                {line}
              </div>
            ))
          )}
          <div ref={logEndRef} /> {/* ⚠️ สำหรับ auto-scroll */}
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div className="bg-gray-900 border border-green-700 p-3 rounded">
            <p className="text-green-700 text-xs">Total Lines</p>
            <p className="text-2xl font-bold">{logs.length}</p>
          </div>
          <div className="bg-gray-900 border border-green-700 p-3 rounded">
            <p className="text-green-700 text-xs">Errors</p>
            <p className="text-2xl font-bold text-red-500">
              {logs.filter(l => l.includes("ERROR")).length}
            </p>
          </div>
          <div className="bg-gray-900 border border-green-700 p-3 rounded">
            <p className="text-green-700 text-xs">Connection</p>
            <p className="text-2xl font-bold">{isConnected ? "🟢" : "🔴"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
