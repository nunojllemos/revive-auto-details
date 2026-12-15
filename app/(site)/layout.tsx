import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <span>
              Revive <span className="text-blue-600">Auto Detailing</span>
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/#planos" className="text-slate-600 hover:text-slate-900">
              Planos
            </Link>
            <Link
              href="/reservar"
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Reservar
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} Revive Auto Detailing</span>
          <span>Detailing e lavagem auto com qualidade</span>
        </div>
      </footer>
    </div>
  );
}