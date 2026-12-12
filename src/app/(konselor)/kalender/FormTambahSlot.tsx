"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { KotakPesan, PesanGalatIsian, kelasInput, kelasLabel, kelasTombolUtama } from "@/components/ui";
import type { IsianSlot } from "@/lib/validasi";
import { tambahSlotAction } from "./actions";

/** Bagian "Tambah Slot" pada Dasbor Konselor – Kalender (FR-04, FR-05; wireframe Gambar 3). */
export function FormTambahSlot({ tanggalAwal }: { tanggalAwal: string }) {
  const router = useRouter();
  const [isian, setIsian] = useState<IsianSlot>({ tanggal: tanggalAwal, jamMulai: "", jamSelesai: "" });
  const [galat, setGalat] = useState<Partial<Record<keyof IsianSlot, string>>>({});
  const [pesan, setPesan] = useState<{ teks: string; berhasil: boolean } | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  function ubah(kunci: keyof IsianSlot, nilai: string) {
    setIsian((lama) => ({ ...lama, [kunci]: nilai }));
    setGalat((lama) => ({ ...lama, [kunci]: undefined }));
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesan(null);
    mulaiTransisi(async () => {
      const hasil = await tambahSlotAction(isian);
      if (hasil.ok) {
        setGalat({});
        setIsian((lama) => ({ ...lama, jamMulai: "", jamSelesai: "" }));
        setPesan({ teks: "Slot tersimpan dengan status Tersedia.", berhasil: true });
        router.push(`/kalender?tanggal=${hasil.tanggal}`);
      } else {
        setGalat(hasil.galat ?? {});
        if (hasil.pesan) setPesan({ teks: hasil.pesan, berhasil: false });
      }
    });
  }

  return (
    <form onSubmit={kirim} noValidate aria-labelledby="judul-tambah-slot" className="space-y-3 rounded-md border border-zinc-400 bg-zinc-50 p-4">
      <h2 id="judul-tambah-slot" className="text-lg font-semibold text-zinc-900">Tambah Slot</h2>
      <div>
        <label htmlFor="tanggal" className={kelasLabel}>Tanggal</label>
        <input id="tanggal" type="date" value={isian.tanggal} onChange={(e) => ubah("tanggal", e.target.value)} className={kelasInput} />
        <PesanGalatIsian id="galat-tanggal" pesan={galat.tanggal} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="jamMulai" className={kelasLabel}>Jam mulai</label>
          <input id="jamMulai" inputMode="numeric" placeholder="13.00" value={isian.jamMulai} onChange={(e) => ubah("jamMulai", e.target.value)} className={kelasInput} />
          <PesanGalatIsian id="galat-jamMulai" pesan={galat.jamMulai} />
        </div>
        <div>
          <label htmlFor="jamSelesai" className={kelasLabel}>Jam selesai</label>
          <input id="jamSelesai" inputMode="numeric" placeholder="14.00" value={isian.jamSelesai} onChange={(e) => ubah("jamSelesai", e.target.value)} className={kelasInput} />
          <PesanGalatIsian id="galat-jamSelesai" pesan={galat.jamSelesai} />
        </div>
      </div>
      <button type="submit" disabled={sedangProses} className={`${kelasTombolUtama} w-full`}>
        {sedangProses ? "Menyimpan..." : "Simpan Slot"}
      </button>
      {pesan && (pesan.berhasil ? <p role="status" className="text-sm font-semibold text-zinc-700">{pesan.teks}</p> : <KotakPesan>{pesan.teks}</KotakPesan>)}
    </form>
  );
}
