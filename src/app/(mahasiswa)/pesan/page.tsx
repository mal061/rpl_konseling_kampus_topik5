import type { Metadata } from "next";
import Link from "next/link";
import { KotakPesan, gabung, kelasTombolUtama } from "@/components/ui";
import { aksesPeran } from "@/lib/auth";
import { PESAN_SLOT_SUDAH_LEWAT, PESAN_SLOT_TERISI } from "@/lib/layanan/janji-temu";
import { rentangTanggalPilihSlot, slotTersediaDalamRentang } from "@/lib/layanan/slot";
import { formatRentangJam, formatTanggalPanjang, formatTanggalPendek } from "@/lib/waktu";

export const metadata: Metadata = { title: "Pilih Slot · Layanan Konseling Kampus" };

const PESAN_GALAT: Record<string, string> = {
  "slot-terisi": PESAN_SLOT_TERISI,
  "slot-lewat": PESAN_SLOT_SUDAH_LEWAT,
};

/** Pilih Slot (UC-03, FR-08; wireframe Gambar 7). */
export default async function PilihSlot({ searchParams }: PageProps<"/pesan">) {
  const { diizinkan } = await aksesPeran("MAHASISWA");
  if (!diizinkan) return null;
  const { tanggal: tanggalDiminta, galat } = await searchParams;

  const rentang = rentangTanggalPilihSlot();
  const semuaSlot = await slotTersediaDalamRentang(rentang[0], rentang[rentang.length - 1]);
  const tanggalBerslot = new Set(semuaSlot.map((s) => s.tanggal));
  // Tanggal awal: tanggal pertama yang punya slot Tersedia (A-24).
  const tanggalDipilih =
    typeof tanggalDiminta === "string" && rentang.includes(tanggalDiminta)
      ? tanggalDiminta
      : (rentang.find((t) => tanggalBerslot.has(t)) ?? rentang[0]);
  const slotTanggal = semuaSlot.filter((s) => s.tanggal === tanggalDipilih);
  const pesanGalat = typeof galat === "string" ? PESAN_GALAT[galat] : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Pilih Slot Konseling</h1>
          <p className="text-sm italic text-zinc-600">Hanya slot berstatus Tersedia yang ditampilkan.</p>
        </div>

        {pesanGalat && <KotakPesan>{pesanGalat}</KotakPesan>}

        <fieldset>
          <legend className="mb-2 font-semibold text-zinc-900">Tanggal</legend>
          <div className="flex flex-wrap gap-2">
            {rentang.map((t) => (
              <Link
                key={t}
                href={`/pesan?tanggal=${t}`}
                aria-current={t === tanggalDipilih ? "date" : undefined}
                className={gabung(
                  "rounded-md border px-3 py-1.5 text-sm",
                  t === tanggalDipilih
                    ? "border-zinc-800 bg-zinc-300 font-semibold text-zinc-900"
                    : "border-zinc-500 bg-white text-zinc-800 hover:bg-zinc-100",
                  !tanggalBerslot.has(t) && t !== tanggalDipilih && "text-zinc-400",
                )}
              >
                {formatTanggalPendek(t)}
              </Link>
            ))}
          </div>
        </fieldset>

        {slotTanggal.length === 0 ? (
          <p className="rounded-md border border-zinc-400 bg-white p-6 text-center text-zinc-700">
            Tidak ada slot Tersedia pada tanggal ini.
          </p>
        ) : (
          <ul className="space-y-3">
            {slotTanggal.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 rounded-md border border-zinc-500 bg-white p-4">
                <div>
                  <p className="text-lg font-semibold text-zinc-900">{s.namaKonselor}</p>
                  <p className="text-zinc-700">
                    {formatTanggalPanjang(s.tanggal)} · {formatRentangJam(s.jamMulai, s.jamSelesai)}
                  </p>
                </div>
                <Link
                  href={`/pesan/${s.id}`}
                  className={kelasTombolUtama}
                  aria-label={`Pilih slot ${s.namaKonselor} ${formatTanggalPanjang(s.tanggal)} ${formatRentangJam(s.jamMulai, s.jamSelesai)}`}
                >
                  Pilih
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="h-fit rounded-md border-2 border-dashed border-zinc-400 bg-zinc-50 p-4 text-sm text-zinc-700">
        <h2 className="mb-2 font-semibold text-zinc-900">Keterangan</h2>
        <p>Slot yang sudah dipesan atau ditutup Konselor tidak ditampilkan.</p>
        <p className="mt-3">
          Bila slot sudah diambil Mahasiswa lain saat Anda mengirim pengajuan, sistem menampilkan “{PESAN_SLOT_TERISI}”
        </p>
      </aside>
    </div>
  );
}
