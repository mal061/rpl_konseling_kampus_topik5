/**
 * Komponen tampilan sederhana mengikuti gaya wireframe (abu-abu, bergaris, tanpa warna merek).
 */
import type { ReactNode } from "react";
import {
  LABEL_STATUS_JANJI_TEMU,
  LABEL_STATUS_SLOT,
  LABEL_TINGKAT_URGENSI,
  type StatusJanjiTemu,
  type StatusSlot,
  type TingkatUrgensi,
} from "@/lib/domain";

export function gabung(...kelas: (string | false | null | undefined)[]) {
  return kelas.filter(Boolean).join(" ");
}

export function Panel({ judul, children, className }: { judul?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={gabung("rounded-md border border-zinc-400 bg-white p-4", className)}>
      {judul && <h2 className="mb-3 text-lg font-semibold text-zinc-900">{judul}</h2>}
      {children}
    </section>
  );
}

const gayaLencana = {
  terang: "border border-zinc-400 bg-zinc-100 text-zinc-800",
  gelap: "border border-zinc-700 bg-zinc-700 text-white",
};

function Lencana({ gelap, children }: { gelap?: boolean; children: ReactNode }) {
  return (
    <span
      className={gabung(
        "inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-medium",
        gelap ? gayaLencana.gelap : gayaLencana.terang,
      )}
    >
      {children}
    </span>
  );
}

export function LencanaStatusSlot({ status }: { status: string }) {
  const s = status as StatusSlot;
  return <Lencana gelap={s === "TERPESAN"}>{LABEL_STATUS_SLOT[s] ?? status}</Lencana>;
}

export function LencanaStatusJanjiTemu({ status }: { status: string }) {
  const s = status as StatusJanjiTemu;
  return <Lencana gelap={s === "DIJADWALKAN_ULANG"}>{LABEL_STATUS_JANJI_TEMU[s] ?? status}</Lencana>;
}

export function LencanaUrgensi({ urgensi }: { urgensi: string }) {
  const u = urgensi as TingkatUrgensi;
  return <Lencana gelap={u === "MENDESAK"}>{LABEL_TINGKAT_URGENSI[u] ?? urgensi}</Lencana>;
}

/** Kotak pesan bergaris putus-putus seperti pada wireframe. */
export function KotakPesan({ children, peran = "alert" }: { children: ReactNode; peran?: "alert" | "status" }) {
  return (
    <div role={peran} className="rounded-md border-2 border-dashed border-zinc-500 bg-white px-4 py-3 text-center font-semibold text-zinc-900">
      {children}
    </div>
  );
}

export const kelasTombolUtama =
  "inline-flex items-center justify-center gap-2 rounded-md border border-zinc-800 bg-zinc-300 px-4 py-2 font-semibold text-zinc-900 hover:bg-zinc-400 disabled:cursor-not-allowed disabled:border-zinc-300 disabled:bg-zinc-100 disabled:text-zinc-400";
export const kelasTombolKedua =
  "inline-flex items-center justify-center gap-2 rounded-md border border-zinc-800 bg-white px-4 py-2 font-semibold text-zinc-900 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:border-zinc-300 disabled:text-zinc-400 disabled:hover:bg-white";
export const kelasInput =
  "w-full rounded-md border border-zinc-500 bg-white px-3 py-2 text-zinc-900 placeholder:italic placeholder:text-zinc-400 focus:outline-2 focus:outline-zinc-800";
export const kelasLabel = "mb-1 block font-semibold text-zinc-900";

export function PesanGalatIsian({ id, pesan }: { id: string; pesan?: string }) {
  if (!pesan) return null;
  return (
    <p id={id} className="mt-1 text-sm font-semibold text-red-700">
      {pesan}
    </p>
  );
}
