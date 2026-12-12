"use client";

import { useState, useTransition } from "react";
import { KotakPesan, kelasTombolKedua, kelasTombolUtama } from "@/components/ui";
import type { Keputusan } from "@/lib/layanan/janji-temu";
import { putuskanPengajuanAction } from "./actions";

/** Tombol "Terima" dan "Tolak" (FR-19, FR-20; wireframe Gambar 5). */
export function TombolKeputusan({ janjiTemuId }: { janjiTemuId: string }) {
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();

  function putuskan(keputusan: Keputusan) {
    setPesan(null);
    mulaiTransisi(async () => {
      const hasil = await putuskanPengajuanAction(janjiTemuId, keputusan);
      if (hasil) setPesan(hasil.pesan);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-4">
        <button type="button" disabled={sedangProses} onClick={() => putuskan("TERIMA")} className={`${kelasTombolUtama} w-32`}>
          Terima
        </button>
        <button type="button" disabled={sedangProses} onClick={() => putuskan("TOLAK")} className={`${kelasTombolKedua} w-32`}>
          Tolak
        </button>
      </div>
      {pesan && <KotakPesan>{pesan}</KotakPesan>}
    </div>
  );
}
