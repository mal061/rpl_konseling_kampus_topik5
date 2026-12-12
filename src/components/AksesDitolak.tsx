import { ShieldAlert } from "lucide-react";

/** Pesan penolakan akses (A-7, UC-06 TN-1, UC-08 TN-1). Tidak menampilkan data apa pun. */
export function AksesDitolak({ pesan }: { pesan: string }) {
  return (
    <div role="alert" className="mx-auto mt-12 flex max-w-lg flex-col items-center gap-3 rounded-md border-2 border-dashed border-zinc-500 bg-white p-8 text-center">
      <ShieldAlert className="h-8 w-8 text-zinc-700" aria-hidden />
      <p className="text-lg font-semibold text-zinc-900">{pesan}</p>
    </div>
  );
}
