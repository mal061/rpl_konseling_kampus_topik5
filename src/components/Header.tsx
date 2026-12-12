import { LogOut } from "lucide-react";
import { keluar } from "@/app/actions/sesi";
import type { PenggunaMasuk } from "@/lib/auth";
import { LABEL_PERAN } from "@/lib/domain";
import { NavLink } from "./NavLink";

const MENU = {
  // AC-01.1: Mahasiswa tidak melihat menu Kalender, Pengajuan, dan Case Notes.
  MAHASISWA: [
    { href: "/dasbor", label: "Dasbor" },
    { href: "/pesan", label: "Pesan Janji Temu" },
  ],
  // AC-01.2
  KONSELOR: [
    { href: "/kalender", label: "Kalender" },
    { href: "/pengajuan", label: "Pengajuan" },
    { href: "/case-notes", label: "Case Notes" },
  ],
} as const;

export function Header({ pengguna }: { pengguna: PenggunaMasuk }) {
  return (
    <header className="border-b border-zinc-400 bg-zinc-200">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
        <span className="text-lg font-bold text-zinc-900">Layanan Konseling Kampus</span>
        <nav aria-label="Menu utama" className="flex flex-wrap gap-2">
          {MENU[pengguna.peran].map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-zinc-800">
            <span className="sr-only">{LABEL_PERAN[pengguna.peran]}: </span>
            {pengguna.namaLengkap}
          </span>
          <form action={keluar}>
            <button type="submit" className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-zinc-700 hover:bg-zinc-300">
              <LogOut className="h-4 w-4" aria-hidden />
              Keluar
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
