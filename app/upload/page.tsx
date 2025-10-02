"use client";
import { useState } from "react";
import Link from "next/link";
import { 
  Upload, Send, FileCode, AlertCircle, CheckCircle, 
  Zap, Radio, Satellite, TrendingUp, Clock 
} from "lucide-react";

interface UploadStats {
  filename: string;
  size: number;
  chunks: number;
  duration: number;
  speed: string;
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<UploadStats | null>(null);

  const handleUpload = async () => {
    if (!file) {
      setStatus("⚠️ Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsLoading(true);
    setProgress(10);
    setStatus("📤 Uploading to server...");

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      setProgress(100);

      if (res.ok) {
        const data = await res.json();
        setUploadedFile(data.filename);
        setStatus("✅ Upload successful! Ready to transmit.");
        
        // Animate progress
        setTimeout(() => setProgress(0), 1000);
      } else {
        const error = await res.json();
        setStatus(`❌ Upload failed: ${error.error}`);
        setProgress(0);
      }
    } catch (error) {
      setStatus("❌ Network error. Check connection.");
      setProgress(0);
      console.error("Upload error:", error);
    } finally {
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const handleSendToGS = async () => {
    if (!uploadedFile) {
      setStatus("⚠️ No file uploaded yet");
      return;
    }

    setIsLoading(true);
    setProgress(0);
    setStatus("🚀 Transmitting to Ground Station...");

    try {
      // Simulate progress (in real app, use WebSocket for real-time progress)
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 500);

      const res = await fetch("/api/send-to-esp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: uploadedFile }),
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setStatus("📡 Transmission complete! File sent to CubeSat.");
      } else {
        const error = await res.json();
        setStatus(`❌ Transmission failed: ${error.error}`);
      }
    } catch (error) {
      setStatus("❌ Failed to connect to Ground Station");
      console.error("Send error:", error);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
        setProgress(0);
      }, 1000);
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
              className="text-green-400 font-semibold"
            >
              Upload
            </Link>
            <Link 
              href="/log" 
              className="text-gray-300 hover:text-green-400 transition-colors"
            >
              Logs
            </Link>
          </nav>
        </div>
      </header>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex flex-col items-center justify-center p-6">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-green-500/10 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
          <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse delay-1000"></div>
        </div>

        {/* Header */}
        <div className="text-center mb-12 relative z-10">
          <div className="inline-flex items-center gap-3 mb-4 px-6 py-3 bg-green-500/10 border border-green-500/30 rounded-full">
            <Satellite className="text-green-400 animate-bounce" size={24} />
            <span className="text-green-400 font-semibold">CubeSat Uplink System</span>
            <Radio className="text-green-400 animate-pulse" size={24} />
          </div>
          
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Mission Upload
          </h1>
          
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Upload and transmit Python scripts to your CubeSat via LoRa 433MHz with 
            <span className="text-green-400 font-semibold"> checksum verification</span> and 
            <span className="text-blue-400 font-semibold"> ACK/NACK protocol</span>
          </p>
        </div>

        {/* Main Card */}
        <div className="relative z-10 w-full max-w-3xl">
          <div className="bg-gray-900/50 backdrop-blur-xl border-2 border-green-500/30 rounded-2xl shadow-2xl overflow-hidden">
            {/* Progress Bar */}
            {progress > 0 && (
              <div className="h-2 bg-gray-800">
                <div
                  className="h-full bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            <div className="p-8">
              {/* File Upload Section */}
              <div className="mb-8">
                <label className="block mb-4">
                  <div className="flex items-center gap-2 text-xl font-semibold text-green-400 mb-3">
                    <FileCode size={24} />
                    <span>Select Python Script</span>
                  </div>
                </label>

                <div className="relative group">
                  <input
                    type="file"
                    accept=".py"
                    onChange={(e) => {
                      const selectedFile = e.target.files?.[0] || null;
                      setFile(selectedFile);
                      setStatus(selectedFile ? `📄 Selected: ${selectedFile.name}` : "");
                      setStats(null);
                    }}
                    className="block w-full text-green-300 bg-gray-800/50 border-2 border-green-700/50 rounded-xl p-4 
                             file:mr-4 file:py-3 file:px-6 file:rounded-lg file:border-0 
                             file:bg-gradient-to-r file:from-green-600 file:to-green-500
                             file:text-white file:font-semibold file:cursor-pointer
                             hover:file:from-green-500 hover:file:to-green-400
                             hover:border-green-500/70 transition-all duration-300
                             cursor-pointer group-hover:shadow-lg group-hover:shadow-green-500/20"
                    disabled={isLoading}
                  />
                </div>

                {file && (
                  <div className="mt-4 p-4 bg-green-900/20 border border-green-700/50 rounded-lg flex items-center gap-3 animate-fade-in">
                    <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-green-300 font-medium">{file.name}</p>
                      <p className="text-green-600 text-sm mt-1">
                        Size: {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  onClick={handleUpload}
                  disabled={!file || isLoading}
                  className={`group relative px-6 py-4 rounded-xl font-semibold text-white transition-all duration-300 ${
                    !file || isLoading
                      ? "bg-gray-700 cursor-not-allowed opacity-50"
                      : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 hover:scale-105 hover:shadow-xl hover:shadow-green-500/50"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Upload size={20} className={isLoading && !uploadedFile ? "animate-bounce" : ""} />
                    <span>{isLoading && !uploadedFile ? "Uploading..." : "Upload to Server"}</span>
                  </div>
                  {!isLoading && file && (
                    <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  )}
                </button>

                <button
                  onClick={handleSendToGS}
                  disabled={!uploadedFile || isLoading}
                  className={`group relative px-6 py-4 rounded-xl font-semibold text-white transition-all duration-300 ${
                    !uploadedFile || isLoading
                      ? "bg-gray-700 cursor-not-allowed opacity-50"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 hover:scale-105 hover:shadow-xl hover:shadow-blue-500/50"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Send size={20} className={isLoading && uploadedFile ? "animate-pulse" : ""} />
                    <span>{isLoading && uploadedFile ? "Transmitting..." : "Send to CubeSat"}</span>
                  </div>
                  {!isLoading && uploadedFile && (
                    <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  )}
                </button>
              </div>

              {/* Status Display */}
              {status && (
                <div
                  className={`border-2 rounded-xl p-5 flex items-start gap-4 animate-fade-in ${
                    status.includes("✅") || status.includes("📡")
                      ? "bg-green-900/20 border-green-500/50"
                      : status.includes("❌")
                      ? "bg-red-900/20 border-red-500/50"
                      : "bg-yellow-900/20 border-yellow-500/50"
                  }`}
                >
                  <AlertCircle size={24} className="flex-shrink-0 mt-0.5 text-white" />
                  <div className="flex-1">
                    <p className="font-semibold leading-relaxed text-white">{status}</p>
                    
                    {/* Transmission Stats */}
                    {stats && (
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="bg-black/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-green-400 text-sm mb-1">
                            <Zap size={16} />
                            <span>Transfer Speed</span>
                          </div>
                          <p className="text-white font-bold text-lg">{stats.speed}</p>
                        </div>
                        
                        <div className="bg-black/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-blue-400 text-sm mb-1">
                            <Clock size={16} />
                            <span>Duration</span>
                          </div>
                          <p className="text-white font-bold text-lg">{(stats.duration / 1000).toFixed(2)}s</p>
                        </div>
                        
                        <div className="bg-black/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-purple-400 text-sm mb-1">
                            <TrendingUp size={16} />
                            <span>Chunks Sent</span>
                          </div>
                          <p className="text-white font-bold text-lg">{stats.chunks}</p>
                        </div>
                        
                        <div className="bg-black/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-pink-400 text-sm mb-1">
                            <FileCode size={16} />
                            <span>File Size</span>
                          </div>
                          <p className="text-white font-bold text-lg">{(stats.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Info Footer */}
            <div className="bg-gray-800/50 border-t border-green-500/20 p-6">
              <div className="grid grid-cols-3 gap-4 text-center text-sm">
                <div>
                  <div className="text-green-400 font-semibold mb-1">✓ Checksum</div>
                  <div className="text-gray-400">CRC32 Verification</div>
                </div>
                <div>
                  <div className="text-blue-400 font-semibold mb-1">✓ ACK/NACK</div>
                  <div className="text-gray-400">Reliable Protocol</div>
                </div>
                <div>
                  <div className="text-purple-400 font-semibold mb-1">✓ Auto-Retry</div>
                  <div className="text-gray-400">Max 3 Attempts</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Status Cards */}
        <div className="relative z-10 grid grid-cols-3 gap-4 mt-8 w-full max-w-3xl">
          <div className="bg-gray-900/50 backdrop-blur-xl border border-green-500/30 rounded-xl p-4 text-center">
            <div className="text-green-400 text-2xl mb-2">📶</div>
            <div className="text-gray-400 text-sm">Protocol</div>
            <div className="text-white font-bold">LoRa 433MHz</div>
          </div>
          
                    <div className="bg-gray-900/50 backdrop-blur-xl border border-blue-500/30 rounded-xl p-4 text-center">
            <div className="text-blue-400 text-2xl mb-2">⚡</div>
            <div className="text-gray-400 text-sm">Baud Rate</div>
            <div className="text-white font-bold">115200</div>
          </div>
          
          <div className="bg-gray-900/50 backdrop-blur-xl border border-purple-500/30 rounded-xl p-4 text-center">
            <div className="text-purple-400 text-2xl mb-2">📦</div>
            <div className="text-gray-400 text-sm">Chunk Size</div>
            <div className="text-white font-bold">128 bytes</div>
          </div>
        </div>
      </div>
    </>
  );
}
