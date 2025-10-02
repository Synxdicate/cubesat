"use client";
import { useState } from "react";
import Link from "next/link";
import { 
  Upload, FileText, Activity, Satellite, 
  Radio, Clock, CheckCircle, AlertCircle,
  TrendingUp, Zap, Calendar, Settings
} from "lucide-react";

interface MissionStats {
  total: number;
  active: number;
  completed: number;
  failed: number;
}

export default function DashboardPage() {
  const [stats] = useState<MissionStats>({
    total: 156,
    active: 3,
    completed: 148,
    failed: 5
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900">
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
              className="text-green-400 font-semibold"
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
              className="text-gray-300 hover:text-green-400 transition-colors"
            >
              Logs
            </Link>
            <button className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-all">
              <Settings className="text-white" size={20} />
            </button>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Mission Control</h2>
          <p className="text-gray-400">Monitor and manage your CubeSat operations</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Missions */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <Calendar className="text-blue-400" size={24} />
              </div>
              <TrendingUp className="text-blue-400" size={20} />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Missions</p>
            <p className="text-3xl font-bold text-white">{stats.total}</p>
          </div>

          {/* Active */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                <Activity className="text-green-400" size={24} />
              </div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Active Now</p>
            <p className="text-3xl font-bold text-white">{stats.active}</p>
          </div>

          {/* Completed */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-emerald-400" size={24} />
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Completed</p>
            <p className="text-3xl font-bold text-white">{stats.completed}</p>
          </div>

          {/* Failed */}
          <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl p-6 hover:border-red-500/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                <AlertCircle className="text-red-400" size={24} />
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Failed</p>
            <p className="text-3xl font-bold text-white">{stats.failed}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link 
            href="/upload"
            className="group bg-gradient-to-br from-green-500/20 to-green-500/5 border-2 border-green-500/30 rounded-2xl p-8 hover:border-green-500/70 hover:shadow-xl hover:shadow-green-500/20 transition-all"
          >
            <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/30 transition-colors">
              <Upload className="text-green-400" size={28} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Upload Mission</h3>
            <p className="text-gray-400">Upload and schedule a new Python script</p>
          </Link>

          <Link 
            href="/log"
            className="group bg-gradient-to-br from-blue-500/20 to-blue-500/5 border-2 border-blue-500/30 rounded-2xl p-8 hover:border-blue-500/70 hover:shadow-xl hover:shadow-blue-500/20 transition-all"
          >
            <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-500/30 transition-colors">
              <FileText className="text-blue-400" size={28} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">View Logs</h3>
            <p className="text-gray-400">Monitor real-time telemetry data</p>
          </Link>

          <div className="group bg-gradient-to-br from-purple-500/20 to-purple-500/5 border-2 border-purple-500/30 rounded-2xl p-8 hover:border-purple-500/70 hover:shadow-xl hover:shadow-purple-500/20 transition-all cursor-pointer">
            <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-500/30 transition-colors">
              <Radio className="text-purple-400" size={28} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">System Status</h3>
            <p className="text-gray-400">Check ground station connectivity</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Clock className="text-green-400" size={24} />
            Recent Activity
          </h3>
          
          <div className="space-y-4">
            {[
              { time: "2 minutes ago", action: "Mission completed", status: "success", file: "orbit_check.py" },
              { time: "15 minutes ago", action: "Upload successful", status: "success", file: "telemetry_collect.py" },
              { time: "1 hour ago", action: "Transmission started", status: "info", file: "camera_capture.py" },
              { time: "3 hours ago", action: "Mission failed", status: "error", file: "sensor_test.py" }
            ].map((activity, idx) => (
              <div 
                key={idx}
                className={`flex items-center gap-4 p-4 rounded-xl border ${
                  activity.status === "success" ? "bg-green-500/10 border-green-500/30" :
                  activity.status === "error" ? "bg-red-500/10 border-red-500/30" :
                  "bg-blue-500/10 border-blue-500/30"
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  activity.status === "success" ? "bg-green-500/20" :
                  activity.status === "error" ? "bg-red-500/20" :
                  "bg-blue-500/20"
                }`}>
                  {activity.status === "success" ? <CheckCircle className="text-green-400" size={20} /> :
                   activity.status === "error" ? <AlertCircle className="text-red-400" size={20} /> :
                   <Zap className="text-blue-400" size={20} />}
                </div>
                
                <div className="flex-1">
                  <p className="text-white font-semibold">{activity.action}</p>
                  <p className="text-gray-400 text-sm">{activity.file}</p>
                </div>
                
                <p className="text-gray-500 text-sm">{activity.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
