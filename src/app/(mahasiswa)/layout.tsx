import type { ReactNode } from "react";
import { AksesDitolak } from "@/components/AksesDitolak";
import { Header } from "@/components/Header";
import { aksesPeran, PESAN_AKSES_HALAMAN } from "@/lib/auth";

/** Halaman khusus peran Mahasiswa. Pengguna belum masuk diarahkan ke /masuk (AC-N02.1). */
export default async function LayoutMahasiswa({ children }: { children: ReactNode }) {
  const { pengguna, diizinkan } = await aksesPeran("MAHASISWA");
  return (
    <>
      <Header pengguna={pengguna} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {diizinkan ? children : <AksesDitolak pesan={PESAN_AKSES_HALAMAN} />}
      </main>
    </>
  );
}
