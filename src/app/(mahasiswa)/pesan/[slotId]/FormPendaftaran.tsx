"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { KotakPesan, PesanGalatIsian, kelasInput, kelasLabel, kelasTombolKedua, kelasTombolUtama } from "@/components/ui";
import type { TingkatUrgensi } from "@/lib/domain";
import { formulirPendaftaranSchema, galatPerIsian, type GalatIsian, type IsianFormulir } from "@/lib/validasi";
import { kirimPengajuan } from "../actions";

/** Tiga pernyataan persetujuan layanan (FR-12, AC-12.1; wireframe Gambar 8). */
const PERNYATAAN_PERSETUJUAN = [
  "Data pada formulir ini hanya dipakai untuk layanan konseling kampus.",
  "Data dan case notes hanya diakses oleh Konselor yang menangani.",
  "Data tidak dibagikan kepada pihak ketiga, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.",
];
const LABEL_PERSETUJUAN = "Saya telah membaca dan menyetujui persetujuan layanan ini.";

const PILIHAN_URGENSI: { nilai: TingkatUrgensi; label: string }[] = [
  { nilai: "REGULER", label: "Reguler – konsultasi biasa" },
  { nilai: "MENDESAK", label: "Mendesak – butuh penanganan segera" },
];

type Props = { slotId: string; namaAwal: string; programStudiAwal: string };

/** Tepat lima isian (FR-10); tanpa data orang tua dan tanpa pilihan sesi daring (AC-10.1). */
export function FormPendaftaran({ slotId, namaAwal, programStudiAwal }: Props) {
  const [isian, setIsian] = useState<IsianFormulir>({
    nama: namaAwal,
    programStudi: programStudiAwal,
    ringkasanMasalah: "",
    riwayatKonseling: "",
    // Tidak ada nilai bawaan: Mahasiswa wajib memilih (A-29).
    tingkatUrgensi: undefined as unknown as TingkatUrgensi,
  });
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState<GalatIsian>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  function ubah<K extends keyof IsianFormulir>(kunci: K, nilai: IsianFormulir[K]) {
    setIsian((lama) => ({ ...lama, [kunci]: nilai }));
    if (galat[kunci]) setGalat((lama) => ({ ...lama, [kunci]: undefined }));
  }

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setuju) return; // FR-13: tombol nonaktif, tidak ada yang dikirim.
    // Validasi sisi klien (FR-11); server memvalidasi ulang dengan skema yang sama.
    const hasil = formulirPendaftaranSchema.safeParse(isian);
    if (!hasil.success) {
      setGalat(galatPerIsian<keyof IsianFormulir>(hasil.error));
      return;
    }
    setGalat({});
    setPesan(null);
    mulaiTransisi(async () => {
      const respons = await kirimPengajuan(slotId, isian, setuju);
      if (respons?.galat) setGalat(respons.galat);
      if (respons?.pesan) setPesan(respons.pesan);
    });
  }

  const atributGalat = (kunci: keyof IsianFormulir) =>
    galat[kunci] ? { "aria-invalid": true, "aria-describedby": `galat-${kunci}` } : {};

  return (
    <form onSubmit={kirim} noValidate className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="nama" className={kelasLabel}>Nama *</label>
          <input id="nama" value={isian.nama} maxLength={100} onChange={(e) => ubah("nama", e.target.value)} className={kelasInput} {...atributGalat("nama")} />
          <PesanGalatIsian id="galat-nama" pesan={galat.nama} />
        </div>
        <div>
          <label htmlFor="programStudi" className={kelasLabel}>Program studi *</label>
          <input id="programStudi" value={isian.programStudi} maxLength={100} onChange={(e) => ubah("programStudi", e.target.value)} className={kelasInput} {...atributGalat("programStudi")} />
          <PesanGalatIsian id="galat-programStudi" pesan={galat.programStudi} />
        </div>
      </div>

      <div>
        <label htmlFor="ringkasanMasalah" className={kelasLabel}>Ringkasan masalah / alasan konseling *</label>
        <textarea
          id="ringkasanMasalah"
          rows={3}
          maxLength={1000}
          placeholder="Tuliskan secara singkat hal yang ingin dikonsultasikan ..."
          value={isian.ringkasanMasalah}
          onChange={(e) => ubah("ringkasanMasalah", e.target.value)}
          className={kelasInput}
          {...atributGalat("ringkasanMasalah")}
        />
        <PesanGalatIsian id="galat-ringkasanMasalah" pesan={galat.ringkasanMasalah} />
      </div>

      <div>
        <label htmlFor="riwayatKonseling" className={kelasLabel}>Riwayat konseling sebelumnya (boleh dikosongkan)</label>
        <textarea
          id="riwayatKonseling"
          rows={2}
          maxLength={1000}
          placeholder="Contoh: pernah konseling 1 kali pada semester lalu"
          value={isian.riwayatKonseling ?? ""}
          onChange={(e) => ubah("riwayatKonseling", e.target.value)}
          className={kelasInput}
          {...atributGalat("riwayatKonseling")}
        />
        <PesanGalatIsian id="galat-riwayatKonseling" pesan={galat.riwayatKonseling} />
      </div>

      <fieldset {...atributGalat("tingkatUrgensi")}>
        <legend className={kelasLabel}>Tingkat urgensi *</legend>
        <div className="flex flex-wrap gap-x-12 gap-y-2">
          {PILIHAN_URGENSI.map((p) => (
            <label key={p.nilai} className="inline-flex items-center gap-2 text-zinc-900">
              <input
                type="radio"
                name="tingkatUrgensi"
                value={p.nilai}
                checked={isian.tingkatUrgensi === p.nilai}
                onChange={() => ubah("tingkatUrgensi", p.nilai)}
                className="h-4 w-4 accent-zinc-800"
              />
              {p.label}
            </label>
          ))}
        </div>
        <PesanGalatIsian id="galat-tingkatUrgensi" pesan={galat.tingkatUrgensi} />
      </fieldset>

      <section aria-labelledby="judul-persetujuan" className="rounded-md border border-zinc-500 bg-zinc-50 p-4">
        <h2 id="judul-persetujuan" className="mb-2 font-semibold text-zinc-900">Persetujuan Layanan (Client Consent)</h2>
        <ul className="list-disc space-y-1 pl-5 text-zinc-800">
          {PERNYATAAN_PERSETUJUAN.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <label className="mt-4 inline-flex items-center gap-2 text-zinc-900">
          <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} className="h-4 w-4 accent-zinc-800" />
          {LABEL_PERSETUJUAN}
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        {/* FR-13: nonaktif selama kotak persetujuan belum dicentang. */}
        <button type="submit" disabled={!setuju || sedangProses} className={kelasTombolUtama}>
          {sedangProses ? "Mengirim..." : "Kirim Pengajuan"}
        </button>
        <Link href="/pesan" className={kelasTombolKedua}>Pilih slot lain</Link>
        {!setuju && <span className="text-sm italic text-zinc-600">Tombol nonaktif selama kotak persetujuan belum dicentang.</span>}
      </div>

      {Object.values(galat).some(Boolean) && (
        <KotakPesan>Isian bertanda * yang kosong ditandai: “Wajib diisi”.</KotakPesan>
      )}
      {pesan && <KotakPesan>{pesan}</KotakPesan>}
    </form>
  );
}
