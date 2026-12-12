import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { halamanAwal, penggunaSaatIni } from "@/lib/auth";
import { FormMasuk } from "./FormMasuk";

export const metadata: Metadata = { title: "Masuk · Layanan Konseling Kampus" };

/** Halaman Masuk (UC-01, wireframe Gambar 2). */
export default async function HalamanMasuk() {
  const pengguna = await penggunaSaatIni();
  if (pengguna) redirect(halamanAwal(pengguna.peran)); // A-6

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-100 p-6">
      <div className="w-full max-w-md rounded-lg border border-zinc-500 bg-zinc-50 p-8">
        <h1 className="text-center text-2xl font-bold text-zinc-900">Layanan Konseling Kampus</h1>
        <p className="mb-6 mt-1 text-center text-zinc-600">Masuk dengan akun kampus</p>
        <FormMasuk />
      </div>
    </main>
  );
}
