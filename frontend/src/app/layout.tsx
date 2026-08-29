import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StreetSanitation & VendorPass',
  description: 'AI-powered accessibility layer for food-business compliance',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col items-center">
        <header className="w-full max-w-md bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-20 shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🍲</span>
            <div>
              <h1 className="font-bold text-sm text-slate-800 tracking-tight">VendorPass</h1>
              <p className="text-[10px] text-emerald-600 font-medium">Compliance Made Simple</p>
            </div>
          </div>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium border border-emerald-200">
            Prototype
          </span>
        </header>
        <main className="w-full max-w-md flex-1 p-4 flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}