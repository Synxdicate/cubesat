"use client";
import { useState } from "react";
import Link from "next/link";
import { 
  Upload, Send, FileCode, Clock, Satellite, 
  CheckCircle, Radio, Activity, Zap, Calendar,
  ChevronRight, Settings, PlayCircle, Rocket,
  Shield, Users, Globe
} from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900">
      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-green-500/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <Satellite className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">OpenSat</h1>
            <p className="text-green-300 text-sm">CubeSat Operating System</p>
          </div>
        </div>
        
        <nav className="flex items-center gap-6">
          <Link href="#features" className="text-gray-300 hover:text-green-400 transition-colors">
            Features
          </Link>
          <Link href="#how-it-works" className="text-gray-300 hover:text-green-400 transition-colors">
            How It Works
          </Link>
          <Link href="/dashboard" className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors">
            Get Started
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-20 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full mb-6">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-300 text-sm">Next-Generation Satellite Control</span>
        </div>
        
        <h2 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
          Control Your CubeSat
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
            From Anywhere
          </span>
        </h2>
        
        <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
          OpenSat provides a modern, cloud-based platform to manage, schedule, and monitor 
          your CubeSat missions with real-time telemetry and command capabilities.
        </p>
        
        <div className="flex items-center justify-center gap-4">
          <Link 
            href="/dashboard"
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-green-500/50 transition-all"
          >
            <Rocket size={20} />
            Launch Dashboard
          </Link>
          <Link 
            href="#how-it-works"
            className="px-8 py-4 bg-white/5 backdrop-blur-sm border border-white/10 text-white rounded-xl font-semibold hover:bg-white/10 transition-all"
          >
            Learn More
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mt-20 max-w-3xl mx-auto">
          <div className="text-center">
            <p className="text-4xl font-bold text-green-400">99.9%</p>
            <p className="text-gray-400 mt-2">Uptime</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-green-400">500+</p>
            <p className="text-gray-400 mt-2">Missions</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-green-400">24/7</p>
            <p className="text-gray-400 mt-2">Support</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-6 py-20 bg-white/5 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-white mb-4">
              Everything You Need to Operate Your Satellite
            </h3>
            <p className="text-gray-400 text-lg">
              Professional-grade tools designed for modern space operations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl hover:border-green-500/50 transition-all group">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Upload className="text-green-400" size={28} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Easy Job Submission</h4>
              <p className="text-gray-400">
                Upload and schedule your mission scripts with a simple drag-and-drop interface.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl hover:border-green-500/50 transition-all group">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Calendar className="text-green-400" size={28} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Smart Scheduling</h4>
              <p className="text-gray-400">
                AI-powered scheduler optimizes mission timing based on orbital windows.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl hover:border-green-500/50 transition-all group">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Activity className="text-green-400" size={28} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Real-Time Telemetry</h4>
              <p className="text-gray-400">
                Monitor your satellite's health and performance with live data streams.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl hover:border-green-500/50 transition-all group">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Shield className="text-green-400" size={28} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Secure Communications</h4>
              <p className="text-gray-400">
                End-to-end encryption ensures your mission data stays protected.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl hover:border-green-500/50 transition-all group">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Radio className="text-green-400" size={28} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Multi-Satellite Support</h4>
              <p className="text-gray-400">
                Manage entire constellations from a single unified dashboard.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl hover:border-green-500/50 transition-all group">
              <div className="w-14 h-14 bg-green-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500/20 transition-colors">
                <Globe className="text-green-400" size={28} />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Global Ground Stations</h4>
              <p className="text-gray-400">
                Access to worldwide network of ground stations for maximum coverage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-white mb-4">
              Simple Three-Step Process
            </h3>
            <p className="text-gray-400 text-lg">
              From upload to execution in minutes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center relative">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-white">1</span>
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">Upload Script</h4>
              <p className="text-gray-400">
                Upload your mission script or select from our library of pre-built commands.
              </p>
              {/* Arrow */}
              <ChevronRight className="hidden md:block absolute top-10 -right-4 text-green-500/30" size={32} />
            </div>

            {/* Step 2 */}
            <div className="text-center relative">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-white">2</span>
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">Schedule Mission</h4>
              <p className="text-gray-400">
                Set execution time or let our AI find the optimal orbital window.
              </p>
              {/* Arrow */}
              <ChevronRight className="hidden md:block absolute top-10 -right-4 text-green-500/30" size={32} />
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-white">3</span>
              </div>
              <h4 className="text-2xl font-bold text-white mb-3">Monitor Results</h4>
              <p className="text-gray-400">
                Track execution in real-time and receive telemetry data instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-y border-green-500/20">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-bold text-white mb-6">
            Ready to Launch Your Next Mission?
          </h3>
          <p className="text-xl text-gray-400 mb-8">
            Join hundreds of operators who trust OpenSat for their satellite operations.
          </p>
          <Link 
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all"
          >
            <PlayCircle size={20} />
            Start Free Trial
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <Satellite className="text-white" size={20} />
            </div>
            <div>
              <p className="text-white font-bold">OpenSat</p>
              <p className="text-gray-400 text-sm">© 2024 All rights reserved</p>
            </div>
          </div>
          
          <div className="flex gap-8">
            <Link href="#" className="text-gray-400 hover:text-green-400 transition-colors">
              Documentation
            </Link>
            <Link href="#" className="text-gray-400 hover:text-green-400 transition-colors">
              API
            </Link>
            <Link href="#" className="text-gray-400 hover:text-green-400 transition-colors">
              Support
            </Link>
            <Link href="#" className="text-gray-400 hover:text-green-400 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
