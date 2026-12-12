import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { aksesPeran } from "@/lib/auth";
import { slotBisaDipesan } from "@/lib/layanan/slot";
import { formatRentangJam, formatTanggalPanjang } from "@/lib/waktu";
import { FormPendaftaran } from "./FormPendaftaran";

export const metadata: Metadata = { title: "Formulir Pendaftaran · Layanan Konseling Kampus" };

/** Formulir Pendaftaran dan Persetujuan Layanan (UC-03 s.d. UC-05, FR-09 s.d. FR-13; wireframe Gambar 8). */
export default async function HalamanFormulir({ params }: PageProps<"/pesan/[slotId]">) {
  const { pengguna, diizinkan } = await aksesPeran("MAHASISWA");
  if (!diizinkan) return null;
  const { slotId } = await params;

  const { slot, alasan } = await slotBisaDipesan(slotId);
  if (!slot || alasan === "slot-terisi") redirect("/pesan?galat=slot-terisi");
  if (alasan === "slot-lewat") redirect("/pesan?galat=slot-lewat");

  const keteranganSlot = `${slot.konselor.namaLengkap} · ${formatTanggalPanjang(slot.tanggal)} · ${formatRentangJam(slot.jamMulai, slot.jamSelesai)}`;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="text-2xl font-semibold text-zinc-900">Formulir Pendaftaran Konseling</h1>
      <p className="rounded-md border border-zinc-500 bg-zinc-100 px-4 py-3 font-semibold text-zinc-900">
        Slot dipilih: {keteranganSlot}
      </p>
      <FormPendaftaran
        slotId={slot.id}
        namaAwal={pengguna.namaLengkap}
        programStudiAwal={pengguna.programStudi ?? ""}
      />
    </div>
  );
}
