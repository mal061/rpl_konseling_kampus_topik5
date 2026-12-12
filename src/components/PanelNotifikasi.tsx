import { BellRing } from "lucide-react";
import { daftarNotifikasi, prosesPengingat } from "@/lib/layanan/notifikasi";

/** Panel notifikasi in-app (wireframe Gambar 3 dan Gambar 9; FR-26, FR-28, FR-29). */
export async function PanelNotifikasi({ penggunaId }: { penggunaId: string }) {
  // Pengingat yang sudah jatuh tempo dibuat dulu sebelum daftar ditampilkan (A-11).
  await prosesPengingat();
  const notifikasi = await daftarNotifikasi(penggunaId);
  return (
    <aside aria-labelledby="judul-notifikasi" className="h-fit rounded-md border border-zinc-400 bg-zinc-50 p-4">
      <h2 id="judul-notifikasi" className="mb-3 text-lg font-semibold text-zinc-900">
        Notifikasi
      </h2>
      {notifikasi.length === 0 ? (
        <p className="text-sm text-zinc-600">Belum ada notifikasi.</p>
      ) : (
        <ul className="max-h-[32rem] space-y-2 overflow-y-auto">
          {notifikasi.map((n) => (
            <li key={n.id} className="rounded-md border border-zinc-400 bg-white p-3">
              <p className="flex items-center gap-1.5 font-semibold text-zinc-900">
                {n.jenis !== "PERUBAHAN_STATUS" && <BellRing className="h-4 w-4" aria-hidden />}
                {n.judul}
              </p>
              <p className="text-sm text-zinc-700">{n.isi}</p>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
