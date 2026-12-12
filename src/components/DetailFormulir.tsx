import { LABEL_TINGKAT_URGENSI, type TingkatUrgensi } from "@/lib/domain";
import type { DetailJanjiTemu } from "@/lib/layanan/janji-temu";
import { formatRentangJam, formatTanggalPanjang } from "@/lib/waktu";

function Baris({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <dt className="mb-1 font-semibold text-zinc-900">{label}</dt>
      <dd className="rounded-md border border-zinc-400 bg-white px-3 py-2 text-zinc-800">{nilai}</dd>
    </div>
  );
}

/** Kelima isian formulir pendaftaran beserta keterangan slot (FR-18, AC-18.1). */
export function DetailFormulir({ janjiTemu, tampilkanKonselor = false }: { janjiTemu: DetailJanjiTemu; tampilkanKonselor?: boolean }) {
  const { slot } = janjiTemu;
  const keteranganSlot =
    `${formatTanggalPanjang(slot.tanggal)} · ${formatRentangJam(slot.jamMulai, slot.jamSelesai)}` +
    (tampilkanKonselor ? ` · ${slot.konselor.namaLengkap}` : "");
  return (
    <dl className="space-y-3">
      <Baris label="Nama" nilai={janjiTemu.nama} />
      <Baris label="Program studi" nilai={janjiTemu.programStudi} />
      <Baris label="Ringkasan masalah / alasan konseling" nilai={janjiTemu.ringkasanMasalah} />
      <Baris label="Riwayat konseling sebelumnya" nilai={janjiTemu.riwayatKonseling ?? "(tidak diisi)"} />
      <Baris label="Tingkat urgensi" nilai={LABEL_TINGKAT_URGENSI[janjiTemu.tingkatUrgensi as TingkatUrgensi] ?? janjiTemu.tingkatUrgensi} />
      <Baris label="Slot" nilai={keteranganSlot} />
    </dl>
  );
}
