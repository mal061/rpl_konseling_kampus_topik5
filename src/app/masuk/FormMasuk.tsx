"use client";

import { useState, useTransition, type FormEvent } from "react";
import { masuk } from "@/app/actions/sesi";
import { KotakPesan, kelasInput, kelasLabel, kelasTombolUtama } from "@/components/ui";

export function FormMasuk() {
  const [namaPengguna, setNamaPengguna] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mulaiTransisi(async () => {
      const hasil = await masuk({ namaPengguna, kataSandi });
      // Hanya kembali ke sini bila gagal; bila berhasil, server mengarahkan ke dasbor.
      if (hasil) setPesan(hasil.pesan);
    });
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-5">
      <div>
        <label htmlFor="namaPengguna" className={kelasLabel}>
          Akun kampus
        </label>
        <input
          id="namaPengguna"
          name="namaPengguna"
          autoComplete="username"
          placeholder="nama pengguna akun kampus"
          value={namaPengguna}
          onChange={(e) => setNamaPengguna(e.target.value)}
          className={kelasInput}
        />
      </div>
      <div>
        <label htmlFor="kataSandi" className={kelasLabel}>
          Kata sandi
        </label>
        <input
          id="kataSandi"
          name="kataSandi"
          type="password"
          autoComplete="current-password"
          value={kataSandi}
          onChange={(e) => setKataSandi(e.target.value)}
          className={kelasInput}
        />
      </div>
      <button type="submit" disabled={sedangProses} className={`${kelasTombolUtama} w-full`}>
        {sedangProses ? "Memeriksa..." : "Masuk"}
      </button>
      {pesan && <KotakPesan>{pesan}</KotakPesan>}
    </form>
  );
}
