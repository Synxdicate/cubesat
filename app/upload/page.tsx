"use client";
import { useState } from "react";
import { Upload, Send, FileCode, AlertCircle, CheckCircle } from "lucide-react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false); // ⚠️ เพิ่ม loading state

  const handleUpload = async () => {
    if (!file) {
      setStatus("⚠️ Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsLoading(true);
    setStatus("⏳ Uploading to server...");

    try {
      const res = await fetch("/api/upload", { 
        method: "POST", 
        body: formData 
      });

      if (res.ok) {
        const data = await res.json();
        setUploadedFile(data.filename);
        setStatus("✅ Upload successful!");
      } else {
        const error = await res.json();
        setStatus(`❌ Upload failed: ${error.error}`);
      }
    } catch (error) {
      setStatus("❌ Network error. Please try again.");
      console.error("Upload error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendToGS = async () => {
    if (!uploadedFile) {
      setStatus("⚠️ No file uploaded yet");
      return;
    }

    setIsLoading(true);
    setStatus("🚀 Sending to Ground Station via Serial...");

    try {
      const res = await fetch("/api/send-to-esp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: uploadedFile }),
      });

      if (res.ok) {
        setStatus("📡 File transmitted successfully to ESP32!");
      } else {
        const error = await res.json();
        setStatus(`❌ Transmission failed: ${error.error}`);
      }
    } catch (error) {
      setStatus("❌ Failed to connect to Ground Station");
      console.error("Send error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 flex flex-col items-center justify-center p-10">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2 text-green-400">
          🚀 CubeSat Uplink Station
        </h1>
        <p className="text-green-600 text-sm">
          Upload Python scripts to ESP32 Ground Station → CubeSat via LoRa 433MHz
        </p>
      </div>

      <div className="bg-gray-900 border-2 border-green-700 p-8 rounded-xl shadow-2xl w-full max-w-2xl">
        {/* File Selection */}
        <div className="mb-6">
          <label className="block mb-3">
            <span className="text-lg flex items-center gap-2">
              <FileCode size={20} />
              Select Python Script (.py)
            </span>
          </label>
          
          <div className="relative">
            <input
              type="file"
              accept=".py"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0] || null;
                setFile(selectedFile);
                setStatus(selectedFile ? `📄 Selected: ${selectedFile.name}` : "");
              }}
              className="block w-full text-green-300 bg-gray-800 border border-green-700 rounded p-3 
                         file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 
                         file:bg-green-700 file:text-white hover:file:bg-green-600 
                         cursor-pointer"
              disabled={isLoading}
            />
          </div>

          {file && (
            <div className="mt-2 text-sm text-green-500 flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{file.name} ({(file.size / 1024).toFixed(2)} KB)</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={handleUpload}
            disabled={!file || isLoading}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              !file || isLoading
                ? "bg-gray-700 cursor-not-allowed opacity-50"
                : "bg-green-700 hover:bg-green-600 hover:scale-105"
            }`}
          >
            <Upload size={18} /> 
            {isLoading && !uploadedFile ? "Uploading..." : "Upload to Server"}
          </button>

          <button
            onClick={handleSendToGS}
            disabled={!uploadedFile || isLoading}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              !uploadedFile || isLoading
                ? "bg-gray-700 cursor-not-allowed opacity-50"
                : "bg-blue-700 hover:bg-blue-600 hover:scale-105"
            }`}
          >
            <Send size={18} /> 
            {isLoading && uploadedFile ? "Sending..." : "Send to Ground Station"}
          </button>
        </div>

        {/* Status Display */}
        {status && (
          <div className={`border-2 rounded-lg p-4 flex items-start gap-3 ${
            status.includes("✅") || status.includes("📡") 
              ? "bg-green-900/20 border-green-700" 
              : status.includes("❌") 
              ? "bg-red-900/20 border-red-700"
              : "bg-yellow-900/20 border-yellow-700"
          }`}>
            <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            <p className="text-sm leading-relaxed">{status}</p>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-6 bg-gray-800 border border-green-900 p-4 rounded text-xs text-green-600">
          <p className="font-semibold mb-2">ℹ️ System Info:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Transmission: Serial → ESP32 → LoRa 433MHz → Raspberry Pi</li>
            <li>Chunk size: 128 bytes (Base64 encoded)</li>
            <li>Accepted format: Python (.py) files only</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
