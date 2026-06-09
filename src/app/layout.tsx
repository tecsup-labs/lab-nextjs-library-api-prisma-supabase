import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema de Biblioteca",
  description: "Gestión avanzada de libros y autores",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-slate-100 font-sans selection:bg-fuchsia-500/30 overflow-x-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 z-[-1] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]"></div>
        <div className="fixed inset-0 z-[-1] bg-black/40 backdrop-blur-[100px]"></div>

        <div className="flex justify-center w-full px-4 pt-6 pb-2 sticky top-0 z-50">
          <nav className="w-full max-w-5xl bg-white/5 border border-white/10 backdrop-blur-xl rounded-full px-6 py-3 flex justify-between items-center shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]">
            <div className="flex-shrink-0 flex items-center">
              <a href="/" className="text-xl font-black tracking-tighter bg-gradient-to-br from-white via-white to-white/40 bg-clip-text text-transparent drop-shadow-sm">
                Biblio<span className="text-fuchsia-500">Pro</span>
              </a>
            </div>
            <div className="flex space-x-6">
              <a href="/" className="text-sm font-medium text-white/70 hover:text-white transition-colors">
                Autores
              </a>
              <a href="/books" className="text-sm font-medium text-white/70 hover:text-white transition-colors">
                Libros
              </a>
            </div>
          </nav>
        </div>

        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 mt-4 relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
