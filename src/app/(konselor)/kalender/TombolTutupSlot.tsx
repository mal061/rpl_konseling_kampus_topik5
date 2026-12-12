"use client";

import { useState, useTransition } from "react";
import { kelasTombolKedua } from "@/components/ui";
import { tutupSlotAction } from "./actions";

/** Tombol "Tutup Slot" untuk slot Tersedia (FR-06, AC-06.1). */
export function TombolTutupSlot({ slotId }: { slotId: string }) {
  const [pesan, setPesan] = useState<string | null>(null);
  const [sedangProses, mulaiTransisi] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={sedangProses}
        className={kelasTombolKedua}
        onClick={() =>
          mulaiTransisi(async () => {
            const hasil = await tutupSlotAction(slotId);
            setPesan(hasil.ok ? null : (hasil.pesan ?? "Slot tidak dapat ditutup."));
          })
        }
      >
        Tutup Slot
      </button>
      {pesan && <span role="alert" className="text-sm font-semibold text-red-700">{pesan}</span>}
    </div>
  );
}
