"use client";

import { useState, useTransition, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { KotakPesan, PesanGalatIsian, kelasInput, kelasLabel, kelasTombolUtama } from "@/components/ui";
import type { IsiCaseNotes } from "@/lib/layanan/case-notes";
import { bukaCaseNotesAction, simpanCatatanAction } from "../actions";

type Props = { mahasiswaId: string; namaKlien: string };

/**
 * Langkah 1: verifikasi kata sandi khusus (FR-31, FR-32). Langkah 2: riwayat dan catatan baru
 * (FR-33, FR-34). Token verifikasi hanya disimpan di memori komponen ini (A-53), sehingga
 * memuat ulang halaman atau berpindah menu meminta kata sandi lagi.
 */
export function PanelCaseNotes({ mahasiswaId, namaKlien }: Props) {
  const [kataSandi, setKataSandi] = useState("");
  const [pesanVerifikasi, setPesanVerifikasi] = useState<string | null>(null);
  const [terbuka, setTerbuka] = useState<({ token: string } & IsiCaseNotes) | null>(null);
  const [sesiDipilih, setSesiDipilih] = useState<string>("");
  const [isiCatatan, setIsiCatatan] = useState("");
  const [galatIsi, setGalatIsi] = useState<string | undefined>();
  const [pesanSimpan, setPesanSimpan] = useState<{ teks: string; berhasil: boolean } | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  function verifikasi(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesanVerifikasi(null);
    mulaiTransisi(async () => {
      const hasil = await bukaCaseNotesAction(mahasiswaId, kataSandi);
      setKataSandi("");
      if (!hasil.ok) {
        setPesanVerifikasi(hasil.pesan);
        return;
      }
      setTerbuka({ token: hasil.token, riwayat: hasil.riwayat, sesi: hasil.sesi, sesiAwalId: hasil.sesiAwalId });
      setSesiDipilih(hasil.sesiAwalId ?? "");
    });
  }

  function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!terbuka) return;
    if (!isiCatatan.trim()) {
      setGalatIsi("Wajib diisi");
      return;
    }
    setPesanSimpan(null);
    mulaiTransisi(async () => {
      const hasil = await simpanCatatanAction(mahasiswaId, terbuka.token, sesiDipilih, isiCatatan);
      if (hasil.ok) {
        setTerbuka({ token: terbuka.token, riwayat: hasil.riwayat, sesi: hasil.sesi, sesiAwalId: hasil.sesiAwalId });
        setIsiCatatan("");
        setGalatIsi(undefined);
        setPesanSimpan({ teks: "Catatan tersimpan.", berhasil: true });
      } else if (hasil.perluVerifikasi) {
        setTerbuka(null);
        setPesanVerifikasi(hasil.pesan);
      } else {
        setGalatIsi(hasil.galatIsi);
        setPesanSimpan({ teks: hasil.pesan, berhasil: false });
      }
    });
  }

  const sesiAktif = terbuka?.sesi.find((s) => s.id === sesiDipilih);

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-3">
        <form onSubmit={verifikasi} noValidate aria-labelledby="judul-verifikasi" className="space-y-3 rounded-md border border-zinc-500 bg-zinc-50 p-4">
          <h1 id="judul-verifikasi" className="text-lg font-semibold text-zinc-900">Verifikasi Kata Sandi Khusus</h1>
          <p className="text-sm text-zinc-700">Wajib setiap kali case notes dibuka.</p>
          <div>
            <label htmlFor="kataSandiKhusus" className={kelasLabel}>Kata sandi khusus</label>
            <input
              id="kataSandiKhusus"
              type="password"
              autoComplete="off"
              value={kataSandi}
              disabled={!!terbuka}
              onChange={(e) => setKataSandi(e.target.value)}
              className={kelasInput}
            />
          </div>
          <button type="submit" disabled={sedangProses || !!terbuka} className={`${kelasTombolUtama} w-full`}>
            <KeyRound className="h-4 w-4" aria-hidden />
            Buka Case Notes
          </button>
          {pesanVerifikasi && <KotakPesan>{pesanVerifikasi}</KotakPesan>}
          {terbuka && <p role="status" className="text-sm font-semibold text-zinc-700">Terverifikasi. Muat ulang halaman untuk mengunci kembali.</p>}
        </form>
        <p className="text-sm font-semibold text-zinc-600">
          Langkah 1: verifikasi {terbuka ? "✓" : "→"}
          <br />
          Langkah 2: isi case notes
        </p>
      </div>

      <section aria-labelledby="judul-riwayat" className="rounded-md border border-zinc-500 bg-white p-4">
        <h2 id="judul-riwayat" className="text-lg font-semibold text-zinc-900">Riwayat Case Notes – Klien: {namaKlien}</h2>
        <p className="mb-4 text-sm italic text-zinc-600">Hanya terlihat oleh Konselor yang menangani klien ini.</p>

        {!terbuka ? (
          <p className="rounded-md border-2 border-dashed border-zinc-400 p-6 text-center text-zinc-600">
            Isi case notes terkunci. Masukkan kata sandi khusus untuk membukanya.
          </p>
        ) : (
          <div className="space-y-5">
            {terbuka.riwayat.length === 0 ? (
              <p className="text-zinc-600">Belum ada catatan untuk klien ini.</p>
            ) : (
              <ol className="space-y-3">
                {terbuka.riwayat.map((c) => (
                  <li key={c.id} className="rounded-md border border-zinc-400 bg-zinc-50 p-3">
                    <p className="font-semibold text-zinc-900">{c.labelTanggal}</p>
                    <p className="whitespace-pre-wrap text-zinc-800">{c.isi}</p>
                  </li>
                ))}
              </ol>
            )}

            {terbuka.sesi.length === 0 ? (
              <p className="text-zinc-600">Tidak ada janji temu aktif klien ini untuk diberi catatan baru.</p>
            ) : (
              <form onSubmit={simpan} noValidate className="space-y-3">
                <h3 className="font-semibold text-zinc-900">Catatan sesi baru – {sesiAktif?.labelTanggal}</h3>
                {terbuka.sesi.length > 1 && (
                  <div>
                    <label htmlFor="sesi" className={kelasLabel}>Sesi</label>
                    <select id="sesi" value={sesiDipilih} onChange={(e) => setSesiDipilih(e.target.value)} className={kelasInput}>
                      {terbuka.sesi.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label htmlFor="isiCatatan" className="sr-only">Isi catatan sesi</label>
                  <textarea
                    id="isiCatatan"
                    rows={6}
                    maxLength={5000}
                    placeholder="Tulis perkembangan klien pada sesi ini ..."
                    value={isiCatatan}
                    onChange={(e) => {
                      setIsiCatatan(e.target.value);
                      setGalatIsi(undefined);
                    }}
                    aria-invalid={galatIsi ? true : undefined}
                    aria-describedby={galatIsi ? "galat-isiCatatan" : undefined}
                    className={kelasInput}
                  />
                  <PesanGalatIsian id="galat-isiCatatan" pesan={galatIsi} />
                </div>
                <button type="submit" disabled={sedangProses} className={kelasTombolUtama}>
                  {sedangProses ? "Menyimpan..." : "Simpan Catatan"}
                </button>
                {pesanSimpan &&
                  (pesanSimpan.berhasil ? (
                    <p role="status" className="text-sm font-semibold text-zinc-700">{pesanSimpan.teks}</p>
                  ) : (
                    <KotakPesan>{pesanSimpan.teks}</KotakPesan>
                  ))}
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
