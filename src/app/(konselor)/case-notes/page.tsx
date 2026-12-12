import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Panel } from "@/components/ui";
import { aksesPeran } from "@/lib/auth";
import { daftarKlien } from "@/lib/layanan/case-notes";

export const metadata: Metadata = { title: "Case Notes · Layanan Konseling Kampus" };

/** Menu Case Notes: daftar klien yang pernah atau sedang ditangani Konselor (UC-10, A-54). */
export default async function HalamanCaseNotes() {
  const { pengguna, diizinkan } = await aksesPeran("KONSELOR");
  if (!diizinkan) return null;
  const klien = await daftarKlien(pengguna.id);

  return (
    <Panel judul="Case Notes – Pilih Klien" className="mx-auto max-w-3xl">
      <p className="mb-4 text-sm italic text-zinc-600">
        Hanya klien yang pernah atau sedang Anda tangani yang ditampilkan. Kata sandi khusus wajib dimasukkan setiap kali case notes dibuka.
      </p>
      {klien.length === 0 ? (
        <p className="text-zinc-700">Belum ada klien yang Anda tangani.</p>
      ) : (
        <ul className="divide-y divide-zinc-300 rounded-md border border-zinc-400 bg-white">
          {klien.map((k) => (
            <li key={k.id}>
              <Link href={`/case-notes/${k.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-zinc-100">
                <span>
                  <span className="font-semibold text-zinc-900">{k.namaLengkap}</span>
                  {k.programStudi && <span className="text-zinc-700"> ({k.programStudi})</span>}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-zinc-600">
                  <Lock className="h-4 w-4" aria-hidden />
                  {k.jumlahCatatan} catatan
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
