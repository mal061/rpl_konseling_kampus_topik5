import { Clock } from "lucide-react";
import { menitKeJam } from "@/lib/domain";
import { formatWaktuPanjang, infoWaktu, menitWIB, tanggalWIB } from "@/lib/waktu";
import { modePengujianAktif } from "@/lib/waktu-simulasi";
import { FormSimulasiWaktu } from "./FormSimulasiWaktu";

const KETERANGAN_SUMBER = {
  panel: "simulasi dari panel ini",
  env: "simulasi dari SIMULATED_NOW di .env",
  asli: "jam asli komputer",
};

/** Footer "Simulasi Waktu Sistem (Mode Pengujian)" untuk menguji batas H-2 dan pengingat. */
export function PanelSimulasiWaktu() {
  if (!modePengujianAktif()) return null;
  const { waktu, sumber } = infoWaktu();
  const nilaiAwal = `${tanggalWIB(waktu)}T${menitKeJam(menitWIB(waktu)).replace(".", ":")}`;
  return (
    <footer aria-labelledby="judul-simulasi-waktu" className="border-t-2 border-dashed border-zinc-400 bg-amber-50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-sm">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-zinc-700" aria-hidden />
          <div>
            <h2 id="judul-simulasi-waktu" className="font-semibold text-zinc-900">Simulasi Waktu Sistem (Mode Pengujian)</h2>
            <p className="text-zinc-700">
              Waktu sistem: <strong>{formatWaktuPanjang(waktu)} WIB</strong>{" "}
              <span className="italic">({KETERANGAN_SUMBER[sumber]})</span>
            </p>
          </div>
        </div>
        <FormSimulasiWaktu nilaiAwal={nilaiAwal} sedangSimulasi={sumber === "panel"} />
      </div>
    </footer>
  );
}
