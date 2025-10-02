"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Download, Trash2, Search, Radio, Satellite
} from "lucide-react";

interface LogEntry {
  timestamp: string;
  type: "INFO" | "ERROR" | "SUCCESS" | "WARNING";
  message: string;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    const eventSource = new EventSource("/api/serial-stream");

    eventSource.onopen = () => setIsConnected(true);
    eventSource.onmessage = (e) => {
      const timestamp = new Date().toLocaleTimeString("en-US");
      let type: LogEntry["type"] = "INFO";
      
      if (e.data.includes("ERROR") || e.data.includes("✗")) type = "ERROR";
      else if (e.data.includes("SUCCESS") || e.data.includes("✓")) type = "SUCCESS";
      else if (e.data.includes("WARNING")) type = "WARNING";

      setLogs((prev) => [...prev, { timestamp, type, message: e.data }]);
    };

    eventSource.onerror = () => setIsConnected(false);

    return () => eventSource.close();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = filter === "ALL" || log.type === filter;
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getLogStyle = (type: LogEntry["type"]) => {
    switch (type) {
      case "ERROR": return "border-l-red-500 bg-red-500/10";
      case "SUCCESS": return "border-l-green-500 bg-green-500/10";
      case "WARNING": return "border-l-yellow-500 bg-yellow-500/10";
      default: return "border-l-blue-500 bg-blue-500/10";
    }
  };

  return (
    <>
      {/* Header with Navigation */}
      <header className="border-b border-green-500/20 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Satellite className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">OpenSat</h1>
              <p className="text-green-400 text-xs">CubeSat OS</p>
            </div>
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link 
              href="/dashboard" 
              className="text-gray-300 hover:text-green-400 transition-colors"
            >
              Dashboard
            </Link>
            <Link 
              href="/upload" 
              className="text-gray-300 hover:text-green-400 transition-colors"
            >
              Upload
            </Link>
            <Link 
              href="/log" 
              className="text-green-400 font-semibold"
            >
              Logs
            </Link>
          </nav>
        </div>
      </header>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-6 relative">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-green-500/10 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
          <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse delay-1000"></div>
        </div>

        {/* Page Header */}
        <div className="relative z-10 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">📡 Mission Logs</h2>
            <p className="text-green-400 text-sm">Real-time telemetry monitoring</p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${
              isConnected ? "bg-green-500/20 border-green-500/50" : "bg-red-500/20 border-red-500/50"
            }`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-400" : "bg-red-400"} animate-pulse`}></div>
              <span className={`text-sm font-semibold ${isConnected ? "text-green-300" : "text-red-300"}`}>
                {isConnected ? "LIVE" : "OFFLINE"}
              </span>
            </div>
            <button
              onClick={() => {
                const logText = logs.map(l => `[${l.timestamp}] [${l.type}] ${l.message}`).join("\n");
                const blob = new Blob([logText], { type: "text/plain" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `logs-${new Date().toISOString()}.txt`;
                a.click();
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-semibold flex items-center gap-2 transition-all"
            >
              <Download size={18} /> Export
            </button>
            <button
              onClick={() => setLogs([])}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-xl text-white font-semibold flex items-center gap-2 transition-all"
            >
              <Trash2 size={18} /> Clear
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="relative z-10 mb-6 flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-green-400" size={20} />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:border-green-500 focus:outline-none transition-all"
            />
          </div>
          <div className="flex gap-2">
            {["ALL", "INFO", "SUCCESS", "WARNING", "ERROR"].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                  filter === type
                    ? type === "ERROR"
                      ? "bg-red-600 text-white"
                      : type === "SUCCESS"
                      ? "bg-green-600 text-white"
                      : type === "WARNING"
                      ? "bg-yellow-600 text-white"
                      : type === "INFO"
                      ? "bg-blue-600 text-white"
                      : "bg-purple-600 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Logs container */}
        <div className="relative z-10 bg-gray-900/50 backdrop-blur-xl border-2 border-green-500/30 rounded-2xl shadow-2xl overflow-hidden">
          <div className="h-[calc(100vh-24rem)] overflow-y-auto p-6 font-mono text-sm text-white">
            {filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-green-300">
                <Radio className="mb-4 animate-pulse" size={64} />
                <p className="text-xl font-semibold mb-2">
                  {logs.length === 0 ? "Waiting for telemetry..." : "No logs match your filters"}
                </p>
                <p className="text-gray-500 text-sm">
                  {logs.length === 0 ? "Listening for ground station data..." : "Try adjusting your search or filter"}
                </p>
              </div>
            ) : (
              filteredLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={`border-l-4 px-4 py-3 mb-2 rounded-r-xl ${getLogStyle(log.type)} transition-all hover:scale-[1.01] hover:shadow-lg`}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-green-400 text-xs min-w-[100px] mt-0.5 font-semibold">
                      {log.timestamp}
                    </span>
                    <span className={`text-xs font-bold min-w-[80px] mt-0.5 ${
                      log.type === "ERROR" ? "text-red-400" :
                      log.type === "SUCCESS" ? "text-green-400" :
                      log.type === "WARNING" ? "text-yellow-400" :
                      "text-blue-400"
                    }`}>
                      [{log.type}]
                    </span>
                    <p className="flex-1 text-gray-200">{log.message}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={logEndRef} />
          </div>

          {/* Footer stats */}
          <div className="bg-gray-800/50 border-t border-green-500/20 p-4 grid grid-cols-5 gap-4 text-center text-sm">
            <div>
              <p className="text-gray-400 mb-1">Total</p>
              <p className="text-white font-bold text-lg">{logs.length}</p>
            </div>
            <div>
              <p className="text-blue-400 mb-1">Info</p>
              <p className="text-white font-bold text-lg">{logs.filter(l => l.type === "INFO").length}</p>
            </div>
            <div>
              <p className="text-green-400 mb-1">Success</p>
              <p className="text-white font-bold text-lg">{logs.filter(l => l.type === "SUCCESS").length}</p>
            </div>
            <div>
              <p className="text-yellow-400 mb-1">Warnings</p>
              <p className="text-white font-bold text-lg">{logs.filter(l => l.type === "WARNING").length}</p>
            </div>
            <div>
              <p className="text-red-400 mb-1">Errors</p>
              <p className="text-white font-bold text-lg">{logs.filter(l => l.type === "ERROR").length}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
