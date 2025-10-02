import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="bg-black text-green-400 font-mono">
        {/* Navigation Bar */}
        <nav className="bg-gray-900 border-b border-green-700 p-4">
          <div className="container mx-auto flex items-center justify-between">
            <h1 className="text-xl font-bold">🛰️ CubeSat Control Center</h1>
            <div className="flex gap-4">
              <Link 
                href="/upload" 
                className="hover:text-green-300 transition-colors"
              >
                📤 Upload
              </Link>
              <Link 
                href="/log" 
                className="hover:text-green-300 transition-colors"
              >
                📡 Logs
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
