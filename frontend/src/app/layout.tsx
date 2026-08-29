import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'StreetSanitation & VendorPass',
  description: 'AI-powered accessibility layer for food-business compliance and digital vendor passes',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#141026] text-white antialiased flex flex-col items-center justify-start p-0 sm:py-6 selection:bg-[#F8C39B] selection:text-[#1C1835]">
        {/* Sleek Mobile Viewport Container */}
        <div className="w-full max-w-md min-h-screen sm:min-h-[860px] sm:max-h-[920px] sm:rounded-[36px] bg-[#1C1835] border-0 sm:border sm:border-[#38305F] shadow-2xl flex flex-col overflow-hidden relative">
          
          {/* Top Status & Header Bar */}
          <header className="w-full px-6 pt-5 pb-3 bg-[#1C1835]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between border-b border-[#2C2550]/60">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-2xl bg-[#F8C39B] text-[#1C1835] flex items-center justify-center font-black text-base shadow-sm group-hover:scale-105 transition-transform">
                🍛
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold tracking-widest text-[#9E97C2] uppercase">FSSAI CIVIC</span>
                <span className="font-extrabold text-sm tracking-tight text-white group-hover:text-[#F8C39B] transition-colors">VendorPass</span>
              </div>
            </Link>

            <div className="flex items-center space-x-2">
              <div className="px-2.5 py-1 rounded-full bg-[#2B244D] border border-[#443B70] text-[#F8C39B] text-[11px] font-semibold flex items-center space-x-1.5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#66E5B6] animate-pulse"></span>
                <span>Live AI</span>
              </div>
              {/* User Avatar Circle */}
              <div className="w-9 h-9 rounded-full bg-[#352D5C] border border-[#524683] flex items-center justify-center text-sm font-bold text-white shadow-inner overflow-hidden">
                <span className="select-none">👨🏽‍🍳</span>
              </div>
            </div>
          </header>

          {/* Main Scrollable Content */}
          <main className="w-full flex-1 px-5 py-4 overflow-y-auto flex flex-col space-y-4">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}