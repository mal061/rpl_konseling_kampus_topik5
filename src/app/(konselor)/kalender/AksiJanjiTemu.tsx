"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { KotakPesan, kelasTombolKedua, kelasTombolUtama } from "@/components/ui";
import { batalkanJanjiTemuAction, jadwalkanUlangAction } from "./actions";

export type PilihanSlot = { id: string; label: string };

type Props = {
  janjiTemuId: string;
  /** "Kamis, 10 Desember 2026 · 10.00–11.00 · Mahasiswa M1" */
  jadwalSaatIni: string;
  slotPilihan: PilihanSlot[];
  /** Contoh batas H-2 untuk keterangan dialog: "Selasa, 8 Desember 2026 pukul 23.59". */
  batasH2: string;
};

type Mode = "tutup" | "konfirmasi-batal" | "jadwal-ulang";

function Dialog({ judul, onTutup, children }: { judul: string; onTutup: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("input, button")?.focus();
    const tutupDenganEsc = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tutupDenganEsc);
    return () => window.removeEventListener("keydown", tutupDenganEsc);
  }, [onTutup]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4">
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="judul-dialog" className="w-full max-w-xl rounded-lg border-2 border-zinc-800 bg-white p-6 shadow-lg">
        <h2 id="judul-dialog" className="mb-3 text-xl font-semibold text-zinc-900">{judul}</h2>
        {children}
      </div>
    </div>
  );
}

/** Tombol "Batalkan" dan "Jadwalkan Ulang" untuk janji temu aktif (UC-07; wireframe Gambar 4). */
export function AksiJanjiTemu({ janjiTemuId, jadwalSaatIni, slotPilihan, batasH2 }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("tutup");
  const [slotDipilih, setSlotDipilih] = useState<string>("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  const tutup = () => {
    setMode("tutup");
    setPesan(null);
  };

  function batalkan() {
    setPesan(null);
    mulaiTransisi(async () => {
      const hasil = await batalkanJanjiTemuAction(janjiTemuId);
      if (hasil.ok) {
        setMode("tutup");
        router.refresh();
      } else setPesan(hasil.pesan ?? "Pembatalan gagal.");
    });
  }

  function simpanJadwalBaru() {
    if (!slotDipilih) return;
    setPesan(null);
    mulaiTransisi(async () => {
      const hasil = await jadwalkanUlangAction(janjiTemuId, slotDipilih);
      if (hasil.ok) {
        setMode("tutup");
        router.refresh();
      } else setPesan(hasil.pesan ?? "Penjadwalan ulang gagal.");
    });
  }

  return (
    <>
      <button type="button" onClick={() => setMode("konfirmasi-batal")} className={kelasTombolKedua}>Batalkan</button>
      <button type="button" onClick={() => setMode("jadwal-ulang")} className={kelasTombolKedua}>Jadwalkan Ulang</button>

      {mode === "konfirmasi-batal" && (
        <Dialog judul="Batalkan Janji Temu" onTutup={tutup}>
          <p className="mb-2 text-zinc-800">Jadwal: {jadwalSaatIni}</p>
          <p className="mb-4 text-zinc-800">Batalkan janji temu ini? Mahasiswa akan menerima notifikasi pembatalan.</p>
          {pesan && (
            <div className="mb-4">
              <KotakPesan>{pesan}</KotakPesan>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            {/* UC-07 TN-1 langkah 3: setelah ditolak, Konselor beralih ke Jadwalkan Ulang. */}
            {pesan ? (
              <button type="button" onClick={() => { setPesan(null); setMode("jadwal-ulang"); }} className={kelasTombolUtama}>
                Jadwalkan Ulang
              </button>
            ) : (
              <button type="button" disabled={sedangProses} onClick={batalkan} className={kelasTombolUtama}>
                {sedangProses ? "Memproses..." : "Ya, Batalkan"}
              </button>
            )}
            <button type="button" onClick={tutup} className={kelasTombolKedua}>Kembali</button>
          </div>
          <p className="mt-4 text-sm italic text-zinc-600">Pembatalan hanya bisa diproses paling lambat H-2, yaitu {batasH2}.</p>
        </Dialog>
      )}

      {mode === "jadwal-ulang" && (
        <Dialog judul="Jadwalkan Ulang Janji Temu" onTutup={tutup}>
          <p className="mb-4 text-zinc-800">Jadwal saat ini: {jadwalSaatIni}</p>
          <fieldset>
            <legend className="mb-2 font-semibold text-zinc-900">Pilih slot Tersedia milik Anda:</legend>
            {slotPilihan.length === 0 ? (
              <p className="text-zinc-700">Tidak ada slot Tersedia. Tambah slot terlebih dahulu di Kalender.</p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {slotPilihan.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-zinc-900">
                    <input
                      type="radio"
                      name="slotBaru"
                      value={s.id}
                      checked={slotDipilih === s.id}
                      onChange={() => setSlotDipilih(s.id)}
                      className="h-4 w-4 accent-zinc-800"
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          {pesan && (
            <div className="mt-4">
              <KotakPesan>{pesan}</KotakPesan>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" disabled={sedangProses || !slotDipilih} onClick={simpanJadwalBaru} className={kelasTombolUtama}>
              {sedangProses ? "Menyimpan..." : "Simpan Jadwal Baru"}
            </button>
            <button type="button" onClick={tutup} className={kelasTombolKedua}>Kembali</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
