"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setelWaktuSimulasi } from "@/app/actions/waktu";

const PRESET = [
  { label: "Sel 8 Des 15.00", nilai: "2026-12-08T15:00" },
  { label: "Rab 9 Des 00.00", nilai: "2026-12-09T00:00" },
  { label: "Kam 10 Des 00.00", nilai: "2026-12-10T00:00" },
  { label: "Kam 10 Des 09.30", nilai: "2026-12-10T09:30" },
];

const kelasTombolKecil =
  "rounded-md border border-zinc-600 bg-white px-2.5 py-1 text-zinc-900 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-400";

export function FormSimulasiWaktu({ nilaiAwal, sedangSimulasi }: { nilaiAwal: string; sedangSimulasi: boolean }) {
  const router = useRouter();
  const [nilai, setNilai] = useState(nilaiAwal);
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  function setel(baru: string | null) {
    setPesan(null);
    mulaiTransisi(async () => {
      const hasil = await setelWaktuSimulasi(baru);
      if (!hasil.ok) setPesan(hasil.pesan ?? "Gagal menyetel waktu.");
      else {
        if (baru) setNilai(baru);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor="waktu-simulasi" className="sr-only">Tanggal dan jam simulasi (WIB)</label>
      <input
        id="waktu-simulasi"
        type="datetime-local"
        value={nilai}
        onChange={(e) => setNilai(e.target.value)}
        className="rounded-md border border-zinc-600 bg-white px-2 py-1 text-zinc-900"
      />
      <button type="button" disabled={sedangProses || !nilai} onClick={() => setel(nilai)} className={kelasTombolKecil}>
        Terapkan
      </button>
      <span className="text-zinc-600">atau</span>
      {PRESET.map((p) => (
        <button key={p.nilai} type="button" disabled={sedangProses} onClick={() => setel(p.nilai)} className={kelasTombolKecil}>
          {p.label}
        </button>
      ))}
      <button type="button" disabled={sedangProses || !sedangSimulasi} onClick={() => setel(null)} className={kelasTombolKecil}>
        Kembali ke jam asli
      </button>
      {pesan && <span role="alert" className="font-semibold text-red-700">{pesan}</span>}
    </div>
  );
}
